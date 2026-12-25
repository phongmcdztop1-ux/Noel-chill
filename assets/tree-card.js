// Card kỷ niệm cây thông Noël — Canvas2D 1080×1350, ba tông màu, tự vẽ 100%.
// Không tải ảnh/font ngoài; dùng font đã đóng gói trong assets/fonts.
// Xuất các hàm thuần để kiểm tra bằng Node; phần DOM chỉ chạy khi có document.

const STORAGE_KEY = 'noel-tree-card-v1';
export const CARD_THEMES = ['aurora', 'cocoa', 'midnight'];
export const CARD_THEME_LABELS = { aurora: 'Cực quang', cocoa: 'Ca cao', midnight: 'Đêm sao' };

const THEMES = {
  aurora: {
    outer: ['#071a22', '#10383f', '#1c5052'],
    paper: '#f8f0df', paperBright: '#fffaf0', ink: '#22352e', muted: '#5f6f65', line: '#d8c59f',
    accent: '#b4762c', accentSoft: '#f1d9a9', rose: '#c95f82', sky: ['#12303f', '#285364', '#4d7377'],
    snow: '#eef8f4', tree: ['#123d33', '#1f5a45', '#2f7656', '#4d956a'],
    light: ['#ffe7a8', '#ffb7d1', '#a9f0de'], spark: '#ffe3a6',
  },
  cocoa: {
    outer: ['#1c0f0c', '#3a1f18', '#5d3425'],
    paper: '#f9ecd8', paperBright: '#fff6e8', ink: '#3a271f', muted: '#7d6658', line: '#e0c19b',
    accent: '#b05a2c', accentSoft: '#f5d3a8', rose: '#c65d62', sky: ['#42251d', '#7a4632', '#c58154'],
    snow: '#fff2de', tree: ['#1d3c2c', '#2f5a3d', '#477751', '#6d9b67'],
    light: ['#ffe3a2', '#ffbe96', '#fff0cf'], spark: '#ffdca0',
  },
  midnight: {
    outer: ['#090f25', '#182454', '#38356e'],
    paper: '#f1efff', paperBright: '#fbf9ff', ink: '#1e2142', muted: '#5e6389', line: '#c9c6e8',
    accent: '#7557b8', accentSoft: '#ded3ff', rose: '#d06498', sky: ['#0e1739', '#27356e', '#5d5b9e'],
    snow: '#f2f5ff', tree: ['#123a44', '#1d5c63', '#2f7f80', '#5aa7a0'],
    light: ['#fff0b8', '#b8d9ff', '#ffc1e0'], spark: '#fff1c2',
  },
};

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const num = (raw, fallback, lo, hi) => {
  const n = Number(raw);
  return Number.isFinite(n) ? clamp(n, lo, hi) : fallback;
};

function safeDecode(raw) {
  try { return decodeURIComponent(raw || ''); } catch { return raw || ''; }
}

export function parseTreeDesign(raw) {
  const parts = String(raw || '').split('~');
  const valid = parts.length >= 14 && (parts[0] === 'tree-v2' || parts[0] === 'tree-v1');
  const p = valid ? parts : [];
  const winterAt = p.indexOf('winter');
  const winter = winterAt >= 0;
  const name = p[13] ? safeDecode(p[13]).trim() : '';
  return {
    valid,
    raw: String(raw || ''),
    version: p[0] || '',
    shape: num(p[1], 0, 0, 12),
    foliage: num(p[2], 1, 0, 6),
    density: num(p[3], 78, 20, 100),
    lights: num(p[4], 0, 0, 6),
    lightMotion: num(p[5], 0, 0, 4),
    brightness: num(p[6], 80, 40, 100),
    ornaments: num(p[7], 0, 0, 12),
    ornamentCount: num(p[8], 32, 0, 80),
    garland: num(p[9], 0, 0, 3),
    topper: num(p[10], 0, 0, 8),
    base: num(p[11], 0, 0, 6),
    snow: p[12] !== '0',
    name: name || 'Cây thông của bạn',
    species: num(p[14], 0, 0, 30),
    theme: winter && winterAt + 1 < p.length ? num(p[winterAt + 1], 0, 0, 7) : 0,
    accents: winter && winterAt + 2 < p.length ? num(p[winterAt + 2], 3, 0, 20) : 3,
    frost: winter && p[winterAt + 3] === '1',
    skirt: winter && winterAt + 4 < p.length ? num(p[winterAt + 4], 1, 0, 5) : 1,
  };
}

