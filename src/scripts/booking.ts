// The booking page, one step at a time. It only knows the server and the payment form through src/lib/booking/contract.ts.
//
// The address holds where you are, so the back button, a reload and the language switch all keep working:
//   (nothing)                      choose: a new set, a refill or a consultation
//   #new, #refill                  choose the set
//   #wet-refill                    choose a time for a refill; the day decides whether it becomes wet-week2 or wet-week3
//   #wet                           choose a time for that treatment. Buttons elsewhere on the site link straight to this
//   #wet+wispy                     a treatment with extras, everywhere a treatment can be
//   #wet/2027-01-05T10:00          your details
//   #wet/2027-01-05T10:00/<id>     this booking: pay, wait, confirmed or expired, whatever the server says it is
//   ?booking=<id>                  back from the bank; becomes the address above
import { payment, server } from '../lib/booking';
import type { Booking, Customer } from '../lib/booking/contract';
import { bookable, checks, phoneFault, plusDays, refillDays, refillWeek, weekOf } from '../lib/booking/rules';
import { leave } from './leave.js';

type Step = 'kind' | 'new' | 'refill' | 'time' | 'details' | 'pay' | 'wait' | 'slow' | 'done' | 'expired' | 'none' | 'down';

const $ = <E extends HTMLElement>(s: string, from: ParentNode = document) => from.querySelector<E>(s)!;
const $$ = (s: string, from: ParentNode = document) => [...from.querySelectorAll<HTMLElement>(s)];
const root = $('#boeking'), form = $<HTMLFormElement>('#details'), payButton = $<HTMLButtonElement>('#pay');
const startTitle = document.title, locale = document.documentElement.lang === 'en' ? 'en-GB' : 'nl-NL';

// ---- What this tab remembers, also while the customer is at their bank. Empty again once the booking is confirmed.
interface Memo {
  customer?: Partial<Customer>;
  mine?: string;    // the booking that holds a time for me
  visit?: string;   // the newest history entry of a booking, see skipStale()
  done?: string;    // address of a confirmed booking
  last?: string;    // refill: the day of the last appointment
  pages?: number;   // how long the history was when paying started
}
const recall = (): Memo => { try { return JSON.parse(sessionStorage.getItem('booking') ?? '{}'); } catch { return {}; } };
let memo = recall();
const remember = (part: Memo) => { Object.assign(memo, part); try { sessionStorage.setItem('booking', JSON.stringify(memo)); } catch {} };

// ---- Dates. "2027-01-05T10:00" is a time in Tilburg, so it is shown as it is, whatever the time zone of the phone.
const format = (day: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(`${day}T00:00Z`));
const dayName = (day: string) => format(day, { weekday: 'long', day: 'numeric', month: 'long' });
const moment = (start: string) => root.dataset.when!.replace('{day}', dayName(start.slice(0, 10))).replace('{time}', start.slice(11));

// ---- Where we are
const START = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
/** The extras that go with a treatment, always in the same order */
const fits = (item: HTMLElement) => item.dataset.extras!.split(' ').filter(Boolean);
const isRefill = (item?: HTMLElement) => /-(week\d|refill)$/.test(item?.dataset.key ?? '');
const withExtras = (item: HTMLElement, extras: string[]) => [item.dataset.key!, ...extras].join('+');
const route = () => {
  let parts: string[] = [];
  try { parts = decodeURIComponent(location.hash.slice(1)).split('/'); } catch {}
  const [main, ...added] = (parts[0] ?? '').split('+'), item = $$('[data-key]').find(a => a.dataset.key === main);
  const extras = item ? fits(item).filter(id => added.includes(id)) : [];
  const list: Step | undefined = parts[0] === 'new' || parts[0] === 'refill' ? parts[0] : undefined;
  const start = item && START.test(parts[1] ?? '') ? parts[1] : undefined;
  return { item, extras, key: item && withExtras(item, extras), list, start, id: item && start && parts[2] || undefined };
};
/** Where you choose a time for this: for a refill both weeks together */
const timesAt = (key: string) => `#${key.replace(/-week\d/, '-refill')}`;
const address = (b: Booking) => `#${b.key}/${b.start}/${b.id}`;

