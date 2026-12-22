// Pink glass booking button ("Lens"). The glass is drawn once on a canvas, pixel by pixel, as a rounded 3D shape under
// studio light, so it looks the same in every browser. Nothing moves and nothing is drawn outside the button.
// Chromium browsers also bend the page behind the glass; others, such as Safari on iPhone, blur it (see stijl.css).
{
  const BEVEL = 22;                            // width of the curved edge in px
  const BEND = 30;                             // strongest shift of the page behind the edge in px
  const a = document.getElementById('boek'), glas = document.getElementById('glas');
  const cl = (x, l = 0, h = 1) => Math.min(h, Math.max(l, x));
  const ss = (l, h, x) => { x = cl((x - l) / (h - l)); return x * x * (3 - 2 * x); };
  const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
  // Signed distance to a rounded box (negative inside), plus the direction pointing out of it
  const sd = (x, y, hw, hh, r) => {
    const qx = Math.abs(x) - hw + r, qy = Math.abs(y) - hh + r, ox = Math.max(qx, 0), oy = Math.max(qy, 0), l = Math.hypot(ox, oy);
    let nx = 0, ny = 0; if (l > 0) { nx = ox / l; ny = oy / l; } else if (qx > qy) nx = 1; else ny = 1;
    return [l + Math.min(Math.max(qx, qy), 0) - r, nx * Math.sign(x), ny * Math.sign(y)];
  };

  const paint = (w, h, r) => {
    const s = Math.min(devicePixelRatio || 1, 3), W = Math.round(w * s), H = Math.round(h * s), hw = w / 2, hh = h / 2;
    glas.width = W; glas.height = H;
    const g = glas.getContext('2d'), im = g.createImageData(W, H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = (i + .5) / s - hw, y = (j + .5) / s - hh, u = x / w + .5, v = y / hh;      // u: 0 left to 1 right, v: -1 top to 1 bottom
      const d = sd(x, y, hw, hh, r)[0], e = -d, cov = cl(.5 - d * s);
      if (!cov) continue;
      let c = [0, 0, 0], al = 0;
      const over = (q, k) => { k = cl(k); if (!k) return; const n = k + al * (1 - k); c = mix(c, q, k / n); al = n; };

      // The pink: deeper at the top, lit from within at the bottom and the sides
      let t = mix([150, 38, 66], [168, 54, 82], ss(-1, .1, v));
      t = mix(t, [214, 84, 110], ss(.25, 1, v) * (.55 + .45 * u));
      t = mix(t, [255, 158, 152], ss(9, 0, e) * ss(.3, 1, v) * (.35 + .65 * u) * .8);
      t = mix(t, [196, 66, 94], .7 * ss(16, 0, e) * ss(.4, 1, Math.abs(x) / hw));
      over(t, .89);

      // The curved edge: how far the surface tilts, and which light it mirrors
      const [dn, nx, ny] = sd(x, y, hw, hh, BEVEL + 2);        // rounder, so reflections run smoothly through the corners
      const b = cl(1 + dn / BEVEL), R = 2 * Math.sqrt(1 - b * b) * b, up = -ny * R, left = -nx * R, top = up * .94 + left * .34;
      const ends = .55 + .45 * Math.exp(-(((u - .16) / .2) ** 2)) + .25 * Math.exp(-(((u - .9) / .1) ** 2));
      over([255, 250, 249], .5 * ss(.42, .56, top) * (1 - ss(.9, .985, top)) * ends);
      over([255, 226, 222], .55 * ss(.72, .95, -up * .9 - left * .4) * (.4 + .6 * u));
      over([255, 244, 243], .75 * ss(1.7, .3, e) * (.45 + .55 * Math.abs(ny * .8 + nx * .3)));
      over([90, 14, 36], .2 * ss(1.4, 0, Math.abs(e - 2.6)));

      // Window of light on the top half, with a crisp curved lower side
      const low = -.46 + .42 * (Math.abs(u - .5) * 2) ** 2.2;
      over([255, 196, 206], .3 * cl((e - 3.5) * s * .7) * cl((low - v) * hh * s * .5) * (.35 + .65 * ss(low, -1, v)) * (.75 + .25 * Math.cos((u - .12) * 5)));

      im.data.set([...c, al * cov * 255], (j * W + i) * 4);
    }
    g.putImageData(im, 0, 0);
  };

  let box, n = 0;
  const bend = (w, h, r) => {
    if (!box) {
      box = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      box.setAttribute('aria-hidden', 'true'); box.style.cssText = 'position:absolute;width:0;height:0'; document.body.append(box);
    }
    // Shift map: red is sideways, green vertical, 128 is none. Frost map: opaque where the page is blurred behind the text.
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), shift = g.createImageData(w, h), frost = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const [d, nx, ny] = sd(x + .5 - w / 2, y + .5 - h / 2, w / 2, h / 2, r), k = cl(1 + d / (BEVEL + 2)) ** 1.8, i = (y * w + x) * 4;
      shift.data.set([127.5 - nx * k * 127, 127.5 - ny * k * 127, 128, 255], i);
      frost.data[i + 3] = 255 * ss(8, 20, -d);
    }
    const img = (d, name) => { g.putImageData(d, 0, 0); return `<feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="${name}"/>`; };
    const id = 'glas-' + ++n;                  // a new id makes the browser pick up the new map
    box.innerHTML = `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">${img(shift, 'm')}${img(frost, 'f')}
      <feDisplacementMap in="SourceGraphic" in2="m" scale="${BEND * 2}" xChannelSelector="R" yChannelSelector="G" result="bent"/>
      <feGaussianBlur in="SourceGraphic" stdDeviation="10" edgeMode="duplicate"/><feComposite in2="f" operator="in" result="soft"/>
      <feMerge><feMergeNode in="bent"/><feMergeNode in="soft"/></feMerge></filter>`;
    a.style.backdropFilter = `url(#${id}) saturate(1.25)`;
  };

  let was = '';
  const draw = () => {
    const w = a.offsetWidth, h = a.offsetHeight, key = [w, h, devicePixelRatio].join();
    if (!w || key === was) return;
    was = key;
    const r = parseFloat(getComputedStyle(a).borderTopLeftRadius);
    paint(w, h, r); a.classList.add('glas');
    if (/Chrom(e|ium)\//.test(navigator.userAgent)) bend(w, h, r);
  };
  new ResizeObserver(draw).observe(a);
  draw();
}
