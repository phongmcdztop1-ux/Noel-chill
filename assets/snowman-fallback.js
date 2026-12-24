/* Noël — Canvas2D fallback for the snowman studio.
 * Same API surface as snowman-engine.js, used when WebGL is unavailable.
 */
export const DEFAULT_SNOWMAN = Object.freeze({
  body: 'classic',
  hat: 'top',
  scarf: 'crimson',
  arms: 'twig',
  extras: ['holly'],
});

const BODY_VALUES = ['classic', 'plump', 'tall', 'petite', 'pear', 'slim', 'chubby', 'giant'];
const HAT_VALUES = ['top', 'beanie', 'bucket', 'crown', 'earmuffs', 'santa'];
const SCARF_VALUES = ['crimson', 'emerald', 'gold', 'violet', 'ice', 'rainbow'];
const ARM_VALUES = ['twig', 'curved', 'mittens'];
const EXTRA_VALUES = ['bird', 'lantern', 'broom', 'cocoa', 'holly', 'gift-sack', 'candy-cane', 'star-friend', 'wings', 'penguin', 'sled', 'crystal'];

const RAINBOW_BANDS = ['#ff4d4d', '#ff9f1c', '#ffd93d', '#3ddc84', '#2ec4b6', '#3a86ff', '#8338ec'];
const SCARVES = {
  crimson: ['#e64961', '#a9213f', '#ff8a96'],
  emerald: ['#2fb491', '#166b5c', '#8df0cf'],
  gold: ['#f2c15f', '#b77b25', '#ffe6a6'],
  violet: ['#a57be8', '#643c9f', '#dcc3ff'],
  ice: ['#74c8f2', '#3682b8', '#d5f2ff'],
  rainbow: ['#ff5a5f', '#6a3bdc', '#ffd93d', RAINBOW_BANDS],
};

export function normalizeSnowmanConfig(input) {
  const source = input && typeof input === 'object' ? input : {};
  const pick = (value, list, fallback) => (list.includes(value) ? value : fallback);
  const extras = [];
  if (Array.isArray(source.extras)) {
    for (const value of source.extras) {
      if (EXTRA_VALUES.includes(value) && !extras.includes(value)) extras.push(value);
    }
  }
  return {
    body: pick(source.body, BODY_VALUES, DEFAULT_SNOWMAN.body),
    hat: pick(source.hat, HAT_VALUES, DEFAULT_SNOWMAN.hat),
    scarf: pick(source.scarf, SCARF_VALUES, DEFAULT_SNOWMAN.scarf),
    arms: pick(source.arms, ARM_VALUES, DEFAULT_SNOWMAN.arms),
    extras,
  };
}

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function ease(t) {
  const c = Math.min(1, Math.max(0, t));
  return 1 - (1 - c) * (1 - c) * (1 - c);
}

function alpha(ctx, value) {
  ctx.globalAlpha = Math.min(1, Math.max(0, value));
}

