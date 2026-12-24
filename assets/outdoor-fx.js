// Noël — outdoor snow / sparkle overlay.
// One Canvas2D layer on top of #outdoor: layered drifting snow, twinkling
// 4-point star glints anchored to [data-sparkle-anchor] elements (or sensible
// scenic defaults), a handful of drifting glitter motes, a throttled pointer
// trail and burst(x, y, count) radial sparkles. No dependencies, no network.
//
//   import { mountOutdoorFx } from './outdoor-fx.js';
//   const fx = mountOutdoorFx(document.getElementById('outdoor-fx'), document.getElementById('outdoor'));
//   fx.start(); fx.burst(x, y, 18); fx.dispose();

const TAU = Math.PI * 2;
const FLAKE_COUNT = 150; // contract: 120–180 snowflakes
const MOTE_COUNT = 12;
const NEAR_DEPTH = 0.72; // flakes at/above this depth draw in front of the glints
const MAX_GLINTS = 40;
const MAX_PARTICLES = 160;
const MAX_DPR = 1.5;
const MAX_PIXELS = 2_800_000; // backing-store pixel budget

// Palette: warm gold, ice blue, rose. TONE_PATTERN keeps gold dominant.
const TONE_PATTERN = [0, 1, 0, 2, 0, 2, 1, 0];
const GLINT_HEX = ['#ffd27a', '#a6d8ff', '#ffb0d0'];
const HALO_RGB = ['255,203,118', '146,206,255', '255,158,196'];
const SNOW_RGB = ['255,255,255', '212,234,255', '255,236,208'];

// Used only when the markup provides no [data-sparkle-anchor] elements:
// pines, cabin roof/windows, string lights, snowdrifts, lake reflection.
const FALLBACK_ANCHORS = [
  { x: 10, y: 42 }, { x: 19, y: 30 }, { x: 27, y: 45 },
  { x: 76, y: 36 }, { x: 86, y: 28 }, { x: 92, y: 48 },
  { x: 50, y: 40 }, { x: 58, y: 47 }, { x: 43, y: 55 },
  { x: 34, y: 56 }, { x: 66, y: 58 }, { x: 70, y: 34 },
  { x: 16, y: 82 }, { x: 38, y: 87 }, { x: 61, y: 84 }, { x: 86, y: 80 },
  { x: 52, y: 76 }, { x: 74, y: 73 },
];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

// Small deterministic PRNG so the snow field and glint shapes stay stable.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeSprite(size, stops, doc) {
  const c = doc.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  if (!g) return c;
  const h = size / 2;
  const grad = g.createRadialGradient(h, h, 0, h, h, h);
  for (const [at, rgb, alpha] of stops) grad.addColorStop(at, `rgba(${rgb},${alpha})`);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

function makeSnowSprite(rgb, doc) {
  return makeSprite(48, [[0, rgb, 1], [0.3, rgb, 0.92], [0.62, rgb, 0.36], [1, rgb, 0]], doc);
}

function makeHaloSprite(rgb, doc) {
  return makeSprite(64, [[0, rgb, 0.85], [0.28, rgb, 0.42], [0.6, rgb, 0.12], [1, rgb, 0]], doc);
}

