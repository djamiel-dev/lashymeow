// Every way a booking can go, with a calendar and payments that do exactly what the test tells them to.
import { env } from 'cloudflare:workers';
import { reset, runDurableObjectAlarm, runInDurableObject } from 'cloudflare:test';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Request } from '../src/lib/booking/contract';
import { MINUTE, plusDays, inTilburg } from '../src/lib/booking/rules';
import type { Alert, Appointment, Calendar, PaymentState, Payments } from './outside';
import { fakeCalendar } from './test-desk';
import type { BookingDesk } from './worker';

const NOBODY = { name: 'Testklant Zonnebloem', phone: '0600000000', email: 'zonnebloem@example.com', note: 'gevoelige ogen' };
const PRIVATE = /Zonnebloem|0600000000|zonnebloem|gevoelige/i;

let desk: DurableObjectStub<BookingDesk>;
let clock = 0;                            // how much later it is for the desk, in ms
let log: string[];                        // what reached the outside world, in order
let blocks: Map<string, string>;          // booking id > start
let appointments: Appointment[];
let pays: Map<string, PaymentState>;
let alerts: Alert[];
let broken: Set<string>;                  // calls that fail
let printed: string[];

const call = async (name: string) => {
  await new Promise(done => setTimeout(done, 5));       // gives others the chance to come in between
  if (broken.has(name)) throw new Error(`${name} broke for ${NOBODY.name}`);     // errors from outside may repeat what we sent
};

/** Run the timer until there is nothing left to do at this moment */
const timer = async () => { for (let i = 0; i < 4; i++) await runDurableObjectAlarm(desk); };
const later = async (ms: number) => { clock += ms; await timer(); };
const stored = () => runInDurableObject(desk, (_, { storage }) =>
  JSON.stringify(storage.sql.exec<{ name: string }>(`SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_cf%' ESCAPE '\\'`).toArray()
    .map(({ name }) => storage.sql.exec(`SELECT * FROM "${name}"`).toArray())));

let day = '';
const ask = (part: Partial<Request> = {}): Request => ({ ...NOBODY, key: 'wet', start: `${day}T10:00`, lang: 'nl', ...part });
const other = (part: Partial<Request> = {}) => ask({ name: 'Iemand Anders', phone: '0611111111', email: 'ander@example.com', ...part });
const held = async (part?: Partial<Request>, mine?: string) => (await desk.hold(ask(part), mine))!;
const pay = (id: string, state: PaymentState = 'paid') => { pays.set(`p-${id}`, state); };
const kept = () => [...blocks.values()];

beforeEach(async () => {
  clock = 0; log = []; blocks = new Map(); appointments = []; pays = new Map(); alerts = []; broken = new Set(); printed = [];
  for (const how of ['log', 'warn', 'error', 'info', 'debug'] as const) vi.spyOn(console, how).mockImplementation((...a) => { printed.push(a.map(String).join(' ')); });
  day = plusDays(inTilburg(Date.now()).slice(0, 10), 7);
  const all = ['10:00', '10:30', '12:30', '15:00', '19:30'];
  const calendar: Calendar = {
    async free(from, to, _minutes, ignore) {
      await call('free');
      const taken = [...[...blocks].filter(([id]) => `b-${id}` !== ignore).map(([, start]) => start), ...appointments.map(a => a.start)];
      const days: Record<string, string[]> = {};
      for (let d = from; d <= to; d = plusDays(d, 1)) days[d] = all.filter(t => !taken.includes(`${d}T${t}`));
      return days;
    },
    async block(id, { start }) { await call('block'); log.push(`block ${start.slice(11)}`); blocks.set(id, start); return `b-${id}`; },
    async confirm(a) {
      await call('confirm');
      log.push(`confirm ${a.start.slice(11)}`);
      if (!appointments.some(x => x.id === a.id)) appointments.push(a);
      blocks.delete(a.id);
      await call('confirm-answer');       // the appointment is made, but we never hear about it
    },
    async release(id) { await call('release'); log.push(`release ${blocks.get(id)?.slice(11)}`); blocks.delete(id); },
  };
  const payments: Payments = {
    async create(id, amount) { await call('create'); log.push(`create ${amount}`); pays.set(`p-${id}`, 'open'); return `p-${id}`; },
    async state(p) { await call('state'); return pays.get(p)!; },
    async cancel(p) {
      await call('cancel');
      const state = pays.get(p)!;
      if (state === 'paid' || state === 'pending') return state;
      log.push('cancel'); pays.set(p, 'cancelled');
      return 'cancelled';
    },
  };
  desk = env.DESK.getByName('desk');
  await runInDurableObject(desk, d => {
    Object.assign(d, { calendar, payments, now: () => Date.now() + clock, alert: async (a: Alert) => { await call('alert'); alerts.push(a); } });
  });
});
afterEach(async () => {
  expect(printed.join('\n')).not.toMatch(PRIVATE);      // whatever happened, nobody is in the logs
  vi.restoreAllMocks();
  await reset();
});