/** Each step is a step for the back button. `from` tells whether "Back" in the page can simply do the same as that button. */
const go = (hash: string, replace = false) => {
  const state = { from: replace ? history.state?.from : location.hash };
  history[replace ? 'replaceState' : 'pushState'](state, '', location.pathname + hash);
  render();
};
const up = () => {
  const { item, key, start, id } = route(), from = history.state?.from, main = item?.dataset.key;
  const parent = id ? `#${key}/${start}` : start ? timesAt(key!) : !main || main === 'consult' ? '' : isRefill(item) ? '#refill' : '#new';
  if (from === parent) history.back(); else { backwards = true; go(parent, true); }
};

/**
 * Coming back from the bank adds a second history entry for the same booking. This skips the older one,
 * so the back button still goes to your details instead of seeming to do nothing.
 */
const skipStale = () => {
  const visit = history.state?.visit;
  if (visit && visit !== memo.visit) {
    history.back();
    setTimeout(() => { if (history.state?.visit === visit) { remember({ visit }); render(); } }, 400);   // nothing to go back to
    return true;
  }
  if (!visit) {
    const fresh = String(Math.random());
    remember({ visit: fresh });
    history.replaceState({ ...history.state, visit: fresh }, '');
  }
  return false;
};

// ---- Showing a step
let turn = 0, rendered = '', shown: Step | undefined, listY = 0, timer: ReturnType<typeof setTimeout> | undefined;
let known: Booking | undefined;      // just received, so no need to ask for it again
let taken = false;                   // the chosen time turned out to be gone
let sentTo: { id: string; phone: string } | undefined;   // where the address goes. Only as long as this page is open: the memory is emptied after booking

/** Name, price and duration of a treatment with its extras */
const sum = (item: HTMLElement, extras: string[]) => {
  const added = extras.map(id => $(`[data-extra="${id}"]`).dataset), total = (what: 'price' | 'minutes') => added.reduce((n, e) => n + Number(e[what]), 0);
  const price = Number(item.dataset.price) + total('price');
  return {
    name: [item.dataset.name!, ...added.map(e => e.name!.toLowerCase())].join(' + '), price,
    label: price ? `€${price}` : '',
    length: JSON.parse(item.dataset.lengths!)[total('minutes')] as string,
  };
};
/** Shows the extras that go with a treatment, with the chosen ones ticked */
const offer = (box: HTMLElement, item: HTMLElement, chosen: string[]) => {
  for (const e of $$('[data-extra]', box) as HTMLInputElement[]) {
    e.closest('label')!.hidden = !fits(item).includes(e.dataset.extra!);
    e.checked = chosen.includes(e.dataset.extra!);
  }
};
const ticked = (box: HTMLElement) => ($$('[data-extra]', box) as HTMLInputElement[]).filter(e => e.checked).map(e => e.dataset.extra!);

const fillIn = (item?: HTMLElement, start?: string, extra: Record<string, string> = {}) => {
  const { name, price, label, length } = item ? sum(item, route().extras) : { name: '', price: 0, label: '', length: '' }, deposit = Number(root.dataset.deposit);
  const main = item?.dataset.key;
  if (item) offer($('#add'), item, route().extras);
  const values: Record<string, string> = { name, price: label, facts: main?.endsWith('-refill') ? '' : [label, length].filter(Boolean).join(', '), ...lastDays(), rest: String(price - deposit), when: start ? moment(start) : '', phone: sentTo?.phone ?? '', ...extra };
  for (const e of $$('[data-f]', root)) if (e.dataset.f! in values) e.textContent = values[e.dataset.f!]!;
  const what = [name, values.when].filter(Boolean).join(', ');
  for (const a of $$('[data-wa]', root) as HTMLAnchorElement[]) {
    const link = new URL(a.href);
    if (what) link.searchParams.set('text', a.dataset.wa!.replace('{what}', what)); else link.search = '';
    a.href = link.href;
  }
  const { id } = route(), paying = !!id || new URLSearchParams(location.search).has('booking');
  const known = !!sentTo && sentTo.id === id;
  const shows: Record<string, boolean> = { set: price > 0, consult: !!item && price === 0, refill: isRefill(item), other: !isRefill(item), sent: known, unsent: !known, extras: !!item && fits(item).length > 0, paying, booking: !paying };
  for (const e of $$('[data-if]', root)) e.hidden = !shows[e.dataset.if!];
};

