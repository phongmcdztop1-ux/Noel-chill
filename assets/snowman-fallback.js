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
const HAT_VALUES = ['top', 'beanie', 'bucket', 'crown', 'earmuffs', 'santa', 'reindeer', 'nightcap', 'halo', 'trapper'];
const SCARF_VALUES = ['crimson', 'emerald', 'gold', 'violet', 'ice', 'rainbow', 'plaid', 'snow-dots', 'candy-stripe', 'aurora'];
const ARM_VALUES = ['twig', 'curved', 'mittens'];
const EXTRA_VALUES = [
  'bird', 'lantern', 'broom', 'cocoa', 'holly', 'gift-sack', 'candy-cane', 'star-friend', 'wings', 'penguin', 'sled', 'crystal',
  'camera', 'book', 'mistletoe', 'snow-globe', 'ribbon', 'candle', 'bell', 'umbrella', 'skates', 'aurora-fox', 'letter', 'gift-tower',
  'gingerbread', 'mini-deer', 'snow-buddy', 'music-box', 'paper-lantern', 'owl', 'shooting-star', 'mittens', 'stocking', 'cupcake',
  'toy-drum', 'nutcracker', 'ginger-house', 'peppermint', 'tiny-train', 'star-wand',
];

const RAINBOW_BANDS = ['#ff4d4d', '#ff9f1c', '#ffd93d', '#3ddc84', '#2ec4b6', '#3a86ff', '#8338ec'];
const AURORA_BANDS = ['#3af2d0', '#4fd2ff', '#8f7dff', '#d07bff', '#ff7ad9'];
const SCARVES = {
  crimson: ['#e64961', '#a9213f', '#ff8a96'],
  emerald: ['#2fb491', '#166b5c', '#8df0cf'],
  gold: ['#f2c15f', '#b77b25', '#ffe6a6'],
  violet: ['#a57be8', '#643c9f', '#dcc3ff'],
  ice: ['#74c8f2', '#3682b8', '#d5f2ff'],
  rainbow: ['#ff5a5f', '#6a3bdc', '#ffd93d', RAINBOW_BANDS],
  plaid: ['#c73652', '#7d1a2f', '#f4cf6a', null, 'plaid', { green: '#2f8a5b', gold: '#f4cf6a' }],
  'snow-dots': ['#2c4f9c', '#122550', '#8fb0ff', null, 'dots'],
  'candy-stripe': ['#e63a54', '#9a1529', '#fff7ee', null, 'candy'],
  aurora: ['#43efd8', '#3b2aa6', '#d191ff', null, 'aurora', AURORA_BANDS],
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
    const bands = Array.isArray(palette[3]) ? palette[3] : null;
    const pat = palette[4] || '';
    ctx.save();
    ctx.globalAlpha = ease(part);
    ctx.translate(cx, neckY);
    ctx.lineCap = 'round';
    if (front) {
      const tx = r * 0.48, tail = r * (1.48 + Math.sin(t * 0.0012) * 0.025);
      const tailPath = () => {
        ctx.beginPath(); ctx.moveTo(tx - r * 0.14, r * 0.1);
        ctx.quadraticCurveTo(tx + r * 0.2, tail * 0.5, tx + r * 0.05, tail);
        ctx.lineTo(tx + r * 0.34, tail - r * 0.04);
        ctx.quadraticCurveTo(tx + r * 0.36, tail * 0.46, tx + r * 0.15, r * 0.06);
        ctx.closePath();
      };
      if (pat === 'plaid') {
        const green = (palette[5] && palette[5].green) || '#2f8a5b', gold = (palette[5] && palette[5].gold) || '#f4cf6a';
        ctx.strokeStyle = '#6d1226'; ctx.lineWidth = r * 0.39;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.88, r * 0.23, 0, 0.06, Math.PI - 0.06); ctx.stroke();
        ctx.strokeStyle = '#b3263d'; ctx.lineWidth = r * 0.31;
        ctx.beginPath(); ctx.ellipse(0, -r * 0.02, r * 0.86, r * 0.22, 0, 0.08, Math.PI - 0.08); ctx.stroke();
        ctx.strokeStyle = green; ctx.lineWidth = r * 0.07;
        ctx.beginPath(); ctx.ellipse(0, -r * 0.115, r * 0.805, r * 0.195, 0, 0.12, Math.PI - 0.12); ctx.stroke();
        ctx.strokeStyle = gold; ctx.lineWidth = r * 0.04;
        ctx.beginPath(); ctx.ellipse(0, r * 0.065, r * 0.862, r * 0.205, 0, 0.12, Math.PI - 0.12); ctx.stroke();
        for (let i = 0; i < 11; i++) {
          const a = 0.2 + (i / 10) * (Math.PI - 0.4), x = Math.cos(a) * r * 0.865, y = -r * 0.02 + Math.sin(a) * r * 0.215;
          ctx.save(); ctx.translate(x, y); ctx.rotate(Math.cos(a) * 0.24);
          ctx.fillStyle = i % 2 ? green : gold; ctx.fillRect(-r * 0.021, -r * 0.17, r * 0.042, r * 0.34);
          ctx.restore();
        }
        const tg = ctx.createLinearGradient(tx, 0, tx + r * 0.35, tail);
        tg.addColorStop(0, '#b3263d'); tg.addColorStop(1, '#7d1a2f');
        ctx.fillStyle = tg; tailPath(); ctx.fill();
        ctx.save(); tailPath(); ctx.clip();
        for (let k = -1; k <= 2; k++) {
          ctx.fillStyle = k % 2 ? gold : green; ctx.fillRect(tx - r * 0.02 + k * r * 0.2, 0, r * 0.075, tail + r * 0.1);
        }
        for (let k = 0; k < 7; k++) {
          const by = r * 0.18 + k * r * 0.23;
          ctx.fillStyle = k % 3 === 0 ? gold : green; ctx.fillRect(tx - r * 0.2, by, r * 0.7, r * 0.065);
          ctx.fillStyle = 'rgba(255,224,170,.35)'; ctx.fillRect(tx - r * 0.2, by + r * 0.085, r * 0.7, r * 0.02);
        }
        ctx.restore();
        ctx.strokeStyle = 'rgba(84,10,26,.6)'; ctx.lineWidth = Math.max(1.2, r * 0.025); tailPath(); ctx.stroke();
        ctx.lineWidth = Math.max(1.3, r * 0.042);
        for (let i = 0; i < 5; i++) {
          ctx.strokeStyle = i % 2 ? green : gold;
          const fx = tx + r * (0.07 + i * 0.062), fy = tail - r * 0.03 - i * r * 0.006;
          ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + (i - 2) * r * 0.028, fy + r * 0.19); ctx.stroke();
        }
      } else if (pat === 'dots') {
        ctx.strokeStyle = '#10224b'; ctx.lineWidth = r * 0.39;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.88, r * 0.23, 0, 0.06, Math.PI - 0.06); ctx.stroke();
        ctx.strokeStyle = '#25479a'; ctx.lineWidth = r * 0.31;
        ctx.beginPath(); ctx.ellipse(0, -r * 0.02, r * 0.86, r * 0.22, 0, 0.08, Math.PI - 0.08); ctx.stroke();
        ctx.strokeStyle = '#4f74c8'; ctx.lineWidth = r * 0.055;
        ctx.beginPath(); ctx.ellipse(0, -r * 0.115, r * 0.8, r * 0.18, 0, 0.2, Math.PI - 0.26); ctx.stroke();
        for (let i = 0; i < 13; i++) {
          const a = 0.26 + (i / 12) * (Math.PI - 0.52), row = i % 2 ? 0.095 : -0.07;
          const dx = Math.cos(a) * r * 0.84, dy = row * r + Math.sin(a) * r * 0.19;
          ctx.fillStyle = i % 3 === 0 ? '#dbe8ff' : '#ffffff';
          ctx.beginPath(); ctx.arc(dx, dy, r * (0.036 + 0.008 * (i % 2)), 0, Math.PI * 2); ctx.fill();
        }
        const tg = ctx.createLinearGradient(tx, 0, tx + r * 0.35, tail);
        tg.addColorStop(0, '#2c4f9c'); tg.addColorStop(0.55, '#1b3470'); tg.addColorStop(1, '#10224b');
        ctx.fillStyle = tg; tailPath(); ctx.fill();
        ctx.save(); tailPath(); ctx.clip();
        ctx.fillStyle = 'rgba(120,160,240,.28)'; ctx.fillRect(tx - r * 0.1, r * 0.1, r * 0.12, tail);
        const spots = [[0.15, 0.28, 0.05], [0.25, 0.5, 0.038], [0.12, 0.68, 0.046], [0.25, 0.86, 0.042], [0.16, 1.04, 0.05], [0.27, 1.2, 0.036], [0.1, 1.38, 0.04], [0.22, 1.5, 0.034]];
        for (let i = 0; i < spots.length; i++) {
          const [ox, oy, rr] = spots[i];
          ctx.fillStyle = i % 4 === 3 ? '#c7d9ff' : '#ffffff';
          ctx.beginPath(); ctx.arc(tx + ox * r, oy * r, rr * r, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        ctx.strokeStyle = 'rgba(8,18,44,.6)'; ctx.lineWidth = Math.max(1.2, r * 0.025); tailPath(); ctx.stroke();
        ctx.lineWidth = Math.max(1.3, r * 0.042);
        for (let i = 0; i < 5; i++) {
          ctx.strokeStyle = i % 2 ? '#dbe8ff' : '#ffffff';
          const fx = tx + r * (0.07 + i * 0.062), fy = tail - r * 0.03 - i * r * 0.006;
          ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + (i - 2) * r * 0.028, fy + r * 0.19); ctx.stroke();
        }
      } else if (pat === 'candy') {
        ctx.strokeStyle = '#9a1529'; ctx.lineWidth = r * 0.4;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.88, r * 0.235, 0, 0.05, Math.PI - 0.05); ctx.stroke();
        for (let k = 3; k >= -3; k--) {
          const red = ((k + 3) % 2) === 0;
          ctx.strokeStyle = red ? '#e63a54' : '#fff7ee'; ctx.lineWidth = r * 0.094;
          ctx.beginPath(); ctx.ellipse(0, k * r * 0.052, r * (0.875 - Math.abs(k) * 0.012), r * 0.225, 0, 0.07, Math.PI - 0.07); ctx.stroke();
          if (red) { ctx.strokeStyle = 'rgba(255,160,170,.5)'; ctx.lineWidth = r * 0.022; ctx.beginPath(); ctx.ellipse(0, k * r * 0.052 - r * 0.025, r * (0.87 - Math.abs(k) * 0.012), r * 0.219, 0, 0.14, Math.PI - 0.16); ctx.stroke(); }
        }
        ctx.fillStyle = '#fff7ee'; tailPath(); ctx.fill();
        ctx.save(); tailPath(); ctx.clip();
        ctx.strokeStyle = '#e63a54'; ctx.lineWidth = r * 0.13;
        for (let k = -2; k < 10; k++) { const off = k * r * 0.25; ctx.beginPath(); ctx.moveTo(tx - r * 0.25 + off, 0); ctx.lineTo(tx - r * 0.25 + off + tail * 0.5, tail + r * 0.1); ctx.stroke(); }
        ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(tx + r * 0.06, 0, r * 0.045, tail);
        ctx.restore();
        ctx.strokeStyle = 'rgba(154,21,41,.55)'; ctx.lineWidth = Math.max(1.2, r * 0.028); tailPath(); ctx.stroke();
        ctx.lineWidth = Math.max(1.3, r * 0.045);
        for (let i = 0; i < 5; i++) {
          ctx.strokeStyle = i % 2 ? '#fff7ee' : '#e63a54';
          const fx = tx + r * (0.07 + i * 0.062), fy = tail - r * 0.03 - i * r * 0.006;
          ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + (i - 2) * r * 0.028, fy + r * 0.19); ctx.stroke();
        }
      } else if (pat === 'aurora') {
        const cols = Array.isArray(palette[5]) ? palette[5] : AURORA_BANDS;
        const wrapGrad = ctx.createLinearGradient(-r * 0.9, 0, r * 0.9, 0);
        cols.forEach((c, i) => { wrapGrad.addColorStop(Math.min(1, Math.max(0, i / (cols.length - 1))), c); });
        ctx.save();
        ctx.shadowColor = 'rgba(92,247,214,.85)'; ctx.shadowBlur = r * 0.4;
        ctx.strokeStyle = '#2a1f7a'; ctx.lineWidth = r * 0.42;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.88, r * 0.235, 0, 0.05, Math.PI - 0.05); ctx.stroke();
        ctx.strokeStyle = wrapGrad; ctx.lineWidth = r * 0.34;
        ctx.beginPath(); ctx.ellipse(0, -r * 0.015, r * 0.865, r * 0.225, 0, 0.07, Math.PI - 0.07); ctx.stroke();
        for (let k = -2; k <= 2; k++) {
          ctx.strokeStyle = cols[(k + 2) % cols.length]; ctx.lineWidth = r * 0.072;
          ctx.beginPath(); ctx.ellipse(0, k * r * 0.05, r * (0.88 - Math.abs(k) * 0.014), r * 0.215, 0, 0.09, Math.PI - 0.09); ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = r * 0.022;
        ctx.beginPath(); ctx.ellipse(0, -r * 0.12, r * 0.8, r * 0.17, 0, 0.2, Math.PI - 0.3); ctx.stroke();
        const tg = ctx.createLinearGradient(tx, 0, tx + r * 0.25, tail);
        tg.addColorStop(0, '#3af2d0'); tg.addColorStop(0.3, '#4fd2ff'); tg.addColorStop(0.55, '#8f7dff'); tg.addColorStop(0.8, '#d07bff'); tg.addColorStop(1, '#ff7ad9');
        ctx.fillStyle = tg; tailPath(); ctx.fill();
        ctx.restore();
        ctx.save(); tailPath(); ctx.clip();
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = r * 0.035;
        for (const [ox, oy, len] of [[0.18, 0.35, 0.2], [0.25, 0.72, 0.26], [0.16, 1.08, 0.22], [0.26, 1.38, 0.2]]) {
          ctx.beginPath(); ctx.moveTo(tx + ox * r, oy * r); ctx.quadraticCurveTo(tx + (ox + 0.05) * r, (oy + len * 0.5) * r, tx + (ox - 0.02) * r, (oy + len) * r); ctx.stroke();
        }
        const tufts = [[0.2, 0.48], [0.16, 0.85], [0.28, 1.18], [0.18, 1.5]];
        tufts.forEach(([ox, oy], i) => {
          ctx.fillStyle = cols[(i + 1) % cols.length];
          ctx.beginPath(); ctx.arc(tx + ox * r, oy * r, r * 0.05, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(tx + ox * r - r * 0.015, oy * r - r * 0.015, r * 0.018, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
        ctx.strokeStyle = 'rgba(190,220,255,.55)'; ctx.lineWidth = Math.max(1.2, r * 0.025); tailPath(); ctx.stroke();
        ctx.save(); ctx.shadowColor = 'rgba(120,200,255,.9)'; ctx.shadowBlur = r * 0.22; ctx.lineWidth = Math.max(1.4, r * 0.046);
        for (let i = 0; i < 5; i++) {
          ctx.strokeStyle = cols[(i * 2 + 1) % cols.length];
          const fx = tx + r * (0.07 + i * 0.062), fy = tail - r * 0.03 - i * r * 0.006;
          ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + (i - 2) * r * 0.028, fy + r * 0.2); ctx.stroke();
        }
        ctx.restore();
        ctx.save(); ctx.shadowColor = 'rgba(255,180,255,.9)'; ctx.shadowBlur = r * 0.3;
        ctx.fillStyle = '#fff6ea'; ctx.beginPath(); ctx.arc(tx + r * 0.2, tail + r * 0.03, r * 0.07, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        const glints = [[-0.72, -0.28, 0.045], [0.36, -0.3, 0.038], [0.98, -0.16, 0.05], [0.66, 0.62, 0.042], [-0.05, 0.9, 0.035]];
        for (let i = 0; i < glints.length; i++) {
          const [gx, gy, gr] = glints[i], tw = 0.7 + 0.3 * Math.sin(t * 0.004 + i * 1.7);
          ctx.save(); ctx.translate(gx * r, gy * r); ctx.rotate(Math.PI / 4 + i * 0.3);
          ctx.fillStyle = cols[(i + 2) % cols.length]; ctx.globalAlpha *= tw;
          ctx.fillRect(-gr * r * 0.5, -gr * r * 0.5, gr * r, gr * r);
          ctx.fillStyle = '#ffffff'; ctx.fillRect(-gr * r * 0.2, -gr * r * 0.2, gr * r * 0.4, gr * r * 0.4);
          ctx.restore();
        }
      } else {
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
        tailPath(); ctx.fill();
        ctx.strokeStyle = bands ? 'rgba(255,255,255,.28)' : 'rgba(0,0,0,.18)'; ctx.lineWidth = Math.max(1.2, r * 0.025);
        for (let i = 1; i <= 4; i++) { const k = i / 5; ctx.beginPath(); ctx.moveTo(tx - r * 0.04 + k * r * 0.26, r * 0.22 + k * tail * 0.74); ctx.lineTo(tx + r * 0.17 + k * r * 0.26, r * 0.18 + k * tail * 0.74); ctx.stroke(); }
        ctx.lineWidth = Math.max(1.2, r * 0.04);
        for (let i = 0; i < 5; i++) {
          ctx.strokeStyle = bands ? bands[(i * 2 + 1) % bands.length] : light;
          const fx = tx + r * (0.07 + i * 0.062), fy = tail - r * 0.03 - i * r * 0.006;
          ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + (i - 2) * r * 0.028, fy + r * 0.18); ctx.stroke();
        }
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
    } else if (hat === 'earmuffs') {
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
    } else if (hat === 'reindeer') {
      // Branching wooden antlers
      const antler = side => {
        ctx.save();
        ctx.strokeStyle = '#8f5a30'; ctx.lineWidth = Math.max(4, hr * 0.105); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const baseX = side * hr * 0.52, baseY = -hr * 0.56;
        ctx.beginPath(); ctx.moveTo(baseX, baseY);
        ctx.bezierCurveTo(side * hr * 0.68, -hr * 0.9, side * hr * 0.78, -hr * 1.12, side * hr * 0.9, -hr * 1.3);
        ctx.quadraticCurveTo(side * hr * 0.98, -hr * 1.42, side * hr * 0.9, -hr * 1.5);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(220,170,110,.65)'; ctx.lineWidth = Math.max(1.5, hr * 0.032);
        ctx.beginPath(); ctx.moveTo(baseX + side * hr * 0.03, baseY);
        ctx.bezierCurveTo(side * hr * 0.68, -hr * 0.9, side * hr * 0.78, -hr * 1.12, side * hr * 0.9, -hr * 1.3); ctx.stroke();
        ctx.strokeStyle = '#8f5a30'; ctx.lineWidth = Math.max(3, hr * 0.075);
        const tines = [[0.6, -0.8, 0.98, -0.92, 1.08, -1.12], [0.7, -1.0, 0.52, -1.28, 0.48, -1.46], [0.8, -1.16, 1.04, -1.34, 1.12, -1.56], [0.88, -1.28, 0.66, -1.52, 0.62, -1.7]];
        for (const [bx, by, mx, my, ex, ey] of tines) {
          ctx.beginPath(); ctx.moveTo(side * bx * hr, by * hr); ctx.quadraticCurveTo(side * mx * hr, my * hr, side * ex * hr, ey * hr); ctx.stroke();
        }
        ctx.fillStyle = '#c58a4e';
        for (const [ex, ey] of [[1.08, -1.12], [0.48, -1.46], [1.12, -1.56], [0.62, -1.7], [0.9, -1.5]]) {
          ctx.beginPath(); ctx.arc(side * ex * hr, ey * hr, Math.max(1.8, hr * 0.045), 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      };
      antler(-1); antler(1);
      // fluffy fur tufts at the antler roots
      for (const side of [-1, 1]) {
        const g = ctx.createRadialGradient(side * hr * 0.48 - hr * 0.05, -hr * 0.62, 1, side * hr * 0.48, -hr * 0.56, hr * 0.22);
        g.addColorStop(0, '#fffaf0'); g.addColorStop(0.7, '#f1e2c8'); g.addColorStop(1, '#c9b696');
        ctx.fillStyle = g;
        for (let i = 0; i < 6; i++) { const a = i * 1.05; ctx.beginPath(); ctx.arc(side * hr * 0.48 + Math.cos(a) * hr * 0.1, -hr * 0.56 + Math.sin(a) * hr * 0.08, hr * 0.12, 0, Math.PI * 2); ctx.fill(); }
      }
      // red knitted headband with gold trim
      ctx.save(); ctx.lineCap = 'round';
      ctx.strokeStyle = '#7d0f27'; ctx.lineWidth = Math.max(6, hr * 0.2);
      ctx.beginPath(); ctx.ellipse(0, -hr * 0.32, hr * 0.93, hr * 0.3, 0, 0.05, Math.PI - 0.05); ctx.stroke();
      ctx.strokeStyle = '#c8233f'; ctx.lineWidth = Math.max(4, hr * 0.15);
      ctx.beginPath(); ctx.ellipse(0, -hr * 0.34, hr * 0.92, hr * 0.29, 0, 0.06, Math.PI - 0.06); ctx.stroke();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = Math.max(1.5, hr * 0.035);
      ctx.beginPath(); ctx.ellipse(0, -hr * 0.25, hr * 0.91, hr * 0.285, 0, 0.1, Math.PI - 0.1); ctx.stroke();
      ctx.restore();
      // glowing red nose badge
      ctx.save(); ctx.shadowColor = 'rgba(255,70,100,.75)'; ctx.shadowBlur = hr * 0.3;
      const ng = ctx.createRadialGradient(-hr * 0.06, -hr * 0.38, 1, 0, -hr * 0.32, hr * 0.2);
      ng.addColorStop(0, '#ffd0cf'); ng.addColorStop(0.35, '#ff4d66'); ng.addColorStop(1, '#a3132c');
      ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(0, -hr * 0.32, hr * 0.17, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#ffe07a'; ctx.lineWidth = Math.max(1.5, hr * 0.032); ctx.beginPath(); ctx.arc(0, -hr * 0.32, hr * 0.185, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(-hr * 0.06, -hr * 0.39, hr * 0.045, 0, Math.PI * 2); ctx.fill();
      // golden jingle bells at the temples
      for (const side of [-1, 1]) {
        const bx = side * hr * 0.98, by = -hr * 0.12;
        ctx.fillStyle = '#a52a3c'; ctx.beginPath(); ctx.arc(bx, by - hr * 0.2, hr * 0.05, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = Math.max(1.4, hr * 0.028); ctx.beginPath(); ctx.moveTo(bx, by - hr * 0.18); ctx.lineTo(bx, by - hr * 0.11); ctx.stroke();
        const bg = ctx.createRadialGradient(bx - hr * 0.04, by - hr * 0.04, 1, bx, by, hr * 0.135);
        bg.addColorStop(0, '#fff3b0'); bg.addColorStop(0.5, '#f2bf3c'); bg.addColorStop(1, '#9c6a17');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, hr * 0.125, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(120,75,15,.65)'; ctx.lineWidth = Math.max(1.2, hr * 0.028); ctx.beginPath(); ctx.moveTo(bx - hr * 0.09, by); ctx.lineTo(bx + hr * 0.09, by); ctx.stroke();
        ctx.fillStyle = '#7a4f12'; ctx.beginPath(); ctx.arc(bx, by + hr * 0.07, hr * 0.035, 0, Math.PI * 2); ctx.fill();
      }
    } else if (hat === 'nightcap') {
      // Long indigo sleeping cap drooping to the left with gold stars, cream cuff and big pom-pom
      const cap = ctx.createLinearGradient(hr * 0.8, -hr * 1.4, -hr * 1.2, -hr * 0.2);
      cap.addColorStop(0, '#6272ee'); cap.addColorStop(0.5, '#3543b8'); cap.addColorStop(1, '#1d2678');
      ctx.fillStyle = cap;
      ctx.beginPath();
      ctx.moveTo(hr * 0.86, -hr * 0.42);
      ctx.quadraticCurveTo(hr * 0.7, -hr * 1.05, hr * 0.16, -hr * 1.3);
      ctx.quadraticCurveTo(-hr * 0.36, -hr * 1.62, -hr * 0.96, -hr * 1.16);
      ctx.quadraticCurveTo(-hr * 1.2, -hr * 0.98, -hr * 1.3, -hr * 0.62);
      ctx.quadraticCurveTo(-hr * 0.82, -hr * 0.82, -hr * 0.52, -hr * 0.84);
      ctx.quadraticCurveTo(-hr * 0.86, -hr * 0.54, -hr * 0.88, -hr * 0.36);
      ctx.quadraticCurveTo(0, -hr * 0.24, hr * 0.86, -hr * 0.42);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = Math.max(1.5, hr * 0.045); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(hr * 0.5, -hr * 0.76); ctx.quadraticCurveTo(hr * 0.06, -hr * 1.18, -hr * 0.36, -hr * 1.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-hr * 0.4, -hr * 0.86); ctx.quadraticCurveTo(-hr * 0.86, -hr * 1.04, -hr * 1.12, -hr * 0.72); ctx.stroke();
      ctx.strokeStyle = 'rgba(20,25,80,.35)'; ctx.lineWidth = Math.max(1.2, hr * 0.035);
      ctx.beginPath(); ctx.moveTo(-hr * 1.16, -hr * 0.74); ctx.quadraticCurveTo(-hr * 0.98, -hr * 0.95, -hr * 0.72, -hr * 1.02); ctx.stroke();
      // embroidered gold stars and crescent moon
      const star4 = (sx, sy, ss, col, rot = 0) => {
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(rot); ctx.fillStyle = col; ctx.beginPath();
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 === 0 ? ss : ss * 0.38; const px = Math.cos(a) * rr, py = Math.sin(a) * rr; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
        ctx.closePath(); ctx.fill(); ctx.restore();
      };
      ctx.save(); ctx.shadowColor = 'rgba(255,220,120,.7)'; ctx.shadowBlur = hr * 0.08;
      star4(hr * 0.05, -hr * 0.66, hr * 0.11, '#ffe08a', 0.25);
      star4(-hr * 0.33, -hr * 1.04, hr * 0.095, '#ffd166', -0.15);
      star4(-hr * 0.72, -hr * 1.02, hr * 0.085, '#ffe9a8', 0.4);
      star4(-hr * 1.02, -hr * 0.78, hr * 0.075, '#ffd166', 0.1);
      star4(hr * 0.5, -hr * 0.98, hr * 0.07, '#ffe9a8', -0.3);
      ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(hr * 0.34, -hr * 0.78, hr * 0.085, 0.5, Math.PI * 1.72); ctx.arc(hr * 0.4, -hr * 0.81, hr * 0.068, Math.PI * 1.6, 0.45, true); ctx.closePath(); ctx.fill();
      ctx.restore();
      // cream ribbed cuff
      ctx.fillStyle = '#f7efdd'; ctx.beginPath(); ctx.roundRect(-hr * 0.96, -hr * 0.46, hr * 1.92, hr * 0.42, hr * 0.2); ctx.fill();
      ctx.strokeStyle = 'rgba(160,140,105,.4)'; ctx.lineWidth = Math.max(1.2, hr * 0.028);
      for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(i * hr * 0.165, -hr * 0.43); ctx.lineTo(i * hr * 0.165, -hr * 0.07); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.roundRect(-hr * 0.9, -hr * 0.44, hr * 1.8, hr * 0.085, hr * 0.04); ctx.fill();
      ctx.strokeStyle = '#6272ee'; ctx.lineWidth = Math.max(1.5, hr * 0.04);
      ctx.beginPath(); ctx.moveTo(-hr * 0.9, -hr * 0.45); ctx.quadraticCurveTo(0, -hr * 0.52, hr * 0.9, -hr * 0.45); ctx.stroke();
      // fluffy pompom at the drooping tip
      const px = -hr * 1.3, py = -hr * 0.58;
      const pg = ctx.createRadialGradient(px - hr * 0.08, py - hr * 0.08, 1, px, py, hr * 0.34);
      pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.6, '#f7efdd'); pg.addColorStop(1, '#c8b99c');
      ctx.fillStyle = pg;
      for (let i = 0; i < 10; i++) { const a = i * 0.66; ctx.beginPath(); ctx.arc(px + Math.cos(a) * hr * 0.11, py + Math.sin(a) * hr * 0.11, hr * 0.16, 0, Math.PI * 2); ctx.fill(); }
    } else if (hat === 'halo') {
      // Floating luminous golden halo
      const hy = -hr * 1.36;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const aura = ctx.createRadialGradient(0, hy, hr * 0.1, 0, hy, hr * 1.25);
      aura.addColorStop(0, 'rgba(255,230,150,.42)'); aura.addColorStop(0.5, 'rgba(255,205,100,.16)'); aura.addColorStop(1, 'rgba(255,205,100,0)');
      ctx.fillStyle = aura; ctx.beginPath(); ctx.ellipse(0, hy, hr * 1.3, hr * 0.95, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      const pulse = 0.85 + 0.15 * Math.sin(t * 0.003);
      ctx.save(); ctx.shadowColor = 'rgba(255,220,120,.95)'; ctx.shadowBlur = hr * 0.42 * pulse;
      ctx.strokeStyle = 'rgba(255,206,90,.42)'; ctx.lineWidth = hr * 0.2;
      ctx.beginPath(); ctx.ellipse(0, hy, hr * 0.66, hr * 0.21, 0, 0, Math.PI * 2); ctx.stroke();
      const rg = ctx.createLinearGradient(-hr * 0.7, hy - hr * 0.2, hr * 0.7, hy + hr * 0.2);
      rg.addColorStop(0, '#fff3b0'); rg.addColorStop(0.35, '#ffd45a'); rg.addColorStop(0.7, '#f0aa2e'); rg.addColorStop(1, '#ffe58f');
      ctx.strokeStyle = rg; ctx.lineWidth = hr * 0.115;
      ctx.beginPath(); ctx.ellipse(0, hy, hr * 0.66, hr * 0.21, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,235,.9)'; ctx.lineWidth = Math.max(1.5, hr * 0.035);
      ctx.beginPath(); ctx.ellipse(0, hy - hr * 0.065, hr * 0.63, hr * 0.165, 0, 0.1, Math.PI - 0.1); ctx.stroke();
      ctx.restore();
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * Math.PI * 2 + 0.3, tw = 0.55 + 0.45 * Math.sin(t * 0.004 + i * 1.7);
        const sx = Math.cos(a) * hr * 0.82, sy = hy + Math.sin(a) * hr * 0.3 + (i % 2 ? -hr * 0.06 : hr * 0.06);
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(a + 0.4); ctx.globalAlpha *= Math.max(0.25, tw);
        ctx.fillStyle = i % 3 === 0 ? '#ffffff' : '#ffe58f';
        const ss = hr * (i % 2 ? 0.055 : 0.075);
        ctx.beginPath(); ctx.moveTo(0, -ss); ctx.quadraticCurveTo(ss * 0.22, 0, 0, ss); ctx.quadraticCurveTo(-ss * 0.22, 0, 0, -ss); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-ss, 0); ctx.quadraticCurveTo(0, ss * 0.22, ss, 0); ctx.quadraticCurveTo(0, -ss * 0.22, -ss, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.save(); ctx.translate(0, hy - hr * 0.36); ctx.shadowColor = 'rgba(255,230,150,.9)'; ctx.shadowBlur = hr * 0.2;
      ctx.fillStyle = '#fff6c8'; ctx.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 === 0 ? hr * 0.11 : hr * 0.035; const px = Math.cos(a) * rr, py = Math.sin(a) * rr; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    } else if (hat === 'trapper') {
      // Fur ushanka with shearling brow roll, quilted teal top, ear flaps and tied pom-poms
      for (const side of [-1, 1]) {
        const fx = side * hr * 0.92;
        const fg = ctx.createLinearGradient(fx - side * hr * 0.3, -hr * 0.3, fx + side * hr * 0.25, hr * 0.7);
        fg.addColorStop(0, '#c58a4e'); fg.addColorStop(0.5, '#8a5a34'); fg.addColorStop(1, '#553018');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.moveTo(fx - side * hr * 0.1, -hr * 0.36);
        ctx.quadraticCurveTo(fx + side * hr * 0.42, -hr * 0.3, fx + side * hr * 0.34, hr * 0.18);
        ctx.quadraticCurveTo(fx + side * hr * 0.24, hr * 0.64, fx - side * hr * 0.04, hr * 0.6);
        ctx.quadraticCurveTo(fx - side * hr * 0.24, hr * 0.42, fx - side * hr * 0.1, -hr * 0.36); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,236,200,.28)';
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ctx.beginPath(); ctx.arc(fx + Math.cos(a) * hr * 0.22, hr * 0.15 + Math.sin(a) * hr * 0.4, hr * 0.07, 0, Math.PI * 2); ctx.fill(); }
        const lg = ctx.createLinearGradient(fx, -hr * 0.2, fx, hr * 0.5);
        lg.addColorStop(0, '#fffaf0'); lg.addColorStop(1, '#d9c8a8');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(fx - side * hr * 0.08, hr * 0.12, hr * 0.19, hr * 0.39, side * 0.08, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#c8233f'; ctx.lineWidth = Math.max(2.5, hr * 0.055); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(fx, hr * 0.58); ctx.quadraticCurveTo(fx + side * hr * 0.04, hr * 0.74, fx + side * hr * 0.02, hr * 0.86); ctx.stroke();
        const pg = ctx.createRadialGradient(fx - side * hr * 0.04, hr * 0.86, 1, fx, hr * 0.96, hr * 0.16);
        pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.6, '#f7efdd'); pg.addColorStop(1, '#c8b99c');
        ctx.fillStyle = pg;
        for (let i = 0; i < 6; i++) { const a = i * 1.05; ctx.beginPath(); ctx.arc(fx + side * hr * 0.03 + Math.cos(a) * hr * 0.05, hr * 0.97 + Math.sin(a) * hr * 0.05, hr * 0.09, 0, Math.PI * 2); ctx.fill(); }
      }
      // fur crown dome
      const cg = ctx.createLinearGradient(-hr, -hr * 1.0, hr * 0.8, hr * 0.1);
      cg.addColorStop(0, '#c58a4e'); cg.addColorStop(0.42, '#8a5a34'); cg.addColorStop(1, '#4d2c16');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.ellipse(0, -hr * 0.18, hr * 1.02, hr * 0.82, 0, Math.PI, 0);
      ctx.quadraticCurveTo(hr * 0.94, -hr * 0.05, 0, -hr * 0.02);
      ctx.quadraticCurveTo(-hr * 0.94, -hr * 0.05, -hr * 1.02, -hr * 0.18); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,225,180,.2)';
      for (let i = 0; i < 16; i++) {
        const ax = -0.86 + (i / 15) * 1.72, ry = Math.sqrt(Math.max(0, 1 - ax * ax)) * 0.62;
        ctx.beginPath(); ctx.arc(ax * hr, -hr * 0.2 - ry * hr * 0.55, hr * 0.085, 0, Math.PI * 2); ctx.fill();
      }
      // quilted teal top panel with stitching
      ctx.fillStyle = '#2f6b5e'; ctx.beginPath(); ctx.ellipse(0, -hr * 0.8, hr * 0.58, hr * 0.24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#4c9a88'; ctx.lineWidth = Math.max(1.2, hr * 0.03);
      for (const off of [-0.28, 0, 0.28]) { ctx.beginPath(); ctx.ellipse(off * hr, -hr * 0.8, hr * 0.24, hr * 0.22, 0, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke(); }
      // cream shearling brow band with lumpy fur
      const bgd = ctx.createLinearGradient(0, -hr * 0.5, 0, -hr * 0.05);
      bgd.addColorStop(0, '#fff7e8'); bgd.addColorStop(1, '#e2d0b2');
      ctx.fillStyle = bgd; ctx.beginPath(); ctx.roundRect(-hr * 0.98, -hr * 0.44, hr * 1.96, hr * 0.4, hr * 0.2); ctx.fill();
      ctx.fillStyle = '#fffaf0';
      for (let i = 0; i < 9; i++) { const bx = -hr * 0.88 + i * hr * 0.22; ctx.beginPath(); ctx.arc(bx, -hr * 0.42 + (i % 2 ? hr * 0.045 : 0), hr * 0.115, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = 'rgba(170,150,120,.32)';
      for (let i = 0; i < 9; i++) { const bx = -hr * 0.82 + i * hr * 0.205; ctx.beginPath(); ctx.arc(bx, -hr * 0.1, hr * 0.045, 0, Math.PI * 2); ctx.fill(); }
      // teal badge patch with golden star
      const patchg = ctx.createLinearGradient(0, -hr * 0.68, 0, -hr * 0.32); patchg.addColorStop(0, '#4c9a88'); patchg.addColorStop(1, '#184038');
      ctx.fillStyle = patchg; ctx.beginPath(); ctx.ellipse(0, -hr * 0.5, hr * 0.25, hr * 0.21, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.shadowColor = 'rgba(255,220,120,.6)'; ctx.shadowBlur = hr * 0.1; ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 === 0 ? hr * 0.14 : hr * 0.06; const px = Math.cos(a) * rr, py = Math.sin(a) * rr - hr * 0.5; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  }

  function drawExtras(extras, layout, t, part, behind = false) {
    if (part <= 0 || !extras.length) return;
    ctx.save();
    ctx.globalAlpha = ease(part);
    const { cx, baseY, rBase, rMid, rHead, headY, midY } = layout;
    if (behind) {
      /* Snow umbrella opens behind the left shoulder, painted before the snowballs. */
      if (extras.includes('umbrella')) {
        const u = rBase, gy = baseY + u * 0.42, fx0 = cx - u * 1.5, tx0 = cx - u * 2.02, ty0 = gy - u * 1.62;
        ctx.save();
        ctx.fillStyle = 'rgba(3,12,23,.22)'; ctx.beginPath(); ctx.ellipse(fx0 + u * 0.1, gy + u * 0.03, u * 0.34, u * 0.08, 0, 0, Math.PI * 2); ctx.fill();
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#5b3620'; ctx.lineWidth = Math.max(4, u * 0.085);
        ctx.beginPath(); ctx.moveTo(fx0, gy); ctx.lineTo(tx0, ty0); ctx.stroke();
        ctx.strokeStyle = 'rgba(185,130,76,.85)'; ctx.lineWidth = Math.max(1.5, u * 0.025);
        ctx.beginPath(); ctx.moveTo(fx0 - u * 0.015, gy - u * 0.04); ctx.lineTo(tx0 - u * 0.02, ty0 + u * 0.1); ctx.stroke();
        ctx.fillStyle = '#f3f9ff'; ctx.beginPath(); ctx.ellipse(fx0, gy + u * 0.01, u * 0.26, u * 0.08, 0, 0, Math.PI * 2); ctx.fill();
        const rimY = ty0 + u * 0.3, rx = u * 0.82, ry = u * 0.22, ccx = tx0 + u * 0.03, apexY = ty0 + u * 0.02;
        ctx.fillStyle = '#7c1730'; ctx.beginPath(); ctx.ellipse(ccx, rimY + u * 0.025, rx * 0.92, ry * 0.9, 0, 0, Math.PI * 2); ctx.fill();
        const rimPoint = a => [ccx + Math.cos(a) * rx, rimY + Math.sin(a) * ry];
        for (let k = 0; k < 8; k++) {
          const a0 = k * Math.PI / 4, a1 = (k + 1) * Math.PI / 4;
          const [p0x, p0y] = rimPoint(a0), [p1x, p1y] = rimPoint(a1);
          const g = ctx.createLinearGradient(ccx, apexY, (p0x + p1x) / 2, (p0y + p1y) / 2);
          if (k % 2 === 0) { g.addColorStop(0, '#f0526b'); g.addColorStop(0.6, '#d3263f'); g.addColorStop(1, '#8f1328'); }
          else { g.addColorStop(0, '#fffaf0'); g.addColorStop(0.65, '#f7efdd'); g.addColorStop(1, '#cbb894'); }
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(ccx, apexY);
          ctx.quadraticCurveTo((ccx + p0x) / 2 - Math.cos(a0) * u * 0.1, (apexY + p0y) / 2 - u * 0.12, p0x, p0y);
          ctx.ellipse(ccx, rimY, rx, ry, 0, a0, a1);
          ctx.quadraticCurveTo((ccx + p1x) / 2 - Math.cos(a1) * u * 0.1, (apexY + p1y) / 2 - u * 0.12, ccx, apexY);
          ctx.closePath(); ctx.fill();
        }
        for (let k = 0; k < 8; k++) {
          const a = k * Math.PI / 4, [px, py] = rimPoint(a);
          ctx.strokeStyle = 'rgba(107,68,40,.7)'; ctx.lineWidth = Math.max(1.5, u * 0.02);
          ctx.beginPath(); ctx.moveTo(ccx, apexY); ctx.quadraticCurveTo((ccx + px) / 2 + Math.cos(a) * u * 0.02, (apexY + py) / 2 - u * 0.09, px, py); ctx.stroke();
          ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(px, py + u * 0.01, u * 0.04, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#e0a52e'; ctx.beginPath(); ctx.arc(px, py + u * 0.065, u * 0.028, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#f7efdd';
        for (let k = 0; k < 24; k++) {
          const a = k / 24 * Math.PI * 2;
          ctx.beginPath(); ctx.arc(ccx + Math.cos(a) * rx, rimY + Math.sin(a) * ry, u * 0.032, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,255,255,.94)';
        ctx.beginPath(); ctx.ellipse(ccx + u * 0.07, apexY + u * 0.045, u * 0.2, u * 0.06, -0.15, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(ccx - u * 0.26, apexY + u * 0.17, u * 0.12, u * 0.045, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(ccx, apexY - u * 0.02, u * 0.06, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(ccx - u * 0.015, apexY - u * 0.04, u * 0.025, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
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
    if (extras.includes('camera')) {
      const u = rBase, gx = cx + u * 0.98, gy = baseY + u * 0.42, apexY = gy - u * 0.66;
      ctx.save();
      ctx.fillStyle = 'rgba(3,12,23,.28)'; ctx.beginPath(); ctx.ellipse(gx, gy + u * 0.02, u * 0.3, u * 0.075, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineCap = 'round';
      for (const [dx, col] of [[-0.23, '#6b4428'], [0, '#8a5a34'], [0.21, '#5b3620']]) {
        const fx = gx + dx * u;
        ctx.strokeStyle = col; ctx.lineWidth = Math.max(3, u * 0.052);
        ctx.beginPath(); ctx.moveTo(fx, gy); ctx.lineTo(gx, apexY); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,220,170,.3)'; ctx.lineWidth = Math.max(1, u * 0.014);
        ctx.beginPath(); ctx.moveTo(fx - u * 0.02, gy - u * 0.02); ctx.lineTo(gx - u * 0.01, apexY + u * 0.06); ctx.stroke();
        ctx.fillStyle = '#e0b45a'; ctx.beginPath(); ctx.arc(fx, gy, Math.max(2, u * 0.035), 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#c9963c'; ctx.lineWidth = Math.max(1.5, u * 0.022);
      ctx.beginPath(); ctx.moveTo(gx - u * 0.13, gy - u * 0.3); ctx.lineTo(gx + u * 0.12, gy - u * 0.3); ctx.stroke();
      ctx.fillStyle = '#f3f9ff'; ctx.beginPath(); ctx.ellipse(gx, gy + u * 0.01, u * 0.26, u * 0.065, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2b2e3a'; ctx.beginPath(); ctx.roundRect(gx - u * 0.055, apexY - u * 0.08, u * 0.11, u * 0.14, u * 0.03); ctx.fill();
      ctx.fillStyle = '#d9b25a'; ctx.beginPath(); ctx.arc(gx, apexY - u * 0.06, u * 0.065, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(gx, apexY - u * 0.23); ctx.rotate(-0.03);
      ctx.fillStyle = 'rgba(3,12,23,.24)'; ctx.beginPath(); ctx.ellipse(0, u * 0.17, u * 0.25, u * 0.05, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6b4428'; ctx.lineWidth = Math.max(2, u * 0.035); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-u * 0.2, -u * 0.1); ctx.quadraticCurveTo(-u * 0.34, -u * 0.26, 0, -u * 0.28); ctx.quadraticCurveTo(u * 0.34, -u * 0.26, u * 0.2, -u * 0.1); ctx.stroke();
      const bodyG = ctx.createLinearGradient(0, -u * 0.14, 0, u * 0.15);
      bodyG.addColorStop(0, '#4c5366'); bodyG.addColorStop(0.45, '#2a2e3a'); bodyG.addColorStop(1, '#15171f');
      ctx.fillStyle = bodyG; ctx.beginPath(); ctx.roundRect(-u * 0.24, -u * 0.13, u * 0.48, u * 0.27, u * 0.045); ctx.fill();
      const plate = ctx.createLinearGradient(0, -u * 0.17, 0, -u * 0.09); plate.addColorStop(0, '#ffe08a'); plate.addColorStop(1, '#b9852f');
      ctx.fillStyle = plate; ctx.beginPath(); ctx.roundRect(-u * 0.245, -u * 0.165, u * 0.49, u * 0.075, u * 0.03); ctx.fill();
      ctx.fillStyle = '#8e97ab'; ctx.beginPath(); ctx.roundRect(-u * 0.245, u * 0.125, u * 0.49, u * 0.035, u * 0.015); ctx.fill();
      ctx.fillStyle = '#1c1f29'; ctx.beginPath(); ctx.roundRect(-u * 0.16, -u * 0.21, u * 0.15, u * 0.075, u * 0.02); ctx.fill();
      ctx.fillStyle = '#aeb7c8'; ctx.beginPath(); ctx.roundRect(-u * 0.13, -u * 0.2, u * 0.075, u * 0.045, u * 0.012); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(u * 0.14, -u * 0.175, u * 0.036, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(u * 0.13, -u * 0.185, u * 0.013, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#15171f'; ctx.beginPath(); ctx.ellipse(u * 0.04, u * 0.005, u * 0.165, u * 0.15, 0, 0, Math.PI * 2); ctx.fill();
      const ringG = ctx.createLinearGradient(-u * 0.1, -u * 0.12, u * 0.2, u * 0.15); ringG.addColorStop(0, '#c3ccda'); ringG.addColorStop(0.55, '#5c6475'); ringG.addColorStop(1, '#2a2e3a');
      ctx.strokeStyle = ringG; ctx.lineWidth = Math.max(2, u * 0.05); ctx.beginPath(); ctx.arc(u * 0.04, u * 0.005, u * 0.13, 0, Math.PI * 2); ctx.stroke();
      const glass = ctx.createRadialGradient(u * 0.01, -u * 0.03, u * 0.012, u * 0.04, u * 0.005, u * 0.115);
      glass.addColorStop(0, '#d6ecff'); glass.addColorStop(0.32, '#5b9dff'); glass.addColorStop(0.72, '#2349c8'); glass.addColorStop(1, '#0b1440');
      ctx.fillStyle = glass; ctx.beginPath(); ctx.arc(u * 0.04, u * 0.005, u * 0.11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(0, -u * 0.035, u * 0.035, u * 0.02, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = Math.max(1, u * 0.012);
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-u * 0.21, -u * 0.055 + i * u * 0.035); ctx.lineTo(-u * 0.08, -u * 0.055 + i * u * 0.035); ctx.stroke(); }
      const tw = 0.7 + 0.3 * Math.sin(t * 0.005);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,246,207,.9)';
      ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = (i % 2 === 0 ? 0.07 : 0.02) * u * (1 + 0.2 * tw); const px = u * 0.3 + Math.cos(a) * rr, py = -u * 0.16 + Math.sin(a) * rr; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); } ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.restore();
      ctx.restore();
    }
    if (extras.includes('book')) {
      const u = rBase, bx = cx - u * 0.98, gy = baseY + u * 0.42;
      ctx.save(); ctx.translate(bx, gy);
      ctx.fillStyle = 'rgba(3,12,23,.3)'; ctx.beginPath(); ctx.ellipse(0, u * 0.04, u * 0.42, u * 0.09, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(244,251,255,.9)'; ctx.beginPath(); ctx.ellipse(0, u * 0.02, u * 0.4, u * 0.075, 0, 0, Math.PI * 2); ctx.fill();
      const cover = ctx.createLinearGradient(-u * 0.4, -u * 0.1, u * 0.4, u * 0.15);
      cover.addColorStop(0, '#3f76b5'); cover.addColorStop(0.5, '#234c7a'); cover.addColorStop(1, '#122a48');
      for (const sd of [-1, 1]) {
        ctx.save(); ctx.translate(sd * u * 0.19, 0); ctx.rotate(sd * 0.09);
        ctx.fillStyle = cover; ctx.beginPath(); ctx.roundRect(-u * 0.19, -u * 0.1, u * 0.38, u * 0.2, u * 0.03); ctx.fill();
        ctx.fillStyle = '#3f76b5'; ctx.beginPath(); ctx.roundRect(-u * 0.185, -u * 0.1, u * 0.37, u * 0.035, u * 0.02); ctx.fill();
        const pg = ctx.createLinearGradient(0, -u * 0.1, 0, u * 0.07); pg.addColorStop(0, '#fff8e8'); pg.addColorStop(1, '#e2d2ae');
        ctx.fillStyle = pg; ctx.beginPath(); ctx.roundRect(-u * 0.17, -u * 0.125, u * 0.34, u * 0.2, u * 0.025); ctx.fill();
        ctx.strokeStyle = 'rgba(120,110,95,.5)'; ctx.lineWidth = Math.max(1, u * 0.008);
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-u * 0.13 + (i % 2) * u * 0.02, -u * 0.07 + i * u * 0.035); ctx.lineTo(u * 0.1 - (i % 2) * u * 0.03, -u * 0.07 + i * u * 0.035); ctx.stroke(); }
        ctx.fillStyle = '#efb93c';
        for (const cy of [-0.085, 0.06]) { ctx.beginPath(); ctx.arc(sd * u * 0.155, cy * u, u * 0.024, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
      ctx.fillStyle = '#122a48'; ctx.beginPath(); ctx.roundRect(-u * 0.045, -u * 0.105, u * 0.09, u * 0.21, u * 0.03); ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,150,.5)'; ctx.lineWidth = Math.max(1, u * 0.01); ctx.beginPath(); ctx.moveTo(0, -u * 0.07); ctx.lineTo(0, u * 0.085); ctx.stroke();
      const flutter = Math.sin(t * 0.0025) * 0.035;
      for (const sd of [-1, 1]) {
        for (let k = 0; k < 2; k++) {
          ctx.save(); ctx.translate(sd * u * 0.02, -u * 0.1); ctx.rotate(sd * (0.55 + k * 0.38 + flutter * (k ? 1 : -1)));
          const pg = ctx.createLinearGradient(0, 0, sd * u * 0.3, 0); pg.addColorStop(0, '#fff8e8'); pg.addColorStop(1, '#e8d9b8');
          ctx.fillStyle = pg; ctx.beginPath(); ctx.moveTo(0, -u * 0.03); ctx.quadraticCurveTo(sd * u * 0.15, -u * 0.075, sd * u * 0.32, -u * 0.02); ctx.lineTo(sd * u * 0.31, -u * 0.005); ctx.quadraticCurveTo(sd * u * 0.14, -u * 0.02, 0, u * 0.012); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(150,130,95,.55)'; ctx.lineWidth = Math.max(0.8, u * 0.007);
          ctx.beginPath(); ctx.moveTo(sd * u * 0.06, -u * 0.012); ctx.quadraticCurveTo(sd * u * 0.16, -u * 0.035, sd * u * 0.27, -u * 0.012); ctx.stroke();
          ctx.restore();
        }
      }
      ctx.strokeStyle = '#d3263f'; ctx.lineWidth = Math.max(2.4, u * 0.032); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(u * 0.03, -u * 0.02); ctx.quadraticCurveTo(u * 0.1, u * 0.09, u * 0.08, u * 0.2); ctx.stroke();
      ctx.fillStyle = '#f0526b'; ctx.beginPath(); ctx.arc(u * 0.085, u * 0.225, u * 0.035, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-u * 0.15, -u * 0.13, u * 0.12, u * 0.02, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (extras.includes('snow-globe')) {
      const u = rBase, gx = cx - u * 1.88, gy = baseY + u * 0.36, bw = u * 0.33, bh = u * 0.14, Rg = u * 0.4, gcy = gy - bh - Rg * 0.94;
      ctx.save();
      ctx.fillStyle = 'rgba(3,12,23,.28)'; ctx.beginPath(); ctx.ellipse(gx, gy + bh * 0.55, bw * 1.2, bw * 0.32, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(244,251,255,.92)'; ctx.beginPath(); ctx.ellipse(gx, gy + bh * 0.48, bw * 1.16, bw * 0.28, 0, 0, Math.PI * 2); ctx.fill();
      const wg = ctx.createLinearGradient(gx - bw, 0, gx + bw, 0); wg.addColorStop(0, '#9c683d'); wg.addColorStop(0.5, '#6d4227'); wg.addColorStop(1, '#452611');
      ctx.fillStyle = wg; ctx.beginPath(); ctx.moveTo(gx - bw * 1.05, gy); ctx.lineTo(gx - bw * 0.94, gy - bh); ctx.lineTo(gx + bw * 0.94, gy - bh); ctx.lineTo(gx + bw * 1.05, gy); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#f2bf3c'; ctx.lineWidth = Math.max(1.8, u * 0.028);
      ctx.beginPath(); ctx.moveTo(gx - bw * 0.95, gy - bh * 0.82); ctx.lineTo(gx + bw * 0.95, gy - bh * 0.82); ctx.stroke();
      ctx.strokeStyle = '#9c6a17'; ctx.lineWidth = Math.max(1.2, u * 0.016);
      ctx.beginPath(); ctx.moveTo(gx - bw * 1.02, gy - bh * 0.15); ctx.lineTo(gx + bw * 1.02, gy - bh * 0.15); ctx.stroke();
      ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.roundRect(gx - bw * 0.3, gy - bh * 0.62, bw * 0.6, bh * 0.34, bh * 0.1); ctx.fill();
      ctx.fillStyle = '#7a5416'; ctx.beginPath(); ctx.arc(gx - bw * 0.12, gy - bh * 0.45, bh * 0.07, 0, Math.PI * 2); ctx.fill();
      const dg = ctx.createRadialGradient(gx - Rg * 0.36, gcy - Rg * 0.42, Rg * 0.12, gx, gcy, Rg * 1.04);
      dg.addColorStop(0, 'rgba(229,246,255,.9)'); dg.addColorStop(0.42, 'rgba(157,214,247,.72)'); dg.addColorStop(0.82, 'rgba(84,153,214,.78)'); dg.addColorStop(1, 'rgba(36,86,142,.9)');
      ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(gx, gcy, Rg, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(gx, gcy, Rg * 0.97, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.ellipse(gx, gcy + Rg * 0.62, Rg * 0.9, Rg * 0.32, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6b4428'; ctx.fillRect(gx + Rg * 0.26, gcy + Rg * 0.12, Rg * 0.09, Rg * 0.42);
      const tg = ctx.createLinearGradient(gx + Rg * 0.1, gcy - Rg * 0.5, gx + Rg * 0.5, gcy + Rg * 0.4); tg.addColorStop(0, '#5be0a8'); tg.addColorStop(1, '#167a55');
      ctx.fillStyle = tg; ctx.beginPath(); ctx.moveTo(gx + Rg * 0.3, gcy - Rg * 0.5); ctx.lineTo(gx + Rg * 0.56, gcy + Rg * 0.18); ctx.lineTo(gx + Rg * 0.04, gcy + Rg * 0.18); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(gx + Rg * 0.3, gcy - Rg * 0.52, Rg * 0.07, 0, Math.PI * 2); ctx.fill();
      const sx = gx - Rg * 0.22, sy = gcy + Rg * 0.12;
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(sx, sy + Rg * 0.26, Rg * 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(sx, sy - Rg * 0.01, Rg * 0.145, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(sx, sy - Rg * 0.23, Rg * 0.11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d3263f'; ctx.beginPath(); ctx.ellipse(sx, sy - Rg * 0.32, Rg * 0.09, Rg * 0.075, -0.15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff9f1f'; ctx.beginPath(); ctx.moveTo(sx, sy - Rg * 0.23); ctx.lineTo(sx + Rg * 0.16, sy - Rg * 0.2); ctx.lineTo(sx, sy - Rg * 0.17); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1b1e28'; ctx.beginPath(); ctx.arc(sx - Rg * 0.03, sy - Rg * 0.25, Rg * 0.015, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 10; i++) {
        const a = i * 1.7 + t * 0.0012 * (i % 2 ? 1 : -1), rr = Rg * (0.34 + 0.4 * hash(i + 3));
        ctx.fillStyle = `rgba(255,255,255,${0.55 + 0.35 * hash(i * 2.1)})`;
        ctx.beginPath(); ctx.arc(gx + Math.cos(a) * rr, gcy + Math.sin(a * 1.3) * rr * 0.8, Math.max(0.8, Rg * 0.028), 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(1.5, Rg * 0.035); ctx.beginPath(); ctx.arc(gx, gcy, Rg * 0.97, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = Math.max(2, Rg * 0.06); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(gx, gcy, Rg * 0.76, Math.PI * 1.08, Math.PI * 1.45); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(gx + Rg * 0.48, gcy - Rg * 0.32, Rg * 0.1, Rg * 0.055, 0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(gx - Rg * 0.58, gcy + Rg * 0.3, Rg * 0.045, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = Math.max(2, u * 0.03); ctx.beginPath(); ctx.ellipse(gx, gy - bh, bw * 0.88, bh * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    if (extras.includes('skates')) {
      const u = rBase, ox = cx - u * 1.5, gy = baseY + u * 0.42;
      ctx.save();
      ctx.fillStyle = 'rgba(3,12,23,.28)'; ctx.beginPath(); ctx.ellipse(ox, gy + u * 0.02, u * 0.42, u * 0.09, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(244,251,255,.9)'; ctx.beginPath(); ctx.ellipse(ox, gy + u * 0.015, u * 0.38, u * 0.08, 0, 0, Math.PI * 2); ctx.fill();
      const skates = [
        { x: ox - u * 0.15, accent: '#d3263f', hi: '#f0526b', dark: '#8f1328' },
        { x: ox + u * 0.15, accent: '#1f8f8a', hi: '#49d4c8', dark: '#11605c' },
      ];
      const k = u * 0.5;
      for (const sk of skates) {
        ctx.save(); ctx.translate(sk.x, gy + (sk.x > ox ? u * 0.025 : 0));
        ctx.strokeStyle = '#8a93a6'; ctx.lineWidth = Math.max(2.2, k * 0.075); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-k * 0.44, k * 0.025); ctx.lineTo(k * 0.34, k * 0.025); ctx.quadraticCurveTo(k * 0.56, k * 0.03, k * 0.66, -k * 0.09); ctx.stroke();
        ctx.strokeStyle = '#e3e9f5'; ctx.lineWidth = Math.max(1, k * 0.025);
        ctx.beginPath(); ctx.moveTo(-k * 0.4, -k * 0.01); ctx.lineTo(k * 0.3, -k * 0.01); ctx.stroke();
        ctx.strokeStyle = '#5c6475'; ctx.lineWidth = Math.max(2, k * 0.06);
        for (const zx of [-0.24, 0.25]) { ctx.beginPath(); ctx.moveTo(zx * k, k * 0.03); ctx.lineTo(zx * k, k * 0.2); ctx.stroke(); }
        ctx.fillStyle = '#3b2a22'; ctx.beginPath(); ctx.roundRect(-k * 0.44, -k * 0.2, k * 1.0, k * 0.085, k * 0.04); ctx.fill();
        ctx.fillStyle = '#241813'; ctx.beginPath(); ctx.roundRect(-k * 0.42, -k * 0.15, k * 0.26, k * 0.16, k * 0.04); ctx.fill();
        const wg = ctx.createLinearGradient(-k * 0.35, -k * 0.8, k * 0.35, k * 0.05);
        wg.addColorStop(0, '#ffffff'); wg.addColorStop(0.55, '#f4efe6'); wg.addColorStop(1, '#cfc7db');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.moveTo(-k * 0.25, -k * 0.2);
        ctx.quadraticCurveTo(-k * 0.3, -k * 0.45, -k * 0.27, -k * 0.78);
        ctx.lineTo(k * 0.26, -k * 0.78);
        ctx.quadraticCurveTo(k * 0.28, -k * 0.5, k * 0.3, -k * 0.3);
        ctx.quadraticCurveTo(k * 0.62, -k * 0.3, k * 0.63, -k * 0.16);
        ctx.quadraticCurveTo(k * 0.6, -k * 0.02, k * 0.32, -k * 0.02);
        ctx.lineTo(-k * 0.25, -k * 0.02); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(k * 0.44, -k * 0.19, k * 0.14, k * 0.06, -0.1, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = sk.accent; ctx.beginPath(); ctx.roundRect(-k * 0.275, -k * 0.62, k * 0.55, k * 0.1, k * 0.03); ctx.fill();
        ctx.fillStyle = sk.hi; ctx.beginPath(); ctx.roundRect(-k * 0.27, -k * 0.615, k * 0.53, k * 0.028, k * 0.012); ctx.fill();
        ctx.fillStyle = sk.accent; ctx.beginPath(); ctx.ellipse(-k * 0.27, -k * 0.24, k * 0.095, k * 0.22, -0.08, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = sk.accent; ctx.lineWidth = Math.max(2.5, k * 0.1); ctx.beginPath(); ctx.ellipse(0, -k * 0.78, k * 0.265, k * 0.07, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.2, k * 0.04); ctx.beginPath(); ctx.ellipse(0, -k * 0.83, k * 0.24, k * 0.055, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#fff6e6'; ctx.beginPath(); ctx.roundRect(-k * 0.1, -k * 0.8, k * 0.2, k * 0.38, k * 0.05); ctx.fill();
        ctx.strokeStyle = sk.hi; ctx.lineWidth = Math.max(1.5, k * 0.042); ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-k * 0.13, -k * 0.71 + i * k * 0.095); ctx.lineTo(k * 0.13, -k * 0.69 + i * k * 0.095); ctx.stroke(); }
        ctx.fillStyle = '#ffd166';
        for (let i = 0; i < 3; i++) for (const ex of [-0.13, 0.13]) { ctx.beginPath(); ctx.arc(ex * k, -k * 0.71 + i * k * 0.095 + (ex > 0 ? k * 0.02 : 0), Math.max(1, k * 0.03), 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = sk.hi; for (const es of [-1, 1]) { ctx.beginPath(); ctx.ellipse(es * k * 0.095, -k * 0.82, k * 0.085, k * 0.045, es * 0.4, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = sk.dark; ctx.beginPath(); ctx.arc(0, -k * 0.82, k * 0.035, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.roundRect(k * 0.24, -k * 0.55, k * 0.06, k * 0.12, k * 0.02); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(k * 0.5, -k * 0.005, Math.max(1, k * 0.03), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    if (extras.includes('aurora-fox')) {
      const u = rBase, fx = cx + u * 0.12, gy = baseY + u * 0.46, s = u * 0.26;
      const aur = ['#3af2d0', '#4fd2ff', '#8f7dff', '#d07bff', '#ff7ad9'];
      ctx.save(); ctx.translate(fx, gy);
      // glowing aurora tail curling up on the right
      ctx.save(); ctx.shadowColor = 'rgba(120,200,255,.85)'; ctx.shadowBlur = s * 0.65;
      const tail = [[0.55, 0.55, 0.45], [1.02, 0.95, 0.54], [1.38, 1.5, 0.52], [1.44, 2.05, 0.45], [1.24, 2.46, 0.36], [0.97, 2.66, 0.25]];
      for (let i = 0; i < tail.length; i++) {
        const [dx, dy, r] = tail[i], col = i < 5 ? aur[i] : '#fff4ff';
        const g = ctx.createRadialGradient((dx - r * 0.35) * s, -(dy + r * 0.35) * s, r * s * 0.08, dx * s, -dy * s, r * s * 1.05);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.34, col); g.addColorStop(1, i < 5 ? 'rgba(48,24,128,.92)' : '#ffb8f0');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(dx * s, -dy * s, r * s, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      // soft halo behind the fox
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const halo = ctx.createRadialGradient(0, -s * 1.6, s * 0.2, 0, -s * 1.6, s * 2.6);
      halo.addColorStop(0, 'rgba(100,230,255,.16)'); halo.addColorStop(0.55, 'rgba(150,120,255,.1)'); halo.addColorStop(1, 'rgba(150,120,255,0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, -s * 1.6, s * 2.6, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.fillStyle = 'rgba(3,12,23,.28)'; ctx.beginPath(); ctx.ellipse(0, 0, s * 1.05, s * 0.26, 0, 0, Math.PI * 2); ctx.fill();
      const bodyG = ctx.createLinearGradient(-s, -s * 2.4, s, 0);
      bodyG.addColorStop(0, '#ffffff'); bodyG.addColorStop(0.55, '#f1f6ff'); bodyG.addColorStop(1, '#bfd2ec');
      ctx.fillStyle = bodyG; ctx.beginPath(); ctx.ellipse(-s * 0.08, -s * 1.02, s * 0.95, s * 1.08, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, -s * 1.6, s * 0.62, s * 0.82, 0, 0, Math.PI * 2); ctx.fill();
      for (const sd of [-1, 1]) {
        ctx.fillStyle = 'rgba(225,236,252,.92)'; ctx.beginPath(); ctx.ellipse(sd * s * 0.48, -s * 0.72, s * 0.36, s * 0.56, sd * 0.1, 0, Math.PI * 2); ctx.fill();
        const legG = ctx.createLinearGradient(sd * s * 0.2, -s * 1.4, sd * s * 0.4, 0); legG.addColorStop(0, '#ffffff'); legG.addColorStop(1, '#cfdcf0');
        ctx.strokeStyle = legG; ctx.lineWidth = s * 0.3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(sd * s * 0.32, -s * 1.25); ctx.lineTo(sd * s * 0.3, -s * 0.14); ctx.stroke();
        ctx.fillStyle = '#fffdf8'; ctx.beginPath(); ctx.ellipse(sd * s * 0.31, -s * 0.1, s * 0.21, s * 0.13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(160,180,210,.6)'; ctx.lineWidth = Math.max(1, s * 0.035);
        for (const tx of [-0.06, 0.06]) { ctx.beginPath(); ctx.moveTo(sd * s * 0.31 + tx * s, -s * 0.06); ctx.lineTo(sd * s * 0.31 + tx * s, -s * 0.005); ctx.stroke(); }
      }
      ctx.save(); ctx.translate(0, -s * 2.42 + Math.sin(t * 0.002) * s * 0.035);
      // ears with pink inner and glowing violet tips
      for (const sd of [-1, 1]) {
        ctx.fillStyle = '#f6faff'; ctx.beginPath(); ctx.moveTo(sd * s * 0.16, -s * 0.42); ctx.lineTo(sd * s * 0.5, -s * 1.24); ctx.lineTo(sd * s * 0.66, -s * 0.36); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ff9ad8'; ctx.beginPath(); ctx.moveTo(sd * s * 0.26, -s * 0.44); ctx.lineTo(sd * s * 0.48, -s * 1.02); ctx.lineTo(sd * s * 0.56, -s * 0.4); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.shadowColor = 'rgba(160,140,255,.9)'; ctx.shadowBlur = s * 0.25; ctx.fillStyle = '#9f8cff'; ctx.beginPath(); ctx.arc(sd * s * 0.5, -s * 1.22, s * 0.075, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      // cheek fluff
      ctx.fillStyle = bodyG;
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * s * 0.44, s * 0.12, s * 0.38, s * 0.36, 0, 0, Math.PI * 2); ctx.fill(); }
      const hg = ctx.createRadialGradient(-s * 0.22, -s * 0.26, s * 0.08, 0, 0, s * 0.78);
      hg.addColorStop(0, '#ffffff'); hg.addColorStop(0.62, '#f3f8ff'); hg.addColorStop(1, '#c9d9ef');
      ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.72, s * 0.68, 0, 0, Math.PI * 2); ctx.fill();
      // snout, nose, glints, blush
      const sg = ctx.createLinearGradient(0, s * 0.02, 0, s * 0.9); sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, '#d9e4f6');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(-s * 0.26, s * 0.16); ctx.quadraticCurveTo(0, s * 0.06, s * 0.26, s * 0.16); ctx.quadraticCurveTo(s * 0.12, s * 0.76, 0, s * 0.88); ctx.quadraticCurveTo(-s * 0.12, s * 0.76, -s * 0.26, s * 0.16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#141722'; ctx.beginPath(); ctx.ellipse(0, s * 0.84, s * 0.115, s * 0.085, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(-s * 0.035, s * 0.81, s * 0.032, 0, Math.PI * 2); ctx.fill();
      for (const sd of [-1, 1]) {
        ctx.fillStyle = '#12151f'; ctx.beginPath(); ctx.ellipse(sd * s * 0.3, -s * 0.08, s * 0.095, s * 0.11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d8fff8'; ctx.beginPath(); ctx.arc(sd * s * 0.27, -s * 0.12, s * 0.034, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,160,210,.4)'; ctx.beginPath(); ctx.ellipse(sd * s * 0.46, s * 0.22, s * 0.12, s * 0.07, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.save(); ctx.shadowColor = 'rgba(125,247,255,.9)'; ctx.shadowBlur = s * 0.4; ctx.fillStyle = '#7df7ff';
      ctx.beginPath(); ctx.moveTo(0, -s * 0.52); ctx.lineTo(s * 0.1, -s * 0.34); ctx.lineTo(0, -s * 0.16); ctx.lineTo(-s * 0.1, -s * 0.34); ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.restore();
      // aurora sparkles around the tail
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const sparks = [[1.7, 1.2, 0.11, '#9ffff0'], [1.6, 2.28, 0.09, '#ffb0e8'], [0.82, 2.86, 0.07, '#c8b6ff'], [1.9, 1.78, 0.065, '#8fe6ff']];
      for (let i = 0; i < sparks.length; i++) {
        const [dx, dy, rr, col] = sparks[i], tw = 0.5 + 0.5 * Math.sin(t * 0.0045 + i * 1.9);
        ctx.globalAlpha = ease(part) * (0.35 + 0.55 * tw); ctx.fillStyle = col;
        ctx.save(); ctx.translate(dx * s, -dy * s); ctx.rotate(Math.PI / 4 + i * 0.3);
        ctx.fillRect(-rr * s, -rr * s * 0.3, rr * s * 2, rr * s * 0.6); ctx.fillRect(-rr * s * 0.3, -rr * s, rr * s * 0.6, rr * s * 2); ctx.restore();
      }
      ctx.restore();
      ctx.restore();
    }
    if (extras.includes('letter')) {
      const u = rBase, lx = cx + u * 1.82, gy = baseY + u * 0.44, k = u * 0.46;
      ctx.save();
      ctx.fillStyle = 'rgba(3,12,23,.26)'; ctx.beginPath(); ctx.ellipse(lx, gy + u * 0.02, k * 0.95, k * 0.24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(246,251,255,.92)'; ctx.beginPath(); ctx.ellipse(lx - k * 0.1, gy, k * 0.9, k * 0.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.translate(lx, gy - k * 0.62); ctx.rotate(-0.11 + Math.sin(t * 0.0012) * 0.008);
      const eg = ctx.createLinearGradient(-k * 0.58, -k * 0.4, k * 0.58, k * 0.45); eg.addColorStop(0, '#fffaf0'); eg.addColorStop(0.55, '#fbf3e2'); eg.addColorStop(1, '#e6d6ba');
      ctx.shadowColor = 'rgba(3,12,23,.35)'; ctx.shadowBlur = k * 0.2; ctx.shadowOffsetY = k * 0.06;
      ctx.fillStyle = eg; ctx.beginPath(); ctx.roundRect(-k * 0.575, -k * 0.39, k * 1.15, k * 0.78, k * 0.045); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      for (let i = 0; i < 5; i++) {
        const xx = -k * 0.46 + i * k * 0.23;
        ctx.fillStyle = i % 2 ? '#2f5fb8' : '#d6394f';
        ctx.beginPath(); ctx.roundRect(xx - k * 0.095, -k * 0.36, k * 0.19, k * 0.06, k * 0.015); ctx.fill();
        ctx.beginPath(); ctx.roundRect(xx - k * 0.095, k * 0.3, k * 0.19, k * 0.06, k * 0.015); ctx.fill();
      }
      for (const xx of [-k * 0.53, k * 0.49]) {
        for (let i = 0; i < 3; i++) { ctx.fillStyle = i === 1 ? '#2f5fb8' : '#d6394f'; ctx.beginPath(); ctx.roundRect(xx, -k * 0.2 + i * k * 0.155, k * 0.055, k * 0.12, k * 0.015); ctx.fill(); }
      }
      ctx.fillStyle = 'rgba(160,130,90,.35)';
      ctx.beginPath(); ctx.moveTo(-k * 0.55, -k * 0.375); ctx.lineTo(0, k * 0.06); ctx.lineTo(k * 0.55, -k * 0.375); ctx.lineTo(k * 0.55, -k * 0.32); ctx.lineTo(0, k * 0.115); ctx.lineTo(-k * 0.55, -k * 0.32); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#efdfc0'; ctx.lineWidth = k * 0.045; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-k * 0.52, -k * 0.34); ctx.lineTo(0, k * 0.06); ctx.lineTo(k * 0.52, -k * 0.34); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = k * 0.018;
      ctx.beginPath(); ctx.moveTo(-k * 0.52, -k * 0.355); ctx.lineTo(0, k * 0.04); ctx.lineTo(k * 0.52, -k * 0.355); ctx.stroke();
      // stamp with festive tree
      ctx.save(); ctx.translate(k * 0.39, -k * 0.24); ctx.rotate(0.06);
      ctx.fillStyle = '#d6f0ff'; ctx.beginPath(); ctx.roundRect(-k * 0.1, -k * 0.115, k * 0.2, k * 0.23, k * 0.02); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = Math.max(1, k * 0.018); ctx.setLineDash([k * 0.035, k * 0.025]); ctx.strokeRect(-k * 0.1, -k * 0.115, k * 0.2, k * 0.23); ctx.setLineDash([]);
      ctx.fillStyle = '#1f8a5c'; ctx.beginPath(); ctx.moveTo(0, -k * 0.075); ctx.lineTo(k * 0.065, k * 0.06); ctx.lineTo(-k * 0.065, k * 0.06); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(0, -k * 0.08, k * 0.025, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // address lines
      ctx.strokeStyle = '#3a547a'; ctx.lineWidth = Math.max(1.5, k * 0.032); ctx.lineCap = 'round';
      for (const [ox, oy, len] of [[-0.14, 0.06, 0.34], [-0.17, 0.15, 0.28], [-0.13, 0.24, 0.3]]) { ctx.beginPath(); ctx.moveTo(k * ox, k * oy); ctx.lineTo(k * (ox + len), k * oy); ctx.stroke(); }
      // red wax seal with golden star
      ctx.save(); ctx.shadowColor = 'rgba(60,8,18,.4)'; ctx.shadowBlur = k * 0.08; ctx.shadowOffsetY = k * 0.02;
      const wsg = ctx.createRadialGradient(-k * 0.03, -k * 0.03, 1, 0, 0, k * 0.16); wsg.addColorStop(0, '#ff7187'); wsg.addColorStop(0.45, '#d3263f'); wsg.addColorStop(1, '#7d0f27');
      ctx.fillStyle = wsg; ctx.beginPath(); ctx.arc(0, 0, k * 0.15, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.strokeStyle = 'rgba(255,150,165,.6)'; ctx.lineWidth = Math.max(1.2, k * 0.028); ctx.beginPath(); ctx.arc(0, 0, k * 0.1, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffe08a'; ctx.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 === 0 ? k * 0.07 : k * 0.03; const qx = Math.cos(a) * rr, qy = Math.sin(a) * rr; if (i === 0) ctx.moveTo(qx, qy); else ctx.lineTo(qx, qy); }
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    if (extras.includes('gift-tower')) {
      const u = rBase, gx = cx + u * 1.98, gy = baseY + u * 0.42;
      const tiers = [
        { w: 0.68, h: 0.68, rot: 0.1, col: '#c73652', col2: '#7a1628', rib: '#ffd166' },
        { w: 0.54, h: 0.52, rot: -0.13, col: '#27a17a', col2: '#125e46', rib: '#fff0d0' },
        { w: 0.44, h: 0.42, rot: 0.14, col: '#8a5ce0', col2: '#52309a', rib: '#ffd6e6' },
        { w: 0.32, h: 0.3, rot: -0.09, col: '#3f80de', col2: '#1d4994', rib: '#ffd166' },
      ];
      ctx.save();
      ctx.fillStyle = 'rgba(3,12,23,.3)'; ctx.beginPath(); ctx.ellipse(gx, gy + u * 0.02, u * 0.46, u * 0.11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(246,251,255,.92)'; ctx.beginPath(); ctx.ellipse(gx, gy, u * 0.42, u * 0.09, 0, 0, Math.PI * 2); ctx.fill();
      let base = gy - u * 0.01;
      for (let i = 0; i < tiers.length; i++) {
        const t = tiers[i], w = t.w * u, h = t.h * u, cy0 = base - h / 2;
        ctx.save(); ctx.translate(gx, cy0); ctx.rotate(t.rot);
        const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, t.col); g.addColorStop(1, t.col2);
        ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, u * 0.03); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h * 0.18, u * 0.03); ctx.fill();
        ctx.fillStyle = 'rgba(10,10,25,.25)'; ctx.beginPath(); ctx.roundRect(-w / 2, h / 2 - h * 0.1, w, h * 0.1, u * 0.02); ctx.fill();
        const rg = ctx.createLinearGradient(0, -h / 2, 0, h / 2); rg.addColorStop(0, '#fff6d8'); rg.addColorStop(0.5, t.rib); rg.addColorStop(1, t.rib);
        ctx.fillStyle = rg; ctx.fillRect(-w * 0.1, -h / 2, w * 0.2, h); ctx.fillRect(-w / 2, -h * 0.08, w, h * 0.16);
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-w * 0.1, -h / 2, w * 0.045, h);
        ctx.fillStyle = '#ffe08a';
        for (const [dx, dy] of [[-0.34, -0.26], [0.34, -0.26], [-0.34, 0.28], [0.34, 0.28]]) { ctx.beginPath(); ctx.arc(dx * w, dy * h, u * 0.024, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
        base -= h;
      }
      ctx.save(); ctx.translate(gx, base); ctx.rotate(-0.09);
      for (const sd of [-1, 1]) {
        const lg = ctx.createLinearGradient(0, -u * 0.12, 0, 0); lg.addColorStop(0, '#ff8296'); lg.addColorStop(1, '#b51e38');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(sd * u * 0.14, -u * 0.065, u * 0.13, u * 0.065, sd * 0.32, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(sd * u * 0.15, -u * 0.085, u * 0.06, u * 0.022, sd * 0.32, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#c8233f'; ctx.beginPath(); ctx.moveTo(sd * u * 0.03, -u * 0.02); ctx.lineTo(sd * u * 0.14, u * 0.1); ctx.lineTo(sd * u * 0.05, u * 0.11); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(0, -u * 0.06, u * 0.065, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(-u * 0.02, -u * 0.078, u * 0.024, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(247,251,255,.96)'; ctx.beginPath(); ctx.ellipse(-u * 0.24, u * 0.02, u * 0.1, u * 0.035, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(u * 0.23, u * 0.03, u * 0.08, u * 0.03, 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#f6e7c8'; ctx.lineWidth = Math.max(1.2, u * 0.018); ctx.beginPath(); ctx.moveTo(gx + u * 0.18, base + u * 0.08); ctx.lineTo(gx + u * 0.25, base + u * 0.24); ctx.stroke();
      ctx.save(); ctx.translate(gx + u * 0.26, base + u * 0.29); ctx.rotate(-0.2);
      ctx.fillStyle = '#fbf0d8'; ctx.beginPath(); ctx.roundRect(-u * 0.075, -u * 0.055, u * 0.15, u * 0.11, u * 0.02); ctx.fill();
      ctx.fillStyle = '#d63a52'; ctx.fillRect(-u * 0.03, -u * 0.03, u * 0.06, u * 0.06); ctx.restore();
      ctx.restore();
    }
    if (extras.includes('candle')) {
      const u = rBase, dx0 = cx + u * 1.7, gy = baseY + u * 0.42, dishR = u * 0.32;
      ctx.save();
      ctx.fillStyle = 'rgba(3,12,23,.28)'; ctx.beginPath(); ctx.ellipse(dx0, gy + u * 0.03, dishR * 1.35, dishR * 0.34, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(246,251,255,.92)'; ctx.beginPath(); ctx.ellipse(dx0, gy + u * 0.015, dishR * 1.25, dishR * 0.3, 0, 0, Math.PI * 2); ctx.fill();
      const dg = ctx.createLinearGradient(dx0 - dishR, 0, dx0 + dishR, 0); dg.addColorStop(0, '#ffe08a'); dg.addColorStop(0.45, '#d9a43c'); dg.addColorStop(1, '#8a5c14');
      ctx.fillStyle = dg; ctx.beginPath(); ctx.ellipse(dx0, gy - u * 0.045, dishR, dishR * 0.28, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b98532'; ctx.beginPath(); ctx.ellipse(dx0, gy - u * 0.02, dishR * 0.95, dishR * 0.25, 0, 0, Math.PI); ctx.fill();
      ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = Math.max(1.5, u * 0.022); ctx.beginPath(); ctx.ellipse(dx0, gy - u * 0.045, dishR, dishR * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#f9ead0'; ctx.beginPath(); ctx.ellipse(dx0, gy - u * 0.052, dishR * 0.86, dishR * 0.2, 0, 0, Math.PI * 2); ctx.fill();
      const baseYc = gy - u * 0.05;
      const candles = [[0, 0, 0.105, 0.56, '#fff4dc', '#d8c196'], [-0.15, 0.13, 0.078, 0.34, '#ef6276', '#a92a40'], [0.16, 0.1, 0.082, 0.42, '#a8e6d6', '#4f9c8a'], [-0.02, -0.17, 0.07, 0.26, '#ffe08a', '#b98d35']];
      for (const [ox, oz, r, h, col, shade] of [candles[0], candles[2], candles[1], candles[3]]) {
        const x = dx0 + ox * u, w = r * u * 2, top = baseYc - h * u;
        const cg = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); cg.addColorStop(0, shade); cg.addColorStop(0.32, '#ffffff'); cg.addColorStop(0.6, col); cg.addColorStop(1, shade);
        ctx.fillStyle = cg; ctx.beginPath(); ctx.roundRect(x - w / 2, top, w, h * u + u * 0.02, w * 0.22); ctx.fill();
        ctx.fillStyle = 'rgba(255,250,238,.9)'; ctx.beginPath(); ctx.ellipse(x, top, w * 0.48, w * 0.16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fffaf0';
        ctx.beginPath(); ctx.ellipse(x + w * 0.36, top + w * 0.3, w * 0.14, w * 0.42, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x - w * 0.28, top + w * 0.2, w * 0.11, w * 0.26, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#2b2420'; ctx.lineWidth = Math.max(1.4, w * 0.1); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, top - u * 0.05); ctx.stroke();
        const flick = Math.sin(t * 0.008 + ox * 40) * 0.012 + Math.sin(t * 0.013 + ox * 20) * 0.006, fx = x, fy = top - u * 0.052, fw = w * (0.46 + r * 0.3), fh = u * (0.15 + r * 0.36);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const glow = ctx.createRadialGradient(fx, fy - fh * 0.45, 1, fx, fy - fh * 0.45, u * 0.36);
        glow.addColorStop(0, 'rgba(255,220,140,.55)'); glow.addColorStop(0.45, 'rgba(255,170,70,.2)'); glow.addColorStop(1, 'rgba(255,150,50,0)');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(fx, fy - fh * 0.45, u * 0.36, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        const fg = ctx.createLinearGradient(fx, fy, fx, fy - fh);
        fg.addColorStop(0, '#ff8a1e'); fg.addColorStop(0.5, '#ffc23d'); fg.addColorStop(1, '#fff6c4');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(fx, fy);
        ctx.quadraticCurveTo(fx - fw * 0.95, fy - fh * 0.36, fx + flick * u, fy - fh);
        ctx.quadraticCurveTo(fx + fw * 0.95, fy - fh * 0.36, fx, fy); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,253,230,.92)'; ctx.beginPath(); ctx.ellipse(fx + flick * u * 0.4, fy - fh * 0.34, fw * 0.28, fh * 0.26, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const [ox, oy, rr] of [[-0.34, -0.78, 0.035], [0.38, -0.4, 0.03], [0.02, -1.0, 0.028]]) {
        const tw = 0.6 + 0.4 * Math.sin(t * 0.005 + ox * 30);
        ctx.fillStyle = `rgba(255,230,160,${0.55 * tw})`; ctx.beginPath(); ctx.arc(dx0 + ox * u, gy + oy * u, rr * u * (0.8 + tw * 0.4), 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      ctx.restore();
    }
    if (extras.includes('ribbon')) {
      const u = rMid, px = cx + u * 0.58, py = midY - u * 0.3, s = u * 0.46;
      ctx.save(); ctx.translate(px, py);
      for (const sd of [-1, 1]) {
        const wave = Math.sin(t * 0.002 + sd) * s * 0.05;
        const tg = ctx.createLinearGradient(0, s * 0.1, sd * s * 0.9, s * 1.9); tg.addColorStop(0, '#ff5d70'); tg.addColorStop(0.55, '#d92643'); tg.addColorStop(1, '#9c1730');
        ctx.fillStyle = tg; ctx.beginPath();
        ctx.moveTo(sd * s * 0.1, s * 0.1);
        ctx.quadraticCurveTo(sd * s * 0.55 + wave, s * 0.8, sd * s * 0.92 + wave, s * 1.62);
        ctx.lineTo(sd * s * 1.02 + wave, s * 1.46); ctx.lineTo(sd * s * 0.84 + wave, s * 1.94); ctx.lineTo(sd * s * 0.62 + wave, s * 1.56);
        ctx.quadraticCurveTo(sd * s * 0.32, s * 0.78, sd * s * 0.06, s * 0.26); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = Math.max(1.8, s * 0.055); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(sd * s * 0.84 + wave, s * 1.94); ctx.lineTo(sd * s * 1.0 + wave, s * 1.5); ctx.stroke();
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(sd * s * 0.9 + wave, s * 1.98, s * 0.075, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.32)'; ctx.lineWidth = Math.max(1.2, s * 0.035);
        ctx.beginPath(); ctx.moveTo(sd * s * 0.18, s * 0.34); ctx.quadraticCurveTo(sd * s * 0.5, s * 0.86, sd * s * 0.76 + wave, s * 1.5); ctx.stroke();
      }
      for (const sd of [-1, 1]) {
        ctx.save(); ctx.scale(sd, 1); ctx.rotate(0.35);
        const lg = ctx.createLinearGradient(0.1 * s, 0, 0.95 * s, 0); lg.addColorStop(0, '#d92643'); lg.addColorStop(0.55, '#ff5d70'); lg.addColorStop(1, '#b51a34');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(0.06 * s, 0.24 * s);
        ctx.bezierCurveTo(0.32 * s, 0.15 * s, 0.8 * s, 0.22 * s, 0.82 * s, 0.42 * s);
        ctx.bezierCurveTo(0.84 * s, 0.66 * s, 0.42 * s, 0.62 * s, 0.06 * s, 0.42 * s); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,220,150,.55)'; ctx.lineWidth = Math.max(1.2, s * 0.03); ctx.stroke();
        ctx.restore();
      }
      for (const sd of [-1, 1]) {
        ctx.save(); ctx.scale(sd, 1);
        const lg = ctx.createLinearGradient(0.08 * s, -0.5 * s, 0.95 * s, 0.1 * s);
        lg.addColorStop(0, '#b51a34'); lg.addColorStop(0.4, '#f0324f'); lg.addColorStop(0.78, '#ff6879'); lg.addColorStop(1, '#ff93a0');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(0.06 * s, -0.02 * s);
        ctx.bezierCurveTo(0.26 * s, -0.62 * s, 0.92 * s, -0.7 * s, 1.0 * s, -0.28 * s);
        ctx.bezierCurveTo(1.06 * s, 0.08 * s, 0.5 * s, 0.24 * s, 0.06 * s, 0.1 * s); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(125,15,39,.5)'; ctx.beginPath(); ctx.moveTo(0.1 * s, -0.01 * s);
        ctx.bezierCurveTo(0.38 * s, -0.28 * s, 0.72 * s, -0.34 * s, 0.88 * s, -0.2 * s);
        ctx.bezierCurveTo(0.68 * s, -0.04 * s, 0.34 * s, 0.04 * s, 0.1 * s, 0.03 * s); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,224,150,.85)'; ctx.lineWidth = Math.max(1.5, s * 0.042);
        ctx.beginPath(); ctx.moveTo(0.2 * s, -0.36 * s); ctx.bezierCurveTo(0.48 * s, -0.56 * s, 0.8 * s, -0.52 * s, 0.94 * s, -0.3 * s); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = Math.max(1, s * 0.028);
        ctx.beginPath(); ctx.moveTo(0.16 * s, 0.04 * s); ctx.bezierCurveTo(0.46 * s, 0.14 * s, 0.78 * s, 0.04 * s, 0.94 * s, -0.14 * s); ctx.stroke();
        ctx.restore();
      }
      const kg = ctx.createRadialGradient(-s * 0.1, -s * 0.12, 1, 0, 0, s * 0.3);
      kg.addColorStop(0, '#ff93a0'); kg.addColorStop(0.5, '#e02643'); kg.addColorStop(1, '#8f1328');
      ctx.fillStyle = kg; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.27, s * 0.28, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = Math.max(2, s * 0.055); ctx.beginPath(); ctx.arc(0, 0, s * 0.22, 0, Math.PI * 2); ctx.stroke();
      ctx.save(); ctx.shadowColor = 'rgba(255,220,120,.8)'; ctx.shadowBlur = s * 0.18; ctx.fillStyle = '#ffe08a';
      ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 === 0 ? s * 0.17 : s * 0.075; const qx = Math.cos(a) * rr, qy = Math.sin(a) * rr; if (i === 0) ctx.moveTo(qx, qy); else ctx.lineTo(qx, qy); } ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.restore();
    }
    if (extras.includes('bell')) {
      const u = rMid, ax = cx + u * 0.97, ay = midY - u * 0.14, bx = cx + u * 1.24, by = midY - u * 0.02 + Math.sin(t * 0.0022) * u * 0.02;
      ctx.save();
      // anchor bow + golden cord
      const ag = ctx.createLinearGradient(ax - u * 0.16, ay - u * 0.1, ax + u * 0.16, ay + u * 0.12); ag.addColorStop(0, '#ff6b7f'); ag.addColorStop(1, '#a51a33');
      for (const sd of [-1, 1]) { ctx.fillStyle = ag; ctx.beginPath(); ctx.ellipse(ax + sd * u * 0.105, ay, u * 0.105, u * 0.06, sd * 0.4, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(ax, ay, u * 0.05, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e0a52e'; ctx.lineWidth = Math.max(2, u * 0.028); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ax, ay + u * 0.03); ctx.quadraticCurveTo(ax + u * 0.12, ay + u * 0.08, bx, by - u * 0.08); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,236,170,.7)'; ctx.lineWidth = Math.max(1, u * 0.01);
      ctx.beginPath(); ctx.moveTo(ax + u * 0.02, ay + u * 0.035); ctx.quadraticCurveTo(ax + u * 0.12, ay + u * 0.065, bx - u * 0.01, by - u * 0.085); ctx.stroke();
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const aura = ctx.createRadialGradient(bx, by + u * 0.2, u * 0.04, bx, by + u * 0.2, u * 0.42);
      aura.addColorStop(0, 'rgba(255,220,120,.35)'); aura.addColorStop(0.5, 'rgba(255,190,80,.12)'); aura.addColorStop(1, 'rgba(255,190,80,0)');
      ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(bx, by + u * 0.2, u * 0.42, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = Math.max(2, u * 0.035); ctx.beginPath(); ctx.arc(bx, by, u * 0.055, 0, Math.PI * 2); ctx.stroke();
      ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.sin(t * 0.0022) * 0.035);
      const bg = ctx.createLinearGradient(-u * 0.3, -u * 0.1, u * 0.3, u * 0.5);
      bg.addColorStop(0, '#fff0b0'); bg.addColorStop(0.28, '#ffd166'); bg.addColorStop(0.62, '#e0a52e'); bg.addColorStop(1, '#8a5c14');
      ctx.fillStyle = bg; ctx.beginPath();
      ctx.moveTo(-u * 0.1, u * 0.08);
      ctx.bezierCurveTo(-u * 0.12, u * 0.14, -u * 0.16, u * 0.2, -u * 0.2, u * 0.28);
      ctx.bezierCurveTo(-u * 0.28, u * 0.36, -u * 0.33, u * 0.4, -u * 0.33, u * 0.47);
      ctx.quadraticCurveTo(0, u * 0.58, u * 0.33, u * 0.47);
      ctx.bezierCurveTo(u * 0.33, u * 0.4, u * 0.28, u * 0.36, u * 0.2, u * 0.28);
      ctx.bezierCurveTo(u * 0.16, u * 0.2, u * 0.12, u * 0.14, u * 0.1, u * 0.08); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.ellipse(0, u * 0.09, u * 0.125, u * 0.06, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = Math.max(2.5, u * 0.055); ctx.beginPath(); ctx.moveTo(-u * 0.33, u * 0.47); ctx.quadraticCurveTo(0, u * 0.58, u * 0.33, u * 0.47); ctx.stroke();
      ctx.strokeStyle = 'rgba(110,70,12,.5)'; ctx.lineWidth = Math.max(1.2, u * 0.025); ctx.beginPath(); ctx.moveTo(-u * 0.25, u * 0.52); ctx.quadraticCurveTo(0, u * 0.6, u * 0.25, u * 0.52); ctx.stroke();
      ctx.save(); ctx.shadowColor = 'rgba(255,240,180,.8)'; ctx.shadowBlur = u * 0.08; ctx.fillStyle = '#fff4c2';
      ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 === 0 ? u * 0.11 : u * 0.048; const qx = Math.cos(a) * rr, qy = u * 0.29 + Math.sin(a) * rr; if (i === 0) ctx.moveTo(qx, qy); else ctx.lineTo(qx, qy); } ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(-u * 0.13, u * 0.24, u * 0.045, u * 0.13, 0.35, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8a5c14'; ctx.beginPath(); ctx.arc(0, u * 0.54, u * 0.085, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e0a52e'; ctx.beginPath(); ctx.arc(-u * 0.02, u * 0.53, u * 0.05, 0, Math.PI * 2); ctx.fill();
      for (const [ox, oy, rr] of [[-0.48, 0.12, 0.05], [0.46, 0.1, 0.04], [-0.4, 0.42, 0.035], [0.5, 0.36, 0.045]]) {
        const tw = 0.55 + 0.45 * Math.sin(t * 0.005 + ox * 20);
        ctx.save(); ctx.translate(ox * u, oy * u); ctx.rotate(Math.PI / 4); ctx.globalAlpha *= Math.max(0.25, tw); ctx.fillStyle = '#fff4c8';
        ctx.fillRect(-rr * u, -rr * u * 0.3, rr * u * 2, rr * u * 0.6); ctx.fillRect(-rr * u * 0.3, -rr * u, rr * u * 0.6, rr * u * 2); ctx.restore();
      }
      ctx.restore();
      ctx.restore();
    }
    if (extras.includes('mistletoe')) {
      const u = rHead, mx = cx - u * 1.02, my = headY - u * 1.8;
      ctx.save(); ctx.translate(mx, my - u * 0.55);
      ctx.rotate(Math.sin(t * 0.0013) * 0.05);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = Math.max(2, u * 0.045); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(0, -u * 0.06, u * 0.085, u * 0.11, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#e0a52e'; ctx.lineWidth = Math.max(1.6, u * 0.03);
      ctx.beginPath(); ctx.moveTo(0, u * 0.02); ctx.lineTo(0, u * 0.16); ctx.stroke();
      const bg = ctx.createLinearGradient(-u * 0.3, 0, u * 0.3, u * 0.2); bg.addColorStop(0, '#ff6b7f'); bg.addColorStop(1, '#9c1730');
      for (const sd of [-1, 1]) {
        ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(sd * u * 0.14, u * 0.36, u * 0.16, u * 0.09, sd * 0.45, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#c8233f'; ctx.beginPath(); ctx.moveTo(sd * u * 0.04, u * 0.44); ctx.lineTo(sd * u * 0.2, u * 0.68); ctx.lineTo(sd * u * 0.06, u * 0.62); ctx.closePath(); ctx.fill();
      }
      const kg = ctx.createRadialGradient(-u * 0.025, u * 0.33, 1, 0, u * 0.37, u * 0.1); kg.addColorStop(0, '#fff3b0'); kg.addColorStop(0.6, '#edb93c'); kg.addColorStop(1, '#8a5c14');
      ctx.fillStyle = kg; ctx.beginPath(); ctx.arc(0, u * 0.37, u * 0.085, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#4b6b34'; ctx.lineWidth = Math.max(2, u * 0.05); ctx.beginPath(); ctx.moveTo(0, u * 0.56); ctx.lineTo(0, u * 0.86); ctx.stroke();
      ctx.save(); ctx.translate(0, u * 0.55);
      const leaves = [[-0.42, -0.02, -1.0, 0.9], [0.42, -0.02, 1.0, 0.9], [-0.2, 0.12, -0.45, 1.05], [0.2, 0.12, 0.45, 1.05], [0, 0.2, 0, 1.2], [-0.3, 0.36, -0.7, 0.85], [0.3, 0.36, 0.7, 0.85], [0, -0.08, 0, 0.8]];
      for (let i = 0; i < leaves.length; i++) {
        const [dx, dy, rot, sc] = leaves[i];
        ctx.save(); ctx.translate(dx * u * 0.55, dy * u); ctx.rotate(rot);
        const lg = ctx.createLinearGradient(-u * 0.1, 0, u * 0.12, 0); lg.addColorStop(0, '#49b774'); lg.addColorStop(0.5, '#1f8a54'); lg.addColorStop(1, '#0d4530');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(0, u * 0.12 * sc, u * 0.115 * sc, u * 0.19 * sc, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(190,245,210,.55)'; ctx.lineWidth = Math.max(1, u * 0.018); ctx.beginPath(); ctx.moveTo(0, -u * 0.03 * sc); ctx.lineTo(0, u * 0.27 * sc); ctx.stroke();
        ctx.restore();
      }
      const berries = [[-0.1, 0.3, 0.085], [0.09, 0.34, 0.08], [0, 0.46, 0.09], [-0.27, 0.44, 0.075], [0.25, 0.52, 0.07]];
      for (let i = 0; i < berries.length; i++) {
        const [dx, dy, rr] = berries[i], bgr = ctx.createRadialGradient(dx * u - rr * u * 0.3, dy * u - rr * u * 0.35, 1, dx * u, dy * u, rr * u * 1.15);
        bgr.addColorStop(0, '#ffffff'); bgr.addColorStop(0.55, '#f4f8ff'); bgr.addColorStop(1, '#b9cbe6');
        ctx.fillStyle = bgr; ctx.beginPath(); ctx.arc(dx * u, dy * u, rr * u, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(dx * u - rr * u * 0.3, dy * u - rr * u * 0.35, rr * u * 0.22, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      for (const [dx, dy, rr] of [[-0.75, 0.2, 0.055], [0.72, 0.32, 0.05], [0.18, 1.02, 0.06]]) {
        const tw = 0.55 + 0.45 * Math.sin(t * 0.0045 + dx * 20);
        ctx.save(); ctx.translate(dx * u, dy * u); ctx.rotate(Math.PI / 4); ctx.globalAlpha *= Math.max(0.25, tw); ctx.fillStyle = '#fff3b8';
        ctx.fillRect(-rr * u, -rr * u * 0.28, rr * u * 2, rr * u * 0.56); ctx.fillRect(-rr * u * 0.28, -rr * u, rr * u * 0.56, rr * u * 2); ctx.restore();
      }
      ctx.restore();
    }

    /* ---------- 16 cute toy / chibi extras (free, no locks) ---------- */
    const starShape = (sx, sy, R, inner = 0.46, rot = -Math.PI / 2) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, rr = i % 2 === 0 ? R : R * inner; const px = sx + Math.cos(a) * rr, py = sy + Math.sin(a) * rr; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
      ctx.closePath();
    };
    if (extras.includes('snow-buddy')) {
      const u = rBase * 0.36, bx = cx - rBase * 2.12, by = baseY + rBase * 0.42;
      ctx.save(); ctx.translate(bx, by);
      ctx.fillStyle = 'rgba(3,12,23,.25)'; ctx.beginPath(); ctx.ellipse(0, u * 0.08, u * 1.25, u * 0.28, 0, 0, Math.PI * 2); ctx.fill();
      for (const [oy, rr] of [[-u * 0.62, u * 0.8], [-u * 1.52, u * 0.57], [-u * 2.12, u * 0.43]]) {
        const g = ctx.createRadialGradient(-rr * 0.32, oy - rr * 0.35, rr * 0.12, 0, oy, rr * 1.05);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.62, '#f1f7ff'); g.addColorStop(1, '#b9d2ea');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, oy, rr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#d6394f'; ctx.lineWidth = 0;
      ctx.beginPath(); ctx.ellipse(0, -u * 1.84, u * 0.5, u * 0.15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(u * 0.24, -u * 1.82); ctx.lineTo(u * 0.42, -u * 1.34); ctx.lineTo(u * 0.2, -u * 1.32); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#26304a'; ctx.beginPath(); ctx.roundRect(-u * 0.42, -u * 2.8, u * 0.84, u * 0.12, u * 0.06); ctx.fill();
      ctx.fillStyle = '#33405f'; ctx.beginPath(); ctx.roundRect(-u * 0.26, -u * 3.2, u * 0.52, u * 0.42, u * 0.05); ctx.fill();
      ctx.fillStyle = '#d6394f'; ctx.fillRect(-u * 0.26, -u * 2.92, u * 0.52, u * 0.1);
      ctx.fillStyle = '#1c2338'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * u * 0.15, -u * 2.22, u * 0.05, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#ff9f1f'; ctx.beginPath(); ctx.moveTo(0, -u * 2.14); ctx.lineTo(u * 0.28, -u * 2.07); ctx.lineTo(0, -u * 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1c2338'; for (const yy of [-u * 1.5, -u * 1.24, -u * 0.98]) { ctx.beginPath(); ctx.arc(0, yy, u * 0.055, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = Math.max(1.6, u * 0.07); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-u * 0.68, -u * 1.58); ctx.lineTo(-u * 1.1, -u * 1.92); ctx.moveTo(u * 0.68, -u * 1.58); ctx.lineTo(u * 1.1, -u * 1.92); ctx.stroke();
      ctx.restore();
    }
    if (extras.includes('gingerbread')) {
      const u = rBase * 0.3, bx = cx - rBase * 1.72, by = baseY + rBase * 0.44;
      ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.08 + Math.sin(t * 0.0016) * 0.02);
      ctx.fillStyle = 'rgba(3,12,23,.24)'; ctx.beginPath(); ctx.ellipse(0, u * 0.08, u * 1.3, u * 0.28, 0, 0, Math.PI * 2); ctx.fill();
      const cg = ctx.createLinearGradient(-u, -u * 3, u, 0); cg.addColorStop(0, '#e2a35f'); cg.addColorStop(0.55, '#c47f3f'); cg.addColorStop(1, '#8f5527');
      ctx.fillStyle = cg; ctx.strokeStyle = '#74411d'; ctx.lineWidth = Math.max(1.4, u * 0.07); ctx.lineCap = 'round';
      for (const sd of [-1, 1]) {
        ctx.save(); ctx.translate(sd * u * 0.74, -u * 1.42); ctx.rotate(sd * 0.95); ctx.beginPath(); ctx.roundRect(-u * 0.22, -u * 0.66, u * 0.44, u * 0.82, u * 0.22); ctx.fill(); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.translate(sd * u * 0.34, -u * 0.48); ctx.rotate(sd * 0.12); ctx.beginPath(); ctx.roundRect(-u * 0.22, 0, u * 0.44, u * 0.62, u * 0.2); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      ctx.beginPath(); ctx.roundRect(-u * 0.58, -u * 1.78, u * 1.16, u * 1.28, u * 0.46); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -u * 2.22, u * 0.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#fff6ea'; ctx.lineWidth = Math.max(1.6, u * 0.09);
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(sd * u * 0.62, -u * 1.56); ctx.lineTo(sd * u * 1.0, -u * 1.76); ctx.moveTo(sd * u * 0.34, -u * 0.36); ctx.lineTo(sd * u * 0.36, -u * 0.04); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(-u * 0.36, -u * 1.56); ctx.quadraticCurveTo(0, -u * 1.3, u * 0.36, -u * 1.56); ctx.stroke();
      ctx.fillStyle = '#d6394f'; ctx.beginPath(); ctx.moveTo(0, -u * 1.92); ctx.lineTo(-u * 0.38, -u * 2.04); ctx.lineTo(-u * 0.34, -u * 1.8); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -u * 1.92); ctx.lineTo(u * 0.38, -u * 2.04); ctx.lineTo(u * 0.34, -u * 1.8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1f8f6a'; for (const yy of [-u * 1.34, -u * 1.06, -u * 0.78]) { ctx.beginPath(); ctx.arc(0, yy, u * 0.085, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#3a1f0e'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * u * 0.2, -u * 2.3, u * 0.075, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = '#3a1f0e'; ctx.lineWidth = Math.max(1.3, u * 0.06); ctx.beginPath(); ctx.arc(0, -u * 2.18, u * 0.22, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke();
      ctx.fillStyle = 'rgba(255,140,160,.45)'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * u * 0.36, -u * 2.12, u * 0.11, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    if (extras.includes('paper-lantern')) {
      const u = rBase, bx = cx - rBase * 1.3, by = baseY + rBase * 0.42, h = u * 1.12, lr = u * 0.21, ly = by - h;
      ctx.save(); ctx.translate(bx, by);
      ctx.fillStyle = '#eef5ff'; ctx.beginPath(); ctx.ellipse(0, u * 0.02, lr * 1.5, lr * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      const halo = ctx.createRadialGradient(0, -h, lr * 0.3, 0, -h, lr * 3.4);
      halo.addColorStop(0, 'rgba(255,212,120,.56)'); halo.addColorStop(0.5, 'rgba(255,150,90,.2)'); halo.addColorStop(1, 'rgba(255,150,90,0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, -h, lr * 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = Math.max(3.4, u * 0.055); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h + lr * 1.2); ctx.stroke();
      const lg = ctx.createRadialGradient(-lr * 0.3, -h - lr * 0.35, lr * 0.1, 0, -h, lr * 1.25);
      lg.addColorStop(0, '#fff3c4'); lg.addColorStop(0.42, '#ffb35c'); lg.addColorStop(1, '#d8522e');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(0, -h, lr, lr * 1.16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,236,190,.72)'; ctx.lineWidth = Math.max(1.2, u * 0.022);
      for (const ox of [-0.52, 0, 0.52]) { ctx.beginPath(); ctx.ellipse(ox * lr, -h, Math.abs(ox || 0.14) * lr, lr * 1.13, 0, 0, Math.PI * 2); ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(0, -h, lr * 0.98, lr * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#7a1f2c'; ctx.beginPath(); ctx.roundRect(-lr * 0.5, -h - lr * 1.34, lr, lr * 0.3, lr * 0.1); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-lr * 0.42, -h + lr * 1.04, lr * 0.84, lr * 0.26, lr * 0.1); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.roundRect(-lr * 0.1, -h + lr * 1.3, lr * 0.2, lr * 0.12, lr * 0.05); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = Math.max(1.6, u * 0.03);
      for (const dx of [-0.16, 0, 0.16]) { ctx.beginPath(); ctx.moveTo(dx * lr, -h + lr * 1.54); ctx.lineTo(dx * lr * 1.3, -h + lr * 2.12); ctx.stroke(); }
      ctx.restore();
    }
    if (extras.includes('music-box')) {
      const u = rBase * 0.3, bx = cx - rBase * 0.88, by = baseY + rBase * 0.36;
      ctx.save(); ctx.translate(bx, by);
      ctx.fillStyle = 'rgba(3,12,23,.24)'; ctx.beginPath(); ctx.ellipse(0, u * 0.08, u * 1.05, u * 0.24, 0, 0, Math.PI * 2); ctx.fill();
      const bg = ctx.createLinearGradient(-u, -u * 1.1, u, 0); bg.addColorStop(0, '#f7a1b8'); bg.addColorStop(0.55, '#d95d7c'); bg.addColorStop(1, '#8f2a4c');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(-u * 0.86, -u * 0.92, u * 1.72, u * 0.92, u * 0.1); ctx.fill();
      ctx.fillStyle = '#ffe3ec'; ctx.beginPath(); ctx.moveTo(-u * 0.9, -u * 0.92); ctx.lineTo(-u * 0.66, -u * 1.34); ctx.lineTo(u * 0.98, -u * 1.34); ctx.lineTo(u * 0.86, -u * 0.92); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b93a60'; ctx.fillRect(-u * 0.9, -u * 1.08, u * 1.78, u * 0.1);
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.roundRect(-u * 0.14, -u * 0.94, u * 0.28, u * 0.3, u * 0.06); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -u * 0.79, u * 0.055, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.shadowColor = 'rgba(255,225,130,.8)'; ctx.shadowBlur = u * 0.14; ctx.fillStyle = '#ffe9a8';
      starShape(0, -u * 0.42, u * 0.26); ctx.fill(); ctx.restore();
      ctx.strokeStyle = '#d9b25a'; ctx.lineWidth = Math.max(2, u * 0.085); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(u * 0.86, -u * 0.5); ctx.lineTo(u * 1.14, -u * 0.62); ctx.lineTo(u * 1.24, -u * 0.42); ctx.stroke();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(u * 1.24, -u * 0.42, u * 0.1, 0, Math.PI * 2); ctx.fill();
      // floating music notes
      for (const [nx, ny, sc] of [[-u * 0.5, -u * 1.85, 1], [u * 0.08, -u * 2.2, 1.18], [u * 0.62, -u * 1.78, 0.9]]) {
        const bob = Math.sin(t * 0.003 + nx) * u * 0.07;
        ctx.save(); ctx.translate(nx, ny + bob); ctx.fillStyle = '#ffe9a8'; ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = Math.max(1.5, u * 0.07 * sc); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.ellipse(0, 0, u * 0.15 * sc, u * 0.11 * sc, -0.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(u * 0.13 * sc, -u * 0.02 * sc); ctx.lineTo(u * 0.13 * sc, -u * 0.52 * sc); ctx.quadraticCurveTo(u * 0.34 * sc, -u * 0.44 * sc, u * 0.3 * sc, -u * 0.28 * sc); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
    if (extras.includes('star-wand')) {
      const u = rBase, bx = cx - rBase * 0.5, by = baseY + rBase * 0.3, topX = -u * 0.24, topY = -u * 0.96;
      ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.05 + Math.sin(t * 0.0018) * 0.025);
      ctx.fillStyle = 'rgba(3,12,23,.22)'; ctx.beginPath(); ctx.ellipse(0, u * 0.04, u * 0.24, u * 0.07, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f3f8ff'; ctx.beginPath(); ctx.ellipse(0, 0, u * 0.2, u * 0.08, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineCap = 'round'; ctx.strokeStyle = '#fff4e2'; ctx.lineWidth = Math.max(4, u * 0.075);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(topX, topY + u * 0.12); ctx.stroke();
      ctx.strokeStyle = '#f08aa6'; ctx.lineWidth = Math.max(4, u * 0.075); ctx.setLineDash([u * 0.09, u * 0.11]);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(topX, topY + u * 0.12); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#ff8fb0'; ctx.lineWidth = Math.max(3, u * 0.06);
      ctx.beginPath(); ctx.moveTo(topX - u * 0.02, topY + u * 0.26); ctx.quadraticCurveTo(topX - u * 0.24, topY + u * 0.2, topX - u * 0.2, topY + u * 0.34); ctx.moveTo(topX - u * 0.02, topY + u * 0.26); ctx.quadraticCurveTo(topX + u * 0.2, topY + u * 0.2, topX + u * 0.16, topY + u * 0.36); ctx.stroke();
      const R = u * 0.27, glow = ctx.createRadialGradient(topX, topY, 1, topX, topY, R * 2.6);
      glow.addColorStop(0, 'rgba(255,236,150,.7)'); glow.addColorStop(0.5, 'rgba(255,190,110,.24)'); glow.addColorStop(1, 'rgba(255,190,110,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(topX, topY, R * 2.6, 0, Math.PI * 2); ctx.fill();
      const sg = ctx.createLinearGradient(topX - R, topY - R, topX + R, topY + R); sg.addColorStop(0, '#fffbe0'); sg.addColorStop(0.5, '#ffd95a'); sg.addColorStop(1, '#f09a2e');
      ctx.fillStyle = sg; starShape(topX, topY, R, 0.5); ctx.fill();
      ctx.strokeStyle = 'rgba(160,100,20,.45)'; ctx.lineWidth = Math.max(1.4, u * 0.025); ctx.stroke();
      ctx.fillStyle = '#3a2412'; ctx.beginPath(); ctx.arc(topX - R * 0.18, topY - R * 0.02, R * 0.075, 0, Math.PI * 2); ctx.arc(topX + R * 0.18, topY - R * 0.02, R * 0.075, 0, Math.PI * 2); ctx.fill();
      for (const [dx, dy, rr] of [[-0.44, 0.1, 0.08], [0.42, 0.16, 0.065], [0.3, -0.42, 0.06]]) {
        const tw = 0.5 + 0.5 * Math.sin(t * 0.0045 + dx * 22);
        ctx.save(); ctx.translate(topX + dx * u * 2, topY + dy * u * 2); ctx.rotate(Math.PI / 4); ctx.globalAlpha *= Math.max(0.25, tw); ctx.fillStyle = '#fff4c8';
        ctx.fillRect(-rr * u, -rr * u * 0.28, rr * u * 2, rr * u * 0.56); ctx.fillRect(-rr * u * 0.28, -rr * u, rr * u * 0.56, rr * u * 2); ctx.restore();
      }
      ctx.restore();
    }
    if (extras.includes('mittens')) {
      const u = rBase * 0.27, bx = cx - rBase * 1.62, by = baseY + rBase * 0.22;
      ctx.save(); ctx.translate(bx, by);
      ctx.fillStyle = 'rgba(3,12,23,.22)'; ctx.beginPath(); ctx.ellipse(0, u * 0.08, u * 1.5, u * 0.3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#f3e3c8'; ctx.lineWidth = Math.max(1.6, u * 0.08); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-u * 0.5, -u * 1.88); ctx.quadraticCurveTo(0, -u * 2.5, u * 0.5, -u * 1.88); ctx.stroke();
      for (const [mx, rot, c0, c1, c2, pat] of [[-u * 0.56, -0.28, '#ff7d92', '#e2415c', '#8f1a34', '#fff3e2'], [u * 0.56, 0.28, '#4fc7a4', '#1f8f6e', '#0e5441', '#fff3e2']]) {
        ctx.save(); ctx.translate(mx, -u * 0.92); ctx.rotate(rot);
        ctx.fillStyle = '#fff3e2'; ctx.beginPath(); ctx.roundRect(-u * 0.42, -u * 0.98, u * 0.84, u * 0.36, u * 0.14); ctx.fill();
        ctx.strokeStyle = c2; ctx.lineWidth = Math.max(1.2, u * 0.05); for (const ox of [-0.2, 0, 0.2]) { ctx.beginPath(); ctx.moveTo(ox * u, -u * 0.9); ctx.lineTo(ox * u, -u * 0.66); ctx.stroke(); }
        const mg = ctx.createRadialGradient(-u * 0.18, -u * 0.36, u * 0.08, 0, -u * 0.2, u * 0.86); mg.addColorStop(0, c0); mg.addColorStop(0.6, c1); mg.addColorStop(1, c2);
        ctx.fillStyle = mg; ctx.beginPath(); ctx.roundRect(-u * 0.5, -u * 0.68, u * 1.0, u * 0.66, u * 0.42); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-u * 0.6, -u * 0.16, u * 0.22, u * 0.32, 0.65, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pat; for (const [dx, dy] of [[-0.12, -0.32], [0.16, -0.28], [0.02, -0.08]]) { ctx.beginPath(); ctx.arc(dx * u, dy * u, u * 0.075, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,255,255,.32)'; ctx.beginPath(); ctx.ellipse(-u * 0.2, -u * 0.44, u * 0.16, u * 0.08, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    if (extras.includes('shooting-star')) {
      const R = rHead * 0.38, sx = cx + rHead * 1.72 + Math.sin(t * 0.0012) * rHead * 0.06, sy = headY - rHead * 1.98 + Math.cos(t * 0.0015) * rHead * 0.05;
      ctx.save();
      const halo = ctx.createRadialGradient(sx, sy, 1, sx, sy, R * 3.2);
      halo.addColorStop(0, 'rgba(255,240,170,.6)'); halo.addColorStop(0.45, 'rgba(150,220,255,.22)'); halo.addColorStop(1, 'rgba(150,220,255,0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(sx, sy, R * 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.lineCap = 'round';
      for (const [len, w, col, off] of [[3.6, 0.42, 'rgba(120,220,255,.34)', 0.5], [2.8, 0.3, 'rgba(255,226,150,.5)', 0.2], [1.9, 0.18, 'rgba(255,250,220,.85)', 0]]) {
        const g = ctx.createLinearGradient(sx, sy, sx + len * R * 0.72, sy - len * R * 0.7);
        g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = g; ctx.lineWidth = R * w;
        ctx.beginPath(); ctx.moveTo(sx + R * 0.3, sy - R * 0.3); ctx.lineTo(sx + len * R * 0.72, sy - len * R * 0.7 + off * R * 0.2); ctx.stroke();
      }
      ctx.translate(sx, sy); ctx.rotate(Math.sin(t * 0.0018) * 0.1);
      const sg = ctx.createLinearGradient(-R, -R, R, R); sg.addColorStop(0, '#fffce6'); sg.addColorStop(0.5, '#ffe07a'); sg.addColorStop(1, '#ffb03a');
      ctx.fillStyle = sg; starShape(0, 0, R, 0.5); ctx.fill();
      ctx.strokeStyle = 'rgba(170,104,22,.45)'; ctx.lineWidth = Math.max(1.4, R * 0.07); ctx.stroke();
      ctx.fillStyle = '#3a2412'; ctx.beginPath(); ctx.arc(-R * 0.18, -R * 0.03, R * 0.08, 0, Math.PI * 2); ctx.arc(R * 0.18, -R * 0.03, R * 0.08, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3a2412'; ctx.lineWidth = Math.max(1.6, R * 0.075); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, R * 0.08, R * 0.15, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      for (const [dx, dy, rr] of [[-1.15, 0.72, 0.2], [0.95, 1.08, 0.16], [-0.55, -1.05, 0.14]]) {
        const tw = 0.5 + 0.5 * Math.sin(t * 0.005 + dx * 17);
        ctx.save(); ctx.translate(dx * R, dy * R); ctx.rotate(Math.PI / 4); ctx.globalAlpha *= Math.max(0.3, tw); ctx.fillStyle = '#fff6d2';
        ctx.fillRect(-rr * R, -rr * R * 0.28, rr * R * 2, rr * R * 0.56); ctx.fillRect(-rr * R * 0.28, -rr * R, rr * R * 0.56, rr * R * 2); ctx.restore();
      }
      ctx.restore();
    }
    if (extras.includes('owl')) {
      const u = rBase * 0.3, bx = cx + rBase * 1.55, by = baseY + rBase * 0.42;
      ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.sin(t * 0.0016) * 0.02);
      ctx.fillStyle = 'rgba(3,12,23,.24)'; ctx.beginPath(); ctx.ellipse(0, u * 0.08, u * 1.05, u * 0.25, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f0b04a'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * u * 0.36, -u * 0.02, u * 0.26, u * 0.1, 0, 0, Math.PI * 2); ctx.fill(); }
      const bg = ctx.createLinearGradient(-u, -u * 2.2, u, 0); bg.addColorStop(0, '#a98062'); bg.addColorStop(0.55, '#7b5a44'); bg.addColorStop(1, '#4a3326');
      ctx.fillStyle = '#5b4233';
      ctx.beginPath(); ctx.moveTo(-u * 0.78, -u * 1.7); ctx.lineTo(-u * 0.52, -u * 2.3); ctx.lineTo(-u * 0.2, -u * 1.86); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(u * 0.78, -u * 1.7); ctx.lineTo(u * 0.52, -u * 2.3); ctx.lineTo(u * 0.2, -u * 1.86); ctx.closePath(); ctx.fill();
      ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, -u * 1.05, u * 0.9, u * 1.08, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4a3326';
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * u * 0.84, -u * 0.95, u * 0.24, u * 0.68, sd * 0.3, 0, Math.PI * 2); ctx.fill(); }
      const belly = ctx.createLinearGradient(0, -u * 1.3, 0, -u * 0.1); belly.addColorStop(0, '#fff4de'); belly.addColorStop(1, '#e2c9a4');
      ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(0, -u * 0.74, u * 0.58, u * 0.66, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(150,110,70,.5)'; ctx.lineWidth = Math.max(1.2, u * 0.05); ctx.lineCap = 'round';
      for (const row of [-0.92, -0.68, -0.44]) { ctx.beginPath(); ctx.moveTo(-u * 0.28, row * u); ctx.quadraticCurveTo(0, (row + 0.12) * u, u * 0.28, row * u); ctx.stroke(); }
      for (const sd of [-1, 1]) {
        ctx.fillStyle = '#fff2dc'; ctx.beginPath(); ctx.arc(sd * u * 0.36, -u * 1.46, u * 0.42, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffb62e'; ctx.beginPath(); ctx.arc(sd * u * 0.36, -u * 1.46, u * 0.26, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1b1a22'; ctx.beginPath(); ctx.arc(sd * u * 0.36, -u * 1.46, u * 0.13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(sd * u * 0.36 - u * 0.05, -u * 1.52, u * 0.045, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#ff9a2e'; ctx.beginPath(); ctx.moveTo(-u * 0.15, -u * 1.24); ctx.lineTo(u * 0.15, -u * 1.24); ctx.lineTo(0, -u * 0.96); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    if (extras.includes('stocking')) {
      const u = rBase * 0.3, bx = cx + rBase * 1.38, by = baseY + rBase * 0.3;
      ctx.save(); ctx.translate(bx, by); ctx.rotate(0.06 + Math.sin(t * 0.0017) * 0.02);
      ctx.fillStyle = 'rgba(3,12,23,.24)'; ctx.beginPath(); ctx.ellipse(u * 0.2, u * 0.06, u * 1.2, u * 0.26, 0, 0, Math.PI * 2); ctx.fill();
      for (const [gx, gy, w, h, c, rib] of [[-u * 0.34, -u * 2.06, 0.42, 0.46, '#2f9e7a', '#ffd166'], [u * 0.08, -u * 2.2, 0.4, 0.56, '#f0b93c', '#d6394f'], [u * 0.44, -u * 2.02, 0.34, 0.42, '#e2415c', '#fff3e2']]) {
        ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(gx * u, gy * u, w * u, h * u, u * 0.06); ctx.fill();
        ctx.fillStyle = rib; ctx.fillRect((gx + w * 0.34) * u, gy * u, w * 0.3 * u, h * u * 0.98);
        ctx.fillRect(gx * u, (gy + h * 0.38) * u, w * u * 0.98, h * 0.22 * u);
      }
      const sg = ctx.createLinearGradient(-u * 0.5, -u * 2, u, 0); sg.addColorStop(0, '#ff6b7f'); sg.addColorStop(0.55, '#d3263f'); sg.addColorStop(1, '#8f1328');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.moveTo(-u * 0.48, -u * 1.72); ctx.lineTo(u * 0.46, -u * 1.72); ctx.quadraticCurveTo(u * 0.5, -u * 0.5, u * 0.62, -u * 0.36); ctx.quadraticCurveTo(u * 1.14, -u * 0.3, u * 1.1, -u * 0.02); ctx.quadraticCurveTo(u * 1.06, u * 0.22, u * 0.62, u * 0.16); ctx.quadraticCurveTo(-u * 0.1, u * 0.14, -u * 0.52, -u * 0.1); ctx.quadraticCurveTo(-u * 0.62, -u * 0.5, -u * 0.48, -u * 1.72); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b3192f'; ctx.beginPath(); ctx.ellipse(-u * 0.36, -u * 0.06, u * 0.24, u * 0.22, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff7ee'; ctx.beginPath(); ctx.ellipse(u * 0.88, -u * 0.02, u * 0.3, u * 0.26, -0.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff7ee'; ctx.beginPath(); ctx.roundRect(-u * 0.62, -u * 2.02, u * 1.18, u * 0.42, u * 0.2); ctx.fill();
      ctx.fillStyle = '#f7e9d2'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-u * 0.52 + i * u * 0.195, -u * 2.0 + (i % 2 ? u * 0.05 : 0), u * 0.1, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      for (const [dx, dy, rr] of [[0.08, -1.2, 0.075], [-0.1, -0.82, 0.06], [0.24, -0.58, 0.07]]) {
        ctx.save(); ctx.translate(dx * u, dy * u);
        for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI / 3); ctx.fillRect(-rr * u, -rr * u * 0.22, rr * u * 2, rr * u * 0.44); }
        ctx.restore();
      }
      ctx.restore();
    }
    if (extras.includes('cupcake')) {
      const u = rBase * 0.28, bx = cx + rBase * 0.34, by = baseY + rBase * 0.5;
      ctx.save(); ctx.translate(bx, by);
      ctx.fillStyle = '#eef5ff'; ctx.beginPath(); ctx.ellipse(0, u * 0.04, u * 1.35, u * 0.3, 0, 0, Math.PI * 2); ctx.fill();
      const wg = ctx.createLinearGradient(-u * 0.8, 0, u * 0.8, 0); wg.addColorStop(0, '#4fa8d8'); wg.addColorStop(0.5, '#8fd6f2'); wg.addColorStop(1, '#3d86bc');
      ctx.fillStyle = wg; ctx.beginPath(); ctx.moveTo(-u * 0.66, -u * 0.86); ctx.lineTo(u * 0.66, -u * 0.86); ctx.lineTo(u * 0.48, 0); ctx.lineTo(-u * 0.48, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(1.3, u * 0.055);
      for (const ox of [-0.34, 0, 0.34]) { ctx.beginPath(); ctx.moveTo(ox * u * 0.9, -u * 0.82); ctx.lineTo(ox * u * 0.7, -u * 0.04); ctx.stroke(); }
      const fg = ctx.createLinearGradient(0, -u * 1.75, 0, -u * 0.8); fg.addColorStop(0, '#fff4f7'); fg.addColorStop(0.55, '#ffc6d6'); fg.addColorStop(1, '#f594b0');
      ctx.fillStyle = fg;
      for (const [cy, rx, ry] of [[-0.88, 0.74, 0.3], [-1.14, 0.58, 0.28], [-1.38, 0.42, 0.25], [-1.58, 0.26, 0.2]]) { ctx.beginPath(); ctx.ellipse(0, cy * u, rx * u, ry * u, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(-u * 0.2, -u * 1.42, u * 0.1, u * 0.2, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3d8f4a'; ctx.lineWidth = Math.max(1.8, u * 0.07); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(u * 0.04, -u * 1.8); ctx.quadraticCurveTo(u * 0.16, -u * 2.02, u * 0.3, -u * 2.05); ctx.stroke();
      const cg = ctx.createRadialGradient(-u * 0.06, -u * 1.94, 1, 0, -u * 1.82, u * 0.22); cg.addColorStop(0, '#ff8a9c'); cg.addColorStop(0.6, '#e02a44'); cg.addColorStop(1, '#8f1328');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, -u * 1.8, u * 0.19, 0, Math.PI * 2); ctx.fill();
      for (const [dx, dy, col] of [[-0.4, -1.12, '#ffd166'], [0.34, -1.0, '#5fd3c4'], [-0.14, -0.94, '#b06bff'], [0.2, -1.3, '#ff8a5c'], [-0.3, -1.36, '#5fa8ff']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(dx * u, dy * u, u * 0.07, u * 0.035, dx * 2, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    if (extras.includes('toy-drum')) {
      const u = rBase * 0.3, bx = cx + rBase * 0.1, by = baseY + rBase * 0.28;
      ctx.save(); ctx.translate(bx, by);
      ctx.fillStyle = 'rgba(3,12,23,.24)'; ctx.beginPath(); ctx.ellipse(0, 0, u * 1.15, u * 0.28, 0, 0, Math.PI * 2); ctx.fill();
      for (const sd of [-1, 1]) { ctx.strokeStyle = '#e3b584'; ctx.lineWidth = Math.max(3, u * 0.1); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sd * u * 0.86, -u * 0.42); ctx.lineTo(-sd * u * 0.34, -u * 1.92); ctx.stroke(); ctx.fillStyle = '#fff3df'; ctx.beginPath(); ctx.arc(-sd * u * 0.34, -u * 1.92, u * 0.15, 0, Math.PI * 2); ctx.fill(); }
      const dg = ctx.createLinearGradient(-u, 0, u, 0); dg.addColorStop(0, '#f0526b'); dg.addColorStop(0.5, '#d3263f'); dg.addColorStop(1, '#8f1328');
      ctx.fillStyle = dg; ctx.beginPath(); ctx.moveTo(-u * 0.86, -u * 0.96); ctx.lineTo(u * 0.86, -u * 0.96); ctx.lineTo(u * 0.86, -u * 0.2); ctx.quadraticCurveTo(0, u * 0.08, -u * 0.86, -u * 0.2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff3dc'; ctx.beginPath(); ctx.ellipse(0, -u * 0.96, u * 0.86, u * 0.26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = Math.max(2.6, u * 0.1); ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-u * 0.86, -u * 0.92); ctx.lineTo(u * 0.86, -u * 0.92); ctx.moveTo(-u * 0.86, -u * 0.24); ctx.quadraticCurveTo(0, u * 0.04, u * 0.86, -u * 0.24); ctx.stroke();
      ctx.lineWidth = Math.max(1.6, u * 0.065); ctx.beginPath();
      for (let i = 0; i < 6; i++) { const x0 = -u * 0.72 + i * u * 0.288; if (i === 0) ctx.moveTo(x0, -u * 0.52); else ctx.lineTo(x0, -u * 0.52); ctx.lineTo(x0 + u * 0.144, i % 2 === 0 ? -u * 0.28 : -u * 0.76); }
      ctx.stroke();
      ctx.fillStyle = '#ffe08a'; starShape(0, -u * 1.3, u * 0.22); ctx.fill();
      ctx.restore();
    }
    if (extras.includes('ginger-house')) {
      const u = rBase * 0.34, bx = cx + rBase * 1.1, by = baseY + rBase * 0.26;
      ctx.save(); ctx.translate(bx, by);
      ctx.fillStyle = 'rgba(3,12,23,.24)'; ctx.beginPath(); ctx.ellipse(0, u * 0.05, u * 1.55, u * 0.34, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff6ec'; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(-u * 0.96 + i * u * 0.32, -u * 1.6 + Math.abs(i - 3) * u * 0.11, u * 0.2, 0, Math.PI * 2); ctx.fill(); }
      const wg = ctx.createLinearGradient(-u, -u * 1.2, u, 0); wg.addColorStop(0, '#d99653'); wg.addColorStop(0.6, '#b06a34'); wg.addColorStop(1, '#7c4420');
      ctx.fillStyle = wg; ctx.beginPath(); ctx.roundRect(-u * 1.02, -u * 1.28, u * 2.04, u * 1.28, u * 0.06); ctx.fill();
      ctx.fillStyle = '#fff6ec'; ctx.beginPath();
      for (let i = 0; i < 6; i++) { const dx = -u * 0.86 + i * u * 0.344; ctx.moveTo(dx - u * 0.17, -u * 1.28); ctx.arc(dx, -u * 1.28, u * 0.17, Math.PI, 0, true); }
      ctx.fill();
      ctx.fillStyle = '#c9253d'; ctx.beginPath(); ctx.roundRect(-u * 0.26, -u * 0.86, u * 0.52, u * 0.86, u * 0.24); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(u * 0.12, -u * 0.42, u * 0.06, 0, Math.PI * 2); ctx.fill();
      for (const sd of [-1, 1]) {
        ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.roundRect(sd * u * 0.62 - u * 0.2, -u * 0.92, u * 0.4, u * 0.4, u * 0.07); ctx.fill();
        ctx.strokeStyle = '#fff6ec'; ctx.lineWidth = Math.max(1.6, u * 0.06); ctx.beginPath(); ctx.moveTo(sd * u * 0.62, -u * 0.92); ctx.lineTo(sd * u * 0.62, -u * 0.52); ctx.moveTo(sd * u * 0.62 - u * 0.2, -u * 0.72); ctx.lineTo(sd * u * 0.62 + u * 0.2, -u * 0.72); ctx.stroke();
      }
      const rg = ctx.createLinearGradient(0, -u * 2.3, 0, -u * 1.1); rg.addColorStop(0, '#ffffff'); rg.addColorStop(1, '#f1dfe4');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(0, -u * 2.34); ctx.quadraticCurveTo(u * 0.6, -u * 1.6, u * 1.28, -u * 1.22); ctx.quadraticCurveTo(0, -u * 0.98, -u * 1.28, -u * 1.22); ctx.quadraticCurveTo(-u * 0.6, -u * 1.6, 0, -u * 2.34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b06a34'; ctx.beginPath(); ctx.roundRect(u * 0.44, -u * 2.36, u * 0.28, u * 0.62, u * 0.04); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(u * 0.4, -u * 2.48, u * 0.36, u * 0.2, u * 0.08); ctx.fill();
      for (const [dx, dy, col] of [[-0.5, -1.36, '#e02a44'], [0, -1.78, '#2fb491'], [0.5, -1.36, '#ffd166'], [-0.24, -1.56, '#5fa8ff'], [0.26, -1.56, '#ff8a5c']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(dx * u, dy * u, u * 0.085, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    if (extras.includes('nutcracker')) {
      const u = rBase * 0.3, bx = cx + rBase * 1.88, by = baseY + rBase * 0.44;
      ctx.save(); ctx.translate(bx, by);
      ctx.fillStyle = 'rgba(3,12,23,.24)'; ctx.beginPath(); ctx.ellipse(0, u * 0.08, u * 1.05, u * 0.25, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1c1c26'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.roundRect(sd * u * 0.3 - u * 0.2, -u * 0.34, u * 0.4, u * 0.34, u * 0.08); ctx.fill(); }
      ctx.fillStyle = '#f7f2e8'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.roundRect(sd * u * 0.26 - u * 0.17, -u * 0.86, u * 0.34, u * 0.56, u * 0.05); ctx.fill(); }
      const jg = ctx.createLinearGradient(-u * 0.7, -u * 1.8, u * 0.7, -u * 0.8); jg.addColorStop(0, '#4f86e0'); jg.addColorStop(0.6, '#2f5fb8'); jg.addColorStop(1, '#1b3a7c');
      ctx.fillStyle = jg; ctx.beginPath(); ctx.roundRect(-u * 0.56, -u * 1.78, u * 1.12, u * 0.96, u * 0.1); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.fillRect(-u * 0.56, -u * 1.1, u * 1.12, u * 0.13);
      ctx.beginPath(); ctx.roundRect(-u * 0.1, -u * 1.13, u * 0.2, u * 0.19, u * 0.04); ctx.fill();
      for (const yy of [-1.5, -1.32]) { ctx.beginPath(); ctx.arc(0, yy * u, u * 0.07, 0, Math.PI * 2); ctx.fill(); }
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.roundRect(sd * u * 0.56 - u * 0.2 * (sd < 0 ? 1 : 0), -u * 1.72, u * 0.2, u * 0.16, u * 0.05); ctx.fill(); }
      ctx.fillStyle = '#2f5fb8'; ctx.beginPath(); ctx.roundRect(-u * 0.86, -u * 1.68, u * 0.3, u * 0.74, u * 0.14); ctx.fill();
      ctx.beginPath(); ctx.roundRect(u * 0.56, -u * 1.68, u * 0.3, u * 0.74, u * 0.14); ctx.fill();
      ctx.fillStyle = '#fff3df'; ctx.beginPath(); ctx.roundRect(-u * 0.88, -u * 1.08, u * 0.34, u * 0.16, u * 0.06); ctx.fill(); ctx.beginPath(); ctx.roundRect(u * 0.54, -u * 1.08, u * 0.34, u * 0.16, u * 0.06); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = Math.max(2.2, u * 0.075); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-u * 0.76, -u * 0.96); ctx.lineTo(-u * 0.98, -u * 0.1); ctx.stroke();
      ctx.fillStyle = '#ffe08a'; starShape(-u * 0.99, -u * 0.04, u * 0.16); ctx.fill();
      ctx.fillStyle = '#fff6ea'; for (const [dx, dy, rr] of [[-0.3, -2.12, 0.2], [0.3, -2.12, 0.2], [0, -2.0, 0.24]]) { ctx.beginPath(); ctx.arc(dx * u, dy * u, rr * u, 0, Math.PI * 2); ctx.fill(); }
      const fg = ctx.createRadialGradient(-u * 0.1, -u * 2.36, u * 0.05, 0, -u * 2.3, u * 0.42); fg.addColorStop(0, '#ffe9d2'); fg.addColorStop(1, '#efbf9a');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, -u * 2.3, u * 0.38, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d3263f'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * u * 0.3, -u * 2.18, u * 0.09, u * 0.13, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#1c1c26'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * u * 0.15, -u * 2.38, u * 0.055, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, -u * 2.06, u * 0.2, u * 0.14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1c1c26'; ctx.beginPath(); ctx.roundRect(-u * 0.42, -u * 2.96, u * 0.84, u * 0.62, u * 0.08); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-u * 0.54, -u * 2.5, u * 1.08, u * 0.14, u * 0.06); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.fillRect(-u * 0.42, -u * 2.62, u * 0.84, u * 0.1);
      starShape(0, -u * 2.86, u * 0.14); ctx.fill();
      ctx.restore();
    }
    if (extras.includes('peppermint')) {
      const u = rBase * 0.3, bx = cx + rBase * 1.22, by = baseY + rBase * 0.46;
      ctx.save(); ctx.translate(bx, by);
      ctx.fillStyle = 'rgba(3,12,23,.24)'; ctx.beginPath(); ctx.ellipse(0, u * 0.06, u * 1.45, u * 0.3, 0, 0, Math.PI * 2); ctx.fill();
      for (const [mx, my, R, col, hi] of [[-u * 0.98, -u * 0.26, u * 0.44, '#e2415c', '#8f1a34'], [u * 0.08, -u * 0.72, u * 0.76, '#e2415c', '#8f1a34']]) {
        ctx.save(); ctx.translate(mx, my);
        ctx.fillStyle = 'rgba(3,12,23,.25)'; ctx.beginPath(); ctx.ellipse(0, R * 0.98, R * 0.82, R * 0.2, 0, 0, Math.PI * 2); ctx.fill();
        const pg = ctx.createRadialGradient(-R * 0.3, -R * 0.34, R * 0.1, 0, 0, R * 1.05); pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.7, '#fff0f0'); pg.addColorStop(1, '#e6c3c8');
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = Math.max(2.6, R * 0.16); ctx.lineCap = 'round';
        ctx.beginPath(); for (let a = 0; a < 4.4; a += 0.12) { const rr = R * (0.1 + a / 5.6); const px = Math.cos(a) * rr, py = Math.sin(a) * rr; if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); } ctx.stroke();
        ctx.fillStyle = hi; ctx.beginPath(); ctx.arc(0, 0, R * 0.16, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(-R * 0.36, -R * 0.4, R * 0.22, R * 0.1, -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    if (extras.includes('tiny-train')) {
      const u = rBase * 0.3, bx = cx + rBase * 0.78, by = baseY + rBase * 0.52;
      ctx.save(); ctx.translate(bx, by);
      ctx.fillStyle = 'rgba(3,12,23,.26)'; ctx.beginPath(); ctx.ellipse(0, u * 0.04, u * 2.2, u * 0.3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2f5fb8'; ctx.beginPath(); ctx.roundRect(u * 1.1, -u * 1.06, u * 0.98, u * 0.72, u * 0.08); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.fillRect(u * 1.5, -u * 1.06, u * 0.16, u * 0.72);
      ctx.fillStyle = '#f0526b'; ctx.beginPath(); ctx.roundRect(u * 1.2, -u * 1.36, u * 0.5, u * 0.34, u * 0.06); ctx.fill();
      ctx.fillStyle = '#1f8f6a'; ctx.beginPath(); ctx.roundRect(u * 0.1, -u * 2.0, u * 0.92, u * 1.5, u * 0.08); ctx.fill();
      ctx.fillStyle = '#14674c'; ctx.beginPath(); ctx.roundRect(u * 0.02, -u * 2.14, u * 1.08, u * 0.24, u * 0.08); ctx.fill();
      ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.roundRect(u * 0.28, -u * 1.78, u * 0.56, u * 0.5, u * 0.08); ctx.fill();
      const eg = ctx.createLinearGradient(0, -u * 1.4, 0, -u * 0.4); eg.addColorStop(0, '#ff6b7f'); eg.addColorStop(0.55, '#d3263f'); eg.addColorStop(1, '#8f1328');
      ctx.fillStyle = eg; ctx.beginPath(); ctx.roundRect(-u * 1.62, -u * 1.16, u * 1.78, u * 0.76, u * 0.18); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.fillRect(-u * 1.24, -u * 1.16, u * 0.18, u * 0.76);
      ctx.beginPath(); ctx.roundRect(-u * 2.04, -u * 0.86, u * 0.56, u * 0.46, u * 0.05); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-u * 2.34, -u * 0.42); ctx.lineTo(-u * 1.6, -u * 0.42); ctx.lineTo(-u * 1.95, -u * 0.2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1c1c26'; ctx.beginPath(); ctx.roundRect(-u * 1.56, -u * 1.66, u * 0.32, u * 0.56, u * 0.05); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.roundRect(-u * 1.64, -u * 1.76, u * 0.48, u * 0.16, u * 0.06); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      for (const [ox, oy, rr] of [[-1.42, -2.02, 0.16], [-1.58, -2.3, 0.13], [-1.36, -2.46, 0.1]]) { ctx.beginPath(); ctx.arc(ox * u, oy * u, rr * u, 0, Math.PI * 2); ctx.fill(); }
      for (const wx of [-1.2, 0.52, 1.56]) {
        ctx.fillStyle = '#1c1c26'; ctx.beginPath(); ctx.arc(wx * u, -u * 0.36, u * 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(wx * u, -u * 0.36, u * 0.12, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    if (extras.includes('mini-deer')) {
      const u = rBase * 0.3, bx = cx + rBase * 2.16, by = baseY + rBase * 0.42;
      ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.sin(t * 0.0015 + 1) * 0.018);
      ctx.fillStyle = 'rgba(3,12,23,.24)'; ctx.beginPath(); ctx.ellipse(0, u * 0.08, u * 1.3, u * 0.28, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6b4426'; for (const lx of [-0.62, -0.3, 0.36, 0.66]) { ctx.beginPath(); ctx.roundRect(lx * u - u * 0.14, -u * 0.82, u * 0.28, u * 0.82, u * 0.1); ctx.fill(); ctx.fillStyle = '#2e1d12'; ctx.beginPath(); ctx.roundRect(lx * u - u * 0.15, -u * 0.16, u * 0.3, u * 0.18, u * 0.06); ctx.fill(); ctx.fillStyle = '#6b4426'; }
      const bg2 = ctx.createLinearGradient(-u, -u * 2, u, -u * 0.4); bg2.addColorStop(0, '#c08a58'); bg2.addColorStop(0.55, '#9a663b'); bg2.addColorStop(1, '#6b4426');
      ctx.fillStyle = bg2; ctx.beginPath(); ctx.ellipse(0, -u * 1.12, u * 0.96, u * 0.62, -0.06, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f7e6cf'; ctx.beginPath(); ctx.ellipse(0.1 * u, -u * 0.98, u * 0.58, u * 0.36, -0.06, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f7e6cf'; ctx.beginPath(); ctx.arc(-u * 0.98, -u * 1.36, u * 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = bg2; ctx.beginPath(); ctx.ellipse(-u * 0.74, -u * 1.82, u * 0.34, u * 0.62, 0.34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e2a54a'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(-u * 1.0 + sd * u * 0.32, -u * 2.42, u * 0.11, u * 0.26, sd * 0.6, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = Math.max(1.8, u * 0.08); ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-u * 0.98, -u * 2.34); ctx.lineTo(-u * 1.02, -u * 2.86); ctx.lineTo(-u * 1.22, -u * 3.04);
      ctx.moveTo(-u * 1.02, -u * 2.72); ctx.lineTo(-u * 0.84, -u * 2.94);
      ctx.moveTo(-u * 1.02, -u * 2.86); ctx.lineTo(-u * 1.12, -u * 3.12);
      ctx.stroke();
      ctx.fillStyle = '#9a663b'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(-u * 0.98 + sd * u * 0.34, -u * 2.3, u * 0.12, u * 0.24, sd * 0.75, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#9a663b'; ctx.beginPath(); ctx.arc(-u * 1.02, -u * 2.04, u * 0.42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f7e6cf'; ctx.beginPath(); ctx.ellipse(-u * 1.3, -u * 1.9, u * 0.3, u * 0.24, 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1c140f'; ctx.beginPath(); ctx.arc(-u * 1.14, -u * 2.14, u * 0.065, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-u * 1.16, -u * 2.17, u * 0.024, 0, Math.PI * 2); ctx.fill();
      const ng = ctx.createRadialGradient(-u * 1.38, -u * 1.98, 1, -u * 1.42, -u * 1.9, u * 0.16); ng.addColorStop(0, '#ff9aa8'); ng.addColorStop(0.6, '#f03a52'); ng.addColorStop(1, '#a3162c');
      ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(-u * 1.42, -u * 1.9, u * 0.14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d3263f'; ctx.lineWidth = Math.max(2.4, u * 0.12); ctx.beginPath(); ctx.moveTo(-u * 0.86, -u * 1.52); ctx.lineTo(-u * 0.56, -u * 1.14); ctx.stroke();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(-u * 0.68, -u * 1.34, u * 0.12, 0, Math.PI * 2); ctx.fill();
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
