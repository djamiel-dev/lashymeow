// There is one booking button, and it is always the button you need now. It floats at the bottom of the screen, until the page
// has a booking button of its own (.ligplaats): there it comes to lie on that one, takes over its words and scrolls along.
// Further on it lets go and floats again. So there are never two of them in the same place.
// At the cards on the home it is split in three: previous, price and details, next.
// When the menu opens it comes along, on top of the panel, and melts into the last word of the list there: the letters are of the same glass. In the sheet with details of a set it
// stays split in three: previous, book this set, next.
// The element itself moves from place to place, so the browser does all the scrolling. Base.astro puts this file inline at the
// end of the page, so a page that opens halfway starts right. Two numbers, and frame.css and glass.js follow them:
// --deel from 0 (whole) to 1 (split in three), --naam from 0 (its own words) to 1 (those of the button it lies on).
// The words change under a band of light that sweeps across the glass: the old ones in front of it, the new ones behind it.
{
  const boek = document.getElementById('boek'), site = document.querySelector('.site');
  const link = boek.querySelector('a.boek-in'), parts = boek.querySelector('.pijlen'), name = boek.querySelector('.boek-naam');
  const more = boek.querySelector('.meer'), book = boek.querySelector('.boek-set');
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), css = getComputedStyle(document.documentElement);
  const soft = (from, to, x) => { x = Math.min(1, Math.max(0, (x - from) / (to - from))); return x * x * (3 - 2 * x); };
  // Where it lets go: how high the place is on the screen, 0 is the top. Coming back takes a little more, so it never flickers
  const CARDS = .66, OTHERS = .5, MORE = .05;
  const HEIGHT = boek.offsetHeight, own = link.textContent, ms = v => parseFloat(v) * (/\dms\s*$/.test(v) ? 1 : 1000), time = k => ms(css.getPropertyValue(k));   // see time.js

  const places = [...document.querySelectorAll('.ligplaats')].map(el => {
    const own = el.querySelector('.roze'), row = el.closest('details');
    // A button can hold two texts, one of them hidden (the cats)
    return { el, row, own, get words() { return own && [...own.childNodes].filter(n => !n.hidden).map(n => n.textContent).join('').trim(); }, ready: !row || row.open, line: OTHERS };
  });
  // Two places that lie over the page
  const MENU = { el: document.querySelector('.menu-plek'), over: true, big: true };
  MENU.own = MENU.el.querySelector('b'); MENU.words = MENU.own.textContent;
  const SHEET = { el: document.querySelector('.sh-plek'), over: true, cut: true, words: '' };
  let at = places.find(p => p.el.contains(boek)) ?? null;       // the place it is in, or null while it floats
  let split = +!!at, named = 0, slim = 0, big = false, wasBig = false, flight, frame = 0, last = scrollY, reach = 0;

  const shape = (s, n, i) => {
    split = s; named = n; slim = i;
    boek.style.setProperty('--smal', `${i.toFixed(2)}px`);
    boek.classList.toggle('smal', i > 0);
    boek.style.setProperty('--deel', s.toFixed(4));
    boek.style.setProperty('--naam', n.toFixed(4));
    boek.classList.toggle('gedeeld', s > 0);
    // Where the light is, in px from the middle; it starts and ends just outside the button
    const light = (n * 2 - 1) * reach, busy = n > 0 && n < 1;
    boek.style.setProperty('--licht', `${light.toFixed(1)}px`);
    boek.classList.toggle('glans', busy);
    // The size of the words in the sheet; on the way out until the light has passed
    boek.classList.toggle('in-blad', !!at?.cut || busy && boek.classList.contains('in-blad'));
    // In the menu the glass has the shape of the word: behind the light on the way in, in front of it on the way out
    const word = wasBig ? -1 : +big;
    boek.classList.toggle('letters', word > 0 && n > 0 || word < 0 && n < 1);
    boek.glass?.show(s, light, busy ? soft(0, .12, Math.min(n, 1 - n)) : 0, i, word);
  };
  const height = p => { const box = p.el.getBoundingClientRect(); return (box.top + box.height / 2) / innerHeight; };
  // A button in the page is only seen, as a quiet outline, while it waits for the glass one that still lies on another button.
  // Once the glass has been there and let go, nothing stays behind. It keeps its looks until the glass has landed
  const waits = p => !!at && !at.over && height(p) > OTHERS;
  const empty = landed => {
    for (const p of places) if (p !== at) p.el.classList.toggle('leeg', !waits(p)); else if (landed) p.el.classList.add('leeg');
  };
  let low = 12;                                // room under the button while it floats, with the edge of the phone
  let lifted = false, landed;                  // on its way from the menu or the sheet to the page; landed tells frame.js that it is there
  const attach = to => {
    const home = to ? to.el : site;
    // moveBefore keeps focus and a finger that is still on the button; not every browser has it
    if (home.moveBefore) home.moveBefore(boek, null); else home.append(boek);
  };
  const land = () => { lifted = false; landed?.(); landed = null; };
  const move = (to, smooth) => {
    if (calm.matches) smooth = false;
    const { top: from, left: side } = boek.getBoundingClientRect(), s0 = split, i0 = slim;
    let n0 = named;
    const s1 = +!!(to && (to.cut || !to.words && !to.over)), n1 = +!!to?.words;
    flight?.cancel(); cancelAnimationFrame(frame); flight = null;
    boek.style.translate = '';
    const quick = to?.cut || at?.cut;          // the sheet opens faster than the menu, and the button keeps up
    // Out of the menu it stays on top of the panel until it has arrived, and only then goes into the page
    const lift = smooth && !to?.over && (lifted || !!at?.over);
    if (at && !to?.over) at.line = OTHERS;
    at = to;
    if (lift) lifted = true; else { attach(to); land(); }
    link.inert = !!to && to !== MENU;
    if (parts) { parts.inert = !s1; more.inert = !!to?.cut; book.inert = !to?.cut; }
    reach = boek.offsetWidth / 2 + 60;
    const i1 = to?.own ? Math.max(0, (boek.offsetWidth - to.el.offsetWidth) / 2) : 0;   // a narrower place, such as the box of the cats
    // From one name to another: the old one takes the place of its own words, so the light can sweep once more
    const swap = n1 && n0 > .5 && name.textContent !== to.words;
    link.firstElementChild.textContent = swap ? name.textContent : own.trim();
    boek.classList.toggle('wissel', !!swap);
    if (swap) n0 = 0;
    // In the menu the words are as big as the list; words keep their size until the light has passed
    wasBig = !!swap && big;
    boek.classList.toggle('was-groot', wasBig);
    if (n1) { name.textContent = to.words; big = !!to.big; }
    boek.classList.toggle('groot', big);
    boek.style.removeProperty('--dof');
    if (!smooth) { shape(s1, n1, i1); empty(true); return; }
    empty(false);
    // From where it was to its new place, also when it turns around halfway
    // The page may scroll under a button that comes out of the menu, so there the end is looked up in every frame
    const { top: base, left: edge } = boek.getBoundingClientRect(), end = () => to ? to.el.getBoundingClientRect().top : innerHeight - low - HEIGHT;
    // Sideways only to and from the menu: everywhere else it is in the middle
    const across = () => { const r = (to?.el ?? site).getBoundingClientRect(); return r.left + (r.width - boek.offsetWidth) / 2; };
    const way = from - (lift ? end() : base), trip = time(quick ? '--venster' : '--reis');
    // The light comes when the button is nearly there, so you see it; at once when there is no way to go, or on the way back
    const wait = n1 && Math.abs(way) > HEIGHT / 2 ? trip * .45 : 0, sweep = time('--glans') * (big || wasBig ? 1.3 : 1) * Math.abs(n1 - n0), start = performance.now();
    flight = boek.animate(lift ? null : [{ translate: `${side - edge}px ${way}px` }, { translate: '0 0' }],
      { duration: trip, easing: css.getPropertyValue('--lidslag') || 'ease-in-out' });
    const now = flight, step = () => {
      if (flight !== now) return;
      const p = now.playState === 'finished' ? 1 : Math.min(1, now.currentTime / trip);
      // Melts together on the way out, and only splits once it is nearly there
      const s = s0 + (s1 - s0) * (s1 ? soft(.3, 1, p) : soft(0, .75, p));
      const q = sweep ? Math.min(1, Math.max(0, (performance.now() - start - wait) / sweep)) : 1;
      // The place in the menu is too narrow for the old words, so they fade while it shrinks
      if (to === MENU) boek.style.setProperty('--dof', soft(0, .4, p).toFixed(3));
      shape(s, n0 + (n1 - n0) * q, i0 + (i1 - i0) * soft(0, 1, p));
      if (lifted) {
        const t = now.effect.getComputedTiming().progress ?? 1;
        if (p < 1) boek.style.translate = `${side + (across() - side) * t - edge}px ${from + (end() - from) * t - base}px`;
        else { boek.style.translate = ''; attach(to); land(); }
      }
      if (p === 1) empty(true);
      if (p < 1 || q < 1) frame = requestAnimationFrame(step); else { flight = null; look(true); }
    };
    step();
  };

  const fits = (p, here) => {
    if (!p.ready) return false;
    const high = height(p);
    if (!p.words) return high > CARDS + (here ? 0 : MORE);
    // From below it meets the floating button at exactly the same height, so the page simply takes it along
    return high > p.line + (here ? 0 : MORE) && p.el.getBoundingClientRect().top <= innerHeight - low - HEIGHT + (here ? 6 : 0);
  };
  // You just opened this row, so the button comes even above the middle, unless it is under the header. It stays for a short scroll
  const opened = p => {
    p.ready = p.row.open; p.line = Math.min(OTHERS, Math.max(.09, height(p) - .12));
    if (at !== p && fits(p)) move(p, true); else look(true);
    if (at !== p) p.line = OTHERS;
  };
  const look = smooth => {
    if (at?.over) return;
    if (lifted) smooth = true;
    if (!at && !lifted) low = parseFloat(getComputedStyle(boek).bottom) || 12;
    const to = at && fits(at, true) ? at : places.filter(p => p !== at && fits(p)).pop() ?? null;
    if (to !== at) move(to, smooth); else if (!flight) empty(true);
  };

  addEventListener('scroll', () => {
    const jump = Math.abs(scrollY - last) > innerHeight / 2;      // a link or the browser put you here: no journey
    last = scrollY;
    look(!jump);
  }, { passive: true });
  addEventListener('resize', () => { if (at?.own && !flight) move(at, false); look(false); });
  // Rows that open: it comes once the row is open, and leaves just before the row closes
  for (const p of places) if (p.row) {
    p.row.querySelector('summary').addEventListener('click', () => { if (p.row.open) { p.ready = false; if (at === p) look(true); } });
    p.row.addEventListener('toggle', () => {
      if (!p.row.open) p.ready = false;
      else if (!p.ready) { setTimeout(() => opened(p), calm.matches ? 0 : time('--venster')); return; }
      look(true);
    });
  }
  // The words of a button change while it lies there: the light sweeps once more
  for (const p of places) if (p.own) new MutationObserver(() => { if (at === p && name.textContent !== p.words) move(p, true); })
    .observe(p.own, { subtree: true, attributeFilter: ['hidden'] });
  // For frame.js and sheet.js: something opens over the page, or closes. Back it goes to where it was, if that place is still there
  let back = null;
  boek.dock = {
    landed: null,
    menu: (open, smooth) => over(open && MENU, smooth),
    // set: { book, href } of the set on show, also when that changes; null when the sheet closes
    sheet(set) {
      if (set) { SHEET.words = book.textContent = set.book; book.href = set.href; }
      return over(set && SHEET, true);
    },
  };
  function over(spot, smooth = true) {
    if (spot) { if (!at?.over) back = at; if (at !== spot || name.textContent !== spot.words) move(spot, smooth); return; }
    if (!at?.over) return lifted && !smooth ? move(at, false) : undefined;
    const done = new Promise(r => { landed = r; });
    move(back && fits(back, true) ? back : places.filter(p => fits(p)).pop() ?? null, smooth);
    return done;
  }
  shape(split, 0, 0);
  empty(true);
  look(false);
  // This page was chosen in the menu: the button starts on top of the panel too
  if (document.documentElement.classList.contains('lid-op')) { boek.dock.menu(true, false); boek.dock.landed = boek.dock.menu(false); }
}
