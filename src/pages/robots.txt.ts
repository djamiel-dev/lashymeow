// Crawling is allowed on the test address too: a search engine has to open a page to see that it is noindex.
import type { APIRoute } from 'astro';
import { LIVE } from '../lib/site';

export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n${LIVE ? `\nSitemap: ${new URL('/sitemap.xml', site).href}\n` : ''}`, { headers: { 'Content-Type': 'text/plain' } });
