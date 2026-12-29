// The one place that decides who answers the booking screen: our own server, for now with the test bar in between.
// Step C in docs/booking-plan.md replaces the payment, step E makes this simply `api()`.
import type { BookingServer, PaymentForm } from './contract';
import { fakePayment, testServer } from './fake';

export { TEST } from './rules';
export const server: BookingServer = testServer;
export const payment: PaymentForm = fakePayment;
