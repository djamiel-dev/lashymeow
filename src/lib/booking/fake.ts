// A made-up calendar and payment, so the whole booking can be tried without Setmore, Stripe or a server.
// It remembers everything in this browser tab only. Nothing is sent anywhere, and customer details are not kept.
import business from '../../data/business.json';
import services from '../../data/services.json';
import type { Booking, BookingServer, PaymentForm } from './contract';

/** What can go wrong, chosen in the test bar */
export const TROUBLE = ['none', 'full', 'taken', 'short', 'down'] as const;
export type Trouble = (typeof TROUBLE)[number];
/** What the test bank can answer */
export type Answer = 'paid' | 'failed' | 'late' | 'stuck';

interface Held extends Booking { minutes: number; confirmAt?: number }
interface Memory { trouble: Trouble; held: Held[]; taken: { start: string; minutes: number }[] }

const NAME = 'fake-booking', MINUTE = 60_000;
const read = (): Memory => {
  try { return { trouble: 'none', held: [], taken: [], ...JSON.parse(sessionStorage.getItem(NAME) ?? '{}') }; }
  catch { return { trouble: 'none', held: [], taken: [] }; }
};
const write = (m: Memory) => { try { sessionStorage.setItem(NAME, JSON.stringify(m)); } catch {} };
const change = (id: string, how: (b: Held) => void) => {
  const m = read(), b = m.held.find(h => h.id === id);
  if (b) { how(b); write(m); }
};

export const trouble = () => read().trouble;
export const setTrouble = (value: Trouble) => write({ ...read(), trouble: value });

/** As slow as a real server, and unreachable when the tester asked for that */
const answer = async () => {
  await new Promise(done => setTimeout(done, 500));
  if (read().trouble === 'down') throw new Error('Test: the calendar cannot be reached');
};

const duration = (key: string) => {
  const [id, week] = key.split('-') as [string, 'week2' | 'week3' | undefined];
  const minutes = services.sets.find(s => s.id === id)?.[week ?? 'new'].minutes ?? services.extras.find(e => e.id === key)?.minutes;
  if (!minutes) throw new Error(`Unknown treatment "${key}"`);
  return minutes;
};

// Days and times are plain text and minutes, so the time zone of the phone never matters
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const inMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const asTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const inTilburg = (ms: number) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam', dateStyle: 'short', timeStyle: 'short' }).format(ms).replace(' ', 'T');
const plusDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00Z`) + n * 1440 * MINUTE).toISOString().slice(0, 10);

/** Made-up appointments, the same ones every time you look */
const appointments = (day: string): [from: number, to: number][] => {
  const n = [...day].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 9973, 7);
  const evening: [number, number] = [19 * 60 + 30, 22 * 60];
  if (DAYS[new Date(`${day}T00:00Z`).getUTCDay()] !== 'tue') return n % 5 < 2 ? [evening] : [];
  return [n % 2 ? [10 * 60, 12 * 60 + 15] : [13 * 60, 15 * 60 + 30], ...(n % 3 ? [[17 * 60, 19 * 60 + 15] as [number, number]] : [evening])];
};

const letGo = (m: Memory) => {
  for (const b of m.held) if (b.status === 'held' && b.heldUntil <= Date.now()) b.status = 'expired';
};

const free = (m: Memory, key: string, mine?: string) => {
  const { noticeHours, weeksAhead } = business.booking, minutes = duration(key), days: Record<string, string[]> = {};
  if (m.trouble === 'full') return days;
  letGo(m);
  const busy = [...m.taken, ...m.held.filter(b => b.status !== 'expired' && !(b.id === mine && b.status === 'held'))];
  const first = inTilburg(Date.now() + noticeHours * 60 * MINUTE), today = inTilburg(Date.now()).slice(0, 10);
  for (let d = 0; d <= weeksAhead * 7; d++) {
    const day = plusDays(today, d), hours = business.hours.find(h => h.day === DAYS[new Date(`${day}T00:00Z`).getUTCDay()]);
    if (!hours?.open || !hours.close) continue;
    const blocks = [...appointments(day), ...busy.filter(b => b.start.startsWith(day)).map(b => [inMinutes(b.start.slice(11)), inMinutes(b.start.slice(11)) + b.minutes])];
    for (let t = inMinutes(hours.open); t + minutes <= inMinutes(hours.close); t += 30) {
      if (`${day}T${asTime(t)}` < first || blocks.some(([from, to]) => t < to! && t + minutes > from!)) continue;
      (days[day] ??= []).push(asTime(t));
    }
  }
  return days;
};

export const fakeServer: BookingServer = {
  async times(key, mine) {
    await answer();
    return free(read(), key, mine);
  },

  async hold({ key, start }, mine) {
    await answer();
    const m = read(), minutes = duration(key);
    if (m.trouble === 'taken') {              // once, so you can see that choosing another time works
      m.trouble = 'none'; m.taken.push({ start, minutes }); write(m);
      return null;
    }
    letGo(m);
    const earlier = m.held.find(b => b.id === mine && b.status === 'held');
    if (earlier?.key === key && earlier.start === start) return earlier;
    if (!free(m, key, mine)[start.slice(0, 10)]?.includes(start.slice(11))) return null;
    if (earlier) earlier.status = 'expired';
    const length = m.trouble === 'short' ? 20_000 : business.booking.holdMinutes * MINUTE;
    const id = [...crypto.getRandomValues(new Uint8Array(16))].map(n => n.toString(16).padStart(2, '0')).join('');
    const booking: Held = { id, key, start, minutes, status: 'held', heldUntil: Date.now() + length };
    m.held.push(booking); write(m);
    return booking;
  },

  async find(id) {
    await answer();
    const m = read();
    letGo(m);
    const b = m.held.find(h => h.id === id);
    if (b?.confirmAt && b.confirmAt <= Date.now()) b.status = 'confirmed';
    write(m);
    return b ?? null;
  },
};

/** The test bank tells the "server" what happened, the way Stripe will do with a webhook */
export const bankSays = (id: string, what: Answer) => change(id, b => {
  if (b.status !== 'held') return;
  b.failed = what === 'failed';
  if (what === 'late') b.status = 'expired';
  if (what === 'paid' || what === 'stuck') b.status = 'processing';
  if (what === 'paid') b.confirmAt = Date.now() + 2500;
});

/** Stands in for the Stripe element. The real one draws its own form in the box, with iDEAL, card and Apple Pay. */
export const fakePayment: PaymentForm = {
  async mount(box, booking) {
    await answer();
    const form = document.getElementById('fake-payment') as HTMLTemplateElement;
    box.replaceChildren(form.content.cloneNode(true));
    return async returnTo => {
      await answer();
      const bank = new URL(form.dataset.bank!, location.origin);
      bank.search = String(new URLSearchParams({ booking: booking.id, back: returnTo }));
      location.assign(bank);
    };
  },
};
