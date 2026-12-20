// 4. Verliefd. Feeling: wanting it. Swipe through eight eyes until one gets you.
{
  let n = 0, liked = [];
  const hart = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C5 15.500 1 11.600 1 7A5.800 5.800 0 0 1 12 4.200A5.800 5.800 0 0 1 23 7C23 11.600 19 15.500 12 21Z"/></svg>';
  const STOPS = [
    ['Jij vraagt mij', 'Je kiest online een tijd en betaalt €20 aan. Die gaat van de prijs af.'],
    ['Ik stuur je mijn adres', 'Binnen 24 uur. Tilburg, 10 minuten lopen vanaf Centraal Station.'],
    ['Je komt alleen', 'Zonder oogmake-up. De rest van de tijd doe je je ogen dicht.'],
    ['Zie ik je weer?', 'Na 2 of 3 weken vul ik ze bij, vanaf €25.'],
  ];

  const card = (s, k) => `<article class="kaart d${k}" ${k ? 'aria-hidden="true"' : `id="top" aria-label="${s.name}, €${s.set[1]}"`}><div class="f">${setFoto(s)}${k ? '' : '<b class="ja">ja!</b><b class="nee">nee</b>'}</div><p><span>${s.name}</span><span>€${s.set[1]}</span></p></article>`;
  const deck = () => {
    const left = SETS.slice(n, n + 3);
    const cards = left.length ? left.map(card).reverse().join('') : `<article class="kaart d0 leeg"><h2>${liked.length ? 'Moeilijk kiezen?' : 'Niemand?'}</h2><p>${liked.length ? 'Tik hieronder op een van je hartjes.' : 'Dan maak ik er een die alleen bij jou past. Of we kiezen samen als je er bent.'}</p>
        <button class="knop" data-act="maak">Custom lash set, €${by('custom').set[1]}</button>${ext(slot(CONSULT), 'Samen kiezen', 'knop')}<button class="lnk" data-act="opnieuw">Nog een rondje</button></article>`;
    return `<div class="stapel">${cards}</div><div class="kiesknop"${left.length ? '' : ' hidden'}><button data-act="nee" aria-label="Nee, volgende"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4L20 20M20 4L4 20"/></svg></button><span>Veeg of tik</span><button class="h" data-act="ja" aria-label="Ja, deze">${hart}</button></div>
      <div class="acht" role="group" aria-label="Alle sets, van natuurlijk naar vol">${SETS.map((x, k) => `<button data-act="naar" data-n="${k}" aria-label="${x.name}${liked.includes(x.id) ? ', heeft een hartje' : ''}" ${k === n ? 'aria-current="true"' : ''}>${foto(x.id, '', x.y)}${liked.includes(x.id) ? hart : ''}</button>`).join('')}</div>`;
  };
  const match = () => { const s = by(S.pick); return `<div class="raak" id="raak" role="dialog" aria-label="Dat is 'm"><h2>Dat is ’m</h2><div class="lijst">${setFoto(s)}<p><span>${s.name}</span><span>€${s.set[1]}</span></p></div>
      <p>${dur(s.set[0])}. Nu €20, na afloop €${rest(s)}.</p><button class="lnk" data-act="kijkdoor">Toch nog even verder kijken</button></div>`; };
  const draw = () => { $('k4deck').innerHTML = deck(); drag(); };
  const yes = (s = SETS[n]) => { if (!liked.includes(s.id)) liked.push(s.id); choose(s.id); $('view').scrollTop = 0; $('phone').classList.add('raakt'); $('k4raak').innerHTML = match(); $('raak').querySelector('button').focus({ preventScroll: true }); };
  const fly = dir => {
    const c = $('top'); if (!c) return;
    c.classList.add(dir > 0 ? 'op' : 'af');
    setTimeout(() => { if (dir > 0) yes(); n++; draw(); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 240);
  };
  const drag = () => {
    const c = $('top'); if (!c) return; let x0 = null;
    c.onpointerdown = e => { x0 = e.clientX; c.setPointerCapture(e.pointerId); c.style.transition = 'none'; };
    c.onpointermove = e => { if (x0 === null) return; const d = e.clientX - x0; c.style.transform = `translateX(${d}px) rotate(${d / 18}deg)`; c.style.setProperty('--ja', Math.max(0, d / 90)); c.style.setProperty('--nee', Math.max(0, -d / 90)); };
    c.onpointerup = c.onpointercancel = e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; c.style.transition = ''; if (Math.abs(d) > 80 && e.type === 'pointerup') fly(d); else { c.style.transform = ''; c.style.setProperty('--ja', 0); c.style.setProperty('--nee', 0); } };
  };
  const stopMatch = () => { $('phone').classList.remove('raakt'); $('k4raak').innerHTML = ''; };

  C.verliefd = {
    name: 'Verliefd', feel: 'Verlangen',
    idea: 'Het gevoel dat je er één ziet en hem wilt hebben: je veegt door acht sets tot je een hartje geeft, en dan is het een match.',
    from: [['Zachwyt', 'scheve kaarten met een rand, en een lijn die je langs de stappen leidt'], ['21st.dev', 'Card Stack en Image Swiper'], ['Lass Tattoo', 'foto in een dun kader met de naam eronder']],
    how: 'Vegen of tikken op de stapel. Het eerste hartje is genoeg, je hoeft ze niet allemaal te zien.',
    gone: 'Uitleg per set, kosten in detail, vragen en openingstijden. Die gaan naar Prijzen en Info.',
    good: 'Het leukst om te doen, en kiezen voelt niet als kiezen. Wie niets vindt, komt uit bij Custom of een consult.',
    mind: 'Je ziet de sets één voor één, dus vergelijken is lastiger. De toon van een datingapp moet bij Emily passen. Het matchscherm is het enige moment met veel roze.',
    need: ['Past deze toon bij jou? Het is de meest speelse van de vijf.', 'Een scherpe foto van Anime lashes.'],
    home: () => { n = 0; liked = []; return `${head()}<section class="k4"><h1><span>Verliefd?</span><small>Wimperextensions in Tilburg</small></h1><div id="k4deck">${deck()}</div></section><div id="k4raak"></div>
      <section class="k4-date"><h2>Ons eerste afspraakje</h2><div class="pad"><svg viewBox="0 0 340 640" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M40 12V100C40 165 300 100 300 170V262C300 325 40 262 40 332V422C40 485 300 422 300 492V575C300 615 270 628 250 652"/></svg>
        <ol>${STOPS.map(([a, b]) => `<li><i>${hart}</i><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></div></section>
      <section class="k4-brief"><blockquote>“Fijne sfeer en er wordt echt de tijd genomen.”<cite>Ashley</cite></blockquote><blockquote lang="en">“Listened to what I wanted, and the end result is great!!”<cite>Lisa</cite></blockquote><p>Van Setmore, waar Emily een 5,0 heeft.</p></section>${foot()}`; },
    menu: () => `<div class="m4">${closeBtn}<div class="hand">${[['Prijzen', 'wet'], ['Bijvullen', 'butterfly'], ['Info', 'one']].map(([p, f]) => `<button data-later="${p}"><b>${p}</b>${foto(f, '', by(f).y)}</button>`).join('')}</div><div class="rij">${social()}<span>06 33016763</span></div></div>`,
    mount: drag,
    leave: stopMatch,
    on: {
      ja() { fly(1); }, nee() { fly(-1); },
      naar(el) { const s = SETS[+el.dataset.n]; if (liked.includes(s.id)) yes(s); else { n = +el.dataset.n; draw(); } },
      kijkdoor: stopMatch,
      maak() { n = SETS.findIndex(s => s.id === 'custom'); yes(); n++; draw(); },
      opnieuw() { n = 0; draw(); },
    },
  };
}
