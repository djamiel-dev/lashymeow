// The desk with a made-up calendar and made-up payments, and the things a tester can let go wrong.
// Steps C and E in docs/booking-plan.md replace this. No customer details are kept here.
import type { Booking, Key, Request } from '../src/lib/booking/contract';
import type { Answer, Trouble } from '../src/lib/booking/trouble';
import { asTime, DAY, inMinutes, MINUTE, overlap, plusDays, type Slot } from '../src/lib/booking/rules';
import business from '../src/data/business.json';
import { Desk } from './desk';
import type { Alert, Calendar, PaymentState, Payments } from './outside';

type Sql = DurableObjectStorage['sql'];
const slow = () => new Promise(done => setTimeout(done, 150));     // about as slow as a real one
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const weekday = (day: string) => DAYS[new Date(`${day}T00:00Z`).getUTCDay()];

/** Made-up appointments, the same ones every time you look */
const appointments = (day: string): Slot[] => {
  const n = [...day].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 9973, 7);
  const at = (time: string, minutes: number) => ({ start: `${day}T${time}`, minutes }), evening = at('19:30', 150);
  if (weekday(day) !== 'tue') return n % 5 < 2 ? [evening] : [];
  return [n % 2 ? at('10:00', 135) : at('13:00', 150), n % 3 ? at('17:00', 135) : evening];
};

export const fakeCalendar = (sql: Sql): Calendar => {
  sql.exec('CREATE TABLE IF NOT EXISTS fake_calendar (id TEXT PRIMARY KEY, start TEXT, minutes INTEGER, kind TEXT, added INTEGER)');
  sql.exec('CREATE TABLE IF NOT EXISTS fake_stuck (id TEXT PRIMARY KEY, until INTEGER)');
  const put = (id: string, { start, minutes }: Slot, kind: string) =>
    sql.exec('INSERT OR REPLACE INTO fake_calendar VALUES (?, ?, ?, ?, ?)', id, start, minutes, kind, Date.now());
  return {
    async free(from, to, minutes, ignore = '') {
      await slow();
      sql.exec(`DELETE FROM fake_calendar WHERE kind = 'appointment' AND added < ?`, Date.now() - DAY);     // or testing would fill it up
      const busy = sql.exec<{ start: string; minutes: number }>('SELECT start, minutes FROM fake_calendar WHERE id <> ?', ignore).toArray();
      const days: Record<string, string[]> = {};
      for (let day = from; day <= to; day = plusDays(day, 1)) {
        const hours = business.hours.find(h => h.day === weekday(day));
        if (!hours?.open || !hours.close) continue;
        const taken = [...appointments(day), ...busy];
        for (let t = inMinutes(hours.open); t + minutes <= inMinutes(hours.close); t += 30) {
          if (!taken.some(b => overlap(b, { start: `${day}T${asTime(t)}`, minutes }))) (days[day] ??= []).push(asTime(t));
        }
      }
      return days;
    },
    async block(id, slot) { await slow(); put(id, slot, 'block'); return id; },
    async confirm(appointment) {
      await slow();
      if (sql.exec('SELECT id FROM fake_stuck WHERE id = ? AND until > ?', appointment.id, Date.now()).toArray().length) throw new Error('Test: stuck');
      put(appointment.id, appointment, 'appointment');
    },
    async release(id) { await slow(); sql.exec(`DELETE FROM fake_calendar WHERE id = ? AND kind = 'block'`, id); },
  };
};

export const fakePayments = (sql: Sql): Payments & { say(payment: string, state: PaymentState): void } => {
  sql.exec('CREATE TABLE IF NOT EXISTS fake_payments (id TEXT PRIMARY KEY, state TEXT)');
  const state = (id: string) => sql.exec<{ state: PaymentState }>('SELECT state FROM fake_payments WHERE id = ?', id).one().state;
  const say = (id: string, to: PaymentState) => sql.exec(`UPDATE fake_payments SET state = ? WHERE id = ? AND state NOT IN ('paid', 'cancelled')`, to, id);
  return {
    say,
    async create(id) { await slow(); sql.exec(`INSERT OR IGNORE INTO fake_payments VALUES (?, 'open')`, `pay_${id}`); return `pay_${id}`; },
    async state(id) { return state(id); },
    async cancel(id) {
      await slow();
      if (state(id) !== 'pending') say(id, 'cancelled');
      return state(id) as 'cancelled' | 'paid' | 'pending';
    },
  };
};

export class BookingDesk extends Desk {
  calendar = fakeCalendar(this.ctx.storage.sql);
  payments = fakePayments(this.ctx.storage.sql);
  async alert({ start, key }: Alert) { console.warn(`Test: Emily now gets a message. Paid, but not in the calendar: ${key} on ${start}`); }

  override async times(key: Key, mine?: string, trouble?: Trouble): Promise<Record<string, string[]>> {
    if (trouble === 'down') throw new Error('Test: down');
    return trouble === 'full' ? {} : super.times(key, mine);
  }

  override async hold(request: Request, mine?: string, trouble?: Trouble): Promise<Booking | null> {
    if (trouble === 'down') throw new Error('Test: down');
    if (trouble === 'taken') {      // someone else is just a moment earlier; gone again after 5 minutes
      await super.keep({ ...request, name: 'Test', phone: '00000000', email: crypto.randomUUID(), note: '' }, undefined, 5 * MINUTE);
      return null;
    }
    return trouble === 'short' ? super.keep(request, mine, 20_000) : super.hold(request, mine);
  }

  override async find(id: string, trouble?: Trouble): Promise<Booking | null> {
    if (trouble === 'down') throw new Error('Test: down');
    return super.find(id);
  }

  /** The test bank. Nothing happens to a booking that is already paid or expired. */
  async bank(id: string, answer: Answer): Promise<void> {
    const sql = this.ctx.storage.sql, payment = `pay_${id}`;
    if (!sql.exec('SELECT id FROM fake_payments WHERE id = ?', payment).toArray().length) return;
    if (answer === 'late') {
      sql.exec(`UPDATE bookings SET held_until = ?, due = ? WHERE id = ? AND status = 'held'`, this.now(), this.now(), id);
    } else {
      // Long enough to see the screen that asks for patience, and then that trying again works
      if (answer === 'stuck') sql.exec('INSERT OR REPLACE INTO fake_stuck VALUES (?, ?)', id, Date.now() + 2 * MINUTE);
      this.payments.say(payment, answer === 'failed' ? 'failed' : 'paid');
    }
    await this.paymentChanged(payment);
  }
}
