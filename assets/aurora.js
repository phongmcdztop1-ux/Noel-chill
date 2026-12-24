// Noël — animated northern-lights centrepiece.
// Vanilla ES module, zero dependencies. Everything is painted into a small
// offscreen buffer and upscaled (buffer → display canvas → CSS) so the
// curtains stay silky and soft while the GPU does very little work.

const TAU = Math.PI * 2;
const STATIC_TIME = 21.6; // fixed, carefully composed frame for reduced motion
const HORIZON = 0.84; // horizon line as a fraction of scene height
const HORIZON_START = 0.8;
const COL_W_FACTOR = 1.5; // sprite width relative to column spacing
const BLOOM_ALPHA = 0.42;
const REFLECTION_ALPHA = 0.085;

const INERT = Object.freeze({
  start() {},
  stop() {},
  resize() {},
  dispose() {},
});

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const mod = (v, m) => ((v % m) + m) % m;
const rgba = (rgb, a) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;
const mixRgb = (a, b, k) => [
  Math.round(a[0] + (b[0] - a[0]) * k),
  Math.round(a[1] + (b[1] - a[1]) * k),
  Math.round(a[2] + (b[2] - a[2]) * k),
];

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* -------------------------------------------------------------- palettes -- */

// Star colours: mostly cool white, with a handful of tinted stars.
const STAR_COLORS = [
  { key: 'white', rgb: [244, 248, 255], weight: 58 },
  { key: 'ice', rgb: [196, 228, 255], weight: 19 },
  { key: 'warm', rgb: [255, 232, 198], weight: 6 },
  { key: 'pink', rgb: [255, 168, 214], weight: 5 },
  { key: 'cyan', rgb: [150, 236, 255], weight: 5 },
  { key: 'violet', rgb: [198, 176, 255], weight: 5 },
  { key: 'gold', rgb: [255, 214, 140], weight: 2 },
];

const EXTRA_GLOW_COLORS = {
  emerald: [140, 250, 190],
  blossom: [255, 190, 220],
};

// Five layered curtains, back to front. `low` paints the bright lower hem,
// `mid` the body of the rays and `top` their fading upper tips.
const RIBBON_DEFS = [
  {
    name: 'violet veil',
    top: [92, 74, 214], mid: [138, 92, 238], low: [205, 110, 232],
    alpha: 0.4, n: 110, u0: -0.06, u1: 1.04, fadeIn: 0.16, fadeOut: 0.14,
    hem: 0.6, hemAmp: 0.065, hemAmp2: 0.022, hemK1: 0.95, hemK2: 2.15, hemS1: 0.33, hemS2: 0.24, tilt: -0.02,
    hgt: 0.52, hgtAmp: 0.16, hgtK: 0.8, hgtS: 0.27,
    rayK1: 1.35, rayK2: 4.3, rayK3: 9.1, waveSpeed: 0.42,
    breathSpeed: 0.21, breathPhase: 0.4,
  },
  {
    name: 'teal sweep',
    top: [26, 120, 190], mid: [24, 178, 188], low: [72, 236, 196],
    alpha: 0.56, n: 136, u0: -0.05, u1: 0.93, fadeIn: 0.16, fadeOut: 0.14,
    hem: 0.675, hemAmp: 0.062, hemAmp2: 0.02, hemK1: 1.15, hemK2: 2.4, hemS1: 0.29, hemS2: 0.21, tilt: -0.03,
    hgt: 0.46, hgtAmp: 0.17, hgtK: 0.9, hgtS: 0.31,
    rayK1: 1.6, rayK2: 4.8, rayK3: 10.2, waveSpeed: 0.5,
    breathSpeed: 0.18, breathPhase: 2.1,
  },
  {
    name: 'emerald crown',
    top: [16, 128, 108], mid: [28, 210, 136], low: [128, 255, 168],
    alpha: 0.86, n: 156, u0: -0.04, u1: 0.84, fadeIn: 0.15, fadeOut: 0.16,
    hem: 0.752, hemAmp: 0.044, hemAmp2: 0.018, hemK1: 1.3, hemK2: 2.7, hemS1: 0.36, hemS2: 0.25, tilt: -0.022,
    hgt: 0.5, hgtAmp: 0.17, hgtK: 1.0, hgtS: 0.29,
    rayK1: 1.9, rayK2: 5.2, rayK3: 11.3, waveSpeed: 0.58,
    breathSpeed: 0.17, breathPhase: 1.2,
  },
  {
    name: 'cyan ribbon',
    top: [30, 108, 200], mid: [46, 186, 236], low: [150, 242, 255],
    alpha: 0.5, n: 116, u0: 0.16, u1: 1.04, fadeIn: 0.18, fadeOut: 0.13,
    hem: 0.72, hemAmp: 0.05, hemAmp2: 0.016, hemK1: 1.5, hemK2: 3.0, hemS1: 0.4, hemS2: 0.3, tilt: 0.022,
    hgt: 0.36, hgtAmp: 0.18, hgtK: 1.1, hgtS: 0.35,
    rayK1: 2.2, rayK2: 5.6, rayK3: 10.6, waveSpeed: 0.66,
    breathSpeed: 0.23, breathPhase: 3.4,
  },
  {
    name: 'rose accent',
    top: [150, 60, 170], mid: [236, 92, 168], low: [255, 168, 204],
    alpha: 0.44, n: 88, u0: 0.38, u1: 0.99, fadeIn: 0.2, fadeOut: 0.12,
    hem: 0.78, hemAmp: 0.026, hemAmp2: 0.01, hemK1: 1.8, hemK2: 3.3, hemS1: 0.44, hemS2: 0.34, tilt: 0.014,
    hgt: 0.22, hgtAmp: 0.15, hgtK: 1.3, hgtS: 0.42,
    rayK1: 2.5, rayK2: 6.0, rayK3: 11.8, waveSpeed: 0.72,
    breathSpeed: 0.26, breathPhase: 4.6,
  },
];

