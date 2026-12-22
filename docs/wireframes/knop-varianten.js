// Five looks for the glass booking button, on the real home page. Pick one with the bar under the header.
{
  // bezel: width of the curved edge. bend: strongest shift. curve: higher keeps the bend closer to the edge.
  // frost: blur in the middle, from [start, end] px inside the edge.
  const V = [
    { name: 'Helder', text: 'Licht, doorzichtig glas met donkere tekst', bezel: 20, bend: 34, curve: 2, frost: 5, at: [9, 20] },
    { name: 'Kers', text: 'Egaal dieproze, glanzend als een snoepje', bezel: 16, bend: 30, curve: 2, frost: 6, at: [6, 14] },
    { name: 'Lijst', text: 'Roze knop in een rand van helder glas', bezel: 11, bend: 20, curve: 1.3, frost: 0, at: [9, 10] },
    { name: 'Gel', text: 'Bol en zacht, het licht verzamelt zich onderin', bezel: 32, bend: 40, curve: 1.7, frost: 5, at: [10, 24] },
    { name: 'Melk', text: 'Zacht poederroze matglas met dieproze tekst', bezel: 12, bend: 16, curve: 2, frost: 12, at: [3, 10] },
  ];
  const a = document.getElementById('boek'), kies = document.getElementById('kies'), wat = document.getElementById('wat');
  const can = /Chrom(e|ium)\//.test(navigator.userAgent);
  const box = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  box.setAttribute('aria-hidden', 'true'); box.style.cssText = 'position:absolute;width:0;height:0';
  document.body.append(box);

  const maps = (w, h, r, v) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), im = g.createImageData(w, h), fr = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const px = x + .5 - w / 2, py = y + .5 - h / 2, qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - h / 2 + r;
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy);
      const depth = r - len - Math.min(Math.max(qx, qy), 0);
      const k = Math.min(1, Math.max(0, 1 - depth / v.bezel)) ** v.curve;
      let nx = 0, ny = 0;
      if (len > 0) { nx = ox / len; ny = oy / len; } else if (qx > qy) nx = 1; else ny = 1;
      const i = (y * w + x) * 4, m = Math.min(1, Math.max(0, (depth - v.at[0]) / (v.at[1] - v.at[0])));
      im.data[i] = 127.5 - Math.sign(px) * nx * k * 127; im.data[i + 1] = 127.5 - Math.sign(py) * ny * k * 127;
      im.data[i + 2] = 128; im.data[i + 3] = 255; fr.data[i + 3] = 255 * m * m * (3 - 2 * m);
    }
    return [im, fr].map(d => { g.putImageData(d, 0, 0); return c.toDataURL(); });
  };

  let now = 0, n = 0;
  const lens = () => {
    const v = V[now], w = a.offsetWidth, h = a.offsetHeight;
    if (!can || !w) return;
    const [shift, frost] = maps(w, h, Math.max(14, parseFloat(getComputedStyle(a).borderTopLeftRadius)), v), id = 'glas' + ++n;
    const img = (u, r) => `<feImage href="${u}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="${r}"/>`;
    box.innerHTML = `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
      ${img(shift, 'm')}${img(frost, 'f')}<feGaussianBlur in="SourceGraphic" stdDeviation=".4" result="b"/>
      <feDisplacementMap in="b" in2="m" scale="${v.bend * 2}" xChannelSelector="R" yChannelSelector="G" result="bent"/>
      ${v.frost ? `<feGaussianBlur in="SourceGraphic" stdDeviation="${v.frost}" edgeMode="duplicate"/><feComposite in2="f" operator="in" result="soft"/><feMerge><feMergeNode in="bent"/><feMergeNode in="soft"/></feMerge>` : ''}</filter>`;
    a.style.backdropFilter = `url(#${id}) saturate(1.25)`;
  };
  const show = i => {
    now = i; a.dataset.v = i + 1; wat.textContent = V[i].text;
    [...kies.children].forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    lens();
  };
  kies.innerHTML = V.map((v, i) => `<button aria-pressed="false"><b>${i + 1}</b>${v.name}</button>`).join('');
  kies.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const i = [...kies.children].indexOf(b); show(i); history.replaceState(null, '', '#knop-' + (i + 1)); } });
  document.getElementById('kan').textContent = can
    ? 'Deze browser laat de vervorming langs de randen zien.'
    : 'Let op: deze browser (Safari, of een app op de iPhone) kan de achtergrond niet vervormen, alleen vervagen. Open de pagina in Chrome op een computer voor het volledige effect.';
  const start = +(location.hash.match(/^#knop-([1-5])$/)?.[1] || 1) - 1;
  show(start);
  new ResizeObserver(lens).observe(a);
}
