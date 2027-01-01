// What the booking screen needs from the outside: a server that knows the calendar, and a payment form.
// The screen only knows these types. ./index.ts decides who answers: our own server (./api.ts) and Stripe (./stripe.ts).
//
// Every call may fail (no connection, Setmore down). Then the promise is rejected and the screen offers WhatsApp.

/**
 * What someone books: a set ("wet"), a refill ("wet-week2") or "consult", with any extras behind it ("wet+wispy+remove-new").
 * The same keys as in the address of the page.
 */
export type Key = string;

/** A moment in Tilburg, without time zone: "2027-01-05T19:30" */
export type Start = string;

export interface Customer { name: string; phone: string; email: string; note: string }

/** Price, duration and deposit are not in here: the server takes those from its own data, never from the browser. */
export interface Request extends Customer {
  key: Key; start: Start; lang: string;
  /** Only for a refill: the day of the last appointment, "2026-12-20". It decides which week can be booked. */
  last?: string;
}

export interface Booking {
  /** Impossible to guess, because it is in the address of the page */
  id: string;
  key: Key;
  start: Start;
  /**
   * held: the time is kept, nothing is paid yet
   * processing: a payment was made, but the appointment is not in the calendar yet
   * confirmed: paid, and in the calendar
   * expired: not paid in time, so the time is free again
   */
  status: 'held' | 'processing' | 'confirmed' | 'expired';
  /** Until when the time is kept, in ms since 1970 */
  heldUntil: number;
  /** The last attempt to pay did not work. The time is still held, so the customer can try again. */
  failed?: boolean;
}

export interface BookingServer {
  /** Free start times per day: { "2027-01-05": ["10:00", "10:30"] }. Days without free times are left out. `mine`: my own held time counts as free. */
  times(key: Key, mine?: string): Promise<Record<string, string[]>>;
  /** Keep a time while the customer pays. Lets go of `mine`, an earlier time held by the same customer. null: someone else was first. */
  hold(request: Request, mine?: string): Promise<Booking | null>;
  /** null: unknown, or too long ago */
  find(id: string): Promise<Booking | null>;
}

export interface PaymentForm {
  /**
   * Puts the ways to pay in the box. Resolves to a function that starts the payment.
   * That one answers false if the customer has to correct something first; the form says what.
   */
  mount(box: HTMLElement, booking: Booking): Promise<(returnTo: string) => Promise<void | false>>;
  // Starting a payment sends the customer to their bank, and from there to `returnTo`. It only rejects if that does not work.
  // Coming back proves nothing: whether it was paid is up to BookingServer.find().
}
