// The door of the server: what may come in, what goes out, and everything the test bar and the test bank can do.
import { env, exports } from 'cloudflare:workers';
import { reset, runDurableObjectAlarm, runInDurableObject } from 'cloudflare:test';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Booking } from '../src/lib/booking/contract';
import { plusDays } from '../src/lib/booking/rules';
import { theDesk } from './place';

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
const find = (id: string) => ask<Booking | null>('find', { id });
const desk = () => theDesk(env);

let printed: string[] = [];
beforeEach(() => {
  printed = [];
  for (const how of ['log', 'warn', 'error'] as const) vi.spyOn(console, how).mockImplementation((...a) => { printed.push(a.map(String).join(' ')); });
});
afterEach(async () => { expect(printed.join('\n')).not.toMatch(/zonnebloem|0000 0000/i); vi.restoreAllMocks(); await reset(); });

test('a booking through the test bank', async () => {
  const r = await request(), b = (await hold(r))!;
  expect(b.id).toMatch(/^[0-9a-f]{32}$/);
  expect((await times())[r.start.slice(0, 10)] ?? []).not.toContain(r.start.slice(11));
  expect((await times(b.id))[r.start.slice(0, 10)]).toContain(r.start.slice(11));
  await ask('test/bank', { id: b.id, answer: 'failed' });
  expect(await find(b.id)).toMatchObject({ status: 'held', failed: true });
  await ask('test/bank', { id: b.id, answer: 'paid' });
  await runDurableObjectAlarm(desk());
  await vi.waitFor(async () => expect(await find(b.id)).toMatchObject({ status: 'confirmed' }), 3000);
});

test('the test bank: too late, and paid without a confirmation', async () => {
  const late = (await hold(await request()))!;
  await ask('test/bank', { id: late.id, answer: 'late' });
  expect(await find(late.id)).toMatchObject({ status: 'expired' });
  const stuck = (await hold(await request()))!;
  await ask('test/bank', { id: stuck.id, answer: 'stuck' });
  await runDurableObjectAlarm(desk());
  expect(await find(stuck.id)).toMatchObject({ status: 'processing' });
});

test('the test bar: no times, just taken, 20 seconds, outage', async () => {
  expect(await times(undefined, 'full')).toEqual({});
  const r = await request();
  expect(await hold(r, 'taken')).toBeNull();
  expect((await times())[r.start.slice(0, 10)] ?? []).not.toContain(r.start.slice(11));
  expect((await hold(await request(), 'short'))!.heldUntil - Date.now()).toBeLessThanOrEqual(20_000);
  for (const [what, body] of [['times', { key: 'wet' }], ['hold', { request: r }], ['find', { id: 'a'.repeat(32) }]] as const)
    expect((await send(what, body, { 'X-Test-Trouble': 'down' })).status).toBe(503);
});

test('what does not fit is refused', async () => {
  const good = await request();
  const wrong: Record<string, unknown>[] = [
    { key: 'wispy' }, { key: 'wet-new' }, { key: 'wet-week4' }, { key: '__proto__' }, { key: 5 }, { key: undefined },
    { start: '2027-02-31T10:00' }, { start: '2027-01-05' }, { start: `${good.start}:00` }, { start: "2027-01-05T10:00' OR 1=1" },
    { name: '' }, { name: 'x'.repeat(121) }, { name: ['a', 'b'] }, { phone: '12' }, { phone: 'bel me' }, { email: 'geen adres' }, { email: null },
    { note: 'x'.repeat(501) }, { note: undefined }, { lang: 'de' },
  ];
  for (const part of wrong) expect((await send('hold', { request: { ...good, ...part } })).status, JSON.stringify(part)).toBe(400);
  for (const body of ['', '{', '[]', 'null', '"wet"', 'x'.repeat(9000)]) expect((await send('hold', body)).status, body.slice(0, 9)).toBe(400);
  expect((await send('times', { key: 'nope' })).status).toBe(400);
  expect(await runInDurableObject(desk(), (_, { storage }) => storage.sql.exec('SELECT * FROM bookings').toArray())).toEqual([]);
});

test('another website cannot book: only JSON, only POST, no permission for others', async () => {
  expect((await send('hold', { request: await request() }, { 'Content-Type': 'text/plain' })).status).toBe(400);
  expect((await exports.default.fetch('https://test.local/api/times')).status).toBe(405);
  const asked = await exports.default.fetch(new Request('https://test.local/api/hold', { method: 'OPTIONS', headers: { Origin: 'https://evil.example' } }));
  expect(asked.headers.has('Access-Control-Allow-Origin')).toBe(false);
  expect((await send('nothing', {})).status).toBe(404);
});

test('an unknown or impossible booking number is simply no booking', async () => {
  for (const id of ['a'.repeat(32), 'x', '', null, { a: 1 }]) expect(await ask('find', { id })).toBeNull();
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
