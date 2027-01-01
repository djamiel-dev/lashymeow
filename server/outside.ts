// What our server needs from the outside world: a calendar, payments and a way to warn Emily.
// Payments are Stripe (stripe.ts). The calendar is Setmore (setmore.ts), or a made-up one for testing (test-desk.ts).
//
// Every call may fail or take too long; the desk then tries again. So every call must be safe to repeat with the same booking id.
import type { Customer, Key, Start } from '../src/lib/booking/contract';
import type { Length, Slot } from '../src/lib/booking/rules';

export interface Appointment extends Slot { id: string; key: Key; customer: Customer; lang: string; /** refill: the day of the last appointment, as the customer said */ last?: string; /** in euro cents */ paid: number }

export interface Calendar {
  /**
   * Free start times per day, first and last day included. `ignore`: a block that counts as free.
   * `wanted.over`: this many of the minutes (the extras) may fall after closing time. All of them must be clear of other appointments.
   */
  free(from: string, to: string, wanted: Length & { key: Key }, ignore?: string): Promise<Record<string, string[]>>;
  /** Keep a time without a customer. Returns the calendar's own number for the block. */
  block(id: string, slot: Slot & { key: Key }): Promise<string>;
  /**
   * Replace the block by a real appointment. If this fails, the block must still be there.
   * Asked again for the same id, for example because the first answer got lost: there must still be only one appointment.
   */
  confirm(appointment: Appointment, block: string | null): Promise<void>;
  /** Remove the block. null: the answer to block() never came, so it may or may not be there. No block: fine. */
  release(id: string, block: string | null): Promise<void>;
}

/**
 * open: can still be paid. failed: the last attempt did not work, another one can.
 * pending: the bank is still working on it. paid and cancelled never change again.
 */
export type PaymentState = 'open' | 'failed' | 'pending' | 'paid' | 'cancelled';

export interface Payments {
  /** Returns the payment's own number. Amount in euro cents. */
  create(id: string, amount: number): Promise<string>;
  state(payment: string): Promise<PaymentState>;
  /** After "cancelled" nobody can pay any more. "paid" or "pending": too late to cancel. */
  cancel(payment: string): Promise<'cancelled' | 'paid' | 'pending'>;
}

/** Someone paid, but the appointment does not get into the calendar. Without customer details: the start time says enough. */
export interface Alert { start: Start; key: Key }
