// 2. Ogen dicht. Feeling: rest. Six stories; the photo opens like an eye while you tap through them.
{
  let i = 0, cats = true;
  const N = 6, HOOFD = ['Ogen dicht', 'Rust', 'Katten', 'Sfeer', 'Kiezen', 'Tot snel'];
  // How far the eye is open per story (in % of the screen), and which photo is behind it
  const OPEN = [['volume', 28, 15], ['volume', 0, 30], ['volume', 0, 30], ['custom', 15, 59], ['', 100, 60], ['schuin', 21, 45]];

  const lashes = () => { let d = ''; for (let k = 0; k < 25; k++) { const a = Math.PI * (.06 + .88 * k / 24), x = 150 - 130 * Math.cos(a), y = 20 + 46 * Math.sin(a), L = 26 + 9 * Math.abs(Math.sin(k * 1.9)), o = (x - 150) / 130; d += `M${x.toFixed(1)},${y.toFixed(1)}q${(o * 6).toFixed(1)},${(L * .7).toFixed(1)} ${(o * 20).toFixed(1)},${L.toFixed(1)}`; } return d; };
  const kat = (cls, x, s) => `<g class="${cls}" transform="translate(${x} 0) scale(${s} 1)"><path class="vel" d="M44 70C28 88 20 116 26 150H94C100 116 92 88 76 70Z"/><path class="vel" d="M35 50C32 37 31 24 34 12L50 25C56 23 64 23 70 25L86 12C89 24 88 37 85 50C86 67 74 77 60 77S34 67 35 50Z"/>
    <path d="M92 148C116 150 122 130 110 116M52 150C50 134 52 122 55 112M68 150C70 134 68 122 65 112"/><path class="oogje" d="M42 49q6 6 12 0M66 49q6 6 12 0M43 52l-3 4M48 54v5M53 52l3 4M67 52l-3 4M72 54v5M77 52l3 4"/><path d="M57 59l3 3l3-3M60 62v3q-4 4-8 1M60 65q4 4 8 1"/></g>`;

  const pick = () => { const s = by(S.pick); return `<div class="acht" role="group" aria-label="Alle sets, van natuurlijk naar vol">${SETS.map(x => `<button data-act="set" data-id="${x.id}" aria-label="${x.name}" aria-pressed="${x.id === s.id}">${foto(x.id, '', x.y)}</button>`).join('')}</div>
      <div class="naam" aria-live="polite"><h2>${s.name}</h2><b>€${s.set[1]}</b></div><p>${dur(s.set[0])}. Bijvullen €${s.w2[1]} of €${s.w3[1]}.</p>`; };
  const V = [
    () => `<div class="boven"><p class="scr">doe je ogen<br>maar dicht</p></div><div class="onder"><h1>Wimperextensions bij mij thuis in Tilburg</h1><p class="tik">Tik om verder te gaan</p></div>`,
    () => `<div class="boven"><h2>Ruim twee uur waarin niemand iets van je wil.</h2></div><svg class="dicht" viewBox="0 0 300 112" aria-hidden="true"><path d="M20 20A130 46 0 0 0 280 20"/><path d="${lashes()}"/></svg><div class="onder"><p>Jij ligt, ik werk. Het doet geen pijn.</p></div>`,
    () => `<div class="boven"><h2>${cats ? 'Er lopen hier twee katten rond.' : 'Ze zitten nu in een andere kamer.'}</h2></div>
      <svg class="katten ${cats ? '' : 'weg'}" viewBox="0 0 300 170" aria-hidden="true">${kat('k-a', 34, 1)}${kat('k-b', 268, -1)}<path d="M0 151H300"/></svg>
      <div class="onder"><button class="knop" data-act="kat">${cats ? 'Liever zonder? Tik ze weg' : 'Toch gezellig? Roep ze terug'}</button></div>`,
    () => `<div class="boven"><h2 class="quote">“Fijne sfeer en er wordt echt de tijd genomen.”</h2><p>Ashley, op Setmore</p></div><div class="onder"><p>Ik ben Emily. Ik ontvang alleen jou, en ik haast me niet.</p></div>`,
    () => `<div class="boven"><p class="scr">open ze maar</p></div><div class="onder kiezen" id="k2pick">${pick()}</div>`,
    () => `<div class="boven"><p class="scr">tot snel</p></div><div class="onder"><ul><li><b>€20 nu</b>De rest na afloop.</li><li><b>Binnen 24 uur</b>stuur ik je het adres. 10 minuten lopen vanaf Tilburg Centraal.</li><li><b>Alleen jij</b>en geen oogmake-up.</li></ul><p class="soc">${social()}</p><p class="gap">KvK-nummer en privacyverklaring</p></div>`,
  ];
  const draw = () => {
    const [f, open, y] = OPEN[i], img = f || S.pick, r = $('k2');
    r.dataset.i = i; r.style.setProperty('--open', open + '%');
    const el = r.querySelector('.spleet img'), src = `foto/${img}.jpg`;
    if (!el.src.endsWith(src)) el.src = src;
    el.style.objectPosition = `50% ${y}%`;
    $('k2in').innerHTML = V[i]();
    r.querySelectorAll('.tel i').forEach((b, k) => b.classList.toggle('ja', k <= i));
    $('k2terug').hidden = i === 0; $('k2verder').hidden = i === N - 1;
    $('k2stand').textContent = `${i + 1} van ${N}: ${HOOFD[i]}`;
  };
  const go = n => { i = Math.max(0, Math.min(N - 1, n)); draw(); };

  C.dicht = {
    name: 'Ogen dicht', feel: 'Rust',
    idea: 'Het gevoel van even liggen en niets moeten: je tikt door zes stille schermen, en terwijl je tikt gaat het oog langzaam open.',
    from: [['Lass Tattoo', 'zwart, weinig woorden per scherm, handschrift en lijntekeningen'], ['21st.dev', 'Stories Carousel, maar dan over het hele scherm en zonder timer'], ['Instagram', 'je tikt zoals je dat in stories al doet']],
    how: 'Niet scrollen. Rechts tikken is verder, links is terug. Via het menu spring je naar een hoofdstuk.',
    gone: 'Openingstijden, extra\'s en de vragen over schade, krullen en bijvullen. Die gaan naar Prijzen en Info.',
    good: 'Het meeste gevoel. Vertelt ook waarom het bij Emily thuis fijn is, inclusief de katten.',
    mind: 'Wie snel een prijs zoekt, moet vier keer tikken of het menu openen. Voor Google moet alle tekst wel in de pagina staan.',
    need: ['Een scherpe, grote foto van gesloten ogen met een set. Deze komt uit je Volume-foto.'],
    home: () => { i = 0; cats = true; return `<section class="k2" id="k2"><div class="spleet">${foto('volume', '')}</div>${head('wit', false)}
        <div class="tel" aria-hidden="true">${'<i></i>'.repeat(N)}</div><p class="sr" id="k2stand" aria-live="polite"></p>
        <button class="zij links" id="k2terug" data-act="terug" aria-label="Vorige"></button><button class="zij rechts" id="k2verder" data-act="verder" aria-label="Volgende"></button>
        <div class="in" id="k2in"></div></section>`; },
    menu: () => `<div class="m2">${closeBtn}<div class="helft a"><nav aria-label="Hoofdstukken">${HOOFD.map((h, k) => `<button data-act="naar" data-n="${k}" ${k === i ? 'aria-current="true"' : ''}>${h}</button>`).join('')}</nav></div>
        <div class="helft b">${PAGES.map(([p, t]) => `<button data-later="${p}"><b>${p}</b><span>${t}</span></button>`).join('')}<p>${social()}</p><p>06 33016763</p></div></div>`,
    mount() {
      draw();
      let x0 = null; const r = $('k2');
      r.addEventListener('pointerdown', e => { x0 = e.clientX; });
      r.addEventListener('pointerup', e => { const d = x0 === null ? 0 : e.clientX - x0; x0 = null; if (Math.abs(d) > 60) { r.dataset.veeg = 1; setTimeout(() => delete r.dataset.veeg, 50); go(i + (d < 0 ? 1 : -1)); } });
    },
    key(k) { if (k === 'ArrowRight') go(i + 1); if (k === 'ArrowLeft') go(i - 1); },
    on: {
      verder() { if (!$('k2').dataset.veeg) go(i + 1); }, terug() { if (!$('k2').dataset.veeg) go(i - 1); },
      naar(el) { closeMenu(); go(+el.dataset.n); },
      kat() { cats = !cats; $('k2').querySelector('.katten').classList.toggle('weg', !cats); $('k2in').querySelector('h2').textContent = cats ? 'Er lopen hier twee katten rond.' : 'Ze zitten nu in een andere kamer.'; $('k2in').querySelector('.knop').textContent = cats ? 'Liever zonder? Tik ze weg' : 'Toch gezellig? Roep ze terug'; },
      set(el) { choose(el.dataset.id); $('k2').querySelector('.spleet img').src = `foto/${S.pick}.jpg`; $('k2pick').innerHTML = pick(); $('k2pick').querySelector(`[data-id="${S.pick}"]`).focus({ preventScroll: true }); },
    },
  };
}
