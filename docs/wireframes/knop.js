// Liquid glass rim around the floating booking button. A small WebGL shader draws bands of light that flow
// around the edge and bend like they do in thick glass. Without WebGL the CSS gradient in stijl.css stays visible.
{
  const a = document.getElementById('boek'), c = a.querySelector('canvas');
  const gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const FRAG = `precision highp float;
uniform vec2 size; uniform float dpr, rim, time;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
// One period of the reflection: a wide soft band, then a thin sharp one
float light(float x){ x = fract(x);
  return .8 * smoothstep(.08, .3, x) * (1. - smoothstep(.36, .46, x)) + smoothstep(.6, .64, x) * (1. - smoothstep(.68, .74, x)); }
void main(){
  vec2 p = gl_FragCoord.xy / dpr - size / 2.;
  float r = size.y / 2.;
  float d = length(vec2(max(abs(p.x) - size.x / 2. + r, 0.), p.y)) - r;   // distance to the pill, negative inside
  float shape = smoothstep(.5, -.5, d);
  float n = clamp(-d / rim, 0., 1.);                                      // 0 at the outer edge, 1 at the pink
  float bend = (n - .5) * (n - .5);
  float x = (p.x + p.y * 1.3) / 120. + bend * .9 + .55 * noise(p / 46. + vec2(time * .22, -time * .16)) - time * .16;
  // Red and blue refract a little differently: the coloured fringe of glass
  vec3 l = vec3(light(x + .016), light(x), light(x - .012));
  vec3 deep = mix(vec3(.50, .15, .24), vec3(.80, .42, .50), n);
  vec3 col = mix(deep, vec3(1., .965, .95), l);
  float edge = smoothstep(.22, 0., n);
  col = mix(col, vec3(1., .93, .92), edge * .55);
  float al = shape * mix(.8, 1., max(l.g, edge));
  gl_FragColor = vec4(col * al, al);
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
    const u = n => gl.getUniformLocation(pr, n), U = { size: u('size'), dpr: u('dpr'), rim: u('rim'), time: u('time') };

    let time = 4, last = 0, speed = 1, goal = 1, raf = 0;
    const draw = () => { gl.uniform1f(U.time, time); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const fit = () => {
      const w = a.clientWidth, h = a.clientHeight, dpr = Math.min(devicePixelRatio || 1, 3);
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      gl.viewport(0, 0, c.width, c.height);
      gl.uniform2f(U.size, w, h); gl.uniform1f(U.dpr, dpr);
      gl.uniform1f(U.rim, parseFloat(getComputedStyle(a).paddingTop));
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
    a.addEventListener('pointerenter', () => { goal = 2.4; });
    a.addEventListener('pointerdown', () => { goal = 5; });
    for (const e of ['pointerup', 'pointerleave', 'pointercancel']) a.addEventListener(e, () => { goal = 1; });
    a.classList.add('gl'); fit(); run();
  };
  if (gl) start();
}
