// Stripe: the payments the desk asks for (outside.ts), and the check that a message really comes from Stripe.
// Stripe gets an amount and our booking number. Never a name, phone number or email address.
import Stripe from 'stripe';
import { TEST } from '../src/lib/booking/rules';
import type { PaymentState, Payments } from './outside';

/** While we are testing, a key for real money is refused, wherever it comes from */
const checked = (key: string | undefined, kind: RegExp): string => {
  if (!key || !kind.test(key) || (TEST && !key.includes('_test_'))) throw new Error('A Stripe key is missing or not a test key');
  return key;
};

/** Two tries of 4 seconds stay within what the desk waits for one answer. Every call here is safe to repeat. */
const connect = (env: Cloudflare.Env) => new Stripe(checked(env.STRIPE_SECRET_KEY, /^[rs]k_/), {
  httpClient: Stripe.createFetchHttpClient((...a: Parameters<typeof fetch>) => fetch(...a)),
  timeout: 4000, maxNetworkRetries: 1, telemetry: false,
});

const stateOf = ({ status, last_payment_error }: Stripe.PaymentIntent): PaymentState => {
  if (status === 'succeeded') return 'paid';
  if (status === 'canceled') return 'cancelled';
  if (status === 'processing') return 'pending';
  // Back to choosing a way to pay, after an attempt that did not work. Everything else can still be paid, and cancelled:
  // new, or the customer is at the bank at this moment.
  return status === 'requires_payment_method' && last_payment_error ? 'failed' : 'open';
};
type Settled = 'paid' | 'cancelled' | 'pending';
const settled = (state: PaymentState): state is Settled => state === 'paid' || state === 'cancelled' || state === 'pending';

export const stripePayments = (env: Cloudflare.Env): Payments & {
  /** What the browser needs to show the payment form. The secret only lets someone pay this one payment, and is not stored or logged. */
  form(payment: string): Promise<{ key: string; secret: string }>;
} => {
  const look = async (payment: string) => stateOf(await connect(env).paymentIntents.retrieve(payment));
  return {
    async create(id, amount) {
      // The same key twice gives the same payment, so a lost answer never leads to a second one
      const made = await connect(env).paymentIntents.create(
        // Apple Pay comes with card
        { amount, currency: 'eur', allowed_payment_method_types: ['ideal', 'card'], metadata: { booking: id } },
        { idempotencyKey: `booking-${id}` },
      );
      return made.id;
    },
    state: look,
    async cancel(payment) {
      // Look first: Stripe may agree to cancel while the bank is still working on it, and then the money could be on its way
      const before = await look(payment);
      if (settled(before)) return before;
      try {
        const after = stateOf(await connect(env).paymentIntents.cancel(payment));
        if (settled(after)) return after;
      } catch {
        // Refused: probably paid in the meantime
        const now = await look(payment);
        if (settled(now)) return now;
      }
      throw new Error('The payment could not be cancelled');
    },
    async form(payment) {
      const { client_secret: secret } = await connect(env).paymentIntents.retrieve(payment);
      if (!secret) throw new Error('This payment has no form');
      return { key: checked(env.STRIPE_PUBLISHABLE_KEY, /^pk_/), secret };
    },
  };
};

/**
 * Which payment a message from Stripe is about. Nothing else in the message is used: the desk asks Stripe itself how it went.
 * null: a real message, but not about a payment. Fails if the message does not come from Stripe, or is more than 5 minutes old.
 */
export const paymentIn = async (body: string, signature: string, secret: string): Promise<string | null> => {
  const event = await Stripe.webhooks.constructEventAsync(body, signature, secret);
  const about = event.data.object as { object?: string; id?: string };
  return about.object === 'payment_intent' && about.id ? about.id : null;
};
