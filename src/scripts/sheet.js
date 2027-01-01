// The sheet with details of a set: the photo grows out of its card, and lands on it again when you close.
// Swipe down to close, sideways for the next set. Vertical scrolling always wins.
import { leave } from './leave.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');

/** card(): the photo in the strip that belongs to the set on show. step(n): show the next (1) or previous (-1) set */
export const setUp = ({ sheet, card, step, closed }) => {
  const root = document.documentElement;
  let flight = null;

  // One movement from card to sheet or back; without support the sheet just slides
  const fly = (change, from, to) => {
    flight?.skipTransition();
    const start = from();
    start.style.viewTransitionName = 'foto';
    root.classList.add('vt-vel');
    let end;
    const now = flight = document.startViewTransition(() => {
      start.style.viewTransitionName = '';
      change();
      end = to();
      end.style.viewTransitionName = 'foto';
    });
    const done = () => { if (end) end.style.viewTransitionName = ''; if (flight === now) { flight = null; root.classList.remove('vt-vel'); } };
    now.ready.catch(() => {});
    now.finished.then(done, done);
  };
  const can = () => !!document.startViewTransition && !calm.matches;
  const photo = () => sheet.querySelector('article:not([hidden]) .sh-foto');

  const open = () => {
    const change = () => { sheet.classList.remove('uit'); if (!sheet.open) { sheet.showModal(); sheet.focus(); } sheet.scrollTop = 0; };
    if (sheet.open) return change();
    sheet.classList.toggle('in', !can());
    if (can()) fly(change, card, photo); else change();
  };
  const finish = () => { sheet.close(); sheet.style.translate = ''; closed(); };
  const shut = () => {
    if (!sheet.open) return;
    if (can()) fly(finish, photo, card); else leave(sheet, finish);
  };
  sheet.addEventListener('cancel', e => { e.preventDefault(); shut(); });
  sheet.addEventListener('click', e => { if (e.target === sheet) shut(); });

  /** The new set comes in from the side it was on */
  const turn = n => {
    step(n);
    if (!calm.matches) photo().parentElement.animate([{ translate: `${n * 45}% 0`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };
  const back = (el, from) => {
    el.style.translate = '';
    if (!calm.matches) el.animate([{ translate: from }, { translate: '0 0' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };

  // A finger: the first few pixels decide between closing, turning and plain scrolling
  let t = null;
  sheet.addEventListener('touchstart', e => {
    const { clientX: x, clientY: y } = e.touches[0];
    if (e.touches.length > 1) { if (t?.way) release(true); t = null; return; }
    t = { x, y, way: '', dx: 0, dy: 0, v: 0, at: e.timeStamp, page: photo().parentElement };
  }, { passive: true });
  sheet.addEventListener('touchmove', e => {
    if (!t) return;
    const dx = e.touches[0].clientX - t.x, dy = e.touches[0].clientY - t.y;
    if (!t.way) {
      if (Math.hypot(dx, dy) < 4) return;
      t.way = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'side' : dy > 0 && sheet.scrollTop <= 0 ? 'down' : 'scroll';
    }
    if (t.way === 'scroll' || !e.cancelable) return;
    e.preventDefault();
    const was = t.way === 'side' ? t.dx : t.dy, is = t.way === 'side' ? dx : dy;
    t.v = (is - was) / Math.max(1, e.timeStamp - t.at);
    t.at = e.timeStamp; t.dx = dx; t.dy = Math.max(0, dy);
    if (t.way === 'side') t.page.style.translate = `${dx}px 0`; else sheet.style.translate = `0 ${t.dy}px`;
  }, { passive: false });
  const release = stopped => {
    if (!t) return;
    const { way, dx, dy, v, page } = t; t = null;
    if (way === 'down') { if (!stopped && (dy > 110 || (dy > 24 && v > .5))) shut(); else back(sheet, `0 ${dy}px`); }
    if (way === 'side') {
      if (!stopped && (Math.abs(dx) > 70 || (Math.abs(dx) > 24 && Math.abs(v) > .4 && v * dx > 0))) { page.style.translate = ''; turn(dx < 0 ? 1 : -1); }
      else back(page, `${dx}px 0`);
    }
  };
  sheet.addEventListener('touchend', () => release(false));
  sheet.addEventListener('touchcancel', () => release(true));

  return { open, shut, turn };
};