test('a booking from start to end', async () => {
  const b = await held();
  expect(b).toMatchObject({ key: 'wet', start: `${day}T10:00`, status: 'held' });
  expect(b.heldUntil - Date.now()).toBeGreaterThan(14 * MINUTE);
  expect(log).toEqual(['block 10:00', 'create 2000']);
  pay(b.id);
  await desk.paymentChanged(`p-${b.id}`);
  await timer();
  expect(await desk.find(b.id)).toMatchObject({ status: 'confirmed' });
  expect(appointments).toEqual([{ id: b.id, key: 'wet', start: `${day}T10:00`, minutes: 135, paid: 2000, lang: 'nl', customer: NOBODY }]);
  expect(kept()).toEqual([]);
});

test('duration and amount come from our own data, whatever the browser sends', async () => {
  const b = (await desk.hold({ ...ask(), minutes: 5, amount: 1, price: 0 } as Request))!;
  pay(b.id); await desk.find(b.id); await timer();
  expect(appointments[0]).toMatchObject({ minutes: 135, paid: 2000 });
});

test('customer details: gone when confirmed, gone when expired, never in an answer', async () => {
  const a = await held(), b = (await desk.hold(ask({ start: `${day}T15:00`, note: 'gevoelige huid' })))!;
  expect(await stored()).toMatch(PRIVATE);
  expect(JSON.stringify([a, b, await desk.find(a.id), await desk.times('wet', a.id)])).not.toMatch(PRIVATE);
  expect(Object.keys(a).sort()).toEqual(['heldUntil', 'id', 'key', 'start', 'status']);
  pay(a.id); await desk.find(a.id); await timer();
  await later(16 * MINUTE);
  expect([(await desk.find(a.id))!.status, (await desk.find(b.id))!.status]).toEqual(['confirmed', 'expired']);
  expect(await stored()).not.toMatch(PRIVATE);
});

test('old bookings are forgotten', async () => {
  const b = await held();
  await later(16 * MINUTE);
  await later(25 * 60 * MINUTE);
  expect(await desk.find(b.id)).toBeNull();
  expect(await desk.find('0'.repeat(32))).toBeNull();
});

test('the bank sends the same message twice, also at the same moment: one appointment', async () => {
  const b = await held();
  pay(b.id);
  await Promise.all([1, 2, 3].map(() => desk.paymentChanged(`p-${b.id}`)));
  await timer();
  await desk.paymentChanged(`p-${b.id}`);
  await timer();
  expect(log.filter(l => l.startsWith('confirm'))).toHaveLength(1);
  expect(appointments).toHaveLength(1);
});

test('a message about an unknown payment, or before anything is paid, changes nothing', async () => {
  const b = await held();
  await desk.paymentChanged('p-unknown');
  await desk.paymentChanged(`p-${b.id}`);
  expect(await desk.find(b.id)).toMatchObject({ status: 'held' });
});

test('the message from the bank never comes: asking how it went is enough', async () => {
  const b = await held();
  pay(b.id);
  expect(await desk.find(b.id)).toMatchObject({ status: 'processing' });
  await timer();
  expect(await desk.find(b.id)).toMatchObject({ status: 'confirmed' });
});

