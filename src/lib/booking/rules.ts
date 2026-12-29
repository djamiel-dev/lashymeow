// The rules for a booking: what can be booked, when, and what a customer must fill in.
// Shared by the screen and the server, so they never disagree. The server always checks everything itself.
import business from '../../data/business.json';
import services from '../../data/services.json';
import type { Customer, Key, Start } from './contract';

/** True as long as the calendar is made up. Shows the test bar, refuses Stripe keys for real money, and a build for the real site stops (see Booking.astro). */
export const TEST = true;

export const { deposit, booking: { noticeHours, weeksAhead, holdMinutes } } = business;
export const MINUTE = 60_000, DAY = 1440 * MINUTE;

/** How long a treatment takes, from our own data. undefined: this cannot be booked on the site. */
export const minutesFor = (key: Key): number | undefined => {
  if (key === 'consult') return services.extras.find(e => e.id === key)?.minutes;
  const [, id, week = 'new'] = /^(.+?)(?:-(week2|week3))?$/.exec(key) ?? [];
  return services.sets.find(s => s.id === id)?.[week as 'new' | 'week2' | 'week3'].minutes;
};

/** The longest treatment: a time with this much room is right for everything */
export const longestMinutes = Math.max(...services.sets.flatMap(s => [s.new.minutes, s.week2.minutes, s.week3.minutes]), minutesFor('consult')!);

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

export interface Slot { start: Start; minutes: number }
export const overlap = (a: Slot, b: Slot) => {
  const from = inMinutes(a.start.slice(11)), other = inMinutes(b.start.slice(11));
  return a.start.slice(0, 10) === b.start.slice(0, 10) && from < other + b.minutes && from + a.minutes > other;
};

// ---- What a customer fills in
export const checks: Record<Exclude<keyof Customer, 'note'>, (value: string) => boolean> = {
  name: v => v.trim().length > 1,
  phone: v => /^[+\d\s().-]+$/.test(v) && /^\d{8,15}$/.test(v.replace(/\D/g, '')),
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
};
/** The longest text per field, the same as maxlength in Booking.astro */
export const longest: Record<keyof Customer, number> = { name: 120, phone: 120, email: 120, note: 500 };
