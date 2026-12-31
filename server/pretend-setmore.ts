// For the tests: answers instead of developer.setmore.com, so nothing goes online. It behaves like the real one did in our trial
// (docs/booking-plan.md): it refuses nothing that is double, and fails on removing something that is already gone.
import { vi } from 'vitest';
import business from '../src/data/business.json';
import services from '../src/data/services.json';

type Fields = Record<string, any>;
const PATH = /^\/api\/v2(\/.*)$/;

export const pretendSetmore = () => {
  const entries: Fields[] = [], customers: Fields[] = [], calls: { what: string; body?: Fields }[] = [];
  let tokens = 0, valid = '', n = 0, page = 100;
  const faults: { what: string; how: 'before' | 'after' | number }[] = [];
  const week: Fields = { MO: { hours: [{ start: 1170, end: 1320 }] }, TU: { hours: [{ start: 600, end: 1320 }], breaks: [{ start: 900, end: 1170 }] }, WE: { hours: [{ start: 1170, end: 1320 }] }, TH: {}, FR: { hours: [{ start: 1170, end: 1320 }] }, SA: {}, SU: {} };
  const rest = new Map<string, number>();
  const menu = [...services.sets.flatMap(s => Object.values(s.setmore)), ...services.extras.flatMap(e => e.setmore ?? [])];

  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const asked = new Request(input as RequestInfo, init as RequestInit), url = new URL(asked.url), path = PATH.exec(url.pathname)?.[1];
    if (url.hostname !== 'developer.setmore.com' || !path) throw new Error(`No test may reach ${url.hostname}`);
    const what = `${asked.method} ${path.split('/').slice(1, 3).join('/').replace(/\/(c|e)\d+$/, '')}`, text = await asked.text(), body = text ? JSON.parse(text) as Fields : undefined;
    calls.push({ what, body });
    const fault = faults[0]?.what === what ? faults.shift() : undefined;
    const say = (data: unknown, status = 200) => Response.json(data, { status }), no = (status: number) => say({ errors: [{ code: 'x', message: `about ${text}` }] }, status);
    if (fault?.how === 'before') throw new Error(`connection lost ${text}`);
    if (typeof fault?.how === 'number') return no(fault.how);
    const answer = (): Response => {
      if (path === '/o/oauth2/token') {
        if (url.searchParams.get('refreshToken') !== 'r1/made-up') return no(401);
        valid = `t${++tokens}`;
        return say({ response: true, data: { token: { access_token: valid, expires_in: 7199 } } });
      }
      if (asked.headers.get('Authorization') !== `Bearer ${valid}`) return no(401);
      const list = (all: Fields[]) => {
        const from = Number(url.searchParams.get('cursor') ?? 0), next = from + page;
        return say({ data: all.slice(from, next), ...(next < all.length && { cursor: String(next) }) });
      };
      const id = path.split('/').at(-1);
      if (what === 'GET services') return list(menu.map(s => ({ id: s, account_id: 'acc', buffer: { before: 0, after: rest.get(s) ?? 0 } })));
      if (what === 'GET working-hours/staffs') return say({ data: { week_day_config: week } });
      if (what === 'GET customers') return list(customers);
      if (what === 'GET bookings/staffs' && id === business.setmore.staff) {
        const from = Date.parse(url.searchParams.get('start_at')!), to = Date.parse(url.searchParams.get('end_at')!);
        return list(entries.filter(e => e.status !== 'CANCELLED' && Date.parse(e.start_at) < to && Date.parse(e.end_at) > from));
      }
      if (what === 'POST customers') { const c = { id: `c${++n}`, ...body }; customers.push(c); return say({ data: c }, 201); }
      if (what === 'POST bookings' || what === 'POST bookings/events') { const e = { id: `e${++n}`, status: 'CONFIRMED', ...body }; entries.push(e); return say({ data: e }); }
      const entry = asked.method === 'DELETE' && what === 'DELETE bookings' ? entries.find(e => e.id === id) : undefined;
      if (!entry || entry.status === 'CANCELLED') return no(500);
      entry.status = 'CANCELLED';
      return say({ data: entry });
    };
    const answered = answer();
    if (fault) throw new Error(`answer lost ${text}`);
    return answered;
  });

  return {
    calls, entries, customers, week, rest,
    did: (what: string) => calls.filter(c => c.what === what).length,
    now: (type: string) => entries.filter(e => e.status !== 'CANCELLED' && e.type === type),
    /** The next time this is asked: fails before it is done, is done without an answer, or is refused with a number */
    goesWrong(what: string, how: 'before' | 'after' | number = 'before', times = 1) { for (let i = 0; i < times; i++) faults.push({ what, how }); },
    forgetsToken() { valid = 'gone'; },
    pages(size: number) { page = size; },
  };
};
