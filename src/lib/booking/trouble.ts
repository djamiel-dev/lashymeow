// What a tester can let go wrong. Known to the browser (fake.ts) and the server (server/test-desk.ts), and gone when the calendar is real.
// A payment that fails is not in here: Stripe has test payments for that, see docs/booking-plan.md.

/** Chosen in the test bar */
export const TROUBLE = ['none', 'full', 'taken', 'short', 'stuck', 'down'] as const;
export type Trouble = (typeof TROUBLE)[number];