// ---- A refill: the day of the last appointment decides what is possible
type Says = 'both' | 'only' | 'late' | 'future';
const says = (last = memo.last): Says | undefined => {
  if (!last || last < '2000') return undefined;      // nothing yet, or still typing the year
  const { today, first } = bookable(Date.now());
  const soonest = first.slice(0, 10);
  if (last > today) return 'future';
  return { week2: 'both' as const, week3: 'only' as const, none: 'late' as const }[refillWeek(last, soonest) ?? 'none'];
};
const canRefill = () => ['both', 'only'].includes(says() ?? '');
const lastDays = (): Record<string, string> => memo.last && canRefill()
  ? { half: dayName(plusDays(memo.last, refillDays.week2)), until: dayName(plusDays(memo.last, refillDays.week3)) } : {};
const lastField = $<HTMLInputElement>('#last');
const drawRefill = () => {
  const now = says(), { today } = bookable(Date.now());
  lastField.max = today;
  if (!lastField.value && memo.last) lastField.value = memo.last;
  for (const e of $$('[data-last]', root)) e.hidden = e.dataset.last !== now;
  for (const e of $$('[data-week=week2]', root)) e.hidden = now === 'only';
  for (const e of $$('[data-week=week3]', root)) e.hidden = now === 'both';
  $('#refills').classList.toggle('een', canRefill());
  $('#refills').hidden = now === 'late' || now === 'future';
  for (const [f, text] of Object.entries(lastDays())) for (const e of $$(`[data-f="${f}"]`, root)) e.textContent = text;
};
lastField.addEventListener('input', () => { remember({ last: lastField.value || undefined }); drawRefill(); });

const isList = (step?: Step) => step === 'new' || step === 'refill';
let backwards = false;               // the next step comes in from the left
const show = (step: Step) => {
  const first = !shown, same = shown === step, side = backwards ? 'terug' : 'verder';
  if (!same) backwards = false;
  shown = step;
  let title = '';
  for (const s of $$('[data-step]', root)) {
    s.hidden = s.dataset.step !== step;
    if (!same) { s.classList.remove('verder', 'terug'); if (!first && !s.hidden) s.classList.add(side); }
    if (!s.hidden && !same) {
      const heading = $('h1,h2', s);
      title = heading.textContent!;
      if (!first) { scrollTo(0, isList(step) ? listY : 0); heading.focus({ preventScroll: true }); }
    }
  }
  if (!same) document.title = step === 'kind' ? startTitle : `${title} | lashymeow`;
};

const render = async () => {
  const now = ++turn, still = () => now === turn;
  clearTimeout(timer);
  rendered = location.href;
  if (rules.open) rules.close();
  const { item, extras, key, list, start, id } = route(), returning = new URLSearchParams(location.search).get('booking');
  // Switching language keeps the choice
  for (const a of $$('.taal [data-lang]') as HTMLAnchorElement[]) a.hash = item || list ? location.hash : '';
  if (id && !returning && skipStale()) return;
  fillIn(item, start);

  if (returning) {
    show('wait');
    try { known = (await server.find(returning)) ?? undefined; } catch { if (still()) show('down'); return; }
    if (!still()) return;
    if (!known) return show('expired');
    // Usually the pages of the bank are in between now, and "Back" must not go there. Only straight after our own page it can do the same as the back button.
    const near = !!memo.pages && history.length === memo.pages + 1;
    history.replaceState({ from: near ? `#${known.key}/${known.start}` : undefined }, '', location.pathname + address(known));
    return render();
  }
  if (id) return showBooking(id, still);
  if (!item || !key) { if (list === 'refill') drawRefill(); return show(list ?? 'kind'); }
  if (!start) {
    if (weekOf(key)) return go(timesAt(key), true);
    if (isRefill(item) && !canRefill()) return go('#refill', true);
    return showTimes(item, extras, still);
  }
  if (memo.done?.startsWith(`#${key}/${start}/`)) return go(memo.done, true);
  // A refill only goes on in the week that belongs to that day
  if (isRefill(item) && (!canRefill() || refillWeek(memo.last!, start.slice(0, 10)) !== weekOf(key))) return go('#refill', true);
  showDetails();
};

