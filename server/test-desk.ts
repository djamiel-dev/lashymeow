// The desk while we are testing: Stripe in test mode, and a made-up calendar with things a tester can let go wrong.
// With CALENDAR=setmore it is Emily's real calendar (npm run dev:setmore), and nothing can be made to go wrong. No customer details are kept here.
import type { Booking, Key, Request } from '../src/lib/booking/contract';
import type { Trouble } from '../src/lib/booking/trouble';
import { asTime, DAY, inMinutes, MINUTE, overlap, plusDays, TEST, type Slot } from '../src/lib/booking/rules';
import business from '../src/data/business.json';
import { Desk } from './desk';
import type { Alert, Calendar } from './outside';
import { setmoreCalendar } from './setmore';
import { stripePayments } from './stripe';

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
  /** The first 2 minutes after paying: long enough to see the screen that asks for patience, and then that trying again works */
  const stuck = (id: string) => {
    sql.exec('UPDATE fake_stuck SET until = ? WHERE id = ? AND until IS NULL', Date.now() + 2 * MINUTE, id);
    return sql.exec('SELECT id FROM fake_stuck WHERE id = ? AND until > ?', id, Date.now()).toArray().length > 0;
  };
  return {
    async free(from, to, { minutes, over }, ignore = '') {
      await slow();
      sql.exec(`DELETE FROM fake_calendar WHERE kind = 'appointment' AND added < ?`, Date.now() - DAY);     // or testing would fill it up
      const busy = sql.exec<{ start: string; minutes: number }>('SELECT start, minutes FROM fake_calendar WHERE id <> ?', ignore).toArray();
      const days: Record<string, string[]> = {};
      for (let day = from; day <= to; day = plusDays(day, 1)) {
        const hours = business.hours.find(h => h.day === weekday(day));
        if (!hours?.open || !hours.close) continue;
        const taken = [...appointments(day), ...busy];
        for (let t = inMinutes(hours.open); t + minutes - over <= inMinutes(hours.close); t += 30) {
          if (!taken.some(b => overlap(b, { start: `${day}T${asTime(t)}`, minutes }))) (days[day] ??= []).push(asTime(t));
        }
      }
      return days;
    },
    async block(id, slot) { await slow(); put(id, slot, 'block'); return id; },
    async confirm(appointment) {
      await slow();
      if (stuck(appointment.id)) throw new Error('Test: stuck');
      put(appointment.id, appointment, 'appointment');
    },
    async release(id) { await slow(); sql.exec(`DELETE FROM fake_calendar WHERE id = ? AND kind = 'block'`, id); },
  };
};

export class BookingDesk extends Desk {
  calendar = this.#calendar();
  payments = stripePayments(this.env);
  #calendar() {
    if (this.env.CALENDAR === 'setmore') return setmoreCalendar(this.env);
    if (!TEST) throw new Error('The real site needs CALENDAR=setmore');
    return fakeCalendar(this.ctx.storage.sql);
  }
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

  /** What the browser needs to show the payment form. null: there is nothing to pay for this booking. */
  async pay(id: string, trouble?: Trouble): Promise<{ key: string; secret: string } | null> {
    if (trouble === 'down') throw new Error('Test: down');
    const { sql } = this.ctx.storage;
    const [b] = sql.exec<{ payment: string | null }>(`SELECT payment FROM bookings WHERE id = ? AND status = 'held'`, id).toArray();
    if (!b?.payment) return null;
    if (this.env.CALENDAR === 'setmore') return this.payments.form(b.payment);      // nothing to go wrong on purpose
    if (trouble === 'stuck') sql.exec('INSERT OR IGNORE INTO fake_stuck VALUES (?, NULL)', id);
    else sql.exec('DELETE FROM fake_stuck WHERE id = ? AND until IS NULL', id);      // the tester changed their mind
    return this.payments.form(b.payment);
  }
}
