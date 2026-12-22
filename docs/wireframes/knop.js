// Milky pink glass booking button: the page behind it bends along the edges, like it does through a thick block of glass.
// The bend is an SVG displacement map used as a backdrop filter. Only Chromium browsers can do that (Chrome, Edge,
// Android and its in-app browsers); others, such as Safari on iPhone, keep the plain frosted glass from stijl.css.
if (/Chrom(e|ium)\//.test(navigator.userAgent)) {
  const a = document.getElementById('boek');
  const BEZEL = 12, BEND = 16;                 // width of the curved edge and the strongest shift, in px
  const NS = 'http://www.w3.org/2000/svg';
  const box = document.createElementNS(NS, 'svg');
  box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:absolute;width:0;height:0';
  document.body.append(box);

  // Shift map: red holds the sideways shift, green the vertical one, 128 means none.
  // Frost map: opaque in the middle, where the page is blurred so the text on the button stays easy to read.
  const map = (w, h, r) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), im = g.createImageData(w, h), fr = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const px = x + .5 - w / 2, py = y + .5 - h / 2;
      // A rounder shape than the button itself, so the bend flows around the corners
      const R = Math.max(r, 14), qx = Math.abs(px) - w / 2 + R, qy = Math.abs(py) - h / 2 + R;
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy);
      const depth = R - len - Math.min(Math.max(qx, qy), 0);
      const t = Math.min(1, Math.max(0, 1 - depth / BEZEL)), k = t ** 2;   // round edge, flat top
      let nx = 0, ny = 0;
      if (len > 0) { nx = ox / len; ny = oy / len; } else if (qx > qy) nx = 1; else ny = 1;
      const i = (y * w + x) * 4;
      im.data[i] = 127.5 - Math.sign(px) * nx * k * 127; im.data[i + 1] = 127.5 - Math.sign(py) * ny * k * 127;
      im.data[i + 2] = 128; im.data[i + 3] = 255;
      const m = Math.min(1, Math.max(0, (depth - 3) / 7)); fr.data[i + 3] = 255 * m * m * (3 - 2 * m);
    }
    const url = d => { g.putImageData(d, 0, 0); return c.toDataURL(); };
    return [url(im), url(fr)];
  };

  let was = '', n = 0;
  const fit = () => {
    const w = a.offsetWidth, h = a.offsetHeight;
    if (!w || was === w + 'x' + h) return;
    was = w + 'x' + h;
    const [shift, frost] = map(w, h, parseFloat(getComputedStyle(a).borderTopLeftRadius));
    const img = (href, name) => `<feImage href="${href}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="${name}"/>`;
    const id = 'glas' + ++n;                   // a new id makes the browser pick up the new map
    box.innerHTML = `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
      ${img(shift, 'm')}${img(frost, 'f')}
      <feGaussianBlur in="SourceGraphic" stdDeviation=".4" result="b"/>
      <feDisplacementMap in="b" in2="m" scale="${BEND * 2}" xChannelSelector="R" yChannelSelector="G" result="bent"/>
      <feGaussianBlur in="SourceGraphic" stdDeviation="12" edgeMode="duplicate"/><feComposite in2="f" operator="in" result="soft"/>
      <feMerge><feMergeNode in="bent"/><feMergeNode in="soft"/></feMerge></filter>`;
    a.style.backdropFilter = `url(#${id}) saturate(1.25)`;
  };
  new ResizeObserver(fit).observe(a);
  fit();
}
