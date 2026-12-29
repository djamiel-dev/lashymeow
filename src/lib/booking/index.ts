// The one place that decides who answers the booking screen: our own server, for now with the test bar in between.
// Step E in docs/booking-plan.md makes this simply `api()` and `stripePayment()`.
import type { BookingServer, PaymentForm } from './contract';
import { testPayment, testServer } from './fake';

export { TEST } from './rules';
export const server: BookingServer = testServer;
export const payment: PaymentForm = testPayment;