// ---- A time
let days: Record<string, string[]> = {}, day = '', month = '';
const plusMonths = (m: string, n: number) => new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5)) - 1 + n)).toISOString().slice(0, 7);

/** The treatment as it is booked on this day: a refill gets its week */
const keyOn = (date: string) => {
  const { key = '' } = route();
  return key.includes('-refill') ? key.replace('-refill', `-${refillWeek(memo.last!, date)}`) : key;
};
const findTimes = async (item: HTMLElement, extras: string[]) => {
  const key = withExtras(item, extras);
  if (!isRefill(item)) return server.times(key, memo.mine);
  // Each week has its own duration, so its own times. Every day shows those of its own week
  const weeks = says() === 'both' ? ['week2', 'week3'] as const : ['week3'] as const;
  const found = await Promise.all(weeks.map(w => server.times(key.replace('-refill', `-${w}`), memo.mine)));
  return Object.fromEntries(found.flatMap((list, i) => Object.entries(list).filter(([date]) => refillWeek(memo.last!, date) === weeks[i])));
};

const showTimes = async (item: HTMLElement, extras: string[], still: () => boolean) => {
  const agenda = $('#agenda'), loading = $('#times-loading');
  // Another extra: the calendar stays where it is while the times are checked again
  if (shown === 'time' && !agenda.hidden) agenda.inert = true; else { agenda.hidden = true; loading.hidden = false; }
  $('#taken').hidden = !taken; taken = false;
  show('time');
  try { days = await findTimes(item, extras); } catch { if (still()) show('down'); return; }
  if (!still()) return;
  const all = Object.keys(days).sort();
  if (!all.length) return show('none');
  if (!days[day]) day = all[0]!;
  month = day.slice(0, 7);
  drawMonth(); drawDay();
  loading.hidden = true; agenda.hidden = agenda.inert = false;
};

const drawMonth = () => {
  const all = Object.keys(days).sort(), offset = (new Date(`${month}-01T00:00Z`).getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0)).getUTCDate();
  $('.maand h3').textContent = format(`${month}-01`, { month: 'long', year: 'numeric' });
  $<HTMLButtonElement>('[data-month="-1"]').disabled = month <= all[0]!.slice(0, 7);
  $<HTMLButtonElement>('[data-month="1"]').disabled = month >= all.at(-1)!.slice(0, 7);
  // 4 January 2027 is a Monday
  $('.week').replaceChildren(...Array.from({ length: 7 }, (_, i) => Object.assign(document.createElement('span'), { textContent: format(`2027-01-${String(4 + i).padStart(2, '0')}`, { weekday: 'short' }) })));
  $('.dagen').replaceChildren(...Array.from({ length: count }, (_, i) => {
    const date = `${month}-${String(i + 1).padStart(2, '0')}`, free = days[date]?.length;
    const e = document.createElement(free ? 'button' : 'span');
    e.textContent = String(i + 1);
    if (!i) e.style.gridColumnStart = String(offset + 1);
    if (free) {
      e.setAttribute('type', 'button');
      e.dataset.day = date;
      e.setAttribute('aria-label', root.dataset.free!.replace('{day}', dayName(date)).replace('{n}', String(free)));
    }
    return e;
  }));
};
const drawDay = () => {
  for (const b of $$('[data-day]')) b.setAttribute('aria-pressed', String(b.dataset.day === day));
  const times = days[day] ?? [], key = times.length ? keyOn(day) : '', { item } = route();
  // The price of a refill follows the day
  if (isRefill(item) && times.length) fillIn($$('[data-key]').find(e => e.dataset.key === key.split('+')[0]));
  $('.dag').textContent = times.length ? dayName(day) : '';
  $('#empty').hidden = times.length > 0;
  $('.tijden').replaceChildren(...times.map(time => {
    const li = document.createElement('li'), a = document.createElement('a');
    a.textContent = time; a.href = `#${key}/${day}T${time}`; a.dataset.go = '';
    li.append(a);
    return li;
  }));
};