test('a failed payment can be tried again', async () => {
  const b = await held();
  pay(b.id, 'failed');
  await desk.paymentChanged(`p-${b.id}`);
  expect(await desk.find(b.id)).toMatchObject({ status: 'held', failed: true });
  expect(kept()).toHaveLength(1);
  pay(b.id);
  await desk.paymentChanged(`p-${b.id}`);
  await timer();
  const done = await desk.find(b.id);
  expect(done).toMatchObject({ status: 'confirmed' });
  expect(done).not.toHaveProperty('failed');
});

test('paid, but the calendar fails: keep the time, keep trying, warn Emily once', async () => {
  const b = await held();
  broken.add('confirm');
  pay(b.id); await desk.paymentChanged(`p-${b.id}`); await timer();
  expect(await desk.find(b.id)).toMatchObject({ status: 'processing' });
  expect(alerts).toEqual([]);                       // one hiccup is no reason to disturb her
  for (let i = 0; i < 6; i++) await later(11 * MINUTE);
  expect(alerts).toEqual([{ start: `${day}T10:00`, key: 'wet' }]);
  expect(kept()).toEqual([`${day}T10:00`]);
  expect(await desk.hold(other())).toBeNull();
  broken.clear();
  await later(11 * MINUTE);
  expect(await desk.find(b.id)).toMatchObject({ status: 'confirmed' });
  expect(appointments).toHaveLength(1);
});

test('the warning to Emily fails: it is sent again later', async () => {
  const b = await held();
  broken.add('confirm').add('alert');
  pay(b.id); await desk.paymentChanged(`p-${b.id}`);
  for (let i = 0; i < 5; i++) await later(11 * MINUTE);
  expect(alerts).toEqual([]);
  broken.delete('alert');
  await later(11 * MINUTE);
  expect(alerts).toHaveLength(1);
});

test('the appointment is made but the answer gets lost: still one appointment', async () => {
  const b = await held();
  broken.add('confirm-answer');
  pay(b.id); await desk.paymentChanged(`p-${b.id}`); await timer();
  broken.clear();
  await later(MINUTE);
  expect(await desk.find(b.id)).toMatchObject({ status: 'confirmed' });
  expect(log.filter(l => l.startsWith('confirm'))).toHaveLength(2);
  expect(appointments).toHaveLength(1);
});

test('the calendar cannot be reached: no times, and nothing is kept or charged', async () => {
  broken.add('free');
  await expect(runInDurableObject(desk, d => d.times('wet'))).rejects.toThrow('did not work');
  await expect(runInDurableObject(desk, d => d.hold(ask()))).rejects.toThrow('did not work');
  expect(log).toEqual([]);
  broken.clear();
  expect(await held()).toMatchObject({ status: 'held' });
});

test('blocking the time or creating the payment fails: nothing stays behind', async () => {
  for (const what of ['block', 'create']) {
    broken.add(what);
    const error = await runInDurableObject(desk, d => d.hold(ask()).catch((e: Error) => e));
    expect(String(error)).toContain('did not work');
    expect(String(error)).not.toMatch(PRIVATE);
    broken.clear();
    expect(kept()).toEqual([]);
    expect(await stored()).not.toMatch(PRIVATE);
  }
  expect(await desk.hold(other())).toMatchObject({ status: 'held' });
});

test('not paid in time: first the payment is cancelled, then the time is free', async () => {
  const b = await held();
  await later(14 * MINUTE);
  expect(log).not.toContain('cancel');
  await later(2 * MINUTE);
  expect(log.slice(2)).toEqual(['cancel', 'release 10:00']);
  expect(await desk.find(b.id)).toMatchObject({ status: 'expired' });
  expect(await desk.hold(other())).toMatchObject({ status: 'held' });
});

