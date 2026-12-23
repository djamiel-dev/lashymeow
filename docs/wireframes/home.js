// Round 5: one home with a familiar build. Facts come from inhoud.js.
{
  const $ = id => document.getElementById(id);
  const by = id => STYLES.find(s => s.id === id);
  const SETS = ORDER.map(by);
  const txt = s => s.replace(/\[\[(.+?)\]\]/g, '<mark>$1</mark>').replace(/\{\{(.+?)\}\}/g, '<span class="gap">$1</span>');
  const foto = (s, alt = '') => `<img src="foto/${s.id}.jpg" alt="${alt}" style="object-position:50% ${s.y}%" draggable="false">`;
  const PAGES = [['Prijzen', 'vanaf €45'], ['Bijvullen', 'vanaf €20'], ['Info', 'regels en aftercare']];
  const social = () => `<a href="${WA}" target="_blank" rel="noopener">WhatsApp</a><a href="${IG}" target="_blank" rel="noopener">Instagram</a><a href="${TT}" target="_blank" rel="noopener">TikTok</a>`;

  let now = SETS.findIndex(s => s.id === 'wet'), picked = null, cats = true;
  const strook = $('strook');

  // Hero: an endless strip of cards. Native horizontal scroll with snapping; the cards tilt by their distance from the middle.
  // The eight sets are there five times. Once the strip rests outside the middle copy, it jumps unseen to the same card in the middle one.
  const N = SETS.length, HOME = 2 * N, calm = matchMedia('(prefers-reduced-motion: reduce)');
  strook.innerHTML = Array.from({ length: 5 * N }, (_, i) => {
    const s = SETS[i % N], copy = i < HOME || i >= HOME + N;
    return `<button class="kaart" data-act="kaart" data-i="${i}" ${copy ? 'tabindex="-1" aria-hidden="true"' : `aria-label="${s.name}, nieuwe set €${s.set[1]}, prijs en uitleg"`}><span class="k"><span class="gl">${foto(s)}</span><span class="ft">${foto(s)}</span><span class="notch" aria-hidden="true">${s.name}</span></span></button>`;
  }).join('');
  const cards = [...strook.children];
  // Cut the notch for the name out of each photo, sized to its text
  const cut = () => cards.forEach(c => {
    const f = c.querySelector('.ft'), n = c.querySelector('.notch');
    const W = f.offsetWidth, H = f.offsetHeight, R = 18, q = 16;
    const w = n.offsetWidth, h = n.offsetHeight - 1, l = (W - w) / 2, e = l + w;
    const a = (r, dx, dy, s = 1) => `a${r} ${r} 0 0 ${s} ${dx} ${dy}`;
    f.style.setProperty('--vorm', `path("M0 ${R}${a(R, R, -R)}H${l - q}${a(q, q, q)}V${h - q}${a(q, q, q, 0)}H${e - q}${a(q, q, -q, 0)}V${q}${a(q, q, -q)}H${W - R}${a(R, R, R)}V${H - R}${a(R, -R, R)}H${R}${a(R, -R, -R)}Z")`);
  });
  cut(); document.fonts?.ready.then(cut);

  let pos = HOME + now, goal = null; // pos: card in the middle; goal: card an arrow is on its way to
  const jelly = c => { if (!calm.matches) c.animate([{ transform: 'none' }, { transform: 'scale(1.04,.96)', offset: .3 }, { transform: 'scale(.98,1.03)', offset: .55 }, { transform: 'scale(1.01,.99)', offset: .8 }, { transform: 'none' }], { duration: 550, easing: 'ease-out' }); };
  const label = () => { $('tel').textContent = SETS[now].name; };
  const tilt = (quiet = false) => {
    const mid = strook.scrollLeft + strook.clientWidth / 2;
    const ds = cards.map(c => (c.offsetLeft + c.offsetWidth / 2 - mid) / c.offsetWidth);
    let best = 0;
    cards.forEach((c, i) => {
      const d = ds[i], a = Math.min(Math.abs(d), 2.2);
      c.style.visibility = Math.abs(d) > 3 ? 'hidden' : '';
      c.firstChild.style.transform = `perspective(600px) rotateY(${(-Math.max(-1.6, Math.min(1.6, d)) * 34).toFixed(1)}deg) scale(${(1 - a * .1).toFixed(3)})`;
      c.style.zIndex = 10 - Math.round(a * 3);
      if (Math.abs(d) < Math.abs(ds[best])) best = i;
    });
    cards.forEach((c, i) => c.classList.toggle('mid', i === best));
    if (best !== pos) { pos = best; if (!quiet) jelly(cards[pos]); }
    if (pos % N !== now) { now = pos % N; label(); }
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

  // Booking bar: general, or for the set whose details you opened
  const bar = () => {
    const s = picked && by(picked);
    $('boek').href = s ? slot(s.ids.set) : BOOK;
    $('boek-in').innerHTML = s ? `<span>Vrije tijden</span><span>${s.name}, €${s.set[1]}</span>` : `<span>Bekijk vrije tijden</span>`;
  };

  // Details of one set, in a sheet from the bottom
  const rows = s => [['Nieuwe set', s.set], s.w1 && ['Bijvullen, binnen 1 week', s.w1], ['Bijvullen, week 2', s.w2], ['Bijvullen, week 3', s.w3]].filter(Boolean)
    .map(([t, [d, p]]) => `<div><dt>${t}</dt><dd>${dur(d)}</dd><dd>€${p}</dd></div>`).join('');
  const sheet = () => {
    const s = SETS[now]; picked = s.id; bar();
    $('sheet').innerHTML = `<div class="sh-foto">${foto(s, `Voorbeeld van ${s.name}`)}<button class="dicht" data-act="dicht" aria-label="Sluiten"><i></i><i></i></button></div>
      <div class="sh-in"><p class="nr">${now + 1} van ${SETS.length}, van natuurlijk naar vol</p><h2 id="sh-h">${s.name}</h2><p>${txt(s.d)}</p>
      <dl>${rows(s)}</dl><p class="klein">Bijvullen kan tot 3 weken na je vorige afspraak. Je betaalt €20 aan bij het boeken.</p>
      <a class="roze" href="${slot(s.ids.set)}" target="_blank" rel="noopener">Bekijk vrije tijden voor ${s.name}</a>
      <div class="sh-nav"><button data-act="shvorige">‹ Vorige set</button><button data-later="Prijzen">Alle prijzen</button><button data-act="shvolgende">Volgende ›</button></div></div>`;
  };
  const openSheet = () => { sheet(); if (!$('sheet').open) $('sheet').showModal(); $('sheet').scrollTop = 0; };
  $('sheet').addEventListener('click', e => { if (e.target === $('sheet')) $('sheet').close(); });
  $('sheet').addEventListener('close', () => go(pos, false));

  // Cats, not a full screen any more: a card in the introduction
  const kat = (cls, x, s) => `<g class="${cls}" transform="translate(${x} 0) scale(${s} 1)"><path class="vel" d="M44 70C28 88 20 116 26 150H94C100 116 92 88 76 70Z"/><path class="vel" d="M35 50C32 37 31 24 34 12L50 25C56 23 64 23 70 25L86 12C89 24 88 37 85 50C86 67 74 77 60 77S34 67 35 50Z"/>
    <path d="M92 148C116 150 122 130 110 116M52 150C50 134 52 122 55 112M68 150C70 134 68 122 65 112"/><path class="oogje" d="M42 49q6 6 12 0M66 49q6 6 12 0M43 52l-3 4M48 54v5M53 52l3 4M67 52l-3 4M72 54v5M77 52l3 4"/><path d="M57 59l3 3l3-3M60 62v3q-4 4-8 1M60 65q4 4 8 1"/></g>`;
  const katTekst = () => cats
    ? ['Er lopen hier ook 2 katten rond.', 'Liever zonder? Tik ze weg']
    : ['Ze gaan naar een andere kamer.', 'Toch gezellig? Roep ze terug'];
  const drawKat = () => {
    const [h, b] = katTekst();
    $('kat').innerHTML = `<h3 aria-live="polite">${h}</h3><p class="allergie">Allergisch? <mark>App me even voor je boekt.</mark></p><svg class="katten ${cats ? '' : 'weg'}" viewBox="0 0 300 160" aria-hidden="true">${kat('k-a', 34, 1)}${kat('k-b', 268, -1)}<path d="M0 151H300"/></svg>
      <button class="knop" data-act="kat">${b}</button>`;
  };
  const katToggle = () => { cats = !cats; const [h, b] = katTekst(); $('kat').querySelector('.katten').classList.toggle('weg', !cats); $('kat').querySelector('h3').textContent = h; $('kat').querySelector('.knop').textContent = b; };

  // Menu: big words, only the pages, one line of contact
  const openMenu = () => {
    const m = $('menu');
    m.innerHTML = `<button class="dicht licht" data-act="sluit" aria-label="Menu sluiten"><i></i><i></i></button>
      <nav aria-label="Pagina's"><a href="#top" data-act="sluit" aria-current="page"><b>Home</b></a>${PAGES.map(([p, t]) => `<button data-later="${p}"><b>${p}</b><span class="scr">${t}</span></button>`).join('')}</nav>
      <p class="rij">${social()}<span>06 33016763</span></p>`;
    m.hidden = false; $('site').inert = true; document.querySelector('.burger').setAttribute('aria-expanded', 'true');
    m.querySelector('.dicht').focus();
  };
  const closeMenu = () => {
    if ($('menu').hidden) return;
    $('menu').hidden = true; $('site').inert = false;
    const b = document.querySelector('.burger'); b.setAttribute('aria-expanded', 'false'); b.focus({ preventScroll: true });
  };

  let tt;
  const toast = t => { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600); };

  const ACT = {
    menu: openMenu, sluit: closeMenu,
    en: () => toast('Engels volgt bij het bouwen. De knop zit al op zijn plek.'),
    vorige: () => step(-1), volgende: () => step(1),
    kaart: b => { const i = +b.dataset.i; if (i === pos) openSheet(); else go(i); },
    meer: openSheet, dicht: () => $('sheet').close(),
    shvorige: () => { step(-1, false); sheet(); }, shvolgende: () => { step(1, false); sheet(); },
    kat: katToggle,
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act],[data-later]'); if (!b) return;
    if (b.dataset.later) { e.preventDefault(); closeMenu(); if ($('sheet').open) $('sheet').close(); toast(`${b.dataset.later} volgt na je akkoord op de home.`); }
    else ACT[b.dataset.act]?.(b);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  // Fill the rest of the page

  // Consult block: her sets as loose photos on a table, under the pink card with the question.
  // [id, left %, top %, width %, turn]; later ones lie on top
  const TAFEL = [['volume', 40, -5, 19, 4], ['custom', 8, -2, 27, -8], ['light', 63, -5, 30, 7], ['mega', 2, 39, 20, 6], ['anime', 78, 40, 19, -7], ['one', 13, 64, 28, -5], ['butterfly', 63, 67, 23, 8], ['wet', 43, 78, 17, -3]];
  $('tafel').insertAdjacentHTML('afterbegin', TAFEL.map(([id, x, y, w, r]) => `<img src="foto/${id}.jpg" alt="" style="left:${x}%;top:${y}%;width:${w}%;rotate:${r}deg;object-position:50% ${STYLES.find(s => s.id === id).y}%">`).join(''));
  $('consult').href = slot(CONSULT);
  $('r1').innerHTML = REVIEWS.ashley; $('r2').innerHTML = REVIEWS.lisa;
  $('uren').innerHTML = HOURS.map(([d, t]) => `<li${t === 'gesloten' ? ' class="nee"' : ''}><span>${d}</span><span>${t.replace('–', ' tot ')}</span></li>`).join('');
  $('wa').href = WA; $('soc').innerHTML = social();
  drawKat(); bar();
  requestAnimationFrame(() => { go(pos, false); });
}