// ---- Step 3: details
const correct = (name: string) => checks[name as keyof typeof checks](field(name).value);
const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
const mark = (name: string, wrong: boolean) => {
  $(`#e-${name}`).hidden = !wrong;
  if (name === 'phone') for (const e of $$('[data-fault]', form)) e.hidden = e.dataset.fault !== phoneFault(field(name).value);
  if (wrong) field(name).setAttribute('aria-invalid', 'true'); else field(name).removeAttribute('aria-invalid');
  return wrong;
};
const customer = (): Customer => ({ name: field('name').value.trim(), phone: field('phone').value.trim(), email: field('email').value.trim(), note: field('note').value.trim() });

const busy = (button: HTMLButtonElement, on: boolean) => {
  button.dataset.label ??= button.textContent!;
  button.disabled = on;
  button.textContent = on ? button.dataset.busy! : button.dataset.label;
};

const showDetails = () => {
  for (const [name, value] of Object.entries(memo.customer ?? {})) if (!field(name).value) field(name).value = value;
  $('#hold-down').hidden = true;
  busy($('.roze', form), false);
  show('details');
};

form.addEventListener('input', e => {
  remember({ customer: customer() });
  const { name } = e.target as HTMLInputElement;
  if (field(name).getAttribute('aria-invalid')) mark(name, name === 'agree' ? !field(name).checked : !correct(name));
});
form.addEventListener('submit', async e => {
  e.preventDefault();
  const button = $<HTMLButtonElement>('.roze', form), { key, start } = route(), now = turn;
  const wrong = [...Object.keys(checks).filter(name => mark(name, !correct(name))), ...(mark('agree', !field('agree').checked) ? ['agree'] : [])];
  if (wrong.length) return field(wrong[0]!).focus();
  if (button.disabled || !key || !start) return;
  $('#hold-down').hidden = true;
  busy(button, true);
  try {
    const booking = await server.hold({ ...customer(), key, start, lang: document.documentElement.lang, ...(weekOf(key) && { last: memo.last }) }, memo.mine);
    if (booking) remember({ mine: booking.id });
    if (now !== turn) return;           // went back in the meantime
    if (booking) { known = booking; go(address(booking)); } else { taken = true; if (history.state?.from === timesAt(key)) up(); else go(timesAt(key), true); }
  } catch {
    if (now === turn) $('#hold-down').hidden = false;
  } finally {
    busy(button, false);
  }
});

// ---- Step 4: paying, and everything after it
let startPayment: Awaited<ReturnType<typeof payment.mount>> | undefined;

const showBooking = async (id: string, still: () => boolean) => {
  for (let tries = 0; ; tries++) {
    let booking = known?.id === id ? known : undefined;
    known = undefined;
    if (!booking) {
      if (!tries) show('wait');
      try { booking = (await server.find(id)) ?? undefined; }
      catch { if (!still()) return; if (!tries) return show('down'); await later(5000); if (!still()) return; continue; }
      if (!still()) return;
    }
    if (!booking || booking.status === 'expired') {
      if (memo.mine === id) remember({ mine: undefined });
      return show('expired');
    }
    if (booking.status === 'held') return showPay(booking, still);
    if (booking.status === 'confirmed') {
      if (memo.mine === id && memo.customer?.phone) sentTo = { id, phone: memo.customer.phone };
      remember({ mine: undefined, customer: undefined, last: undefined, done: address(booking) });
      form.reset();
      fillIn(route().item, booking.start);
      return show('done');
    }
    // Paid, but not in the calendar yet: usually a matter of seconds
    show(tries < 8 ? 'wait' : 'slow');
    await later(tries < 8 ? 1000 : 5000);
    if (!still()) return;
  }
};
const later = (ms: number) => new Promise(done => { timer = setTimeout(done, ms); });

