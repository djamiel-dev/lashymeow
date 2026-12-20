// 3. Kijk me aan. Feeling: confidence. Eight eyes look back at you; the opening is the choice.
{
  let open = '', q = 0;
  const NEE = [
    ['Doet het pijn?', 'Ik werk rustig en haast me niet.'],
    ['Is het slecht voor mijn eigen wimpers?', 'Niet als ze goed gezet worden. Ik kies een gewicht en lengte die jouw wimper aankan.'],
    ['Moet ik al weten welke set ik wil?', 'Boek een consult. We kiezen samen en ik zet je set meteen.'],
    ['Mag er iemand mee?', 'Ik werk vanuit huis. Voor de rust en de veiligheid ontvang ik alleen jou.'],
    ['Krijg ik die €20 terug?', 'Hij gaat wel van de prijs af. En verzetten kan gratis tot 24 uur van tevoren.'],
  ];
  // An optician's chart: every line fills the width, so the letters shrink. fit() sets the sizes.
  const KAART = ['Hoi', 'Ik ben', 'Emily en ik', 'zet wimpers bij', 'mij thuis in Tilburg', '10 minuten lopen vanaf', 'Centraal Station. Het adres', 'stuur ik je binnen 24 uur'];
  const fit = () => document.querySelectorAll('.k3-kaart p').forEach(p => { p.style.fontSize = '20px'; p.style.fontSize = `${20 * p.parentElement.clientWidth * .88 / p.firstChild.offsetWidth}px`; });

  const strip = s => `<button class="oog ${s.id === open ? 'open' : ''}" data-act="kijk" data-id="${s.id}" aria-expanded="${s.id === open}" aria-label="${s.name}, €${s.set[1]}">${foto(s.id, '', s.y)}
    <span class="tekst"><b>${s.name}</b><b>€${s.set[1]}</b><span>${txt(s.d)}</span><span>${dur(s.set[0])}. Bijvullen €${s.w2[1]} of €${s.w3[1]}.</span></span></button>`;
  const nee = () => { const [a, b] = NEE[q]; return `<p class="vraag">${a}</p><button class="nee" data-act="nee" aria-label="Nee. Tik voor de volgende vraag">Nee</button><p class="maar">${b}</p>
    <div class="stand"><span>${NEE.map((_, k) => `<button data-act="vraag" data-n="${k}" aria-label="Vraag ${k + 1}" ${k === q ? 'aria-current="true"' : ''}></button>`).join('')}</span><button class="lnk" data-act="nee">Volgende vraag</button></div>`; };

  C.kijk = {
    name: 'Kijk me aan', feel: 'Zelfvertrouwen',
    idea: 'Het gevoel dat je iemand recht aankijkt en niet meer wegkijkt: acht ogen kijken terug, en degene die jou raakt tik je open.',
    from: [['21st.dev', 'Hover Expand Gallery en Interactive Image Accordion, maar dan staand en met tikken'], ['Hard Sun', 'kiezen, prijs en boekknop in één scherm'], ['Glowbar', 'korte, stellige zinnen die twijfel wegnemen']],
    how: 'Het eerste scherm is de keuze. Tik een blik open, tik nog eens om te sluiten. Daaronder nog twee schermen.',
    gone: 'De boekstappen, reviews en openingstijden. Die gaan naar Info.',
    good: 'Het snelst: in één tik zie je set, prijs en je boekknop. Alle acht sets staan meteen in beeld.',
    mind: 'Stoer en direct, en daardoor het minst zacht. Valt of staat met acht foto\'s in dezelfde stijl.',
    need: ['Een scherpe foto van Anime lashes. Deze is een gok van je Instagram.', 'Bij Volume is het oog dicht. Heb je er ook een waarop het open is?'],
    home: () => { open = ''; q = 0; return `<section class="k3-muur" id="muur">${head()}${SETS.slice(0, 4).map(strip).join('')}
        <div class="midden"><h1><span>${ij('Kijk me aan')}</span><small>Wimperextensions in Tilburg. Tik op een blik.</small></h1></div>${SETS.slice(4).map(strip).join('')}</section>
      <section class="k3-nee" id="neevak" aria-live="polite">${nee()}</section>
      <section class="k3-kaart">${KAART.map(t => `<p><span>${t}</span></p>`).join('')}</section>${foot()}`; },
    menu: () => `<div class="m3">${closeBtn}${[['Prijzen', 'light'], ['Bijvullen', 'custom'], ['Info', 'mega']].map(([p, f]) => `<button data-later="${p}">${foto(f, '', by(f).y)}<b>${ij(p)}</b></button>`).join('')}<div class="rij">${social()}<span>06 33016763</span></div></div>`,
    mount() { fit(); document.fonts?.ready.then(fit); },
    on: {
      kijk(el) {
        const id = el.dataset.id; open = open === id ? '' : id;
        if (open) choose(id);
        $('muur').classList.toggle('kiest', !!open);
        $('muur').querySelectorAll('.oog').forEach(b => { const o = b.dataset.id === open; b.classList.toggle('open', o); b.setAttribute('aria-expanded', o); });
      },
      nee() { q = (q + 1) % NEE.length; $('neevak').innerHTML = nee(); $('neevak').querySelector('.nee').focus({ preventScroll: true }); },
      vraag(el) { q = +el.dataset.n; $('neevak').innerHTML = nee(); },
    },
  };
}
