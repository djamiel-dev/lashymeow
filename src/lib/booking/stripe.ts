// The payment form of Stripe: iDEAL, card and Apple Pay. What is typed in there goes straight to Stripe, never to us.
// Nothing of Stripe is loaded before mount() is called, which is when the customer gets to paying.
import { loadStripe } from '@stripe/stripe-js/pure';
import { ask } from './api';
import type { PaymentForm } from './contract';

// No extra fraud check: that one places two cookies on our own address and follows what someone does on the page.
// The privacy statement says it is off, so change both together (docs/decisions.md, 29-12-2026).
loadStripe.setLoadParameters({ advancedFraudSignals: false });

/** Our own colours, from src/styles/tokens.css. The form is in a frame of Stripe, so our own styles don't reach it. */
const look = () => {
  const css = getComputedStyle(document.documentElement), colour = (name: string) => css.getPropertyValue(`--${name}`).trim();
  return {
    theme: 'stripe' as const,
    variables: {
      colorPrimary: colour('cocoa'), colorText: colour('cocoa'), colorTextSecondary: colour('taupe'), colorDanger: '#9c3249',
      borderRadius: colour('hoek'), fontFamily: 'system-ui, sans-serif', fontSizeBase: '16px',
    },
  };
};

export const stripePayment = (headers?: () => Record<string, string>): PaymentForm => ({
  async mount(box, booking) {
    const pay = await ask<{ key: string; secret: string } | null>('pay', { id: booking.id }, headers?.());
    const locale = document.documentElement.lang === 'en' ? 'en' : 'nl';
    const stripe = pay && await loadStripe(pay.key, { locale });
    if (!stripe) throw new Error('There is no payment form for this booking');

    const elements = stripe.elements({ clientSecret: pay.secret, appearance: look() });
    const form = elements.create('payment', {
      layout: { type: 'accordion', radios: 'always', spacedAccordionItems: false, defaultCollapsed: false },
      paymentMethodOrder: ['ideal', 'apple_pay', 'card'],
      wallets: { applePay: 'auto', googlePay: 'never', link: 'never' },
      // Only what a payment can't do without. By default the form asks for a full name with iDEAL, which the bank doesn't need.
      // We don't pass on the name, phone number or email address from the booking either.
      fields: { billingDetails: { address: 'if_required' }, ideal: { billingDetails: { name: 'never' } } },
    });
    let chosen = '';
    form.on('change', e => { chosen = e.value.type; });
    await new Promise<void>((done, no) => {
      form.on('ready', () => done());
      form.on('loaderror', () => no(new Error('The payment form did not load')));
      form.mount(box);
    });

    return async returnTo => {
      // With iDEAL there is nothing to fill in here, so it starts without the form: the form would insist on a name
      const { error } = await (chosen === 'ideal'
        ? stripe.confirmIdealPayment(pay.secret, { payment_method: { ideal: {} }, return_url: returnTo })
        : stripe.confirmPayment({ elements, confirmParams: { return_url: returnTo } }));
      if (!error) return;       // on the way to the bank
      if (error.type === 'validation_error') return false;       // the form itself says what is missing
      // An attempt that failed, no answer, or a payment that was already finished: the server knows how it stands
      if (error.payment_intent || error.type === 'card_error' || error.type === 'api_connection_error' || error.type === 'api_error') location.assign(returnTo);
      else throw new Error(`Stripe refused: ${error.code ?? error.type}`);
    };
  },
});