/* --------------------------------------------------------------- sprites -- */

// A narrow vertical gradient column: transparent tip, fading body, bright hem.
// A horizontal alpha mask softens the column edges so neighbours overlap.
function makeRibbonSprite(doc, top, mid, low, flip) {
  const w = 32;
  const h = 256;
  const c = doc.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) return c;
  const v = g.createLinearGradient(0, 0, 0, h);
  v.addColorStop(0, rgba(top, 0));
  v.addColorStop(0.07, rgba(top, 0.08));
  v.addColorStop(0.22, rgba(mid, 0.24));
  v.addColorStop(0.46, rgba(mid, 0.48));
  v.addColorStop(0.66, rgba(mixRgb(mid, low, 0.45), 0.68));
  v.addColorStop(0.84, rgba(mixRgb(mid, low, 0.85), 0.95));
  v.addColorStop(0.92, rgba(low, 1));
  v.addColorStop(0.97, rgba(low, 0.52));
  v.addColorStop(1, rgba(low, 0));
  g.fillStyle = v;
  g.fillRect(0, 0, w, h);
  const m = g.createLinearGradient(0, 0, w, 0);
  m.addColorStop(0, 'rgba(0,0,0,0)');
  m.addColorStop(0.22, 'rgba(0,0,0,0.34)');
  m.addColorStop(0.5, 'rgba(0,0,0,1)');
  m.addColorStop(0.78, 'rgba(0,0,0,0.34)');
  m.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in';
  g.fillStyle = m;
  g.fillRect(0, 0, w, h);
  if (!flip) return c;
  const f = doc.createElement('canvas');
  f.width = w;
  f.height = h;
  const fg = f.getContext('2d');
  if (!fg) return c;
  fg.translate(0, h);
  fg.scale(1, -1);
  fg.drawImage(c, 0, 0);
  return f;
}

// Soft radial glow used for stars, sparkles, shooting-star heads and haze.
function makeGlowSprite(doc, rgb) {
  const size = 64;
  const c = doc.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  if (!g) return c;
  const r = size / 2;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  grad.addColorStop(0, rgba(rgb, 1));
  grad.addColorStop(0.16, rgba(rgb, 0.72));
  grad.addColorStop(0.42, rgba(rgb, 0.22));
  grad.addColorStop(0.72, rgba(rgb, 0.06));
  grad.addColorStop(1, rgba(rgb, 0));
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

function buildRibbons(doc) {
  const smooth = (x) => {
    const v = clamp(x, 0, 1);
    return v * v * (3 - 2 * v);
  };
  return RIBBON_DEFS.map((def, index) => {
    const n = def.n;
    const us = new Float32Array(n);
    const envs = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const ti = i / (n - 1);
      us[i] = def.u0 + (def.u1 - def.u0) * ti;
      envs[i] = smooth(ti / def.fadeIn) * (1 - smooth((ti - (1 - def.fadeOut)) / def.fadeOut));
    }
    return {
      ...def,
      n,
      us,
      envs,
      seed: 1.7 + index * 13.37,
      sprite: makeRibbonSprite(doc, def.top, def.mid, def.low, false),
      flip: makeRibbonSprite(doc, def.top, def.mid, def.low, true),
    };
  });
}

/* ------------------------------------------------------------- starfield -- */

