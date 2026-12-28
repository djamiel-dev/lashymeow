// Home: the sheet with details per set, the booking button that follows the chosen set, and the cats.
import { pick } from './pick.js';

const $ = id => document.getElementById(id);
const strip = $('strook').strip, sheet = $('sheet');
const sets = [...sheet.querySelectorAll('article')];

const show = () => {
  sets.forEach((s, i) => { s.hidden = i !== strip.now; });
  const set = sets[strip.now];
  sheet.setAttribute('aria-labelledby', set.querySelector('h2').id);
  pick(set);
};
const open = () => { show(); if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; };
const move = n => { strip.step(n, false); show(); $('sh-tel').textContent = sets[strip.now].dataset.name; };
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
sheet.addEventListener('close', () => strip.go(strip.pos, false));

const cats = () => {
  const away = $('kat').querySelector('.katten').classList.toggle('weg');
  for (const e of $('kat').querySelectorAll('.hier')) e.hidden = away;
  for (const e of $('kat').querySelectorAll('.elders')) e.hidden = !away;
};

// Recent results: the arrows move one photo and fade at either end. Missing when there are no results.
const roll = $('rol');
let aim = null; // photo an arrow is on its way to, so quick taps add up
const turn = n => {
  const [a, b] = roll.children;
  if (!b) return;
  const width = b.offsetLeft - a.offsetLeft, last = Math.ceil((roll.scrollWidth - roll.clientWidth) / width);
  aim = Math.max(0, Math.min(last, (aim ?? Math.round(roll.scrollLeft / width)) + n));
  roll.scrollTo({ left: aim * width, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
};
if (roll) {
  const [back, on] = roll.parentElement.querySelectorAll('.rol-nav button');
  let rest;
  const ends = () => {
    clearTimeout(rest); rest = setTimeout(() => { aim = null; }, 200);
    back.setAttribute('aria-disabled', roll.scrollLeft < 4);
    on.setAttribute('aria-disabled', roll.scrollLeft > roll.scrollWidth - roll.clientWidth - 4);
  };
  roll.addEventListener('scroll', ends, { passive: true });
  for (const e of ['pointerdown', 'wheel']) roll.addEventListener(e, () => { aim = null; }, { passive: true });
  addEventListener('resize', ends);
  ends();
}

const ACT = {
  vorige: () => strip.step(-1), volgende: () => strip.step(1),
  kaart: b => { const i = +b.dataset.i; if (i === strip.pos) open(); else strip.go(i); },
  meer: open, dicht: () => sheet.close(),
  shvorige: () => move(-1), shvolgende: () => move(1),
  rolvorige: () => turn(-1), rolvolgende: () => turn(1),
  kat: cats,
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) ACT[b.dataset.act]?.(b); });
