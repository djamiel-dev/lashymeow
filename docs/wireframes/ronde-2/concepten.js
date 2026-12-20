// Round 2: built from docs/customer-journey.md. Two homes with the same building blocks, a different opening.
{
  const $ = id => document.getElementById(id);
  const by = id => STYLES.find(s => s.id === id);
  const t = s => s.replace(/\[\[(.+?)\]\]/g, '<mark>$1</mark>').replace(/\{\{(.+?)\}\}/g, '<span class="gap">$1</span>');
  const SRC = { stijlen: [1258, 629, 'stijlen.jpg'], werk: [1450, 984, 'werk.webp'] };
  const ph = ([src, view], alt = '') => `<svg class="ph" viewBox="${view}" preserveAspectRatio="xMidYMid slice" ${alt ? `role="img" aria-label="${alt}"` : 'aria-hidden="true"'}><image href="${SRC[src][2]}" width="${SRC[src][0]}" height="${SRC[src][1]}"/></svg>`;
  const shot = (p, alt) => `<div class="shot">${ph(p, alt)}</div>`;
  const ext = (href, label, cls = 'lnk') => `<a class="${cls}" href="${href}" target="_blank" rel="noopener">${label}</a>`;
  const times = (id, label = 'Bekijk vrije tijden', cls = 'btn book') => ext(slot(id), label, cls);

  let concept = 'set', page = '', picked = 'light', touched = false, refStyle = 'light', refWeek = 'w2';

  /* ---------- shared blocks ---------- */
  const lang = () => `<span class="lang" role="group" aria-label="Taal"><button aria-pressed="true">NL</button><button aria-pressed="false" data-en>EN</button></span>`;
  const head = () => `<div class="head k-head"><a href="#${concept}">lashymeow</a>${lang()}</div>
    <nav class="k-nav" aria-label="Pagina's">${[['prijzen', 'Prijzen'], ['info', 'Info'], ['bijvullen', 'Bijvullen']]
      .map(([p, l]) => `<a href="#${concept}-${p}" ${p === page ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</nav>`;
  const body = p => `<div class="ans">${p.p.map(x => `<p>${t(x)}</p>`).join('')}${p.list ? `<ul>${p.list.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div>`;
  const hours = () => `<ul class="rows">${HOURS.map(([d, h]) => `<li class="${h === 'gesloten' ? 'mid' : ''}"><span>${d}</span><span>${h}</span></li>`).join('')}</ul>`;
  const rating = () => `<p class="rate"><b>5,0</b> op Setmore, 6 reviews</p>`;
  const foot = () => `<footer><b>lashymeow</b><span>Wimperextensions in Tilburg</span><span>06 33016763</span>
    <span>${ext(IG, 'Instagram')} &nbsp; ${ext(TT, 'TikTok')} &nbsp; ${ext(WA, 'WhatsApp')}</span><span class="gap">KvK-nummer en privacyverklaring</span></footer>`;

  // Step 1: choose by result, not by jargon. Step 2: what this appointment costs, now and later.
  const chooser = () => { const s = by(picked), i = SCALE.findIndex(x => x[0] === picked); return `
    <div class="c-shot">${ph(s.photo, 'Oog met ' + s.name)}</div>
    <div class="scale" role="group" aria-label="Van natuurlijk naar heel vol">${SCALE.map(([id, l], n) => `<button data-pick="${id}" aria-pressed="${id === picked}" class="${i >= 0 && n <= i ? 'f' : ''}"><i></i>${l}</button>`).join('')}</div>
    <div class="c-text" aria-live="polite"><h2><span>${s.name}</span><span>€${s.set[1]}</span></h2><p>${t(s.d)}</p></div>
    <details class="other" ${i < 0 ? 'open' : ''}><summary><b>Liever een andere look?</b></summary><div class="others">${OTHER.map(by).map(x => `<button data-pick="${x.id}" aria-pressed="${x.id === picked}"><span>${ph(x.photo)}</span>${x.name}</button>`).join('')}</div></details>
    <section class="plan"><h2>Jouw afspraak</h2><ul class="rows">
      <li><span><b>${s.name}, nieuwe set</b><small>duurt ${dur(s.set[0])}</small></span><span><b>€${s.set[1]}</b></span></li>
      <li><span>Nu aanbetalen<small>gaat van de prijs af</small></span><span>€20</span></li>
      <li><span>Na de behandeling<small>liefst contant</small></span><span>€${s.set[1] - 20}</span></li>
      <li><span>Bijvullen, als je ze wilt houden<small>na 2 of 3 weken</small></span><span>€${s.w2[1]} of €${s.w3[1]}</span></li></ul>
      ${times(s.ids.set)}<p class="under">Je komt in mijn agenda op Setmore. ${s.name} staat al klaar, je kiest alleen nog een dag en tijd.</p></section>`; };
  const unsure = () => `<section class="pad"><h2>Weet je het nog niet?</h2><p class="lead">Hoeft ook niet. Dit kan ook:</p>
    <div class="ways"><div><h3>App me wat je mooi vindt</h3><p>Zag je iets op Instagram? Stuur me de foto, dan zeg ik welke set het is.</p>${ext(WA + '?text=' + encodeURIComponent('Hoi! Ik twijfel nog welke set bij me past. Dit vind ik mooi:'), 'App een foto', 'btn')}</div>
    <div><h3>Boek zonder te kiezen</h3><p>Je reserveert een plek en we kiezen samen, als je er bent. Dan hoor je ook de prijs. [[Je gaat dezelfde avond met een set naar huis.]]</p>${times(CONSULT, 'Bekijk vrije tijden', 'btn')}</div></div></section>`.replace(/\[\[(.+?)\]\]/g, '<mark>$1</mark>');
  const doubts = keys => `${keys.map(k => DOUBTS[k]).map(([q, a]) => `<details><summary><b>${q}</b></summary><div class="ans"><div>${t(a)}</div></div></details>`).join('')}`;
  const quote = k => `<blockquote>${t(REVIEWS[k])}</blockquote>`;
  const me = () => `<section class="pad"><h2>Wie er aan je wimpers zit</h2>${t('{{Over mij: je naam, hoe lang je dit doet, en hoe het bij jou thuis is. Twee of drie zinnen.}}')}<div style="margin-top:16px">${quote('lisa')}</div>${rating()}</section>`;
  const where = () => `<section class="pad grey"><h2>Waar en wanneer</h2><p class="lead">Bij mij thuis in Tilburg, 10 minuten lopen vanaf Centraal Station. Vooral 's avonds, dus na je werk of studie.</p>
    <div class="gap map">Kaart van de omgeving van Tilburg Centraal, zonder straat of speld op het huis</div>${hours()}<p style="margin-top:12px">Met de auto? Parkeren in de straat is betaald.</p></section>`;

  /* ---------- home A: choice first ---------- */
  const homeSet = () => `${head()}
    <section class="c-top"><h1>Wimperextensions in Tilburg. Hoe vol wil jij ze?</h1><p class="facts">Vanaf €45, en een 5,0 op Setmore</p><div id="pick">${chooser()}</div></section>
    ${unsure()}
    <section class="pad grey"><h2>En dan?</h2><ol class="steps">
      <li><h3>Je kiest een tijd en betaalt €20</h3><p>Dan is de plek van jou.</p></li>
      <li><h3>Ik stuur je het adres</h3><p>Binnen 24 uur krijg je een bericht van mij.</p></li>
      <li><h3>Je komt zonder oogmake-up</h3><p>En zonder gezelschap. Ik doe de rest.</p></li></ol>${quote('ashley')}</section>
    <section class="pad"><h2>Nog even dit</h2>${doubts(['kwijt', 'adres', 'zitten', 'eigen', 'gevoelig', 'alleen'])}<a class="lnk" href="#${concept}-info">Alle afspraken</a></section>
    ${where()}${me()}${foot()}`;

  /* ---------- home B: trust first ---------- */
  const homeEerst = () => `${head()}
    <section class="e-top">${shot(['werk', '724 745 240 150'], 'Close-up van een oog met wimperextensions')}<div class="in">${quote('ashley')}
      <h1>Wimperextensions in Tilburg. Zo gaat je eerste keer.</h1><p>Vanaf €45, bij mij thuis, 10 minuten lopen vanaf Centraal Station.</p>${rating()}</div></section>
    <section class="pad grey"><ol class="l-time">
      <li><h2>Nu: je kiest een stijl en een tijd</h2><p>Je ziet meteen welke dagen vrij zijn. Je betaalt €20 aan en die gaat van de prijs af.</p>${doubts(['kwijt'])}</li>
      <li><h2>Binnen 24 uur: bericht van mij</h2><p>Je krijgt het adres, en je weet wie je kunt appen als er iets is.</p>${doubts(['adres'])}</li>
      <li><h2>De dag zelf: kom zoals je bent</h2><p>Dus zonder oogmake-up of mascara, en liever zonder lenzen. Kom alleen.</p>${doubts(['alleen', 'laat'])}</li>
      <li><h2>Tijdens: 2 uur en een kwartier tot 2,5 uur</h2>${t('{{Hoe gaat het bij jou? Liggen, muziek, kletsen of juist slapen, iets te drinken?}}')}${doubts(['eigen', 'gevoelig'])}</li>
      <li><h2>Daarna: je rekent af en gaat naar huis</h2><p>Liefst contant. Tikkie kan ook, met €5 toeslag. Zit er iets niet goed, app me dan binnen 3 dagen.</p>${doubts(['zitten'])}</li>
      <li><h2>Na 2 of 3 weken: bijvullen</h2><p>Als je ze wilt houden. Vanaf €25, bij anime lashes kan het al na een week voor €20.</p></li></ol></section>
    <section class="c-top" id="kies"><h2 class="big">Klaar om te kiezen? Hoe vol wil je ze?</h2><div id="pick">${chooser()}</div></section>
    ${unsure()}${me()}${where()}${foot()}`;

  /* ---------- shared pages ---------- */
  const prijzen = () => `${head()}<div class="page"><h1>Prijzen</h1><p class="mid">Van natuurlijk naar vol. Tik op een stijl voor foto, uitleg en vrije tijden.</p></div>
    <section class="k-list" style="padding:0 var(--pad) 36px"><div class="k-tab k-hd"><span>Stijl</span><span>Nieuw</span><span>Week 2</span><span>Week 3</span></div>
      ${[...SCALE.map(x => x[0]), ...OTHER].map(by).map(s => `<details name="k"><summary data-pick="${s.id}"><div class="k-tab"><b>${s.name}</b><span>€${s.set[1]}</span><span>€${s.w2[1]}</span><span>€${s.w3[1]}</span></div></summary>
        <div class="k-open">${shot(s.photo, 'Oog met ' + s.name)}<p>${t(s.d)}</p><p class="mid" style="grid-column:1/-1">Nieuwe set: ${dur(s.set[0])}${s.w1 ? `<br>Bijvullen week 1: ${dur(s.w1[0])}, €${s.w1[1]}` : ''}<br>Bijvullen week 2: ${dur(s.w2[0])}<br>Bijvullen week 3: ${dur(s.w3[0])}</p>${times(s.ids.set)}</div></details>`).join('')}</section>
    <section class="pad grey"><h2>Extra's</h2><ul class="rows">${EXTRAS.map(([n, d, p]) => `<li><span>${n}<small>${d}</small></span><span>${p ? '€' + p : 'gratis'}</span></li>`).join('')}</ul></section>
    <section class="pad"><h2>Wat je nu betaalt</h2><p class="lead">€20. Die gaat van de prijs af. De rest betaal je na de behandeling, liefst contant.</p><a class="lnk" href="#${concept}-info">Alle afspraken</a></section>${foot()}`;
  const info = () => `${head()}<div class="page"><h1>Van boeken tot bijvullen</h1><p>Alle afspraken, in de volgorde waarin je ze nodig hebt.</p></div>
    <section class="v-info" style="padding:0 var(--pad) 40px">${[['Je boekt', ['boeken', 'aanbetaling', 'annuleren', 'noshow', 'akkoord']], ['Voor je komt', ['voorbereiding', 'locatie']], ['Op de dag zelf', ['telaat', 'betalen']], ['Thuis', ['aftercare', 'garantie', 'bijvullen']]]
      .map(([h, ks], i) => `<h2 ${i ? '' : 'style="margin-top:8px"'}>${h}</h2>${ks.map(k => POLICY[k]).map(p => `<details><summary><b>${p.k}</b><small>${p.s}</small></summary>${body(p)}</details>`).join('')}`).join('')}</section>${foot()}`;
  const refill = () => { const s = by(refStyle), w = refWeek, late = w === 'late', r = late ? s.set : s[w]; return `
    <h2 class="q">Welke set heb je?</h2><div class="chips">${STYLES.map(x => `<button data-rs="${x.id}" aria-pressed="${x.id === s.id}">${x.name}</button>`).join('')}</div>
    <h2 class="q">Wanneer was je vorige afspraak?</h2><div class="chips">${[['w1', 'Week 1'], ['w2', 'Week 2'], ['w3', 'Week 3'], ['late', 'Langer dan 3 weken geleden']].filter(([k]) => k === 'late' || s[k]).map(([k, l]) => `<button data-rw="${k}" aria-pressed="${k === w}">${l}</button>`).join('')}</div>
    <section class="plan" aria-live="polite" style="margin-inline:calc(var(--pad)*-1)"><h2>${late ? 'Dan wordt het een nieuwe set' : s.name + ' bijvullen'}</h2><ul class="rows"><li><span><b>${late ? s.name + ', nieuwe set' : 'In week ' + w[1]}</b><small>duurt ${dur(r[0])}</small></span><span><b>€${r[1]}</b></span></li></ul>
      ${times(late ? s.ids.set : s.ids[w])}<p class="under">Kom zonder oogmake-up en zonder resten mascara of lijm, anders lukt bijvullen soms niet.</p></section>`; };
  const bijvullen = () => `${head()}<div class="page"><h1>Bijvullen</h1><p>Was je al bij mij? Twee tikken en je bent in de agenda.</p><div id="refill">${refill()}</div></div>${foot()}`;

  /* ---------- the route, for the owner and the user ---------- */
  const route4 = [
    ['Instagram', 'maakt dat ze het wil', 'Ze weet: dit is mooi werk.', 'Ze weet niet: welke is het, wat kost het me, durf ik dit?'],
    ['De site', 'neemt de twijfel weg', 'Kiezen in gewone taal, kosten nu en later, wat er gaat gebeuren.', 'Eindigt met één stap: vrije tijden bekijken.'],
    ['Setmore', 'regelt het', 'Gaat direct open op de agenda, met haar stijl al gekozen.', 'Ze kiest een tijd en betaalt €20 aan.'],
    ['Jij', 'maakt het persoonlijk', 'Binnen 24 uur een bericht met het adres.', 'Daarna komt ze terug om bij te vullen, zonder de hele site door te hoeven.'],
  ];
  const routePage = () => `<div class="page"><h1>Waarom komt iemand op de site?</h1><p>Niet om te zien of het mooi is. Dat heeft Instagram al gedaan.</p></div>
    <section style="padding:8px var(--pad) 10px"><ol class="l-time">${route4.map(([a, b, c, d]) => `<li><h2>${a} ${b}</h2><p>${c}</p><p class="mid">${d}</p></li>`).join('')}</ol></section>
    <section class="pad dark"><h2>Vier bezoekers, vier stappen</h2><ul class="rows who"><li><span><b>Twijfelt, via Instagram</b><small>Stijl kiezen, dan de agenda</small></span></li><li><span><b>Zoekt via Google</b><small>Ziet eerst foto, prijs, stad en beoordeling</small></span></li><li><span><b>Is al klant</b><small>Bijvullen, in twee tikken</small></span></li><li><span><b>Durft nog niet te kiezen</b><small>Appt een foto of boekt zonder te kiezen</small></span></li></ul></section>
    <section class="pad"><h2>Twee manieren om te beginnen</h2><p class="lead">Dezelfde bouwstenen, een andere eerste vraag. Welke past, hangt af van wat mensen nu in de DM vragen.</p>
      <div class="ways"><div><h3>Vooral "welke moet ik nemen?"</h3><p>Of "wat kost het?"</p><a class="btn" href="#set">Bekijk Jouw set</a></div><div><h3>Vooral "hoe gaat het?"</h3><p>Of "waar is het?"</p><a class="btn" href="#eerst">Bekijk Eerste keer</a></div></div></section>`;

  const C = {
    route: { name: 'De route', home: routePage, idea: 'Instagram maakt dat iemand het wil, Setmore regelt het. Daartussen zit de twijfel, en daar is de site voor.', rows: [] },
    set: { name: 'Jouw set', home: homeSet, idea: 'Opent met kiezen. Niet op vaknaam, maar van natuurlijk naar heel vol. Direct daaronder staat wat het nu en later kost.', rows: [
      ['Haalt als eerste weg', '"Welke moet ik hebben?" en "wat kost het me echt?"'],
      ['Daarna', 'Uitweg voor wie twijfelt, wat er na het boeken gebeurt, zes twijfels met antwoord, locatie, over mij.'],
      ['Kies deze als', 'mensen in de DM vooral vragen welke set ze moeten nemen en wat het kost.'],
      ['Risico', 'Wie het vooral spannend vindt, moet verder scrollen voor geruststelling.']] },
    eerst: { name: 'Eerste keer', home: homeEerst, idea: 'Opent met een klant aan het woord en loopt dan de hele afspraak door. Elke twijfel wordt beantwoord op het moment dat hij opkomt. Daarna pas kiezen.', rows: [
      ['Haalt als eerste weg', '"Is zij goed?" en "ik ga alleen naar een onbekend huis".'],
      ['Daarna', 'Zelfde stijlkeuze en kostenoverzicht als Jouw set, uitweg voor wie twijfelt, over mij, locatie.'],
      ['Kies deze als', 'mensen vooral vragen hoe het gaat, waar het is en of het pijn doet.'],
      ['Risico', 'Meer lezen voor je bij de agenda bent. De knop onderaan springt daarom meteen naar de keuze.']] },
  };
  const PAGES = { prijzen, info, bijvullen };

  /* ---------- shell ---------- */
  const note = c => `<h2>${c.name}</h2><p>${c.idea}</p>${c.rows.map(([a, b]) => `<h3>${a}</h3><p>${b}</p>`).join('')}
    <h3>Zo lees je de wireframe</h3><div class="key"><span><i class="k"></i>Roze is altijd de weg naar de agenda. Verder is alles expres grijs.</span><span><mark>Stippellijn</mark>: tekst die lashymeow moet controleren.</span><span>Vak met stippelrand: moet zij nog aanleveren.</span><span>De roze knoppen openen haar echte Setmore-agenda. Boek niets bij het testen.</span></div>
    <h3>Vragen aan lashymeow</h3><ul>${OPEN.map(q => `<li>${q}</li>`).join('')}</ul>`;
  const bar = () => {
    const el = $('bar'); el.hidden = concept === 'route';
    if (page === 'bijvullen') { const s = by(refStyle), late = refWeek === 'late'; el.innerHTML = times(late ? s.ids.set : s.ids[refWeek], `Vrije tijden, ${late ? 'nieuwe set' : 'bijvullen'} €${(late ? s.set : s[refWeek])[1]}`, 'book'); }
    else if (concept === 'eerst' && !page && !touched) el.innerHTML = '<a class="book" href="#eerst" data-to="kies">Kies je stijl en tijd</a>';
    else if (page && !touched) el.innerHTML = ext(BOOK + 'book', 'Bekijk vrije tijden', 'book');
    else el.innerHTML = times(by(picked).ids.set, `Vrije tijden, ${by(picked).name}`, 'book');
  };
  const showNote = on => { $('note').classList.toggle('on', on); $('why').setAttribute('aria-expanded', on); $('why').textContent = on ? 'Sluit' : 'Uitleg'; };
  const route = () => {
    const [c, p = ''] = location.hash.slice(1).split('-');
    concept = C[c] ? c : 'route'; page = concept !== 'route' && PAGES[p] ? p : '';
    $('app').innerHTML = page ? PAGES[page]() : C[concept].home();
    $('tabs').innerHTML = Object.entries(C).map(([k, v]) => `<a href="#${k}" ${k === concept ? 'aria-current="true"' : ''}>${v.name}</a>`).join('');
    $('note').innerHTML = note(C[concept]); $('over').innerHTML = '';
    showNote(false); bar(); $('view').scrollTop = 0; window.scrollTo(0, 0);
  };
  let timer = 0;
  const toast = msg => { clearTimeout(timer); $('over').innerHTML = `<div class="toast" role="status">${msg}</div>`; timer = setTimeout(() => { $('over').innerHTML = ''; }, 3500); };
  const redraw = (box, html, sel) => { $(box).innerHTML = html; $(box).querySelector(sel).focus({ preventScroll: true }); };

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-pick],[data-rs],[data-rw],[data-to],[data-en],#why');
    if (!b) return;
    const d = b.dataset;
    if (b.id === 'why') showNote(!$('note').classList.contains('on'));
    else if (d.pick) { picked = d.pick; touched = true; if ($('pick')) redraw('pick', chooser(), `[data-pick="${picked}"]`); bar(); }
    else if (d.rs) { refStyle = d.rs; if (refWeek !== 'late' && !by(refStyle)[refWeek]) refWeek = 'w2'; redraw('refill', refill(), `[data-rs="${refStyle}"]`); bar(); }
    else if (d.rw) { refWeek = d.rw; redraw('refill', refill(), `[data-rw="${refWeek}"]`); bar(); }
    else if (d.to) { e.preventDefault(); $(d.to).scrollIntoView({ block: 'start' }); }
    else if ('en' in d) toast('De Engelse teksten volgen bij het bouwen. De knop zit wel al op zijn plek.');
  });
  addEventListener('hashchange', route);
  route();
}
