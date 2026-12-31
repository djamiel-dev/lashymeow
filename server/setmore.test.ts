// Setmore as Emily's calendar: free times, no double appointments, no double customers, and what happens when an answer never comes.
import { env } from 'cloudflare:workers';
import { reset, runInDurableObject } from 'cloudflare:test';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import services from '../src/data/services.json';
import { inTilburg, lengthOf, plusDays } from '../src/lib/booking/rules';
import type { Appointment, Calendar } from './outside';
import { pretendSetmore } from './pretend-setmore';
import { BookingDesk } from './test-desk';
import { freeTimes, moment, recognise, samePhone, setmoreCalendar } from './setmore';

const NOBODY = { name: 'Testklant Zonnebloem', phone: '06 00000000', email: 'zonnebloem@example.com', note: 'gevoelige ogen' };
const WET = services.sets.find(s => s.id === 'wet')!, ID = 'a'.repeat(32);
let setmore: ReturnType<typeof pretendSetmore>, calendar: Calendar, printed: string[], tuesday: string;

beforeEach(() => {
  printed = [];
  for (const how of ['log', 'warn', 'error', 'info', 'debug'] as const) vi.spyOn(console, how).mockImplementation((...a) => { printed.push(a.map(String).join(' ')); });
  setmore = pretendSetmore();
  calendar = setmoreCalendar(env);
  tuesday = plusDays(inTilburg(Date.now()).slice(0, 10), 7);
  while (new Date(`${tuesday}T00:00Z`).getUTCDay() !== 2) tuesday = plusDays(tuesday, 1);
});
afterEach(() => { expect(printed).toEqual([]); vi.restoreAllMocks(); });

const wanted = (key = 'wet') => ({ key, ...lengthOf(key)! });
const times = async (key = 'wet', ignore?: string, day = tuesday) => (await calendar.free(day, day, wanted(key), ignore))[day] ?? [];
const booked = (part: Partial<Appointment> = {}): Appointment => ({ id: ID, key: 'wet', start: `${tuesday}T19:30`, minutes: 135, customer: NOBODY, lang: 'nl', paid: 2000, ...part });
const entry = (day: string, from: string, to: string, part = {}) => setmore.entries.push({ id: `x${setmore.entries.length}`, type: 'APPOINTMENT', status: 'CONFIRMED', start_at: new Date(moment(`${day}T${from}`)).toISOString(), end_at: new Date(moment(`${day}T${to}`)).toISOString(), ...part });
const contact = (first_name: string, last_name: string, email: string, phone: string) => {
  const c = { id: `k${setmore.customers.length}`, first_name, last_name, email_addresses: [{ value: email }], phone_numbers: [{ value: phone }] };
  setmore.customers.push(c); return c;
};
const made = () => setmore.now('APPOINTMENT').filter(e => e.source === `lashymeow-${ID}`);

test('a time in Tilburg is the right moment, in winter and in summer', () => {
  expect(new Date(moment('2027-02-24T19:30')).toISOString()).toBe('2027-02-24T18:30:00.000Z');
  expect(new Date(moment('2027-07-06T10:00')).toISOString()).toBe('2027-07-06T08:00:00.000Z');
});

test('free times: working hours, break, appointments and holidays', async () => {
  expect(await times()).toEqual(['10:00', '10:15', '10:30', '10:45', '11:00', '11:15', '11:30', '11:45', '12:00', '12:15', '12:30', '12:45', '19:30', '19:45']);
  entry(tuesday, '10:00', '12:15'); entry(tuesday, '19:30', '21:00', { status: 'CANCELLED' });
  expect(await times()).toEqual(['12:15', '12:30', '12:45', '19:30', '19:45']);
  expect(await times('wet', undefined, plusDays(tuesday, 2))).toEqual([]);        // closed on Thursdays
  setmore.entries.push({ id: 'holiday', type: 'OFFHOURS', status: 'CONFIRMED', start_at: `${plusDays(tuesday, -3)}T10:00:00Z`, end_at: `${plusDays(tuesday, 3)}T10:00:00Z` });
  expect(await times()).toEqual([]);
});

test('the time Emily keeps free after a treatment counts, before and after', async () => {
  setmore.rest.set(WET.setmore.new, 15);
  expect(await times()).toEqual(expect.not.arrayContaining(['12:45', '19:45']));
  entry(tuesday, '10:00', '10:15', { service_id: WET.setmore.new });
  expect((await times())[0]).toBe('10:30');
});

