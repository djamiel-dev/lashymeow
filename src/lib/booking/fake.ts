// The made-up part in the browser: what the test bar chose, the test bank, and a stand-in for the Stripe element.
// The made-up calendar and payments themselves live on the server, in server/test-desk.ts.
import { api, ask } from './api';
import type { BookingServer, PaymentForm } from './contract';
import { TROUBLE, type Answer, type Trouble } from './trouble';

export { TROUBLE, type Answer, type Trouble };

// Remembered per browser tab, so testers don't get in each other's way
const NAME = 'booking-trouble';
export const trouble = (): Trouble => {
  try { return TROUBLE.find(t => t === sessionStorage.getItem(NAME)) ?? 'none'; } catch { return 'none'; }
};
export const setTrouble = (value: Trouble) => { try { sessionStorage.setItem(NAME, value); } catch {} };

const real = api(() => ({ 'X-Test-Trouble': trouble() }));
export const testServer: BookingServer = {
  ...real,
  async hold(request, mine) {
    const booking = await real.hold(request, mine);
    if (!booking && trouble() === 'taken') setTrouble('none');   // once, so you can see that choosing another time works
    return booking;
  },
};

/** The test bank tells the server what happened, the way Stripe will do with a webhook */
export const bankSays = (id: string, answer: Answer) => ask('test/bank', { id, answer });

/** Stands in for the Stripe element. The real one draws its own form in the box, with iDEAL, card and Apple Pay. */
export const fakePayment: PaymentForm = {
  async mount(box, booking) {
    const answer = async () => {
      await new Promise(done => setTimeout(done, 500));
      if (trouble() === 'down') throw new Error('Test: the payment cannot be reached');
    };
    await answer();
    const form = document.getElementById('fake-payment') as HTMLTemplateElement;
    box.replaceChildren(form.content.cloneNode(true));
    return async returnTo => {
      await answer();
      const bank = new URL(form.dataset.bank!, location.origin);
      bank.search = String(new URLSearchParams({ booking: booking.id, back: returnTo }));
      location.assign(bank);
    };
  },
};
