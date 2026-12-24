/* Noël — Card kỉ niệm người tuyết (Canvas2D, 1080 × 1350).
 * Vẽ hoàn toàn nội tuyến, không đọc DOM/mạng: chỉ cần một canvas và ảnh chụp
 * người tuyết đã tải xong (hoặc bỏ trống để dùng hình minh hoạ dự phòng).
 */

const CARD_W = 1080;
const CARD_H = 1350;
const SANS = '"Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", sans-serif';
const SERIF = 'Pattaya, "Be Vietnam Pro", Georgia, "Times New Roman", serif';
const TITLE_MAX = 40;
const NOTE_MAX = 90;

export const DEFAULT_CARD_PREFS = Object.freeze({
  title: 'Người tuyết của tôi',
  note: 'Mùa Noel ấm áp bên nhau',
  theme: 'aurora',
});

const THEMES = Object.freeze({
  aurora: Object.freeze({
    id: 'aurora', label: 'Cực quang', accent: '#ffd98f', background: '#061b2d',
    bg: ['#04182b', '#0a3147', '#135a66'],
    title: '#fff8e8', eyebrow: '#9ff5dc', note: '#e6f5f3', sub: '#a9dcd8', footer: '#d8eeea',
    glowA: '#63f1d1', glowB: '#9d86ff', glowC: '#ffd08f',
    frame: '#fff6e4', frameEdge: ['#f9e6b8', '#d5a558', '#fff1cd'],
    window: ['#061a2d', '#0d2f47', '#145166'], pill: 'rgba(255,217,143,.16)',
  }),
  cozy: Object.freeze({
    id: 'cozy', label: 'Ấm cúng', accent: '#ffc46b', background: '#3a101c',
    bg: ['#2a0a16', '#5b1d29', '#9a402c'],
    title: '#fff1d6', eyebrow: '#ffd08a', note: '#ffe9dc', sub: '#f3c7a8', footer: '#ffe2c4',
    glowA: '#ffb45e', glowB: '#ff7a59', glowC: '#ffd98f',
    frame: '#fff4df', frameEdge: ['#ffe7bc', '#d9a052', '#fff4d4'],
    window: ['#2b0c17', '#57202a', '#7c3426'], pill: 'rgba(255,196,107,.18)',
  }),
  midnight: Object.freeze({
    id: 'midnight', label: 'Đêm sao', accent: '#ffe1a1', background: '#040c1d',
    bg: ['#030817', '#0a1733', '#172f5c'],
    title: '#f4f8ff', eyebrow: '#bcd4ff', note: '#dfe8ff', sub: '#a8c0ee', footer: '#d7e3ff',
    glowA: '#8fb6ff', glowB: '#c9d8ff', glowC: '#ffe1a1',
    frame: '#fbf5e8', frameEdge: ['#f5e6c2', '#cfa868', '#fff2d4'],
    window: ['#050d20', '#0c1d3e', '#183261'], pill: 'rgba(188,212,255,.16)',
  }),
});

export const CARD_THEMES = Object.freeze(
  Object.values(THEMES).map(({ id, label, accent, background }) => Object.freeze({ id, label, accent, background })),
);

const THEME_IDS = Object.freeze(Object.keys(THEMES));
const CONTROL_RE = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g;

