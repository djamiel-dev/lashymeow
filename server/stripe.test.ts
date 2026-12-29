// A whole booking through the door of the server, with Stripe's own library and signatures. Only api.stripe.com itself is pretended.
import { env, exports } from 'cloudflare:workers';
import { reset, runDurableObjectAlarm, runInDurableObject } from 'cloudflare:test';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Booking } from '../src/lib/booking/contract';
import { MINUTE } from '../src/lib/booking/rules';
import { theDesk } from './place';
import { pretendStripe } from './pretend-stripe';
import { stripePayments } from './stripe';

const NOBODY = { name: 'Testklant Zonnebloem', phone: '0600000000', email: 'zonnebloem@example.com', note: 'gevoelige ogen' };
const ask = async <T>(what: string, body: object, trouble = 'none') => (await exports.default.fetch(new Request(`https://test.local/api/${what}/`, {
  method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Test-Trouble': trouble }, body: JSON.stringify(body),
}))).json<T>();
const find = (id: string) => ask<Booking>('find', { id });
const hold = async (mine?: string, trouble?: string) => {
  const days = await ask<Record<string, string[]>>('times', { key: 'wet' }), [day, times] = Object.entries(days)[mine ? 1 : 0]!;
  return (await ask<Booking | null>('hold', { request: { ...NOBODY, key: 'wet', start: `${day}T${times[0]}`, lang: 'nl' }, mine }, trouble))!;
};
const desk = () => theDesk(env);
/** Run the timer until there is nothing left to do at this moment */
const timer = async () => { for (let i = 0; i < 3; i++) await runDurableObjectAlarm(desk()); };
const later = async (ms: number) => { const at = Date.now() + ms; await runInDurableObject(desk(), d => { d.now = () => at; }); await timer(); };
/** What is in the made-up calendar */
const calendar = () => runInDurableObject(desk(), (_, { storage }) => storage.sql.exec<{ kind: string }>('SELECT kind FROM fake_calendar').toArray().map(r => r.kind));

let stripe: ReturnType<typeof pretendStripe>, printed: string[];
beforeEach(() => {
  printed = [];
  for (const how of ['log', 'warn', 'error'] as const) vi.spyOn(console, how).mockImplementation((...a) => { printed.push(a.map(String).join(' ')); });
  stripe = pretendStripe();
});
afterEach(async () => {
  expect(printed.join('\n')).not.toMatch(/zonnebloem|0600000000|_secret_|gevoelige/i);
  expect(stripe.calls.map(c => decodeURIComponent(String(c.body))).join('\n')).not.toMatch(/zonnebloem|0600000000|gevoelige/i);    // Stripe never hears who it is
  vi.restoreAllMocks();
  await reset();
});

test('the payment: our own amount and booking number, iDEAL and card, and nothing else', async () => {
  const b = await hold();
  expect(Object.fromEntries(stripe.calls[0]!.body)).toEqual({
    amount: '2000', currency: 'eur', 'allowed_payment_method_types[0]': 'ideal', 'allowed_payment_method_types[1]': 'card', 'metadata[booking]': b.id,
  });
  expect(await ask('pay', { id: b.id })).toEqual({ key: env.STRIPE_PUBLISHABLE_KEY, secret: stripe.only().client_secret });
});

test('creating it twice for the same booking gives one payment', async () => {
  const p = stripePayments(env);
  expect(await p.create('a', 2000)).toBe(await p.create('a', 2000));
  expect(stripe.intents.size).toBe(1);
});

test('the message comes before the customer is back', async () => {
  const b = await hold();
  stripe.becomes('succeeded');
  expect((await stripe.message()).status).toBe(200);
  await timer();
  expect(await find(b.id)).toMatchObject({ status: 'confirmed' });
  expect(await calendar()).toEqual(['appointment']);
});

test('the message comes after the customer is back', async () => {
  const b = await hold();
  stripe.becomes('succeeded');
  expect(await find(b.id)).toMatchObject({ status: 'processing' });       // the customer is back, and we asked Stripe ourselves
  await timer();
  expect(await find(b.id)).toMatchObject({ status: 'confirmed' });
  expect((await stripe.message()).status).toBe(200);
  await timer();
  expect(await calendar()).toEqual(['appointment']);
});

test('the same message twice, also at the same moment: one appointment', async () => {
  const b = await hold();
  stripe.becomes('succeeded');
  const all = await Promise.all([stripe.message(), stripe.message(), stripe.message()]);
  await timer();
  expect([...all, await stripe.message()].map(r => r.status)).toEqual([200, 200, 200, 200]);
  await timer();
  expect(await calendar()).toEqual(['appointment']);
  expect(await find(b.id)).toMatchObject({ status: 'confirmed' });
});

test('a false signature is refused, and nothing happens', async () => {
  const b = await hold(), before = stripe.calls.length;
  stripe.becomes('succeeded');
  const wrong = [
    await stripe.message(undefined, { secret: 'whsec_someone_else' }),
    await stripe.message(undefined, { change: body => body.replace('"amount":1', '"amount":2') }),
    await stripe.message(undefined, { age: 6 * 60 }),       // an old message, sent again by someone else
    await exports.default.fetch(new Request('https://test.local/api/stripe/', { method: 'POST', body: '{}' })),
    await exports.default.fetch(new Request('https://test.local/api/stripe/', { method: 'POST', body: '{}', headers: { 'Stripe-Signature': 't=1,v1=00' } })),
  ];
  expect(wrong.map(r => r.status)).toEqual([400, 400, 400, 400, 400]);
  expect(stripe.calls).toHaveLength(before);
  expect(await runInDurableObject(desk(), (_, { storage }) => storage.sql.exec('SELECT status FROM bookings WHERE id = ?', b.id).one())).toEqual({ status: 'held' });
});

