// Pink glass booking button ("Lens"): a rounded 3D piece of glass under a lamp, drawn by a small WebGL shader.
// The light drifts very slowly from left to right and back, and a little faster while the page scrolls.
// With "reduce motion" it stands still. Without WebGL the plain tint from frame.css shows.
// Chromium browsers also bend the page behind the glass; others, such as Safari on iPhone, blur it.
if (document.getElementById('boek')) {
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

  // Light is added to the pink instead of painted over it, so the colour stays deep. A lamp at a real distance above a
  // truly curved surface gives each reflection a hot core, a soft halo and tapered ends, and makes it glide by itself.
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
// Mirror strength of a tube lamp: its middle at c, half as long as len, seen from straight above
float lamp(vec3 N, vec2 p, vec3 c, float len, float sharp){
  vec3 to = vec3(c.x + clamp(p.x - c.x, -len, len) - p.x, c.yz - vec2(p.y, 0));
  return pow(max(dot(N, normalize(normalize(to) + vec3(0, 0, 1))), 0.), sharp);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr - size / 2., n, m;
  vec2 h = size / 2.; float v = p.y / h.y, d = sd(p, r, n), e = -d;             // v: -1 top to 1 bottom, e: px from the edge
  float dn = sd(p, max(r, BEVEL + 2.), m), b = clamp(1. + dn / BEVEL, 0., 1.);           // never tighter than the bevel, so light runs smoothly through the corners
  float tilt = .96 * b * b * (1.5 - .5 * b);                                   // flat on top, steep at the edge
  vec2 g = m * tilt + p / h * vec2(.05, .07) * (1. - b);
  vec3 N = vec3(g, sqrt(max(1. - dot(g, g), 0.)));

  // The lamp crosses above the top edge and dips a little closer halfway
  float x = -cos(phase) * .32 * size.x, near = sin(phase);
  vec3 key = vec3(x, -h.y - 58. + 10. * near, 34.);

  // The glass itself: the site's deep pink (--pink), lit from within by its powder pink (--powder); darker where it is thick and turned away
  vec3 t = mix(vec3(170, 50, 72), vec3(184, 58, 84), ss(-1., .5, v)) / 255.;
  t *= 1. - vec3(.12, .24, .2) * ss(.35, 1., b) * ss(.5, -1., v);
  t *= 1. - vec3(.22, .4, .38) * bump(e - 3., 1.7);
  float al = .89;

  // Light that went through and gathers inside, at the side opposite to the lamp
  float cx = -x * .95, w = ss(.3, 1., v);
  vec3 s = vec3(.42, .27, .30) * w * (.45 + .9 * bump(p.x - cx, .3 * size.x));
  s += vec3(.70, .52, .52) * bump(e - 5., 3.4) * ss(.3, 1., m.y) * bump(p.x - cx, .2 * size.x);
  s += vec3(.30, .18, .20) * ss(15., 0., e) * abs(m.x);

  // Reflections on the surface: the tube lamp, a second faint one below, and a breath of light around the first
  float core = lamp(N, p, key, 16., 260.), halo = lamp(N, p, key, 30., 42.), air = lamp(N, p, key, 20., 9.);
  s += vec3(1., .97, .96) * core * 1.25 + vec3(1., .76, .78) * halo * .36 + vec3(.8, .44, .48) * air * .2;
  s += vec3(1., .80, .78) * lamp(N, p, vec3(cx, h.y + 58., 30.), 14., 220.) * .42;

  // The rim mirrors at a grazing angle: hair thin, brightest near the lamp and across from it
  float lit = .26 + .74 * bump(p.x - x, .3 * size.x) * ss(.3, -.6, n.y) + .5 * bump(p.x - cx, .26 * size.x) * ss(.2, .9, n.y);
  s += vec3(1., .84, .85) * bump(e - .9, .75) * lit;

  s = 1. - exp(-s * 1.25);                                                      // bright spots roll off softly, as in a photo
  float k = clamp(.5 - d * dpr, 0., 1.), top = max(s.r, max(s.g, s.b));
  vec3 c = t * al * (1. - s) + s;
  gl_FragColor = vec4(c, max(al + (1. - al) * top, max(c.r, max(c.g, c.b)))) * k;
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
    const r = Math.min(parseFloat(getComputedStyle(a).borderTopLeftRadius), w / 2, h / 2);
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
