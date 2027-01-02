// Shared by every page: the menu, the language choice and short messages.
import { cats } from './cats.js';
import { ms } from './time.js';

const site = document.querySelector('.site'), menu = document.getElementById('menu'), burger = document.querySelector('.burger');

// Class "zichtbaar" lets the menu fall, without it the menu lifts. Halfway it simply turns around
// The booking button comes along: scripts/dock.js moves it into the menu and back. On the booking page it is part of the panel
const dock = document.getElementById('boek')?.dock;
const root = document.documentElement, lid = menu.querySelector('.lid');
const settled = async el => {
  await Promise.allSettled(el.getAnimations().map(a => a.finished));
  return !menu.classList.contains('zichtbaar');
};
// On a low screen the list scrolls, and the place of the button with it
const list = menu.querySelector('.lid-in'), spot = menu.querySelector('.menu-plek');
list.addEventListener('scroll', () => { spot.style.translate = `0 ${-list.scrollTop}px`; }, { passive: true });
const openMenu = () => {
  menu.hidden = false; site.inert = true;
  // Still falling on after the last choice: that stops, and the menu falls from above
  const falling = root.classList.contains('lid-op');
  if (falling) lid.style.transition = 'none';
  root.classList.remove('lid-op');
  void lid.offsetHeight;
  lid.style.transition = '';
  menu.classList.add('zichtbaar');
  dock?.menu(true);
  burger.setAttribute('aria-expanded', 'true');
  menu.focus();
};
const closeMenu = () => {
  if (!menu.classList.contains('zichtbaar')) return;
  menu.classList.remove('zichtbaar', 'kiest');
  site.inert = false;
  burger.setAttribute('aria-expanded', 'false');
  burger.focus({ preventScroll: true });
  Promise.all([settled(lid), dock?.menu(false)]).then(() => { if (!menu.classList.contains('zichtbaar')) menu.hidden = true; });
};
// This page was chosen in the menu: done once the menu has fallen out of the screen
if (root.classList.contains('lid-op')) Promise.all([settled(lid), dock?.landed]).then(([up]) => {
  if (up && root.classList.contains('lid-op')) { root.classList.remove('lid-op'); }
});

// The ring around what has the focus is for the keyboard. Browsers also show it after a tap, for example when a sheet closes and the
// focus goes back to the cards. So after a tap or click it is off (base.css), until a key is used to move around
addEventListener('pointerdown', () => root.classList.add('tik'), { capture: true, passive: true });
addEventListener('keydown', e => { if (/^(Tab|Enter|Escape| |Arrow.*)$/.test(e.key)) root.classList.remove('tik'); }, true);

let timer;
const toast = text => {
  const e = document.getElementById('toast');
  e.textContent = text; e.classList.add('on');
  clearTimeout(timer); timer = setTimeout(() => e.classList.remove('on'), 2600);
};

// The place on the page, for the same page in the other language: scripts/place.js reads it. The booking page keeps its own step
const keepPlace = () => {
  const { page } = document.body.dataset;
  if (page === 'booking') return;
  const blocks = [...document.querySelectorAll('main>*,main>*>*')], line = 56;   // just under the header
  const block = Math.max(0, blocks.findLastIndex(b => b.offsetHeight && b.getBoundingClientRect().top <= line));
  const box = blocks[block].getBoundingClientRect();
  sessionStorage.setItem('plek', JSON.stringify({
    page, block, part: scrollY ? -box.top / box.height : -(box.top + scrollY) / box.height,
    open: [...document.querySelectorAll('main details')].flatMap((d, i) => d.open ? [i] : []),
    set: document.getElementById('strook')?.strip.now ?? 0,
  }));
};

// A pink button to the booking page grows until the whole screen is pink, and there the pink falls away (scripts/arrive.js).
// The page is fetched from the moment your finger is down, so it loads while the button grows. From the menu the menu itself does this
const calm = matchMedia('(prefers-reduced-motion: reduce)'), css = getComputedStyle(root);
const books = e => {
  const link = e.target.closest?.('a.boek-in,a.boek-set,.ligplaats>a.roze');
  return link && !link.closest('.menu') && link.pathname === document.querySelector('a.boek-in')?.pathname ? link : null;
};
let fetched;
document.addEventListener('pointerdown', e => {
  const link = books(e);
  if (!link || fetched) return;
  fetched = Object.assign(document.createElement('link'), { rel: 'prefetch', href: link.pathname });
  document.head.append(fetched);
}, { passive: true });
let flood;
document.addEventListener('click', e => {
  const link = books(e);
  if (!link || flood || calm.matches || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !HTMLElement.prototype.showPopover) return;
  e.preventDefault();
  // A popover, so it also covers an open sheet
  flood = Object.assign(document.createElement('div'), { className: 'vloed', popover: 'manual' });
  document.body.append(flood);
  flood.showPopover();
  const to = flood.getBoundingClientRect(), from = link.getBoundingClientRect();
  const start = [from.top - to.top, to.right - from.right, to.bottom - from.bottom, from.left - to.left].map(n => `${Math.max(0, n)}px`).join(' ');
  flood.animate({ opacity: [0, 1] }, { duration: ms(css.getPropertyValue('--tik')), easing: 'ease-out' });
  // It stays as round as the button: the corners only disappear past the edge of the screen
  const r = from.height / 2;
  flood.animate({ clipPath: [`inset(${start} round ${r}px)`, `inset(${-r}px ${-r}px ${-r}px ${-r}px round ${r}px)`] },
    { duration: ms(css.getPropertyValue('--vloed')), easing: css.getPropertyValue('--lidslag').trim() || 'ease-in-out' }).finished.then(() => {
    try { sessionStorage.setItem('komst', 'roze'); } catch {}
    location.href = link.href;
  }, () => {});
});
if (root.classList.contains('roze-op')) document.body.addEventListener('animationend', e => { if (e.target === document.body) root.classList.remove('roze-op'); });

document.addEventListener('click', e => {
  // A language chosen by hand is remembered; pages/index.astro reads it
  const lang = e.target.closest('[data-lang]');
  if (lang) try {
    localStorage.setItem('lang', lang.dataset.lang);
    sessionStorage.setItem('komst', lang.closest('.menu') ? 'menu' : 'taal');   // from the menu it falls on, as for a page
    keepPlace();
  } catch {}

  // The word you tap in the menu lights up; the next page starts under the same menu (scripts/arrive.js)
  const word = e.target.closest('.menu nav a:not([data-act]),.menu a.boek-in');
  if (word && !(e.ctrlKey || e.metaKey || e.shiftKey)) {
    menu.querySelector('.gekozen')?.classList.remove('gekozen');
    word.classList.add('gekozen'); menu.classList.add('kiest');
    try { sessionStorage.setItem('komst', 'menu'); } catch {}
  }

  const later = e.target.closest('[data-later]');
  if (later) { closeMenu(); document.querySelector('dialog[open]')?.close(); toast(later.dataset.later); return; }

  const act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'menu') openMenu();
  if (act === 'sluit') closeMenu();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
// iPhones only show :active on a page that listens for touches
document.addEventListener('touchstart', () => {}, { passive: true });
// Back with the browser's button: the page may return as it was left, with the menu open
addEventListener('pageshow', e => {
  if (!e.persisted) return;
  flood?.remove(); flood = null;
  menu.classList.remove('zichtbaar', 'kiest'); site.inert = false;
  dock?.menu(false, false);
  menu.hidden = true;
  burger.setAttribute('aria-expanded', 'false');
  menu.querySelector('.gekozen')?.classList.remove('gekozen');
});

cats.away = cats.away;   // puts the class on the page