export function scoreTreeCard(design) {
  const d = design || {};
  let score = 62;
  if (d.theme > 0 || d.frost) score += 4;
  if (d.frost) score += 3;
  if (d.snow) score += 3;
  if (d.garland > 0) score += 4;
  if (d.ornaments > 0 || d.ornamentCount > 0) score += 4;
  if (d.topper > 1) score += 3;
  if (d.base > 0 || d.skirt > 0) score += 2;
  if (d.lights > 0) score += 4;
  if (d.shape > 0) score += 3;
  if (d.species > 0) score += 3;
  if (d.accents > 0) score += 2;
  if (d.density >= 85) score += 2;
  score = clamp(Math.round(score), 60, 100);
  const rank = score >= 95 ? 'S' : score >= 86 ? 'A' : score >= 78 ? 'B' : score >= 70 ? 'C' : 'D';
  const serial = `NOEL-TREE-${fnv1a(`${d.raw || ''}|${d.name || ''}|${d.shape || 0}|${d.species || 0}`).slice(0, 6).toUpperCase()}`;
  return { score, rank, serial, breakdown: [['Phối cây', clamp(Math.round((d.shape || 0) * 2 + (d.foliage || 0) + (d.density || 70) / 20), 0, 25)], ['Trang trí', clamp(Math.round((d.ornaments || 0) * 2 + (d.garland || 0) * 2 + (d.topper || 0)), 0, 25)], ['Ánh sáng', clamp(Math.round((d.lights || 0) * 3 + (d.snow ? 6 : 0) + (d.frost ? 8 : 0)), 0, 25)], ['Kỷ niệm', clamp(Math.round(12 + (d.theme || 0) * 2 + (d.accents || 0)), 0, 25)]] };
}

function fnv1a(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export function normalizeCardPrefs(saved, design) {
  const s = saved && typeof saved === 'object' ? saved : {};
  return {
    title: typeof s.title === 'string' && s.title.trim() ? s.title.slice(0, 40) : (design?.name || 'Cây thông của bạn').slice(0, 40),
    note: typeof s.note === 'string' ? s.note.slice(0, 90) : 'Một mùa đông thật ấm, gửi bạn từ Tiny.',
    theme: CARD_THEMES.includes(s.theme) ? s.theme : 'aurora',
  };
}

export function loadCardPrefs(design) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return normalizeCardPrefs(raw ? JSON.parse(raw) : null, design);
  } catch {
    return normalizeCardPrefs(null, design);
  }
}

export function saveCardPrefs(prefs) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)); return true; } catch { return false; }
}

function rounded(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fitText(ctx, text, maxWidth, size, template, minSize = 22) {
  let s = size;
  while (s > minSize) {
    ctx.font = template.replace('{s}', String(s));
    if (ctx.measureText(text).width <= maxWidth) break;
    s -= 2;
  }
  ctx.font = template.replace('{s}', String(s));
  return s;
}

function wrapLines(ctx, text, maxWidth, maxLines) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    let last = kept[maxLines - 1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
    kept[maxLines - 1] = `${last}…`;
    return kept;
  }
  return lines;
}

function drawStar(ctx, cx, cy, outer, inner, points, color) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + i * Math.PI / points;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function palette(design, prefs) {
  const base = THEMES[prefs.theme] || THEMES.aurora;
  const variant = (design.theme || 0) % 3;
  const tree = variant === 1
    ? [...base.tree].reverse()
    : variant === 2
      ? [base.tree[0], base.tree[2], base.tree[1], base.tree[3]]
      : base.tree;
  return { ...base, tree, accent: design.frost ? '#8fd9d0' : base.accent };
}

