// Services, prices and durations. The numbers live in src/data/services.json and nowhere else.
// A value that cannot be right stops the build, so the previous version of the site stays online.
import { z } from 'astro/zod';
import raw from '../data/services.json';
import business from '../data/business.json';

const price = z.number().int().min(0).max(250);
const minutes = z.number().int().min(5).max(360);
const treatment = z.object({ price: price.min(1), minutes });
const link = z.string().optional().nullable();
// The editor may save an empty refill as nothing, null or an object without values
const optional = z.preprocess(
  v => (v && typeof v === 'object' && Object.values(v).some(x => x != null) ? v : undefined),
  treatment.optional(),
);

const schema = z.object({
  sets: z.array(z.object({
    id: z.string().min(1), name: z.string().min(1),
    new: treatment, week1: optional, week2: treatment, week3: treatment,
    setmore: z.object({ new: link, week1: link, week2: link, week3: link }),
  })).min(1),
  extras: z.array(z.object({ id: z.string().min(1), name: z.string().min(1), price, minutes, setmore: link })),
});

const result = schema.safeParse(raw);
if (!result.success) throw new Error(`src/data/services.json is not valid:\n${z.prettifyError(result.error)}`);
export const { sets, extras } = result.data;

const ids = [...sets, ...extras].map(s => s.id);
if (new Set(ids).size !== ids.length) throw new Error('src/data/services.json: every id must be unique');

export type Treatment = z.infer<typeof treatment>;
export type LashSet = (typeof sets)[number];

/** Lowest prices, for "from €.." in menus and titles */
export const fromNew = Math.min(...sets.map(s => s.new.price));
export const fromRefill = Math.min(...sets.flatMap(s => [s.week1, s.week2, s.week3]).flatMap(t => (t ? [t.price] : [])));

/**
 * Link to Setmore. With a service id the calendar opens with that service already chosen.
 * That format is undocumented (tested 20-12-2026); without an id you get the normal booking page.
 */
export const bookingUrl = (service?: string | null) => service
  ? `${business.setmore.page}book?step=time-slot&products=${service}&type=service&staff=${business.setmore.staff}&staffSelected=true`
  : business.setmore.page;

export const extra = (id: string) => {
  const found = extras.find(e => e.id === id);
  if (!found) throw new Error(`No extra "${id}" in src/data/services.json`);
  return found;
};
