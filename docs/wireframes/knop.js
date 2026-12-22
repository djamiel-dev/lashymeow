// Thin rose gold rim and a drifting reflection around the floating booking button. A small WebGL shader draws a crisp
// polished metal edge, with a few sharp glints that travel slowly around it. Without WebGL the plain rim in stijl.css stays visible.
{
  const a = document.getElementById('boek'), c = a.querySelector('canvas');
  const gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const FRAG = `precision highp float;
uniform vec2 size; uniform float dpr, rim, r, time;
const float PI = 3.14159265;
// Distance along the edge, clockwise from the top left, as a part of one lap (0 to 1)
float lap(vec2 p, float r, vec2 b){
  vec2 q = abs(p) - b; float c = PI * r / 2., s;           // b: half the straight sides, c: length of one corner
  if (q.x > 0. && q.y > 0.) {
    if (p.x > 0. && p.y > 0.) s = 2. * b.x + r * atan(q.x, q.y);
    else if (p.x > 0.) s = 2. * b.x + 2. * b.y + c + r * atan(q.y, q.x);
    else if (p.y < 0.) s = 4. * b.x + 2. * b.y + 2. * c + r * atan(q.x, q.y);
    else s = 4. * b.x + 4. * b.y + 3. * c + r * atan(q.y, q.x);
  }
  else if (q.x > q.y) s = p.x > 0. ? 2. * b.x + c + b.y - p.y : 4. * b.x + 2. * b.y + 3. * c + p.y + b.y;
  else s = p.y > 0. ? p.x + b.x : 3. * b.x + 2. * b.y + 2. * c - p.x;
  return s / (4. * (b.x + b.y + c));
}
// Polished metal along the edge: long calm gradients, broken by a few narrow dark folds
float fold(float x, float w){ x = abs(fract(x) - .5); return smoothstep(w * .35, w, x); }
void main(){
  vec2 p = gl_FragCoord.xy / dpr - size / 2.;
  vec2 b = size / 2. - r, q = abs(p) - b;
  float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; // distance to the edge, negative inside
  float n = clamp(-d / rim, 0., 1.);                        // 0 at the outer edge, 1 at the pink
  float s = lap(p, r, b), at = time / 14.;                  // one lap in 14 seconds
  float x = s + .022 * sin(2. * PI * (s * 2. + time / 9.)) - at - n * .012;   // uneven pace, slightly slanted folds
  float tone = .5 + .5 * sin(2. * PI * (x * 3. + .15));
  // Rose gold from the site's own colours: deep pink, powder pink, cream
  vec3 metal = mix(vec3(.60, .20, .30), vec3(.965, .80, .80), smoothstep(0., .45, tone));
  metal = mix(metal, vec3(1., .955, .92), smoothstep(.45, .9, tone));
  // The two sides of a fold catch the light differently: apricot on one side, bright pink on the other
  vec3 k = vec3(x - .0042, x, x + .0042);
  vec3 f = vec3(fold(k.r, .016), fold(k.g, .016), fold(k.b, .016))
         * vec3(fold(k.r + .37, .011), fold(k.g + .37, .011), fold(k.b + .37, .011));
  vec3 col = mix(vec3(.42, .11, .19), metal, f.g);
  col = mix(col, vec3(1., .74, .56), .9 * max(f.r - f.b, 0.));
  col = mix(col, vec3(.93, .47, .58), .9 * max(f.b - f.r, 0.));
  float al = smoothstep(.5, -.5, d) * (1. - smoothstep(rim - .4, rim + .4, -d));
  // Inside the block: one broad, soft slanted reflection drifts by, brightest near the top and bottom faces
  float u = (p.x + p.y * .9) / size.x + .5, m = fract(time / 16.) * 1.9 - .45;
  float band = smoothstep(m - .3, m + .06, u) * (1. - smoothstep(m + .06, m + .1, u));   // fades in slowly, ends crisp
  float v = abs(p.y) / (size.y / 2.);
  float sheen = band * mix(.09, .26, v * v) * smoothstep(rim, rim + 1., -d);
  gl_FragColor = vec4(col * al + vec3(1., .86, .86) * sheen, al + sheen * (1. - al));
}`;
  const start = () => {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(pr, 'p');
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    const u = n => gl.getUniformLocation(pr, n), U = { size: u('size'), dpr: u('dpr'), rim: u('rim'), r: u('r'), time: u('time') };

    let time = 4, last = 0, speed = 1, goal = 1, raf = 0;
    const draw = () => { gl.uniform1f(U.time, time); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const fit = () => {
      const w = a.clientWidth, h = a.clientHeight, dpr = Math.min(devicePixelRatio || 1, 3);
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      gl.viewport(0, 0, c.width, c.height);
      gl.uniform2f(U.size, w, h); gl.uniform1f(U.dpr, dpr);
      const css = getComputedStyle(a);
      gl.uniform1f(U.rim, parseFloat(css.paddingTop)); gl.uniform1f(U.r, parseFloat(css.borderTopLeftRadius));
      draw();
    };
    // About 30 frames a second is enough for this pace and saves battery
    const tick = now => {
      raf = requestAnimationFrame(tick);
      if (now - last < 30) return;
      const dt = Math.min((now - last) / 1000, .1); last = now;
      speed += (goal - speed) * .12; time += dt * speed;
      draw();
    };
    const run = () => { cancelAnimationFrame(raf); if (!calm.matches && !document.hidden && !gl.isContextLost()) raf = requestAnimationFrame(tick); };
    new ResizeObserver(fit).observe(a);
    document.addEventListener('visibilitychange', run);
    calm.addEventListener('change', run);
    c.addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); a.classList.remove('gl'); });
    // The light speeds up under a finger or mouse
    a.addEventListener('pointerenter', () => { goal = 1.6; });
    a.addEventListener('pointerdown', () => { goal = 2.5; });
    for (const e of ['pointerup', 'pointerleave', 'pointercancel']) a.addEventListener(e, () => { goal = 1; });
    a.classList.add('gl'); fit(); run();
  };
  if (gl) start();
}
