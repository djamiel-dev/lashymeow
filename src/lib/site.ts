// The one switch for search engines. Every build is noindex unless SITE_LIVE=true is set where the site is built.
// Only the final build for lashymeow.com gets that variable; the test address never does.
export const LIVE = process.env.SITE_LIVE === 'true';

/** Address in shared links and images. The test address needs its own, or its share images would point at the old site. */
export const ADDRESS = LIVE ? 'https://lashymeow.com' : 'https://lashymeow.djamielsaou.workers.dev';

/** Cookieless visitor count (Cloudflare Web Analytics). Off until CF_BEACON is set where the site is built; the privacy page follows by itself. */
export const BEACON = process.env.CF_BEACON;
