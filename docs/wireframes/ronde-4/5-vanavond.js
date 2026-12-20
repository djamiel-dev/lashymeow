// 5. Vanavond. Feeling: looking forward to it. A poster, the three weeks after it, and your ticket.
{
  let w = 0, day = 1;
  const POSTER = [
    ['vanavond', ['Van', 'avond'], 'en morgen ook nog', 'avond', 'nacht', 19.5],
    ['vrijdag', ['Vrij', 'dag'], 'en zaterdag, en zondag', 'anime', 'nacht', 16.5],
    ['vakantie', ['Vakan', 'tie'], 'je mascara blijft thuis', 'butterfly', 'licht', 16.5],
    ['zomaar', ['Zo', 'maar'], 'omdat het kan', 'wet', 'grijs', 23],
  ];
  const TEGEL = ['light', 'one', 'custom', 'butterfly', 'schuin', 'wet', 'avond', 'mega', 'anime', 'volume'];
  const wat = d => { const s = by(S.pick);
    if (d === 1) return ['Vandaag zet ik je set', `${s.name}, ${dur(s.set[0])}.`];
    if (d <= 3) return ['Even wennen', 'Zit er iets niet goed? Stuur me dan uiterlijk op dag 3 een bericht.'];
    if (d <= 7) return ['Niets te doen', 'Wassen, borstelen, uitgaan.'];
    if (d <= 14) return ['Week 2, bijvullen kan', `€${s.w2[1]}, ${dur(s.w2[0])}.`];
    if (d <= 20) return ['Week 3, bijvullen kan nog', `€${s.w3[1]}, ${dur(s.w3[0])}.`];
    return ['Laatste dag om bij te vullen', `€${s.w3[1]}. Hierna wordt het een nieuwe set.`]; };

  const poster = () => { const [, [a, b], scr, f, , z] = POSTER[w]; return `<div class="beeld">${foto(f, 'Close-up van een oog met wimperextensions')}</div><h1 aria-label="${a + b}, wimperextensions in Tilburg"><span>${ij(a)}</span><span>${ij(b)}</span></h1><p class="scr" style="font-size:${z}cqw">${scr}</p>
      <div class="voet"><p>Wimperextensions in Tilburg, vanaf €45</p><div class="keuze" role="group" aria-label="Wanneer">${POSTER.map(([n], k) => `<button data-act="woord" data-n="${k}" aria-pressed="${k === w}">${n}</button>`).join('')}</div></div>`; };
  const drawPoster = () => { const p = $('poster'); p.dataset.t = POSTER[w][4]; $('posterin').innerHTML = poster(); };
  const cal = () => { const [a, b] = wat(day); return `<div class="uit" aria-live="polite"><b>${day}</b><div><h3>${a}</h3><p>${b}</p></div></div>
      <div class="dagen" role="group" aria-label="Dag 1 tot en met 21">${Array.from({ length: 21 }, (_, k) => { const id = TEGEL[(k * 7 + (k / 7 | 0) * 2) % 10]; return `<button data-act="dag" data-n="${k + 1}" aria-label="Dag ${k + 1}" aria-pressed="${k + 1 === day}" ${[1, 8, 15, 21].includes(k + 1) ? 'class="let"' : ''}>${foto(id, '', id === 'schuin' ? 45 : by(id)?.y ?? 50)}<span>${k + 1}</span></button>`; }).join('')}</div>`; };
  const barcode = () => Array.from({ length: 30 }, (_, k) => { const x = 4 + k * 6.6, h = 30 + 12 * Math.abs(Math.sin(k * 2.7)); return `<path d="M${x.toFixed(1)} 52q${(-2 + k * .13).toFixed(1)} ${(-h * .6).toFixed(1)} ${(-6 + k * .4).toFixed(1)} ${(-h).toFixed(1)}" stroke-width="${1.2 + 2 * Math.abs(Math.sin(k * 1.3))}"/>`; }).join('');
  const ticket = () => { const s = by(S.pick); return `<div class="tic"><div class="kop"><span>Toegang voor</span><b>1</b></div><div class="f">${setFoto(s, s.y)}</div>
      <div class="set"><button data-act="vorige" aria-label="Vorige set">‹</button><h3 aria-live="polite">${s.name}</h3><button data-act="volgende" aria-label="Volgende set">›</button></div>
      <dl><div><dt>Waar</dt><dd>Tilburg, 10 min. lopen van Centraal</dd></div><div><dt>Adres</dt><dd>binnen 24 uur van mij</dd></div><div><dt>Duur</dt><dd>${dur(s.set[0])}</dd></div><div><dt>Dresscode</dt><dd>geen oogmake-up</dd></div><div><dt>Deuren</dt><dd>dicht bij 15 min. te laat</dd></div></dl></div>
      ${ext(slot(s.ids.set), `<span class="geld"><span>Nu<b>€20</b></span><span>Na afloop<b>€${rest(s)}</b></span></span><svg viewBox="0 0 204 54" aria-hidden="true">${barcode()}</svg><span class="kies">Kies je tijd</span>`, 'stub')}`; };
  const shift = d => { const k = (SETS.findIndex(s => s.id === S.pick) + d + 8) % 8; choose(SETS[k].id); $('ticket').innerHTML = ticket(); $('kal').innerHTML = cal(); };

  C.vanavond = {
    name: 'Vanavond', feel: 'Voorpret',
    idea: 'Het gevoel van klaarmaken voor iets leuks, maar dan drie weken lang: een poster, een kalender met eenentwintig dagen en een toegangskaartje voor één.',
    from: [['Lass Tattoo', 'reuzenkapitalen met handschrift eroverheen, en een menu dat alleen uit grote woorden bestaat'], ['Walter Schupfer', 'losse foto\'s als raster'], ['21st.dev', 'Admit One Ticket en Ticket Sheet, met een strook die je afscheurt']],
    how: 'Kort scrollen. Op de poster kies je een moment, in de kalender tik je een dag aan, op het kaartje wissel je van set.',
    gone: 'Uitleg per set, reviews op één na, vragen en openingstijden. Die gaan naar Prijzen en Info.',
    good: 'Het sterkste beeld en het dichtst bij moodboard 4. Regels als "kom alleen" en "geen oogmake-up" lezen als een grapje in plaats van een verbod.',
    mind: 'De acht sets staan niet naast elkaar; je bladert erdoor op het kaartje.',
    need: ['Wanneer begint week 2 en week 3 voor jou? Ik reken nu met dag 8 en dag 15.', 'Blijft een set drie weken mooi genoeg om zo te laten zien? Een foto van een paar weken later helpt.'],
    home: () => { w = 0; day = 1; return `<section class="k5-poster" id="poster" data-t="nacht">${head('erover')}<div id="posterin">${poster()}</div></section>
      <section class="k5-kal"><h2>En daarna nog<br>twintig avonden</h2><div id="kal">${cal()}</div></section>
      <section class="k5-tic"><p class="scr">jij staat op de lijst</p><div id="ticket">${ticket()}</div></section>
      <section class="k5-eind"><blockquote>“Fijne sfeer en er wordt echt de tijd genomen.”<cite>Ashley, op Setmore</cite></blockquote></section>${foot('donker')}`; },
    menu: () => `<div class="m5">${closeBtn}${PAGES.map(([p, t]) => `<button data-later="${p}"><b>${ij(p)}</b><span class="scr">${t.split(',').pop().trim()}</span></button>`).join('')}<div class="rij">${social()}<span>06 33016763</span></div></div>`,
    mount() {
      let x0 = null; const p = $('poster');
      p.addEventListener('pointerdown', e => { x0 = e.clientX; });
      p.addEventListener('pointerup', e => { const d = x0 === null ? 0 : e.clientX - x0; x0 = null; if (Math.abs(d) > 50) { w = (w + (d < 0 ? 1 : 3)) % 4; drawPoster(); } });
    },
    on: {
      woord(el) { w = +el.dataset.n; drawPoster(); $('poster').querySelectorAll('.keuze button')[w].focus({ preventScroll: true }); },
      dag(el) { day = +el.dataset.n; $('kal').innerHTML = cal(); $('kal').querySelectorAll('.dagen button')[day - 1].focus({ preventScroll: true }); },
      vorige() { shift(-1); $('ticket').querySelector('[data-act=vorige]').focus({ preventScroll: true }); },
      volgende() { shift(1); $('ticket').querySelector('[data-act=volgende]').focus({ preventScroll: true }); },
    },
  };
}