test('only extras may go on after closing time, and never through an appointment', async () => {
  const day = plusDays(tuesday, 1);
  expect(await times('mega', undefined, day)).toEqual(['19:30']);
  expect(await times('mega+wispy+remove-new', undefined, day)).toEqual(['19:30']);
  entry(day, '22:00', '22:30');
  expect(await times('mega', undefined, day)).toEqual(['19:30']);
  expect(await times('mega+wispy+remove-new', undefined, day)).toEqual([]);
});

test('my own block counts as free for me only, and goes away again', async () => {
  const block = await calendar.block(ID, { key: 'wet', start: `${tuesday}T19:30`, minutes: 135 });
  expect(await times()).not.toContain('19:30');
  expect(await times('wet', block)).toContain('19:30');
  expect(JSON.stringify(setmore.entries)).not.toMatch(/zonnebloem/i);
  await calendar.release(ID, block);
  expect(await times()).toContain('19:30');
  await calendar.release(ID, block);        // Setmore itself fails on this
  expect(setmore.did('DELETE bookings')).toBe(1);
});

test('a block we never got an answer about is still found', async () => {
  entry(tuesday, '10:00', '12:15');
  setmore.goesWrong('POST bookings/events', 'after');
  await expect(calendar.block(ID, { key: 'wet', start: `${tuesday}T19:30`, minutes: 135 })).rejects.toThrow();
  expect(setmore.did('POST bookings/events')).toBe(1);      // never tried again by itself
  await calendar.release(ID, null);
  expect(setmore.now('EVENT')).toEqual([]);
  expect(setmore.now('APPOINTMENT')).toHaveLength(1);       // someone else's
});

test('the appointment replaces the block, with everything Emily needs', async () => {
  const key = 'wet+wispy+remove-new', { minutes } = lengthOf(key)!, block = await calendar.block(ID, { key, start: `${tuesday}T19:30`, minutes });
  await calendar.confirm(booked({ key, minutes, lang: 'en' }), block);
  expect(setmore.now('EVENT')).toEqual([]);
  const [a] = made();
  expect(a).toMatchObject({ service_id: WET.setmore.new, cost: WET.new.price + 10, consumer_ids: [setmore.customers[0]!.id] });
  expect((Date.parse(a!.end_at) - Date.parse(a!.start_at)) / 60_000).toBe(minutes);
  expect(a!.notes).toBe('€20 aanbetaald via de website.\nExtra: Wispy / spikes accenten, Verwijderen + nieuwe set.\nOpmerking: gevoelige ogen\nBoekte in het Engels.');
  expect(setmore.customers).toMatchObject([{ first_name: 'Testklant', last_name: 'Zonnebloem', phone_numbers: [{ value: '+31600000000' }] }]);
});

test('a refill and a consultation go to their own service', async () => {
  await calendar.confirm(booked({ key: 'wet-week2', minutes: 105 }), null);
  await calendar.confirm(booked({ id: 'b'.repeat(32), key: 'consult', minutes: 150 }), null);
  expect(setmore.now('APPOINTMENT').map(a => [a.service_id, a.cost])).toEqual([[WET.setmore.week2, WET.week2.price], [services.extras.find(e => e.id === 'consult')!.setmore, 0]]);
});

test.each(['POST bookings', 'POST customers', 'DELETE bookings'])('the answer to %s gets lost: still one appointment and one customer', async what => {
  const block = await calendar.block(ID, { key: 'wet', start: `${tuesday}T19:30`, minutes: 135 });
  setmore.goesWrong(what, 'after');
  await expect(calendar.confirm(booked(), block)).rejects.toThrow();
  await calendar.confirm(booked(), block);
  expect(made()).toHaveLength(1);
  expect(setmore.customers).toHaveLength(1);
  expect(setmore.now('EVENT')).toEqual([]);
});

test('no appointment means the block stays', async () => {
  const block = await calendar.block(ID, { key: 'wet', start: `${tuesday}T19:30`, minutes: 135 });
  setmore.goesWrong('POST bookings', 500);
  await expect(calendar.confirm(booked(), block)).rejects.toThrow();
  expect(setmore.now('EVENT')).toHaveLength(1);
});

test('no list of customers means no new customer', async () => {
  setmore.goesWrong('GET customers', 'before', 2);
  await expect(calendar.confirm(booked(), null)).rejects.toThrow();
  expect(setmore.did('POST customers') + setmore.did('POST bookings')).toBe(0);
});

test('someone who has been here before is not made again, also far down the list', async () => {
  setmore.pages(2);
  for (let i = 0; i < 5; i++) contact('Iemand', `Anders ${i}`, `ander${i}@example.com`, `061111111${i}`);
  const me = contact('Testklant', 'Zonnebloem', 'Zonnebloem@Example.com ', '+31 6 00000000'), before = JSON.stringify(me);
  entry(tuesday, '10:00', '12:15', { consumer_ids: [me.id] });
  await calendar.confirm(booked(), null);
  expect(setmore.did('POST customers')).toBe(0);
  expect(made()[0]).toMatchObject({ consumer_ids: [me.id], notes: expect.stringContaining(`heeft ook een afspraak op ${tuesday} 10:00`) });
  expect(JSON.stringify(me)).toBe(before);
});

