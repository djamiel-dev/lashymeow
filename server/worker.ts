// The booking server: checks what comes in from the browser and passes it on to the desk. Everything else is the static site.
// Nothing is logged about who is booking.
import type { Request as Booked } from '../src/lib/booking/contract';
import { checks, inTilburg, lengthOf, maxLength, refillWeek, TEST, weekOf } from '../src/lib/booking/rules';
import { TROUBLE } from '../src/lib/booking/trouble';
import { LANGS } from '../src/lib/routes';
import { theDesk } from './place';
import { paymentIn } from './stripe';
import { BookingDesk } from './test-desk';

export { BookingDesk };

const answer = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
class Wrong extends Error {}

type Fields = Record<string, unknown>;
const fields = (value: unknown): Fields => {
  if (typeof value !== 'object' || !value || Array.isArray(value)) throw new Wrong();
  return value as Fields;
};
/** A booking number of ours, or undefined: an unknown number is not a mistake, just not a booking */
const number = (value: unknown) => typeof value === 'string' && /^[0-9a-f]{32}$/.test(value) ? value : undefined;
const treatment = (value: unknown) => {
  if (typeof value !== 'string' || value.length > 60 || !lengthOf(value)) throw new Wrong();
  return value;
};
const moment = (value: unknown) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) throw new Wrong();
  const date = new Date(`${value}Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 16) !== value) throw new Wrong();     // no 31 February
  return value;
};
const text = (value: unknown, name: keyof typeof maxLength) => {
  if (typeof value !== 'string' || value.length > maxLength[name]) throw new Wrong();
  // Only a note can have more than one line, and nothing has invisible control characters
  const clean = (name === 'note' ? value.replace(/\r\n?/g, '\n') : value).replace(name === 'note' ? /[^\P{Cc}\n]/gu : /\p{Cc}/gu, ' ').trim();
  if (name !== 'note' && !checks[name](clean)) throw new Wrong();
  return clean;
};
/** Only what we know is passed on, so a price or duration from a browser never gets anywhere */
const request = (value: unknown): Booked => {
  const r = fields(value), key = treatment(r.key), start = moment(r.start), lang = LANGS.find(l => l === r.lang);
  if (!lang) throw new Wrong();
  // A refill has to be in the right week after the last appointment
  const week = weekOf(key), last = week ? moment(`${r.last}T00:00`).slice(0, 10) : undefined;
  if (last && (last > inTilburg(Date.now()).slice(0, 10) || refillWeek(last, start.slice(0, 10)) !== week)) throw new Wrong();
  return {
    key, start, lang, ...(last && { last }),
    name: text(r.name, 'name'), phone: text(r.phone, 'phone'), email: text(r.email, 'email'), note: text(r.note, 'note'),
  };
};

const read = async (incoming: Request): Promise<Fields> => {
  // Another website can't send this type without asking us first, and we never say yes
  if (!/^application\/json\b/i.test(incoming.headers.get('Content-Type') ?? '')) throw new Wrong();
  if (Number(incoming.headers.get('Content-Length') ?? 0) > 8192) throw new Wrong();
  const body = await incoming.text();
  if (body.length > 8192) throw new Wrong();
  try { return fields(JSON.parse(body)); } catch { throw new Wrong(); }
};

/** Stripe tells us that something happened to a payment. An error makes Stripe send it again later. */
const fromStripe = async (incoming: Request, env: Cloudflare.Env): Promise<Response> => {
  const secret = env.STRIPE_WEBHOOK_SECRET, signature = incoming.headers.get('Stripe-Signature');
  if (!secret) { console.error('STRIPE_WEBHOOK_SECRET is missing'); return answer({ error: 'unavailable' }, 503); }
  if (!signature || Number(incoming.headers.get('Content-Length') ?? 0) > 262_144) return answer({ error: 'invalid' }, 400);
  let payment: string | null;
  try { payment = await paymentIn(await incoming.text(), signature, secret); } catch { return answer({ error: 'invalid' }, 400); }
  try { if (payment) await theDesk(env).paymentChanged(payment); }
  catch { console.error('/api/stripe did not work'); return answer({ error: 'unavailable' }, 503); }
  return answer(true);
};

export default {
  async fetch(incoming, env): Promise<Response> {
    const path = new URL(incoming.url).pathname;
    if (!path.startsWith('/api/')) return env.ASSETS.fetch(incoming);
    const what = path.slice(5).replace(/\/$/, '');      // with a slash at the end, like every address on the site
    if (!['times', 'hold', 'find', 'pay', 'stripe'].includes(what)) return answer({ error: 'unknown' }, 404);
    if (incoming.method !== 'POST') return answer({ error: 'method' }, 405);
    if (what === 'stripe') return fromStripe(incoming, env);
    try {
      const body = await read(incoming);
      const trouble = TEST && env.CALENDAR !== 'setmore' ? TROUBLE.find(t => t === incoming.headers.get('X-Test-Trouble')) : undefined;
      const desk = theDesk(env);
      if (what === 'times') return answer(await desk.times(treatment(body.key), number(body.mine), trouble));
      if (what === 'hold') return answer(await desk.hold(request(body.request), number(body.mine), trouble));
      const id = number(body.id);
      if (what === 'find') return answer(id ? await desk.find(id, trouble) : null);
      return answer(id ? await desk.pay(id, trouble) : null);
    } catch (e) {
      if (e instanceof Wrong) return answer({ error: 'invalid' }, 400);
      console.error(`/api/${what} did not work`);
      return answer({ error: 'unavailable' }, 503);
    }
  },
} satisfies ExportedHandler<Cloudflare.Env>;
