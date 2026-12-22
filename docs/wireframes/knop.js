// Thin glass rim around the floating booking button. A small WebGL shader lets one soft glow travel slowly
// around the edge. Without WebGL the plain rim in stijl.css stays visible.
{
  const a = document.getElementById('boek'), c = a.querySelector('canvas');
  const gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const FRAG = `precision highp float;
uniform vec2 size; uniform float dpr, rim, time;
const float PI = 3.14159265;
// Distance along the edge, clockwise from the top left, as a part of one lap (0 to 1)
float lap(vec2 p, float r, float l){
  float s;
  if (p.x > l) s = 2. * l + r * atan(p.x - l, p.y);
  else if (p.x < -l) s = 4. * l + PI * r + r * atan(-l - p.x, -p.y);
  else s = p.y > 0. ? p.x + l : 3. * l + PI * r - p.x;
  return s / (4. * l + 2. * PI * r);
}
float glow(float s, float at, float w){ float d = abs(fract(s - at + .5) - .5) / w; return exp(-d * d); }
void main(){
  vec2 p = gl_FragCoord.xy / dpr - size / 2.;
  float r = size.y / 2., l = size.x / 2. - r;
  float d = length(vec2(max(abs(p.x) - l, 0.), p.y)) - r;   // distance to the pill, negative inside
  float n = clamp(-d / rim, 0., 1.);                        // 0 at the outer edge, 1 at the pink
  float s = lap(p, r, l), at = time / 8.;                   // one lap in 8 seconds
  // One glow with a faint echo on the other side; the inside of the glass runs slightly behind
  float g = min(1., glow(s, at - n * .012, .1) + .3 * glow(s, at + .5, .08));
  vec3 col = mix(vec3(.85, .56, .62), vec3(1., .96, .94), g);
  float al = smoothstep(.5, -.5, d) * mix(.7, 1., g);
  // Past the rim only the glow shines a few pixels into the pink, so it also shows on a cream background
  float inside = smoothstep(rim - .5, rim + .5, -d);
  al = mix(al, .5 * g * exp((d + rim) / 3.5), inside);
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
    a.addEventListener('pointerenter', () => { goal = 1.6; });
    a.addEventListener('pointerdown', () => { goal = 2.5; });
    for (const e of ['pointerup', 'pointerleave', 'pointercancel']) a.addEventListener(e, () => { goal = 1; });
    a.classList.add('gl'); fit(); run();
  };
  if (gl) start();
}
