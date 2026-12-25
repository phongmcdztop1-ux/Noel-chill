/* Noël snowman WebGL1 */
import { buildBodyParts } from './snowman-parts-body.js';
import { buildOutfitParts } from './snowman-parts-outfit.js';
import { BODY_LAYOUT } from './snowman-geometry.js';

const PITCH_MIN = -0.28, PITCH_MAX = 0.42, FOV = (34 * Math.PI) / 180, BUILD_MS = 1600, MAX_PIXELS = 2200000;
const AUTO_YAW = 0.2, AUTO_DELAY_MS = 4000;
const BODIES = ['classic', 'plump', 'tall', 'petite', 'pear', 'slim', 'chubby', 'giant'];
const HATS = ['top', 'beanie', 'bucket', 'crown', 'earmuffs', 'santa', 'reindeer', 'nightcap', 'halo', 'trapper'];
const SCARVES = ['crimson', 'emerald', 'gold', 'violet', 'ice', 'rainbow', 'plaid', 'snow-dots', 'candy-stripe', 'aurora'];
const ARMS = ['twig', 'curved', 'mittens'];
const EXTRAS = [
  'bird', 'lantern', 'broom', 'cocoa', 'holly', 'gift-sack', 'candy-cane', 'star-friend', 'wings', 'penguin', 'sled', 'crystal',
  'camera', 'book', 'mistletoe', 'snow-globe', 'ribbon', 'candle', 'bell', 'umbrella', 'skates', 'aurora-fox', 'letter', 'gift-tower',
  'gingerbread', 'mini-deer', 'snow-buddy', 'music-box', 'paper-lantern', 'owl', 'shooting-star', 'mittens', 'stocking', 'cupcake',
  'toy-drum', 'nutcracker', 'ginger-house', 'peppermint', 'tiny-train', 'star-wand',
];
const DEFAULTS = { body: 'classic', hat: 'top', scarf: 'crimson', arms: 'twig', extras: ['holly'] };
const VIEWS = {
  classic: { dist: 7.25, targetY: 1.95 }, plump: { dist: 7.95, targetY: 2.15 },
  tall: { dist: 7.2, targetY: 1.95 }, petite: { dist: 6.35, targetY: 1.65 },
  pear: { dist: 7.7, targetY: 1.9 }, slim: { dist: 7.6, targetY: 1.85 },
  chubby: { dist: 7.65, targetY: 2.0 }, giant: { dist: 9.25, targetY: 2.45 },
};
const IDENTITY = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
const BG_QUAD = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
const CTX_ATTRS = { alpha: false, antialias: true, depth: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' };

const BG_VS = `
attribute vec2 aPos; varying vec2 vUv;
void main() { vUv = aPos * .5 + .5; gl_Position = vec4(aPos, 0., 1.); }`;

const BG_FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv; uniform float uTime; uniform float uAspect;
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float aurora(vec2 p, float t, float seed, float freq, float speed, float level, float height) {
  float dy = p.y - level - .10 * sin(p.x * freq + t * speed + seed) - .05 * sin(p.x * freq * 2.1 - t * speed * .6 + seed * 2.);
  float body = smoothstep(-height, .02, dy) * (1. - smoothstep(0., .10, dy));
  float rays = .5 + .5 * sin(p.x * freq * 7. + seed * 3. + t * .25 + sin(p.x * 2.3 + seed) * 1.6);
  return body * (.35 + .65 * smoothstep(.15, .95, rays)) * (.78 + .22 * sin(t * .31 + p.x * 1.7 + seed));
}
void main() {
  vec2 uv = vUv; float aspect = max(uAspect, .5); vec2 p = vec2(uv.x * aspect, uv.y); float t = uTime;
  vec3 col = mix(mix(vec3(.075, .135, .275), vec3(.035, .06, .17), smoothstep(0., .55, uv.y)), vec3(.012, .022, .08), smoothstep(.45, 1., uv.y));
  vec2 sp = vec2(p.x * 46., p.y * 34.), cell = floor(sp);
  vec2 f = fract(sp) - .5 - (vec2(hash21(cell + 7.1), hash21(cell + 3.7)) - .5) * .5;
  float rnd = hash21(cell); float star = step(.955, rnd) * (1. - smoothstep(0., .30, length(f)));
  float tw = .55 + .45 * sin(t * (.8 + rnd * 2.2) + rnd * 40.);
  col += vec3(.8, .88, 1.) * star * tw * smoothstep(.25, .85, uv.y) * .85;
  float edge = smoothstep(0., .22, uv.x) * (1. - smoothstep(.78, 1., uv.x));
  col += (vec3(.20, .95, .62) * aurora(p, t, .4, 1.25, .20, .72, .42) * .55 + vec3(.16, .82, .86) * aurora(p, t, 2.3, .85, -.16, .62, .50) * .42
        + vec3(.60, .40, .96) * aurora(p, t, 4.1, 1.65, .13, .80, .34) * .55 + vec3(.98, .45, .64) * aurora(p, t, 5.6, 1.05, .17, .56, .46) * .40) * edge;
  col += vec3(.10, .16, .28) * (1. - smoothstep(0., .34, uv.y)) * .55;
  vec2 gp = (uv - vec2(.5, .06)) * vec2(aspect, 1.), wp = gp * vec2(1., 2.6);
  col += vec3(.30, .42, .66) * exp(-dot(gp, gp) * 7.5) * .36 + vec3(.95, .78, .55) * exp(-dot(wp, wp) * 9.) * .10;
  col *= 1. - .28 * dot(uv - .5, uv - .5);
  col += (hash21(gl_FragCoord.xy + fract(t)) - .5) * .012;
  gl_FragColor = vec4(clamp(col, 0., 1.), 1.);
}`;

const MAIN_VS = `
attribute vec3 aPosition; attribute vec3 aNormal; attribute vec4 aColor;
uniform mat4 uModel; uniform mat4 uViewProj;
varying vec3 vNormal; varying vec4 vColor; varying vec3 vWorld;
void main() {
  vec4 w = uModel * vec4(aPosition, 1.);
  vWorld = w.xyz; vNormal = mat3(uModel) * aNormal; vColor = aColor;
  gl_Position = uViewProj * w;
}`;

const MAIN_FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vNormal; varying vec4 vColor; varying vec3 vWorld;
uniform vec3 uCamPos; uniform vec3 uLightDir; uniform float uTime;
void main() {
  vec3 base = vColor.rgb; float em = clamp(vColor.a, 0., 1.);
  vec3 N = normalize(vNormal), V = normalize(uCamPos - vWorld), L = normalize(uLightDir);
  float wrap = clamp((dot(N, L) + .28) / 1.28, 0., 1.); wrap = wrap * wrap * (3. - 2. * wrap);
  float fill = clamp(dot(N, normalize(vec3(-.62, .28, -.55))), 0., 1.);
  vec3 ambient = mix(vec3(.14, .19, .32), vec3(.40, .47, .60), .5 + .5 * N.y);
  vec3 keyCol = vec3(1., .88, .72), fillCol = vec3(.40, .58, .92);
  vec3 lit = base * (ambient + keyCol * wrap * .78 + fillCol * fill * .26);
  float gloss = 1. - em; vec3 H = normalize(L + V);
  lit += keyCol * pow(max(dot(N, H), 0.), 46.) * gloss * .55;
  float fres = pow(1. - max(dot(N, V), 0.), 3.);
  lit += vec3(.42, .62, .98) * fres * gloss * .50;
  float pulse = 1. + .07 * sin(uTime * 2.4 + vWorld.x * 2. + vWorld.y * 3.);
  lit = lit * (1. - em * .45) + base * em * 1.15 * pulse;
  vec3 col = lit / (1. + .16 * lit);
  gl_FragColor = vec4(pow(clamp((col - .5) * 1.06 + .52, 0., 1.), vec3(.94)), 1.);
}`;

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const nowMs = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
function easeOutBack(t) { const c1 = 1.70158, c3 = c1 + 1, k = t - 1; return 1 + c3 * k * k * k + c1 * k * k; }

function normalizeConfig(input) {
  const src = input && typeof input === 'object' ? input : {}, pick = (v, list, fb) => (list.includes(v) ? v : fb);
  const extras = Array.isArray(src.extras) ? EXTRAS.filter(id => src.extras.includes(id)) : DEFAULTS.extras.slice();
  return { body: pick(src.body, BODIES, DEFAULTS.body), hat: pick(src.hat, HATS, DEFAULTS.hat), scarf: pick(src.scarf, SCARVES, DEFAULTS.scarf), arms: pick(src.arms, ARMS, DEFAULTS.arms), extras };
}

function viewFor(body) {
  if (VIEWS[body]) return VIEWS[body];
  const l = (BODY_LAYOUT && (BODY_LAYOUT[body] || BODY_LAYOUT.classic)) || {}, h = l.head || [0, 2.86, 0, 0.51], top = h[1] + h[3] + (l.baseY || 0);
  return { dist: top * 2.1, targetY: top * 0.55 };
}

function multiply(out, a, b) {
  for (let c = 0; c < 16; c += 4) for (let r = 0; r < 4; r += 1) out[c + r] = a[r] * b[c] + a[4 + r] * b[c + 1] + a[8 + r] * b[c + 2] + a[12 + r] * b[c + 3];
  return out;
}

function perspective(out, fov, aspect, near, far) {
  const f = 1 / Math.tan(fov / 2), nf = 1 / (near - far);
  out.fill(0); out[0] = f / aspect; out[5] = f; out[10] = (far + near) * nf; out[11] = -1; out[14] = 2 * far * near * nf;
  return out;
}

function lookAt(out, eye, center, up) {
  let zx = eye[0] - center[0], zy = eye[1] - center[1], zz = eye[2] - center[2], len = 1 / (Math.hypot(zx, zy, zz) || 1);
  zx *= len; zy *= len; zz *= len;
  let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
  len = Math.hypot(xx, xy, xz) || 1; xx /= len; xy /= len; xz /= len;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0; out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0; out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
  out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]); out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]); out[15] = 1;
  return out;
}

