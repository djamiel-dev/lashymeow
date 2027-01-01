// Inline in the head: decides how this page comes in. The movements themselves are in styles/motion.css.
// lid-op: chosen in the menu, so the page starts under the menu, which falls on from there; frame.js takes the class off.
// roze-op: a booking button grew over the screen, and that pink falls on in the same way.
// vt-taal: only the text changes. vt-verder and vt-terug: a small step aside.
let how;
try { how = sessionStorage.getItem('komst'); sessionStorage.removeItem('komst'); } catch {}
const falls = { menu: 'lid-op', roze: 'roze-op' }[how];
if (falls && !matchMedia('(prefers-reduced-motion:reduce)').matches) document.documentElement.classList.add(falls);
addEventListener('pagereveal', e => {
  if (!e.viewTransition) { how = ''; return; }
  if (falls && how) { how = ''; e.viewTransition.ready.catch(() => {}); e.viewTransition.skipTransition(); return; }
  const { from, entry, navigationType } = window.navigation?.activation ?? {};
  if (from && navigationType === 'traverse') how = from.index > entry.index ? 'terug' : 'verder';
  const root = document.documentElement, name = `vt-${how || 'verder'}`;
  how = '';                                   // the same page can come back later, as it was left
  root.classList.add(name);
  const done = () => root.classList.remove(name);
  e.viewTransition.ready.catch(() => {});      // skipped, for example by a quick next tap
  e.viewTransition.finished.then(done, done);
});