const showPay = async (booking: Booking, still: () => boolean) => {
  const box = $('#pay-box'), loading = $('#pay-loading'), down = $('#pay-down');
  fillIn(route().item, booking.start, { time: new Intl.DateTimeFormat(locale, { timeStyle: 'short' }).format(booking.heldUntil) });
  box.replaceChildren(); loading.hidden = false; down.hidden = true;
  $('#pay-failed').hidden = !booking.failed;
  busy(payButton, false); payButton.disabled = true; startPayment = undefined;
  show('pay');
  timer = setTimeout(render, Math.max(0, booking.heldUntil - Date.now()) + 500);
  try { startPayment = await payment.mount(box, booking); } catch { if (still()) down.hidden = false; }
  if (!still()) return;
  loading.hidden = true;
  payButton.disabled = !startPayment;
};

payButton.addEventListener('click', async () => {
  const { id } = route(), now = turn;
  if (!startPayment || !id) return;
  $('#pay-down').hidden = $('#pay-failed').hidden = true;
  busy(payButton, true);
  remember({ pages: history.length });
  try {
    if (await startPayment(`${location.origin}${location.pathname}?booking=${id}`) !== false || now !== turn) return;
    busy(payButton, false);
    $('#pay-box').scrollIntoView();     // what has to be corrected is above the button, often out of sight
  }
  catch { if (now === turn) { $('#pay-down').hidden = false; busy(payButton, false); } }
});

// ---- Extras, above the times
$('#add').addEventListener('change', () => {
  const { item } = route();
  if (item) go(`#${withExtras(item, ticked($('#add')))}`, true);
});

// ---- All rules, over the screen
const rules = $<HTMLDialogElement>('#rules');
const closeRules = () => leave(rules, () => rules.close());
rules.addEventListener('cancel', e => { e.preventDefault(); closeRules(); });
rules.addEventListener('click', e => { if (e.target === rules || (e.target as HTMLElement).closest('[data-rules-close]')) closeRules(); });

// ---- Taps and the back button
document.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  const at = (s: string) => (e.target as HTMLElement).closest<HTMLElement>(s);
  const link = at('[data-key],[data-go]') as HTMLAnchorElement | null;
  if (at('[data-rules]')) { rules.classList.remove('uit'); rules.classList.add('in'); rules.showModal(); rules.focus(); rules.scrollTop = 0; }
  else if (link?.closest('#refills') && !canRefill()) { e.preventDefault(); $('[data-last=ask]').hidden = false; lastField.focus(); }
  else if (link) { e.preventDefault(); listY = isList(shown) ? scrollY : 0; go(link.hash); }
  else if (at('[data-up]')) { e.preventDefault(); up(); }
  else if (at('[data-start]')) { e.preventDefault(); listY = 0; backwards = true; go(''); }
  else if (at('[data-again]')) { e.preventDefault(); const { key } = route(); go(key ? timesAt(key) : ''); }
  else if (at('[data-retry]')) render();
  else if (at('[data-day]')) { 
    day = at('[data-day]')!.dataset.day!; drawDay();
    // On a small phone the times are below the edge of the screen, and it would look as if nothing happened
    $('.tijden').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  else if (at('[data-month]')) {
    month = plusMonths(month, Number(at('[data-month]')!.dataset.month));
    day = Object.keys(days).sort().find(d => d.startsWith(month)) ?? '';
    drawMonth(); drawDay();
  }
});
addEventListener('popstate', () => { backwards = true; render(); });
addEventListener('hashchange', () => { if (location.href !== rendered) render(); });
// Back from the bank with the back button: the browser may bring back this page as it was, with an outdated memory
addEventListener('pageshow', e => { if (e.persisted) { memo = recall(); render(); } });
history.scrollRestoration = 'manual';
render();