export function mountOutdoorFx(canvas, root) {
  if (!canvas || typeof canvas.getContext !== 'function') {
    throw new TypeError('mountOutdoorFx(canvas, root): a canvas element is required');
  }
  root = root || canvas.parentElement || canvas;
  const doc = canvas.ownerDocument || document;
  const win = doc.defaultView || window;
  const docEl = doc.documentElement;

  const ctx = canvas.getContext('2d');
  const perf = win.performance || { now: () => Date.now() };

  // Public inspector datasets.
  canvas.dataset.backend = 'canvas2d';
  canvas.dataset.frames = '0';
  canvas.dataset.flakes = String(FLAKE_COUNT);
  canvas.dataset.sparkles = '0';
  canvas.dataset.paused = '1';
  canvas.style.pointerEvents = 'none';

  const motionQuery = typeof win.matchMedia === 'function'
    ? win.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  // ------------------------------------------------------------- state ---
  let W = 0;            // CSS pixels
  let H = 0;
  let dpr = 1;
  let fallScale = 1;
  let placed = false;
  let clock = 0;
  let frames = 0;
  let raf = 0;
  let lastNow = 0;
  let started = false;
  let disposed = false;
  let inView = true;
  let glints = [];
  let particles = [];

  const snowSprites = SNOW_RGB.map(rgb => makeSnowSprite(rgb, doc));
  const haloSprite = HALO_RGB.map(rgb => makeHaloSprite(rgb, doc));

  // ------------------------------------------------------------- flakes ---
  // Depth runs from 0 (far: small, slow, faint, low parallax) to 1 (near:
  // large, fast, bright, sways further with the wind). Sorted far -> near.
  const flakeRand = mulberry32(0x0f10a4e5);
  const flakes = [];
  for (let i = 0; i < FLAKE_COUNT; i++) {
    const depth = Math.pow(flakeRand(), 1.35);
    const tintRoll = flakeRand();
    flakes.push({
      nx: flakeRand(),
      ny: flakeRand(),
      x: 0,
      y: 0,
      depth,
      r: 0.65 + depth * depth * 2.7,
      tint: tintRoll < 0.58 ? 0 : tintRoll < 0.86 ? 1 : 2,
      alpha: 0.28 + depth * 0.62,
      vy: 12 + depth * 58,
      drift: (flakeRand() - 0.5) * 10 * depth,
      windFactor: 0.35 + depth * 0.95,
      sway: 0.35 + flakeRand() * 0.85,
      swayAmp: 3 + depth * 9,
      phase: flakeRand() * TAU,
      twinkle: 0.6 + flakeRand() * 1.7,
    });
  }
  flakes.sort((a, b) => a.depth - b.depth);
  let nearStart = flakes.findIndex(f => f.depth >= NEAR_DEPTH);
  if (nearStart < 0) nearStart = flakes.length;

  // Drifting glitter motes (a handful, additive, float slowly upward).
  const moteRand = mulberry32(0x6d07e5);
  const motes = [];
  for (let i = 0; i < MOTE_COUNT; i++) {
    const depth = moteRand();
    motes.push({
      nx: moteRand(),
      ny: moteRand(),
      x: 0,
      y: 0,
      vx: (moteRand() - 0.5) * 16,
      vy: -(4 + moteRand() * 10),
      size: 1.6 + depth * 2.2,
      tone: TONE_PATTERN[(i + 1) % TONE_PATTERN.length],
      phase: moteRand() * TAU,
      speed: 0.9 + moteRand() * 2.2,
      sway: 0.25 + moteRand() * 0.4,
    });
  }

  // ------------------------------------------------------------- motion ---
  // Reduced motion follows the app's own [data-motion="reduce"] switch and
  // the OS preference (same rule as assets/motion.js).
  function isReduced() {
    return docEl.dataset.motion === 'reduce' || !!(motionQuery && motionQuery.matches);
  }
  let lastReduce = isReduced();
  canvas.dataset.motion = lastReduce ? 'reduce' : 'full';

  function canAnimate() {
    return started && !disposed && !isReduced() && inView && !doc.hidden && !!ctx;
  }

  function updatePaused() {
    const animating = started && !disposed && !isReduced() && inView && !doc.hidden && !!ctx;
    canvas.dataset.paused = animating ? '0' : '1';
  }

  // ------------------------------------------------------------ sizing ---
  function reposition(oldW, oldH) {
    for (const f of flakes) {
      if (placed && oldW > 0 && oldH > 0) {
        f.x = (f.x / oldW) * W;
        f.y = (f.y / oldH) * H;
      } else {
        f.x = f.nx * W;
        f.y = f.ny * H;
      }
    }
    for (const m of motes) {
      if (placed && oldW > 0 && oldH > 0) {
        m.x = (m.x / oldW) * W;
        m.y = (m.y / oldH) * H;
      } else {
        m.x = m.nx * W;
        m.y = m.ny * H;
      }
    }
    placed = true;
    fallScale = clamp(Math.sqrt(Math.max(W * H, 1)) / 720, 0.55, 1.7);
  }

  function applySize() {
    const cbox = canvas.getBoundingClientRect();
    let w = cbox.width;
    let h = cbox.height;
    if (!(w > 0 && h > 0) && typeof root.getBoundingClientRect === 'function') {
      const rbox = root.getBoundingClientRect();
      if (rbox.width > 0 && rbox.height > 0) { w = rbox.width; h = rbox.height; }
    }
    if (!(w > 0 && h > 0)) {
      w = root.clientWidth || canvas.clientWidth || 0;
      h = root.clientHeight || canvas.clientHeight || 0;
    }
    const nw = Math.max(0, Math.round(w * 100) / 100);
    const nh = Math.max(0, Math.round(h * 100) / 100);

    // DPR cap 1.5 plus a backing-store pixel budget for very large sections.
    let ndpr = Math.min(Math.max(win.devicePixelRatio || 1, 1), MAX_DPR);
    const area = nw * nh;
    if (area > 0 && area * ndpr * ndpr > MAX_PIXELS) {
      ndpr = Math.max(0.5, Math.sqrt(MAX_PIXELS / area));
    }
    ndpr = Math.floor(ndpr * 100) / 100; // floor so the pixel budget always holds

    const oldW = W;
    const oldH = H;
    const changed = nw !== W || nh !== H || ndpr !== dpr;
    W = nw;
    H = nh;
    dpr = ndpr;

    if (W > 0 && H > 0) {
      const pw = Math.max(1, Math.round(W * dpr));
      const ph = Math.max(1, Math.round(H * dpr));
      if (canvas.width !== pw) canvas.width = pw;
      if (canvas.height !== ph) canvas.height = ph;
    }
    if (changed && W > 0 && H > 0) reposition(oldW, oldH);
    return changed;
  }

  // ----------------------------------------------------------- anchors ---
  // [data-sparkle-anchor] elements: data-x / data-y are percentages of root;
  // otherwise each anchor's centre is measured relative to root on resize.
  function readAnchors() {
    const found = [];
    if (root && typeof root.querySelectorAll === 'function') {
      const nodes = root.querySelectorAll('[data-sparkle-anchor]');
      let rootBox = null;
      for (let i = 0; i < nodes.length && found.length < MAX_GLINTS; i++) {
        const el = nodes[i];
        if (el === canvas) continue;
        const ds = el.dataset || {};
        let x = parseFloat(ds.x);
        let y = parseFloat(ds.y);
        let xOk = Number.isFinite(x);
        let yOk = Number.isFinite(y);
        if ((!xOk || !yOk) && typeof el.getBoundingClientRect === 'function') {
          const box = el.getBoundingClientRect();
          if (box.width > 0 || box.height > 0) {
            if (!rootBox) rootBox = root.getBoundingClientRect();
            if (rootBox.width > 0 && rootBox.height > 0) {
              if (!xOk) {
                x = ((box.left + box.width / 2 - rootBox.left) / rootBox.width) * 100;
                xOk = true;
              }
              if (!yOk) {
                y = ((box.top + box.height / 2 - rootBox.top) / rootBox.height) * 100;
                yOk = true;
              }
            }
          }
        }
        if (!xOk || !yOk) continue;
        found.push({ x: clamp(x, 0, 100), y: clamp(y, 0, 100) });
      }
    }
    return found.length ? found : FALLBACK_ANCHORS;
  }

  function bakeGlints() {
    if (disposed) return;
    const anchors = readAnchors();
    const cbox = canvas.getBoundingClientRect();
    const rbox = typeof root.getBoundingClientRect === 'function' ? root.getBoundingClientRect() : cbox;
    let spanW = W;
    let spanH = H;
    let offX = 0;
    let offY = 0;
    if (rbox && rbox.width > 0 && rbox.height > 0) {
      spanW = rbox.width;
      spanH = rbox.height;
      offX = cbox.left - rbox.left;
      offY = cbox.top - rbox.top;
    } else {
      spanW = cbox.width || W;
      spanH = cbox.height || H;
    }
    const rand = mulberry32(0x51f15e);
    const next = [];
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i];
      next.push({
        x: offX + (a.x / 100) * spanW,
        y: offY + (a.y / 100) * spanH,
        tone: TONE_PATTERN[i % TONE_PATTERN.length],
        size: 5.2 + rand() * 6.2,
        phase: rand() * TAU,
        speed: 1.05 + rand() * 2.15,
        tilt: (rand() - 0.5) * 0.55,
        wobble: 0.4 + rand() * 0.5,
      });
    }
    glints = next;
    canvas.dataset.sparkles = String(glints.length);
  }

  // ------------------------------------------------------------ drawing ---
  const STAR_INNER = 0.17;
  const STAR_PTS = [0, -1, STAR_INNER, -STAR_INNER, 1, 0, STAR_INNER, STAR_INNER, 0, 1, -STAR_INNER, STAR_INNER, -1, 0, -STAR_INNER, -STAR_INNER];

  function drawStar(x, y, R, rot, color, alpha) {
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let j = 0; j < 16; j += 2) {
      const px = STAR_PTS[j] * R;
      const py = STAR_PTS[j + 1] * R;
      const rx = x + px * c - py * s;
      const ry = y + px * s + py * c;
      if (j === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawSnow(from, to, t, still) {
    ctx.globalCompositeOperation = 'source-over';
    for (let i = from; i < to; i++) {
      const f = flakes[i];
      const x = f.x + (still ? Math.sin(f.phase) * f.swayAmp * 0.6 : Math.sin(t * f.sway + f.phase) * f.swayAmp);
      const R = f.r * 2.1;
      const tw = still ? 0.9 : 0.86 + 0.14 * Math.sin(t * f.twinkle + f.phase);
      ctx.globalAlpha = clamp(f.alpha * tw, 0, 1);
      ctx.drawImage(snowSprites[f.tint], x - R, f.y - R, R * 2, R * 2);
    }
  }

  function drawGlints(t, still) {
    if (!glints.length) return;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < glints.length; i++) {
      const g = glints[i];
      let k;
      let R;
      if (still) {
        k = 0.62 + 0.16 * Math.sin(g.phase + i * 1.3);
        R = g.size * 0.95;
      } else {
        const wave = Math.sin(t * g.speed + g.phase + Math.sin(t * 0.63 + g.phase * 1.7) * 0.7);
        const pulse = Math.pow(0.5 + 0.5 * wave, 2.2);
        k = 0.2 + 0.8 * pulse;
        R = g.size * (0.58 + 0.6 * pulse);
      }
      const y = g.y + (still ? 0 : Math.sin(t * 0.7 + g.phase) * 2);
      const rot = g.tilt + (still ? 0 : Math.sin(t * 0.45 + g.phase) * g.wobble * 0.4);
      const hs = R * 3.2;
      ctx.globalAlpha = clamp(k * 0.62, 0, 1);
      ctx.drawImage(haloSprite[g.tone], g.x - hs, y - hs, hs * 2, hs * 2);
      drawStar(g.x, y, R, rot, GLINT_HEX[g.tone], clamp(0.82 * k + 0.12, 0, 1));
      drawStar(g.x, y, R * 0.46, rot, '#fff7e6', clamp(0.9 * k + 0.08, 0, 1));
    }
  }

  function drawMotes(t, still) {
    if (!motes.length) return;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      let a;
      if (still) {
        a = 0.42 + 0.22 * Math.sin(m.phase + i);
      } else {
        const wave = 0.5 + 0.5 * Math.sin(t * m.speed + m.phase + Math.sin(t * 0.5 + m.phase) * 0.8);
        a = 0.14 + 0.86 * Math.pow(wave, 1.8);
      }
      if (a <= 0.02) continue;
      const x = m.x + (still ? 0 : Math.sin(t * m.sway + m.phase * 2.3) * 9);
      const R = m.size * (0.7 + 0.55 * a);
      const hs = R * 2.6;
      ctx.globalAlpha = clamp(a * 0.4, 0, 1);
      ctx.drawImage(haloSprite[m.tone], x - hs, m.y - hs, hs * 2, hs * 2);
      drawStar(x, m.y, R * 1.75, m.phase + (still ? 0 : t * 0.3), GLINT_HEX[m.tone], clamp(a * 0.9, 0, 1));
    }
  }

  function drawParticles() {
    if (!particles.length) return;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const f = clamp(p.life / p.max, 0, 1);
      const a = Math.min(1, f * 1.9) * (0.55 + 0.45 * f);
      const R = p.size * (0.45 + 0.65 * f);
      const hs = R * 2.6;
      ctx.globalAlpha = clamp(a * 0.38, 0, 1);
      ctx.drawImage(haloSprite[p.tone], p.x - hs, p.y - hs, hs * 2, hs * 2);
      drawStar(p.x, p.y, R, p.rot, GLINT_HEX[p.tone], a);
      drawStar(p.x, p.y, R * 0.42, p.rot, '#ffffff', clamp(a * 0.9, 0, 1));
    }
  }

  // -------------------------------------------------------------- paint ---
  function paint(t, still) {
    if (!ctx || W < 1 || H < 1) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    drawSnow(0, nearStart, t, still);
    drawGlints(t, still);
    drawMotes(t, still);
    drawSnow(nearStart, flakes.length, t, still);
    if (!still) drawParticles();

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    frames += 1;
    canvas.dataset.frames = String(frames);
  }

  // Reduced motion: one calm frame with settled snow, soft glints and motes.
  function renderStill() {
    if (disposed) return;
    particles.length = 0;
    paint(0, true);
  }

  // ------------------------------------------------------------ physics ---
  function windAt(t) {
    // Gentle layered wind waves shared by every layer (parallax via windFactor).
    return Math.sin(t * 0.23) * 20 + Math.sin(t * 0.61 + 1.7) * 9 + Math.sin(t * 0.11 + 0.4) * 12;
  }

  function step(dt) {
    clock += dt;
    const wind = windAt(clock);
    const spanW = W + 32;
    const spanH = H + 28;

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.x += (wind * f.windFactor + f.drift) * dt;
      f.y += f.vy * fallScale * dt;
      if (f.x > W + 16) f.x -= spanW;
      else if (f.x < -16) f.x += spanW;
      if (f.y > H + 14) {
        f.y -= spanH;
        f.x = Math.random() * spanW - 16;
      }
    }

    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.x += m.vx * dt * fallScale;
      m.y += m.vy * dt * fallScale;
      if (m.x > W + 12) m.x -= W + 24;
      else if (m.x < -12) m.x += W + 24;
      if (m.y < -12) {
        m.y += H + 24;
        m.x = Math.random() * W;
      } else if (m.y > H + 12) {
        m.y -= H + 24;
        m.x = Math.random() * W;
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      const drag = Math.exp(-p.drag * dt);
      p.vx *= drag;
      p.vy = p.vy * drag + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
    }
  }

  // --------------------------------------------------------------- loop ---
  function cancel() {
    if (raf) {
      win.cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function schedule() {
    if (raf || disposed || !canAnimate()) return;
    raf = win.requestAnimationFrame(frame);
    updatePaused();
  }

  function frame(now) {
    raf = 0;
    if (!canAnimate()) {
      updatePaused();
      return;
    }
    if (!lastNow) lastNow = now;
    const dt = clamp((now - lastNow) / 1000, 0, 0.05);
    lastNow = now;
    step(dt);
    paint(clock, false);
    if (canAnimate()) schedule();
    else updatePaused();
  }

  // ------------------------------------------------------------ actions ---
  function start() {
    if (disposed || started) return;
    started = true;
    lastNow = 0;
    if (isReduced()) {
      cancel();
      renderStill();
    } else if (canAnimate()) {
      schedule();
    }
    updatePaused();
  }

  function stop() {
    if (!started) return;
    started = false;
    cancel();
    particles.length = 0;
    updatePaused();
  }

  function resize() {
    if (disposed) return;
    const changed = applySize();
    bakeGlints();
    if (started) {
      if (isReduced()) {
        renderStill();
      } else if (changed && canAnimate()) {
        lastNow = 0;
        schedule();
      }
    }
    updatePaused();
  }

  // Radial sparkles flying from (x, y), CSS pixels relative to the canvas.
  // Reduced motion, hidden tabs and off-screen states ignore bursts.
  function burst(x, y, count) {
    if (disposed || !canAnimate()) return 0;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return 0;
    let n = count === undefined ? 16 : Math.floor(Number(count));
    if (!Number.isFinite(n) || n <= 0) return 0;
    n = Math.min(n, 44, MAX_PARTICLES - particles.length);
    if (n <= 0) return 0;

    const base = Math.random() * TAU;
    for (let i = 0; i < n; i++) {
      const ang = base + (i / n) * TAU + (Math.random() - 0.5) * 0.45;
      const speed = 55 + Math.random() * 155;
      const life = 0.55 + Math.random() * 0.62;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed - 30,
        life,
        max: life,
        size: 2.3 + Math.random() * 3.7,
        rot: Math.random() * TAU,
        vr: (Math.random() - 0.5) * 7,
        tone: (Math.random() * 3) | 0,
        gravity: 78,
        drag: 1.55,
      });
    }
    if (!raf) schedule();
    return n;
  }

  function spawnTrail(x, y) {
    if (particles.length >= MAX_PARTICLES) return;
    const life = 0.42 + Math.random() * 0.38;
    particles.push({
      x: x + (Math.random() - 0.5) * 6,
      y: y + (Math.random() - 0.5) * 6,
      vx: (Math.random() - 0.5) * 26,
      vy: -10 - Math.random() * 22,
      life,
      max: life,
      size: 1.5 + Math.random() * 1.8,
      rot: Math.random() * TAU,
      vr: (Math.random() - 0.5) * 5,
      tone: (Math.random() * 3) | 0,
      gravity: 14,
      drag: 2.2,
    });
  }

  // ----------------------------------------------------------- handlers ---
  let lastTrailAt = -1e9;
  let lastTrailX = 0;
  let lastTrailY = 0;

  function onPointerMove(ev) {
    if (!canAnimate()) return;
    if (ev.pointerType === 'touch') return;
    const cx = ev.clientX;
    const cy = ev.clientY;
    if (!Number.isFinite(cx) || !Number.isFinite(cy)) return;
    const now = perf.now();
    const elapsed = now - lastTrailAt;
    if (elapsed < 52) return;
    const dx = cx - lastTrailX;
    const dy = cy - lastTrailY;
    if (elapsed < 400 && dx * dx + dy * dy < 49) return;
    lastTrailAt = now;
    lastTrailX = cx;
    lastTrailY = cy;
    if (Math.random() > 0.62) return; // only the occasional mote
    const box = canvas.getBoundingClientRect();
    const x = cx - box.left;
    const y = cy - box.top;
    if (x < -12 || y < -12 || x > box.width + 12 || y > box.height + 12) return;
    spawnTrail(x, y);
    if (Math.random() < 0.35) spawnTrail(x, y);
    if (!raf) schedule();
  }

  function onViewChange() {
    if (started && !disposed && !isReduced()) {
      if (canAnimate()) {
        lastNow = 0;
        if (!raf) schedule();
      } else {
        cancel();
        particles.length = 0;
      }
    }
    updatePaused();
  }

  function onVisibility() {
    onViewChange();
  }

  function onWindowResize() {
    resize();
  }

  function onRootResize() {
    resize();
  }

  function onIntersect(entries) {
    let next = inView;
    for (let i = 0; i < entries.length; i++) {
      if (entries[i].target === root || entries[i].target === canvas) next = entries[i].isIntersecting;
    }
    if (next === inView) return;
    inView = next;
    onViewChange();
  }

  function onMotionChange() {
    if (disposed) return;
    const reduce = isReduced();
    canvas.dataset.motion = reduce ? 'reduce' : 'full';
    if (reduce === lastReduce) {
      updatePaused();
      return;
    }
    lastReduce = reduce;
    cancel();
    particles.length = 0;
    if (started) {
      if (reduce) {
        clock = 0;
        renderStill();
      } else if (canAnimate()) {
        lastNow = 0;
        schedule();
      }
    }
    updatePaused();
  }

  function onAnchorsMutated() {
    if (disposed) return;
    bakeGlints();
    if (started && isReduced()) renderStill();
  }

  // ---------------------------------------------------------- observers ---
  const MO = win.MutationObserver || null;
  const RO = win.ResizeObserver || null;
  const IO = win.IntersectionObserver || null;

  let motionObserver = null;
  if (MO) {
    motionObserver = new MO(records => {
      for (let i = 0; i < records.length; i++) {
        if (records[i].attributeName === 'data-motion') {
          onMotionChange();
          return;
        }
      }
    });
    motionObserver.observe(docEl, { attributes: true, attributeFilter: ['data-motion'] });
  }

  let anchorObserver = null;
  if (MO) {
    anchorObserver = new MO(() => onAnchorsMutated());
    anchorObserver.observe(root, { childList: true, subtree: true });
  }

  let resizeObserver = null;
  if (RO) {
    resizeObserver = new RO(() => onRootResize());
    resizeObserver.observe(root);
  }

  let intersectObserver = null;
  if (IO) {
    intersectObserver = new IO(entries => onIntersect(entries), { threshold: 0 });
    intersectObserver.observe(root);
  }

  // ------------------------------------------------------------ wiring ---
  root.addEventListener('pointermove', onPointerMove, { passive: true });
  doc.addEventListener('visibilitychange', onVisibility);
  win.addEventListener('resize', onWindowResize);
  if (motionQuery) {
    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', onMotionChange);
    } else if (typeof motionQuery.addListener === 'function') {
      motionQuery.addListener(onMotionChange);
    }
  }

  // Initial measure, anchor bake and dataset hydration (does not start RAF).
  resize();

  // ------------------------------------------------------------ dispose ---
  function dispose() {
    if (disposed) return;
    disposed = true;
    started = false;
    cancel();
    particles.length = 0;
    glints = [];

    root.removeEventListener('pointermove', onPointerMove);
    doc.removeEventListener('visibilitychange', onVisibility);
    win.removeEventListener('resize', onWindowResize);
    if (motionQuery) {
      if (typeof motionQuery.removeEventListener === 'function') {
        motionQuery.removeEventListener('change', onMotionChange);
      } else if (typeof motionQuery.removeListener === 'function') {
        motionQuery.removeListener(onMotionChange);
      }
    }
    if (motionObserver) motionObserver.disconnect();
    if (anchorObserver) anchorObserver.disconnect();
    if (resizeObserver) resizeObserver.disconnect();
    if (intersectObserver) intersectObserver.disconnect();
    motionObserver = anchorObserver = resizeObserver = intersectObserver = null;

    if (ctx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    canvas.dataset.paused = '1';
  }

  return { start, stop, resize, burst, dispose };
}