function isReduced() {
  try {
    return document.documentElement.dataset.motion === 'reduce'
      || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch { return false; }
}

export function createSnowmanFallback(canvas, options = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') throw new Error('Canvas không khả dụng');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Trình duyệt chưa hỗ trợ Canvas 2D');
  let config = normalizeSnowmanConfig(DEFAULT_SNOWMAN);
  let view = { yaw: 0.35, pitch: 0.1 };
  let running = false;
  let disposed = false;
  let raf = 0;
  let frames = 0;
  let buildStart = -1;
  let rebuilding = false;
  let lastConfigKey = '';
  let observer = null;
  const reducedQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  canvas.dataset.backend = 'canvas2d';
  canvas.dataset.parts = '30';
  canvas.dataset.frames = '0';
  canvas.dataset.rebuilding = '0';

  function resize() {
    if (disposed) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width || 800));
    const h = Math.max(180, Math.round(rect.height || 600));
    const dpr = Math.min(1.5, window.devicePixelRatio || 1, Math.sqrt(2_400_000 / (w * h)));
    const bw = Math.max(1, Math.round(w * dpr));
    const bh = Math.max(1, Math.round(h * dpr));
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    if (!running) draw(performance.now(), true);
  }

  function rebuildStart(now) {
    buildStart = isReduced() ? -100000 : now;
    rebuilding = !isReduced();
    canvas.dataset.rebuilding = rebuilding ? '1' : '0';
  }

  function snowball(cx, cy, r, seed, part) {
    if (part <= 0) return;
    ctx.save();
    const s = ease(part);
    ctx.translate(cx, cy + r * (1 - s) * 0.4);
    ctx.scale(s, s);
    ctx.globalAlpha = Math.min(1, part * 2.2);
    ctx.fillStyle = 'rgba(3, 12, 23, .38)';
    ctx.beginPath(); ctx.ellipse(0, r * 0.94, r * 1.02, r * 0.26, 0, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createRadialGradient(-r * 0.34, -r * 0.4, r * 0.08, 0, 0, r * 1.08);
    g.addColorStop(0, '#fffdf6'); g.addColorStop(0.38, '#eef4ff'); g.addColorStop(0.74, '#c7d9ef'); g.addColorStop(1, '#8aa8cd');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.02, r * 0.97, 0, 0, Math.PI * 2); ctx.fill();
    // Lumpy snow edge
    ctx.fillStyle = '#dfeaf8';
    for (let i = 0; i < 16; i++) {
      const a = i * 0.82 + seed;
      const rr = r * (0.93 + hash(seed + i) * 0.1);
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.96, Math.sin(a) * r * 0.92, r * (0.08 + hash(seed + i * 3) * 0.05), 0, Math.PI * 2);
      ctx.fill();
    }
    // Shadow side crescent
    const sh = ctx.createLinearGradient(r * 0.15, 0, r * 1.1, r * 0.4);
    sh.addColorStop(0, 'rgba(43, 75, 122, 0)'); sh.addColorStop(1, 'rgba(43, 75, 122, .36)');
    ctx.fillStyle = sh;
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.96, 0, -0.75, 1.25); ctx.lineTo(0, 0); ctx.fill();
    // Rim light
    ctx.strokeStyle = 'rgba(255, 247, 224, .86)'; ctx.lineWidth = Math.max(1.5, r * 0.045); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.92, r * 0.88, 0, Math.PI * 1.04, Math.PI * 1.65); ctx.stroke();
    ctx.strokeStyle = 'rgba(124, 232, 208, .3)'; ctx.lineWidth = Math.max(1, r * 0.025);
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.94, r * 0.9, 0, -0.22, 0.55); ctx.stroke();
    // Speckles
    for (let i = 0; i < 22; i++) {
      const a = hash(seed * 3 + i * 1.7) * Math.PI * 2;
      const rr = Math.sqrt(hash(seed + i * 2.3)) * r * 0.78;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,.9)' : 'rgba(84, 112, 154, .3)';
      ctx.beginPath(); ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, Math.max(0.7, r * 0.014 + hash(seed + i) * r * 0.018), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function branch(x1, y1, x2, y2, width, depth, side) {
    const mx = (x1 + x2) / 2 + (x2 - x1) * 0.05, my = (y1 + y2) / 2 - Math.abs(x2 - x1) * 0.04 - 3;
    ctx.strokeStyle = depth === 0 ? '#4a2c1e' : '#5d3a27';
    ctx.lineWidth = width; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 245, 224, .32)'; ctx.lineWidth = Math.max(1, width * 0.32);
    ctx.beginPath(); ctx.moveTo(x1, y1 - width * 0.24); ctx.quadraticCurveTo(mx, my - width * 0.24, x2, y2 - width * 0.24); ctx.stroke();
    if (depth >= 2) return;
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    for (let i = 0; i < 2; i++) {
      const t = 0.42 + i * 0.3;
      const bx = x1 + dx * t, by = y1 + dy * t;
      const sign = (i === 0 ? -1 : 1) * side;
      const ex = bx + dx * 0.28 + sign * len * 0.2;
      const ey = by + dy * 0.16 - len * (0.2 + i * 0.08);
      branch(bx, by, ex, ey, Math.max(1.8, width * 0.55), depth + 1, side);
    }
  }

  function drawFace(cx, cy, r, yaw, t, part) {
    const turn = Math.cos(yaw);
    if (part <= 0 || turn < -0.15) return;
    ctx.save();
    ctx.globalAlpha = ease(part);
    const shift = Math.sin(yaw) * r * 0.42;
    const squeeze = Math.max(0.3, turn);
    ctx.translate(cx + shift, cy);
    ctx.scale(squeeze, 1);
    for (const side of [-1, 1]) {
      const ex = side * r * 0.34;
      ctx.fillStyle = 'rgba(20, 22, 32, .38)';
      ctx.beginPath(); ctx.ellipse(ex, -r * 0.2, r * 0.115, r * 0.15, 0, 0, Math.PI * 2); ctx.fill();
      const cg = ctx.createRadialGradient(ex - r * 0.03, -r * 0.25, 1, ex, -r * 0.2, r * 0.13);
      cg.addColorStop(0, '#596074'); cg.addColorStop(0.35, '#1f202b'); cg.addColorStop(1, '#08090e');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(ex, -r * 0.2, r * 0.1, r * 0.125, side * 0.08, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(ex - r * 0.035, -r * 0.245, r * 0.028, 0, Math.PI * 2); ctx.fill();
    }
    // Carrot nose (rings and glint)
    const nx = r * 0.04, ny = r * 0.04, len = r * 0.78;
    const ng = ctx.createLinearGradient(nx, ny - r * 0.1, nx + len, ny + r * 0.1);
    ng.addColorStop(0, '#ffb24e'); ng.addColorStop(0.55, '#ef7a22'); ng.addColorStop(1, '#c94e13');
    ctx.fillStyle = ng;
    ctx.beginPath(); ctx.moveTo(nx - r * 0.055, ny - r * 0.12); ctx.quadraticCurveTo(nx + len * 0.55, ny - r * 0.05, nx + len, ny + r * 0.05);
    ctx.quadraticCurveTo(nx + len * 0.5, ny + r * 0.15, nx - r * 0.055, ny + r * 0.13); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(125, 44, 8, .45)'; ctx.lineWidth = Math.max(1, r * 0.015);
    for (const d of [0.3, 0.55, 0.78]) { ctx.beginPath(); ctx.moveTo(nx + len * d, ny - r * 0.075 + d * r * 0.03); ctx.lineTo(nx + len * d + r * 0.02, ny + r * 0.09 - d * r * 0.04); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255, 238, 201, .55)'; ctx.lineWidth = Math.max(1.2, r * 0.022);
    ctx.beginPath(); ctx.moveTo(nx + r * 0.03, ny - r * 0.075); ctx.quadraticCurveTo(nx + len * 0.45, ny - r * 0.075, nx + len * 0.72, ny - r * 0.01); ctx.stroke();
    // Smile of five coals
    const cols = Math.cos(yaw) * 0 + 1;
    for (let i = 0; i < 5; i++) {
      const u = (i - 2) / 2, mx = u * r * 0.42, my = r * 0.34 + (1 - Math.abs(u)) * r * 0.13;
      ctx.fillStyle = '#171923'; ctx.beginPath(); ctx.arc(mx, my, r * 0.046, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.arc(mx - r * 0.014, my - r * 0.016, r * 0.012, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawScarf(cx, neckY, r, palette, part, t, front) {
    if (part <= 0) return;
    const [base, deep, light] = palette;
    ctx.save();
    ctx.globalAlpha = ease(part);
    ctx.translate(cx, neckY);
    ctx.lineCap = 'round';
    if (front) {
      const bands = Array.isArray(palette[3]) ? palette[3] : null;
      if (bands) {
        // Rainbow scarf: stacked vivid bands wrapped around the neck.
        const n = bands.length, mid = (n - 1) / 2;
        for (let k = 0; k < n; k++) {
          const yy = (k - mid) * r * 0.052;
          ctx.strokeStyle = bands[k]; ctx.lineWidth = r * 0.088;
          ctx.beginPath(); ctx.ellipse(0, yy, r * (0.87 - Math.abs(k - mid) * 0.012), r * 0.215, 0, 0.07, Math.PI - 0.07); ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = Math.max(1.5, r * 0.035);
        ctx.beginPath(); ctx.ellipse(0, -r * 0.16, r * 0.78, r * 0.15, 0, 0.2, Math.PI - 0.3); ctx.stroke();
      } else {
        ctx.strokeStyle = deep; ctx.lineWidth = r * 0.38;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.88, r * 0.23, 0, 0.06, Math.PI - 0.06); ctx.stroke();
        ctx.strokeStyle = base; ctx.lineWidth = r * 0.3;
        ctx.beginPath(); ctx.ellipse(0, -r * 0.02, r * 0.86, r * 0.22, 0, 0.08, Math.PI - 0.08); ctx.stroke();
        ctx.strokeStyle = light; ctx.lineWidth = Math.max(1.5, r * 0.045);
        ctx.beginPath(); ctx.ellipse(0, -r * 0.1, r * 0.8, r * 0.17, 0, 0.18, Math.PI - 0.28); ctx.stroke();
      }
      // Hanging tail with knit stripes and fringe
      const tx = r * 0.48, tail = r * (1.48 + Math.sin(t * 0.0012) * 0.025);
      if (bands) {
        const tg = ctx.createLinearGradient(tx, 0, tx + r * 0.32, tail);
        for (let k = 0; k < bands.length; k++) {
          tg.addColorStop(Math.min(1, k / bands.length), bands[k]);
          tg.addColorStop(Math.max(0, Math.min(1, (k + 1) / bands.length - 0.0005)), bands[k]);
        }
        ctx.fillStyle = tg;
      } else {
        const tg = ctx.createLinearGradient(tx, 0, tx + r * 0.35, tail);
        tg.addColorStop(0, base); tg.addColorStop(1, deep);
        ctx.fillStyle = tg;
      }
      ctx.beginPath(); ctx.moveTo(tx - r * 0.14, r * 0.1); ctx.quadraticCurveTo(tx + r * 0.2, tail * 0.5, tx + r * 0.05, tail);
      ctx.lineTo(tx + r * 0.34, tail - r * 0.04); ctx.quadraticCurveTo(tx + r * 0.36, tail * 0.46, tx + r * 0.15, r * 0.06); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = bands ? 'rgba(255,255,255,.28)' : 'rgba(0,0,0,.18)'; ctx.lineWidth = Math.max(1.2, r * 0.025);
      for (let i = 1; i <= 4; i++) { const k = i / 5; ctx.beginPath(); ctx.moveTo(tx - r * 0.04 + k * r * 0.26, r * 0.22 + k * tail * 0.74); ctx.lineTo(tx + r * 0.17 + k * r * 0.26, r * 0.18 + k * tail * 0.74); ctx.stroke(); }
      ctx.lineWidth = Math.max(1.2, r * 0.04);
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = bands ? bands[(i * 2 + 1) % bands.length] : light;
        const fx = tx + r * (0.07 + i * 0.062), fy = tail - r * 0.03 - i * r * 0.006;
        ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + (i - 2) * r * 0.028, fy + r * 0.18); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawHat(hat, cx, hatY, hr, t, part) {
    if (part <= 0) return;
    ctx.save();
    ctx.globalAlpha = ease(part);
    ctx.translate(cx, hatY);
    if (hat === 'top') {
      const g = ctx.createLinearGradient(-hr * 0.7, -hr * 1.4, hr * 0.7, -hr * 0.4);
      g.addColorStop(0, '#3a3145'); g.addColorStop(0.45, '#191724'); g.addColorStop(1, '#080910');
      ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(0, hr * 0.05, hr * 1.28, hr * 0.32, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#10101b'; ctx.beginPath(); ctx.ellipse(0, -hr * 0.28, hr * 1.24, hr * 0.32, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-hr * 0.7, -hr * 0.3); ctx.lineTo(-hr * 0.62, -hr * 1.34); ctx.quadraticCurveTo(0, -hr * 1.46, hr * 0.62, -hr * 1.34); ctx.lineTo(hr * 0.7, -hr * 0.3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b52845'; ctx.fillRect(-hr * 0.675, -hr * 0.62, hr * 1.35, hr * 0.22);
      ctx.fillStyle = '#f2c15f'; ctx.fillRect(-hr * 0.15, -hr * 0.63, hr * 0.3, hr * 0.24);
      ctx.fillStyle = '#3a1b14'; ctx.fillRect(-hr * 0.06, -hr * 0.6, hr * 0.12, hr * 0.18);
      ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = Math.max(1.5, hr * 0.04);
      ctx.beginPath(); ctx.moveTo(-hr * 0.5, -hr * 1.24); ctx.lineTo(-hr * 0.46, -hr * 0.68); ctx.stroke();
      ctx.fillStyle = '#eef5ff'; ctx.beginPath(); ctx.ellipse(-hr * 0.36, -hr * 1.35, hr * 0.24, hr * 0.08, -0.15, 0, Math.PI * 2); ctx.fill();
    } else if (hat === 'beanie') {
      const g = ctx.createLinearGradient(-hr, -hr * 1.4, hr, 0);
      g.addColorStop(0, '#e64961'); g.addColorStop(0.6, '#b52c49'); g.addColorStop(1, '#7d1930');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -hr * 0.32, hr * 1.04, Math.PI, 0); ctx.quadraticCurveTo(hr * 0.94, -hr * 0.16, 0, -hr * 0.16); ctx.quadraticCurveTo(-hr * 0.94, -hr * 0.16, -hr * 1.04, -hr * 0.32); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(70, 10, 28, .4)'; ctx.lineWidth = Math.max(1.3, hr * 0.03);
      for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * hr * 0.26, -hr * 0.25); ctx.quadraticCurveTo(i * hr * 0.32, -hr * 0.85, i * hr * 0.16, -hr * 1.3 + Math.abs(i) * hr * 0.12); ctx.stroke(); }
      ctx.fillStyle = '#f5e8d0'; ctx.beginPath(); ctx.roundRect(-hr * 1.06, -hr * 0.44, hr * 2.12, hr * 0.4, hr * 0.16); ctx.fill();
      ctx.fillStyle = 'rgba(160, 120, 80, .35)';
      for (let i = -5; i <= 5; i++) ctx.fillRect(i * hr * 0.18, -hr * 0.4, Math.max(1, hr * 0.025), hr * 0.32);
      const pg = ctx.createRadialGradient(-hr * 0.18, -hr * 1.58, 2, 0, -hr * 1.46, hr * 0.34);
      pg.addColorStop(0, '#fffaf0'); pg.addColorStop(0.7, '#ecd9bd'); pg.addColorStop(1, '#baa48c');
      ctx.fillStyle = pg;
      for (let i = 0; i < 12; i++) { const a = i * 0.55; ctx.beginPath(); ctx.arc(Math.cos(a) * hr * 0.17, -hr * 1.46 + Math.sin(a) * hr * 0.15, hr * 0.19, 0, Math.PI * 2); ctx.fill(); }
    } else if (hat === 'bucket') {
      const g = ctx.createLinearGradient(-hr, -hr * 1.1, hr * 0.9, 0);
      g.addColorStop(0, '#d7e2eb'); g.addColorStop(0.35, '#8ea5b6'); g.addColorStop(0.75, '#586f86'); g.addColorStop(1, '#34495e');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-hr * 0.86, -hr * 0.2); ctx.lineTo(-hr * 0.64, -hr * 1.2); ctx.lineTo(hr * 0.64, -hr * 1.2); ctx.lineTo(hr * 0.86, -hr * 0.2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3c5268'; ctx.beginPath(); ctx.ellipse(0, -hr * 1.2, hr * 0.66, hr * 0.14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a9bdcd'; ctx.beginPath(); ctx.ellipse(0, -hr * 0.2, hr * 0.88, hr * 0.19, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = Math.max(1.4, hr * 0.035);
      ctx.beginPath(); ctx.moveTo(-hr * 0.62, -hr * 1.04); ctx.lineTo(-hr * 0.44, -hr * 0.38); ctx.stroke();
      ctx.strokeStyle = '#3d4f61'; ctx.lineWidth = hr * 0.07; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-hr * 0.7, -hr * 1.1); ctx.quadraticCurveTo(0, -hr * 2.05, hr * 0.7, -hr * 1.1); ctx.stroke();
      ctx.fillStyle = 'rgba(45, 62, 80, .4)';
      ctx.beginPath(); ctx.ellipse(hr * 0.2, -hr * 0.82, hr * 0.12, hr * 0.07, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#eef5ff'; ctx.beginPath(); ctx.ellipse(-hr * 0.24, -hr * 1.25, hr * 0.36, hr * 0.09, -0.1, 0, Math.PI * 2); ctx.fill();
    } else if (hat === 'crown') {
      ctx.translate(0, -hr * 0.22);
      const g = ctx.createLinearGradient(-hr, -hr, hr, 0);
      g.addColorStop(0, '#ffe9a8'); g.addColorStop(0.45, '#e2ac44'); g.addColorStop(1, '#9b651a');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-hr * 0.86, 0); ctx.lineTo(-hr * 1.02, -hr * 0.76); ctx.lineTo(-hr * 0.5, -hr * 0.4); ctx.lineTo(0, -hr * 1.08); ctx.lineTo(hr * 0.5, -hr * 0.4); ctx.lineTo(hr * 1.02, -hr * 0.76); ctx.lineTo(hr * 0.86, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b67a25'; ctx.beginPath(); ctx.roundRect(-hr * 0.9, -hr * 0.16, hr * 1.8, hr * 0.27, hr * 0.1); ctx.fill();
      const gems = [['#e64961', -0.58], ['#4fd4b2', -0.19], ['#7fb9ff', 0.2], ['#e64961', 0.6]];
      for (const [color, x] of gems) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x * hr, -hr * 0.02, hr * 0.09, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(x * hr - hr * 0.03, -hr * 0.05, hr * 0.03, 0, Math.PI * 2); ctx.fill(); }
      for (const [x, y] of [[-1.02, -0.76], [0, -1.08], [1.02, -0.76]]) { ctx.fillStyle = '#fff2c0'; ctx.beginPath(); ctx.arc(x * hr, y * hr, hr * 0.11, 0, Math.PI * 2); ctx.fill(); }
    } else if (hat === 'santa') {
      // Red drooping Santa hat with fluffy white brim and pom-pom
      const red = ctx.createLinearGradient(-hr * 0.9, -hr * 1.4, hr * 1.1, -hr * 0.4);
      red.addColorStop(0, '#f2546a'); red.addColorStop(0.55, '#cf2842'); red.addColorStop(1, '#8e132b');
      ctx.fillStyle = red;
      ctx.beginPath();
      ctx.moveTo(-hr * 0.86, -hr * 0.42);
      ctx.quadraticCurveTo(-hr * 0.62, -hr * 1.05, -hr * 0.12, -hr * 1.32);
      ctx.quadraticCurveTo(hr * 0.44, -hr * 1.66, hr * 1.02, -hr * 1.12);
      ctx.quadraticCurveTo(hr * 1.22, -hr * 0.94, hr * 1.28, -hr * 0.62);
      ctx.quadraticCurveTo(hr * 0.82, -hr * 0.80, hr * 0.54, -hr * 0.82);
      ctx.quadraticCurveTo(hr * 0.86, -hr * 0.52, hr * 0.88, -hr * 0.36);
      ctx.quadraticCurveTo(0, -hr * 0.24, -hr * 0.86, -hr * 0.42);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = Math.max(1.4, hr * 0.04); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-hr * 0.55, -hr * 0.72); ctx.quadraticCurveTo(-hr * 0.3, -hr * 1.12, hr * 0.05, -hr * 1.25); ctx.stroke();
      // Fluffy white brim (lumpy fur balls over a rounded band)
      ctx.fillStyle = '#f4efe7';
      ctx.beginPath(); ctx.roundRect(-hr * 0.98, -hr * 0.44, hr * 1.96, hr * 0.4, hr * 0.2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 9; i++) {
        const bx = -hr * 0.9 + i * hr * 0.225;
        ctx.beginPath(); ctx.arc(bx, -hr * 0.43 + (i % 2 ? hr * 0.05 : 0), hr * 0.12, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(176,166,156,.36)';
      for (let i = 0; i < 9; i++) {
        const bx = -hr * 0.82 + i * hr * 0.205;
        ctx.beginPath(); ctx.arc(bx, -hr * 0.11, hr * 0.05, 0, Math.PI * 2); ctx.fill();
      }
      // Pom-pom at the drooping tip
      const pg = ctx.createRadialGradient(hr * 1.2, -hr * 0.72, 1, hr * 1.3, -hr * 0.58, hr * 0.32);
      pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.62, '#f1ebe0'); pg.addColorStop(1, '#c4bcae');
      ctx.fillStyle = pg;
      for (let i = 0; i < 9; i++) {
        const a = i * 0.74;
        ctx.beginPath(); ctx.arc(hr * 1.30 + Math.cos(a) * hr * 0.1, -hr * 0.58 + Math.sin(a) * hr * 0.1, hr * 0.16, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // Earmuffs
      ctx.strokeStyle = '#4d3f65'; ctx.lineWidth = Math.max(5, hr * 0.14); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, -hr * 0.28, hr * 1.08, Math.PI * 1.03, Math.PI * 1.97); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = Math.max(1.5, hr * 0.035);
      ctx.beginPath(); ctx.arc(0, -hr * 0.28, hr * 1.13, Math.PI * 1.08, Math.PI * 1.62); ctx.stroke();
      for (const side of [-1, 1]) {
        const g = ctx.createRadialGradient(side * hr * 1.06 - hr * 0.08, -hr * 0.16, 2, side * hr * 1.06, -hr * 0.12, hr * 0.42);
        g.addColorStop(0, '#ffd9d8'); g.addColorStop(0.55, '#c3465d'); g.addColorStop(1, '#74203b');
        ctx.fillStyle = g;
        for (let i = 0; i < 9; i++) { const a = i * 0.7; ctx.beginPath(); ctx.arc(side * hr * 1.02 + Math.cos(a) * hr * 0.16, -hr * 0.12 + Math.sin(a) * hr * 0.22, hr * 0.24, 0, Math.PI * 2); ctx.fill(); }
      }
    }
    ctx.restore();
  }

  function drawExtras(extras, layout, t, part, behind = false) {
    if (part <= 0 || !extras.length) return;
    ctx.save();
    ctx.globalAlpha = ease(part);
    const { cx, baseY, rBase, rMid, rHead, headY, midY } = layout;
    if (behind) {
      /* Aurora wings paint behind the snowballs so they sprout from the back. */
      if (extras.includes('wings')) {
        const R = rMid, rootY = midY - R * 0.24, rootX = R * 0.30;
        const cols = ['#5cf7d6', '#56d8ff', '#6aa8ff', '#8c7dff', '#b06bff'];
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const halo = ctx.createRadialGradient(cx, rootY - R * 0.55, R * 0.2, cx, rootY - R * 0.55, R * 2.15);
        halo.addColorStop(0, 'rgba(92,247,214,.18)'); halo.addColorStop(0.55, 'rgba(140,125,255,.13)'); halo.addColorStop(1, 'rgba(140,125,255,0)');
        ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, rootY - R * 0.55, R * 2.15, 0, Math.PI * 2); ctx.fill();
        for (const side of [-1, 1]) {
          for (let k = 0; k < 5; k++) {
            const a = 0.12 + k * 0.34, len = R * (1.58 - k * 0.13);
            ctx.save();
            ctx.translate(cx + side * rootX, rootY);
            ctx.rotate(side * a);
            ctx.globalAlpha = Math.min(1, 0.34 + 0.5 * ease(part));
            const g = ctx.createLinearGradient(0, 0, 0, -len);
            g.addColorStop(0, 'rgba(92,247,214,.18)'); g.addColorStop(0.45, cols[k]); g.addColorStop(1, '#f2ffff');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(-R * 0.135, -len * 0.55, 0, -len);
            ctx.quadraticCurveTo(R * 0.135, -len * 0.55, 0, 0);
            ctx.fill();
            ctx.strokeStyle = 'rgba(224,255,255,.6)'; ctx.lineWidth = Math.max(1, R * 0.022);
            ctx.beginPath(); ctx.moveTo(0, -R * 0.06); ctx.lineTo(0, -len * 0.95); ctx.stroke();
            ctx.restore();
          }
        }
        ctx.restore();
      }
      ctx.restore();
      return;
    }
    if (extras.includes('holly')) {
      const hx = -rHead * 0.46, hy = headY - rHead * 0.94;
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.3);
      for (const [rot, x] of [[-0.75, -rHead * 0.2], [0.72, rHead * 0.22], [0.05, 0]]) {
        ctx.save(); ctx.translate(x, 0); ctx.rotate(rot);
        ctx.fillStyle = '#1f7a54'; ctx.beginPath(); ctx.ellipse(0, rHead * 0.15, rHead * 0.2, rHead * 0.36, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#8ce9d58c'; ctx.lineWidth = Math.max(1, rHead * 0.024); ctx.beginPath(); ctx.moveTo(0, -rHead * 0.14); ctx.lineTo(0, rHead * 0.43); ctx.stroke();
        ctx.restore();
      }
      for (const [dx, dy] of [[-rHead * 0.1, rHead * 0.1], [rHead * 0.08, rHead * 0.04], [0, rHead * 0.2]]) { ctx.fillStyle = '#e64961'; ctx.beginPath(); ctx.arc(dx, dy, rHead * 0.11, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(dx - rHead * 0.035, dy - rHead * 0.04, rHead * 0.03, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    if (extras.includes('bird')) {
      const bx = cx + rMid * 1.85, by = midY - rMid * 0.32 + Math.sin(t * 0.003) * 1.5;
      ctx.save(); ctx.translate(bx, by);
      ctx.fillStyle = '#d33c4c'; ctx.beginPath(); ctx.ellipse(0, 0, rMid * 0.25, rMid * 0.17, -0.25, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-rMid * 0.04, -rMid * 0.15); ctx.lineTo(-rMid * 0.22, -rMid * 0.42); ctx.lineTo(rMid * 0.06, -rMid * 0.16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f26e52'; ctx.beginPath(); ctx.moveTo(rMid * 0.2, -rMid * 0.03); ctx.lineTo(rMid * 0.38, rMid * 0.02); ctx.lineTo(rMid * 0.2, rMid * 0.08); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#14151d'; ctx.beginPath(); ctx.arc(rMid * 0.12, -rMid * 0.07, rMid * 0.032, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#921f32'; ctx.beginPath(); ctx.ellipse(-rMid * 0.08, rMid * 0.02, rMid * 0.17, rMid * 0.08, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (extras.includes('lantern')) {
      const lx = cx - rMid * 1.95, ly = midY + rMid * 0.42 + Math.sin(t * 0.002) * 2;
      const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, rMid * 1.02);
      glow.addColorStop(0, 'rgba(255, 221, 130, .62)'); glow.addColorStop(0.5, 'rgba(255, 190, 92, .2)'); glow.addColorStop(1, 'rgba(255, 190, 92, 0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly, rMid * 1.02, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6d4a2c'; ctx.lineWidth = Math.max(2, rMid * 0.05); ctx.beginPath(); ctx.moveTo(lx, ly - rMid * 0.5); ctx.quadraticCurveTo(lx, ly - rMid * 0.75, lx + rMid * 0.2, ly - rMid * 0.66); ctx.stroke();
      ctx.fillStyle = '#3f2a1c'; ctx.fillRect(lx - rMid * 0.22, ly - rMid * 0.48, rMid * 0.44, rMid * 0.1);
      ctx.fillStyle = '#ffd57a'; ctx.beginPath(); ctx.roundRect(lx - rMid * 0.18, ly - rMid * 0.38, rMid * 0.36, rMid * 0.56, rMid * 0.08); ctx.fill();
      ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.ellipse(lx, ly - rMid * 0.12, rMid * 0.075, rMid * 0.18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6d4a2c'; ctx.lineWidth = Math.max(1.5, rMid * 0.04); ctx.strokeRect(lx - rMid * 0.18, ly - rMid * 0.38, rMid * 0.36, rMid * 0.56); ctx.beginPath(); ctx.moveTo(lx, ly - rMid * 0.38); ctx.lineTo(lx, ly + rMid * 0.18); ctx.stroke();
      ctx.fillStyle = '#3f2a1c'; ctx.fillRect(lx - rMid * 0.22, ly + rMid * 0.18, rMid * 0.44, rMid * 0.1);
    }
    if (extras.includes('broom')) {
      ctx.save(); ctx.translate(cx + rBase * 0.86, baseY - rBase * 0.16); ctx.rotate(0.19);
      ctx.strokeStyle = '#a8733d'; ctx.lineWidth = Math.max(4, rBase * 0.065); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -rBase * 1.48); ctx.lineTo(0, rBase * 0.34); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 236, 190, .38)'; ctx.lineWidth = Math.max(1.2, rBase * 0.02); ctx.beginPath(); ctx.moveTo(-rBase * 0.02, -rBase * 1.4); ctx.lineTo(-rBase * 0.02, rBase * 0.25); ctx.stroke();
      ctx.fillStyle = '#d6a453'; ctx.beginPath(); ctx.moveTo(-rBase * 0.12, rBase * 0.32); ctx.lineTo(-rBase * 0.34, rBase * 0.96); ctx.lineTo(rBase * 0.34, rBase * 0.96); ctx.lineTo(rBase * 0.12, rBase * 0.32); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a5e28'; ctx.lineWidth = Math.max(1.2, rBase * 0.02);
      for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * rBase * 0.035, rBase * 0.38); ctx.lineTo(i * rBase * 0.09, rBase * 0.94); ctx.stroke(); }
      ctx.fillStyle = '#7a3b29'; ctx.fillRect(-rBase * 0.15, rBase * 0.3, rBase * 0.3, rBase * 0.09);
      ctx.restore();
    }
    if (extras.includes('cocoa')) {
      const mx = cx + rBase * 0.66, my = baseY + rBase * 0.08;
      ctx.save(); ctx.translate(mx, my);
      ctx.fillStyle = 'rgba(3, 10, 20, .35)'; ctx.beginPath(); ctx.ellipse(0, rBase * 0.18, rBase * 0.22, rBase * 0.06, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f3ead8'; ctx.beginPath(); ctx.roundRect(-rBase * 0.15, -rBase * 0.22, rBase * 0.3, rBase * 0.38, rBase * 0.06); ctx.fill();
      ctx.strokeStyle = '#f3ead8'; ctx.lineWidth = Math.max(3, rBase * 0.055); ctx.beginPath(); ctx.arc(rBase * 0.17, -rBase * 0.02, rBase * 0.095, Math.PI * 1.5, Math.PI * 0.5); ctx.stroke();
      ctx.fillStyle = '#6b3a22'; ctx.beginPath(); ctx.ellipse(0, -rBase * 0.22, rBase * 0.145, rBase * 0.045, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff5e6'; ctx.beginPath(); ctx.arc(rBase * 0.04, -rBase * 0.235, rBase * 0.03, 0, Math.PI * 2); ctx.arc(-rBase * 0.04, -rBase * 0.232, rBase * 0.026, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d6455c'; ctx.fillRect(-rBase * 0.15, -rBase * 0.07, rBase * 0.3, rBase * 0.05);
      ctx.strokeStyle = 'rgba(255,255,255,.46)'; ctx.lineWidth = Math.max(1.4, rBase * 0.025);
      for (const d of [-0.06, 0.01, 0.08]) { ctx.beginPath(); ctx.moveTo(d * rBase, -rBase * 0.3); ctx.bezierCurveTo((d - 0.08) * rBase + Math.sin(t * 0.002 + d * 30) * 3, -rBase * 0.46, (d + 0.08) * rBase, -rBase * 0.58, d * rBase, -rBase * 0.76); ctx.stroke(); }
      ctx.restore();
    }
    if (extras.includes('gift-sack')) {
      const s = rBase * 0.42, gx = cx - rBase * 1.20, gy = baseY + rBase * 0.34;
      ctx.save(); ctx.translate(gx, gy);
      ctx.fillStyle = 'rgba(3,12,23,.32)'; ctx.beginPath(); ctx.ellipse(0, s * 0.72, s * 1.05, s * 0.22, 0, 0, Math.PI * 2); ctx.fill();
      const g = ctx.createRadialGradient(-s * 0.35, -s * 0.3, s * 0.1, 0, 0, s * 1.1);
      g.addColorStop(0, '#f0687a'); g.addColorStop(0.5, '#c2344a'); g.addColorStop(1, '#7a1a2c');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, s * 1.02, s * 0.96, 0, 0, Math.PI * 2); ctx.fill();
      // Gathered neck, gold tie, peeking presents
      ctx.fillStyle = '#a9273c'; ctx.beginPath(); ctx.moveTo(-s * 0.32, -s * 0.62); ctx.lineTo(-s * 0.44, -s * 1.02); ctx.lineTo(s * 0.44, -s * 1.02); ctx.lineTo(s * 0.32, -s * 0.62); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.translate(-s * 0.2, -s * 1.08); ctx.rotate(-0.26);
      ctx.fillStyle = '#2f9e6e'; ctx.fillRect(-s * 0.21, -s * 0.2, s * 0.42, s * 0.4);
      ctx.fillStyle = '#ffe08a'; ctx.fillRect(-s * 0.21, -s * 0.04, s * 0.42, s * 0.09); ctx.fillRect(-s * 0.05, -s * 0.2, s * 0.1, s * 0.4);
      ctx.restore();
      ctx.save(); ctx.translate(s * 0.24, -s * 1.04); ctx.rotate(0.22);
      ctx.fillStyle = '#7a4bd0'; ctx.fillRect(-s * 0.18, -s * 0.17, s * 0.36, s * 0.34);
      ctx.fillStyle = '#ff7a9c'; ctx.fillRect(-s * 0.04, -s * 0.17, s * 0.08, s * 0.34);
      ctx.restore();
      ctx.fillStyle = '#efb93c'; ctx.beginPath(); ctx.roundRect(-s * 0.38, -s * 0.78, s * 0.76, s * 0.19, s * 0.09); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 === 0 ? s * 0.26 : s * 0.115; const px = Math.cos(a) * rr, py = Math.sin(a) * rr + s * 0.08; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    if (extras.includes('candy-cane')) {
      const stick = rBase * 0.062, h = rBase * 1.26, hookR = rBase * 0.25;
      const bx = cx + rBase * 0.84, by = baseY + rBase * 0.38, yTop = by - h + hookR;
      ctx.save();
      ctx.fillStyle = '#eef5ff'; ctx.beginPath(); ctx.ellipse(bx + stick * 0.4, by + stick, stick * 2.2, stick * 0.7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const canePath = () => { ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, yTop); ctx.arc(bx + hookR, yTop, hookR, Math.PI, Math.PI * 2); };
      canePath(); ctx.strokeStyle = '#fff7ee'; ctx.lineWidth = stick * 2; ctx.stroke();
      canePath(); ctx.strokeStyle = '#e02a44'; ctx.lineWidth = stick * 2; ctx.setLineDash([stick * 1.35, stick * 1.05]); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = stick * 0.45;
      ctx.beginPath(); ctx.moveTo(bx - stick * 0.35, by - stick * 1.4); ctx.lineTo(bx - stick * 0.35, yTop); ctx.stroke();
      ctx.restore();
    }
    if (extras.includes('penguin')) {
      const s = rBase * 0.27, px = cx - rBase * 0.24, py = baseY + rBase * 0.30 + Math.sin(t * 0.002) * 1.2;
      ctx.save(); ctx.translate(px, py);
      ctx.fillStyle = 'rgba(3,12,23,.3)'; ctx.beginPath(); ctx.ellipse(0, s * 0.92, s * 1.0, s * 0.24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff9f1f';
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * s * 0.38, s * 0.82, s * 0.3, s * 0.13, sd * 0.18, 0, Math.PI * 2); ctx.fill(); }
      const bg = ctx.createLinearGradient(-s, -s, s, s);
      bg.addColorStop(0, '#35455f'); bg.addColorStop(0.55, '#1f2a3d'); bg.addColorStop(1, '#0d1420');
      ctx.fillStyle = '#131c2b';
      for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * s * 0.72, 0.05 * s); ctx.rotate(sd * 0.38); ctx.beginPath(); ctx.ellipse(0, 0, s * 0.22, s * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, 0.1 * s, s * 0.82, s * 1.05, 0, 0, Math.PI * 2); ctx.fill();
      const wg = ctx.createLinearGradient(0, -s * 0.5, 0, s * 0.9);
      wg.addColorStop(0, '#ffffff'); wg.addColorStop(1, '#cfdcee');
      ctx.fillStyle = wg; ctx.beginPath(); ctx.ellipse(0, 0.16 * s, s * 0.56, s * 0.80, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(0, -s * 0.86, s * 0.70, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f4f8ff';
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * s * 0.24, -s * 0.82, s * 0.32, s * 0.36, 0, 0, Math.PI * 2); ctx.fill(); }
      for (const sd of [-1, 1]) {
        ctx.fillStyle = '#11151e'; ctx.beginPath(); ctx.arc(sd * s * 0.26, -s * 0.90, s * 0.085, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(sd * s * 0.24, -s * 0.93, s * 0.03, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.moveTo(-s * 0.15, -s * 0.74); ctx.lineTo(s * 0.15, -s * 0.74); ctx.lineTo(0, -s * 0.50); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#35455f'; ctx.beginPath(); ctx.ellipse(0, -s * 1.56, s * 0.09, s * 0.16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (extras.includes('sled')) {
      const u = rBase * 0.42;
      ctx.save(); ctx.translate(cx + rBase * 0.98, baseY + rBase * 0.16); ctx.rotate(0.10); ctx.scale(1, 0.82);
      ctx.fillStyle = 'rgba(3,12,23,.25)'; ctx.beginPath(); ctx.ellipse(0, u * 0.62, u * 0.78, u * 0.16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a93a6'; ctx.lineWidth = Math.max(2.4, u * 0.08); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const sd of [-1, 1]) {
        const yy = u * 0.34 + sd * u * 0.16;
        ctx.beginPath(); ctx.moveTo(-u * 0.62, yy); ctx.lineTo(u * 0.5, yy); ctx.quadraticCurveTo(u * 0.72, yy, u * 0.68, yy - u * 0.26); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-u * 0.42, yy); ctx.lineTo(-u * 0.42, yy - u * 0.24); ctx.moveTo(u * 0.30, yy); ctx.lineTo(u * 0.30, yy - u * 0.24); ctx.stroke();
      }
      const wood = ['#c98850', '#a86234'];
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = wood[i % 2];
        ctx.beginPath(); ctx.roundRect(-u * 0.62 + i * u * 0.205, -u * 0.20, u * 0.185, u * 0.24, u * 0.03); ctx.fill();
      }
      ctx.strokeStyle = '#5e3218'; ctx.lineWidth = Math.max(2, u * 0.08);
      ctx.beginPath(); ctx.moveTo(u * 0.52, -u * 0.20); ctx.quadraticCurveTo(u * 0.74, -u * 0.20, u * 0.68, -u * 0.46); ctx.stroke();
      ctx.fillStyle = '#d3384c';
      ctx.beginPath(); ctx.moveTo(u * 0.48, -u * 0.22); ctx.lineTo(u * 0.34, -u * 0.38); ctx.lineTo(u * 0.42, -u * 0.16); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(u * 0.50, -u * 0.22); ctx.lineTo(u * 0.68, -u * 0.34); ctx.lineTo(u * 0.56, -u * 0.10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f0526b'; ctx.beginPath(); ctx.arc(u * 0.49, -u * 0.21, u * 0.065, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (extras.includes('star-friend')) {
      const R = rHead * 0.44, sx = cx - rHead * 1.52, sy = headY - rHead * 0.95 + Math.sin(t * 0.0018 + 1.2) * rHead * 0.045;
      ctx.save();
      const glow = ctx.createRadialGradient(sx, sy, 1, sx, sy, R * 2.3);
      glow.addColorStop(0, 'rgba(255,236,150,.62)'); glow.addColorStop(0.45, 'rgba(255,200,90,.2)'); glow.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy, R * 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.translate(sx, sy); ctx.rotate(Math.sin(t * 0.0009) * 0.14);
      const sg = ctx.createRadialGradient(-R * 0.15, -R * 0.2, 1, 0, 0, R);
      sg.addColorStop(0, '#fffbe0'); sg.addColorStop(0.45, '#ffd95a'); sg.addColorStop(1, '#ff9a2e');
      ctx.fillStyle = sg;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 === 0 ? R : R * 0.44;
        const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = Math.max(1.2, R * 0.05); ctx.stroke();
      ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(-R * 0.08, -R * 0.1, R * 0.16, 0, Math.PI * 2); ctx.fill();
      for (const [dx, dy, rr] of [[R * 0.95, R * 0.72, R * 0.09], [-R * 0.92, -R * 0.55, R * 0.07], [R * 0.55, -R * 0.95, R * 0.06]]) {
        const tw = 0.6 + 0.4 * Math.sin(t * 0.0045 + dx);
        ctx.strokeStyle = '#ffe58a'; ctx.lineWidth = Math.max(1.2, rr * 0.6);
        ctx.beginPath(); ctx.moveTo(dx - rr * tw, dy); ctx.lineTo(dx + rr * tw, dy); ctx.moveTo(dx, dy - rr * tw); ctx.lineTo(dx, dy + rr * tw); ctx.stroke();
      }
      ctx.restore();
    }
    if (extras.includes('crystal')) {
      const R = rHead * 0.62, kx = cx + rHead * 1.58, ky = headY - rHead * 0.98 + Math.sin(t * 0.0016) * rHead * 0.035;
      ctx.save();
      const glow = ctx.createRadialGradient(kx, ky, 1, kx, ky, R * 1.9);
      glow.addColorStop(0, 'rgba(190,245,255,.5)'); glow.addColorStop(0.45, 'rgba(150,170,255,.18)'); glow.addColorStop(1, 'rgba(150,170,255,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(kx, ky, R * 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.translate(kx, ky); ctx.rotate(Math.sin(t * 0.0006) * 0.12);
      ctx.lineCap = 'round';
      for (let k = 0; k < 6; k++) {
        const a = -Math.PI / 2 + k * Math.PI / 3, ex = Math.cos(a) * R, ey = Math.sin(a) * R;
        ctx.strokeStyle = k % 2 ? '#9fe9ff' : '#d9fbff'; ctx.lineWidth = Math.max(2, R * 0.11);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(ex, ey); ctx.stroke();
        for (const sd of [-1, 1]) {
          const bx = Math.cos(a) * R * 0.6, by = Math.sin(a) * R * 0.6, a2 = a + sd * Math.PI / 3;
          ctx.strokeStyle = sd > 0 ? '#b9b0ff' : '#7cc8ff'; ctx.lineWidth = Math.max(1.4, R * 0.07);
          ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a2) * R * 0.36, by + Math.sin(a2) * R * 0.36); ctx.stroke();
        }
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex, ey, Math.max(1.6, R * 0.07), 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(157,140,255,.7)'; ctx.lineWidth = Math.max(1.2, R * 0.045);
      ctx.beginPath(); ctx.arc(0, 0, R * 0.46, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#e8ffff'; ctx.beginPath(); ctx.arc(0, 0, R * 0.13, 0, Math.PI * 2); ctx.fill();
      for (const [dx, dy, rr, col] of [[R * 0.95, -R * 0.62, R * 0.09, '#b9b0ff'], [-R * 0.86, R * 0.52, R * 0.08, '#9fe9ff'], [R * 0.28, R * 1.02, R * 0.065, '#ffffff']]) {
        const tw = 0.65 + 0.35 * Math.sin(t * 0.004 + dx);
        ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.2, rr * 0.55);
        ctx.beginPath(); ctx.moveTo(dx - rr * tw, dy); ctx.lineTo(dx + rr * tw, dy); ctx.moveTo(dx, dy - rr * tw); ctx.lineTo(dx, dy + rr * tw); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function draw(now, force = false) {
    if (disposed || !ctx) return;
    const reduced = isReduced();
    const W = canvas.width, H = canvas.height;
    const t = reduced ? 0 : now;
    const active = Boolean(options?.onFrame) || true;
    if (rebuilding) {
      const dur = reduced ? 0 : 1500;
      if (buildStart < 0) buildStart = now;
      if (now - buildStart >= dur) { rebuilding = false; canvas.dataset.rebuilding = '0'; }
      else if (!force) canvas.dataset.rebuilding = '1';
    }
    const progress = rebuilding ? ease((now - buildStart) / 1500) : 1;
    const stage = Math.min(W, H * 1.42);
    const cx = W * 0.5 + Math.sin(view.yaw) * stage * 0.02;
    const scaleUnit = Math.min(W * 0.29, H * 0.25);
    const baseY = H * 0.84;
    const body = config.body;
    const p = {
      classic: { base: 0.98, mid: 0.72, head: 0.53, lift: [0, 0.78, 1.5, 2.23], rad: [0.93, 0.68, 0.5] },
      plump: { base: 1.1, mid: 0.82, head: 0.64, lift: [0, 0.83, 1.58, 2.31], rad: [0.98, 0.77, 0.57] },
      tall: { base: 0.84, mid: 0.61, head: 0.45, lift: [0, 0.84, 1.68, 2.5], rad: [0.95, 0.7, 0.51] },
      petite: { base: 0.7, mid: 0.51, head: 0.39, lift: [0, 0.63, 1.27, 1.91], rad: [0.9, 0.66, 0.48] },
      pear: { base: 1.08, mid: 0.66, head: 0.46, lift: [0, 1.55, 2.24, 2.83], rad: [0.99, 0.61, 0.44] },
      slim: { base: 0.8, mid: 0.56, head: 0.41, lift: [0, 1.42, 2.22, 2.77], rad: [0.8, 0.56, 0.41] },
      chubby: { base: 0.92, mid: 0.8, head: 0.63, lift: [0, 1.45, 2.2, 2.98], rad: [0.92, 0.76, 0.58] },
      giant: { base: 1.22, mid: 0.92, head: 0.68, lift: [0, 1.62, 2.28, 3.08], rad: [1.02, 0.8, 0.59] },
    }[body] || { base: 0.98, mid: 0.72, head: 0.53, lift: [0, 0.78, 1.5, 2.23], rad: [0.93, 0.68, 0.5] };
    const baseR = scaleUnit * p.rad[0], midR = scaleUnit * p.rad[1], headR = scaleUnit * p.rad[2];
    const layout = {
      cx, baseY, rBase: baseR, rMid: midR, rHead: headR,
      midY: baseY - scaleUnit * p.lift[1], headY: baseY - scaleUnit * p.lift[2],
    };
    // Backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#050d1e'); bg.addColorStop(0.45, '#0b2038'); bg.addColorStop(0.8, '#103049'); bg.addColorStop(1, '#17384c');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W * 0.5, H * 0.24, 8, W * 0.5, H * 0.3, W * 0.64);
    glow.addColorStop(0, 'rgba(96, 240, 200, .18)'); glow.addColorStop(0.42, 'rgba(120, 110, 255, .12)'); glow.addColorStop(1, 'rgba(6, 15, 30, 0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    // Aurora ribbons
    for (let i = 0; i < 4; i++) {
      const y0 = H * (0.15 + i * 0.065) + Math.sin(t * 0.00022 + i * 1.7) * H * 0.03;
      const grad = ctx.createLinearGradient(0, y0 - H * 0.2, 0, y0 + H * 0.13);
      const colors = [['rgba(89,247,192,0)', 'rgba(89,247,192,.2)', 'rgba(89,247,192,0)'], ['rgba(75,215,255,0)', 'rgba(75,215,255,.16)', 'rgba(114,130,255,0)'], ['rgba(174,123,255,0)', 'rgba(174,123,255,.17)', 'rgba(255,131,198,0)'], ['rgba(255,131,198,0)', 'rgba(255,131,198,.1)', 'rgba(89,247,192,0)']][i];
      grad.addColorStop(0, colors[0]); grad.addColorStop(0.52, colors[1]); grad.addColorStop(1, colors[2]);
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.moveTo(-20, y0 + H * 0.08);
      for (let x = -20; x <= W + 20; x += 40) {
        const yy = y0 - Math.sin(x * 0.0045 + t * 0.00028 + i) * H * 0.055 - Math.cos(x * 0.009 - t * 0.0002 + i * 2) * H * 0.022;
        ctx.lineTo(x, yy);
      }
      ctx.lineTo(W + 20, y0 + H * 0.16); ctx.closePath(); ctx.fill();
    }
    for (let i = 0; i < 64; i++) {
      const sx = hash(i * 2.71) * W, sy = hash(i * 5.13 + 4) * H * 0.58;
      const tw = 0.35 + 0.55 * Math.abs(Math.sin(t * 0.0012 + i));
      ctx.fillStyle = `rgba(255, 248, 225, ${tw * 0.82})`;
      ctx.beginPath(); ctx.arc(sx, sy, i % 7 === 0 ? 1.7 : 0.9, 0, Math.PI * 2); ctx.fill();
    }
    // Distant pines
    ctx.fillStyle = 'rgba(4, 19, 27, .8)';
    for (let i = 0; i < 16; i++) {
      const px = hash(i * 3.1 + 2) * W, ph = H * (0.13 + hash(i + 8) * 0.12), pw = ph * 0.42, py = H * 0.83;
      ctx.beginPath(); ctx.moveTo(px, py - ph); ctx.lineTo(px + pw, py); ctx.lineTo(px - pw, py); ctx.closePath(); ctx.fill();
    }
    // Snow ground
    const ground = ctx.createLinearGradient(0, H * 0.72, 0, H);
    ground.addColorStop(0, '#bfd5e8'); ground.addColorStop(0.5, '#d7e6f4'); ground.addColorStop(1, '#8da9c6');
    ctx.fillStyle = ground; ctx.beginPath(); ctx.moveTo(0, H * 0.82);
    ctx.bezierCurveTo(W * 0.2, H * 0.74, W * 0.45, H * 0.82, W * 0.66, H * 0.78); ctx.bezierCurveTo(W * 0.82, H * 0.75, W * 0.95, H * 0.8, W, H * 0.83); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.86, W * 0.36, H * 0.075, 0, 0, Math.PI * 2); ctx.fill();

    // Snowman, skewed a little by yaw for a 3D turn
    const shear = -Math.sin(view.yaw) * 0.085;
    ctx.save();
    ctx.transform(1, 0, shear, 1, -shear * baseY, 0);
    const extrasPart = Math.min(1, Math.max(0, (progress - 0.84) / 0.16));
    if (extrasPart > 0) drawExtras(config.extras, layout, t, extrasPart, true);
    snowball(cx, baseY - baseR * 0.46, baseR, 3.1, Math.min(1, progress / 0.24));
    snowball(cx, layout.midY, midR, 7.7, Math.min(1, Math.max(0, (progress - 0.16) / 0.28)));
    snowball(cx, layout.headY, headR, 11.3, Math.min(1, Math.max(0, (progress - 0.36) / 0.26)));
    // Four buttons
    const btnPart = Math.min(1, Math.max(0, (progress - 0.52) / 0.2));
    if (btnPart > 0) {
      ctx.save(); ctx.globalAlpha = ease(btnPart);
      const bxShift = Math.sin(view.yaw) * midR * 0.38, bSq = Math.max(0.35, Math.cos(view.yaw));
      for (let i = 0; i < 4; i++) {
        const by = layout.midY - midR * 0.36 + i * midR * 0.27;
        const spread = Math.sqrt(Math.max(0.1, 1 - Math.pow((by - layout.midY) / midR, 2)));
        const bx = cx + bxShift * spread;
        ctx.fillStyle = 'rgba(3, 8, 16, .3)'; ctx.beginPath(); ctx.ellipse(bx, by + midR * 0.035, midR * 0.095 * bSq, midR * 0.04, 0, 0, Math.PI * 2); ctx.fill();
        const g = ctx.createRadialGradient(bx - midR * 0.025, by - midR * 0.03, 1, bx, by, midR * 0.1);
        g.addColorStop(0, '#5d6477'); g.addColorStop(0.4, '#1d1e29'); g.addColorStop(1, '#07080d');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(bx, by, midR * 0.078 * bSq, midR * 0.09, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(bx - midR * 0.025, by - midR * 0.032, midR * 0.018, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    // Arms
    const armPart = Math.min(1, Math.max(0, (progress - 0.52) / 0.28));
    if (armPart > 0) {
      ctx.save(); ctx.globalAlpha = ease(armPart);
      const turn = Math.sin(view.yaw);
      for (const side of [-1, 1]) {
        const sx = cx + side * midR * 0.88, sy = layout.midY - midR * 0.04;
        const reach = midR * (1.45 - side * turn * 0.3);
        if (config.arms === 'mittens') {
          const ex = sx + side * reach * 0.72, ey = sy - reach * 0.28;
          ctx.strokeStyle = '#c73b55'; ctx.lineWidth = Math.max(8, midR * 0.22); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + side * reach * 0.4, sy + reach * 0.04, ex, ey); ctx.stroke();
          ctx.strokeStyle = '#8e1f3d'; ctx.lineWidth = Math.max(2, midR * 0.04);
          ctx.beginPath(); ctx.moveTo(ex - side * reach * 0.2, ey + reach * 0.07); ctx.lineTo(ex - side * reach * 0.11, ey - reach * 0.04); ctx.stroke();
          ctx.fillStyle = '#f3e6d1'; ctx.beginPath(); ctx.ellipse(ex - side * reach * 0.18, ey + reach * 0.05, midR * 0.12, midR * 0.08, -side * 0.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#d94b62'; ctx.beginPath(); ctx.arc(ex + side * reach * 0.08, ey - reach * 0.05, midR * 0.15, 0, Math.PI * 2); ctx.fill();
        } else {
          branch(sx, sy, sx + side * reach, sy - reach * (config.arms === 'curved' ? 0.62 : 0.46), Math.max(4, midR * 0.1), 0, side);
        }
      }
      ctx.restore();
    }
    // Front scarf
    const scarfPart = Math.min(1, Math.max(0, (progress - 0.68) / 0.18));
    drawScarf(cx, layout.headY + headR * 0.78, headR, SCARVES[config.scarf] || SCARVES.crimson, scarfPart, t, true);
    // Hat
    drawHat(config.hat, cx, layout.headY - headR * 0.3, headR, t, Math.min(1, Math.max(0, (progress - 0.76) / 0.2)));
    // Face
    drawFace(cx, layout.headY, headR, view.yaw, t, Math.min(1, Math.max(0, (progress - 0.58) / 0.2)));
    // Extras
    drawExtras(config.extras, layout, t, extrasPart, false);
    ctx.restore();

    // Falling snow in front
    for (let i = 0; i < 34; i++) {
      const depth = 0.4 + hash(i * 4.7) * 0.8;
      const x = ((hash(i * 9.3) * W + t * 0.016 * depth + Math.sin(t * 0.0007 + i) * 16) % (W + 20)) - 10;
      const y = ((hash(i * 2.1) * H + t * 0.035 * depth) % (H + 16)) - 8;
      ctx.fillStyle = `rgba(255, 252, 242, ${0.28 + depth * 0.42})`;
      ctx.beginPath(); ctx.arc(x, y, 1.1 + depth * 1.9, 0, Math.PI * 2); ctx.fill();
    }
    // Glints once assembled
    if (progress > 0.9) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) {
        const gx = W * (0.2 + hash(i * 6.2 + 1) * 0.6), gy = H * (0.2 + hash(i * 8.4 + 3) * 0.5);
        const tw = Math.max(0, Math.sin(t * 0.002 + i * 1.7)) * (progress - 0.9) * 10;
        if (tw <= 0.02) continue;
        ctx.strokeStyle = `rgba(255, 236, 186, ${Math.min(0.75, tw)})`; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(gx - 7 * tw, gy); ctx.lineTo(gx + 7 * tw, gy); ctx.moveTo(gx, gy - 7 * tw); ctx.lineTo(gx, gy + 7 * tw); ctx.stroke();
      }
      ctx.restore();
    }
    frames += 1;
    canvas.dataset.frames = String(frames);
    if (typeof options?.onFrame === 'function') {
      try { options.onFrame({ backend: 'canvas2d', progress, rebuilding }); } catch { /* callback optional */ }
    }
  }

  function loop(now) {
    if (!running || disposed) return;
    if (isReduced()) {
      draw(performance.now(), true);
      running = false;
      return;
    }
    if (!document.hidden) draw(now);
    raf = requestAnimationFrame(loop);
  }

  function start() {
    if (disposed) return api;
    if (running) return api;
    running = true;
    if (isReduced()) { draw(performance.now(), true); running = false; return api; }
    raf = requestAnimationFrame(loop);
    return api;
  }

  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    return api;
  }

  const api = {
    backend: 'canvas2d',
    setConfig(next, opts = {}) {
      if (disposed) return api;
      config = normalizeSnowmanConfig(next);
      const key = JSON.stringify(config);
      const changed = key !== lastConfigKey;
      lastConfigKey = key;
      if (opts && opts.rebuild && changed || buildStart < 0) rebuildStart(performance.now());
      if (!running) draw(performance.now(), true);
      return api;
    },
    start,
    stop,
    resize,
    setView(yaw, pitch) {
      const y = Number(yaw), p = Number(pitch);
      if (Number.isFinite(y)) view.yaw = y;
      if (Number.isFinite(p)) view.pitch = Math.min(0.55, Math.max(-0.55, p));
      if (!running) draw(performance.now(), true);
      return api;
    },
    getView() { return { ...view }; },
    snapshot() {
      try {
        draw(performance.now(), true);
        return canvas.toDataURL('image/png');
      } catch { return null; }
    },
    dispose() {
      disposed = true;
      stop();
      if (observer) { try { observer.disconnect(); } catch { /* ignore */ } observer = null; }
      window.removeEventListener('resize', resize);
      try { reducedQuery?.removeEventListener?.('change', resize); } catch { /* older engines */ }
    },
  };

  window.addEventListener('resize', resize);
  try { reducedQuery?.addEventListener?.('change', resize); } catch { /* older engines */ }
  if (typeof ResizeObserver === 'function') {
    observer = new ResizeObserver(() => resize());
    try { observer.observe(canvas); } catch { /* ignore */ }
  }
  resize();
  return api;
}
