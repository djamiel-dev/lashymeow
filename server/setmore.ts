// Setmore: Emily's real calendar, filled in for the desk (outside.ts). What it can do and how it behaves: docs/booking-plan.md.
//
// Setmore stops nothing by itself: it takes two appointments at the same time and makes the same customer twice. So we check both here.
// Everything we add carries our booking number in `source`. That is how we find it back, and why every call is safe to repeat.
// Nothing from Setmore is stored or logged. An error only says which kind of call failed: an address could hold the key.
import type { Customer, Key, Start } from '../src/lib/booking/contract';
import { asTime, DAY, inMinutes, inTilburg, MINUTE, plusDays, weeksAhead } from '../src/lib/booking/rules';
import business from '../src/data/business.json';
import services from '../src/data/services.json';
import type { Appointment, Calendar } from './outside';

const BASE = 'https://developer.setmore.com/api/v2', STAFF = business.setmore.staff;
const STEP = 15;                  // minutes between two start times, the same as on her Setmore page
const TRY = 3500, ALL = 9000;     // one answer, and everything together: just within what the desk waits. After that nothing new is started.

interface Entry { id: string; type: string; status: string; service_id?: string; consumer_ids?: string[]; start_at: string; end_at: string; source?: string }
interface Way { value: string }
interface Contact { id: string; first_name?: string; last_name?: string; email_addresses?: Way[]; phone_numbers?: Way[] }
interface Service { id: string; account_id: string; buffer?: { after?: number } }
interface Span { start: number; end: number }
type Week = Record<string, { hours?: Span[]; breaks?: Span[] }>;

const WEEKDAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const CURRENT = (e: Entry) => e.status !== 'CANCELLED';

/** From a time in Tilburg to the real moment */
export const moment = (start: Start): number => {
  const guess = Date.parse(`${start}Z`);
  return guess - (Date.parse(`${inTilburg(guess)}Z`) - guess);
};
const iso = (ms: number) => new Date(ms).toISOString().replace('.000', '');

/** Which service in Setmore, what it costs and which extras are with it */
const treatment = (key: Key) => {
  const [main = '', ...added] = key.split('+'), extras = added.map(id => services.extras.find(e => e.id === id)!);
  const [, id, week = 'new'] = /^(.+?)(?:-(week2|week3))?$/.exec(main) ?? [], w = week as 'new' | 'week2' | 'week3';
  const set = services.sets.find(s => s.id === id), alone = services.extras.find(e => e.id === main);
  const service = set?.setmore[w] ?? alone?.setmore;
  if (!service) throw new Error('Unknown treatment');
  return { service, extras, cost: (set?.[w].price ?? alone?.price ?? 0) + extras.reduce((sum, e) => sum + e.price, 0) };
};

