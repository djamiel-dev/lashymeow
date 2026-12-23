const raster = document.getElementById('raster'), kies = document.getElementById('kies');
raster.innerHTML = STYLES.map(s => `<img src="foto/${s.id}.jpg" alt="${s.name}" style="object-position:50% ${s.y}%">`).join('') + '<a data-consult target="_blank" rel="noopener" aria-label="Boek een consult">?</a>';
document.querySelectorAll('[data-consult]').forEach(a => { a.href = slot(CONSULT); });
const show = n => {
  for (let i = 1; i <= 3; i++) { document.getElementById('v' + i).hidden = i !== n; kies.children[i - 1].setAttribute('aria-pressed', i === n); }
  history.replaceState(null, '', '#' + n);
};
kies.innerHTML = ['Negende vakje', 'Grote foto', 'Vraagteken'].map((t, i) => `<button><b>${i + 1}</b>${t}</button>`).join('');
kies.onclick = e => { const b = e.target.closest('button'); if (b) show([...kies.children].indexOf(b) + 1); };
show(+location.hash.slice(1) || 1);