function buildStars(W, H) {
  const rnd = mulberry32(0x51a7c0de);
  const count = clamp(Math.round((W * H) / 5200), 96, 136);
  const k = clamp(W / 940, 0.72, 1.2);
  const totalWeight = STAR_COLORS.reduce((sum, c) => sum + c.weight, 0);
  const list = [];
  for (let i = 0; i < count; i++) {
    let roll = rnd() * totalWeight;
    let color = 0;
    for (let c = 0; c < STAR_COLORS.length; c++) {
      roll -= STAR_COLORS[c].weight;
      if (roll <= 0) { color = c; break; }
    }
    const big = rnd() < 0.09;
    const r = (big ? 1.15 + rnd() * 0.75 : 0.45 + rnd() * rnd() * 1.05) * k;
    list.push({
      u: 0.01 + rnd() * 0.98,
      yf: 0.012 + Math.pow(rnd(), 1.18) * 0.76,
      r,
      color,
      big,
      spike: big && rnd() < 0.55,
      glow: (7 + rnd() * 9) * k,
      base: big ? 0.86 + rnd() * 0.14 : 0.46 + rnd() * 0.54,
      tw: 0.5 + rnd() * 2.2,
      ph: rnd() * TAU,
    });
  }
  list.sort((a, b) => a.color - b.color);
  return list;
}

function buildParticles(W, H) {
  const rnd = mulberry32(0x9a71c0de);
  const count = clamp(Math.round((W * H) / 16000), 22, 36);
  const k = clamp(W / 940, 0.7, 1.25);
  const keys = ['emerald', 'cyan', 'pink', 'gold', 'violet', 'ice', 'emerald', 'cyan', 'pink'];
  const list = [];
  for (let i = 0; i < count; i++) {
    list.push({
      key: keys[(rnd() * keys.length) | 0],
      u: 0.03 + rnd() * 0.94,
      y0: rnd() * 0.74,
      vy: 0.006 + rnd() * 0.012,
      sway: 0.008 + rnd() * 0.022,
      swaySpeed: 0.22 + rnd() * 0.55,
      ph: rnd() * TAU,
      size: (10 + rnd() * 15) * k,
      tw: 0.7 + rnd() * 1.6,
      base: 0.18 + rnd() * 0.26,
    });
  }
  return list;
}

/* ---------------------------------------------------------------- mount -- */

