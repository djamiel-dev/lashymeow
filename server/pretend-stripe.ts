// For the tests: answers instead of api.stripe.com, so nothing goes online. Everything on our side is real, also the check of the signature.
import { env, exports } from 'cloudflare:workers';
import Stripe from 'stripe';
import { vi } from 'vitest';

type Intent = { id: string; object: 'payment_intent'; status: Stripe.PaymentIntent.Status; amount: number; last_payment_error: object | null; client_secret: string };

export const pretendStripe = () => {
  const intents = new Map<string, Intent>(), byKey = new Map<string, Intent>();
  const calls: { what: string; body: URLSearchParams }[] = [];
  let broken = false, before: ((what: string) => void) | undefined;
  const real = globalThis.fetch;

  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const asked = new Request(input as RequestInfo, init as RequestInit), { hostname, pathname } = new URL(asked.url);
    if (hostname !== 'api.stripe.com') { if (hostname.endsWith('.local')) return real(asked); throw new Error(`No test may reach ${hostname}`); }
    const [, id = '', action = ''] = /^\/v1\/payment_intents(?:\/(\w+))?(?:\/(\w+))?$/.exec(pathname) ?? [];
    const what = action || (asked.method === 'POST' ? 'create' : 'look');
    calls.push({ what, body: new URLSearchParams(await asked.text()) });
    before?.(what);
    const say = (body: object, status = 200) => Response.json(body, { status, headers: { 'Stripe-Should-Retry': 'false' } });
    if (broken) return say({ error: { type: 'api_error', message: 'broken' } }, 500);
    if (what === 'create') {
      const key = asked.headers.get('Idempotency-Key')!, n = intents.size + 1;
      const made = byKey.get(key) ?? { id: `pi_${n}`, object: 'payment_intent' as const, status: 'requires_payment_method' as const, amount: Number(calls.at(-1)!.body.get('amount')), last_payment_error: null, client_secret: `pi_${n}_secret_x` };
      byKey.set(key, made); intents.set(made.id, made);
      return say(made);
    }
    const intent = intents.get(id);
    if (!intent) return say({ error: { type: 'invalid_request_error', code: 'resource_missing', message: 'No such payment' } }, 404);
    if (what === 'cancel') {
      if (['succeeded', 'canceled'].includes(intent.status)) return say({ error: { type: 'invalid_request_error', code: 'payment_intent_unexpected_state', message: 'Too late' } }, 400);
      intent.status = 'canceled';       // the real one also agrees while it is still processing
    }
    return say(intent);
  });

  const only = () => [...intents.values()].at(-1)!;
  return {
    calls, intents, only,
    /** What the customer or the bank does to the newest payment */
    becomes(status: Intent['status'], intent = only()) {
      intent.status = status;
      if (status === 'requires_payment_method') intent.last_payment_error = { code: 'payment_method_provider_decline' };
    },
    breaks(on: boolean) { broken = on; },
    /** Something happens just before Stripe answers this question */
    justBefore(when: string, happens: () => void) { before = what => { if (what === when) { before = undefined; happens(); } }; },
    /** Stripe's message, signed the way Stripe does it. The content is deliberately wrong about everything but the payment's number. */
    async message(type = 'payment_intent.succeeded', { id = only().id, secret = env.STRIPE_WEBHOOK_SECRET!, age = 0, change = (s: string) => s, object = 'payment_intent' } = {}) {
      const body = JSON.stringify({ id: 'evt_1', object: 'event', type, data: { object: { id, object, status: 'succeeded', amount: 1, metadata: { booking: 'f'.repeat(32) } } } });
      const signature = await Stripe.webhooks.generateTestHeaderStringAsync({ payload: body, secret, timestamp: Math.floor(Date.now() / 1000) - age });
      return exports.default.fetch(new Request('https://test.local/api/stripe/', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Stripe-Signature': signature }, body: change(body),
      }));
    },
  };
};
