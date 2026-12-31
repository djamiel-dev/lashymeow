// The tests run in the same engine as Cloudflare itself, on this computer. Nothing goes online.
import { cloudflareTest } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [cloudflareTest({
    wrangler: { configPath: './wrangler.jsonc' },
    // Made up on purpose, instead of the ones in .dev.vars. Stripe and Setmore are pretended too, see server/pretend-*.ts
    miniflare: { bindings: { STRIPE_SECRET_KEY: 'rk_test_made_up', STRIPE_PUBLISHABLE_KEY: 'pk_test_made_up', STRIPE_WEBHOOK_SECRET: 'whsec_made_up', SETMORE_REFRESH_TOKEN: 'r1/made-up', CALENDAR: '' } },
  })],
  test: { include: ['server/**/*.test.ts'] },
});