test('recognising: email first, then phone with the same first name', () => {
  const c = (id: string, first_name: string, email: string, phone: string) => ({ id, first_name, last_name: 'Zonnebloem', email_addresses: [{ value: email }], phone_numbers: [{ value: phone }] });
  const who = (...list: ReturnType<typeof c>[]) => { const { known, notes } = recognise(list, NOBODY); return [known?.id, notes.join(' ')]; };
  const mail = 'zonnebloem@example.com', tel = '+31600000000';
  expect(who(c('1', 'Testklant', mail, tel))).toEqual(['1', '']);
  expect(who(c('1', 'Testklant', 'oud@example.com', '0031 6 0000 0000'))).toEqual(['1', expect.stringContaining('zonnebloem@example.com')]);
  expect(who(c('1', 'Testklant', mail, '0699999999'))).toEqual(['1', expect.stringContaining('06 00000000')]);     // the number on file stays
  expect(who(c('1', 'Moeder', 'moeder@example.com', tel))).toEqual([undefined, expect.stringContaining('andere naam')]);
  expect(who(c('1', 'Testklant', 'oud@example.com', tel), c('2', 'Testklant', mail, tel))).toEqual(['2', expect.stringContaining('dubbel')]);
  expect(who(c('1', 'Ander', 'ander@example.com', '0612345678'))).toEqual([undefined, '']);
});

test('the same phone number in every way people write it', () => {
  for (const n of ['06 12345678', '06-12345678', '+31 6 12345678', '+31 (0)6 12345678', '(+31) 612345678', '0031612345678', '612345678', '31612345678']) expect(samePhone(n)).toBe('31612345678');
  expect(samePhone('+32 470 12 34 56')).toBe('32470123456');
});

test('the token: once, again when it is refused, and never in an error', async () => {
  await times(); await times();
  expect(setmore.did('GET o/oauth2')).toBe(1);
  setmore.forgetsToken();
  await calendar.block(ID, { key: 'wet', start: `${tuesday}T19:30`, minutes: 135 });
  expect(setmore.did('GET o/oauth2')).toBe(2);
  expect(setmore.now('EVENT')).toHaveLength(1);
  setmore.goesWrong('POST bookings', 'before');
  const error = await calendar.confirm(booked(), null).catch(String);
  expect(error).toContain('POST bookings');
  expect(error).not.toMatch(/made-up|zonnebloem|0000/i);
});

test('reading is tried once more, and then it is an outage', async () => {
  await times();
  setmore.goesWrong('GET bookings/staffs', 500);
  expect(await times()).toContain('19:30');
  setmore.goesWrong('GET bookings/staffs', 'before', 2);
  await expect(times()).rejects.toThrow();
});

test('every treatment on the site can be booked in Setmore', () => {
  const agenda = { week: {}, entries: [], rest: () => 0 };
  for (const key of ['consult', ...services.sets.flatMap(s => [s.id, `${s.id}-week2`, `${s.id}-week3`])]) expect(freeTimes(tuesday, tuesday, wanted(key), agenda)).toEqual({});
});

test('the whole desk with Setmore: keep a time, pay, appointment', async () => {
  await runInDurableObject(env.DESK.getByName('desk'), async (_, state) => {
    const desk = new BookingDesk(state, { ...env, CALENDAR: 'setmore' });
    let paid = false;
    desk.payments = {
      create: async () => 'pi_1', state: async () => paid ? 'paid' : 'open', cancel: async () => 'cancelled',
      form: async () => ({ key: 'pk_test_made_up', secret: 'x' }),
    };
    const b = (await desk.hold({ ...NOBODY, key: 'wet', start: `${tuesday}T19:30`, lang: 'nl' }))!;
    expect(setmore.now('EVENT')).toHaveLength(1);
    expect(await desk.pay(b.id)).toEqual({ key: 'pk_test_made_up', secret: 'x' });
    paid = true;
    expect(await desk.find(b.id)).toMatchObject({ status: 'processing' });
    await desk.alarm();
    expect(await desk.find(b.id)).toMatchObject({ status: 'confirmed' });
    expect(setmore.now('EVENT')).toEqual([]);
    expect(setmore.now('APPOINTMENT')).toMatchObject([{ source: `lashymeow-${b.id}` }]);
  });
  await reset();
});
