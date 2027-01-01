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
  let first, pitch, width; // scroll position with card 0 in the middle, from one card to the next, and the width of a card
  const measure = () => {
    // Not offsetWidth: that rounds, and the card is a fraction of the screen, so the error would add up over all copies
    const a = cards[0].getBoundingClientRect(), z = cards[cards.length - 1].getBoundingClientRect();
    width = a.width; pitch = (z.left - a.left) / (cards.length - 1);
    first = a.left - strook.getBoundingClientRect().left + strook.scrollLeft + width / 2 - strook.clientWidth / 2;
  };
  const left = i => first + i * pitch;
  // Every card gets its distance from the middle, in card widths; home.css turns that into tilt, size, shadow and light
  const tilt = () => {
    const at = (strook.scrollLeft - first) / pitch;
    cards.forEach((c, i) => {
      const d = (i - at) * pitch / width, a = Math.abs(d);
      c.style.visibility = a > 3 ? 'hidden' : '';
      if (a > 3) return;
      c.style.setProperty('--d', Math.max(-1.6, Math.min(1.6, d)).toFixed(4));
      c.style.setProperty('--a', Math.min(a, 2.2).toFixed(4));
      c.style.zIndex = 10 - Math.round(a * 3);
    });
    pos = Math.max(0, Math.min(cards.length - 1, Math.round(at)));
    if (pos % N !== now) { now = pos % N; if (!turns) tel.textContent = names[now]; }
  };

  let turns = calm.matches ? 0 : N + 1; // above 0: the strip moves on by itself, see the end

  // Glide to a card on a soft spring. A new goal on the way keeps the speed, so quick taps flow into one movement
  let ride = 0, x = 0, speed = 0, last = 0; // x in px, speed in px per second
  const stop = () => { if (!ride) return; cancelAnimationFrame(ride); ride = speed = 0; goal = null; strook.style.scrollSnapType = ''; };
  const frame = t => {
    const to = left(goal);
    // Small fixed steps: the spring feels the same on every screen, also after a hiccup
    for (let ms = Math.min(t - last, 64); ms > 0; ms -= 4) {
      const s = Math.min(ms, 4) / 1000;
      speed += ((to - x) * 110 - speed * 18) * s; x += speed * s;
    }
    last = t;
    const done = Math.abs(to - x) < .3 && Math.abs(speed) < 8;
    strook.scrollLeft = done ? to : x;
    tilt();
    if (done) { stop(); recentre(); } else ride = requestAnimationFrame(frame);
  };
  const glide = () => {
    if (ride) return;
    x = strook.scrollLeft; last = performance.now();
    strook.style.scrollSnapType = 'none';
    ride = requestAnimationFrame(frame);
  };

  // Back to the middle copy: every copy looks the same, so nobody sees the jump
  const recentre = () => {
    const k = Math.floor(pos / N) - 2;
    if (!k) return;
    const snap = strook.style.scrollSnapType, jump = k * N * pitch;
    strook.style.scrollSnapType = 'none';
    strook.scrollLeft -= jump; x -= jump;
    if (goal !== null) goal -= k * N;
    tilt();
    strook.style.scrollSnapType = snap;
  };
  const go = (i, smooth = true) => {
    const move = i - pos;
    recentre();
    const to = pos + move;
    if (smooth && !calm.matches) { goal = to; glide(); return; }
    stop();
    strook.scrollLeft = left(to);
    tilt();
  };
  const step = (n, smooth) => go((goal ?? pos) + n, smooth);
  // The cards grow with the screen. A browser may scroll before it reports the new size: then fit first, or the strip ends up at another card
  const fit = () => { const i = goal ?? pos; cut(); measure(); stop(); tilt(); go(i, false); };
  const look = () => { if (Math.abs(cards[0].getBoundingClientRect().width - width) > .1) fit(); else tilt(); };

  // At rest, and not under a finger or the mouse: recentre
  let rest, touch = false, drag = null, moved = false;
  const settle = () => { clearTimeout(rest); rest = setTimeout(() => { if (touch || drag || ride) return; look(); recentre(); }, 140); };
  strook.addEventListener('scroll', () => { if (!ride) requestAnimationFrame(look); settle(); }, { passive: true });
  strook.addEventListener('touchstart', () => { touch = true; stop(); }, { passive: true });
  for (const t of ['touchend', 'touchcancel']) strook.addEventListener(t, e => { touch = e.touches.length > 0; settle(); }, { passive: true });
  strook.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) stop(); }, { passive: true });
  strook.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });
  addEventListener('resize', fit);
  // Touch scrolls natively; a mouse can drag the strip too, and a flick carries on to the next cards
  strook.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    stop(); drag = { x: e.clientX, l: strook.scrollLeft, px: e.clientX, t: e.timeStamp, v: 0 }; moved = false;
  });
  addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, ms = e.timeStamp - drag.t;
    if (ms > 0) { drag.v = drag.v * .6 - (e.clientX - drag.px) / ms * 1000 * .4; drag.px = e.clientX; drag.t = e.timeStamp; }
    if (Math.abs(dx) > 6) moved = true;
    if (moved) { strook.style.scrollSnapType = 'none'; strook.scrollLeft = drag.l - dx; }
  });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => {
    if (!drag) return;
    const v = e.timeStamp - drag.t > 80 ? 0 : Math.max(-2400, Math.min(2400, drag.v)); // held still before letting go: no flick
    drag = null;
    tilt();
    if (moved) { strook.style.scrollSnapType = ''; speed = calm.matches ? 0 : v; }
    // Also after a plain press: it may have caught the strip halfway. A click on a card follows and sets its own goal
    go(Math.round((strook.scrollLeft + (moved ? v * .15 : 0) - first) / pitch));
  });
  strook.addEventListener('click', e => { if (moved) { e.stopPropagation(); moved = false; } }, true);

  // For the page: the shortest way to a card, whichever copy it is in (a press may just have recentred the strip)
  const near = (i, smooth) => go(pos + ((i - pos + N / 2) % N + N) % N - N / 2, smooth);
  strook.strip = { get now() { return now; }, get pos() { return pos; }, go: near, step };
  measure();
  go(pos, false);

  // Shows that there is more to the side: a card moves on by itself every few seconds, one round long.
  // The first time someone works the strip it is theirs, and this stops for good. Touching it to scroll the page only holds it
  const hero = strook.parentElement;
  let seen = false, over = false, from = 0;
  const mine = () => { turns = 0; };
  new IntersectionObserver(([e]) => { seen = e.intersectionRatio > .6; }, { threshold: [.6, .7] }).observe(strook);
  strook.addEventListener('touchstart', () => { from = strook.scrollLeft; }, { passive: true });
  strook.addEventListener('scroll', () => { if (moved || touch && Math.abs(strook.scrollLeft - from) > 6) mine(); }, { passive: true });
  strook.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) mine(); }, { passive: true });
  for (const t of ['click', 'keydown']) hero.addEventListener(t, mine, true);
  hero.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) mine(); });
  hero.addEventListener('pointerover', e => { over = e.pointerType === 'mouse' && !!e.target.closest('.strook,.pijlen'); });
  hero.addEventListener('pointerleave', () => { over = false; });
  const wait = () => setTimeout(() => {
    if (!turns || calm.matches) return;
    // Not while it is out of sight, under the menu, or under a finger or the mouse
    if (seen && !over && !touch && !drag && !ride && !document.hidden && !strook.closest('[inert]')) { if (--turns) step(1); }
    wait();
  }, 3500);
  wait();
}
