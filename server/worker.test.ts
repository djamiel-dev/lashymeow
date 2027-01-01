// The door of the server: what may come in, what goes out, and everything the test bar can do. Paying is in stripe.test.ts.
import { env, exports } from 'cloudflare:workers';
import { reset, runInDurableObject } from 'cloudflare:test';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Booking } from '../src/lib/booking/contract';
import { inTilburg, phoneFault, plusDays, refillWeek } from '../src/lib/booking/rules';
import { theDesk } from './place';
import { pretendStripe } from './pretend-stripe';

const send = (what: string, body: unknown, headers: Record<string, string> = {}) => exports.default.fetch(new Request(`https://test.local/api/${what}/`, {
  method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body),
}));
const ask = async <T>(what: string, body: unknown, trouble = 'none') => (await send(what, body, { 'X-Test-Trouble': trouble })).json<T>();
const times = (mine?: string, trouble?: string) => ask<Record<string, string[]>>('times', { key: 'wet', mine }, trouble);
const NOBODY = { name: 'Testklant Zonnebloem', phone: '+31 6 0000 0000', email: 'zonnebloem@example.com', note: '' };
const request = async (part = {}) => {
  const [day, list] = Object.entries(await times())[0]!;
  return { ...NOBODY, key: 'wet', start: `${day}T${list[0]}`, lang: 'nl', ...part };
};
const hold = (r: object, trouble?: string, mine?: string) => ask<Booking | null>('hold', { request: r, mine }, trouble);
const desk = () => theDesk(env);

let printed: string[] = [];
beforeEach(() => {
  printed = [];
  pretendStripe();
  for (const how of ['log', 'warn', 'error'] as const) vi.spyOn(console, how).mockImplementation((...a) => { printed.push(a.map(String).join(' ')); });
});
afterEach(async () => { expect(printed.join('\n')).not.toMatch(/zonnebloem|0000 0000/i); vi.restoreAllMocks(); await reset(); });

test('my own time counts as free for me, and not for others', async () => {
  const r = await request(), b = (await hold(r))!, day = r.start.slice(0, 10), time = r.start.slice(11);
  expect(b.id).toMatch(/^[0-9a-f]{32}$/);
  expect((await times())[day] ?? []).not.toContain(time);
  expect((await times(b.id))[day]).toContain(time);
});

test('the test bar: no times, just taken, 20 seconds, outage', async () => {
  expect(await times(undefined, 'full')).toEqual({});
  const r = await request();
  expect(await hold(r, 'taken')).toBeNull();
  expect((await times())[r.start.slice(0, 10)] ?? []).not.toContain(r.start.slice(11));
  expect((await hold(await request(), 'short'))!.heldUntil - Date.now()).toBeLessThanOrEqual(20_000);
  for (const [what, body] of [['times', { key: 'wet' }], ['hold', { request: r }], ['find', { id: 'a'.repeat(32) }], ['pay', { id: 'a'.repeat(32) }]] as const)
    expect((await send(what, body, { 'X-Test-Trouble': 'down' })).status).toBe(503);
});

test('there are only times for a treatment we know', async () => {
  for (const body of [{}, { key: null }, { key: 'choose' }]) expect((await send('times', body)).status).toBe(400);
  expect((await send('hold', { request: await request({ key: undefined }) })).status).toBe(400);
});

test('extras make the appointment longer, may go on after closing time, but never through another appointment', async () => {
  const plain = await ask<Record<string, string[]>>('times', { key: 'mega' }), more = await ask<Record<string, string[]>>('times', { key: 'mega+wispy+remove-new' });
  const evenings = (days: Record<string, string[]>) => Object.entries(days).filter(([, list]) => list.includes('19:30')).map(([day]) => day);
  expect(evenings(more).length).toBeGreaterThan(3);         // 19:30 to 22:00 is exactly 150 minutes
  expect(evenings(more)).toEqual(evenings(plain));
  for (const [day, list] of Object.entries(more)) expect(plain[day]).toEqual(expect.arrayContaining(list));
  const count = (days: Record<string, string[]>) => Object.values(days).flat().length;
  expect(count(more)).toBeLessThan(count(plain));           // on Tuesdays there is a next appointment to keep clear of

  const day = evenings(more)[0]!;
  expect(await hold(await request({ key: 'mega+wispy+remove-new', start: `${day}T19:30` }))).toMatchObject({ status: 'held', key: 'mega+wispy+remove-new' });
  const [row] = await runInDurableObject(desk(), (_, { storage }) => storage.sql.exec('SELECT * FROM bookings').toArray());
  expect(row).toMatchObject({ minutes: 170, amount: 2000 });
});

