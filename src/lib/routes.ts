// Languages, pages and their addresses.
export const LANGS = ['nl', 'en'] as const;
export type Lang = (typeof LANGS)[number];

// `ready: false`: the page is in the menu, but only shows a short message until it is built.
export const PAGES = {
  home: { nl: '', en: '', ready: true },
  prices: { nl: 'prijzen', en: 'prices', ready: true },
  refill: { nl: 'bijvullen', en: 'refill', ready: true },
  info: { nl: 'info', en: 'info', ready: true },
  contact: { nl: 'contact', en: 'contact', ready: true },
  booking: { nl: 'boeken', en: 'book', ready: true },      // reached with the booking buttons, not in the menu
  privacy: { nl: 'privacy', en: 'privacy', ready: true },   // only in the footer, see Menu.astro
} as const;
export type Page = keyof typeof PAGES;

export const url = (lang: Lang, page: Page) => `/${lang}/${PAGES[page][lang] && `${PAGES[page][lang]}/`}`;

export const langPaths = () => LANGS.map(lang => ({ params: { lang }, props: { lang } }));

/** Paths for a page whose address differs per language: src/pages/[lang]/[<page>].astro */
export const pagePaths = <P extends Page>(page: P) => () =>
  LANGS.map(lang => ({ params: { lang, [page]: PAGES[page][lang] } as Record<string, string>, props: { lang } }));
