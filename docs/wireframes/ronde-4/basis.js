// Shared helpers for the five concepts. Each concept file adds itself to C and is drawn by start.js.
// A concept: { name, feel, idea, from, how, gone, good, mind, need, home(), menu(), on: { action(el) {} }, mount() }
const C = {};
const S = { pick: 'light', picked: false };          // chosen set; picked = the visitor really chose it

const $ = id => document.getElementById(id);
const by = id => STYLES.find(s => s.id === id);
const SETS = ORDER.map(by);
const txt = s => s.replace(/\[\[(.+?)\]\]/g, '<mark>$1</mark>').replace(/\{\{(.+?)\}\}/g, '<span class="gap">$1</span>');
const ext = (href, label, cls = 'lnk') => `<a class="${cls}" href="${href}" target="_blank" rel="noopener">${label}</a>`;
const foto = (id, alt = '', y = '') => `<img class="ph" src="foto/${id}.jpg" alt="${alt}" draggable="false"${y !== '' ? ` style="object-position:50% ${y}%"` : ''}>`;
const setFoto = (s, y = '') => foto(s.id, 'Oog met ' + s.name, y);
const rest = s => s.set[1] - 20;

// Header: burger left, logo in the middle (or left out), NL/EN right.
const head = (cls = '', logo = true) => `<header class="head ${cls}">
  <button class="burger" data-menu aria-label="Menu"><i></i><i></i></button>
  ${logo ? '<span class="logo">lashymeow</span>' : '<span></span>'}
  <span class="lang" role="group" aria-label="Taal"><button aria-pressed="true">NL</button><button aria-pressed="false" data-en>EN</button></span></header>`;
const closeBtn = '<button class="close" data-close aria-label="Sluit menu"><i></i><i></i></button>';

// Tight capitals turn IJ into a U, so the pair gets its own spacing
const ij = t => t.replace(/(i)(j)/gi, '<i class="ij">$1</i>$2');
const PAGES = [['Prijzen', 'alle sets, vanaf €45'], ['Bijvullen', 'binnen 3 weken, vanaf €20'], ['Info', 'aanbetaling, voorbereiding, aftercare']];
const social = () => `${ext(WA, 'WhatsApp')}${ext(IG, 'Instagram')}${ext(TT, 'TikTok')}`;
const foot = (cls = '') => `<footer class="foot ${cls}"><p><b>lashymeow</b><br>Wimperextensions in Tilburg<br>06 33016763</p><p class="soc">${social()}</p><p class="gap">KvK-nummer en privacyverklaring</p></footer>`;

// Fixed booking bar. Opens the Setmore calendar, with the chosen set ready if there is one.
const bar = () => {
  const s = by(S.pick);
  $('bar').innerHTML = S.picked
    ? ext(slot(s.ids.set), `<span>Vrije tijden</span><span>${s.name}, €${s.set[1]}</span>`, 'book')
    : ext(BOOK + 'book', '<span>Bekijk vrije tijden</span><span>vanaf €45</span>', 'book');
};
const choose = id => { S.pick = id; S.picked = true; bar(); };

let toastTimer = 0;
const toast = msg => { clearTimeout(toastTimer); $('toast').textContent = msg; $('toast').classList.add('on'); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 3400); };
const later = p => toast(`${p} werk ik uit zodra je een concept hebt gekozen.`);
