// Shared by every page: the menu, the language choice and short messages.
import { cats } from './cats.js';
import { leave } from './leave.js';

const site = document.querySelector('.site'), menu = document.getElementById('menu'), burger = document.querySelector('.burger');

const openMenu = () => {
  menu.classList.remove('uit'); menu.hidden = false; site.inert = true;
  burger.setAttribute('aria-expanded', 'true');
  menu.focus();
};
const closeMenu = () => {
  if (menu.hidden || menu.classList.contains('uit')) return;
  leave(menu, () => { menu.hidden = true; });
  site.inert = false;
  burger.setAttribute('aria-expanded', 'false');
  burger.focus({ preventScroll: true });
};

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

document.addEventListener('click', e => {
  // A language chosen by hand is remembered; pages/index.astro reads it
  const lang = e.target.closest('[data-lang]');
  if (lang) try {
    localStorage.setItem('lang', lang.dataset.lang);
    sessionStorage.setItem('komst', 'taal');
    keepPlace();
  } catch {}

  // The word you tap in the menu becomes the title of the page
  const word = e.target.closest('.menu nav a:not([data-act])');
  if (word) try { sessionStorage.setItem('komst', 'menu'); word.querySelector('b').style.viewTransitionName = 'titel'; } catch {}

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
  menu.hidden = true; menu.classList.remove('uit'); site.inert = false;
  burger.setAttribute('aria-expanded', 'false');
  for (const b of menu.querySelectorAll('b')) b.style.viewTransitionName = '';
});

// The floating booking button makes way for another booking button in view
const float = document.getElementById('boek'), others = document.querySelectorAll('main :is(.roze,[data-boek])');
if (float && others.length) {
  const seen = new Set();
  const watch = new IntersectionObserver(list => {
    for (const { target, isIntersecting } of list) seen[isIntersecting ? 'add' : 'delete'](target);
    float.classList.toggle('wijkt', seen.size > 0);
  }, { rootMargin: '-56px 0px 0px' });     // under the header it is out of sight
  others.forEach(b => watch.observe(b));
}

cats.away = cats.away;   // puts the class on the page
