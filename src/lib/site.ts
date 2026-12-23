// The one switch for search engines. Every build is noindex unless SITE_LIVE=true is set where the site is built.
// Only the final build for lashymeow.com gets that variable; the test address never does.
export const LIVE = process.env.SITE_LIVE === 'true';
