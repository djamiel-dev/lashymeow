// The booking server: checks what comes in from the browser and passes it on to the desk. Everything else is the static site.
// Nothing is logged about who is booking.
import type { Request as Booked } from '../src/lib/booking/contract';
import { checks, longest, minutesFor, TEST } from '../src/lib/booking/rules';
import { ANSWERS, TROUBLE } from '../src/lib/booking/trouble';
import { LANGS } from '../src/lib/routes';
import { theDesk } from './place';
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
  if (typeof value !== 'string' || value.length > 40 || !minutesFor(value)) throw new Wrong();
  return value;
};
const moment = (value: unknown) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) throw new Wrong();
  const date = new Date(`${value}Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 16) !== value) throw new Wrong();     // no 31 February
  return value;
};
const text = (value: unknown, name: keyof typeof longest) => {
  if (typeof value !== 'string' || value.length > longest[name]) throw new Wrong();
  // Only a note can have more than one line, and nothing has invisible control characters
  const clean = (name === 'note' ? value.replace(/\r\n?/g, '\n') : value).replace(name === 'note' ? /[^\P{Cc}\n]/gu : /\p{Cc}/gu, ' ').trim();
  if (name !== 'note' && !checks[name](clean)) throw new Wrong();
  return clean;
};
/** Only what we know is passed on, so a price or duration from a browser never gets anywhere */
const request = (value: unknown): Booked => {
  const r = fields(value), lang = LANGS.find(l => l === r.lang);
  if (!lang) throw new Wrong();
  return {
    key: treatment(r.key), start: moment(r.start), lang,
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

export default {
  async fetch(incoming, env): Promise<Response> {
    const path = new URL(incoming.url).pathname;
    if (!path.startsWith('/api/')) return env.ASSETS.fetch(incoming);
    const what = path.slice(5).replace(/\/$/, '');      // with a slash at the end, like every address on the site
    if (!['times', 'hold', 'find', ...(TEST ? ['test/bank'] : [])].includes(what)) return answer({ error: 'unknown' }, 404);
    if (incoming.method !== 'POST') return answer({ error: 'method' }, 405);
    try {
      const body = await read(incoming);
      const trouble = TEST ? TROUBLE.find(t => t === incoming.headers.get('X-Test-Trouble')) : undefined;
      const desk = theDesk(env);
      if (what === 'times') return answer(await desk.times(treatment(body.key), number(body.mine), trouble));
      if (what === 'hold') return answer(await desk.hold(request(body.request), number(body.mine), trouble));
      const id = number(body.id);
      if (what === 'find') return answer(id ? await desk.find(id, trouble) : null);
      const said = ANSWERS.find(a => a === body.answer);
      if (!id || !said) throw new Wrong();
      await desk.bank(id, said);
      return answer(true);
    } catch (e) {
      if (e instanceof Wrong) return answer({ error: 'invalid' }, 400);
      console.error(`/api/${what} did not work`);
      return answer({ error: 'unavailable' }, 503);
    }
  },
} satisfies ExportedHandler<Cloudflare.Env>;
