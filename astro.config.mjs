import { defineConfig, fontProviders } from 'astro/config';
import { ADDRESS } from './src/lib/site.ts';

// Self-hosted fonts: the files come from the @fontsource packages, so no visitor ever contacts Google.
const font = (name, cssVariable, weight, src, fallback) => ({
  provider: fontProviders.local(),
  name,
  cssVariable,
  fallbacks: [fallback],
  options: { variants: [{ weight, style: 'normal', src: [src] }] },
});

export default defineConfig({
  site: ADDRESS,
  trailingSlash: 'always',
  // Only for `npm run dev`: the booking server runs next to the site, see tools/dev.mjs
  vite: { server: { proxy: { '/api/': `http://127.0.0.1:${process.env.API_PORT ?? 8787}` } } },
  fonts: [
    font('Paytone One', '--font-head', 400, '@fontsource/paytone-one/files/paytone-one-latin-400-normal.woff2', 'sans-serif'),
    font('Nunito Sans', '--font-text', '200 1000', '@fontsource-variable/nunito-sans/files/nunito-sans-latin-wght-normal.woff2', 'sans-serif'),
    font('Caveat', '--font-script', 500, '@fontsource/caveat/files/caveat-latin-500-normal.woff2', 'cursive'),
  ],
});