export function mountAurora(canvas) {
  if (!canvas || typeof canvas.getContext !== 'function' || !canvas.dataset) return INERT;
  const doc = canvas.ownerDocument || (typeof document !== 'undefined' ? document : null);
  if (!doc) return INERT;
  const win = doc.defaultView || (typeof window !== 'undefined' ? window : null);
  const rootEl = doc.documentElement;
  if (!win || !rootEl) return INERT;

  let mainCtx = null;
  try { mainCtx = canvas.getContext('2d'); } catch (err) { mainCtx = null; }
  if (!mainCtx) return INERT; // no 2D canvas → leave the CSS gradient fallback untouched

  let buffer = null;
  let bctx = null;
  let bloom = null;
  let blctx = null;
  try {
    buffer = doc.createElement('canvas');
    bloom = doc.createElement('canvas');
    bctx = buffer.getContext('2d');
    blctx = bloom.getContext('2d');
  } catch (err) { bctx = null; blctx = null; }
  if (!bctx || !blctx) return INERT;

  /* ------------------------------------------------------------ state -- */
  let disposed = false;
  let wanted = false;
  let rafId = 0;
  let lastRaf = 0;
  let time = 0;
  let frames = 0;
  let staticValid = false;

  let Wl = 0;
  let Hl = 0;
  let bw = 0;
  let bh = 0;
  let bw2 = 0;
  let bh2 = 0;
  let mainW = 0;
  let mainH = 0;
  let nightVeil = null;
  let horizonBand = null;
  let stars = [];
  let particles = [];
  let ro = null;
  let mo = null;

  const glows = {};
  for (const c of STAR_COLORS) glows[c.key] = makeGlowSprite(doc, c.rgb);
  for (const key of Object.keys(EXTRA_GLOW_COLORS)) glows[key] = makeGlowSprite(doc, EXTRA_GLOW_COLORS[key]);
  const starCss = STAR_COLORS.map((c) => `rgb(${c.rgb[0]},${c.rgb[1]},${c.rgb[2]})`);
  const ribbons = buildRibbons(doc);

  const isReduced = () => rootEl.dataset.motion === 'reduce';

  /* ------------------------------------------------------- measurement -- */

  function measure() {
    let rect = null;
    try { rect = canvas.getBoundingClientRect(); } catch (err) { rect = null; }
    let cssW = rect ? rect.width : 0;
    let cssH = rect ? rect.height : 0;
    if (!(cssW > 1 && cssH > 1)) {
      const parent = canvas.parentElement;
      if (parent && parent.clientWidth > 1 && parent.clientHeight > 1) {
        cssW = parent.clientWidth;
        cssH = parent.clientHeight;
      }
    }
    if (!(cssW > 1 && cssH > 1)) { cssW = 960; cssH = 540; }
    cssW = clamp(cssW, 2, 4096);
    cssH = clamp(cssH, 2, 4096);

    // Display backing store: DPR is capped at 1 and the area is capped too.
    const sMain = Math.min(1, 1600 / cssW, 1000 / cssH);
    const mW = Math.max(2, Math.round(cssW * sMain));
    const mH = Math.max(2, Math.round(cssH * sMain));

    // Logical scene space: width capped, aspect kept, area bounded.
    let W = Math.min(cssW, 1024);
    let H = Math.max(1, W * (cssH / cssW));
    const area = W * H;
    if (area > 700000) {
      const f = Math.sqrt(700000 / area);
      W *= f;
      H *= f;
    }

    // Internal buffer: 70–78% of the logical scene (~0.7 MP at most).
    const k = W < 460 ? 0.78 : 0.7;
    const nBW = Math.max(48, Math.round(W * k));
    const nBH = Math.max(48, Math.round(H * k));

    const mainSizeChanged = mW !== mainW || mH !== mainH || canvas.width !== mW || canvas.height !== mH;
    const bufChanged = W !== Wl || H !== Hl || nBW !== bw || nBH !== bh || mainSizeChanged;
    if (!bufChanged) return false;

    if (mainSizeChanged) {
      canvas.width = mW;
      canvas.height = mH;
    }
    mainW = mW;
    mainH = mH;
    Wl = W;
    Hl = H;
    bw = nBW;
    bh = nBH;
    buffer.width = bw;
    buffer.height = bh;
    bw2 = Math.max(2, Math.round(bw / 4));
    bh2 = Math.max(2, Math.round(bh / 4));
    bloom.width = bw2;
    bloom.height = bh2;
    rebuildCached();
    stars = buildStars(Wl, Hl);
    particles = buildParticles(Wl, Hl);
    mainCtx.imageSmoothingEnabled = true;
    try { mainCtx.imageSmoothingQuality = 'high'; } catch (err) { /* older engines */ }
    return true;
  }

  // Gradients depend only on the scene size, so they are rebuilt on resize only.
  function rebuildCached() {
    bctx.setTransform(bw / Wl, 0, 0, bh / Hl, 0, 0);
    bctx.globalCompositeOperation = 'source-over';
    bctx.globalAlpha = 1;
    const veil = bctx.createLinearGradient(0, 0, 0, Hl);
    veil.addColorStop(0, 'rgba(3,7,22,0.34)');
    veil.addColorStop(0.42, 'rgba(4,10,28,0.10)');
    veil.addColorStop(0.7, 'rgba(4,10,26,0.02)');
    veil.addColorStop(1, 'rgba(2,7,20,0.24)');
    nightVeil = veil;
    const band = bctx.createLinearGradient(0, Hl * HORIZON_START, 0, Hl);
    band.addColorStop(0, 'rgba(80,220,190,0)');
    band.addColorStop(0.16, 'rgba(86,226,196,0.11)');
    band.addColorStop(0.46, 'rgba(86,150,235,0.06)');
    band.addColorStop(0.78, 'rgba(196,112,228,0.045)');
    band.addColorStop(1, 'rgba(10,20,48,0)');
    horizonBand = band;
  }

  /* --------------------------------------------------------------- stars -- */

  function drawStars(ctx, t, W, H) {
    let col = -1;
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const x = s.u * W;
      const y = s.yf * H;
      const k = 0.5 + 0.5 * Math.sin(t * s.tw + s.ph);
      const a = s.base * (0.42 + 0.58 * k * k);
      if (a < 0.04) continue;
      if (s.color !== col) {
        col = s.color;
        ctx.fillStyle = starCss[col];
      }
      if (s.big) {
        const gs = s.glow * (0.8 + 0.25 * k);
        ctx.globalAlpha = Math.min(1, a * 0.85);
        ctx.drawImage(glows[STAR_COLORS[col].key], x - gs * 0.5, y - gs * 0.5, gs, gs);
      }
      ctx.globalAlpha = Math.min(1, a);
      ctx.beginPath();
      ctx.arc(x, y, s.r, 0, TAU);
      ctx.fill();
      if (s.spike) {
        const sp = k * k * k * k;
        if (sp > 0.1) {
          const len = s.r * (2.4 + 3.6 * sp);
          const th = Math.max(0.34, s.r * 0.36);
          ctx.globalAlpha = Math.min(1, a * sp * 0.75);
          ctx.fillRect(x - len, y - th * 0.5, len * 2, th);
          ctx.fillRect(x - th * 0.5, y - len, th, len * 2);
        }
      }
    }
  }

  /* ------------------------------------------------------ shooting star -- */

  const shooting = {
    active: false,
    startT: 0,
    dur: 1.2,
    x0: 0.2,
    y0: 0.12,
    ux: 1,
    uy: 0.3,
    travel: 0.4,
    len: 0.18,
    nextAt: 2.4,
  };

  function spawnShooting(t) {
    const dir = Math.random() < 0.5 ? -1 : 1;
    const ang = ((15 + Math.random() * 13) * Math.PI) / 180;
    shooting.ux = dir * Math.cos(ang);
    shooting.uy = Math.sin(ang);
    shooting.x0 = dir > 0 ? 0.08 + Math.random() * 0.34 : 0.58 + Math.random() * 0.34;
    shooting.y0 = 0.05 + Math.random() * 0.2;
    shooting.len = 0.14 + Math.random() * 0.09;
    // Keep the arc in the sky on short, wide canvases.
    const maxTravel = Wl > 0 && Hl > 0
      ? Math.max(0.06, ((0.76 - shooting.y0) * Hl) / (Math.max(0.2, shooting.uy) * Wl))
      : 0.34;
    shooting.travel = Math.min(0.34 + Math.random() * 0.16, maxTravel);
    shooting.dur = 0.95 + Math.random() * 0.5;
    shooting.startT = t;
    shooting.active = true;
    shooting.nextAt = t + shooting.dur + 6 + Math.random() * 6; // one every 6–12 s
  }

  function updateShooting(t) {
    if (shooting.active && t - shooting.startT >= shooting.dur) shooting.active = false;
    if (!shooting.active && t >= shooting.nextAt) spawnShooting(t);
  }

  function drawShootingStar(ctx, t, W, H) {
    if (!shooting.active) return;
    const p = (t - shooting.startT) / shooting.dur;
    if (p < 0 || p >= 1) return;
    const env = Math.pow(Math.sin(Math.PI * p), 0.65);
    const hx = (shooting.x0 + shooting.ux * shooting.travel * p) * W;
    const hy = shooting.y0 * H + shooting.uy * shooting.travel * p * W;
    const len = shooting.len * W;
    const tx = hx - shooting.ux * len;
    const ty = hy - shooting.uy * len;
    const wpx = Math.max(1.1, 1.7 * (W / 900));
    const grad = ctx.createLinearGradient(tx, ty, hx, hy);
    grad.addColorStop(0, 'rgba(120,210,255,0)');
    grad.addColorStop(0.45, 'rgba(150,225,255,0.32)');
    grad.addColorStop(0.82, 'rgba(215,242,255,0.85)');
    grad.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.globalAlpha = env;
    ctx.strokeStyle = grad;
    ctx.lineWidth = wpx;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    ctx.lineCap = 'butt';
    const gs = 30 * (W / 900);
    ctx.globalAlpha = env * 0.9;
    ctx.drawImage(glows.white, hx - gs * 0.5, hy - gs * 0.5, gs, gs);
    ctx.globalAlpha = env;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(hx, hy, wpx * 0.9, 0, TAU);
    ctx.fill();
  }

  /* ------------------------------------------------------------- ribbons -- */

  function drawRibbons(ctx, t, W, H) {
    for (let r = 0; r < ribbons.length; r++) {
      const rb = ribbons[r];
      const n = rb.n;
      const us = rb.us;
      const envs = rb.envs;
      const spacing = ((rb.u1 - rb.u0) * W) / (n - 1);
      const cw = spacing * COL_W_FACTOR;
      const half = cw * 0.5;
      const seed = rb.seed;
      const ws = rb.waveSpeed;
      const s1 = seed;
      const s2 = seed * 2.3 + 1.1;
      const s3 = seed * 0.6 + 2.4;
      const ambient = 0.82 + 0.18 * Math.sin(t * rb.breathSpeed + rb.breathPhase);
      const baseAlpha = rb.alpha * ambient;
      const hemBase = H * rb.hem;
      const hgtBase = H * rb.hgt;
      const amp1 = H * rb.hemAmp;
      const amp2 = H * rb.hemAmp2;
      const tilt = H * rb.tilt;
      for (let i = 0; i < n; i++) {
        const env = envs[i];
        if (env <= 0) continue;
        const u = us[i];
        const x = u * W;
        if (x < -cw || x > W + cw) continue;
        const p1 = 0.5 + 0.5 * Math.sin(TAU * u * rb.rayK1 + t * ws + s1);
        const p2 = 0.5 + 0.5 * Math.sin(TAU * u * rb.rayK2 - t * ws * 1.43 + s2);
        const p3 = 0.5 + 0.5 * Math.sin(TAU * u * rb.rayK3 + t * ws * 0.77 + s3);
        const ray = 0.14 + 0.4 * p1 + 0.34 * p2 * (0.45 + 0.55 * p1) + 0.18 * p3 * (0.35 + 0.65 * p2);
        const grain = 0.86 + 0.14 * Math.sin(i * 2.399 + t * (0.8 + seed * 0.12) + seed * 3.1);
        let a = baseAlpha * env * ray * grain;
        if (a <= 0.004) continue;
        if (a > 1) a = 1;
        const hemY = hemBase
          + amp1 * Math.sin(TAU * u * rb.hemK1 + t * rb.hemS1 + seed)
          + amp2 * Math.sin(TAU * u * rb.hemK2 - t * rb.hemS2 + seed * 1.7)
          + tilt * (u - 0.5);
        const height = hgtBase * (
          1 + rb.hgtAmp * Math.sin(TAU * u * rb.hgtK + t * rb.hgtS + seed * 1.3)
          + 0.05 * Math.sin(TAU * 2.7 * u - t * 0.37 + seed)
        );
        ctx.globalAlpha = a;
        ctx.drawImage(rb.sprite, x - half, hemY - height, cw, height);
      }
    }
  }

  // Mirrored, compressed shimmer in the bottom band: flipped sprites keep the
  // bright hem closest to the horizon and fade out toward the viewer.
  function drawReflection(ctx, t, W, H) {
    const horizonY = H * HORIZON;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, horizonY, W, H - horizonY);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    const STEP = 3;
    for (let r = 0; r < ribbons.length; r++) {
      const rb = ribbons[r];
      const n = rb.n;
      const us = rb.us;
      const envs = rb.envs;
      const spacing = ((rb.u1 - rb.u0) * W) / (n - 1);
      const cw = spacing * COL_W_FACTOR * 3.6;
      const half = cw * 0.5;
      const seed = rb.seed;
      const ws = rb.waveSpeed;
      const s1 = seed;
      const s2 = seed * 2.3 + 1.1;
      const s3 = seed * 0.6 + 2.4;
      const ambient = 0.82 + 0.18 * Math.sin(t * rb.breathSpeed + rb.breathPhase);
      const baseAlpha = rb.alpha * ambient * REFLECTION_ALPHA;
      const hemBase = H * rb.hem;
      const hgtBase = H * rb.hgt;
      const amp1 = H * rb.hemAmp;
      const amp2 = H * rb.hemAmp2;
      const tilt = H * rb.tilt;
      for (let i = 0; i < n; i += STEP) {
        const env = envs[i];
        if (env <= 0) continue;
        const u = us[i];
        const x = u * W;
        if (x < -cw || x > W + cw) continue;
        const hemY = hemBase
          + amp1 * Math.sin(TAU * u * rb.hemK1 + t * rb.hemS1 + seed)
          + amp2 * Math.sin(TAU * u * rb.hemK2 - t * rb.hemS2 + seed * 1.7)
          + tilt * (u - 0.5);
        if (hemY > horizonY + 0.012 * H) continue;
        const p1 = 0.5 + 0.5 * Math.sin(TAU * u * rb.rayK1 + t * ws + s1);
        const p2 = 0.5 + 0.5 * Math.sin(TAU * u * rb.rayK2 - t * ws * 1.43 + s2);
        const p3 = 0.5 + 0.5 * Math.sin(TAU * u * rb.rayK3 + t * ws * 0.77 + s3);
        const ray = 0.14 + 0.4 * p1 + 0.34 * p2 * (0.45 + 0.55 * p1) + 0.18 * p3 * (0.35 + 0.65 * p2);
        let a = baseAlpha * env * ray;
        if (a <= 0.003) continue;
        if (a > 1) a = 1;
        const height = hgtBase * (1 + rb.hgtAmp * Math.sin(TAU * u * rb.hgtK + t * rb.hgtS + seed * 1.3));
        const reflTop = horizonY + (horizonY - hemY) * 0.2 + 0.5;
        ctx.globalAlpha = a;
        ctx.drawImage(rb.flip, x - half, reflTop, cw, height * 0.42);
      }
    }
    ctx.restore();
  }

  /* ----------------------------------------------------------- particles -- */

  function drawParticles(ctx, t, W, H) {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const k = 0.5 + 0.5 * Math.sin(t * p.tw + p.ph);
      const a = p.base * (0.28 + 0.72 * k * k);
      if (a < 0.015) continue;
      const yf = 0.06 + mod(p.y0 - t * p.vy, 0.74);
      const x = (p.u + p.sway * Math.sin(t * p.swaySpeed + p.ph)) * W;
      const y = yf * H;
      const gs = p.size * (0.8 + 0.3 * k);
      ctx.globalAlpha = a > 1 ? 1 : a;
      ctx.drawImage(glows[p.key], x - gs * 0.5, y - gs * 0.5, gs, gs);
    }
  }

  /* --------------------------------------------------------------- frame -- */

  function renderFrame(t, live) {
    const ctx = bctx;
    const W = Wl;
    const H = Hl;
    if (!(W > 0 && H > 0) || !nightVeil || !horizonBand) return;

    ctx.setTransform(bw / W, 0, 0, bh / H, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = nightVeil;
    ctx.fillRect(0, 0, W, H);

    // Everything luminous is composited additively.
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = horizonBand;
    ctx.fillRect(0, H * HORIZON_START, W, H * (1 - HORIZON_START));
    drawStars(ctx, t, W, H);
    if (live) drawShootingStar(ctx, t, W, H);
    drawRibbons(ctx, t, W, H);
    drawReflection(ctx, t, W, H);
    drawParticles(ctx, t, W, H);

    // Cheap bloom: blur by downscaling the buffer 4× and adding it back.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    blctx.setTransform(1, 0, 0, 1, 0, 0);
    blctx.globalCompositeOperation = 'source-over';
    blctx.globalAlpha = 1;
    blctx.clearRect(0, 0, bw2, bh2);
    blctx.drawImage(buffer, 0, 0, bw, bh, 0, 0, bw2, bh2);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = BLOOM_ALPHA;
    ctx.drawImage(bloom, 0, 0, bw2, bh2, 0, 0, bw, bh);

    // Present the soft buffer on the display canvas.
    mainCtx.setTransform(1, 0, 0, 1, 0, 0);
    mainCtx.globalCompositeOperation = 'source-over';
    mainCtx.globalAlpha = 1;
    mainCtx.clearRect(0, 0, mainW, mainH);
    mainCtx.drawImage(buffer, 0, 0, bw, bh, 0, 0, mainW, mainH);
  }

  /* ------------------------------------------------------------- runtime -- */

  function bumpFrames() {
    frames += 1;
    canvas.dataset.frames = String(frames);
  }

  function cancelLoop() {
    if (rafId) {
      try { win.cancelAnimationFrame(rafId); } catch (err) { /* ignore */ }
      rafId = 0;
    }
    lastRaf = 0;
  }

  function tick(now) {
    rafId = 0;
    if (disposed || !wanted || isReduced() || doc.hidden) return;
    const dt = lastRaf ? clamp((now - lastRaf) / 1000, 0, 0.05) : 1 / 60;
    lastRaf = now;
    time += dt;
    updateShooting(time);
    renderFrame(time, true);
    bumpFrames();
    if (wanted && !disposed && !isReduced() && !doc.hidden) {
      rafId = win.requestAnimationFrame(tick);
    }
  }

  function startLoop() {
    if (disposed || rafId || !wanted || isReduced() || doc.hidden) return;
    if (!(Wl > 0)) measure();
    if (!(Wl > 0)) return;
    lastRaf = 0;
    canvas.dataset.motion = 'full';
    canvas.dataset.aurora = 'running';
    rafId = win.requestAnimationFrame(tick);
  }

  // One tasteful, fully composed still frame (no shooting star, fixed time).
  function drawStatic() {
    if (disposed) return;
    cancelLoop();
    if (!(Wl > 0)) measure();
    if (!(Wl > 0)) return;
    time = STATIC_TIME;
    shooting.active = false;
    shooting.nextAt = time + 1.8 + Math.random() * 2.4;
    renderFrame(time, false);
    bumpFrames();
    staticValid = true;
    canvas.dataset.motion = 'reduce';
    canvas.dataset.aurora = 'static';
  }

  function start() {
    if (disposed) return;
    const red = isReduced();
    canvas.dataset.motion = red ? 'reduce' : 'full';
    const wasWanted = wanted;
    wanted = true;
    if (red) {
      cancelLoop();
      if (wasWanted && staticValid) {
        canvas.dataset.aurora = 'static';
        return;
      }
      drawStatic();
      return;
    }
    if (!wasWanted) shooting.nextAt = Math.max(shooting.nextAt, time + 1.4 + Math.random() * 1.8);
    if (wasWanted && (rafId || doc.hidden)) return;
    if (doc.hidden) {
      canvas.dataset.aurora = 'stopped';
      return;
    }
    startLoop();
  }

  function stop() {
    wanted = false;
    cancelLoop();
    if (!disposed) canvas.dataset.aurora = 'stopped';
  }

  function resize() {
    if (disposed) return;
    let changed = false;
    try { changed = measure(); } catch (err) { changed = false; }
    if (!changed) return;
    staticValid = false;
    if (wanted && isReduced()) drawStatic();
  }

  function onMotionChange() {
    if (disposed) return;
    const red = isReduced();
    canvas.dataset.motion = red ? 'reduce' : 'full';
    if (red) {
      cancelLoop();
      staticValid = false;
      if (wanted) drawStatic();
      else if (canvas.dataset.aurora === 'running') canvas.dataset.aurora = 'stopped';
      return;
    }
    staticValid = false;
    shooting.active = false;
    shooting.nextAt = time + 1.8 + Math.random() * 2.4;
    if (wanted && !doc.hidden) startLoop();
    else if (wanted) canvas.dataset.aurora = 'stopped';
  }

  function onVisibilityChange() {
    if (disposed) return;
    if (doc.hidden) {
      cancelLoop();
      if (canvas.dataset.aurora === 'running') canvas.dataset.aurora = 'stopped';
      return;
    }
    if (!wanted) return;
    if (isReduced()) {
      if (!staticValid) drawStatic();
    } else {
      startLoop();
    }
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    wanted = false;
    cancelLoop();
    try { if (ro) ro.disconnect(); } catch (err) { /* ignore */ }
    try { if (mo) mo.disconnect(); } catch (err) { /* ignore */ }
    try {
      win.removeEventListener('resize', resize);
      win.removeEventListener('orientationchange', resize);
    } catch (err) { /* ignore */ }
    try { doc.removeEventListener('visibilitychange', onVisibilityChange); } catch (err) { /* ignore */ }
    ro = null;
    mo = null;
    try {
      mainCtx.setTransform(1, 0, 0, 1, 0, 0);
      mainCtx.clearRect(0, 0, canvas.width, canvas.height);
    } catch (err) { /* ignore */ }
    try {
      buffer.width = 0;
      buffer.height = 0;
      bloom.width = 0;
      bloom.height = 0;
    } catch (err) { /* ignore */ }
    stars = [];
    particles = [];
    nightVeil = null;
    horizonBand = null;
    canvas.dataset.aurora = 'stopped';
  }

  /* --------------------------------------------------------------- boot -- */

  // An unstyled canvas would sit at its intrinsic 300×150 box; let it fill the
  // parent in that case only (author CSS that already sizes it is left alone).
  try {
    const parent = canvas.parentElement;
    if (parent) {
      const r = canvas.getBoundingClientRect();
      const pr = parent.getBoundingClientRect();
      if (Math.abs(r.width - 300) < 1 && Math.abs(r.height - 150) < 1 && (pr.width > 302 || pr.height > 152)) {
        if (!canvas.style.width) canvas.style.width = '100%';
        if (!canvas.style.height) canvas.style.height = '100%';
      }
    }
  } catch (err) { /* ignore */ }

  canvas.dataset.backend = 'canvas2d';
  canvas.dataset.frames = '0';
  canvas.dataset.motion = isReduced() ? 'reduce' : 'full';
  canvas.dataset.aurora = 'stopped';

  try { measure(); } catch (err) { /* ignore */ }

  const RO = win.ResizeObserver || (typeof ResizeObserver !== 'undefined' ? ResizeObserver : null);
  if (RO) {
    try {
      ro = new RO(() => resize());
      ro.observe(canvas);
      if (canvas.parentElement) ro.observe(canvas.parentElement);
    } catch (err) { ro = null; }
  }
  try {
    win.addEventListener('resize', resize);
    win.addEventListener('orientationchange', resize);
  } catch (err) { /* ignore */ }
  try { doc.addEventListener('visibilitychange', onVisibilityChange); } catch (err) { /* ignore */ }

  const MO = win.MutationObserver || (typeof MutationObserver !== 'undefined' ? MutationObserver : null);
  if (MO) {
    try {
      mo = new MO(onMotionChange);
      mo.observe(rootEl, { attributes: true, attributeFilter: ['data-motion'] });
    } catch (err) { mo = null; }
  }

  // Auto-start so the sky is alive as soon as it is mounted; start() is idempotent.
  start();

  return { start, stop, resize, dispose };
}