/* Compile, link, free shaders. */
function makeProgram(gl, vsSource, fsSource) {
  const shaders = [], program = gl.createProgram();
  try {
    if (!program) throw new Error('Lỗi chương trình.');
    for (const [type, source] of [[gl.VERTEX_SHADER, vsSource], [gl.FRAGMENT_SHADER, fsSource]]) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error('Lỗi shader.');
      gl.shaderSource(shader, source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error('Lỗi shader: ' + (gl.getShaderInfoLog(shader) || ''));
      gl.attachShader(program, shader); shaders.push(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Lỗi chương trình: ' + (gl.getProgramInfoLog(program) || ''));
    return program;
  } catch (error) {
    try { gl.deleteProgram(program); } catch (e) {}
    throw error;
  } finally {
    for (const shader of shaders) { try { gl.deleteShader(shader); } catch (e) {} }
  }
}

function normalizeColors(colors, n) {
  if (colors && colors.length >= n * 4) return colors instanceof Float32Array ? colors : new Float32Array(colors);
  const out = new Float32Array(n * 4), rgb = colors && colors.length >= n * 3 ? colors : null;
  for (let i = 0; i < n; i += 1) { out[i * 4] = rgb ? rgb[i * 3] : 1; out[i * 4 + 1] = rgb ? rgb[i * 3 + 1] : 1; out[i * 4 + 2] = rgb ? rgb[i * 3 + 2] : 1; }
  return out;
}

/* Upload-ready parts; empty parts are skipped. */
function buildGeometry(cfg) {
  const raw = [];
  const add = list => {
    for (const part of Array.isArray(list) ? list : []) {
      const pos = part && part.positions, nrm = part && part.normals, idx = part && part.indices;
      if (!pos || !nrm || !idx || pos.length < 9 || idx.length < 3) continue;
      const n = Math.floor(pos.length / 3), indices = idx instanceof Uint16Array ? idx : new Uint16Array(idx);
      if (nrm.length < n * 3 || !indices.length) continue;
      const positions = pos instanceof Float32Array ? pos : new Float32Array(pos), normals = nrm instanceof Float32Array ? nrm : new Float32Array(nrm);
      let cx = 0, cy = 0, cz = 0;
      for (let i = 0; i < n * 3; i += 3) { cx += positions[i]; cy += positions[i + 1]; cz += positions[i + 2]; }
      const order = Number.isFinite(part.order) ? clamp(part.order, 0, 1) : 0.5;
      raw.push({ name: String(part.name || 'part'), order, positions, normals, colors: normalizeColors(part.colors, n), indices, count: indices.length, centroid: [cx / n, cy / n, cz / n], buf: null });
    }
  };
  add(buildBodyParts(cfg)); add(buildOutfitParts(cfg));
  if (!raw.length) throw new Error('Không có hình khối.');
  return raw.sort((a, b) => a.order - b.order);
}

export function createWebGLSnowman(canvas, options = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') throw new Error('Thiếu canvas.');
  let gl = null;
  try { gl = canvas.getContext('webgl', CTX_ATTRS) || canvas.getContext('experimental-webgl', CTX_ATTRS) || null; } catch (error) { gl = null; }
  if (!gl) throw new Error('WebGL không khả dụng.');
  if (gl.isContextLost()) throw new Error('WebGL đã mất context.');

  const doc = canvas.ownerDocument || (typeof document !== 'undefined' ? document : null);
  const win = (doc && doc.defaultView) || (typeof window !== 'undefined' ? window : null);
  options = options || {};
  const onFrame = options.onFrame || null;
  const rafFn = cb => (win && win.requestAnimationFrame ? win.requestAnimationFrame(cb) : setTimeout(() => cb(nowMs()), 16));
  const cafFn = id => (win && win.cancelAnimationFrame ? win.cancelAnimationFrame(id) : clearTimeout(id));
  const on = (target, type, fn) => { if (target && target.addEventListener) target.addEventListener(type, fn); };
  const off = (target, type, fn) => { try { if (target && target.removeEventListener) target.removeEventListener(type, fn); } catch (e) {} };
  const attr = (prog, name) => gl.getAttribLocation(prog, name), uni = (prog, name) => gl.getUniformLocation(prog, name);

  let progBg = null, progMain = null, locBg = null, locMain = null, bgBuf = null, geo = null, config = normalizeConfig(null), configKey = '';
  let disposed = false, contextLost = false, running = false, looping = false, rafId = null, onScreen = true, frameCount = 0, lastDraw = 0;
  let yaw = 0, pitch = 0, lastUserView = -1e12, building = false, buildStart = 0, progress = 1, ro = null, io = null;
  let dist = VIEWS.classic.dist, camY = VIEWS.classic.targetY, targetDist = VIEWS.classic.dist, targetCamY = VIEWS.classic.targetY;
  const proj = new Float32Array(16), view = new Float32Array(16), viewProj = new Float32Array(16), model = new Float32Array(16);
  const eye = [0, 0, 0], center = [0, 0, 0], up = [0, 1, 0];

  const isReduced = () => Boolean(doc && doc.documentElement && doc.documentElement.dataset.motion === 'reduce');
  const hidden = () => Boolean(doc && doc.hidden);

  function initResources() {
    progBg = makeProgram(gl, BG_VS, BG_FS); progMain = makeProgram(gl, MAIN_VS, MAIN_FS);
    locBg = { pos: attr(progBg, 'aPos'), time: uni(progBg, 'uTime'), aspect: uni(progBg, 'uAspect') };
    locMain = {
      pos: attr(progMain, 'aPosition'), nrm: attr(progMain, 'aNormal'), col: attr(progMain, 'aColor'), model: uni(progMain, 'uModel'),
      viewProj: uni(progMain, 'uViewProj'), camPos: uni(progMain, 'uCamPos'), time: uni(progMain, 'uTime'), lightDir: uni(progMain, 'uLightDir'),
    };
    bgBuf = gl.createBuffer();
    if (!bgBuf) throw new Error('Lỗi bộ đệm.');
    gl.bindBuffer(gl.ARRAY_BUFFER, bgBuf); gl.bufferData(gl.ARRAY_BUFFER, BG_QUAD, gl.STATIC_DRAW);
  }

  function releasePart(part) {
    const b = part && part.buf;
    if (!b) return;
    try { gl.deleteBuffer(b.pos); gl.deleteBuffer(b.nrm); gl.deleteBuffer(b.col); gl.deleteBuffer(b.idx); } catch (e) {}
    part.buf = null;
  }

  function releaseResources() {
    for (const part of geo || []) releasePart(part);
    try { if (bgBuf) gl.deleteBuffer(bgBuf); if (progBg) gl.deleteProgram(progBg); if (progMain) gl.deleteProgram(progMain); } catch (e) {}
    bgBuf = progBg = progMain = locBg = locMain = null;
  }

  function uploadPart(part) {
    if (contextLost || gl.isContextLost()) { part.buf = null; return; }
    const buf = {}, list = [['pos', part.positions, gl.ARRAY_BUFFER], ['nrm', part.normals, gl.ARRAY_BUFFER], ['col', part.colors, gl.ARRAY_BUFFER], ['idx', part.indices, gl.ELEMENT_ARRAY_BUFFER]];
    try {
      for (const [key, data, target] of list) {
        buf[key] = gl.createBuffer();
        if (!buf[key]) throw new Error('Lỗi bộ đệm.');
        gl.bindBuffer(target, buf[key]); gl.bufferData(target, data, gl.STATIC_DRAW);
      }
      part.buf = buf;
    } catch (e) { part.buf = null; }
  }

  function swapGeometry(next) {
    const old = geo || [];
    geo = next;
    for (const part of old) releasePart(part);
    if (!contextLost && !gl.isContextLost()) for (const part of geo) uploadPart(part);
    canvas.dataset.parts = String(geo.length);
  }

  function endBuild() { building = false; progress = 1; canvas.dataset.rebuilding = '0'; }

  function markBuildStart() {
    buildStart = nowMs(); lastDraw = 0;
    if (isReduced()) endBuild();
    else { building = true; progress = 0; canvas.dataset.rebuilding = '1'; }
  }

  function setConfig(input, setOpts) {
    if (disposed) return;
    const next = normalizeConfig(input), key = JSON.stringify(next), wantRebuild = Boolean(setOpts && setOpts.rebuild);
    const built = key === configKey && geo ? null : buildGeometry(next);
    const bodyChanged = next.body !== config.body;
    config = next; configKey = key;
    if (bodyChanged) { const target = viewFor(next.body); targetDist = target.dist; targetCamY = target.targetY; }
    if (built) {
      const first = !geo;
      swapGeometry(built);
      if (first || wantRebuild) markBuildStart(); else endBuild();
    } else if (wantRebuild) markBuildStart();
    if (!looping) renderStill();
  }

  function resize() {
    if (disposed) return;
    let rect = null; try { rect = canvas.getBoundingClientRect(); } catch (e) { rect = null; }
    let cw = rect && rect.width > 0 ? rect.width : 0, ch = rect && rect.height > 0 ? rect.height : 0;
    if (!cw || !ch) { cw = 640; ch = 480; }
    const dpr = Math.min(1.5, Math.max(1, (win && win.devicePixelRatio) || 1));
    let w = Math.max(1, Math.round(cw * dpr)), h = Math.max(1, Math.round(ch * dpr));
    if (w * h > MAX_PIXELS) { const s = Math.sqrt(MAX_PIXELS / (w * h)); w = Math.max(1, Math.floor(w * s)); h = Math.max(1, Math.floor(h * s)); }
    canvas.width = w; canvas.height = h;
    if (!contextLost && gl && !gl.isContextLost()) gl.viewport(0, 0, w, h);
    lastDraw = 0; if (!looping) renderStill();
  }

  const canDraw = () => !disposed && !contextLost && gl && !gl.isContextLost() && geo && geo.length > 0 && progMain && progBg && bgBuf;

  function renderStill() {
    if (!canDraw()) return;
    try { draw(nowMs()); } catch (e) {}
  }

  function draw(now) {
    if (!canDraw() || !locBg || !locMain) return;
    const width = canvas.width || 1, height = canvas.height || 1, aspect = width / Math.max(1, height), seconds = now / 1000;
    let p = 1;
    if (building) {
      p = isReduced() ? 1 : clamp((now - buildStart) / BUILD_MS, 0, 1);
      if (p >= 1) { building = false; canvas.dataset.rebuilding = '0'; }
    }
    progress = building ? p : 1;
    const animating = building && p < 1;
    const dt = lastDraw ? clamp((now - lastDraw) / 1000, 0, 0.05) : 0;
    lastDraw = now;
    if (looping) {
      const k = 1 - Math.exp(-7 * dt);
      dist += (targetDist - dist) * k; camY += (targetCamY - camY) * k;
      if (!isReduced() && now - lastUserView > AUTO_DELAY_MS) yaw += dt * AUTO_YAW;
    } else { dist = targetDist; camY = targetCamY; }
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    eye[0] = Math.sin(yaw) * cp * dist; eye[1] = camY + sp * dist; eye[2] = Math.cos(yaw) * cp * dist;
    center[1] = camY;
    perspective(proj, FOV, aspect, 0.1, 40); lookAt(view, eye, center, up); multiply(viewProj, proj, view);

    /* Backdrop, then world. */
    gl.viewport(0, 0, width, height);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    /* Depth clear is masked by depthMask, so enable writes before clearing. */
    gl.depthMask(true);
    gl.clearColor(0.015, 0.025, 0.07, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.depthMask(false);
    gl.useProgram(progBg); gl.bindBuffer(gl.ARRAY_BUFFER, bgBuf);
    gl.enableVertexAttribArray(locBg.pos); gl.vertexAttribPointer(locBg.pos, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1f(locBg.time, seconds); gl.uniform1f(locBg.aspect, aspect); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(locBg.pos);

    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.useProgram(progMain);
    gl.uniformMatrix4fv(locMain.viewProj, false, viewProj); gl.uniform3f(locMain.camPos, eye[0], eye[1], eye[2]);
    gl.uniform3f(locMain.lightDir, 0.44, 0.8, 0.62); gl.uniform1f(locMain.time, seconds);
    gl.enableVertexAttribArray(locMain.pos); gl.enableVertexAttribArray(locMain.nrm); gl.enableVertexAttribArray(locMain.col);
    for (const part of geo) {
      const buf = part.buf;
      if (!buf || !part.count) continue;
      let partModel = IDENTITY;
      if (animating) {
        const u = clamp((p - part.order * 0.72) / 0.28, 0, 1);
        if (u < 1) {
          const s = u <= 0 ? 0 : Math.min(1.04, easeOutBack(u));
          if (s < 0.0001) continue;
          /* T(c)*S(s)*T(-c)*T(0,lift,0) */
          const lift = (1 - easeOutCubic(u)) * 0.35, c = part.centroid, k = 1 - s;
          model.set(IDENTITY); model[0] = s; model[5] = s; model[10] = s;
          model[12] = c[0] * k; model[13] = c[1] * k + lift; model[14] = c[2] * k;
          partModel = model;
        }
      }
      gl.uniformMatrix4fv(locMain.model, false, partModel);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.pos); gl.vertexAttribPointer(locMain.pos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.nrm); gl.vertexAttribPointer(locMain.nrm, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.col); gl.vertexAttribPointer(locMain.col, 4, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf.idx); gl.drawElements(gl.TRIANGLES, part.count, gl.UNSIGNED_SHORT, 0);
    }
    gl.disableVertexAttribArray(locMain.pos); gl.disableVertexAttribArray(locMain.nrm); gl.disableVertexAttribArray(locMain.col);
    frameCount += 1; canvas.dataset.frames = String(frameCount);
    if (onFrame) { try { onFrame({ backend: 'webgl', progress, rebuilding: building }); } catch (e) {} }
  }

  function schedule() { if (looping || disposed || contextLost) return; looping = true; rafId = rafFn(frame); }
  function cancelLoop() { looping = false; if (rafId != null) { try { cafFn(rafId); } catch (e) {} rafId = null; } }

  function frame(stamp) {
    rafId = null;
    if (!looping || disposed || contextLost) { looping = false; return; }
    if (hidden() || !onScreen || isReduced()) { looping = false; lastDraw = 0; if (!hidden() && onScreen) renderStill(); return; }
    const now = typeof stamp === 'number' && Number.isFinite(stamp) ? stamp : nowMs();
    try { draw(now); } catch (e) { looping = false; return; }
    if (looping && !disposed && !contextLost) rafId = rafFn(frame);
  }

  function resume() {
    if (disposed || contextLost || !running) return;
    if (isReduced()) { cancelLoop(); renderStill(); return; }
    if (!hidden() && onScreen) schedule();
  }
  function onVisibility() { if (!disposed) { lastDraw = 0; if (hidden()) cancelLoop(); else resume(); } }
  function onIntersect(entries) {
    const last = entries && entries.length ? entries[entries.length - 1] : null;
    onScreen = !last || Boolean(last.isIntersecting); lastDraw = 0;
    if (onScreen) resume(); else cancelLoop();
  }
  function onResize() { resize(); }
  function onContextLost(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    contextLost = true; cancelLoop(); lastDraw = 0;
  }
  function onContextRestored() {
    if (disposed) return;
    contextLost = false;
    try { initResources(); for (const part of geo || []) uploadPart(part); } catch (e) { contextLost = true; return; }
    lastDraw = 0; resume();
  }

  function start() {
    if (disposed) return;
    running = true;
    if (contextLost) return;
    if (isReduced()) { cancelLoop(); renderStill(); return; }
    if (!hidden() && onScreen) schedule();
  }
  function stop() { running = false; cancelLoop(); }
  function setView(nextYaw, nextPitch) {
    if (disposed) return;
    const y = Number(nextYaw), p = Number(nextPitch);
    if (Number.isFinite(y)) yaw = y;
    if (Number.isFinite(p)) pitch = clamp(p, PITCH_MIN, PITCH_MAX);
    lastUserView = nowMs();
    if (!looping) renderStill();
  }
  function getView() { return { yaw, pitch }; }
  function snapshot() {
    if (disposed) return null;
    try { if (canDraw()) draw(nowMs()); const url = canvas.toDataURL('image/png'); return typeof url === 'string' ? url : null; } catch (e) { return null; }
  }

  function dispose() {
    if (disposed) return;
    disposed = true; running = false; cancelLoop();
    off(canvas, 'webglcontextlost', onContextLost); off(canvas, 'webglcontextrestored', onContextRestored);
    off(win, 'resize', onResize); off(doc, 'visibilitychange', onVisibility);
    for (const observer of [ro, io]) { try { observer && observer.disconnect(); } catch (e) {} }
    ro = io = null;
    releaseResources();
  }

  try { initResources(); } catch (error) { releaseResources(); throw new Error('Lỗi khởi tạo WebGL: ' + ((error && error.message) || error)); }
  canvas.dataset.backend = 'webgl'; canvas.dataset.frames = '0'; canvas.dataset.rebuilding = '0';
  on(canvas, 'webglcontextlost', onContextLost); on(canvas, 'webglcontextrestored', onContextRestored);
  on(win, 'resize', onResize); on(doc, 'visibilitychange', onVisibility);
  if (win && win.ResizeObserver) { try { ro = new win.ResizeObserver(() => resize()); ro.observe(canvas); } catch (e) { ro = null; } }
  if (win && win.IntersectionObserver) { try { io = new win.IntersectionObserver(onIntersect, { threshold: 0.01 }); io.observe(canvas); } catch (e) { io = null; } }
  resize();

  return { backend: 'webgl', setConfig, start, stop, resize, setView, getView, snapshot, dispose };
}