test('a refill is only possible in the right week after the last appointment', async () => {
  for (const [n, week] of [[0, undefined], [1, 'week2'], [14, 'week2'], [15, 'week3'], [21, 'week3'], [22, undefined]] as const) expect(refillWeek('2027-03-20', plusDays('2027-03-20', n)), `${n} days`).toBe(week);
  const today = inTilburg(Date.now()).slice(0, 10), [day, [time]] = Object.entries(await ask<Record<string, string[]>>('times', { key: 'wet-week3' }))[0]! as [string, [string]];
  const r = { ...NOBODY, start: `${day}T${time}`, lang: 'nl' };
  const ahead = Math.round((Date.parse(day) - Date.parse(today)) / 86_400_000);
  const ok = (last: string | undefined, key: string) => send('hold', { request: { ...r, key, last } }).then(a => a.status);
  expect(ahead).toBeLessThanOrEqual(14);
  expect(await ok(plusDays(day, -22), 'wet-week3')).toBe(400);
  expect(await ok(plusDays(day, -15), 'wet-week2')).toBe(400);
  expect(await ok(plusDays(day, -14), 'wet-week3')).toBe(400);
  expect(await ok(plusDays(today, 1), 'wet-week2')).toBe(400);
  for (const last of [undefined, '', '2027-02-31', 'gisteren']) expect(await ok(last, 'wet-week3')).toBe(400);
  expect(await ok(plusDays(day, -21), 'wet-week3+wispy')).toBe(200);
  const [row] = await runInDurableObject(desk(), (_, { storage }) => storage.sql.exec('SELECT * FROM bookings').toArray());
  expect(JSON.parse(row!.customer as string).last).toBe(plusDays(day, -21));
});

test('what does not fit is refused', async () => {
  const good = await request();
  const wrong: Record<string, unknown>[] = [
    { key: 'wispy' }, { key: 'wet-new' }, { key: 'wet-week4' }, { key: '__proto__' },
    { key: 'wet+brown' }, { key: 'wet+wispy+wispy' }, { key: 'wet-week2+remove-new' }, { key: 'consult+wispy' }, { key: 'wet+' }, { key: '+wispy' }, { key: 5 }, { key: undefined },
    { start: '2027-02-31T10:00' }, { start: '2027-01-05' }, { start: `${good.start}:00` }, { start: "2027-01-05T10:00' OR 1=1" },
    { name: '' }, { name: 'x'.repeat(121) }, { name: ['a', 'b'] }, { phone: '12' }, { phone: 'bel me' }, { phone: '06 1234567' }, { phone: '98765 43210' }, { email: 'geen adres' }, { email: null },
    { note: 'x'.repeat(501) }, { note: undefined }, { lang: 'de' },
  ];
  for (const part of wrong) expect((await send('hold', { request: { ...good, ...part } })).status, JSON.stringify(part)).toBe(400);
  for (const body of ['', '{', '[]', 'null', '"wet"', 'x'.repeat(9000)]) expect((await send('hold', body)).status, body.slice(0, 9)).toBe(400);
  expect((await send('times', { key: 'nope' })).status).toBe(400);
  expect(await runInDurableObject(desk(), (_, { storage }) => storage.sql.exec('SELECT * FROM bookings').toArray())).toEqual([]);
});

test('a phone number: Dutch with 10 digits, or with a country code', () => {
  for (const good of ['0612345678', '06-12 34 56 78', '(06) 12345678', '013 1234567', '+31612345678', '+31 (0)6 12345678', '0031612345678', '+44 7911 123456', '0048 512 345 678', ' +32 470 12 34 56 ']) expect(phoneFault(good), good).toBeUndefined();
  for (const count of ['06 1234567', '06 123456789', '+31 6 1234567', '07911 123456']) expect(phoneFault(count), count).toBe('count');
  for (const code of ['98765 43210', '612345678']) expect(phoneFault(code), code).toBe('code');
  for (const form of ['', '12', 'bel me', '06+12345678', '+44 12', '0000000000']) expect(phoneFault(form), form).toBe('form');
});

test('another website cannot book: only JSON, only POST, no permission for others', async () => {
  expect((await send('hold', { request: await request() }, { 'Content-Type': 'text/plain' })).status).toBe(400);
  expect((await exports.default.fetch('https://test.local/api/times')).status).toBe(405);
  const asked = await exports.default.fetch(new Request('https://test.local/api/hold', { method: 'OPTIONS', headers: { Origin: 'https://evil.example' } }));
  expect(asked.headers.has('Access-Control-Allow-Origin')).toBe(false);
  expect((await send('nothing', {})).status).toBe(404);
});

test('an unknown or impossible booking number is simply no booking', async () => {
  for (const id of ['a'.repeat(32), 'x', '', null, { a: 1 }]) for (const what of ['find', 'pay']) expect(await ask(what, { id })).toBeNull();
  expect(await hold(await request(), 'none', 'not-a-number')).toMatchObject({ status: 'held' });
});

test('answers hold no customer details and are never stored by a browser', async () => {
  const answer = await send('hold', { request: await request({ minutes: 1, note: 'a\r\nb\u0000' }) });
  expect(answer.headers.get('Cache-Control')).toBe('no-store');
  expect(await answer.text()).not.toMatch(/zonnebloem|0000 0000/i);
  const [row] = await runInDurableObject(desk(), (_, { storage }) => storage.sql.exec('SELECT * FROM bookings').toArray());
  expect(row).toMatchObject({ minutes: 135, amount: 2000 });
  expect(JSON.parse(row!.customer as string).note).toBe('a\nb');
});

test('every treatment on the page has times', async () => {
  for (const key of ['consult', 'one', 'volume-week3', 'butterfly-week2']) expect(Object.keys(await ask('times', { key })).length, key).toBeGreaterThan(3);
  expect(plusDays('2027-02-28', 1)).toBe('2027-03-01');
});
