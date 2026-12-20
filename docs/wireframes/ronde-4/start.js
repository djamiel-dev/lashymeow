// Review shell: start screen with the feelings, switching between concepts, menu and shared clicks.
{
  const KEYS = Object.keys(C);
  let now = '';

  const GEVOEL = {
    klaar: 'Wakker worden en er al goed uitzien, zonder mascara en zonder gedoe.',
    dicht: 'Ruim twee uur liggen met je ogen dicht. Niemand die iets van je wil.',
    kijk: 'Iemand recht aankijken en niet wegkijken.',
    verliefd: 'Een foto zien en denken: die wil ik.',
    vanavond: 'Je klaarmaken voor iets leuks, en dan wekenlang klaar zijn.',
  };
  const BEELD = { klaar: ['schuin', 45], dicht: ['dicht', 50], kijk: ['light', 58], verliefd: ['butterfly', 47], vanavond: ['avond', 50] };

  const start = () => `<div class="s-in"><h1>Waarom neem je lashes?</h1>
    <p class="s-lead">Bijna niemand wil wimpers om de wimpers. Het gaat om hoe je je erdoor voelt. Elk concept begint bij één van die gevoelens, en helpt daarna pas met kiezen, prijs en boeken.</p>
    <div class="s-rij">${KEYS.map((k, i) => `<a href="#${k}" class="s-kaart">${foto(BEELD[k][0], '', BEELD[k][1])}<h2>${i + 1}. ${C[k].name}</h2><b>${C[k].feel}</b><p>${C[k].idea}</p></a>`).join('')}</div>
    <div class="s-onder"><section><h2>Mijn voorkeur: Vanavond</h2><p>Het heeft het sterkste eerste scherm, ligt het dichtst bij moodboard 4 en maakt van haar regels iets leuks. Alleen kiezen gaat er minder snel. Daarom zou ik de muur met ogen uit Kijk me aan overnemen als manier om een set te kiezen.</p><p>Tweede keus is Ogen dicht. Dat roept het meeste gevoel op, maar je moet vier keer tikken voor je een prijs ziet.</p></section>
    <section><h2>Zo lees je ze</h2><ul><li>Alleen de home en het menu werken. Prijzen, Bijvullen en Info volgen na je keuze.</li><li>Roze knoppen openen haar echte agenda op Setmore. Boek niets bij het testen.</li><li><mark>Stippellijn</mark> is tekst die Emily moet controleren. Een vak met stippelrand moet ze nog aanleveren.</li><li>Alle foto's zijn haar eigen werk, overgenomen van haar Setmore-pagina. Voor de echte site zijn de originelen nodig.</li></ul></section>
    <section><h2>Wat is er fijn aan lashes?</h2><ul>${KEYS.map(k => `<li><b>${C[k].feel}.</b> ${GEVOEL[k]}</li>`).join('')}</ul><p>Dit komt vooral uit haar eigen reviews en antwoorden, en uit <a href="https://www.bustle.com/p/why-these-asian-women-will-never-stop-getting-eyelash-extensions-8336506" target="_blank" rel="noopener">interviews met vrouwen die lashes dragen</a> (zelfvertrouwen, verzorgd voelen, tijd voor jezelf, geen mascara). In <a href="https://scratchmagazine.co.uk/news/nouveau-lashes-survey-reveals-client-lash-habits" target="_blank" rel="noopener">een peiling van een wimpermerk</a> noemde de helft zelfvertrouwen. Echt onderzoek heb ik niet gevonden, dus vraag Emily welke van de vijf ze het vaakst hoort.</p></section></div></div>`;

  const lijst = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const note = k => { const c = C[k]; return `<h2>${c.name}</h2><p class="gev">${c.feel}</p><p>${c.idea}</p>
    <h3>Zo kom je erdoorheen</h3><p>${c.how}</p><h3>Sterk</h3><p>${c.good}</p><h3>Let op</h3><p>${c.mind}</p>
    <h3>Meegenomen van</h3>${lijst(c.from.map(([a, b]) => `<b>${a}:</b> ${b}`))}<h3>Staat niet meer op de home</h3><p>${c.gone}</p><h3>Vragen aan Emily</h3>${lijst(c.need)}`; };

  const showNote = on => { $('note').classList.toggle('on', on); $('why').setAttribute('aria-expanded', on); $('why').textContent = on ? 'Sluit' : 'Uitleg'; };
  const openMenu = () => { const m = $('menu'); m.innerHTML = C[now].menu(); m.hidden = false; $('view').inert = $('bar').inert = true; m.querySelector('.close').focus({ preventScroll: true }); };
  window.closeMenu = () => { if ($('menu').hidden) return; $('menu').hidden = true; $('menu').innerHTML = ''; $('view').inert = $('bar').inert = false; $('view').querySelector('[data-menu]')?.focus({ preventScroll: true }); };

  const route = () => {
    const k = location.hash.slice(1); closeMenu(); C[now]?.leave?.(); $('toast').classList.remove('on'); showNote(false);
    now = C[k] ? k : ''; S.pick = 'light'; S.picked = false;
    document.body.dataset.c = now || 'start';
    $('tabs').innerHTML = `<a href="#start" ${now ? '' : 'aria-current="page"'}>Start</a>` + KEYS.map((x, i) => `<a href="#${x}" aria-label="${i + 1}, ${C[x].name}" ${x === now ? 'aria-current="page"' : ''}><b>${i + 1}</b><span>${C[x].name}</span></a>`).join('');
    $('start').innerHTML = now ? '' : start();
    $('note').innerHTML = now ? note(now) : '';
    $('view').innerHTML = now ? C[now].home() : '';
    if (now) { bar(); C[now].mount?.(); }
    $('view').scrollTop = 0; scrollTo(0, 0);
  };

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act],[data-menu],[data-close],[data-later],[data-en],#why'); if (!b) return;
    const d = b.dataset;
    if (b.id === 'why') showNote(!$('note').classList.contains('on'));
    else if ('menu' in d) openMenu();
    else if ('close' in d) closeMenu();
    else if (d.later) later(d.later);
    else if ('en' in d) toast('Engels volgt bij het bouwen. De knop zit al op zijn plek.');
    else C[now]?.on[d.act]?.(b);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu();
    else if (now && $('menu').hidden && e.target.type !== 'range') C[now].key?.(e.key);
  });
  addEventListener('hashchange', route);
  route();
}