test('time is up, but it turns out to be paid: the appointment is made', async () => {
  const b = await held();
  pay(b.id);                                        // and no message from the bank
  await later(16 * MINUTE);
  expect(await desk.find(b.id)).toMatchObject({ status: 'confirmed' });
  expect(log).not.toContain('release 10:00');
  expect(appointments).toHaveLength(1);
});

test('time is up while the bank is still working on it: the time stays kept until that is clear', async () => {
  for (const [end, status] of [['paid', 'confirmed'], ['failed', 'expired']] as const) {
    const start = `${day}T${end === 'paid' ? '10:00' : '15:00'}`, b = await held({ start });
    pay(b.id, 'pending');
    await later(16 * MINUTE);
    expect(await desk.find(b.id)).toMatchObject({ status: 'processing' });
    expect(kept()).toEqual([start]);
    pay(b.id, end);
    await later(2 * MINUTE);
    expect(await desk.find(b.id)).toMatchObject({ status });
  }
});

test('cancelling the payment fails: the time is not given away', async () => {
  const b = await held();
  broken.add('cancel');
  await later(16 * MINUTE);
  expect(kept()).toHaveLength(1);
  expect(await desk.hold(other())).toBeNull();
  broken.clear();
  await later(MINUTE);
  expect(log.slice(2)).toEqual(['cancel', 'release 10:00']);
  expect(await desk.find(b.id)).toMatchObject({ status: 'expired' });
});

test('freeing the time fails: it is tried again', async () => {
  const b = await held();
  broken.add('release');
  await later(16 * MINUTE);
  expect(await desk.find(b.id)).toMatchObject({ status: 'expired' });
  expect(kept()).toHaveLength(1);
  broken.clear();
  await later(MINUTE);
  expect(kept()).toEqual([]);
});

test('two people choose the same time at the same moment: one gets it', async () => {
  const both = await Promise.all([desk.hold(ask()), desk.hold(other())]);
  expect(both.filter(Boolean)).toHaveLength(1);
  expect(kept()).toHaveLength(1);
  expect(log.filter(l => l.startsWith('create'))).toHaveLength(1);
});

test('two times that overlap count as the same time, even if the calendar lags behind', async () => {
  await held();                                     // 10:00 to 12:15
  expect(await desk.hold(other({ start: `${day}T10:30` }))).toBeNull();
  expect(await desk.hold(other({ start: `${day}T12:30` }))).toMatchObject({ status: 'held' });
  expect((await desk.times('wet'))[day]).toEqual(['15:00', '19:30']);
});

test('choosing another time: the first one is freed, after the new one is kept', async () => {
  const a = await held(), b = await held({ start: `${day}T15:00` }, a.id);
  expect(log).toEqual(['block 10:00', 'create 2000', 'block 15:00', 'create 2000', 'cancel', 'release 10:00']);
  expect(kept()).toEqual([`${day}T15:00`]);
  expect(await desk.find(a.id)).toMatchObject({ status: 'expired' });
  expect(await desk.find(b.id)).toMatchObject({ status: 'held' });
});

test('choosing another time that overlaps my own', async () => {
  const a = await held();
  expect((await desk.times('wet', a.id))[day]).toContain('10:30');
  expect((await desk.times('wet'))[day]).not.toContain('10:30');
  expect(await held({ start: `${day}T10:30` }, a.id)).toMatchObject({ status: 'held' });
  expect(kept()).toEqual([`${day}T10:30`]);
});

test('choosing another time that is gone, or that fails: the first one stays', async () => {
  const a = await held();
  await desk.hold(other({ start: `${day}T15:00` }));
  expect(await desk.hold(ask({ start: `${day}T15:00` }), a.id)).toBeNull();
  broken.add('create');
  await expect(runInDurableObject(desk, d => d.hold(ask({ start: `${day}T19:30` }), a.id))).rejects.toThrow();
  broken.clear();
  expect(await desk.find(a.id)).toMatchObject({ status: 'held' });
  expect(kept().sort()).toEqual([`${day}T10:00`, `${day}T15:00`]);
});

