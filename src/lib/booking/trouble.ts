// What a tester can let go wrong. Known to the browser (fake.ts) and the server (server/test-desk.ts), and gone when both are real.

/** Chosen in the test bar */
export const TROUBLE = ['none', 'full', 'taken', 'short', 'down'] as const;
export type Trouble = (typeof TROUBLE)[number];
/** What the test bank can answer */
export const ANSWERS = ['paid', 'failed', 'late', 'stuck'] as const;
export type Answer = (typeof ANSWERS)[number];
