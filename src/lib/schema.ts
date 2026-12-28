// The business in the format search engines read (schema.org). Only facts from src/data, and never the street: she works from home.
import business from '../data/business.json';
import { common } from '../i18n';
import type { Lang } from './routes';
import { bookPage, sets } from './services';

const DAYS: Record<string, string> = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };
const prices = sets.map(s => s.new.price);

export const salon = (site: URL, lang: Lang, description: string) => ({
  '@context': 'https://schema.org',
  '@type': 'BeautySalon',
  '@id': new URL('/#salon', site).href,
  name: 'lashymeow',
  description,
  url: new URL('/', site).href,
  image: new URL(`/og/${lang}-home.jpg`, site).href,
  telephone: business.phone.replace(/\D/g, '').replace(/^0/, '+31'),
  address: { '@type': 'PostalAddress', addressLocality: 'Tilburg', addressRegion: 'Noord-Brabant', addressCountry: 'NL' },
  areaServed: { '@type': 'City', name: 'Tilburg' },
  priceRange: `€${Math.min(...prices)}-€${Math.max(...prices)}`,
  openingHoursSpecification: business.hours.filter(h => h.open).map(h => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: DAYS[h.day], opens: h.open, closes: h.close })),
  sameAs: [business.instagram, business.tiktok],
  potentialAction: { '@type': 'ReserveAction', target: new URL(bookPage(lang), site).href },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: common[lang].service,
    itemListElement: sets.map(s => ({ '@type': 'Offer', price: s.new.price, priceCurrency: 'EUR', url: new URL(bookPage(lang, s.id), site).href, itemOffered: { '@type': 'Service', name: s.name } })),
  },
});
