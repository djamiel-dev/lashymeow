// Home: the sheet with details per set, the recent results and the cats.
const $ = id => document.getElementById(id);
const strip = $('strook').strip, sheet = $('sheet');
const sets = [...sheet.querySelectorAll('article')];

const show = () => {
  sets.forEach((s, i) => { s.hidden = i !== strip.now; });
  sheet.setAttribute('aria-labelledby', sets[strip.now].querySelector('h2').id);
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

// Recent results: the arrows move one photo and fade at either end; a mouse can drag, touch scrolls natively. Missing when there are no results.
const roll = $('rol');
let aim = null; // photo an arrow is on its way to, so quick taps add up
const photo = () => { const [a, b] = roll.children; return b ? b.offsetLeft - a.offsetLeft : 0; }; // from one photo to the next
const slide = i => {
  const width = photo();
  if (!width) return;
  aim = Math.max(0, Math.min(Math.ceil((roll.scrollWidth - roll.clientWidth) / width), i));
  roll.scrollTo({ left: aim * width, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
};
const turn = n => slide((aim ?? Math.round(roll.scrollLeft / photo())) + n);
if (roll) {
  const [back, on] = roll.parentElement.querySelectorAll('.rol-nav button');
  let rest, drag = null, moved = false;
  const ends = () => {
    clearTimeout(rest); rest = setTimeout(() => { if (drag) return; aim = null; roll.style.scrollSnapType = ''; }, 200);
    back.setAttribute('aria-disabled', roll.scrollLeft < 4);
    on.setAttribute('aria-disabled', roll.scrollLeft > roll.scrollWidth - roll.clientWidth - 4);
  };
  roll.addEventListener('scroll', ends, { passive: true });
  for (const e of ['pointerdown', 'wheel']) roll.addEventListener(e, () => { aim = null; }, { passive: true });
  addEventListener('resize', ends);

  roll.addEventListener('pointerdown', e => { moved = false; if (e.pointerType === 'mouse' && e.button === 0) drag = { x: e.clientX, l: roll.scrollLeft }; });
  addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!moved && Math.abs(dx) <= 6) return;
    moved = true;
    roll.classList.add('sleept');
    roll.style.scrollSnapType = 'none';
    roll.scrollLeft = drag.l - dx;
  });
  // Let go: glide to the next photo in the direction of the drag; a small drag falls back
  const drop = () => {
    if (!drag) return;
    const from = drag.l; drag = null;
    roll.classList.remove('sleept');
    if (!moved) return;
    slide(Math.round(roll.scrollLeft / photo() + Math.sign(roll.scrollLeft - from) * .3));
    ends();
  };
  for (const e of ['pointerup', 'pointercancel']) addEventListener(e, drop);
  // A drag must not open Instagram; detail is 0 for the Enter key
  roll.addEventListener('click', e => { if (moved && e.detail) e.preventDefault(); moved = false; }, true);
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
