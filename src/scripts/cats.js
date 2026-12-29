// The cats, on every page: whether they were sent away (kept for this visit), purring, and the wink of the cat in the logo.
export const cats = {
  get away() { try { return sessionStorage.getItem('katten') === 'weg'; } catch { return false; } },
  set away(on) {
    try { if (on) sessionStorage.setItem('katten', 'weg'); else sessionStorage.removeItem('katten'); } catch {}
    document.documentElement.classList.toggle('katten-weg', on);
  },
};

// Starts a CSS animation again by its class, and takes the class off when it is done
const play = (el, name) => {
  el.classList.remove(name);
  void el.getBoundingClientRect();
  el.classList.add(name);
  const all = el.getAnimations({ subtree: true });
  Promise.allSettled(all.map(a => a.finished)).then(r => { if (r.every(x => x.status === 'fulfilled')) el.classList.remove(name); });
};
export const wink = () => play(document.querySelector('.top .logo'), 'wakker');
export const purr = cat => {
  play(cat, 'spint');
  try { navigator.vibrate?.([14, 50, 14, 50, 14]); } catch {}
};
document.addEventListener('click', e => { const cat = e.target.closest('[data-aai]'); if (cat) purr(cat); });

// Once per visit the cat in the logo wakes up for a moment
try {
  if (!sessionStorage.getItem('wakker')) setTimeout(() => { sessionStorage.setItem('wakker', '1'); wink(); }, 2200);
} catch {}
