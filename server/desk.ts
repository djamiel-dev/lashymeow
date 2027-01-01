// The front desk: the one place that keeps times, lets them go and turns them into appointments.
// There is exactly one desk (a Durable Object), and it handles bookings one at a time. That is why a time can't be given away twice.
//
//   held ──paid──> paid ──in the calendar──> confirmed
//     └──not paid in time──> expired
//
// Two rules that everything here depends on:
// - First cancel the payment, only then free the time. So nobody can pay for a time that is already gone.
// - A message from the bank is only a reason to look. What counts is what the payment itself says, so a message may come twice, late or never.
//
// Customer details are wiped as soon as a booking is confirmed or expired, and never appear in a log, an error or an answer.
import { DurableObject } from 'cloudflare:workers';
import type { Booking, Customer, Key, Request, Start } from '../src/lib/booking/contract';
import { bookable, DAY, deposit, holdMinutes, lengthOf, MINUTE, overlap, type Length, type Slot } from '../src/lib/booking/rules';
import type { Alert, Calendar, PaymentState, Payments } from './outside';

type Row = {
  id: string; key: Key; start: Start; minutes: number; amount: number;
  customer: string | null;        // JSON of Customer and lang, null once it is no longer needed
  status: 'held' | 'paid' | 'confirmed' | 'expired';
  held_until: number;
  payment: string | null; payment_state: PaymentState;
  block: string | null; blocked: 0 | 1;     // blocked: there is, or may be, a block in the calendar
  due: number;                    // when the alarm has to look at this booking
  tries: number; alerted: 0 | 1;
};

const WAIT = 10_000;              // the longest we wait for one answer from outside
const AGAIN = (tries: number) => Math.min(5000 * 2 ** (tries - 1), 10 * MINUTE);

/** What the browser gets to see */
const view = (b: Row): Booking => ({
  id: b.id, key: b.key, start: b.start, heldUntil: b.held_until,
  status: b.status === 'paid' || (b.status === 'held' && b.payment_state === 'pending') ? 'processing' : b.status,
  ...(b.status === 'held' && b.payment_state === 'failed' && { failed: true }),
});

/** Ask the outside world. The original error is dropped on purpose: it might repeat what we sent, such as a name. */
const outside = async <T>(what: string, call: () => Promise<T>): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, no) => { timer = setTimeout(() => no(new Error()), WAIT); });
  try { return await Promise.race([call(), late]); }
  catch { throw new Error(`${what} did not work`); }
  finally { clearTimeout(timer!); }
};

export abstract class Desk extends DurableObject<Cloudflare.Env> {
  abstract calendar: Calendar;
  abstract payments: Payments;
  abstract alert(problem: Alert): Promise<void>;
  now = () => Date.now();

  constructor(ctx: DurableObjectState, env: Cloudflare.Env) {
    super(ctx, env);
    ctx.storage.sql.exec(`CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY, key TEXT NOT NULL, start TEXT NOT NULL, minutes INTEGER NOT NULL, amount INTEGER NOT NULL,
      customer TEXT, status TEXT NOT NULL, held_until INTEGER NOT NULL, payment TEXT, payment_state TEXT NOT NULL,
      block TEXT, blocked INTEGER NOT NULL, due INTEGER NOT NULL, tries INTEGER NOT NULL, alerted INTEGER NOT NULL)`);
  }

  // ---- What the booking screen asks (src/lib/booking/contract.ts)

  async times(key: Key, mine?: string): Promise<Record<string, string[]>> {
    const length = lengthOf(key);
    if (!length) throw new Error('Unknown treatment');
    const { minutes } = length, own = this.#held(mine), { today, first, lastDay } = bookable(this.now());
    const free = await outside('Reading the calendar', () => this.calendar.free(today, lastDay, { key, ...length }, own?.block ?? undefined));
    const kept = this.#kept(own), days: Record<string, string[]> = {};
    for (const [day, times] of Object.entries(free)) {
      const left = times.filter(time => {
        const start = `${day}T${time}`;
        return start >= first && day <= lastDay && !kept.some(k => overlap(k, { start, minutes }));
      });
      if (left.length) days[day] = left;
    }
    return days;
  }

  async hold(request: Request, mine?: string): Promise<Booking | null> {
    return this.keep(request, mine, holdMinutes * MINUTE);
  }

