// Every page that has real text, with links between the languages once both exist.
import type { APIRoute } from 'astro';
import { written } from '../i18n';
import { LANGS, PAGES, url, type Page } from '../lib/routes';

export const GET: APIRoute = ({ site }) => {
  const abs = (path: string) => new URL(path, site).href;
  const pages = (Object.keys(PAGES) as Page[]).flatMap(page => {
    const langs = LANGS.filter(l => PAGES[page].ready && written(page, l));
    const links = langs.length > 1 ? langs.map(l => `<xhtml:link rel="alternate" hreflang="${l}" href="${abs(url(l, page))}"/>`).join('') : '';
    return langs.map(l => `<url><loc>${abs(url(l, page))}</loc>${links}</url>`);
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pages.join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};
