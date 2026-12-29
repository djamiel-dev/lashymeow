// The tests run in the same engine as Cloudflare itself, on this computer. Nothing goes online.
import { cloudflareTest } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [cloudflareTest({ wrangler: { configPath: './wrangler.jsonc' } })],
  test: { include: ['server/**/*.test.ts'] },
});
