// All text on the site, per language. Dutch is the source: the other languages must have the same shape.
// A page whose text is null in a language is not translated yet; the site then shows Soon.astro.
import business from '../data/business.json';
import type { Lang, Page } from '../lib/routes';
import { fill } from '../lib/text';
import nlCommon from './nl/common.json';
import nlHome from './nl/home.json';
import nlSets from './nl/sets.json';
import nlPrices from './nl/prices.json';
import nlRefill from './nl/refill.json';
import nlPrivacy from './nl/privacy.json';
import nlInfo from './nl/info.json';
import nlContact from './nl/contact.json';
import nlBooking from './nl/booking.json';
import nlBookingTest from './nl/booking-test.json';
import enCommon from './en/common.json';
import enHome from './en/home.json';
import enSets from './en/sets.json';
import enPrices from './en/prices.json';
import enRefill from './en/refill.json';
import enPrivacy from './en/privacy.json';
import enInfo from './en/info.json';
import enContact from './en/contact.json';
import enBooking from './en/booking.json';
import enBookingTest from './en/booking-test.json';

export type Common = typeof nlCommon;
export type Home = typeof nlHome;
export type Sets = typeof nlSets;
export type Prices = typeof nlPrices;
export type Refill = typeof nlRefill;
export type Privacy = typeof nlPrivacy;
export type Info = typeof nlInfo;
export type Contact = typeof nlContact;
export type Booking = typeof nlBooking;

export const common: Record<Lang, Common> = { nl: nlCommon, en: enCommon };
export const home: Record<Lang, Home | null> = { nl: nlHome, en: enHome };
export const sets: Record<Lang, Sets | null> = { nl: nlSets, en: enSets };
export const prices: Record<Lang, Prices | null> = { nl: nlPrices, en: enPrices };
export const refill: Record<Lang, Refill | null> = { nl: nlRefill, en: enRefill };
export const privacy: Record<Lang, Privacy | null> = { nl: nlPrivacy, en: enPrivacy };
export const info: Record<Lang, Info | null> = { nl: nlInfo, en: enInfo };
export const contact: Record<Lang, Contact | null> = { nl: nlContact, en: enContact };
export const booking: Record<Lang, Booking | null> = { nl: nlBooking, en: enBooking };
/** Text of the test bar. Goes away together with src/lib/booking/fake.ts. */
export const bookingTest: Record<Lang, typeof nlBookingTest> = { nl: nlBookingTest, en: enBookingTest };

/** Explanation of one set */
export const about = (lang: Lang, id: string) => {
  const found = sets[lang]?.about[id as keyof Sets['about']];
  if (!found) throw new Error(`No text for set "${id}" in src/i18n/${lang}/sets.json`);
  return found;
};

/** Link to WhatsApp for someone who is allergic to cats, with the message ready. On the home page and with the rules. */
export const allergyLink = (lang: Lang) => {
  const { link, message } = common[lang].allergy;
  return `<a class="lnk" href="${business.whatsapp}?text=${encodeURIComponent(message)}" target="_blank" rel="noopener">${link}</a>`;
};

/** 135 → "2 uur en een kwartier" */
export const duration = (lang: Lang, total: number) => {
  const t = common[lang].duration, h = Math.floor(total / 60), m = total % 60;
  if (!h) return fill(t.short, { m });
  return fill(t[String(m) as keyof typeof t] ?? t.other, { h, m });
};

/** 105 → "1u45", for tables */
export const compact = (lang: Lang, total: number) =>
  fill(common[lang].duration.compact, { h: Math.floor(total / 60), m: total % 60 ? String(total % 60).padStart(2, '0') : '' });

/** Has this page real text in this language? */
const texts: Record<Page, Record<Lang, object | null>> = { home, prices, refill, info, contact, booking, privacy };
export const written = (page: Page, lang: Lang) => texts[page][lang] !== null;
