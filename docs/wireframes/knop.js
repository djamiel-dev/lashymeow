// Pink glass booking button ("Lens"): a rounded 3D piece of glass under studio light, drawn by a small WebGL shader.
// The light drifts very slowly from left to right and back, and a little faster while the page scrolls.
// With "reduce motion" it stands still. Without WebGL the plain tint from stijl.css shows.
// Chromium browsers also bend the page behind the glass; others, such as Safari on iPhone, blur it.
{
  const BEVEL = 22;                            // width of the curved edge in px
  const BEND = 30;                             // strongest shift of the page behind the edge in px
  const LAP = 18;                              // seconds for the light to go across and back
  const RUSH = 2.5;                            // how much faster at most while scrolling (added to the normal pace)
  const a = document.getElementById('boek'), glas = document.getElementById('glas');
  const cl = (x, l = 0, h = 1) => Math.min(h, Math.max(l, x));
  const ss = (l, h, x) => { x = cl((x - l) / (h - l)); return x * x * (3 - 2 * x); };
  // Signed distance to a rounded box (negative inside), plus the direction pointing out of it
  const sd = (x, y, hw, hh, r) => {
    const qx = Math.abs(x) - hw + r, qy = Math.abs(y) - hh + r, ox = Math.max(qx, 0), oy = Math.max(qy, 0), l = Math.hypot(ox, oy);
    let nx = 0, ny = 0; if (l > 0) { nx = ox / l; ny = oy / l; } else if (qx > qy) nx = 1; else ny = 1;
    return [l + Math.min(Math.max(qx, qy), 0) - r, nx * Math.sign(x), ny * Math.sign(y)];
  };

  const FRAG = `precision highp float;
uniform vec2 size; uniform float dpr, r, phase;
const float BEVEL = ${BEVEL}.;
float ss(float l, float h, float x){ x = clamp((x - l) / (h - l), 0., 1.); return x * x * (3. - 2. * x); }
float bump(float x, float w){ x /= w; return exp(-x * x); }
float sd(vec2 p, float r, out vec2 n){          // distance to the rounded box (negative inside) and the way out of it
  vec2 q = abs(p) - size / 2. + r, o = max(q, 0.); float l = length(o);
  n = (l > 0. ? o / l : q.x > q.y ? vec2(1, 0) : vec2(0, 1)) * sign(p);
  return l + min(max(q.x, q.y), 0.) - r;
}
vec3 c = vec3(0); float al = 0.;
void over(vec3 q, float k){ k = clamp(k, 0., 1.); al = k + al * (1. - k); c = mix(c, q, al > 0. ? k / al : 0.); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr - size / 2., n;
  float u = p.x / size.x + .5, v = p.y / size.y * 2., d = sd(p, r, n), e = -d;   // u: 0 left to 1 right, v: -1 top to 1 bottom
  // Where the light stands: 0 left (the resting look), 1 right. The glow inside sits on the opposite side.
  float sun = .5 - .5 * cos(phase), far = mix(u, 1. - u, sun);

  // The pink: deeper at the top, lit from within at the bottom and the sides
  vec3 t = mix(vec3(150, 38, 66), vec3(168, 54, 82), ss(-1., .1, v));
  t = mix(t, vec3(214, 84, 110), ss(.25, 1., v) * (.55 + .45 * far));
  t = mix(t, vec3(255, 158, 152), ss(9., 0., e) * ss(.3, 1., v) * (.35 + .65 * far) * .8);
  t = mix(t, vec3(196, 66, 94), .7 * ss(16., 0., e) * ss(.4, 1., abs(p.x) / size.x * 2.));
  over(t, .89);

  // The curved edge: how far the surface tilts, and which light it mirrors
  float dn = sd(p, BEVEL + 2., n), b = clamp(1. + dn / BEVEL, 0., 1.), R = 2. * sqrt(1. - b * b) * b;
  float up = -n.y * R, side = -n.x * R * mix(1., -1., sun), top = up * .94 + side * .34;
  float ends = .55 + .5 * bump(u - mix(.16, .84, sun), .2) + .25 * bump(u - mix(.9, .1, sun), .1);
  over(vec3(255, 250, 249), .5 * ss(.42, .56, top) * (1. - ss(.9, .985, top)) * ends);
  over(vec3(255, 226, 222), .55 * ss(.72, .95, -up * .9 - side * .4) * (.4 + .6 * far));
  over(vec3(255, 244, 243), .75 * ss(1.7, .3, e) * (.45 + .55 * abs(n.y * .8 + n.x * .3)));
  over(vec3(90, 14, 36), .2 * ss(1.4, 0., abs(e - 2.6)));

  // Window of light on the top half, with a crisp curved lower side that leans along with the light
  float low = -.46 + .42 * pow(abs(u - mix(.56, .44, sun)) * 2., 2.2);
  over(vec3(255, 196, 206), .3 * clamp((e - 3.5) * dpr * .7, 0., 1.) * clamp((low - v) * size.y * dpr * .25, 0., 1.)
    * (.35 + .65 * ss(low, -1., v)) * (.7 + .4 * bump(u - mix(.12, .88, sun), .4)));

  al *= clamp(.5 - d * dpr, 0., 1.);
  gl_FragColor = vec4(c / 255. * al, al);
}`;

  // Returns draw(phase) and fit(w, h, r), or nothing without WebGL
  const light = () => {
    const gl = glas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    const pr = gl.createProgram();
    for (const [k, src] of [[gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }'], [gl.FRAGMENT_SHADER, FRAG]]) {
      const o = gl.createShader(k); gl.shaderSource(o, src); gl.compileShader(o); gl.attachShader(pr, o);
    }
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(pr, 'p'), U = k => gl.getUniformLocation(pr, k), uPhase = U('phase');
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    return {
      draw: phase => { gl.uniform1f(uPhase, phase); gl.drawArrays(gl.TRIANGLES, 0, 3); },
      fit: (w, h, r) => {
        const s = Math.min(devicePixelRatio || 1, 3);
        glas.width = Math.round(w * s); glas.height = Math.round(h * s);
        gl.viewport(0, 0, glas.width, glas.height);
        gl.uniform2f(U('size'), w, h); gl.uniform1f(U('dpr'), s); gl.uniform1f(U('r'), r);
      },
    };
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

  let L = light(), was = '', phase = 0;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const fit = () => {
    const w = a.offsetWidth, h = a.offsetHeight, key = [w, h, devicePixelRatio].join();
    if (!w || key === was) return;
    was = key;
    const r = parseFloat(getComputedStyle(a).borderTopLeftRadius);
    if (L) { L.fit(w, h, r); L.draw(phase); a.classList.add('glas'); }
    if (/Chrom(e|ium)\//.test(navigator.userAgent)) bend(w, h, r);
  };

  // The drift. Scrolling adds speed, which builds up and fades out gently so the light never jumps.
  let raf = 0, last = 0, y = scrollY, rush = 0;
  const tick = now => {
    raf = requestAnimationFrame(tick);
    const dt = now - last;
    if (dt < 30) return;                       // about 30 frames a second is plenty at this pace
    last = now;
    const step = Math.min(dt, 100) / 1000, goal = Math.min(RUSH, Math.abs(scrollY - y) / dt * 2);
    y = scrollY;
    rush += (goal - rush) * (1 - Math.exp(-step / (goal > rush ? .25 : .9)));
    phase = (phase + step * (1 + rush) * 2 * Math.PI / LAP) % (2 * Math.PI);
    L.draw(phase);
  };
  const run = () => {
    cancelAnimationFrame(raf);
    if (!L) return;
    if (calm.matches) { phase = 0; L.draw(phase); } else if (!document.hidden) { y = scrollY; raf = requestAnimationFrame(tick); }
  };
  glas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); L = null; a.classList.remove('glas'); });
  glas.addEventListener('webglcontextrestored', () => { L = light(); was = ''; fit(); run(); });
  document.addEventListener('visibilitychange', run);
  calm.addEventListener('change', run);
  new ResizeObserver(fit).observe(a);
  fit(); run();
}
