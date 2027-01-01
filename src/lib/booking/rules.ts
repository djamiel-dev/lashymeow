// The rules for a booking: what can be booked, when, and what a customer must fill in.
// Shared by the screen and the server, so they never disagree. The server always checks everything itself.
import business from '../../data/business.json';
import services from '../../data/services.json';
import type { Customer, Key, Start } from './contract';

/** True until we go live. Shows the test bar, refuses Stripe keys for real money, and a build for the real site stops (see Booking.astro).
 *  Which calendar is used is something else: CALENDAR, see docs/tech.md. */
export const TEST = true;

export const { deposit, booking: { noticeHours, weeksAhead, holdMinutes, refillDays } } = business;
export const MINUTE = 60_000, DAY = 1440 * MINUTE;

type Week = 'new' | 'week2' | 'week3';
const WEEKS: Week[] = ['new', 'week2', 'week3'];

/** Extras a customer can add to a treatment, and to which kind. Price and duration are in services.json. */
const ADD_ONS: { id: string; to: Week[] }[] = [
  { id: 'wispy', to: WEEKS },
  { id: 'remove-new', to: ['new'] },
];
export const addOns = (week: Week) => ADD_ONS.filter(a => a.to.includes(week)).map(a => a.id);

/** `over`: the part that extras add. Only that part may go on after closing time, never through another appointment. */
export interface Length { minutes: number; over: number }
const longer = (minutes: number, extras: string[]): Length => {
  const over = extras.reduce((sum, id) => sum + services.extras.find(e => e.id === id)!.minutes, 0);
  return { minutes: minutes + over, over };
};

/** How long a treatment takes with its extras, from our own data. undefined: this cannot be booked on the site. */
export const lengthOf = (key: Key): Length | undefined => {
  const [main = '', ...added] = key.split('+');
  if (main === 'consult') return added.length ? undefined : longer(services.extras.find(e => e.id === main)!.minutes, []);
  const [, id, week = 'new'] = /^(.+?)(?:-(week2|week3))?$/.exec(main) ?? [];
  const set = services.sets.find(s => s.id === id), allowed = addOns(week as Week);
  if (!set || new Set(added).size !== added.length || !added.every(a => allowed.includes(a))) return undefined;
  return longer(set[week as Week].minutes, added);
};

// ---- Days and times are plain text and minutes in Tilburg, so no other time zone ever matters
export const inMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
export const asTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const plusDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00Z`) + n * DAY).toISOString().slice(0, 10);
export const inTilburg = (ms: number): Start =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam', dateStyle: 'short', timeStyle: 'short' }).format(ms).replace(' ', 'T');

/** The first and last moment that can be booked at this moment */
export const bookable = (now: number) => {
  const today = inTilburg(now).slice(0, 10);
  return { today, first: inTilburg(now + noticeHours * 60 * MINUTE), lastDay: plusDays(today, weeksAhead * 7) };
};

/** Which refill it is, counted from the last appointment to the day of the new one. undefined: too long ago, or not after it. */
export const refillWeek = (last: string, day: string): 'week2' | 'week3' | undefined => {
  const days = Math.round((Date.parse(`${day}T00:00Z`) - Date.parse(`${last}T00:00Z`)) / DAY);
  return days < 1 ? undefined : days <= refillDays.week2 ? 'week2' : days <= refillDays.week3 ? 'week3' : undefined;
};
/** The week in a key: "wet-week2+wispy" is "week2". undefined: not a refill */
export const weekOf = (key: Key) => /-(week2|week3)$/.exec(key.split('+')[0]!)?.[1];

export interface Slot { start: Start; minutes: number }
export const overlap = (a: Slot, b: Slot) => {
  const from = inMinutes(a.start.slice(11)), other = inMinutes(b.start.slice(11));
  return a.start.slice(0, 10) === b.start.slice(0, 10) && from < other + b.minutes && from + a.minutes > other;
};

// ---- What a customer fills in
/** What is wrong with a phone number: no number at all, a digit too few or too many, or no country code. undefined: nothing. */
export type PhoneFault = 'form' | 'count' | 'code';
export const phoneFault = (value: string): PhoneFault | undefined => {
  const v = value.trim(), digits = v.replace(/\D/g, '');
  if (!/^\(?\+?[\d\s().-]+$/.test(v) || digits.length < 4) return 'form';
  if (!/^\(?\+/.test(v) && !digits.startsWith('00')) return !digits.startsWith('0') ? 'code' : digits.length === 10 ? undefined : 'count';
  const abroad = digits.replace(/^00/, '');
  if (abroad.startsWith('31')) return abroad.slice(2).replace(/^0/, '').length === 9 ? undefined : 'count';   // also +31 (0)6
  return /^[1-9]\d{7,14}$/.test(abroad) ? undefined : 'form';
};
export const checks: Record<Exclude<keyof Customer, 'note'>, (value: string) => boolean> = {
  name: v => v.trim().length > 1,
  phone: v => !phoneFault(v),
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
};
/** The longest text per field, the same as maxlength in Booking.astro */
export const maxLength: Record<keyof Customer, number> = { name: 120, phone: 120, email: 120, note: 500 };
