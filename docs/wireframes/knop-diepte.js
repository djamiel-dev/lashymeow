// Three attempts at real depth for the pink glass booking button. The glass is drawn once, pixel by pixel, as a 3D
// shape under studio light, so it looks the same in every browser. Chromium also bends the page behind it.
{
  const V = [
    { name: 'Nu', text: 'De huidige knop, om mee te vergelijken' },
    { name: 'Kern', text: 'Roze kern in een schil van helder glas', r: 14, shell: 6, bevel: 11, slab: 0, sheen: .36, lens: [11, 18, 1.5], mat: [8, 12] },
    { name: 'Blok', text: 'Eén massief blok, je ziet de dikte aan de onderkant', r: 11, shell: 0, bevel: 9, slab: 7, sheen: .26, lens: [14, 20, 2], mat: [4, 12] },
    { name: 'Lens', text: 'Bol geslepen, met grote zachte spiegelingen', r: 14, shell: 0, bevel: 22, slab: 0, sheen: .3, lens: [24, 30, 1.8], mat: [8, 20] },
  ];
  const M = 34;                                                    // room around the button for shadow and light
  const a = document.getElementById('boek'), kies = document.getElementById('kies'), wat = document.getElementById('wat');
  const glas = document.getElementById('glas');
  const cl = (x, l = 0, h = 1) => Math.min(h, Math.max(l, x)), ss = (l, h, x) => { x = cl((x - l) / (h - l)); return x * x * (3 - 2 * x); };
  const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  // Signed distance to a rounded box plus the direction pointing out of it
  const sd = (x, y, hw, hh, r) => {
    const qx = Math.abs(x) - hw + r, qy = Math.abs(y) - hh + r, ox = Math.max(qx, 0), oy = Math.max(qy, 0), l = Math.hypot(ox, oy);
    let nx = 0, ny = 0; if (l > 0) { nx = ox / l; ny = oy / l; } else if (qx > qy) nx = 1; else ny = 1;
    return [l + Math.min(Math.max(qx, qy), 0) - r, nx * Math.sign(x), ny * Math.sign(y)];
  };

  const paint = v => {
    const w = a.offsetWidth, h = a.offsetHeight, s = Math.min(devicePixelRatio || 1, 3), W = Math.round((w + 2 * M) * s), H = Math.round((h + 2 * M) * s);
    glas.width = W; glas.height = H;
    const g = glas.getContext('2d'), im = g.createImageData(W, H), D = im.data, hw = w / 2, hh = h / 2, fh = hh - v.slab / 2;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = (i + .5) / s - M - hw, y = (j + .5) / s - M - hh, u = cl(x / w + .5);
      const [d] = sd(x, y, hw, hh, v.r), cov = cl(.5 - d * s);
      let c = [0, 0, 0], al = 0;
      const over = (q, k) => { if (k <= 0) return; k = cl(k); const n = k + al * (1 - k); c = mix(c, q, n ? k / n : 0); al = n; };

      if (cov < 1) {                                               // on the page: shadow, and pink light that came through
        const f = 1 - cov, d1 = Math.max(sd(x - 1, y - 9, hw - 7, hh - 4, v.r)[0], 0), d2 = Math.max(sd(x, y - 2, hw - 1, hh - 1, v.r)[0], 0);
        over([84, 30, 44], .42 * Math.exp(-((d1 / 11) ** 2)) * f);
        over([84, 30, 44], .28 * Math.exp(-((d2 / 3) ** 2)) * f);
        const low = ss(hh * .1, hh, y), d3 = Math.max(sd(x - 3, y - 7, hw - 8, hh - 5, v.r)[0], 0);
        over([240, 106, 134], .62 * Math.exp(-((d3 / 8) ** 2)) * low * (.35 + .65 * u) * f);
        const hx = (x - hw + 44) / 40, hy = (y - hh - 3) / 7;      // the brightest spot, bottom right
        over([255, 190, 168], .7 * Math.exp(-hx * hx - hy * hy) * f);
      }
      if (cov > 0) {
        let q = c, qa = al; c = [0, 0, 0]; al = 0;
        const df = sd(x, y + v.slab / 2, hw, fh, v.r)[0], face = v.slab ? cl(.5 - df * s) : 1, e = -df;
        const yy = (y + v.slab / 2) / fh;                          // -1 top of the face, 1 bottom
        if (face < 1) {                                            // side of the block: dark, with light escaping
          const k = (y - fh + v.slab / 2) / v.slab;
          over([118, 26, 50], .95);
          over([255, 150, 160], .75 * ss(.35, .8, k) * (.35 + .65 * Math.exp(-(((u - .72) / .3) ** 2))));
          over([255, 214, 190], .8 * Math.exp(-(((u - .9) / .07) ** 2)) * ss(.2, .7, k));
          c = c.slice();
        }
        // The pink itself: same tint as now, deeper at the top, lit from within at the bottom
        const dc = v.shell ? sd(x, y, hw - v.shell, hh - v.shell, v.r - v.shell + 1)[0] : df, core = v.shell ? cl(.5 - dc * s) : face, ce = -dc;
        if (v.shell) {                                             // clear outer glass: a breath of pink, darker where it is steep
          over([244, 176, 186], .2 + .3 * ss(-.2, 1, yy));
          over([112, 34, 56], .34 * ss(2.6, .8, Math.abs(e - 2.4)) * (1 - .5 * ss(0, 1, yy)));
          over([255, 122, 146], .5 * ss(3.2, 0, Math.abs(e - v.shell)) * ss(-.1, 1, yy));
        }
        let t = mix([150, 38, 66], [168, 54, 82], ss(-1, .1, yy));
        t = mix(t, [214, 84, 110], ss(.25, 1, yy) * (.55 + .45 * u));
        t = mix(t, [255, 158, 152], ss(9, 0, ce) * ss(.3, 1, yy) * (.35 + .65 * u) * .8);
        t = mix(t, [196, 66, 94], .7 * ss(16, 0, ce) * ss(.4, 1, Math.abs(x) / hw));
        over(t, .89 * core);
        if (v.shell) { over([92, 16, 38], .3 * ss(1.6, 0, Math.abs(ce)) * ss(.3, -.6, yy)); over([255, 206, 206], .75 * ss(1.1, 0, Math.abs(ce - .3)) * ss(.1, .9, yy)); }

        // Curved edge: tilt of the surface, then what it mirrors
        const [dn, nx, ny] = sd(x, y + v.slab / 2, hw, fh, Math.max(v.r, v.bevel + 2));   // rounder, so reflections run smoothly through the corners
        const b = cl(1 + dn / v.bevel), nz = Math.sqrt(1 - b * b), R = 2 * nz * b, up = -ny * R, left = -nx * R;
        const box = z => ss(.42, .56, z) * (1 - ss(.9, .985, z));
        const ends = .55 + .45 * Math.exp(-(((u - .16) / .2) ** 2)) + .25 * Math.exp(-(((u - .9) / .1) ** 2));
        const thin = v.bevel > 20 ? .5 : .8;
        over([255, 250, 249], thin * box(up * .94 + left * .34) * ends * face);
        over([255, 226, 222], .55 * ss(.72, .95, -up * .9 - left * .4) * (.4 + .6 * u) * face);
        over([255, 244, 243], .75 * ss(1.7, .3, e) * (.45 + .55 * Math.abs(ny * .8 + nx * .3)) * face);   // glancing light on the very edge
        over([90, 14, 36], .2 * ss(1.4, 0, Math.abs(e - 2.6)) * face);

        // Window of light on the top face, with a crisp curved lower side
        const ins = v.shell ? v.shell + 1.5 : 3.5, se = e - ins, low = -.12 - .42 * (Math.abs(u - .5) * 2) ** 2.2 * -1 - .34;
        const win = cl(se * s * .7) * cl((low - yy) * fh * s * .5);
        over([255, 196, 206], v.sheen * win * (.35 + .65 * ss(low, -1, yy)) * (.75 + .25 * Math.cos((u - .12) * 5)) * face);

        const ga = al * cov; al = ga + qa * (1 - ga); c = al ? mix(q, c, ga / al) : c;
        if (qa === 0) al = ga;
      }
      const o = (j * W + i) * 4; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = al * 255;
    }
    g.putImageData(im, 0, 0);
  };

  const can = /Chrom(e|ium)\//.test(navigator.userAgent), box = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  box.setAttribute('aria-hidden', 'true'); box.style.cssText = 'position:absolute;width:0;height:0'; document.body.append(box);
  let n = 0;
  const lens = v => {
    if (!can) return;
    const w = a.offsetWidth, h = a.offsetHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
    const [B, bend, pow] = v.lens || [12, 16, 2], mat = v.mat || [3, 10], r = Math.max(14, v.r || 10);
    const g = c.getContext('2d'), im = g.createImageData(w, h), fr = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const [d, nx, ny] = sd(x + .5 - w / 2, y + .5 - h / 2, w / 2, h / 2, r), k = cl(1 + d / B) ** pow, i = (y * w + x) * 4;
      im.data[i] = 127.5 - nx * k * 127; im.data[i + 1] = 127.5 - ny * k * 127; im.data[i + 2] = 128; im.data[i + 3] = 255;
      fr.data[i + 3] = 255 * ss(mat[0], mat[1], -d);
    }
    const [m, f] = [im, fr].map(d => { g.putImageData(d, 0, 0); return c.toDataURL(); }), id = 'glas' + ++n;
    const img = (q, z) => `<feImage href="${q}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="${z}"/>`;
    box.innerHTML = `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">${img(m, 'm')}${img(f, 'f')}
      <feDisplacementMap in="SourceGraphic" in2="m" scale="${bend * 2}" xChannelSelector="R" yChannelSelector="G" result="bent"/>
      <feGaussianBlur in="SourceGraphic" stdDeviation="10" edgeMode="duplicate"/><feComposite in2="f" operator="in" result="soft"/><feMerge><feMergeNode in="bent"/><feMergeNode in="soft"/></feMerge></filter>`;
    a.style.backdropFilter = `url(#${id}) saturate(1.25)`;
  };

  let now = 0;
  const draw = () => { const v = V[now]; if (!a.offsetWidth) return; if (now) paint(v); lens(v); };
  const show = i => {
    now = i; a.classList.toggle('diep', i > 0); a.style.setProperty('--r', (V[i].r || 10) + 'px'); a.style.setProperty('--op', (V[i].slab || 0) + 'px');
    wat.textContent = V[i].text; [...kies.children].forEach((b, j) => b.setAttribute('aria-pressed', j === i)); draw();
  };
  kies.innerHTML = V.map((v, i) => `<button aria-pressed="false"><b>${i || '·'}</b>${v.name}</button>`).join('');
  kies.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const i = [...kies.children].indexOf(b); show(i); history.replaceState(null, '', '#poging-' + i); } });
  show(+(location.hash.match(/^#poging-([0-3])$/)?.[1] ?? 1));
  new ResizeObserver(draw).observe(a);
}
