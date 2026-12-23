// All text on the site, per language. Dutch is the source: the other languages must have the same shape.
// A page whose text is null in a language is not translated yet; the site then shows Soon.astro.
import type { Lang } from '../lib/routes';
import { fill } from '../lib/text';
import nlCommon from './nl/common.json';
import nlHome from './nl/home.json';
import nlSets from './nl/sets.json';
import enCommon from './en/common.json';

export type Common = typeof nlCommon;
export type Home = typeof nlHome;
export type Sets = typeof nlSets;

export const common: Record<Lang, Common> = { nl: nlCommon, en: enCommon };
export const home: Record<Lang, Home | null> = { nl: nlHome, en: null };
export const sets: Record<Lang, Sets | null> = { nl: nlSets, en: null };

/** 135 → "2 uur en een kwartier" */
export const duration = (lang: Lang, total: number) => {
  const t = common[lang].duration, h = Math.floor(total / 60), m = total % 60;
  if (!h) return fill(t.short, { m });
  return fill(t[String(m) as keyof typeof t] ?? t.other, { h, m });
};