// ---- Recognising a customer
/** The same number, however it is written: 06 12345678, +31 6 12345678, 0031 (0)6 12345678 */
export const samePhone = (phone: string): string => {
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  else if (!phone.trim().replace('(', '').startsWith('+') && digits.startsWith('0')) digits = `31${digits.slice(1)}`;
  else if (/^6\d{8}$/.test(digits)) digits = `31${digits}`;
  return digits.replace(/^310/, '31');
};
const sameEmail = (email: string) => email.trim().toLowerCase();
const firstName = (name = '') => (name.trim().split(/\s+/)[0] ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Who of the customers in Setmore this is, and what Emily should know about that */
export const recognise = (contacts: Contact[], { name, phone, email }: Customer): { known?: Contact; notes: string[] } => {
  const byEmail = contacts.filter(c => c.email_addresses?.some(e => sameEmail(e.value) === sameEmail(email)));
  const byPhone = contacts.filter(c => c.phone_numbers?.some(p => samePhone(p.value) === samePhone(phone)));
  const samePerson = byPhone.filter(c => firstName(c.first_name) === firstName(name));
  const known = byEmail[0] ?? samePerson[0], notes: string[] = [];
  if (new Set([...byEmail, ...samePerson].map(c => c.id)).size > 1) notes.push('Let op: deze klant staat dubbel in Setmore. Je kunt de profielen samenvoegen.');
  if (!known) return { notes: byPhone.length ? ['Let op: er is al een klant met dit telefoonnummer, maar met een andere naam.'] : notes };

  // Never change what is already there: anyone can fill in someone else's email address, and Emily sends her own address to the number on file
  const other: string[] = [];
  if (`${known.first_name ?? ''} ${known.last_name ?? ''}`.trim().toLowerCase() !== name.trim().replace(/\s+/g, ' ').toLowerCase()) other.push(name.trim());
  if (!byPhone.includes(known)) other.push(phone);
  if (!byEmail.includes(known)) other.push(email);
  if (other.length) notes.push(`Let op: anders ingevuld dan in het klantprofiel: ${other.join(', ')}. Klopt dit?`);
  return { known, notes };
};

// ---- Free times
export interface Agenda { week: Week; entries: Entry[]; /** minutes to keep free after a service */ rest: (service?: string) => number }

/** Exactly what Setmore shows on her own page (compared on 1 January 2027), but also for our own block and for extras after closing time */
export const freeTimes = (from: string, to: string, { key, minutes, over }: { key: Key; minutes: number; over: number }, { week, entries, rest }: Agenda, ignore?: string) => {
  const after = rest(treatment(key).service), days: Record<string, string[]> = {};
  const busy = entries.filter(e => CURRENT(e) && e.id !== ignore)
    .map(e => ({ start: inTilburg(Date.parse(e.start_at)), end: inTilburg(Date.parse(e.end_at)), rest: rest(e.service_id) }));
  for (let day = from; day <= to; day = plusDays(day, 1)) {
    const { hours = [], breaks = [] } = week[WEEKDAYS[new Date(`${day}T00:00Z`).getUTCDay()]!] ?? {};
    // Holidays are one long entry, so an entry can also cover a whole day
    const taken = [...breaks, ...busy.filter(b => b.start.slice(0, 10) <= day && b.end.slice(0, 10) >= day).map(b => ({
      start: b.start.slice(0, 10) < day ? 0 : inMinutes(b.start.slice(11)),
      end: b.end.slice(0, 10) > day ? 1440 : inMinutes(b.end.slice(11)) + b.rest,
    }))];
    for (const h of hours) for (let t = h.start; t + minutes - over + after <= h.end; t += STEP) {
      if (!taken.some(b => t < b.end && t + minutes + after > b.start)) (days[day] ??= []).push(asTime(t));
    }
  }
  return days;
};

// ---- Talking to Setmore
class Refused extends Error { constructor(what: string, readonly status: number) { super(`Setmore: ${what} ${status}`); } }

export const setmoreCalendar = (env: Cloudflare.Env): Calendar => {
  let token: { value: string; until: number } | undefined;
  let menu: { account: string; rest: Map<string, number>; until: number } | undefined;

  /** Everything the desk asks in one go, with one deadline */
  const begin = () => {
    const end = AbortSignal.timeout(ALL);
    const send = async (method: string, path: string, { query, body }: { query?: Record<string, string>; body?: object } = {}) => {
      const what = `${method} ${path.split('/')[1]}`;
      let response: Response;
      try {
        response = await fetch(`${BASE}${path}${query ? `?${new URLSearchParams(query)}` : ''}`, {
          method, signal: method === 'GET' ? AbortSignal.any([end, AbortSignal.timeout(TRY)]) : end,
          headers: { ...(token && { Authorization: `Bearer ${token.value}` }), ...(body && { 'Content-Type': 'application/json' }) },
          ...(body && { body: JSON.stringify(body) }),
        });
        if (response.ok) return response.status === 204 ? undefined : await response.json();
      } catch { throw new Refused(what, 0); }
      await response.body?.cancel();
      throw new Refused(what, response.status);
    };
    /** Only reading is tried again right away. For the rest the desk comes back later, and then we look first. */
    const again = async <T>(ask: () => Promise<T>): Promise<T> => {
      try { return await ask(); }
      catch (e) { if (e instanceof Refused && !end.aborted && (e.status === 0 || e.status >= 500)) return ask(); throw e; }
    };
    const login = async () => {
      if (token && token.until > Date.now()) return;
      token = undefined;
      const refreshToken = env.SETMORE_REFRESH_TOKEN;
      if (!refreshToken) throw new Error('SETMORE_REFRESH_TOKEN is missing');
      const { data } = await again(() => send('GET', '/o/oauth2/token', { query: { refreshToken } })) as { data: { token: { access_token: string; expires_in: number } } };
      token = { value: data.token.access_token, until: Date.now() + data.token.expires_in * 1000 - 5 * MINUTE };
    };
    const call = async <T>(method: string, path: string, options?: { query?: Record<string, string>; body?: object }): Promise<T> => {
      await login();
      const ask = () => send(method, path, options) as Promise<T>;
      try { return await (method === 'GET' ? again(ask) : ask()); }
      catch (e) {
        if (!(e instanceof Refused) || e.status !== 401) throw e;
        token = undefined; await login();       // no longer valid, although it should be. Refused, so nothing was done yet.
        return ask();
      }
    };
    const all = async <T>(path: string, query: Record<string, string>): Promise<T[]> => {
      const list: T[] = [];
      for (let cursor: string | undefined; ;) {
        const page = await call<{ data: T[]; cursor?: string }>('GET', path, { query: { ...query, limit: '100', ...(cursor && { cursor }) } });
        list.push(...page.data);
        if (!page.cursor || page.cursor === cursor) return list;
        cursor = page.cursor;
      }
    };
    return {
      call, login,
      contacts: () => all<Contact>('/customers', {}),
      entries: (from: string, to: string) => all<Entry>(`/bookings/staffs/${STAFF}`, { start_at: iso(moment(`${from}T00:00`)), end_at: iso(moment(`${plusDays(to, 1)}T00:00`)) }),
      week: async () => (await call<{ data: { week_day_config: Week } }>('GET', `/working-hours/staffs/${STAFF}`)).data.week_day_config,
      menu: async () => {
        if (!menu || menu.until < Date.now()) {
          const list = await all<Service>('/services', {});
          if (!list[0]) throw new Error('Setmore has no services');
          menu = { account: list[0].account_id, rest: new Map(list.map(s => [s.id, s.buffer?.after ?? 0])), until: Date.now() + 10 * MINUTE };
        }
        return menu;
      },
    };
  };
  type Line = ReturnType<typeof begin>;

  const source = (id: string) => `lashymeow-${id}`;
  /** Everything that could be ours: from yesterday to the last day that can be booked */
  const window = () => { const today = inTilburg(Date.now()).slice(0, 10); return [plusDays(today, -1), plusDays(today, weeksAhead * 7 + 1)] as const; };
  /** Setmore fails on removing something that is already gone, so only remove what is still there */
  const remove = async (line: Line, entries: Entry[], id: string, block: string | null) => {
    for (const e of entries) if (CURRENT(e) && e.type === 'EVENT' && (e.id === block || e.source === source(id))) await line.call('DELETE', `/bookings/${e.id}`);
  };

  return {
    async free(from, to, wanted, ignore) {
      const line = begin();
      await line.login();         // once, before asking three things at the same time
      const [{ rest }, week, entries] = await Promise.all([line.menu(), line.week(), line.entries(from, to)]);
      return freeTimes(from, to, wanted, { week, entries, rest: id => rest.get(id ?? '') ?? 0 }, ignore);
    },

    async block(id, { key, start, minutes }) {
      const line = begin(), { account, rest } = await line.menu(), from = moment(start);
      const { data } = await line.call<{ data: Entry }>('POST', '/bookings/events', { body: {
        type: 'EVENT', account_id: account, provider_id: STAFF, source: source(id), title: 'Website: wordt nu geboekt',
        notes: 'Iemand is aan het betalen op de website. Dit verdwijnt vanzelf, of wordt een afspraak.',
        start_at: iso(from), end_at: iso(from + (minutes + (rest.get(treatment(key).service) ?? 0)) * MINUTE),
      } });
      return data.id;
    },

    async confirm({ id, key, start, minutes, customer, lang, last, paid }, block) {
      const line = begin(), entries = await line.entries(...window());
      if (!entries.some(e => CURRENT(e) && e.type === 'APPOINTMENT' && e.source === source(id))) {
        const { account } = await line.menu(), { service, extras, cost } = treatment(key), from = moment(start);
        const { known, notes } = recognise(await line.contacts(), customer);
        const next = known && entries.filter(e => CURRENT(e) && Date.parse(e.start_at) > Date.now() && e.consumer_ids?.includes(known.id)).map(e => inTilburg(Date.parse(e.start_at)).replace('T', ' ')).sort();
        const who = known?.id ?? (await line.call<{ data: Contact }>('POST', '/customers', { body: {
          first_name: customer.name.trim().split(/\s+/)[0], last_name: customer.name.trim().split(/\s+/).slice(1).join(' '),
          email_addresses: [{ value: customer.email.trim(), primary: true }], phone_numbers: [{ value: `+${samePhone(customer.phone)}`, primary: true }],
        } })).data.id;
        await line.call('POST', '/bookings', { body: {
          type: 'APPOINTMENT', account_id: account, provider_id: STAFF, consumer_ids: [who], service_id: service, cost, source: source(id),
          start_at: iso(from), end_at: iso(from + minutes * MINUTE),
          notes: [
            `€${paid / 100} aanbetaald via de website.`,
            ...(extras.length ? [`Extra: ${extras.map(e => e.name).join(', ')}.`] : []),
            ...(last ? [`Vorige afspraak volgens de klant: ${last.split('-').reverse().join('-')}.`] : []),
            ...(customer.note ? [`Opmerking: ${customer.note}`] : []),
            ...(lang === 'en' ? ['Boekte in het Engels.'] : []),
            ...(next?.length ? [`Let op: deze klant heeft ook een afspraak op ${next.join(' en ')}.`] : []),
            ...notes,
          ].join('\n').slice(0, 1500),
        } });
      }
      await remove(line, entries, id, block);
    },

    async release(id, block) {
      const line = begin();
      await remove(line, await line.entries(...window()), id, block);
    },
  };
};