function cleanText(value, max, fallback) {
  if (typeof value !== 'string') return fallback;
  const clean = value.replace(CONTROL_RE, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return fallback;
  const chars = Array.from(clean);
  return chars.length > max ? chars.slice(0, max).join('').trim() : clean;
}

function themeId(value) {
  const id = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return THEME_IDS.includes(id) ? id : DEFAULT_CARD_PREFS.theme;
}

export function normalizeCardPrefs(input) {
  const source = input && typeof input === 'object' ? input : {};
  return {
    title: cleanText(source.title, TITLE_MAX, DEFAULT_CARD_PREFS.title),
    note: cleanText(source.note, NOTE_MAX, DEFAULT_CARD_PREFS.note),
    theme: themeId(source.theme),
  };
}

/* ------------------------------------------------------------------ helpers -- */

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundedPath(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fillRounded(ctx, x, y, w, h, r, fill) {
  roundedPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function strokeRounded(ctx, x, y, w, h, r, stroke, lineWidth = 2) {
  roundedPath(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

function drawSparkle(ctx, x, y, r, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
  ctx.fill();
  ctx.restore();
}

function imageSize(image, win) {
  if (!image) return null;
  try {
    const w = Number(image.naturalWidth || image.videoWidth || image.width);
    const h = Number(image.naturalHeight || image.videoHeight || image.height);
    return Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0 ? { w, h } : null;
  } catch { return null; }
}

function splitLongWord(ctx, word, maxWidth) {
  const parts = [];
  let current = '';
  for (const ch of Array.from(word)) {
    const next = current + ch;
    if (current && ctx.measureText(next).width > maxWidth) {
      parts.push(current);
      current = ch;
    } else {
      current = next;
    }
  }
  if (current) parts.push(current);
  return parts;
}

function wrapAll(ctx, text, maxWidth) {
  const words = cleanText(text, 400, '').split(' ').filter(Boolean);
  const tokens = [];
  for (const word of words) {
    if (ctx.measureText(word).width <= maxWidth) tokens.push(word);
    else tokens.push(...splitLongWord(ctx, word, maxWidth));
  }
  const lines = [];
  let line = '';
  for (const token of tokens) {
    const candidate = line ? `${line} ${token}` : token;
    if (!line || ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
    } else {
      lines.push(line);
      line = token;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

function ellipsize(ctx, text, maxWidth) {
  let chars = Array.from(text);
  while (chars.length > 1 && ctx.measureText(`${chars.join('')}…`).width > maxWidth) chars = chars.slice(0, -1);
  return `${chars.join('').trimEnd()}…`;
}

function fitWrapped(ctx, text, { maxWidth, maxLines, startSize, minSize, font, weight, style = 'normal', lineRatio = 1.25 }) {
  let size = startSize;
  for (; size >= minSize; size -= 2) {
    ctx.font = `${style} ${weight} ${size}px ${font}`;
    const lines = wrapAll(ctx, text, maxWidth);
    if (lines.length <= maxLines) {
      return { lines, size, lineHeight: Math.round(size * lineRatio) };
    }
  }
  size = minSize;
  ctx.font = `${style} ${weight} ${size}px ${font}`;
  let lines = wrapAll(ctx, text, maxWidth);
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = ellipsize(ctx, lines[maxLines - 1], maxWidth);
  }
  return { lines, size, lineHeight: Math.round(size * lineRatio) };
}

function fitSingle(ctx, text, { maxWidth, startSize, minSize, font, weight, style = 'normal' }) {
  let size = startSize;
  for (; size >= minSize; size -= 1) {
    ctx.font = `${style} ${weight} ${size}px ${font}`;
    if (ctx.measureText(text).width <= maxWidth) break;
  }
  const finalSize = Math.max(minSize, size);
  ctx.font = `${style} ${weight} ${finalSize}px ${font}`;
  return { text: ctx.measureText(text).width <= maxWidth ? text : ellipsize(ctx, text, maxWidth), size: finalSize };
}

function drawTracked(ctx, text, centerX, baselineY, spacing) {
  const chars = Array.from(text);
  const widths = chars.map(ch => ctx.measureText(ch).width);
  const total = widths.reduce((sum, width) => sum + width, 0) + spacing * Math.max(0, chars.length - 1);
  let x = centerX - total / 2;
  ctx.save();
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i += 1) {
    ctx.fillText(chars[i], x, baselineY);
    x += widths[i] + spacing;
  }
  ctx.restore();
  return total;
}

/* --------------------------------------------------------------- background -- */

function drawSnowDots(ctx, rand, count, color, maxAlpha) {
  for (let i = 0; i < count; i += 1) {
    const x = 30 + rand() * (CARD_W - 60);
    const y = 30 + rand() * (CARD_H - 60);
    const r = 0.9 + rand() * 2.6;
    const alpha = 0.12 + rand() * (maxAlpha - 0.12);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawDrifts(ctx, rand, colorA, colorB) {
  ctx.save();
  ctx.fillStyle = colorA;
  ctx.beginPath();
  ctx.moveTo(20, 1280);
  ctx.bezierCurveTo(240, 1200, 420, 1260, 640, 1226);
  ctx.bezierCurveTo(820, 1198, 960, 1232, 1060, 1206);
  ctx.lineTo(1060, 1330);
  ctx.lineTo(20, 1330);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = colorB;
  ctx.beginPath();
  ctx.moveTo(20, 1312);
  ctx.bezierCurveTo(260, 1254, 520, 1302, 780, 1270);
  ctx.bezierCurveTo(920, 1252, 1000, 1276, 1060, 1264);
  ctx.lineTo(1060, 1330);
  ctx.lineTo(20, 1330);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  void rand;
}

function drawAuroraTheme(ctx, palette, rand) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const glows = [
    [180, 90, 480, palette.glowA, 0.26],
    [930, 150, 520, palette.glowB, 0.22],
    [540, 1320, 560, palette.glowC, 0.14],
  ];
  for (const [x, y, r, color, alpha] of glows) {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CARD_W, CARD_H);
  }
  const ribbons = [
    [170, 120, 58, palette.glowA, palette.glowB, 0.30, 0.2],
    [250, 96, 48, palette.glowB, palette.glowA, 0.24, 1.1],
    [330, 76, 36, palette.glowA, palette.glowC, 0.20, 2.2],
  ];
  for (const [y, amp, thick, top, bottom, alpha, phase] of ribbons) {
    const grad = ctx.createLinearGradient(0, y - amp, 1080, y + amp + thick);
    grad.addColorStop(0, top);
    grad.addColorStop(1, bottom);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-40, y + Math.sin(phase) * amp);
    ctx.bezierCurveTo(240, y - amp, 430, y + amp * 0.9, 700, y - amp * 0.4);
    ctx.bezierCurveTo(880, y - amp * 1.1, 990, y + amp * 0.5, 1120, y - amp * 0.2);
    ctx.lineTo(1120, y - amp * 0.2 + thick);
    ctx.bezierCurveTo(990, y + amp * 0.5 + thick, 880, y - amp * 1.1 + thick, 700, y - amp * 0.4 + thick);
    ctx.bezierCurveTo(430, y + amp * 0.9 + thick, 240, y - amp + thick, -40, y + Math.sin(phase) * amp + thick);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  drawSnowDots(ctx, rand, 74, '#ffffff', 0.72);
  for (let i = 0; i < 12; i += 1) {
    drawSparkle(ctx, 70 + rand() * 940, 70 + rand() * 420, 5 + rand() * 9, i % 2 ? palette.glowA : '#fff5d8', 0.35 + rand() * 0.45);
  }
  drawDrifts(ctx, rand, 'rgba(214,246,255,0.10)', 'rgba(214,246,255,0.14)');
}

function drawCozyTheme(ctx, palette, rand) {
  ctx.save();
  const glow = ctx.createRadialGradient(540, 60, 0, 540, 60, 760);
  glow.addColorStop(0, 'rgba(255,204,130,0.42)');
  glow.addColorStop(0.55, 'rgba(255,150,90,0.16)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  for (let i = 0; i < 26; i += 1) {
    const x = 50 + rand() * 980;
    const y = 60 + rand() * 1200;
    const r = 8 + rand() * 30;
    const bokeh = ctx.createRadialGradient(x, y, 0, x, y, r);
    bokeh.addColorStop(0, i % 3 === 0 ? 'rgba(255,220,160,0.42)' : 'rgba(255,170,110,0.30)');
    bokeh.addColorStop(1, 'rgba(255,170,110,0)');
    ctx.fillStyle = bokeh;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Warm string lights across the top.
  const bulbs = 11;
  const start = { x: 92, y: 78 };
  const ctrl = { x: 540, y: 132 };
  const end = { x: 988, y: 78 };
  ctx.save();
  ctx.strokeStyle = 'rgba(255,225,180,0.42)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.quadraticCurveTo(ctrl.x, ctrl.y, end.x, end.y);
  ctx.stroke();
  const bulbColors = ['#ffd98f', '#ffb3c7', '#fff3d2', '#ffc46b'];
  for (let i = 0; i < bulbs; i += 1) {
    const t = (i + 0.5) / bulbs;
    const inv = 1 - t;
    const x = inv * inv * start.x + 2 * inv * t * ctrl.x + t * t * end.x;
    const y = inv * inv * start.y + 2 * inv * t * ctrl.y + t * t * end.y + 12;
    const color = bulbColors[i % bulbColors.length];
    const halo = ctx.createRadialGradient(x, y, 0, x, y, 34);
    halo.addColorStop(0, 'rgba(255,224,160,0.55)');
    halo.addColorStop(1, 'rgba(255,180,100,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, 7.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Soft pine silhouettes in the bottom corners.
  const pine = (baseX, baseY, scale, alpha) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#260812';
    for (let layer = 0; layer < 3; layer += 1) {
      const width = (92 - layer * 20) * scale;
      const top = baseY - (layer + 1) * 74 * scale;
      const bottom = baseY - layer * 62 * scale;
      ctx.beginPath();
      ctx.moveTo(baseX, top);
      ctx.lineTo(baseX + width, bottom);
      ctx.lineTo(baseX - width, bottom);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };
  pine(104, 1316, 1.15, 0.38);
  pine(978, 1316, 1.3, 0.36);
  pine(192, 1322, 0.72, 0.26);
  drawSnowDots(ctx, rand, 48, '#ffe8d2', 0.55);
  drawDrifts(ctx, rand, 'rgba(255,224,190,0.14)', 'rgba(255,236,214,0.18)');
  ctx.restore();
}

function drawMidnightTheme(ctx, palette, rand) {
  ctx.save();
  // Large moon with halo.
  const mx = 846;
  const my = 210;
  const halo = ctx.createRadialGradient(mx, my, 30, mx, my, 360);
  halo.addColorStop(0, 'rgba(224,236,255,0.42)');
  halo.addColorStop(0.45, 'rgba(150,184,255,0.16)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(mx - 380, my - 380, 760, 760);
  const moon = ctx.createRadialGradient(mx - 34, my - 40, 8, mx, my, 112);
  moon.addColorStop(0, '#ffffff');
  moon.addColorStop(0.62, '#e6efff');
  moon.addColorStop(1, '#b9cdf5');
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(mx, my, 104, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(130,158,214,0.16)';
  for (const [dx, dy, r] of [[-34, -18, 20], [28, 26, 26], [-8, 52, 13], [44, -34, 11], [-52, 38, 9]]) {
    ctx.beginPath();
    ctx.arc(mx + dx, my + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Twinkling stars.
  drawSnowDots(ctx, rand, 110, '#eaf2ff', 0.86);
  for (let i = 0; i < 14; i += 1) {
    const x = 60 + rand() * 960;
    const y = 60 + rand() * 700;
    if (Math.hypot(x - mx, y - my) < 150) continue;
    drawSparkle(ctx, x, y, 6 + rand() * 11, i % 3 === 0 ? palette.glowC : '#eef4ff', 0.45 + rand() * 0.45);
  }
  // Faint constellation in the upper-left sky.
  ctx.save();
  ctx.strokeStyle = 'rgba(200,220,255,0.24)';
  ctx.lineWidth = 2;
  const stars = [[104, 236], [168, 196], [226, 244], [284, 208], [332, 262]];
  ctx.beginPath();
  stars.forEach(([x, y], index) => (index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  for (const [x, y] of stars) drawSparkle(ctx, x, y, 7, '#ffffff', 0.75);
  ctx.restore();
  ctx.restore();
  drawDrifts(ctx, rand, 'rgba(188,212,255,0.12)', 'rgba(210,228,255,0.16)');
}

/* ---------------------------------------------------------------- snowman -- */

function drawPlaceholderSnowman(ctx, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  // Snow mound
  const mound = ctx.createRadialGradient(0, 112, 10, 0, 112, 200);
  mound.addColorStop(0, 'rgba(255,255,255,0.55)');
  mound.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = mound;
  ctx.beginPath();
  ctx.ellipse(0, 112, 200, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  const sphere = (y, r) => {
    const grad = ctx.createRadialGradient(-r * 0.32, y - r * 0.4, r * 0.12, 0, y, r * 1.08);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.62, '#e6f3ff');
    grad.addColorStop(1, '#b3d2ef');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,52,86,0.20)';
    ctx.lineWidth = 2;
    ctx.stroke();
  };
  sphere(88, 78);
  sphere(8, 56);
  sphere(-62, 42);
  // Twig arms
  ctx.strokeStyle = '#5a3420';
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 48, 4);
    ctx.lineTo(side * 112, -26);
    ctx.moveTo(side * 88, -17);
    ctx.lineTo(side * 104, -52);
    ctx.stroke();
  }
  // Eyes, carrot nose, smile, buttons
  ctx.fillStyle = '#18222e';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * 14, -70, 4.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#f28b2c';
  ctx.beginPath();
  ctx.moveTo(0, -60);
  ctx.lineTo(30, -55);
  ctx.lineTo(0, -51);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#18222e';
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.arc(i * 7, -44 + i * i * 1.1, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const y of [0, 24, 48]) {
    ctx.beginPath();
    ctx.arc(0, y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Top hat with gold band
  ctx.fillStyle = '#1a2234';
  ctx.fillRect(-33, -142, 66, 42);
  fillRounded(ctx, -52, -108, 104, 13, 6, '#1a2234');
  ctx.fillStyle = '#ffd98f';
  ctx.fillRect(-33, -112, 66, 9);
  // Tiny holly on the band
  ctx.fillStyle = '#2f8f62';
  ctx.beginPath();
  ctx.ellipse(24, -113, 10, 5, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0445a';
  ctx.beginPath();
  ctx.arc(30, -111, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHero(ctx, palette, image, rand) {
  const x = 88;
  const y = 356;
  const w = 904;
  const h = 540;
  const radius = 40;
  // Cream frame with deep shadow.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetY = 20;
  fillRounded(ctx, x, y, w, h, radius, palette.frame);
  ctx.restore();
  const edge = ctx.createLinearGradient(x, y, x + w, y + h);
  edge.addColorStop(0, palette.frameEdge[0]);
  edge.addColorStop(0.5, palette.frameEdge[1]);
  edge.addColorStop(1, palette.frameEdge[2]);
  strokeRounded(ctx, x + 1.5, y + 1.5, w - 3, h - 3, radius, edge, 5);
  strokeRounded(ctx, x + 9, y + 9, w - 18, h - 18, radius - 8, 'rgba(108,73,24,0.22)', 1.5);

  // Inner window
  const pad = 20;
  const ix = x + pad;
  const iy = y + pad;
  const iw = w - pad * 2;
  const ih = h - pad * 2;
  const ir = radius - 12;
  ctx.save();
  roundedPath(ctx, ix, iy, iw, ih, ir);
  ctx.clip();
  const windowGrad = ctx.createLinearGradient(ix, iy, ix + iw * 0.4, iy + ih);
  windowGrad.addColorStop(0, palette.window[0]);
  windowGrad.addColorStop(0.58, palette.window[1]);
  windowGrad.addColorStop(1, palette.window[2]);
  ctx.fillStyle = windowGrad;
  ctx.fillRect(ix, iy, iw, ih);
  const size = imageSize(image, ctx);
  let drew = false;
  if (size) {
    try {
      const scale = Math.min(iw / size.w, ih / size.h);
      const dw = size.w * scale;
      const dh = size.h * scale;
      const dx = ix + (iw - dw) / 2;
      const dy = iy + (ih - dh) / 2;
      ctx.drawImage(image, dx, dy, dw, dh);
      drew = true;
    } catch { drew = false; }
  }
  if (!drew) {
    // Soft backdrop and snowman placeholder.
    const glow = ctx.createRadialGradient(ix + iw / 2, iy + ih * 0.45, 30, ix + iw / 2, iy + ih * 0.45, iw * 0.55);
    glow.addColorStop(0, 'rgba(140,233,213,0.28)');
    glow.addColorStop(0.6, 'rgba(157,134,255,0.12)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(ix, iy, iw, ih);
    for (let i = 0; i < 34; i += 1) {
      ctx.save();
      ctx.globalAlpha = 0.25 + rand() * 0.55;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ix + rand() * iw, iy + rand() * ih, 1.2 + rand() * 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    const scale = Math.min(iw / 480, ih / 340);
    drawPlaceholderSnowman(ctx, ix + iw / 2, iy + ih / 2 + 22 * scale, scale);
  }
  // Gentle bottom vignette so the frame feels glassy.
  const vignette = ctx.createLinearGradient(0, iy + ih * 0.68, 0, iy + ih);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = vignette;
  ctx.fillRect(ix, iy, iw, ih);
  ctx.restore();
  strokeRounded(ctx, ix, iy, iw, ih, ir, 'rgba(255,230,179,0.62)', 2.5);

  // Gold corner sparkles
  for (const [cx, cy] of [[x + 4, y + 4], [x + w - 4, y + 4], [x + 4, y + h - 4], [x + w - 4, y + h - 4]]) {
    drawSparkle(ctx, cx, cy, 15, palette.frame, 0.95);
  }
}

/* ------------------------------------------------------------------- render -- */

export function renderSnowmanCard(canvas, options = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') return false;
  let ctx;
  try {
    canvas.width = CARD_W;
    canvas.height = CARD_H;
    ctx = canvas.getContext('2d');
  } catch { return false; }
  if (!ctx) return false;
  try {
    const input = options && typeof options === 'object' ? options : {};
    const prefs = normalizeCardPrefs(input);
    const palette = THEMES[prefs.theme];
    const subtitle = cleanText(input.subtitle, 110, '');
    const dateText = cleanText(input.dateText, 28, 'Noël 2026');
    const unlockedTotalRaw = Number(input.unlockedTotal);
    const unlockedCountRaw = Number(input.unlockedCount);
    const unlockedTotal = Number.isFinite(unlockedTotalRaw) && unlockedTotalRaw > 0 ? Math.floor(unlockedTotalRaw) : 0;
    const unlockedCount = unlockedTotal && Number.isFinite(unlockedCountRaw) && unlockedCountRaw >= 0
      ? Math.min(unlockedTotal, Math.floor(unlockedCountRaw))
      : 0;
    const rand = mulberry32(prefs.theme === 'cozy' ? 0xC0F2 : prefs.theme === 'midnight' ? 0x3D17 : 0xA0F1);

    ctx.save();
    ctx.clearRect(0, 0, CARD_W, CARD_H);
    // Card silhouette with soft outer shadow.
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 12;
    fillRounded(ctx, 20, 20, CARD_W - 40, CARD_H - 40, 52, '#000000');
    ctx.restore();
    ctx.save();
    roundedPath(ctx, 20, 20, CARD_W - 40, CARD_H - 40, 52);
    ctx.clip();
    const bg = ctx.createLinearGradient(0, 0, CARD_W * 0.55, CARD_H);
    bg.addColorStop(0, palette.bg[0]);
    bg.addColorStop(0.56, palette.bg[1]);
    bg.addColorStop(1, palette.bg[2]);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CARD_W, CARD_H);
    if (prefs.theme === 'cozy') drawCozyTheme(ctx, palette, rand);
    else if (prefs.theme === 'midnight') drawMidnightTheme(ctx, palette, rand);
    else drawAuroraTheme(ctx, palette, rand);
    ctx.restore();

    // Double gold border
    const border = ctx.createLinearGradient(20, 20, CARD_W - 20, CARD_H - 20);
    border.addColorStop(0, 'rgba(255,236,190,0.85)');
    border.addColorStop(0.5, 'rgba(214,168,96,0.6)');
    border.addColorStop(1, 'rgba(255,240,205,0.8)');
    strokeRounded(ctx, 34, 34, CARD_W - 68, CARD_H - 68, 42, border, 2.5);
    strokeRounded(ctx, 48, 48, CARD_W - 96, CARD_H - 96, 32, 'rgba(255,236,196,0.28)', 1.5);

    const centerX = CARD_W / 2;

    // Eyebrow with rules and diamond ornaments
    ctx.save();
    ctx.font = `600 26px ${SANS}`;
    ctx.fillStyle = palette.eyebrow;
    ctx.textBaseline = 'alphabetic';
    const eyebrow = 'KỶ NIỆM MÙA NOEL';
    const eyebrowWidth = drawTracked(ctx, eyebrow, centerX, 128, 6.5);
    const ruleY = 118;
    const gap = eyebrowWidth / 2 + 34;
    ctx.strokeStyle = palette.eyebrow;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 2;
    for (const side of [-1, 1]) {
      const inner = centerX + side * gap;
      const outer = centerX + side * (gap + 96);
      ctx.beginPath();
      ctx.moveTo(inner, ruleY);
      ctx.lineTo(outer, ruleY);
      ctx.stroke();
      drawSparkle(ctx, outer, ruleY, 8, palette.accent, 0.85);
    }
    ctx.restore();

    // Title (Pattaya, auto wrap/shrink, vertically centered in its band)
    const titleLayout = fitWrapped(ctx, prefs.title, {
      maxWidth: 900, maxLines: 2, startSize: 88, minSize: 46, font: SERIF, weight: 400, lineRatio: 1.04,
    });
    const titleBlockHeight = titleLayout.lineHeight * titleLayout.lines.length;
    const titleTop = 166 + Math.max(0, (176 - titleBlockHeight) / 2);
    ctx.save();
    ctx.font = `400 ${titleLayout.size}px ${SERIF}`;
    ctx.fillStyle = palette.title;
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 5;
    titleLayout.lines.forEach((line, index) => {
      const baseline = titleTop + titleLayout.size * 0.82 + index * titleLayout.lineHeight;
      ctx.fillText(line, centerX, baseline);
    });
    ctx.restore();

    // Hero frame (snowman snapshot or placeholder)
    drawHero(ctx, palette, input.snowman, rand);

    // Note (Be Vietnam Pro, centered, auto wrap/shrink)
    const noteLayout = fitWrapped(ctx, prefs.note, {
      maxWidth: 860, maxLines: 3, startSize: 33, minSize: 23, font: SANS, weight: 500, lineRatio: 1.38,
    });
    const noteTop = 930;
    ctx.save();
    ctx.font = `500 ${noteLayout.size}px ${SANS}`;
    ctx.fillStyle = palette.note;
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    noteLayout.lines.forEach((line, index) => {
      const baseline = noteTop + noteLayout.size * 0.86 + index * noteLayout.lineHeight;
      ctx.fillText(line, centerX, baseline);
    });
    ctx.restore();
    const noteBottom = noteTop + noteLayout.lineHeight * noteLayout.lines.length;

    // Subtitle caption (config summary), single line
    if (subtitle) {
      const subLayout = fitSingle(ctx, subtitle, { maxWidth: 860, startSize: 22, minSize: 16, font: SANS, weight: 500 });
      ctx.save();
      ctx.font = `500 ${subLayout.size}px ${SANS}`;
      ctx.fillStyle = palette.sub;
      ctx.textAlign = 'center';
      ctx.globalAlpha = 0.95;
      ctx.fillText(subLayout.text, centerX, Math.min(noteBottom + 42, 1122));
      ctx.restore();
    }

    // Footer divider
    ctx.save();
    ctx.strokeStyle = palette.accent;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(126, 1168);
    ctx.lineTo(CARD_W - 126, 1168);
    ctx.stroke();
    drawSparkle(ctx, centerX, 1168, 9, palette.accent, 0.75);
    ctx.restore();

    // Footer: date on the left, collection pill on the right
    const footerBaseline = 1246;
    ctx.save();
    ctx.font = `600 27px ${SANS}`;
    ctx.fillStyle = palette.footer;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(dateText, 96, footerBaseline);
    ctx.restore();

    if (unlockedTotal) {
      const label = `Bộ sưu tập ${unlockedCount}/${unlockedTotal}`;
      ctx.save();
      ctx.font = `600 23px ${SANS}`;
      const textWidth = ctx.measureText(label).width;
      const pillW = Math.ceil(textWidth + 50);
      const pillH = 48;
      const pillX = CARD_W - 96 - pillW;
      const pillY = footerBaseline - 34;
      fillRounded(ctx, pillX, pillY, pillW, pillH, pillH / 2, palette.pill);
      strokeRounded(ctx, pillX, pillY, pillW, pillH, pillH / 2, palette.accent, 2);
      drawSparkle(ctx, pillX + 20, pillY + pillH / 2, 9, palette.accent, 0.95);
      ctx.fillStyle = palette.accent;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, pillX + 36, pillY + pillH / 2 + 1);
      ctx.restore();
    }

    ctx.restore();
    return true;
  } catch {
    return false;
  }
}
