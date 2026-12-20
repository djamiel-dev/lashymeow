{
  const $ = id => document.getElementById(id);
  const by = id => STYLES.find(s => s.id === id);
  const t = s => s.replace(/\[\[(.+?)\]\]/g, '<mark>$1</mark>').replace(/\{\{(.+?)\}\}/g, '<span class="gap">$1</span>');
  const eur = n => n ? '€' + n : 'gratis';
  const ph = (view, alt = '') => `<svg class="ph" viewBox="${view}" preserveAspectRatio="xMidYMid slice" ${alt ? `role="img" aria-label="${alt}"` : 'aria-hidden="true"'}><image href="werk.webp" width="1450" height="984"/></svg>`;
  const shot = (view, alt) => `<div class="shot">${ph(view, alt)}</div>`;
  const book = (label, cls = 'btn book') => `<a class="${cls}" href="${BOOK}" target="_blank" rel="noopener">${label}</a>`;
  const ext = (href, label, cls = 'lnk') => `<a class="${cls}" href="${href}" target="_blank" rel="noopener">${label}</a>`;

  let concept = 'kiezer', page = '', picked = 'light', mood = 'zacht', grid = false;

  /* ---------- shared parts ---------- */
  const lang = () => `<span class="lang" role="group" aria-label="Taal"><button aria-pressed="true" data-nl>NL</button><button aria-pressed="false" data-en>EN</button></span>`;
  const priceRows = s => `<dl class="price">${[['Nieuwe set', s.set], ['Bijvullen, week 1', s.w1], ['Bijvullen, week 2', s.w2], ['Bijvullen, week 3', s.w3]]
    .filter(r => r[1]).map(([l, p]) => `<div><dt>${l}</dt><dd>${p[0]}</dd><dd>€${p[1]}</dd></div>`).join('')}</dl>`;
  const extras = () => `<ul class="rows">${EXTRAS.map(([n, d, p]) => `<li><span>${n}<small>${d}</small></span><span>${eur(p)}</span></li>`).join('')}</ul>`;
  const hours = () => `<ul class="rows">${HOURS.map(([d, h]) => `<li class="${h === 'gesloten' ? 'mid' : ''}"><span>${d}</span><span>${h}</span></li>`).join('')}</ul>`;
  const map = () => `<div class="gap map">Kaart van de omgeving van Tilburg Centraal, zonder straat of speld op het huis</div>`;
  const feed = n => `<div class="feed">${STYLES.slice(0, n).map(s => `<div>${ph(s.tall, 'Wimperextensions, eigen werk')}</div>`).join('')}</div>`;
  const body = p => `<div class="ans">${p.p.map(x => `<p>${t(x)}</p>`).join('')}${p.list ? `<ul>${p.list.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div>`;
  const contact = () => `<div class="btns">${ext(WA, 'Stuur een WhatsApp', 'btn')}</div><p style="margin-top:12px">06 33016763</p>`;
  const foot = () => `<footer><b>lashymeow</b><span>Wimperextensions in Tilburg</span><span>06 33016763</span>
    <span>${ext(IG, 'Instagram')} &nbsp; ${ext(TT, 'TikTok')} &nbsp; <a class="lnk" href="#${concept}-info">Info en policy</a></span>
    <span class="gap">KvK-nummer en privacyverklaring</span></footer>`;

  /* ---------- 1. Kiezer: nuchter ---------- */
  const kHead = () => `<div class="head k-head"><a href="#kiezer">lashymeow</a>${lang()}</div>
    <nav class="k-nav" aria-label="Pagina's">${[['', 'Stijlen'], ['prijzen', 'Prijzen'], ['info', 'Info']]
      .map(([p, l]) => `<a href="#kiezer${p && '-' + p}" ${p === page ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</nav>`;
  const kPick = () => { const s = by(picked); return `
    <div class="k-shot">${ph(s.view, 'Voorbeeldfoto ' + s.name)}</div>
    <div class="k-th" role="group" aria-label="Kies een stijl">${STYLES.map(x => `<button data-pick="${x.id}" aria-pressed="${x.id === picked}" aria-label="${x.name}">${ph(x.view)}</button>`).join('')}</div>
    <div class="k-info"><h2>${s.name}</h2><p class="t mid">${s.fav ? 'Favoriet. ' : ''}${t(s.t1)}</p>${priceRows(s)}</div>`; };

  const kiezer = {
    name: 'Kiezer',
    idea: 'De site is een prijslijst die je kunt aanraken. Je kiest een stijl, ziet meteen foto, prijs en duur, en de boekknop onderaan neemt je keuze over.',
    tone: 'Nuchter. Korte zinnen, vooral feiten. Geen handschrift op het eerste scherm.',
    example: by('light').t1,
    who: 'Iemand die van Instagram komt en al ongeveer weet wat ze wil.',
    order: 'Stijl kiezen, drie kerncijfers, boeken in drie stappen, extra\'s, recent werk, over mij en reviews, locatie en tijden.',
    plus: 'Snelste weg van bezoek naar boeking. Alles in één scherm.',
    min: 'Je leert haar pas laat op de pagina kennen. Wie twijfelt krijgt minder hulp.',
    bar: () => { const s = by(picked); return page === 'info' ? book('Boek nu', 'book') : book(`Boek ${s.name}, €${s.set[1]}`, 'book'); },
    home: () => `${kHead()}
      <section class="k-pick"><h1>Wimperextensions in Tilburg</h1><div id="pick">${kPick()}</div></section>
      <div class="k-facts"><div><b>€20</b>aanbetaling, gaat van de prijs af</div><div><b>3 weken</b>zo lang kun je bijvullen</div><div><b>10 min</b>lopen vanaf Centraal Station</div></div>
      <section class="pad"><h2>Boeken</h2><ol class="steps">
        <li><h3>Kies stijl en tijd</h3><p>Online, via Setmore.</p></li>
        <li><h3>Betaal €20 aan</h3><p>Dan staat je afspraak vast.</p></li>
        <li><h3>Ontvang het adres</h3><p>Binnen 24 uur, persoonlijk van mij.</p></li></ol></section>
      <section class="pad grey"><h2>Nog geen keuze?</h2><p class="lead">Boek een consult. Dat is gratis. We bespreken wat je wilt en bepalen dan de prijs van je set.</p>${book('Boek een consult')}</section>
      <section class="pad"><h2>Recent werk</h2>${feed(6)}${ext(IG, 'Meer op Instagram')}</section>
      <section class="pad grey"><h2>5,0 op Setmore</h2><p>Gemiddelde van 5 reviews.</p><div class="btns">${t('{{Twee reviews, met voornaam}}')}${t('{{Over mij: twee of drie zinnen}}')}</div></section>
      <section class="pad"><h2>Locatie en tijden</h2>${map()}<p style="margin-bottom:16px">Bij mij thuis in Tilburg. Parkeren in de straat is betaald.</p>${hours()}${contact()}</section>${foot()}`,
    prijzen: () => `${kHead()}<div class="page"><h1>Prijzen</h1><p class="mid">Tik op een stijl voor foto, uitleg en duur.</p></div>
      <section class="k-list" style="padding:0 var(--pad) 36px">
        <div class="k-tab k-hd"><span>Stijl</span><span>Nieuw</span><span>Week 2</span><span>Week 3</span></div>
        ${STYLES.map(s => `<details name="k"><summary data-pick="${s.id}"><div class="k-tab"><b>${s.name}</b><span>€${s.set[1]}</span><span>€${s.w2[1]}</span><span>€${s.w3[1]}</span></div></summary>
          <div class="k-open">${shot(s.tall, 'Voorbeeldfoto ' + s.name)}<div><p>${t(s.t1)}</p><p class="mid">Nieuwe set ${s.set[0]}<br>${s.w1 ? `Bijvullen week 1 ${s.w1[0]}, €${s.w1[1]}<br>` : ''}Bijvullen week 2 ${s.w2[0]}<br>Bijvullen week 3 ${s.w3[0]}</p></div>${book('Boek ' + s.name)}</div></details>`).join('')}
      </section>
      <section class="pad grey"><h2>Extra's</h2>${extras()}</section>
      <section class="pad"><h2>Goed om te weten</h2><ul class="rows">
        <li><span>Aanbetaling<small>gaat van de prijs af</small></span><span>€20</span></li>
        <li><span>Betalen met Tikkie<small>contant zonder toeslag</small></span><span>+ €5</span></li>
        <li><span>Langer dan 3 weken geleden<small>dan is het een nieuwe set</small></span><span>volle prijs</span></li></ul>
        <a class="lnk" href="#kiezer-info">Alle regels</a></section>${foot()}`,
    info: () => `${kHead()}<div class="page"><h1>Info en policy</h1><p class="mid">Het korte antwoord staat er al. Tik voor de rest.</p></div>
      <section style="padding:0 var(--pad) 40px">${['boeken', 'aanbetaling', 'betalen', 'voorbereiding', 'telaat', 'annuleren', 'noshow', 'bijvullen', 'garantie', 'aftercare', 'locatie', 'akkoord']
        .map(k => POLICY[k]).map(p => `<details><summary><b>${p.k}</b><small>${p.s}</small></summary>${body(p)}</details>`).join('')}</section>${foot()}`,
  };

  /* ---------- 2. Vraag maar: warm ---------- */
  const QS = [['kost', 'Wat kost het?'], ['stijl', 'Welke stijl past bij mij?'], ['eerst', 'Het is mijn eerste keer'], ['vul', 'Ik wil laten bijvullen'], ['waar', 'Waar moet ik zijn?']];
  const MOODS = {
    zacht: ['Zacht en natuurlijk', ['one', 'light']], tussen: ['Zichtbaar, niet zwaar', ['light', 'mega']],
    vol: ['Lekker vol', ['volume', 'mega']], op: ['Iets opvallends', ['anime', 'wet', 'butterfly']], geen: ['Ik heb echt geen idee', []],
  };
  const vHead = () => `<div class="head v-head"><button data-menu>Menu</button><a href="#vraag">lashymeow</a>${lang()}</div>`;
  const vMood = () => `<div class="chips">${Object.entries(MOODS).map(([k, [l]]) => `<button data-mood="${k}" aria-pressed="${k === mood}">${l}</button>`).join('')}</div>
    ${MOODS[mood][1].length ? `<div class="sug" aria-live="polite">${MOODS[mood][1].map(by).map(s => `<article>${shot(s.tall, 'Voorbeeldfoto ' + s.name)}<div class="in"><h3>${s.name}</h3><p>${t(s.t2)}</p>${book('Boek deze, €' + s.set[1], 'lnk')}</div></article>`).join('')}</div>`
      : `<div aria-live="polite"><p class="lead">Dan kijken we er samen naar. Boek een gratis consult, dan bespreken we wat je mooi vindt en hoor je ter plekke wat je set kost.</p>${book('Boek een gratis consult')}</div>`}`;

  const vraag = {
    name: 'Vraag maar',
    idea: 'De home is opgebouwd uit vragen die mensen anders in haar DM stellen. Je tikt op jouw vraag en krijgt antwoord alsof je het haar zelf vraagt.',
    tone: 'Warm en persoonlijk, in de ik-vorm. Handschrift als begroeting: "fijn dat je er bent".',
    example: by('light').t2,
    who: 'Iemand die twijfelt, het spannend vindt of voor het eerst gaat.',
    order: 'Vijf vragen als menu, daarna per vraag een antwoord: prijs, stijlhulp, eerste keer, bijvullen, locatie. Dan over mij en reviews.',
    plus: 'Scheelt waarschijnlijk het meeste DM-werk. Vragen als kop sluiten aan op hoe mensen in Google zoeken.',
    min: 'Meer lezen. Haar foto\'s spelen een kleinere rol.',
    bar: () => `${ext(WA, 'Stel je vraag', '')}${book('Boek nu', 'book')}`,
    home: () => `${vHead()}
      <section class="v-hero">${shot('724 745 240 150', 'Close-up van een oog met wimperextensions')}<div class="in"><p class="scr">fijn dat je er bent</p><h1>Wimperextensions in Tilburg</h1>
        <p class="t">Ik zet ze bij mij thuis, op loopafstand van Centraal Station. Waar kan ik je mee helpen?</p>
        <nav class="v-qs" aria-label="Vragen">${QS.map(([k, l]) => `<a href="#vraag" data-to="q-${k}">${l}</a>`).join('')}</nav></div></section>
      <section class="pad grey" id="q-kost"><h2>Wat kost het?</h2><p class="lead">Een nieuwe set kost €45, €50 of €60. Dat hangt af van de stijl.</p>
        ${[45, 50, 60].map(p => { const l = STYLES.filter(s => s.set[1] === p); return `<div class="v-group"><b>€${p}</b><div><h3 style="font-size:18px;margin-bottom:4px">${l.map(s => s.name).join(', ')}</h3><p class="mid">Bijvullen: week 2 €${l[0].w2[1]}, week 3 €${l[0].w3[1]}</p></div></div>`; }).join('')}
        <a class="lnk" href="#vraag-prijzen">Bekijk alle stijlen en extra's</a></section>
      <section class="pad" id="q-stijl"><h2>Welke stijl past bij mij?</h2><p class="lead">Wat zoek je ongeveer? Dan laat ik zien waar ik aan zou denken.</p><div class="chk" id="mood">${vMood()}</div></section>
      <section class="pad grey" id="q-eerst"><h2>Het is mijn eerste keer</h2><p class="lead">Leuk! Zo gaat het, van boeken tot je weer naar huis gaat.</p><ol class="steps">
        <li><h3>Je boekt online</h3><p>Je kiest een stijl en een tijd, en betaalt €20 aan. Die gaat later van de prijs af.</p></li>
        <li><h3>Ik stuur je een bericht</h3><p>Binnen 24 uur krijg je van mij het adres.</p></li>
        <li><h3>Je komt zonder oogmake-up</h3><p>Ook geen mascara of clusterlijm, en liever geen lenzen. Kom wel alleen.</p></li>
        <li><h3>Ik ga aan de slag</h3><p>Een nieuwe set duurt 2 uur en een kwartier tot 2,5 uur.</p></li>
        <li><h3>Je rekent af</h3><p>Het liefst contant. Tikkie kan ook, met €5 toeslag.</p></li></ol>
        <p style="margin-top:14px">Gevoelige ogen of eerder een reactie gehad? Je kunt een patch test doen (€15, 20 minuten).</p></section>
      <section class="pad" id="q-vul"><h2>Ik wil laten bijvullen</h2><p class="lead">Dat kan tot 3 weken na je vorige afspraak. In week 2 betaal je minder dan in week 3.</p>
        <ul class="rows"><li><span>In week 2</span><span>€25 tot €35</span></li><li><span>In week 3</span><span>€30 tot €40</span></li><li><span>Anime lashes, al na 1 week</span><span>€20</span></li><li><span>Langer geleden</span><span>nieuwe set</span></li></ul>
        <div class="btns">${t('{{Vul je ook sets van andere stylisten bij?}}')}</div></section>
      <section class="pad grey" id="q-waar"><h2>Waar moet ik zijn?</h2><p class="lead">Bij mij thuis in Tilburg, zo'n 10 minuten lopen vanaf Centraal Station. Het precieze adres stuur ik je na je boeking.</p>${map()}
        <p style="margin-bottom:16px">Kom je met de auto? Parkeren in de straat is betaald.</p>${hours()}</section>
      <section class="pad"><h2>En wie ben jij?</h2>${t('{{Over mij: hoe je begon, wat je leuk vindt aan dit werk, hoe een afspraak bij jou voelt}}')}<p style="margin:22px 0 8px">Dit is allemaal mijn eigen werk:</p>${feed(3)}<p style="margin:14px 0">Klanten geven me op Setmore gemiddeld een 5,0 (5 reviews).</p>${t('{{Twee reviews, met voornaam}}')}</section>
      <section class="pad dark"><h2>Staat je vraag er niet bij?</h2><p class="lead">App me gerust.</p>${ext(WA, 'Stuur een WhatsApp', 'btn')}<p style="margin-top:12px">06 33016763</p></section>${foot()}`,
    prijzen: () => `${vHead()}<div class="page"><h1>Stijlen en prijzen</h1><p>Per stijl lees je wat het is, wat het kost en hoe lang je bij me ligt. Kom je er niet uit, boek dan een gratis consult.</p></div>
      <section style="padding:0 var(--pad)">${STYLES.map(s => `<article class="v-card">${shot(s.view, 'Voorbeeldfoto ' + s.name)}<h3>${s.name}</h3><p class="t">${t(s.t2)}</p>${priceRows(s)}<div class="btns">${book('Boek ' + s.name)}</div></article>`).join('')}</section>
      <section class="pad grey"><h2>Wil je er iets bij?</h2>${extras()}</section>
      <section class="pad"><h2>Voor je boekt</h2><div class="ans"><p>Je betaalt €20 aan. Die gaat van de prijs af, maar je krijgt hem niet terug.</p><p>Bijvullen kan tot 3 weken na je vorige afspraak.</p><p>Kom zonder oogmake-up, dan kan ik meteen beginnen.</p></div><a class="lnk" href="#vraag-info">Lees alle afspraken</a></section>${foot()}`,
    info: () => `${vHead()}<div class="page"><h1>Alles wat je wilt weten</h1><p>Mijn afspraken, en waarom je er niet van hoeft te schrikken: als je op tijd bent en zonder make-up komt, merk je er weinig van.</p></div>
      <section class="v-info" style="padding:0 var(--pad) 40px">${[['Boeken en betalen', ['boeken', 'aanbetaling', 'betalen', 'akkoord']], ['Je afspraak', ['voorbereiding', 'locatie', 'telaat']], ['Als het anders loopt', ['annuleren', 'noshow', 'garantie']], ['Na je afspraak', ['aftercare', 'bijvullen']]]
        .map(([h, ks], i) => `<h2 ${i ? '' : 'style="margin-top:8px"'}>${h}</h2>${ks.map(k => POLICY[k]).map(p => `<details><summary><b>${p.q}</b></summary>${body(p)}</details>`).join('')}`).join('')}</section>${foot()}`,
  };

  /* ---------- 3. Lookbook: speels ---------- */
  const poster = s => `<button class="poster" data-sheet="${s.id}"><span class="shot" style="display:block">${ph(s.tall, 'Voorbeeldfoto ' + s.name)}</span><span class="cap"><span class="ln"><span>${s.name}</span><span>€${s.set[1]}</span></span><span class="t">${t(s.t3)}</span></span></button>`;
  const INTER = {
    1: ['Eerste regel: kom zonder mascara.', 'Oogmake-up en clusterlijm ook niet. En kom alleen.'],
    3: ['€20 aanbetalen en je plek is van jou.', 'Het gaat van de prijs af. De rest betaal je na afloop.'],
    5: ['Kun je niet kiezen? Een consult kost niks.', 'Je boekt het onder Extra. We kiezen samen, en dan weet je ook de prijs.'],
  };
  const lLook = () => grid ? `<div class="tiles">${STYLES.map(poster).join('')}</div>`
    : STYLES.map((s, i) => poster(s) + (INTER[i] ? `<p class="mid-t ${i === 3 ? 'grey' : ''}">${INTER[i][0]}<small>${INTER[i][1]}</small></p>` : '')).join('');
  const lHead = () => `<div class="head l-plain"><a href="#lookbook">lashymeow</a>${lang()}</div>`;

  const lookbook = {
    name: 'Lookbook',
    idea: 'De foto\'s doen het werk. Je scrolt door de stijlen zoals door Instagram. Tik op een foto voor prijzen, duur en boeken. De regels komen als korte zinnen tussendoor.',
    tone: 'Speels, zo min mogelijk tekst. Groot handschrift op het eerste scherm: "kijk je ogen uit".',
    example: by('light').t3,
    who: 'Iemand die nog niet weet wat ze wil en vooral wil kijken.',
    order: 'Schermvullende foto, acht stijlen groot of in een raster, met aanbetaling, voorbereiding en consult ertussen. Dan boeken, over mij, locatie.',
    plus: 'Laat haar werk het best zien en voelt vertrouwd na Instagram.',
    min: 'Staat of valt met goede originele foto\'s, één per stijl. Vergelijken kost een tik extra.',
    bar: () => `${[['', 'Kijken'], ['prijzen', 'Prijzen'], ['info', 'Info']].map(([p, l]) => `<a href="#lookbook${p && '-' + p}" ${p === page ? 'aria-current="page" style="text-decoration:underline;text-underline-offset:5px"' : ''}>${l}</a>`).join('')}${book('Boek nu', 'book')}`,
    home: () => `<section class="l-hero">${ph('724 655 240 310', 'Close-up van een oog met wimperextensions')}<div class="head l-top"><span>lashymeow</span>${lang()}</div>
        <div class="in"><p class="scr">kijk je ogen uit</p><h1>Wimperextensions in Tilburg</h1><p class="t">Acht stijlen, vanaf €45</p></div></section>
      <section id="look"><div class="l-bar"><span>Tik op een foto voor alle prijzen</span><span class="seg" role="group" aria-label="Weergave"><button data-grid="0" aria-pressed="true">Groot</button><button data-grid="1" aria-pressed="false">Raster</button></span></div><div id="looks">${lLook()}</div></section>
      <section class="pad"><h2>Gezien wat je wilt?</h2><ol class="steps">
        <li><h3>Prik een tijd</h3><p>Maandag, woensdag en vrijdag 's avonds, dinsdag de hele dag.</p></li>
        <li><h3>Betaal €20 aan</h3><p>Gaat van de prijs af.</p></li>
        <li><h3>Check je berichten</h3><p>Binnen 24 uur stuur ik je het adres.</p></li></ol></section>
      <section class="pad grey"><h2>Van mijn hand</h2><p class="lead">Elke foto hierboven is mijn eigen werk. 5,0 op Setmore, 5 reviews.</p><div class="btns">${t('{{Over mij: één of twee zinnen}}')}${t('{{Eén korte review, met voornaam}}')}</div>${ext(IG, 'Het nieuwste staat op Instagram')}</section>
      <section class="pad"><h2>Tilburg, vlak bij het station</h2>${map()}<p style="margin-bottom:16px">10 minuten lopen vanaf Centraal. Met de auto? Parkeren in de straat is betaald.</p>${hours()}${contact()}</section>${foot()}`,
    prijzen: () => `${lHead()}<div class="page"><h1>Alles naast elkaar</h1><p>Prijs van een nieuwe set. Tik voor bijvullen, duur en boeken.</p></div>
      <section class="tiles">${STYLES.map(poster).join('')}</section>
      <section class="pad"><h2>Er nog iets bij?</h2>${extras()}</section>
      <section class="pad grey"><h2>De kleine lettertjes, maar dan groot</h2><p class="lead">€20 aanbetaling, en die gaat van de prijs af. Bijvullen kan tot 3 weken. Daarna is het een nieuwe set.</p><a class="lnk" href="#lookbook-info">Alle afspraken</a></section>${foot()}`,
    info: () => `${lHead()}<div class="page"><h1>Van boeken tot bijvullen</h1><p>Alle afspraken, in de volgorde waarin je ze nodig hebt.</p></div>
      <section style="padding:8px var(--pad) 10px"><ol class="l-time">${[['Je boekt', ['boeken', 'aanbetaling', 'akkoord']], ['Voor je komt', ['locatie', 'voorbereiding']], ['Op de dag zelf', ['telaat', 'betalen']], ['Thuis', ['aftercare', 'garantie']], ['Na 2 of 3 weken', ['bijvullen']], ['Toch anders gelopen', ['annuleren', 'noshow']]]
        .map(([h, ks]) => `<li><h2>${h}</h2>${ks.map(k => POLICY[k]).map(p => `<h3>${p.k}</h3>${body(p)}`).join('')}</li>`).join('')}</ol></section>${foot()}`,
  };

  const C = { kiezer, vraag, lookbook };

  /* ---------- overlays ---------- */
  let opener = null, timer = 0;
  const close = () => { $('over').innerHTML = ''; if (opener && opener.isConnected) opener.focus(); opener = null; };
  const overlay = (html, label, cls = '') => {
    opener = document.activeElement;
    $('over').innerHTML = `<div class="back" data-back><div class="sheet ${cls}" role="dialog" aria-modal="true" aria-label="${label}"><div class="x"><button data-close aria-label="Sluiten">×</button></div>${html}</div></div>`;
    $('over').querySelector('[data-close]').focus({ preventScroll: true });
  };
  const toast = msg => { clearTimeout(timer); $('over').innerHTML = `<div class="toast" role="status">${msg}</div>`; timer = setTimeout(() => { if ($('over').querySelector('.toast')) $('over').innerHTML = ''; }, 3500); };
  const sheet = s => overlay(`${shot(s.view, 'Voorbeeldfoto ' + s.name)}<h2>${s.name}</h2><p class="t">${t(s.t3)}</p>${priceRows(s)}<div class="btns">${book('Boek ' + s.name)}</div>`, s.name);
  const menu = () => overlay(`<h2>Menu</h2><nav><a href="#vraag-prijzen">Stijlen en prijzen</a><a href="#vraag-info">Alle afspraken en aftercare</a>${QS.map(([k, l]) => `<a href="#vraag" data-to="q-${k}">${l}</a>`).join('')}</nav>`, 'Menu', 'menu');

  /* ---------- review shell ---------- */
  const note = c => `<h2>${c.name}</h2><p>${c.idea}</p>
    <h3>Toon</h3><p>${c.tone}</p><p style="margin-top:6px">Light volume klinkt zo: ${t(c.example)}</p>
    <h3>Voor wie</h3><p>${c.who}</p><h3>Volgorde van de home</h3><p>${c.order}</p>
    <h3>Sterk</h3><p>${c.plus}</p><h3>Minder sterk</h3><p>${c.min}</p>
    <h3>Zo lees je de wireframe</h3><div class="key"><span><i class="k"></i>Roze is altijd boeken. Verder is alles expres grijs.</span><span><mark>Stippellijn</mark>: tekst die lashymeow moet controleren.</span><span>Vak met stippelrand: moet zij nog aanleveren.</span><span>Opbouw en toon kun je los kiezen, bijvoorbeeld de Kiezer met de toon van Vraag maar.</span></div>
    <h3>Vragen aan lashymeow</h3><ul>${OPEN.map(q => `<li>${q}</li>`).join('')}</ul>`;

  const toTop = () => { $('view').scrollTop = 0; window.scrollTo(0, 0); };
  const goTo = id => { const el = $(id); if (el) el.scrollIntoView({ block: 'start' }); };
  const bar = () => { $('bar').innerHTML = C[concept].bar(); };
  const route = () => {
    const [c, p = ''] = location.hash.slice(1).split('-');
    concept = C[c] ? c : 'kiezer'; page = ['prijzen', 'info'].includes(p) ? p : '';
    $('app').innerHTML = C[concept][page || 'home']();
    $('tabs').innerHTML = Object.entries(C).map(([k, v]) => `<a href="#${k}" ${k === concept ? 'aria-current="true"' : ''}>${v.name}</a>`).join('');
    $('note').innerHTML = note(C[concept]);
    if (grid) syncGrid();
    $('over').innerHTML = ''; showNote(false); bar(); toTop();
  };
  const showNote = on => { $('note').classList.toggle('on', on); $('why').setAttribute('aria-expanded', on); $('why').textContent = on ? 'Sluit' : 'Uitleg'; };
  const syncGrid = () => document.querySelectorAll('[data-grid]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.grid === '1') === grid));

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-pick],[data-mood],[data-grid],[data-sheet],[data-to],[data-menu],[data-close],[data-en],[data-nl],#why');
    if (!b) { if (e.target.matches('[data-back]')) close(); return; }
    const d = b.dataset;
    if (b.id === 'why') showNote(!$('note').classList.contains('on'));
    else if ('pick' in d) {
      picked = d.pick; bar();
      if ($('pick')) { $('pick').innerHTML = kPick(); $('pick').querySelector(`[data-pick="${picked}"]`).focus({ preventScroll: true }); }
    } else if ('mood' in d) { mood = d.mood; $('mood').innerHTML = vMood(); $('mood').querySelector(`[data-mood="${mood}"]`).focus({ preventScroll: true }); }
    else if ('grid' in d) { grid = d.grid === '1'; $('looks').innerHTML = lLook(); syncGrid(); }
    else if ('sheet' in d) sheet(by(d.sheet));
    else if ('menu' in d) menu();
    else if ('close' in d) close();
    else if ('en' in d) toast('De Engelse teksten volgen bij het bouwen. De knop zit wel al op zijn plek.');
    else if ('to' in d) { e.preventDefault(); if (page) { history.pushState(null, '', '#vraag'); route(); } else $('over').innerHTML = ''; goTo(d.to); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('over').querySelector('.back')) close(); });
  addEventListener('hashchange', route);
  route();
}
