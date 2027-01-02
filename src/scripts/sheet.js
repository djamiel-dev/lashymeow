// The sheet with details of a set: the photo grows out of its card, and lands on it again when you close.
// Swipe down to close, sideways for the next set: the sets lie next to each other and follow your finger. Vertical scrolling always wins.
// The pink button is not part of the pane: it stays where it is while the pane comes and goes behind it (scripts/dock.js).
import { ms } from './time.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)'), css = getComputedStyle(document.documentElement);
const GAP = 12;                                // between two sets, the same as in home.css

/** card(): the photo in the strip that belongs to the set on show. start(): number of the set in the middle of the strip.
    follow(i): bring the strip to set i; only when nothing moves here, because that is heavy work */
export const setUp = ({ sheet, card, start, follow, turned, closed }) => {
  let at = 0;                                  // number of the set on show
  const now = () => at;
  const pane = sheet.querySelector('.sh-rand'), roll = sheet.querySelector('.sh-rol'), pages = [...roll.children];
  const glass = [...sheet.querySelectorAll('.sh-gl img')], dock = document.getElementById('boek').dock;
  const time = () => ({ duration: ms(css.getPropertyValue('--venster')), easing: css.getPropertyValue('--zacht') || 'ease-out' });
  const page = () => pages[now()], photo = () => page().querySelector('.sh-foto');

  // The set on show in the middle, the others beside it on the shortest side, so there is no first or last one
  const lay = (reach = 1) => {
    const N = pages.length;
    pages.forEach((p, i) => {
      const d = ((i - now() + N / 2) % N + N) % N - N / 2;
      p.hidden = Math.abs(d) > reach; p.inert = d !== 0;
      p.style.translate = d ? `calc(${d * 100}% + ${d * GAP}px) 0` : '';
    });
  };
  // The rim is a blurred copy of the photo, as on the cards, and changes along with it
  const tint = () => {
    const img = photo().querySelector('img'), [a, b] = glass[0].classList.contains('aan') ? glass : [glass[1], glass[0]];
    b.src = img.currentSrc || img.src;
    b.classList.add('aan'); a.classList.remove('aan');
  };
  const show = () => { lay(); tint(); sheet.setAttribute('aria-labelledby', page().querySelector('h2').id); };

  // ---- From card to sheet and back. A turn halfway starts from where everything is at that moment
  let moves = [], copy = null, closing = false;
  const box = el => el.getBoundingClientRect();
  const clear = () => { for (const m of moves) m.cancel(); moves = []; copy?.remove(); copy = null; photo().style.visibility = ''; };
  const fly = async up => {
    const from = box(copy ?? (up ? card() : photo())), rest = box(pane).top, round = el => getComputedStyle(el).borderRadius;
    const start = up && !copy && !closing ? '0 100%' : null;
    clear(); pane.style.translate = '';
    const low = rest - box(pane).top, to = box(up ? photo() : card()), target = card();
    copy = photo().querySelector('img').cloneNode();
    copy.className = 'sh-vlucht'; copy.alt = ''; copy.loading = 'eager';
    sheet.append(copy);
    photo().style.visibility = 'hidden';
    const at = (r, radius) => ({ left: `${r.left - box(sheet).left}px`, top: `${r.top - box(sheet).top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: radius });
    const t = { ...time(), fill: 'both' };
    moves = [
      pane.animate([{ translate: start ?? `0 ${low}px` }, { translate: up ? '0 0' : '0 100%' }], t),
      copy.animate([at(from, up ? round(target) : round(photo())), at(to, up ? round(photo()) : round(target))], t),
      // At the card the plain photo makes way for the one with the notch
      target.animate(up ? { opacity: [0, 0] } : { opacity: [0, 0, 1], offset: [0, .6, 1] }, { duration: t.duration, fill: 'both' }),
    ];
    if (!up) moves.push(copy.animate({ opacity: [1, 1, 0], offset: [0, .7, 1] }, { duration: t.duration, fill: 'both' }));
    const mine = moves;
    await Promise.allSettled(mine.map(m => m.finished));
    return mine === moves;
  };

  const open = async () => {
    if (sheet.open && !closing) return;
    if (!sheet.open) { at = start(); sheet.showModal(); sheet.focus(); }
    sheet.classList.remove('weg');
    show(); page().scrollTop = 0;
    dock.sheet(page().dataset);
    if (calm.matches) { closing = false; return; }
    const ready = fly(true);
    closing = false;
    if (await ready) clear();
  };
  const shut = async () => {
    if (!sheet.open || closing) return;
    closing = true;
    if (at !== start()) follow(at);
    sheet.classList.add('weg');
    const landed = dock.sheet(null);
    if (!calm.matches && !(await fly(false))) return;      // opened again in the meantime
    await landed;
    if (!closing) return;
    clear(); closing = false;
    pane.style.translate = ''; sheet.classList.remove('weg');
    sheet.close(); closed();
  };
  sheet.addEventListener('cancel', e => { e.preventDefault(); shut(); });
  sheet.addEventListener('click', e => { if (e.target === sheet) shut(); });
  sheet.addEventListener('keydown', e => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n) { e.preventDefault(); turn(n); } });

  // ---- From set to set. x: how far the row is from its place, in px
  let slide = null;
  const where = () => parseFloat(getComputedStyle(roll).translate) || 0;
  const glide = x => {
    slide?.cancel(); slide = null; roll.style.translate = '';
    if (calm.matches || Math.abs(x) < 1) { lay(); return; }
    const mine = slide = roll.animate([{ translate: `${x}px 0` }, { translate: '0 0' }], time());
    mine.finished.then(() => { if (slide === mine) { slide = null; lay(); setTimeout(() => { if (!slide && !t && !closing && at !== start()) follow(at); }, 200); } }, () => {});
  };
  const turn = n => {
    if (!sheet.open || closing) return;
    const x = where(), width = roll.offsetWidth + GAP;
    clear();
    at = (at + n + pages.length) % pages.length;
    turned(at); show(); lay(2);
    page().scrollTop = 0;
    dock.sheet(page().dataset);
    // Never further than one set away, also after quick taps
    glide(Math.max(-width, Math.min(width, x + n * width)));
  };

  // ---- A finger: the first few pixels decide between closing, turning and plain scrolling
  let t = null;
  sheet.addEventListener('touchstart', e => {
    const { clientX: x, clientY: y } = e.touches[0];
    if (e.touches.length > 1) { if (t?.way) release(true); t = null; return; }
    if (closing || e.target === sheet) return;
    // Catches the row while it is still sliding
    const x0 = where();
    if (slide) { slide.cancel(); slide = null; roll.style.translate = `${x0}px 0`; }
    t = { x, y, x0, way: x0 ? 'side' : '', dx: 0, dy: 0, v: 0, at: e.timeStamp, scrolls: page().contains(e.target) };
  }, { passive: true });
  sheet.addEventListener('touchmove', e => {
    if (!t) return;
    const dx = e.touches[0].clientX - t.x, dy = e.touches[0].clientY - t.y;
    if (!t.way) {
      if (Math.hypot(dx, dy) < 4) return;
      t.way = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'side' : dy > 0 && (!t.scrolls || page().scrollTop <= 0) ? 'down' : 'scroll';
      if (t.way === 'side') lay(2);
    }
    if (t.way === 'scroll' || !e.cancelable) return;
    e.preventDefault();
    const was = t.way === 'side' ? t.dx : t.dy, is = t.way === 'side' ? dx : dy;
    t.v = (is - was) / Math.max(1, e.timeStamp - t.at);
    t.at = e.timeStamp; t.dx = dx; t.dy = Math.max(0, dy);
    if (t.way === 'side') roll.style.translate = `${t.x0 + dx}px 0`; else { clear(); pane.style.translate = `0 ${t.dy}px`; }
  }, { passive: false });
  const release = stopped => {
    if (!t) return;
    const { way, x0, dx, dy, v } = t; t = null;
    if (way === 'down') {
      if (!stopped && (dy > 110 || (dy > 24 && v > .5))) { shut(); return; }
      pane.style.translate = '';
      if (!calm.matches) pane.animate([{ translate: `0 ${dy}px` }, { translate: '0 0' }], time());
    }
    if (way === 'side') {
      // What the finger did counts, not where you caught the row
      const far = v * dx >= 0 && (Math.abs(dx) > 70 || (Math.abs(dx) > 24 && Math.abs(v) > .4));
      if (far && !stopped) turn(dx < 0 ? 1 : -1); else glide(x0 + dx);
    }
  };
  sheet.addEventListener('touchend', () => release(false));
  sheet.addEventListener('touchcancel', () => release(true));

  return { open, shut, turn };
};
