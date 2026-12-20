// 1. Al klaar. Feeling: ease. You wake up and it is already done.
{
  const MELDING = [
    ['Mascara', 'Je hebt me al een tijd niet gebruikt. Is er iets?'],
    ['Wimperkruller', 'Ik lig nog in de la, mocht je me zoeken.'],
    ['Wekker', 'Blijf anders nog even liggen.'],
    ['lashymeow', 'Goedemorgen. Ook zo wakker worden?'],
  ];
  const DAG = [
    [7, 'schuin', 'Je wordt wakker. Ze zitten er al.'],
    [8, 'one', 'Even wassen, even borstelen. Dat is alles.'],
    [12, 'wet', 'Niets om bij te werken.'],
    [18, 'custom', 'Van je werk zo door naar het eten.'],
    [22, 'volume', 'Niets om eraf te halen. Slaap je wel op je rug?'],
  ];
  const INFO = [
    ['Ashley, op Setmore', '“Fijne sfeer en er wordt echt de tijd genomen.”'],
    ['Emily', 'Hoi, ik zet wimpers bij mij thuis. Na je boeking stuur ik je binnen 24 uur het adres.'],
    ['Kaarten', 'Tilburg, 10 minuten lopen vanaf Centraal Station.'],
    ['Herinnering', 'Kom alleen en zonder oogmake-up.'],
  ];
  let gone = 0, hour = 8;

  const now = () => new Date();
  const clock = d => d.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
  const klaar = h => h >= 5 && h < 12 ? 'al klaar' : h >= 12 && h < 18 ? 'nog steeds klaar' : 'morgen ook klaar';
  const stack = () => MELDING.slice(gone, gone + 3).map(([a, b], i) => i
    ? `<div class="nt under${i}" aria-hidden="true"></div>`
    : `<button class="nt" ${gone < MELDING.length - 1 ? 'data-act="weg"' : 'data-act="kies"'}><b>${a}</b><small>nu</small><span>${b}</span></button>`).reverse().join('');

  // The day as an eyelid: every half hour is a lash. The handle follows the lash line.
  const E = { cx: 170, cy: 176, rx: 132, ry: 112, low: 62 };
  const at = v => { const x = E.cx - E.rx + 2 * E.rx * v; return [x, E.cy - E.ry * Math.sqrt(Math.max(0, 1 - ((x - E.cx) / E.rx) ** 2))]; };
  const lash = (i, n) => {
    const a = Math.PI * (0.04 + 0.92 * i / (n - 1)), x = E.cx - E.rx * Math.cos(a), y = E.cy - E.ry * Math.sin(a);
    const nx = -Math.cos(a) / E.rx, ny = -Math.sin(a) / E.ry, l = Math.hypot(nx, ny), L = 25 + 10 * Math.abs(Math.sin(i * 2.4));
    const ux = nx / l, uy = ny / l;
    return `<path data-x="${x.toFixed(1)}" d="M${x.toFixed(1)},${y.toFixed(1)} Q${(x + ux * L * .75).toFixed(1)},${(y + uy * L * .35).toFixed(1)} ${(x + ux * L).toFixed(1)},${(y + uy * L - 7).toFixed(1)}"/>`;
  };
  const eye = `M${E.cx - E.rx},${E.cy} A${E.rx},${E.ry} 0 0 1 ${E.cx + E.rx},${E.cy} A${E.rx},${E.low} 0 0 1 ${E.cx - E.rx},${E.cy}Z`;
  const day = () => `<section class="k1-dag" id="dag"><h2>Jouw dag</h2>
    <div class="lid"><svg viewBox="0 0 340 252" aria-hidden="true"><defs><clipPath id="oog"><path d="${eye}"/></clipPath></defs>
      <g clip-path="url(#oog)">${DAG.map(([, f]) => `<image data-f="${f}" href="foto/${f}.jpg" x="20" y="${f === 'volume' ? 42 : 6}" width="300" height="300" preserveAspectRatio="xMidYMid slice"/>`).join('')}</g>
      <g class="lashes">${Array.from({ length: 34 }, (_, i) => lash(i, 34)).join('')}</g><circle id="zon" r="15"/></svg>
      <input type="range" id="uur" min="7" max="23.5" step="0.25" value="${hour}" aria-label="Tijd op de dag"></div>
    <p class="uur" id="uurtxt"></p><p class="wat" id="wat" aria-live="polite"></p></section>`;
  const drawDay = () => {
    const v = (hour - 7) / 16.5, [x, y] = at(v), m = DAG.filter(d => d[0] <= hour).pop();
    $('zon').setAttribute('cx', x); $('zon').setAttribute('cy', y);
    $('dag').querySelectorAll('.lashes path').forEach(p => p.classList.toggle('ja', +p.dataset.x <= x));
    $('dag').querySelectorAll('image').forEach(i => i.classList.toggle('ja', i.dataset.f === m[1]));
    $('dag').classList.toggle('nacht', hour >= 20);
    const t = `${String(Math.floor(hour)).padStart(2, '0')}:${String((hour % 1) * 60).padStart(2, '0')}`;
    $('uurtxt').textContent = t; $('wat').textContent = m[2]; $('uur').setAttribute('aria-valuetext', t);
  };

  const pick = () => { const s = by(S.pick); return `<div class="groot">${setFoto(s)}</div>
    <div class="acht" role="group" aria-label="Alle sets, van natuurlijk naar vol">${SETS.map(x => `<button data-act="set" data-id="${x.id}" aria-label="${x.name}" aria-pressed="${x.id === s.id}">${foto(x.id, '', x.y)}</button>`).join('')}</div>
    <div class="regel" aria-live="polite"><h3>${s.name}</h3><b>€${s.set[1]}</b><p>${txt(s.d)}</p><p>${dur(s.set[0])}. Nu €20, na afloop €${rest(s)}. Bijvullen €${s.w2[1]} of €${s.w3[1]}.</p></div>`; };

  C.klaar = {
    name: 'Al klaar', feel: 'Gemak',
    idea: 'Het gevoel van wakker worden en al klaar zijn: de home is je telefoon op dat moment, met een vergrendelscherm, meldingen en een dag die je zelf verschuift.',
    from: [['Zachwyt', 'praat tegen je alsof ze je kent, en geeft elke sectie een eigen vorm'], ['Hard Sun', 'grote foto, kleine foto\'s eronder en alle gegevens in één scherm'], ['Telefoon', 'vergrendelscherm, meldingen en het snelmenu dat je omlaag trekt']],
    how: 'Kort scrollen. Meldingen tik je weg, de dag schuif je met je duim.',
    gone: 'De vier stappen, de twijfelvragen en de openingstijden. Die gaan naar Info.',
    good: 'Voelt meteen herkenbaar, en iedereen snapt hoe het werkt.',
    mind: 'Het gaat over gemak, minder over mooi zijn. De klok toont de echte tijd, dus de regel verandert mee.',
    need: ['Klopt het dat ze onder de douche en bij het wassen gewoon kunnen? De dag leunt op je aftercare.'],
    home: () => { gone = 0; hour = 8; const d = now(); return `<section class="k1-slot">${foto('schuin', 'Close-up van een oog met wimperextensions')}${head('wit')}
        <div class="klok"><p>${d.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })}</p><time>${clock(d)}</time><p class="scr">${klaar(d.getHours())}</p></div>
        <div class="onder"><div class="nts" id="nts">${stack()}</div><h1>Wimperextensions in Tilburg</h1></div></section>
      ${day()}
      <section class="k1-kies" id="kies"><h2>Hoe word jij wakker?</h2><div id="k1pick">${pick()}</div></section>
      <section class="k1-info"><h2>Nog vier meldingen</h2>${INFO.map(([a, b]) => `<div class="nt"><b>${a}</b><span>${b}</span></div>`).join('')}</section>${foot()}`; },
    menu: () => `<div class="m1">${closeBtn}<div class="tegels">${PAGES.map(([p, t], i) => `<button data-later="${p}" class="t${i}"><b>${p}</b><span>${t}</span></button>`).join('')}
        <button data-close class="t3"><b>Home</b><span>hier ben je</span></button></div><div class="rij">${social()}</div><p>06 33016763</p></div>`,
    mount() {
      $('uur').oninput = e => { hour = +e.target.value; drawDay(); };
      drawDay();
    },
    on: {
      weg() { gone++; const n = $('nts'); n.innerHTML = stack(); n.lastElementChild.classList.add('in'); n.lastElementChild.focus({ preventScroll: true }); },
      kies() { $('kies').scrollIntoView({ block: 'start' }); },
      set(el) { choose(el.dataset.id); $('k1pick').innerHTML = pick(); $('k1pick').querySelector(`[data-id="${S.pick}"]`).focus({ preventScroll: true }); },
    },
  };
}
