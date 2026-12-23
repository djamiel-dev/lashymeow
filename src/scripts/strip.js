// Hero strip: endless, with cards that tilt by their distance from the middle. Native horizontal scroll with snapping.
// The page holds the sets once; this makes five copies. Once the strip rests outside the middle copy, it jumps unseen
// to the same card in the middle one. Strip.astro puts this file inline in the page, so it stays plain JavaScript.
// The rest of the page uses it through strook.strip: { now, pos, go, step }.
{
  const strook = document.getElementById('strook'), tel = document.getElementById('tel');
  const originals = [...strook.children], names = originals.map(c => c.dataset.name);
  const N = originals.length, HOME = 2 * N, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const copy = () => originals.map(c => {
    const k = c.cloneNode(true);
    k.tabIndex = -1; k.setAttribute('aria-hidden', 'true'); k.removeAttribute('aria-label');
    return k;
  });
  strook.prepend(...copy(), ...copy());
  strook.append(...copy(), ...copy());
  const cards = [...strook.children];
  cards.forEach((c, i) => { c.dataset.i = i; });

  // Cut the notch for the name out of each photo, sized to its text
  const cut = () => cards.forEach(c => {
    const f = c.querySelector('.ft'), n = c.querySelector('.notch');
    const W = f.offsetWidth, H = f.offsetHeight, R = 18, q = 16;
    const w = n.offsetWidth, h = n.offsetHeight - 1, l = (W - w) / 2, e = l + w;
    const a = (r, dx, dy, s = 1) => `a${r} ${r} 0 0 ${s} ${dx} ${dy}`;
    f.style.setProperty('--vorm', `path("M0 ${R}${a(R, R, -R)}H${l - q}${a(q, q, q)}V${h - q}${a(q, q, q, 0)}H${e - q}${a(q, q, -q, 0)}V${q}${a(q, q, -q)}H${W - R}${a(R, R, R)}V${H - R}${a(R, -R, R)}H${R}${a(R, -R, -R)}Z")`);
  });
  cut();
  document.fonts?.ready.then(cut);

  let now = +strook.dataset.start, pos = HOME + now, goal = null; // pos: card in the middle; goal: card an arrow is on its way to
  const jelly = c => { if (!calm.matches) c.animate([{ transform: 'none' }, { transform: 'scale(1.04,.96)', offset: .3 }, { transform: 'scale(.98,1.03)', offset: .55 }, { transform: 'scale(1.01,.99)', offset: .8 }, { transform: 'none' }], { duration: 550, easing: 'ease-out' }); };
  const tilt = (quiet = false) => {
    const mid = strook.scrollLeft + strook.clientWidth / 2;
    const ds = cards.map(c => (c.offsetLeft + c.offsetWidth / 2 - mid) / c.offsetWidth);
    let best = 0;
    cards.forEach((c, i) => {
      const d = ds[i], a = Math.min(Math.abs(d), 2.2);
      c.style.visibility = Math.abs(d) > 3 ? 'hidden' : '';
      c.firstElementChild.style.transform = `perspective(600px) rotateY(${(-Math.max(-1.6, Math.min(1.6, d)) * 34).toFixed(1)}deg) scale(${(1 - a * .1).toFixed(3)})`;
      c.style.zIndex = 10 - Math.round(a * 3);
      if (Math.abs(d) < Math.abs(ds[best])) best = i;
    });
    cards.forEach((c, i) => c.classList.toggle('mid', i === best));
    if (best !== pos) { pos = best; if (!quiet) jelly(cards[pos]); }
    if (pos % N !== now) { now = pos % N; tel.textContent = names[now]; }
  };
  const left = i => cards[i].offsetLeft + cards[i].offsetWidth / 2 - strook.clientWidth / 2;
  // Back to the middle copy: every copy looks the same, so nobody sees the jump
  const recentre = () => {
    const k = Math.floor(pos / N) - 2;
    if (!k) return;
    strook.classList.add('sprong');
    const snap = strook.style.scrollSnapType;
    strook.style.scrollSnapType = 'none';
    strook.scrollLeft -= k * (cards[N].offsetLeft - cards[0].offsetLeft);
    if (goal !== null) goal -= k * N;
    tilt(true); strook.offsetWidth;
    strook.style.scrollSnapType = snap;
    strook.classList.remove('sprong');
  };
  const go = (i, smooth = true) => {
    const move = i - pos;
    recentre();
    goal = pos + move;
    strook.scrollTo({ left: left(goal), behavior: smooth && !calm.matches ? 'smooth' : 'auto' });
    if (!smooth) { tilt(true); goal = null; }
  };
  const step = (n, smooth) => go((goal ?? pos) + n, smooth);

  // At rest, and not under a finger or the mouse: recentre
  let rest, touch = false, drag = null, moved = false;
  const settle = () => { clearTimeout(rest); rest = setTimeout(() => { if (touch || drag) return; tilt(); goal = null; recentre(); }, 140); };
  strook.addEventListener('scroll', () => { requestAnimationFrame(() => tilt()); settle(); }, { passive: true });
  strook.addEventListener('touchstart', () => { touch = true; goal = null; }, { passive: true });
  for (const t of ['touchend', 'touchcancel']) strook.addEventListener(t, e => { touch = e.touches.length > 0; settle(); }, { passive: true });
  strook.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });
  addEventListener('resize', () => go(pos, false));
  // Touch scrolls natively; a mouse can drag the strip too
  strook.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; goal = null; drag = { x: e.clientX, l: strook.scrollLeft }; moved = false; });
  addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) { moved = true; strook.style.scrollSnapType = 'none'; strook.scrollLeft = drag.l - dx; } });
  addEventListener('pointerup', () => { if (!drag) return; drag = null; if (moved) { strook.style.scrollSnapType = ''; tilt(); go(pos); } });
  strook.addEventListener('click', e => { if (moved) { e.stopPropagation(); moved = false; } }, true);

  strook.strip = { get now() { return now; }, get pos() { return pos; }, go, step };
  go(pos, false);
}
