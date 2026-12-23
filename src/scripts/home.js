// Home: the sheet with details per set, the booking button that follows the chosen set, and the cats.
const $ = id => document.getElementById(id);
const strip = $('strook').strip, sheet = $('sheet');
const sets = [...sheet.querySelectorAll('article')];

// Booking button: general, or for the set whose details you opened
const pick = set => {
  const b = $('boek'), name = b.querySelector('.set');
  b.href = set.dataset.book;
  b.querySelector('.alle').hidden = true;
  b.querySelector('.van').hidden = name.hidden = false;
  name.textContent = `${set.dataset.name}, ${set.dataset.price}`;
};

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

const ACT = {
  vorige: () => strip.step(-1), volgende: () => strip.step(1),
  kaart: b => { const i = +b.dataset.i; if (i === strip.pos) open(); else strip.go(i); },
  meer: open, dicht: () => sheet.close(),
  shvorige: () => move(-1), shvolgende: () => move(1),
  kat: cats,
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) ACT[b.dataset.act]?.(b); });