test('a message that says paid while Stripe itself says otherwise: not paid', async () => {
  const b = await hold();
  expect((await stripe.message('payment_intent.succeeded')).status).toBe(200);
  await timer();
  expect(await find(b.id)).toMatchObject({ status: 'held' });
  expect(await calendar()).toEqual(['block']);
});

test('messages about something else, or an unknown payment, are fine', async () => {
  await hold();
  const before = stripe.calls.length;
  expect((await stripe.message('charge.succeeded', { id: 'ch_1', object: 'charge' })).status).toBe(200);
  expect((await stripe.message('payment_intent.succeeded', { id: 'pi_unknown' })).status).toBe(200);
  expect(stripe.calls).toHaveLength(before);
});

test('Stripe cannot be reached during a message: we ask Stripe to send it again', async () => {
  const b = await hold();
  stripe.becomes('succeeded');
  stripe.breaks(true);
  expect((await stripe.message()).status).toBe(503);
  stripe.breaks(false);
  expect((await stripe.message()).status).toBe(200);
  await timer();
  expect(await find(b.id)).toMatchObject({ status: 'confirmed' });
});

test('failed or cancelled at the bank: the time stays, and trying again works', async () => {
  const b = await hold();
  stripe.becomes('requires_payment_method');
  await stripe.message('payment_intent.payment_failed');
  expect(await find(b.id)).toMatchObject({ status: 'held', failed: true });
  stripe.becomes('requires_action');                          // at the bank again
  expect(await find(b.id)).not.toHaveProperty('failed');
  stripe.becomes('succeeded');
  await stripe.message();
  await timer();
  expect(await find(b.id)).toMatchObject({ status: 'confirmed' });
});

test('time is up while the customer is at the bank: the payment is cancelled first', async () => {
  const b = await hold();
  stripe.becomes('requires_action');
  await later(16 * MINUTE);
  expect(stripe.only().status).toBe('canceled');
  expect(await find(b.id)).toMatchObject({ status: 'expired' });
  expect(await calendar()).toEqual([]);
  expect(await ask('pay', { id: b.id })).toBeNull();
});

test('paid at the very moment we cancel: the appointment is made', async () => {
  const b = await hold();
  stripe.becomes('requires_action');
  stripe.justBefore('cancel', () => stripe.becomes('succeeded'));
  await later(16 * MINUTE);
  expect(stripe.calls.map(c => c.what)).toContain('cancel');
  expect(await find(b.id)).toMatchObject({ status: 'confirmed' });
  expect(await calendar()).toEqual(['appointment']);
});

test('choosing another time while the first was just paid: the paid one stays, the other payment is cancelled', async () => {
  const a = await hold(), first = stripe.only();
  stripe.justBefore('create', () => stripe.becomes('succeeded', first));
  expect(await hold(a.id)).toMatchObject({ id: a.id, status: 'processing' });
  await timer();
  expect([...stripe.intents.values()].map(i => i.status)).toEqual(['succeeded', 'canceled']);
  expect(await calendar()).toEqual(['appointment']);
});

test('iDEAL is still being processed: never cancelled, the time stays kept until it is clear', async () => {
  const b = await hold();
  stripe.becomes('processing');
  await stripe.message('payment_intent.processing');
  expect(await find(b.id)).toMatchObject({ status: 'processing' });
  await later(16 * MINUTE);
  expect(await find(b.id)).toMatchObject({ status: 'processing' });
  expect(stripe.calls.map(c => c.what)).not.toContain('cancel');
  expect(await calendar()).toEqual(['block']);
  stripe.becomes('succeeded');
  await stripe.message();
  await timer();
  expect(await find(b.id)).toMatchObject({ status: 'confirmed' });
});

test('iDEAL was still being processed when time was up, and then fails: the time is free again', async () => {
  const b = await hold();
  stripe.becomes('processing');
  await later(16 * MINUTE);
  stripe.becomes('requires_payment_method');
  await stripe.message('payment_intent.payment_failed');
  await timer();
  expect(await find(b.id)).toMatchObject({ status: 'expired' });
  expect(await calendar()).toEqual([]);
});

test('Stripe is down: nothing is kept', async () => {
  stripe.breaks(true);
  expect(await hold()).toEqual({ error: 'unavailable' });
  expect(await calendar()).toEqual([]);
});

test('the test bar: paid without a confirmation, and an outage while paying', async () => {
  const b = await hold();
  expect(await ask('pay', { id: b.id }, 'down')).toEqual({ error: 'unavailable' });
  await ask('pay', { id: b.id }, 'stuck');
  await ask('pay', { id: b.id }, 'none');                     // changed their mind
  await ask('pay', { id: b.id }, 'stuck');
  stripe.becomes('succeeded');
  await stripe.message();
  await timer();
  expect(await find(b.id)).toMatchObject({ status: 'processing' });
  await runInDurableObject(desk(), (_, { storage }) => { storage.sql.exec('UPDATE fake_stuck SET until = 0'); });
  await later(MINUTE);
  expect(await find(b.id)).toMatchObject({ status: 'confirmed' });
});

test('a missing key, or a key for real money, is refused while we are testing', async () => {
  for (const key of [undefined, '', 'pk_test_x', ['rk', 'live', 'x'].join('_')]) await expect(stripePayments({ ...env, STRIPE_SECRET_KEY: key }).create('a', 2000), key).rejects.toThrow('not a test key');
  const id = await stripePayments(env).create('a', 2000);
  for (const key of [undefined, 'rk_test_x', ['pk', 'live', 'x'].join('_')]) await expect(stripePayments({ ...env, STRIPE_PUBLISHABLE_KEY: key }).form(id), key).rejects.toThrow('not a test key');
});