export function renderTreeCard(canvas, design, prefs, dateLabel) {
  if (!canvas || typeof canvas.getContext !== 'function') return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const W = 1080;
  const H = 1350;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const d = design?.valid ? design : parseTreeDesign(design?.raw || '');
  const p = normalizeCardPrefs(prefs, d);
  const col = palette(d, p);
  const result = scoreTreeCard(d);
  const rng = (() => { let state = parseInt(result.serial.slice(-6), 16) || 1234567; return () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; }; })();

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);

  // Nền ngoài: gradient đêm + sao lấm tấm.
  const outer = ctx.createLinearGradient(0, 0, W, H);
  outer.addColorStop(0, col.outer[0]);
  outer.addColorStop(0.55, col.outer[1]);
  outer.addColorStop(1, col.outer[2]);
  ctx.fillStyle = outer;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) {
    const x = rng() * W;
    const y = rng() * H;
    const r = 1 + rng() * 2.2;
    ctx.fillStyle = `rgba(255, 244, 214, ${(0.2 + rng() * 0.45).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tờ giấy polaroid.
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, .36)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetY = 24;
  ctx.fillStyle = col.paper;
  rounded(ctx, 70, 64, 940, 1222, 38);
  ctx.fill();
  ctx.restore();
  const paper = ctx.createLinearGradient(70, 64, 1010, 1286);
  paper.addColorStop(0, col.paperBright);
  paper.addColorStop(0.5, col.paper);
  paper.addColorStop(1, col.paper);
  ctx.fillStyle = paper;
  rounded(ctx, 70, 64, 940, 1222, 38);
  ctx.fill();
  ctx.strokeStyle = `${col.line}aa`;
  ctx.lineWidth = 2;
  rounded(ctx, 84, 78, 912, 1194, 30);
  ctx.stroke();

  // Hạt giấy nhẹ.
  for (let i = 0; i < 180; i++) {
    ctx.fillStyle = `rgba(80, 60, 40, ${(0.015 + rng() * 0.035).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(90 + rng() * 900, 80 + rng() * 1190, 0.8 + rng() * 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Băng dính washi hai góc.
  ctx.save();
  ctx.translate(150, 82);
  ctx.rotate(-0.42);
  ctx.fillStyle = 'rgba(227, 189, 124, .72)';
  ctx.fillRect(-54, -15, 108, 30);
  ctx.fillStyle = 'rgba(255, 255, 255, .3)';
  for (let i = -44; i < 48; i += 16) ctx.fillRect(i, -15, 5, 30);
  ctx.restore();
  ctx.save();
  ctx.translate(928, 1260);
  ctx.rotate(-0.36);
  ctx.fillStyle = 'rgba(201, 95, 130, .58)';
  ctx.fillRect(-48, -13, 96, 26);
  ctx.restore();

  // Tiêu đề card.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = col.muted;
  ctx.font = '600 23px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText('NOËL · KỶ NIỆM CÂY THÔNG', 540, 138);
  ctx.fillStyle = col.ink;
  fitText(ctx, p.title, 790, 62, '700 {s}px "Playfair Display", "Be Vietnam Pro", Georgia, serif', 32);
  ctx.fillText(p.title, 540, 214);
  ctx.fillStyle = col.accent;
  ctx.font = '600 23px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(`CÂY THÔNG CỦA BẠN · ${dateLabel || new Date().toLocaleDateString('vi-VN')}`, 540, 262);

  // Khung cảnh trong tranh.
  ctx.save();
  rounded(ctx, 118, 296, 844, 640, 28);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, 296, 0, 936);
  sky.addColorStop(0, col.sky[0]);
  sky.addColorStop(0.55, col.sky[1]);
  sky.addColorStop(1, col.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(118, 296, 844, 640);

  // Cực quang / mây đêm.
  for (let band = 0; band < 3; band++) {
    const g = ctx.createRadialGradient(250 + band * 220, 410 + band * 26, 10, 250 + band * 220, 410 + band * 26, 250);
    const tint = band === 0 ? '140, 233, 213' : band === 1 ? '255, 190, 220' : '246, 200, 121';
    g.addColorStop(0, `rgba(${tint}, ${0.26 - band * 0.05})`);
    g.addColorStop(1, `rgba(${tint}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(240 + band * 270, 420 + (band % 2) * 22, 290, 105, -0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  // Trăng.
  ctx.fillStyle = 'rgba(255, 247, 223, .92)';
  ctx.beginPath();
  ctx.arc(838, 388, 43, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 247, 223, .15)';
  ctx.beginPath();
  ctx.arc(838, 388, 66, 0, Math.PI * 2);
  ctx.fill();
  // Sao nhỏ.
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = `rgba(255, 247, 225, ${(0.3 + rng() * 0.5).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(140 + rng() * 800, 315 + rng() * 200, 1.2 + rng() * 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Đồi tuyết.
  const snowGroup = 0.85 + (d.snow ? 0.15 : 0);
  ctx.fillStyle = col.snow;
  ctx.globalAlpha = 0.88 * snowGroup;
  ctx.beginPath();
  ctx.moveTo(118, 936);
  ctx.quadraticCurveTo(290, 842, 520, 900);
  ctx.quadraticCurveTo(760, 826, 962, 906);
  ctx.lineTo(962, 936);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Bóng cây.
  ctx.fillStyle = 'rgba(6, 22, 25, .3)';
  ctx.beginPath();
  ctx.ellipse(540, 890, 232, 36, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cây thông: 5 tầng lá.
  const shapeFactor = clamp(1.08 - d.shape * 0.045, 0.7, 1.16);
  const density = clamp(d.density / 80, 0.65, 1.25);
  const levels = 5;
  const topY = 380;
  const bottomY = 862;
  const maxWidth = 252 * shapeFactor * (0.88 + density * 0.1);
  ctx.fillStyle = '#5a3b2a';
  rounded(ctx, 516, 824, 48, 66, 10);
  ctx.fill();
  // Chậu / váy gốc cây.
  const baseColor = ['#7c4c34', '#b98a54', '#6b6f8d', '#c9858e', '#8b6a4b', '#d8b26e', '#8e5d7a'][d.base % 7] || '#7c4c34';
  ctx.fillStyle = baseColor;
  rounded(ctx, 452, 856, 176, 44, 16);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, .22)';
  rounded(ctx, 470, 862, 44, 12, 6);
  ctx.fill();
  if (d.skirt > 0) {
    ctx.fillStyle = d.skirt % 2 === 0 ? 'rgba(201, 95, 130, .85)' : 'rgba(227, 189, 124, .85)';
    ctx.beginPath();
    ctx.ellipse(540, 888, 176, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tiers = [];
  for (let i = 0; i < levels; i++) {
    const t = i / (levels - 1); // 0 trên -> 1 dưới
    const tierTop = topY + (bottomY - topY) * (t * 0.78);
    const tierBottom = topY + (bottomY - topY) * (t * 0.9 + 0.24);
    const half = 62 + maxWidth * Math.pow(t + 0.14, 0.9);
    tiers.push({ tierTop, tierBottom, half, t });
  }
  tiers.forEach((tier, i) => {
    const green = col.tree[clamp(Math.floor(i / 2) + d.foliage % 2, 0, col.tree.length - 1)];
    ctx.fillStyle = green;
    ctx.beginPath();
    ctx.moveTo(540, tier.tierTop);
    ctx.quadraticCurveTo(540 - tier.half * 0.34, tier.tierTop + (tier.tierBottom - tier.tierTop) * 0.5, 540 - tier.half, tier.tierBottom);
    const teeth = 7;
    for (let k = 0; k <= teeth; k++) {
      const x = 540 - tier.half + (2 * tier.half) * (k / teeth);
      const y = tier.tierBottom + (k % 2 === 0 ? 13 : -7) + Math.sin(k * 1.3 + i) * 4;
      ctx.lineTo(x, y);
    }
    ctx.quadraticCurveTo(540 + tier.half * 0.34, tier.tierTop + (tier.tierBottom - tier.tierTop) * 0.5, 540, tier.tierTop);
    ctx.closePath();
    ctx.fill();
    // Lớp sáng / bóng.
    ctx.fillStyle = 'rgba(255, 255, 255, .11)';
    ctx.beginPath();
    ctx.moveTo(540, tier.tierTop + 10);
    ctx.quadraticCurveTo(540 - tier.half * 0.2, tier.tierTop + (tier.tierBottom - tier.tierTop) * 0.42, 540 - tier.half * 0.56, tier.tierBottom - 4);
    ctx.quadraticCurveTo(540 - tier.half * 0.16, tier.tierBottom - 26, 540, tier.tierTop + 10);
    ctx.fill();
    ctx.fillStyle = 'rgba(4, 24, 24, .24)';
    ctx.beginPath();
    ctx.moveTo(540, tier.tierTop + 8);
    ctx.quadraticCurveTo(540 + tier.half * 0.24, tier.tierTop + (tier.tierBottom - tier.tierTop) * 0.5, 540 + tier.half, tier.tierBottom);
    ctx.lineTo(540 + tier.half * 0.2, tier.tierBottom - 12);
    ctx.closePath();
    ctx.fill();
    // Tuyết phủ cành.
    if (d.snow || d.frost) {
      ctx.strokeStyle = col.snow;
      ctx.lineWidth = d.frost ? 7 : 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(540 - tier.half, tier.tierBottom - 2);
      for (let k = 1; k <= 6; k++) {
        const x = 540 - tier.half + (2 * tier.half) * (k / 6);
        const y = tier.tierBottom + (k % 2 === 0 ? 12 : -7);
        ctx.lineTo(x, y - 3);
      }
      ctx.stroke();
    }
  });

  // Dây kim tuyến.
  if (d.garland > 0) {
    ctx.strokeStyle = d.garland === 2 ? 'rgba(140, 233, 213, .9)' : d.garland === 3 ? 'rgba(255, 183, 209, .9)' : 'rgba(255, 223, 157, .92)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (let g = 0; g < 3; g++) {
      const y0 = 485 + g * 118;
      const half = 112 + g * 56;
      ctx.beginPath();
      for (let s = 0; s <= 24; s++) {
        const u = s / 24;
        const x = 540 - half + 2 * half * u;
        const y = y0 + Math.sin(u * Math.PI * 3) * 18 + u * 30;
        if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  // Đèn nhấp nháy.
  if (d.lights > 0) {
    const lightCount = 34;
    for (let i = 0; i < lightCount; i++) {
      const u = (i + 0.5) / lightCount;
      const level = u * levels;
      const tier = tiers[clamp(Math.floor(level), 0, levels - 1)];
      const inTier = clamp(level - Math.floor(level), 0.16, 0.9);
      const spread = tier.half * (0.25 + inTier * 0.72) * (i % 2 === 0 ? -1 : 1);
      const x = 540 + spread * 0.9;
      const y = tier.tierTop + (tier.tierBottom - tier.tierTop) * inTier;
      const color = col.light[i % col.light.length];
      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Đồ trang trí.
  const baubleCount = clamp(Math.round(d.ornamentCount / 2.2), 6, 28);
  const baubleColors = [col.rose, col.light[0], col.light[2], '#f7f1e7', col.light[1], col.accent];
  for (let i = 0; i < baubleCount; i++) {
    const u = (i + 0.6) / baubleCount;
    const level = clamp(u * levels, 0.3, levels - 0.15);
    const tier = tiers[clamp(Math.floor(level), 0, levels - 1)];
    const inTier = clamp((level - Math.floor(level)) * 0.82 + 0.12, 0.12, 0.86);
    const side = i % 2 === 0 ? -1 : 1;
    const spread = tier.half * (0.34 + inTier * 0.58) * side;
    const x = 540 + spread;
    const y = tier.tierTop + (tier.tierBottom - tier.tierTop) * inTier + 8;
    const kind = (i + d.ornaments) % 4;
    const color = baubleColors[(i + d.ornaments) % baubleColors.length];
    if (kind === 0) {
      // Quả cầu.
      const grad = ctx.createRadialGradient(x - 5, y - 6, 1, x, y, 16);
      grad.addColorStop(0, '#fffdf7');
      grad.addColorStop(0.28, color);
      grad.addColorStop(1, 'rgba(60, 30, 40, .82)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2dfb4';
      ctx.fillRect(x - 4, y - 19, 8, 7);
    } else if (kind === 1) {
      // Ngôi sao.
      drawStar(ctx, x, y, 15, 6.5, 5, color);
    } else if (kind === 2) {
      // Bông tuyết.
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      for (let a = 0; a < 6; a++) {
        const ang = a * Math.PI / 3;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(ang) * 14, y + Math.sin(ang) * 14);
        ctx.stroke();
      }
    } else {
      // Kẹo gậy.
      ctx.strokeStyle = color;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y + 16);
      ctx.lineTo(x, y - 4);
      ctx.arc(x + 8, y - 4, 8, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.75)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x - 4, y + 6);
      ctx.lineTo(x + 4, y + 1);
      ctx.stroke();
    }
  }

  // Ngôi sao / thiên thần đỉnh cây.
  if (d.topper === 2) {
    ctx.fillStyle = 'rgba(255, 255, 255, .45)';
    ctx.beginPath(); ctx.ellipse(492, 368, 28, 14, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(588, 368, 28, 14, 0.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.save();
  ctx.shadowColor = col.spark;
  ctx.shadowBlur = 28;
  drawStar(ctx, 540, topY - 16, 40, 17, 5, d.topper === 0 ? col.accent : '#ffd97a');
  ctx.restore();
  ctx.fillStyle = 'rgba(255, 255, 255, .82)';
  drawStar(ctx, 540, topY - 16, 19, 8, 5, 'rgba(255, 255, 255, .72)');

  // Tuyết rơi trong tranh.
  if (d.snow) {
    for (let i = 0; i < 34; i++) {
      ctx.fillStyle = `rgba(255, 252, 244, ${(0.3 + rng() * 0.5).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(128 + rng() * 824, 302 + rng() * 600, 1.4 + rng() * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Lấp lánh quanh cây.
  for (let i = 0; i < 12; i++) {
    const sx = 200 + rng() * 680;
    const sy = 360 + rng() * 480;
    ctx.strokeStyle = `rgba(255, 240, 196, ${(0.35 + rng() * 0.45).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx - 7, sy); ctx.lineTo(sx + 7, sy);
    ctx.moveTo(sx, sy - 7); ctx.lineTo(sx, sy + 7);
    ctx.stroke();
  }
  ctx.restore();

  // Viền tranh.
  rounded(ctx, 118, 296, 844, 640, 28);
  ctx.strokeStyle = `${col.line}dd`;
  ctx.lineWidth = 5;
  ctx.stroke();

  // Lời nhắn.
  ctx.textAlign = 'center';
  ctx.fillStyle = col.muted;
  ctx.font = '700 21px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText('LỜI NHẮN', 540, 990);
  ctx.fillStyle = col.ink;
  ctx.font = '500 31px "Be Vietnam Pro", system-ui, sans-serif';
  const noteLines = wrapLines(ctx, p.note, 800, 3);
  noteLines.forEach((line, i) => {
    ctx.fillStyle = i === 0 ? col.ink : col.muted;
    ctx.font = `${i === 0 ? '600' : '500'} 31px "Be Vietnam Pro", system-ui, sans-serif`;
    ctx.fillText(line, 540, 1038 + i * 46);
  });

  // Đường kẻ & chân card.
  ctx.strokeStyle = `${col.line}bb`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(170, 1174);
  ctx.lineTo(910, 1174);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = col.muted;
  ctx.font = '600 21px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(`SỐ HIỆU ${result.serial}`, 168, 1216);
  ctx.textAlign = 'right';
  ctx.fillText('NOËL · TINY & BẠN', 912, 1216);
  ctx.textAlign = 'center';
  ctx.fillStyle = col.accent;
  ctx.font = '600 24px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(`ĐIỂM ${result.score}/100 · HẠNG ${result.rank}`, 540, 1252);

  ctx.restore();

  canvas.dataset.theme = p.theme;
  canvas.dataset.serial = result.serial;
  canvas.dataset.score = String(result.score);
  canvas.dataset.rank = result.rank;
  canvas.dataset.shape = String(d.shape);
  canvas.dataset.species = String(d.species);
  return { design: d, prefs: p, ...result };
}

let dialog = null;
let trigger = null;
let current = null;
let busy = false;
let dialogObserver = null;

function ensureDialog() {
  if (dialog) return dialog;
  const el = document.createElement('dialog');
  el.id = 'tree-card-dialog';
  el.className = 'tree-card-dialog';
  el.setAttribute('aria-labelledby', 'tree-card-dialog-title');
  el.innerHTML = `
    <div class="tree-card-shell">
      <div class="tree-card-preview" id="tree-card-preview">
        <div class="tree-card-frame">
          <canvas id="tree-card-canvas" width="1080" height="1350" role="img" aria-label="Card kỷ niệm cây thông Noël của bạn"></canvas>
          <span class="tree-card-sheen" aria-hidden="true"></span>
          <span class="tree-card-sparkles" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</span>
        </div>
        <p class="tree-card-hint">Ảnh 1080 × 1350 · vẽ ngay trên máy, không tải lên mạng.</p>
      </div>
      <div class="tree-card-panel">
        <header class="tree-card-head">
          <div><p class="tree-card-eyebrow">KỶ NIỆM CÂY THÔNG</p><h2 id="tree-card-dialog-title">Card cây thông</h2></div>
          <button id="tree-card-close" class="tree-card-close" type="button" aria-label="Đóng card cây thông">×</button>
        </header>
        <p class="tree-card-lead">Chọn tông màu, viết một lời nhắn rồi lưu hoặc sao chép ảnh polaroid để gửi đi.</p>
        <div class="tree-card-field">
          <label for="tree-card-title-input">Tên cây / tiêu đề card</label>
          <input id="tree-card-title-input" type="text" maxlength="40" autocomplete="off" placeholder="Cây thông của bạn">
        </div>
        <div class="tree-card-field">
          <label for="tree-card-note-input">Lời nhắn</label>
          <textarea id="tree-card-note-input" rows="2" maxlength="90" placeholder="Một mùa đông thật ấm…"></textarea>
        </div>
        <fieldset class="tree-card-themes">
          <legend>Tông màu card</legend>
          <label><input type="radio" name="tree-card-theme" value="aurora"><span>Cực quang</span></label>
          <label><input type="radio" name="tree-card-theme" value="cocoa"><span>Ca cao</span></label>
          <label><input type="radio" name="tree-card-theme" value="midnight"><span>Đêm sao</span></label>
        </fieldset>
        <p id="tree-card-score" class="tree-card-score"></p>
        <div class="tree-card-actions">
          <button id="tree-card-copy" class="tree-card-button tree-card-button--copy" type="button">Sao chép ảnh</button>
          <button id="tree-card-download" class="tree-card-button tree-card-button--save" type="button">Lưu PNG</button>
        </div>
        <p id="tree-card-status" class="tree-card-status" role="status" aria-live="polite"></p>
      </div>
    </div>`;
  document.body.appendChild(el);
  dialog = el;

  el.addEventListener('cancel', event => {
    event.preventDefault();
    closeTreeCard();
  });
  el.addEventListener('click', event => {
    if (event.target === el) closeTreeCard();
  });
  el.querySelector('#tree-card-close').addEventListener('click', event => {
    event.preventDefault();
    closeTreeCard();
  });
  el.querySelector('#tree-card-title-input').addEventListener('input', () => updateFromControls());
  el.querySelector('#tree-card-note-input').addEventListener('input', () => updateFromControls());
  el.querySelectorAll('input[name="tree-card-theme"]').forEach(radio => radio.addEventListener('change', () => updateFromControls()));
  el.querySelector('#tree-card-copy').addEventListener('click', () => { void copyTreeCard(); });
  el.querySelector('#tree-card-download').addEventListener('click', () => downloadTreeCard());
  return el;
}

function setStatus(message, tone) {
  if (!dialog) return;
  const node = dialog.querySelector('#tree-card-status');
  node.textContent = message;
  node.dataset.tone = tone || '';
}

function readControls() {
  if (!dialog || !current) return;
  const title = dialog.querySelector('#tree-card-title-input').value.slice(0, 40);
  const note = dialog.querySelector('#tree-card-note-input').value.slice(0, 90);
  const checked = dialog.querySelector('input[name="tree-card-theme"]:checked');
  current.prefs.title = title.trim() ? title : (current.design.name || 'Cây thông của bạn').slice(0, 40);
  current.prefs.note = note;
  current.prefs.theme = checked && CARD_THEMES.includes(checked.value) ? checked.value : 'aurora';
}

function paint() {
  if (!dialog || !current) return;
  readControls();
  const canvas = dialog.querySelector('#tree-card-canvas');
  const rendered = renderTreeCard(canvas, current.design, current.prefs, current.dateLabel);
  if (rendered) current.rendered = rendered;
  dialog.dataset.theme = current.prefs.theme;
  const score = dialog.querySelector('#tree-card-score');
  if (rendered) score.textContent = `Điểm ${rendered.score}/100 · Hạng ${rendered.rank} · ${rendered.serial}`;
  saveCardPrefs(current.prefs);
  if (current.rendered) {
    const canvasLabel = `Card cây thông ${current.prefs.title}, điểm ${current.rendered.score} trên 100, hạng ${current.rendered.rank}, số hiệu ${current.rendered.serial}`;
    canvas.setAttribute('aria-label', canvasLabel);
  }
}

function updateFromControls() {
  paint();
}

function currentDesignFromPage() {
  const fromPage = document.getElementById('decor-tree-focus')?.dataset.design;
  if (fromPage) return parseTreeDesign(fromPage);
  try {
    const saved = localStorage.getItem('noel-tree-v1');
    if (saved) return parseTreeDesign(saved);
  } catch { /* bỏ qua */ }
  return parseTreeDesign('tree-v2~0~0~78~0~0~80~0~32~0~0~0~1~C%C3%A2y%20th%C3%B4ng%20c%E1%BB%A7a%20b%E1%BA%A1n~0');
}

export async function openTreeCard(triggerEl) {
  const el = ensureDialog();
  trigger = triggerEl || document.activeElement || null;
  const design = currentDesignFromPage();
  const prefs = loadCardPrefs(design);
  current = { design, prefs, dateLabel: new Date().toLocaleDateString('vi-VN'), rendered: null };
  el.querySelector('#tree-card-title-input').value = prefs.title;
  el.querySelector('#tree-card-note-input').value = prefs.note;
  el.querySelectorAll('input[name="tree-card-theme"]').forEach(radio => { radio.checked = radio.value === prefs.theme; });
  setStatus('', '');
  if (document.fonts && document.fonts.ready) {
    try { await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 500))]); } catch { /* vẽ với font dự phòng */ }
  }
  paint();
  const frame = el.querySelector('.tree-card-frame');
  el.classList.remove('is-revealing');
  void el.offsetWidth;
  el.classList.add('is-revealing');
  if (!el.open) {
    if (typeof el.showModal === 'function') el.showModal();
    else { el.setAttribute('open', ''); el.classList.add('tree-card-dialog--fallback'); }
  }
  try { el.querySelector('#tree-card-close').focus({ preventScroll: true }); } catch { /* bỏ qua */ }
  window.clearTimeout(openTreeCard._timer);
  openTreeCard._timer = window.setTimeout(() => el.classList.remove('is-revealing'), 1600);
  return snapshot();
}

export function closeTreeCard() {
  if (!dialog) return;
  dialog.classList.remove('is-revealing');
  if (dialog.open) {
    if (typeof dialog.close === 'function') dialog.close();
    else { dialog.removeAttribute('open'); dialog.classList.remove('tree-card-dialog--fallback'); }
  }
  const back = trigger && trigger.isConnected ? trigger : document.getElementById('decor-card-open');
  if (back && typeof back.focus === 'function') {
    try { back.focus({ preventScroll: true }); } catch { /* bỏ qua */ }
  }
  trigger = null;
}

export function snapshot() {
  if (!dialog || !current) return null;
  return {
    open: !!dialog.open,
    theme: current.prefs.theme,
    title: current.prefs.title,
    note: current.prefs.note,
    design: current.design,
    rendered: current.rendered ? {
      score: current.rendered.score, rank: current.rendered.rank, serial: current.rendered.serial,
      breakdown: current.rendered.breakdown,
    } : null,
    busy,
  };
}

function cardBlob() {
  return new Promise(resolve => {
    const canvas = dialog?.querySelector('#tree-card-canvas');
    if (!canvas) { resolve(null); return; }
    if (typeof canvas.toBlob === 'function') {
      try { canvas.toBlob(blob => resolve(blob), 'image/png'); return; } catch { /* dự phòng */ }
    }
    resolve(null);
  });
}

function fileName() {
  const base = (current?.prefs.title || 'cay-thong-noel').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase().slice(0, 40) || 'cay-thong-noel';
  return `card-${base}-noel.png`;
}

function downloadBlob(blob, name) {
  if (!blob) return false;
  let url = '';
  try {
    url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.rel = 'noopener';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => { try { URL.revokeObjectURL(url); } catch { /* bỏ qua */ } }, 1500);
    return true;
  } catch {
    if (url) { try { URL.revokeObjectURL(url); } catch { /* bỏ qua */ } }
    return false;
  }
}

export function downloadTreeCard() {
  if (busy) return;
  busy = true;
  const button = dialog?.querySelector('#tree-card-download');
  if (button) { button.disabled = true; button.setAttribute('aria-busy', 'true'); }
  setStatus('Đang vẽ ảnh PNG…', 'busy');
  void cardBlob().then(blob => {
    if (!blob) { setStatus('Không tạo được ảnh PNG trên trình duyệt này. Hãy thử lại.', 'error'); return; }
    const ok = downloadBlob(blob, fileName());
    setStatus(ok ? 'Đã tải ảnh card cây thông về máy.' : 'Không tải được tệp. Hãy thử lại hoặc chụp màn hình card.', ok ? 'success' : 'error');
  }).finally(() => {
    busy = false;
    if (button) { button.disabled = false; button.removeAttribute('aria-busy'); }
  });
}

export async function copyTreeCard() {
  if (busy) return;
  busy = true;
  const button = dialog?.querySelector('#tree-card-copy');
  if (button) { button.disabled = true; button.setAttribute('aria-busy', 'true'); }
  setStatus('Đang chuẩn bị ảnh để sao chép…', 'busy');
  try {
    const blob = await cardBlob();
    if (!blob) throw new Error('no-blob');
    if (navigator.clipboard && typeof navigator.clipboard.write === 'function' && typeof window.ClipboardItem === 'function') {
      try {
        await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
        setStatus('Đã sao chép ảnh card vào bộ nhớ tạm.', 'success');
        return;
      } catch { /* trình duyệt chặn hoặc không hỗ trợ ảnh */ }
    }
    const ok = downloadBlob(blob, fileName());
    setStatus(ok ? 'Trình duyệt chưa cho sao chép ảnh. Đã tải PNG để bạn dùng.' : 'Không sao chép được ảnh. Hãy dùng nút Lưu PNG.', ok ? 'fallback' : 'error');
  } catch {
    setStatus('Không tạo được ảnh để sao chép. Hãy thử lại.', 'error');
  } finally {
    busy = false;
    if (button) { button.disabled = false; button.removeAttribute('aria-busy'); }
  }
}

// Gắn nút mở card trong xưởng (do Rust render) bằng uỷ quyền sự kiện.
function onDocumentClick(event) {
  const target = event.target instanceof Element ? event.target.closest('#decor-card-open') : null;
  if (!target) return;
  event.preventDefault();
  void openTreeCard(target);
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  document.addEventListener('click', onDocumentClick);
  window.__treeCard = { open: openTreeCard, close: closeTreeCard, snapshot, parseTreeDesign, scoreTreeCard, renderTreeCard };
}

export default { openTreeCard, closeTreeCard, snapshot, parseTreeDesign, scoreTreeCard, renderTreeCard };