test('choosing another time while the first is already paid: that one becomes the appointment', async () => {
  const a = await held();
  pay(a.id);
  expect(await desk.hold(ask({ start: `${day}T15:00` }), a.id)).toMatchObject({ id: a.id, status: 'processing' });
  await timer();
  expect(appointments.map(x => x.start)).toEqual([`${day}T10:00`]);
  expect(kept()).toEqual([]);
});

test('paid at the very moment another time is chosen: one appointment, nothing else is kept', async () => {
  const a = await held();
  await runInDurableObject(desk, d => {
    const { create } = d.payments;
    d.payments.create = async (...x) => { const made = await create(...x); pay(a.id); return made; };
  });
  expect(await desk.hold(ask({ start: `${day}T15:00` }), a.id)).toMatchObject({ id: a.id, status: 'processing' });
  await timer();
  expect(appointments.map(x => x.start)).toEqual([`${day}T10:00`]);
  expect(kept()).toEqual([]);
  expect([...pays.values()].sort()).toEqual(['cancelled', 'paid']);
});

test('the same time again: the same booking, with the newest details', async () => {
  const a = await held(), b = await held({ note: 'gevoelige huid' }, a.id);
  expect(b.id).toBe(a.id);
  expect(b.heldUntil).toBe(a.heldUntil);
  expect((await held({ note: 'gevoelige huid' })).id).toBe(a.id);        // the first answer never arrived, so no number
  expect(log).toEqual(['block 10:00', 'create 2000']);
  pay(a.id); await desk.find(a.id); await timer();
  expect(appointments[0]!.customer.note).toBe('gevoelige huid');
});

test('only times that are in the list can be booked', async () => {
  const today = inTilburg(Date.now()).slice(0, 10);
  for (const start of [`${day}T11:00`, `${today}T10:00`, `${plusDays(today, -7)}T10:00`, `${plusDays(today, 57)}T10:00`])
    expect(await desk.hold(ask({ start })), start).toBeNull();
  expect(log).toEqual([]);
  const days = Object.keys(await desk.times('wet')).sort();
  expect(days[0]! > today).toBe(true);
  expect(days.at(-1)).toBe(plusDays(today, 56));
});

test('the server stops halfway: the timer still cleans up', async () => {
  const b = await held();
  await runInDurableObject(desk, (_, { storage }) => { storage.sql.exec('UPDATE bookings SET payment = NULL, block = NULL'); });
  await later(16 * MINUTE);
  expect(kept()).toEqual([]);
  expect(await desk.find(b.id)).toMatchObject({ status: 'expired' });
  expect(await runInDurableObject(desk, (_, { storage }) => storage.getAlarm())).toBeGreaterThan(Date.now());
});

test('a block that turns up after we gave up on it is still removed', async () => {
  broken.add('block');
  await expect(runInDurableObject(desk, d => d.hold(ask()))).rejects.toThrow();
  const [id] = await runInDurableObject(desk, (_, { storage }) => storage.sql.exec<{ id: string }>('SELECT id FROM bookings').toArray().map(r => r.id));
  blocks.set(id!, `${day}T10:00`);          // the calendar was only slow
  await later(6 * MINUTE);
  expect(kept()).toEqual([]);
  expect(await stored()).not.toContain(id);
});

test('the made-up calendar: opening hours, blocks and appointments', async () => {
  await runInDurableObject(desk, async (_, { storage }) => {
    const c = fakeCalendar(storage.sql), wet = { key: 'wet', minutes: 135, over: 0 }, days = await c.free('2027-01-04', '2027-01-31', wet);
    expect(days).not.toHaveProperty('2027-01-07');                       // Thursday
    expect(days).not.toHaveProperty('2027-01-09');                       // Saturday
    const [free, [time]] = Object.entries(days)[0]! as [string, [string]], slot = { key: 'wet', start: `${free}T${time}`, minutes: 135 };
    await c.block('x', slot);
    expect((await c.free(free, free, wet))[free] ?? []).not.toContain(time);
    expect((await c.free(free, free, wet, 'x'))[free]).toContain(time);
    await c.release('x', 'x');
    expect((await c.free(free, free, wet))[free]).toContain(time);
  });
});
