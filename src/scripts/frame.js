// Shared by every page: the menu, the language choice and short messages.
const site = document.querySelector('.site'), menu = document.getElementById('menu'), burger = document.querySelector('.burger');

const openMenu = () => {
  menu.hidden = false; site.inert = true;
  burger.setAttribute('aria-expanded', 'true');
  menu.querySelector('.dicht').focus();
};
const closeMenu = () => {
  if (menu.hidden) return;
  menu.hidden = true; site.inert = false;
  burger.setAttribute('aria-expanded', 'false');
  burger.focus({ preventScroll: true });
};

let timer;
const toast = text => {
  const e = document.getElementById('toast');
  e.textContent = text; e.classList.add('on');
  clearTimeout(timer); timer = setTimeout(() => e.classList.remove('on'), 2600);
};

document.addEventListener('click', e => {
  // A language chosen by hand is remembered; pages/index.astro reads it
  const lang = e.target.closest('[data-lang]');
  if (lang) try { localStorage.setItem('lang', lang.dataset.lang); } catch {}

  const later = e.target.closest('[data-later]');
  if (later) { closeMenu(); document.querySelector('dialog[open]')?.close(); toast(later.dataset.later); return; }

  const act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'menu') openMenu();
  if (act === 'sluit') closeMenu();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