  async find(id: string): Promise<Booking | null> {
    const b = this.#get(id);
    if (!b) return null;
    return view(b.status === 'held' ? await this.#alone(() => this.#look(this.#get(id) ?? b)) : b);
  }

  /** The bank has news about a payment. Sent twice, or about something we don't know: fine. */
  async paymentChanged(payment: string): Promise<void> {
    await this.#alone(async () => {
      const b = this.#rows('WHERE payment = ?', payment)[0];
      if (b) await this.#look(b);
    });
  }

  /** The timer: lets go of unpaid times, makes appointments, tries again what failed, and clears old bookings */
  override async alarm(): Promise<void> {
    for (const { id } of this.#rows('WHERE due <= ? ORDER BY due', this.now())) await this.#alone(() => this.#tend(id));
    await this.#plan();
  }

  // ---- Keeping a time

  protected keep({ key, start, lang, name, phone, email, note, last }: Request, mine: string | undefined, keepFor: number): Promise<Booking | null> {
    const length = lengthOf(key);
    if (!length) throw new Error('Unknown treatment');
    const slot = { start, minutes: length.minutes }, customer = JSON.stringify({ name, phone, email, note, lang, last });
    return this.#alone(async () => {
      // Without `mine`, the same customer asking for the same time again never got our first answer
      let earlier = this.#held(mine) ?? this.#rows(`WHERE status = 'held' AND key = ? AND start = ?`, key, start).find(b => {
        const c = JSON.parse(b.customer ?? '{}') as Customer;
        return c.name === name && c.phone === phone && c.email === email;
      });
      if (earlier) {
        earlier = await this.#look(earlier);
        if (view(earlier).status === 'processing') return view(earlier);      // already paid: don't ask for money twice
        if (earlier.status !== 'held') earlier = undefined;
        else if (earlier.key === key && earlier.start === start) return view(this.#save(earlier, { customer }));
      }
      if (!await this.#free({ key, start, ...length }, earlier)) return null;

      // First the new time, then let go of the earlier one. If the new one fails, the customer still has the earlier one.
      const fresh = await this.#open(key, slot, customer, keepFor);
      if (!earlier) return view(fresh);
      try { earlier = await this.#letGo(earlier); }
      catch (e) { await this.#drop(fresh); throw e; }
      if (earlier.status === 'expired') return view(fresh);
      await this.#drop(fresh);        // the earlier one was paid at the very last moment, so that is the appointment
      return view(earlier);
    });
  }

  async #free(slot: Slot & Length & { key: Key }, own?: Row) {
    const day = slot.start.slice(0, 10), { first, lastDay } = bookable(this.now());
    if (slot.start < first || day > lastDay || this.#kept(own).some(k => overlap(k, slot))) return false;
    const free = await outside('Reading the calendar', () => this.calendar.free(day, day, slot, own?.block ?? undefined));
    return !!free[day]?.includes(slot.start.slice(11));
  }

  async #open(key: Key, slot: Slot, customer: string, length: number): Promise<Row> {
    const id = [...crypto.getRandomValues(new Uint8Array(16))].map(n => n.toString(16).padStart(2, '0')).join('');
    const until = this.now() + length;
    this.ctx.storage.sql.exec(`INSERT INTO bookings VALUES (?, ?, ?, ?, ?, ?, 'held', ?, NULL, 'open', NULL, 1, ?, 0, 0)`,
      id, key, slot.start, slot.minutes, deposit * 100, customer, until, until);
    await this.#plan();               // from here on the timer cleans up, even if this server stops halfway
    let b = this.#get(id)!;
    try {
      b = this.#save(b, { block: await outside('Blocking the time', () => this.calendar.block(id, { ...slot, key })) });
      return this.#save(b, { payment: await outside('Creating the payment', () => this.payments.create(id, b.amount)) });
    } catch (e) { await this.#drop(b); throw e; }
  }

  // ---- What happens to a kept time. Everything below runs one at a time, see #alone.

  /** What does the payment say? */
  async #look(b: Row): Promise<Row> {
    if (b.status !== 'held') return b;
    const { payment } = b;
    if (!payment || b.held_until <= this.now()) return this.#letGo(b);
    const state = await outside('Checking the payment', () => this.payments.state(payment));
    if (state === 'paid') return this.#paid(b);
    if (state === 'cancelled') return this.#letGo(b);
    return this.#save(b, { payment_state: state });
  }

  /** Give the time back, unless it turns out to be paid */
  async #letGo(b: Row): Promise<Row> {
    const { payment } = b;            // none: the customer never got anything to pay with
    const state = payment ? await outside('Cancelling the payment', () => this.payments.cancel(payment)) : 'cancelled';
    if (state === 'paid') return this.#paid(b);
    if (state === 'pending') return this.#save(b, { payment_state: state, due: Math.max(b.held_until, this.now() + MINUTE) });
    b = this.#save(b, { status: 'expired', payment_state: state, customer: null, due: this.now(), tries: 0 });
    await this.#tend(b.id);           // now the time itself; if that fails, the timer tries again
    return this.#get(b.id) ?? b;
  }

  /** Let go now, or as soon as possible */
  async #drop(b: Row) {
    this.#save(b, { held_until: this.now(), due: this.now() });
    await this.#tend(b.id);
  }

  #paid(b: Row): Row {
    return this.#save(b, { status: 'paid', payment_state: 'paid', due: this.now(), tries: 0 });     // the timer makes the appointment right away
  }

  /** The next thing to do for this booking. Never fails: it plans another try instead. */
  async #tend(id: string): Promise<void> {
    const b = this.#get(id);
    if (!b || b.due > this.now()) return;
    try {
      if (b.status === 'held') await this.#letGo(b);
      else if (b.status === 'paid') {
        const { lang, last, ...customer } = JSON.parse(b.customer!) as Customer & { lang: string; last?: string };
        await outside('Making the appointment', () => this.calendar.confirm({ id, key: b.key, start: b.start, minutes: b.minutes, customer, lang, ...(last && { last }), paid: b.amount }, b.block));
        this.#save(b, { status: 'confirmed', customer: null, blocked: 0, due: Date.parse(`${b.start}Z`) + 2 * DAY });
      } else if (b.blocked) {
        await outside('Releasing the time', () => this.calendar.release(id, b.block));
        // No answer to block() means it may still turn up after this, so then look once more soon
        this.#save(b, { blocked: 0, due: this.now() + (b.block ? DAY : 5 * MINUTE) });
      } else {
        if (b.status === 'expired' && !b.block) await outside('Releasing the time', () => this.calendar.release(id, null));
        this.ctx.storage.sql.exec('DELETE FROM bookings WHERE id = ?', id);
      }
    } catch (e) {
      const tries = b.tries + 1;
      console.warn(`Booking for ${b.start}: ${(e as Error).message}, try ${tries}`);
      this.#save(b, { tries, due: this.now() + AGAIN(tries) });
      if (b.status === 'paid' && tries >= 3 && !b.alerted) {
        try { await outside('Warning Emily', () => this.alert({ start: b.start, key: b.key })); this.#save(b, { alerted: 1 }); }
        catch { console.warn('Warning Emily did not work'); }
      }
    }
  }

  // ---- Memory

  #rows(where: string, ...values: (string | number)[]) { return this.ctx.storage.sql.exec<Row>(`SELECT * FROM bookings ${where}`, ...values).toArray(); }
  #get(id: string) { return this.#rows('WHERE id = ?', id)[0]; }
  #held(id?: string) { return id ? this.#rows(`WHERE id = ? AND status = 'held'`, id)[0] : undefined; }
  /** Times that are taken because of a booking that is still going on. The calendar knows the rest. */
  #kept(except?: Row) { return this.#rows(`WHERE status IN ('held', 'paid') AND id <> ?`, except?.id ?? ''); }
  #save(b: Row, part: Partial<Row>): Row {
    const names = Object.keys(part);
    this.ctx.storage.sql.exec(`UPDATE bookings SET ${names.map(n => `${n} = ?`).join(', ')} WHERE id = ?`, ...Object.values(part), b.id);
    return { ...this.#get(b.id)! };
  }

  /** Set the timer for whatever comes first */
  async #plan() {
    const { due } = this.ctx.storage.sql.exec<{ due: number | null }>('SELECT MIN(due) AS due FROM bookings').one();
    if (due === null) await this.ctx.storage.deleteAlarm(); else await this.ctx.storage.setAlarm(due);
  }

  /** One at a time, also while waiting for the calendar or the bank */
  #queue: Promise<unknown> = Promise.resolve();
  #alone<T>(work: () => Promise<T>): Promise<T> {
    const mine = this.#queue.then(async () => { try { return await work(); } finally { await this.#plan(); } });
    this.#queue = mine.catch(() => {});
    return mine;
  }
}
