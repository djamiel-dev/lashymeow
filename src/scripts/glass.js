// Pink glass booking button ("Lens"): a rounded 3D piece of glass under a lamp, drawn by a small WebGL shader.
// The light drifts very slowly from left to right and back, and a little faster while the page scrolls.
// With "reduce motion" it stands still. Without WebGL the plain tint from frame.css shows.
// At the cards on the home it is split in three, and the pieces melt together like drops: scripts/dock.js calls boek.glass.show().
// Where it takes over the words of another button, a band of light sweeps across. It leans as much as the mask on the words (frame.css).
// In the menu the glass melts into the letters of the last word of the list: behind the light it has the shape of the word.
// Chromium browsers also bend the page behind the glass; others, such as Safari on iPhone, blur it.
if (document.getElementById('boek')) {
  const BEVEL = 22;                            // width of the curved edge in px
  const BEND = 30;                             // strongest shift of the page behind the edge in px
  const LAP = 18;                              // seconds for the light to go across and back
  const GAP = 8;                               // between the three pieces, the same as in frame.css
  const ROUND = 9;                             // width of the curved edge of a letter in px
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
uniform vec2 full; uniform float dpr, r, phase, split, narrow; uniform vec2 shine; uniform vec3 press;
uniform sampler2D word; uniform vec3 letters;     // the word, its size in px, and 1: letters behind the light, -1: in front of it
const float BEVEL = ${BEVEL}., GAP = ${GAP}.;
vec2 size;                                       // of the glass; full is the canvas, and narrow is what stays empty on each side
float ss(float l, float h, float x){ x = clamp((x - l) / (h - l), 0., 1.); return x * x * (3. - 2. * x); }
float bump(float x, float w){ x /= w; return exp(-x * x); }
float box(vec2 p, vec2 h, float r, out vec2 n){  // distance to a rounded box (negative inside) and the way out of it
  vec2 q = abs(p) - h + r, o = max(q, 0.); float l = length(o);
  n = (l > 0. ? o / l : q.x > q.y ? vec2(1, 0) : vec2(0, 1)) * sign(p);
  return l + min(max(q.x, q.y), 0.) - r;
}
// The whole button, or three pieces: a round one at each end and the rest in between. On the way the middle one grows out over
// the others, and a soft join makes them pull together like drops. press: how far each piece is pushed in
float sd(vec2 p, float r, out vec2 n){
  vec2 h = size / 2.;
  if (split <= 0.) return box(p, h, r, n);
  float s = sign(p.x), push = 2.5 * split; vec2 m;
  float mid = box(p, vec2(h.x - (size.y + GAP) * split, h.y) - push * press.y, r - push * press.y, n);
  float in1 = push * (s < 0. ? press.x : press.z), end = box(p - vec2(s * (h.x - h.y), 0), vec2(h.y - in1), h.y - in1, m);
  float k = 72. * split * (1. - split) + .001, w = clamp(.5 + .5 * (mid - end) / k, 0., 1.);
  n = normalize(mix(n, m, w) + 1e-5);
  return max(mix(mid, end, w) - k * w * (1. - w), box(p, h, r, m));       // never outside the button
}
// Mirror strength of a tube lamp: its middle at c, half as long as len, seen from straight above
float lamp(vec3 N, vec2 p, vec3 c, float len, float sharp){
  vec3 to = vec3(c.x + clamp(p.x - c.x, -len, len) - p.x, c.yz - vec2(p.y, 0));
  return pow(max(dot(N, normalize(normalize(to) + vec3(0, 0, 1))), 0.), sharp);
}
void main(){
  size = full - vec2(2. * narrow, 0);
  vec2 p = vec2(gl_FragCoord.x, full.y * dpr - gl_FragCoord.y) / dpr - full / 2., n, m;
  vec2 h = size / 2.; float v = p.y / h.y, d = sd(p, r, n), e = -d;             // v: -1 top to 1 bottom, e: px from the edge
  float dn = sd(p, max(r, BEVEL + 2.), m), b = clamp(1. + dn / BEVEL, 0., 1.);           // never tighter than the bevel, so light runs smoothly through the corners
  float tilt = .96 * b * b * (1.5 - .5 * b);                                   // flat on top, steep at the edge
  vec2 g = m * tilt + p / h * vec2(.05, .07) * (1. - b);
  float q = dot(p + g * 12., vec2(.94, .342)) - shine.x, ink = 0.;
  if (letters.z != 0.) {
    // Each pixel goes from the pill to the word as the light passes, so the glass seems to melt
    ink = ss(70., -20., q * letters.z + 30.);
    vec4 t = texture2D(word, p / letters.xy + .5);
    float far = (t.b - .5) * 64., close = (t.a - .5) * 16., dl = abs(far) < 7. ? close : far;
    d = mix(d, dl, ink); e = -d;
    vec2 gl = (t.rg * 255. - 128.) / 127.;
    g = mix(g, gl, ink); b = mix(b, clamp(length(gl) * 1.05, 0., 1.), ink);
    n = mix(n, gl / (length(gl) + .001), ink); m = mix(m, n, ink);
    h.y = mix(h.y, 21., ink); v = clamp(p.y / h.y, -1., 1.);
  }
  vec3 N = vec3(g, sqrt(max(1. - dot(g, g), 0.)));

  // The lamp crosses above the top edge and dips a little closer halfway
  float x = -cos(phase) * .32 * size.x, near = sin(phase);
  vec3 key = vec3(x, -h.y - 58. + 10. * near, 34.);

  // The glass itself: the site's deep pink (--pink), lit from within by its powder pink (--powder); darker where it is thick and turned away
  vec3 t = mix(vec3(170, 50, 72), vec3(184, 58, 84), ss(-1., .5, v)) / 255.;
  t *= 1. - vec3(.12, .24, .2) * ss(.35, 1., b) * ss(.5, -1., v);
  t = mix(t, mix(vec3(196, 56, 88), vec3(226, 92, 122), ss(-1., .9, v)) / 255., ink);          // on the dark panel the letters are lit more
  t *= 1. - vec3(.22, .4, .38) * bump(e - 3., 1.7) * (1. - .6 * ink);
  float al = mix(.89, .97, ink);

  // Light that went through and gathers inside, at the side opposite to the lamp
  float cx = -x * .95, w = ss(.3, 1., v);
  vec3 s = vec3(.42, .27, .30) * w * (.45 + .9 * bump(p.x - cx, .3 * size.x)) * (1. - .5 * ink);
  s += vec3(.70, .52, .52) * bump(e - 5., 3.4) * ss(.3, 1., m.y) * bump(p.x - cx, .2 * size.x);
  s += vec3(.30, .18, .20) * ss(15., 0., e) * abs(m.x) * (1. - .8 * ink);

  // Reflections on the surface: the tube lamp, a second faint one below, and a breath of light around the first
  float core = lamp(N, p, key, 16., 260.), halo = lamp(N, p, key, 30., 42.), air = lamp(N, p, key, 20., 9.);
  s += vec3(1., .97, .96) * core * 1.25 + vec3(1., .76, .78) * halo * .36 + vec3(.8, .44, .48) * air * .2;
  s += vec3(1., .80, .78) * lamp(N, p, vec3(cx, h.y + 58., 30.), 14., 220.) * .42;

  // The rim mirrors at a grazing angle: hair thin, brightest near the lamp and across from it
  float lit = .26 + .74 * bump(p.x - x, .3 * size.x) * ss(.3, -.6, n.y) + .5 * bump(p.x - cx, .26 * size.x) * ss(.2, .9, n.y);
  s += vec3(1., .84, .85) * bump(e - .9, .75) * lit * (1. - .55 * ink);
  // Every letter catches the lamp on its shoulder, brightest where the lamp is now
  s += vec3(1., .93, .92) * pow(max(dot(N, normalize(vec3(-.28, -.62, .74))), 0.), 46.) * (.5 + .7 * bump(p.x - x, .22 * size.x)) * ink;

  // The sweep: shine is where the band is (px from the middle) and how strong. It bends along with the curved edge
  s += (vec3(1., .94, .93) * bump(q, 15.) * 2.2 + vec3(1., .74, .77) * bump(q, 42.) * .5) * shine.y;

  s = 1. - exp(-s * 1.25);                                                      // bright spots roll off softly, as in a photo
  float k = clamp(.5 - d * dpr, 0., 1.), top = max(s.r, max(s.g, s.b));
  vec3 c = t * al * (1. - s) + s;
  gl_FragColor = vec4(c, max(al + (1. - al) * top, max(c.r, max(c.g, c.b)))) * k;
}`;

  let phase = 0, split = a.classList.contains('gedeeld') ? +a.style.getPropertyValue('--deel') : 0;
  let shine = [0, 0];                          // the band of light: place in px from the middle, and strength
  let narrow = 0;                              // px less glass on each side, in a narrower place
  let word = a.classList.contains('in-lijst') ? 1 : 0;      // see letters in the shader; on the booking page it always is the word
  if (word) shine = [999, 0];
  const press = [0, 0, 0];                     // how far each of the three pieces is pushed in, 0 to 1

  // The word as a picture: red and green say how the surface leans, blue and alpha how far the edge is (up to 32 and 8 px)
  const sample = document.querySelector('.menu-plek>b');
  const spell = s => {
    const { fontSize, fontFamily } = getComputedStyle(sample), px = parseFloat(fontSize), font = `400 ${px}px ${fontFamily}`;
    const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
    x.font = font;
    const w = Math.ceil(x.measureText(sample.textContent).width) + 48, h = 68, W = c.width = Math.round(w * s), H = c.height = Math.round(h * s), N = W * H;
    x.scale(s, s); x.font = font; x.textAlign = 'center';
    const size = x.measureText(sample.textContent);
    x.fillText(sample.textContent, w / 2, h / 2 + (size.fontBoundingBoxAscent - size.fontBoundingBoxDescent) / 2);
    const ink = x.getImageData(0, 0, W, H).data, out = new Float32Array(N), inn = new Float32Array(N), FAR = 1e9;
    for (let i = 0; i < N; i++) {
      const k = ink[i * 4 + 3] / 255;
      out[i] = k === 1 ? 0 : k === 0 ? FAR : Math.max(0, .5 - k) ** 2;
      inn[i] = k === 0 ? 0 : k === 1 ? FAR : Math.max(0, k - .5) ** 2;
    }
    // Squared distance to the nearest edge: first along every column, then along every row (Felzenszwalb)
    const L = Math.max(W, H), f = new Float32Array(L), at = new Int32Array(L), z = new Float32Array(L + 1);
    const line = (a, from, step, n) => {
      let k = 0; at[0] = 0; z[0] = -FAR; z[1] = FAR;
      for (let i = 0; i < n; i++) f[i] = a[from + i * step];
      for (let i = 1; i < n; i++) {
        let m;
        do { const j = at[k]; m = (f[i] - f[j] + i * i - j * j) / (i - j) / 2; } while (m <= z[k] && --k > -1);
        at[++k] = i; z[k] = m; z[k + 1] = FAR;
      }
      for (let i = 0, j = 0; i < n; i++) { while (z[j + 1] < i) j++; a[from + i * step] = f[at[j]] + (i - at[j]) ** 2; }
    };
    for (const a of [out, inn]) { for (let i = 0; i < W; i++) line(a, i, W, H); for (let j = 0; j < H; j++) line(a, j * W, 1, W); }
    // A round surface from the edge up, a little smoothed so the ridges in the middle of a letter are soft
    const dist = out, up = inn, tmp = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      dist[i] = (Math.sqrt(out[i]) - Math.sqrt(inn[i])) / s;
      const r = cl(1 + dist[i] / ROUND); up[i] = ROUND * Math.sqrt(1 - r * r);
    }
    const R = Math.round(1.5 * s);
    const smooth = (from, to, step) => { for (let i = 0; i < N; i++) { let t = 0; for (let k = -R; k <= R; k++) t += from[cl(i + k * step, 0, N - 1)]; to[i] = t / (2 * R + 1); } };
    smooth(up, tmp, 1); smooth(tmp, up, W); smooth(up, tmp, 1); smooth(tmp, up, W);
    const data = new Uint8Array(N * 4);
    for (let i = 0; i < N; i++) {
      const gx = (up[cl(i - 1, 0, N - 1)] - up[cl(i + 1, 0, N - 1)]) * s / 2, gy = (up[cl(i - W, 0, N - 1)] - up[cl(i + W, 0, N - 1)]) * s / 2, k = 127 / Math.sqrt(1 + gx * gx + gy * gy);
      data[i * 4] = 128 + gx * k; data[i * 4 + 1] = 128 + gy * k;
      data[i * 4 + 2] = 255 * cl(.5 + dist[i] / 64); data[i * 4 + 3] = 255 * cl(.5 + dist[i] / 16);
    }
    return { w, h, W, H, data };
  };

  // Returns draw() and fit(w, h, r), or nothing without WebGL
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
    const at = gl.getAttribLocation(pr, 'p'), U = k => gl.getUniformLocation(pr, k), uPhase = U('phase'), uSplit = U('split'), uShine = U('shine'), uNarrow = U('narrow'), uPress = U('press'), uLetters = U('letters');
    let size = [1, 1], spelled = '';
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 255, 255]));
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    return {
      draw: () => { gl.uniform1f(uPhase, phase); gl.uniform1f(uSplit, split); gl.uniform2fv(uShine, shine); gl.uniform1f(uNarrow, narrow); gl.uniform3fv(uPress, press); gl.uniform3f(uLetters, ...size, word); gl.drawArrays(gl.TRIANGLES, 0, 3); },
      // Only once for every size of the letters
      spell: () => {
        const s = Math.min(devicePixelRatio || 1, 3), key = [s, getComputedStyle(sample).fontSize].join();
        if (key === spelled) return;
        spelled = key;
        const t = spell(s); size = [t.w, t.h];
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, t.W, t.H, 0, gl.RGBA, gl.UNSIGNED_BYTE, t.data);
      },
      fit: (w, h, r) => {
        const s = Math.min(devicePixelRatio || 1, 3);
        glas.width = Math.round(w * s); glas.height = Math.round(h * s);
        gl.viewport(0, 0, glas.width, glas.height);
        gl.uniform2f(U('full'), w, h); gl.uniform1f(U('dpr'), s); gl.uniform1f(U('r'), r);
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

  let L = light(), was = '', ready = false;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const fit = () => {
    const w = a.offsetWidth, h = a.offsetHeight, key = [w, h, devicePixelRatio].join();
    if (!w || key === was) return;
    was = key;
    const r = Math.min(parseFloat(getComputedStyle(a).borderTopLeftRadius), w / 2, h / 2);
    if (L) { if (word && ready) L.spell(); L.fit(w, h, r); L.draw(); a.classList.add('glas'); }
    if (!a.classList.contains('in-lijst') && /Chrom(e|ium)\//.test(navigator.userAgent)) bend(w, h, r);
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
    L.draw();
  };
  const run = () => {
    cancelAnimationFrame(raf);
    if (!L) return;
    if (calm.matches) { phase = 0; L.draw(); } else if (!document.hidden) { y = scrollY; raf = requestAnimationFrame(tick); }
  };
  glas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); L = null; a.classList.remove('glas'); });
  glas.addEventListener('webglcontextrestored', () => { L = light(); was = ''; fit(); run(); });
  document.addEventListener('visibilitychange', run);
  calm.addEventListener('change', run);
  a.glass = { show: (s, x, k, i, l) => { split = s; shine = [x, k]; narrow = i; word = l; if (l && ready) L?.spell(); L?.draw(); } };
  // The letters need their font, and are made ahead, while nothing moves
  document.fonts.load(`400 50px ${getComputedStyle(sample).fontFamily}`, sample.textContent).then(() => {
    ready = true;
    (window.requestIdleCallback ?? setTimeout)(() => { L?.spell(); L?.draw(); });
  });

  // A piece you press gives a little, and comes back when you let go
  const pieces = [...a.querySelectorAll('.pijlen button')];
  let held = -1, moving = 0, then = 0;
  const give = now => {
    const k = 1 - Math.exp(-Math.min(now - then, 50) / 40);
    then = now; moving = 0;
    press.forEach((v, i) => { const to = +(i === held); press[i] = Math.abs(to - v) < .01 ? to : v + (to - v) * k; if (press[i] !== to) moving = 1; });
    L?.draw();
    if (moving) moving = requestAnimationFrame(give);
  };
  const hold = i => {
    if (i === held || calm.matches) return;
    held = i;
    if (!moving) { then = performance.now(); moving = requestAnimationFrame(give); }
  };
  if (pieces.length) {
    // The link in the middle, in the sheet, is the same piece as the button there
    a.addEventListener('pointerdown', e => hold(e.target.closest('.boek-set') ? 1 : pieces.indexOf(e.target.closest('button'))));
    for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => hold(-1));
  }
  new ResizeObserver(fit).observe(a);
  fit(); run();
}
