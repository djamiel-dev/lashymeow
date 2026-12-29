// Inline in the head: decides how this page comes in. The movements themselves are in styles/motion.css.
// vt-menu: the word in the menu becomes the title. vt-taal: only the text changes. vt-verder and vt-terug: a small step aside.
addEventListener('pagereveal', e => {
  let how;
  try { how = sessionStorage.getItem('komst'); sessionStorage.removeItem('komst'); } catch {}
  if (!e.viewTransition) return;
  const { from, entry, navigationType } = window.navigation?.activation ?? {};
  if (from && navigationType === 'traverse') how = from.index > entry.index ? 'terug' : 'verder';
  const root = document.documentElement, name = `vt-${how || 'verder'}`;
  root.classList.add(name);
  const done = () => root.classList.remove(name);
  e.viewTransition.ready.catch(() => {});      // skipped, for example by a quick next tap
  e.viewTransition.finished.then(done, done);
});
