// Inline at the end of the page, so it runs before the first paint: after switching language you stay where you were.
// Both languages have the same blocks in the same order, so the place is a block and how far you were in it. frame.js writes it.
{
  let was;
  try { was = JSON.parse(sessionStorage.getItem('plek')); sessionStorage.removeItem('plek'); } catch {}
  if (was && was.page === document.body.dataset.page) {
    const rows = document.querySelectorAll('main details');
    for (const i of was.open) if (rows[i]) rows[i].open = true;
    document.getElementById('strook')?.strip.go(was.set, false);
    const box = document.querySelectorAll('main>*,main>*>*')[was.block]?.getBoundingClientRect();
    if (box) scrollTo({ top: box.top + scrollY + was.part * box.height, behavior: 'instant' });
  }
}
