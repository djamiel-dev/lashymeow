// The one place that decides who answers the booking screen. Steps C and E in docs/booking-plan.md replace the fakes here.
import type { BookingServer, PaymentForm } from './contract';
import { fakePayment, fakeServer } from './fake';

/** Shows the test bar. A build for the real site stops as long as this is true, see Booking.astro. */
export const TEST = true;

export const server: BookingServer = fakeServer;
export const payment: PaymentForm = fakePayment;
