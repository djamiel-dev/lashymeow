// The made-up part in the browser: what the test bar chose. The made-up calendar itself lives on the server, in server/test-desk.ts.
import { api } from './api';
import type { BookingServer, PaymentForm } from './contract';
import { stripePayment } from './stripe';
import { TROUBLE, type Trouble } from './trouble';

export { TROUBLE, type Trouble };

// Remembered per browser tab, so testers don't get in each other's way
const NAME = 'booking-trouble';
export const trouble = (): Trouble => {
  try { return TROUBLE.find(t => t === sessionStorage.getItem(NAME)) ?? 'none'; } catch { return 'none'; }
};
export const setTrouble = (value: Trouble) => { try { sessionStorage.setItem(NAME, value); } catch {} };

const chosen = () => ({ 'X-Test-Trouble': trouble() });
const real = api(chosen);
/** The real payment form, in Stripe's test mode */
export const testPayment: PaymentForm = stripePayment(chosen);
export const testServer: BookingServer = {
  ...real,
  async hold(request, mine) {
    const booking = await real.hold(request, mine);
    if (!booking && trouble() === 'taken') setTrouble('none');   // once, so you can see that choosing another time works
    return booking;
  },
};
