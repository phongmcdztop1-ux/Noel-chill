use wasm_bindgen::prelude::*;

#[wasm_bindgen(inline_js = r#"
export function downloadText(text, name) {
  let url = '';
  try {
    if (typeof URL.createObjectURL !== 'function') throw new Error('unsupported');
    url = URL.createObjectURL(new Blob([text], {type:'text/plain;charset=utf-8'}));
    const a = document.createElement('a'); a.href = url; a.download = name; a.rel = 'noopener'; a.style.display = 'none';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 1000);
  } catch (e) {
    if (url) { try { URL.revokeObjectURL(url); } catch {} }
    throw Error('Không tạo được tệp nội dung. Hãy thử lại.');
  }
}
export async function copyLink(text) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try { await navigator.clipboard.writeText(text); return true; } catch {}
    }
  } catch {}
  let area = null;
  try {
    area = document.createElement('textarea');
    area.value = text; area.setAttribute('readonly', ''); area.setAttribute('aria-hidden', 'true');
    area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
    document.body.append(area); area.focus(); area.select(); area.setSelectionRange(0, area.value.length);
    const copied = typeof document.execCommand === 'function' && document.execCommand('copy');
    return !!copied;
  } catch { return false; }
  finally { if (area && area.parentNode) area.remove(); }
}

const W = 1080;
const X = 118;
const MAXW = 860;
const PANEL_L = 76;
const PANEL_R = 1004;
const FOOT = 224;
const F_BODY = '"Be Vietnam Pro", "Segoe UI", system-ui, sans-serif';
const F_SCRIPT = 'Pattaya, "Be Vietnam Pro", "Times New Roman", serif';
// Eight palettes mirrored from the tree themes so every exported card belongs
// to the room it was written in.
const THEMES = [
  ['#244938', '#ab3944', '#ffce80'],
  ['#543145', '#f2a6b5', '#ffdec1'],
  ['#315469', '#88bdd9', '#e0f9ff'],
  ['#302852', '#ad80ec', '#edcdff'],
  ['#513629', '#c17849', '#ffce8a'],
  ['#164539', '#64ab81', '#d6ee9b'],
  ['#12363c', '#b0993d', '#ffe097'],
  ['#114452', '#9880e1', '#88ffeb']
];
const FALLBACK_ACCENTS = [
  ['#bb3b46', '#ffd180'], ['#649cbd', '#e5f8ff'], ['#da7998', '#ffe6cb'],
  ['#517b51', '#dcb076'], ['#8357b2', '#e9dbff'], ['#f3ecdc', '#d49d54']
];

function rgb(hex) {
  let h = String(hex || '').trim().replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return [227, 189, 124];
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function mix(a, b, t) {
  const A = Array.isArray(a) ? a : rgb(a), B = Array.isArray(b) ? b : rgb(b);
  return [Math.round(A[0] + (B[0] - A[0]) * t), Math.round(A[1] + (B[1] - A[1]) * t), Math.round(A[2] + (B[2] - A[2]) * t)];
}
function css(c, a) {
  const v = Array.isArray(c) ? c : rgb(c);
  return a === undefined ? `rgb(${v[0]}, ${v[1]}, ${v[2]})` : `rgba(${v[0]}, ${v[1]}, ${v[2]}, ${a})`;
}
function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}
function rr(ctx, x, y, w, h, r) {
  const q = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + q, y);
  ctx.lineTo(x + w - q, y); ctx.quadraticCurveTo(x + w, y, x + w, y + q);
  ctx.lineTo(x + w, y + h - q); ctx.quadraticCurveTo(x + w, y + h, x + w - q, y + h);
  ctx.lineTo(x + q, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - q);
  ctx.lineTo(x, y + q); ctx.quadraticCurveTo(x, y, x + q, y);
  ctx.closePath();
}
function sparkle(ctx, x, y, r, color, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - r);
  ctx.closePath(); ctx.fill(); ctx.restore();
}
function diamond(ctx, x, y, r, fill) {
  ctx.save(); ctx.fillStyle = fill; ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y);
  ctx.closePath(); ctx.fill(); ctx.restore();
}
// A tiny wrapped present drawn beside every wish number.
function gift(ctx, cx, top, color, lid) {
  ctx.save();
  const w = 34, h = 23, x = cx - w / 2, y = top + 10;
  rr(ctx, x, y, w, h, 3); ctx.fillStyle = css(mix(color, '#081417', 0.28)); ctx.fill();
  ctx.fillStyle = css(mix(lid, '#fff6df', 0.12)); ctx.fillRect(cx - 3, y, 6, h);
  rr(ctx, x - 2.5, y - 6, w + 5, 9, 3); ctx.fillStyle = css(mix(lid, '#fff6df', 0.12)); ctx.fill();
  ctx.fillStyle = css(mix(color, '#fff6df', 0.18)); ctx.fillRect(cx - 2.2, y - 6, 4.4, 9);
  ctx.strokeStyle = css(mix(lid, '#fff6df', 0.22), 0.95); ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, y - 5); ctx.bezierCurveTo(cx - 13, y - 20, cx - 19, y - 5, cx, y - 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, y - 5); ctx.bezierCurveTo(cx + 13, y - 20, cx + 19, y - 5, cx, y - 6); ctx.stroke();
  ctx.restore();
}
function ornamentRule(ctx, x1, x2, y, gold, alpha) {
  ctx.save();
  const g = ctx.createLinearGradient(x1, 0, x2, 0);
  g.addColorStop(0, css(gold, alpha)); g.addColorStop(0.5, css(gold, alpha * 0.35)); g.addColorStop(1, css(gold, 0));
  ctx.strokeStyle = g; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x1 + 8, y); ctx.lineTo(x2, y); ctx.stroke();
  diamond(ctx, x1, y, 3.6, css(gold, Math.min(1, alpha + 0.2)));
  ctx.restore();
}
// Night-pine / bordeaux backdrop with theme glows, stars, soft snow and grain.
function paintBackdrop(ctx, H, theme, seed) {
  const pine = theme[0], velvet = theme[1], shine = theme[2];
  const top = mix(mix('#07171e', pine, 0.42), '#020a0e', 0.18);
  const mid = mix('#15202a', pine, 0.28);
  const low = mix('#221018', velvet, 0.34);
  const bottom = mix(mix('#3a101d', velvet, 0.40), '#120912', 0.25);
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, css(top)); bg.addColorStop(0.28, css(mid));
  bg.addColorStop(0.62, css(mix(mid, low, 0.7))); bg.addColorStop(0.86, css(low)); bg.addColorStop(1, css(bottom));
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  let g = ctx.createRadialGradient(W * 0.86, 70, 0, W * 0.86, 70, 720);
  g.addColorStop(0, css(shine, 0.20)); g.addColorStop(0.4, css(velvet, 0.12)); g.addColorStop(1, css(shine, 0));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, Math.min(H, 1200));

  g = ctx.createRadialGradient(W * 0.08, H * 0.9, 0, W * 0.08, H * 0.9, 760);
  g.addColorStop(0, css(velvet, 0.34)); g.addColorStop(0.55, css(velvet, 0.10)); g.addColorStop(1, css(velvet, 0));
  ctx.fillStyle = g; ctx.fillRect(0, Math.max(0, H - 1400), W, Math.min(H, 1400));

  g = ctx.createRadialGradient(W * 0.05, Math.min(H * 0.45, 800), 0, W * 0.05, Math.min(H * 0.45, 800), 620);
  g.addColorStop(0, css(mix(pine, '#3f9d82', 0.25), 0.32)); g.addColorStop(1, css(pine, 0));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, Math.min(H, 1600));

  const rnd = rng(seed);
  const starH = Math.min(H, 1100);
  for (let i = 0; i < 110; i++) {
    const x = rnd() * W, y = 50 + rnd() * (starH - 60), r = 0.7 + rnd() * 1.9, a = 0.18 + rnd() * 0.5;
    ctx.fillStyle = css(mix(shine, '#ffffff', 0.35), a);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 12; i++) {
    const x = 70 + rnd() * (W - 140), y = 70 + rnd() * Math.min(700, starH - 90), r = 5 + rnd() * 8;
    sparkle(ctx, x, y, r, css(mix(shine, '#ffffff', 0.3)), 0.35 + rnd() * 0.4);
  }
  const flakes = Math.min(120, 42 + Math.floor(H / 150));
  for (let i = 0; i < flakes; i++) {
    const x = rnd() * W, y = rnd() * H, r = 1.6 + rnd() * 6.5, a = 0.10 + rnd() * 0.22;
    const sg = ctx.createRadialGradient(x, y, 0, x, y, r * 2);
    sg.addColorStop(0, `rgba(255, 247, 232, ${a})`); sg.addColorStop(0.35, `rgba(255, 247, 232, ${a * 0.55})`); sg.addColorStop(1, 'rgba(255, 247, 232, 0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, r * 2, 0, Math.PI * 2); ctx.fill();
  }
  const grains = Math.min(2600, 900 + Math.floor(H / 3));
  for (let i = 0; i < grains; i++) {
    const x = rnd() * W, y = rnd() * H, s = rnd() < 0.8 ? 1 : 1.8;
    ctx.fillStyle = rnd() < 0.5 ? 'rgba(255, 246, 226, 0.035)' : 'rgba(0, 0, 0, 0.05)';
    ctx.fillRect(x, y, s, s);
  }
}
function drawFrame(ctx, H, gold) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, css(mix(gold, '#fff7e0', 0.35), 0.95));
  g.addColorStop(0.35, css(gold, 0.62));
  g.addColorStop(0.7, css(mix(gold, '#b06a5a', 0.25), 0.7));
  g.addColorStop(1, css(mix(gold, '#fff7e0', 0.3), 0.9));
  rr(ctx, 34, 34, W - 68, H - 68, 30); ctx.strokeStyle = g; ctx.lineWidth = 2.6; ctx.stroke();
  rr(ctx, 46, 46, W - 92, H - 92, 22); ctx.strokeStyle = css(gold, 0.34); ctx.lineWidth = 1.2; ctx.stroke();
  const corners = [[46, 46, 1, 1], [W - 46, 46, -1, 1], [46, H - 46, 1, -1], [W - 46, H - 46, -1, -1]];
  for (const [cx, cy, sx, sy] of corners) {
    diamond(ctx, cx, cy, 7, css(mix(gold, '#fff6dd', 0.4)));
    ctx.save(); ctx.strokeStyle = css(gold, 0.7); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cx + sx * 12, cy + sy * 30); ctx.quadraticCurveTo(cx + sx * 12, cy + sy * 12, cx + sx * 30, cy + sy * 12); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + sx * 13, cy + sy * 13, 3.2, 0, Math.PI * 2); ctx.fillStyle = css(gold, 0.8); ctx.fill();
    ctx.restore();
  }
  diamond(ctx, W / 2, 46, 5.5, css(mix(gold, '#fff6dd', 0.35), 0.92));
  ctx.fillStyle = css(gold, 0.9);
  ctx.beginPath(); ctx.arc(W / 2 - 18, 46, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(W / 2 + 18, 46, 1.8, 0, Math.PI * 2); ctx.fill();
}
function drawEmblem(ctx, cx, cy, theme) {
  const pine = theme[0], velvet = theme[1], shine = theme[2];
  ctx.save();
  const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 74);
  halo.addColorStop(0, css(shine, 0.26)); halo.addColorStop(1, css(shine, 0));
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, 74, 0, Math.PI * 2); ctx.fill();
  const disc = ctx.createLinearGradient(cx - 30, cy - 34, cx + 30, cy + 34);
  disc.addColorStop(0, css(mix(pine, '#06181a', 0.35))); disc.addColorStop(1, css(mix(velvet, '#1a0c17', 0.5)));
  ctx.fillStyle = disc; ctx.beginPath(); ctx.arc(cx, cy, 32, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = css(mix(shine, '#fff4d8', 0.3), 0.85); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 32, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = css(shine, 0.35); ctx.lineWidth = 1; ctx.setLineDash([2.5, 4.5]); ctx.beginPath(); ctx.arc(cx, cy, 38, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  sparkle(ctx, cx, cy, 15, css(mix(shine, '#fff8e6', 0.45)), 0.98);
  sparkle(ctx, cx + 18, cy - 14, 4.5, '#fff7e4', 0.85);
  sparkle(ctx, cx - 17, cy + 12, 3.6, '#fff7e4', 0.7);
  ctx.restore();
}
function drawPanel(ctx, p, gold) {
  const x = PANEL_L, y = p.top, w = PANEL_R - PANEL_L, h = p.h;
  ctx.save();
  ctx.save(); ctx.shadowColor = 'rgba(0, 0, 0, 0.35)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
  rr(ctx, x, y, w, h, 26); ctx.fillStyle = 'rgba(6, 16, 20, 0.55)'; ctx.fill(); ctx.restore();
  rr(ctx, x, y, w, h, 26); ctx.clip();
  const glass = ctx.createLinearGradient(x, y, x + w, y + h);
  glass.addColorStop(0, 'rgba(9, 24, 27, 0.84)'); glass.addColorStop(0.55, 'rgba(10, 20, 26, 0.78)'); glass.addColorStop(1, 'rgba(26, 14, 24, 0.82)');
  ctx.fillStyle = glass; ctx.fillRect(x, y, w, h);
  const glow = ctx.createRadialGradient(x + 70, y + 20, 0, x + 70, y + 20, 420);
  glow.addColorStop(0, css(p.accent, 0.26)); glow.addColorStop(0.5, css(p.accent, 0.07)); glow.addColorStop(1, css(p.accent, 0));
  ctx.fillStyle = glow; ctx.fillRect(x, y, w, h);
  const sheen = ctx.createLinearGradient(x, 0, x + w, 0);
  sheen.addColorStop(0, css(mix(p.lid, '#ffffff', 0.3), 0)); sheen.addColorStop(0.25, css(mix(p.lid, '#ffffff', 0.3), 0.32));
  sheen.addColorStop(0.75, css(p.accent, 0.18)); sheen.addColorStop(1, css(p.accent, 0));
  ctx.fillStyle = sheen; ctx.fillRect(x, y, w, 2);
  const stripe = ctx.createLinearGradient(0, y + 28, 0, y + h - 28);
  stripe.addColorStop(0, css(mix(p.lid, '#ffffff', 0.18))); stripe.addColorStop(0.5, css(p.accent)); stripe.addColorStop(1, css(mix(p.accent, '#000000', 0.28)));
  rr(ctx, x + 16, y + 30, 5, h - 60, 2.5); ctx.fillStyle = stripe; ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 26);
  const edge = ctx.createLinearGradient(x, y, x + w, y + h);
  edge.addColorStop(0, css(gold, 0.62)); edge.addColorStop(0.4, css(gold, 0.20)); edge.addColorStop(1, css(mix(p.accent, gold, 0.5), 0.34));
  ctx.strokeStyle = edge; ctx.lineWidth = 1.4; ctx.stroke();
  gift(ctx, 940, y + 30, p.accent, p.lid);
}
export async function exportCards(encoded, share) {
  let data;
  try { data = JSON.parse(encoded); } catch { throw Error('Dữ liệu thiệp chưa hợp lệ. Hãy thử lại nhé.'); }
  const sourceWishes = data && Array.isArray(data.wishes) ? data.wishes.slice(0, 6) : [];
  if (!sourceWishes.length) throw Error('Chưa có lời chúc nào để tạo ảnh. Hãy mở một món quà rồi thử lại nhé.');
  let fontDeadline;
  try {
    const fonts = Promise.all([
      document.fonts.load('600 44px "Be Vietnam Pro"', 'Chúc Giáng sinh an yên'),
      document.fonts.load('30px "Be Vietnam Pro"', 'Chúc Giáng sinh an yên'),
      document.fonts.load('36px "Pattaya"', 'Phong thương gửi')
    ]);
    await Promise.race([fonts, new Promise(resolve => { fontDeadline = setTimeout(resolve, 2500); })]);
  } catch { /* Layout uses the same available fonts for measurement and drawing. */ }
  finally { clearTimeout(fontDeadline); }
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('Máy này chưa tạo được ảnh thiệp. Hãy thử lại trên trình duyệt khác nhé.');
  const segmenter = typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('vi', { granularity: 'grapheme' }) : null;
  const graphemes = text => segmenter ? Array.from(segmenter.segment(text), s => s.segment) : Array.from(text);
  const setFont = (font, spacing) => { ctx.font = font; if ('letterSpacing' in ctx) ctx.letterSpacing = spacing || '0px'; };
  const measure = (text, font, spacing) => { setFont(font, spacing); return ctx.measureText(text).width; };
  // Word wrapping that never clips: long Vietnamese words and unbroken strings
  // fall back to grapheme clusters, and blank lines between paragraphs survive.
  const wrap = (text, maxWidth, font) => {
    const out = [];
    const paragraphs = String(text == null ? '' : text).replace(/\r\n?/g, '\n').split('\n');
    for (const paragraph of paragraphs) {
      const words = paragraph.split(/[ \t]+/).filter(Boolean);
      if (!words.length) { out.push(''); continue; }
      let line = '';
      for (const word of words) {
        const test = line ? line + ' ' + word : word;
        if (measure(test, font) <= maxWidth) { line = test; continue; }
        if (line) { out.push(line); line = ''; }
        if (measure(word, font) <= maxWidth) { line = word; continue; }
        let piece = '';
        for (const g of graphemes(word)) {
          if (piece && measure(piece + g, font) > maxWidth) { out.push(piece); piece = ''; }
          piece += g;
        }
        line = piece;
      }
      if (line) out.push(line);
    }
    while (out.length && out[out.length - 1] === '') out.pop();
    return out.length ? out : [''];
  };
  const titleFont = '600 43px ' + F_BODY;
  const bodyFont = '400 30px ' + F_BODY;
  const labelFont = '600 19px ' + F_BODY;
  const kickerFont = '600 21px ' + F_BODY;
  const recipientFont = '400 78px ' + F_SCRIPT;
  const subFont = '400 26px ' + F_BODY;
  const warmFont = '400 27px ' + F_BODY;
  const signFont = '400 60px ' + F_SCRIPT;
  const senderFont = '400 26px ' + F_BODY;
  const brandFont = '600 22px ' + F_BODY;
  const footFont = '600 19px ' + F_BODY;
  const footBody = '400 20px ' + F_BODY;
  const footScript = '400 34px ' + F_SCRIPT;

  let themeIndex = 0;
  try {
    const rawTheme = document.getElementById('room') && document.getElementById('room').dataset ? document.getElementById('room').dataset.theme : undefined;
    const n = rawTheme === undefined ? 0 : Number(rawTheme);
    if (Number.isInteger(n) && n >= 0 && n < THEMES.length) themeIndex = n;
  } catch {}
  const theme = THEMES[themeIndex];
  const shine = theme[2], velvet = theme[1];
  const gold = mix('#e3bd7c', shine, 0.35);

  const clean = (v, fallback) => { const s = String(v == null ? '' : v).replace(/\r\n?/g, '\n').trim(); return s || fallback; };
  const recipientText = clean(data.recipient, 'bạn').replace(/\n+/g, ' ');
  const recipient = wrap(recipientText, MAXW, recipientFont);
  const sub = wrap('Một mùa Giáng sinh, gói trọn những điều dịu dàng.', MAXW, subFont);
  const signLines = wrap(clean(data.signature, 'Một người thương'), MAXW, signFont);
  const sendLines = wrap('— Gửi từ ' + clean(data.sender, 'một người bạn'), MAXW, senderFont);
  const panels = sourceWishes.map((wish, i) => {
    const rawId = data.indices && Number.isInteger(data.indices[i]) ? data.indices[i] : i;
    const wishId = ((rawId % 6) + 6) % 6;
    const fallback = FALLBACK_ACCENTS[wishId];
    return {
      number: wishId + 1,
      accent: wish && wish.color ? wish.color : fallback[0],
      lid: wish && wish.lid ? wish.lid : fallback[1],
      title: wrap(clean(wish && wish.title, 'Một lời chúc dịu dàng'), MAXW, titleFont),
      body: wrap(clean(wish && wish.message, 'Mong bạn một mùa an yên.'), MAXW, bodyFont),
      top: 0, h: 0, labelBase: 0, titleFirst: 0, titleLast: 0, ruleY: 0, bodyFirst: 0, bodyLast: 0
    };
  });

  // Measure every block before sizing the canvas, so nothing is ever clipped.
  const GAP = 28, TITLE_STEP = 56, BODY_STEP = 48, REC_STEP = 84;
  const kickerBase = 196, recFirst = 286, recLast = recFirst + (recipient.length - 1) * REC_STEP;
  const subFirst = recLast + 56, subLast = subFirst + (sub.length - 1) * 38;
  let cursor = subLast + 48;
  for (const p of panels) {
    p.top = cursor; p.labelBase = p.top + 48; p.titleFirst = p.top + 104;
    p.titleLast = p.titleFirst + (p.title.length - 1) * TITLE_STEP; p.ruleY = p.titleLast + 26;
    p.bodyFirst = p.ruleY + 48; p.bodyLast = p.bodyFirst + (p.body.length - 1) * BODY_STEP;
    p.h = Math.max(196, p.bodyLast + 42 - p.top);
    cursor = p.top + p.h + GAP;
  }
  const warmBase = cursor + 44;
  const sigFirst = warmBase + 66; const sigLast = sigFirst + (signLines.length - 1) * 72;
  const senderFirst = sigLast + 56; const senderLast = senderFirst + (sendLines.length - 1) * 40;
  const contentBottom = senderLast + 14;
  const natural = contentBottom + FOOT;
  const height = Math.max(1350, Math.ceil(natural));
  if (!Number.isFinite(height) || height > 16000) throw Error('Nội dung dài quá khổ ảnh (giới hạn chiều cao). Hãy lưu riêng từng lời chúc để giữ trọn từng chữ nhé.');
  // Short cards are balanced with a little breathing room under the header.
  const dy = Math.min(120, Math.max(0, Math.floor((height - natural) / 2)));
  canvas.height = height;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  let seed = 0x9e3779b9;
  const seedText = recipientText + '|' + String(data.signature || '') + '|' + panels.length;
  for (let i = 0; i < seedText.length; i++) seed = Math.imul(seed ^ seedText.charCodeAt(i), 0x85ebca6b) >>> 0;
  paintBackdrop(ctx, height, theme, seed);
  drawFrame(ctx, height, gold);

  // Every fillText stays left-aligned inside the safe text column (x 118..978).
  const text = (str, x, y, font, fill, spacing) => {
    if (!str) return;
    ctx.font = font; if ('letterSpacing' in ctx) ctx.letterSpacing = spacing || '0px';
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = fill; ctx.fillText(str, x, y);
  };
  const lines = (arr, first, step, font, fill) => {
    for (let i = 0; i < arr.length; i++) { if (arr[i]) text(arr[i], X, first + i * step + dy, font, fill); }
  };

  // Header: wordmark, theme emblem, gold hairline and a warm "gửi đến" kicker.
  text('NOËL · MỘT CHÚT DIỆU KỲ', X, 106 + dy, brandFont, css(mix(shine, '#fff2d2', 0.5), 0.96), '5px');
  drawEmblem(ctx, 940, 108 + dy, theme);
  ornamentRule(ctx, X, 962, 140 + dy, gold, 0.55);
  text('GỬI ĐẾN MỘT NGƯỜI THƯƠNG', X, kickerBase + dy, kickerFont, css(mix(shine, '#ffe3a8', 0.45), 0.95), '3.4px');

  // Recipient name: big gold script that wraps 40+ characters gracefully.
  const nameGrad = ctx.createLinearGradient(0, recFirst + dy - 68, 0, recLast + dy + 18);
  nameGrad.addColorStop(0, '#fff7e2');
  nameGrad.addColorStop(0.52, css(mix(shine, '#f6cc86', 0.55)));
  nameGrad.addColorStop(1, css(mix(shine, '#e9a568', 0.5)));
  lines(recipient, recFirst, REC_STEP, recipientFont, nameGrad);
  lines(sub, subFirst, 38, subFont, 'rgba(246, 236, 216, 0.74)');

  for (const p of panels) {
    p.top += dy;
    drawPanel(ctx, p, gold);
    text('MÓN QUÀ ' + String(p.number).padStart(2, '0') + ' / 06', X, p.labelBase + dy, labelFont, css(mix(p.accent, '#fff2da', 0.44), 0.97), '3.2px');
    lines(p.title, p.titleFirst, TITLE_STEP, titleFont, '#fdf5e4');
    // Short accent hairline: the wish colour fading into its lid colour.
    const rg = ctx.createLinearGradient(X, 0, X + 160, 0);
    rg.addColorStop(0, css(mix(p.accent, p.lid, 0.4), 0.9)); rg.addColorStop(0.55, css(mix(p.lid, p.accent, 0.3), 0.42)); rg.addColorStop(1, css(p.lid, 0));
    ctx.save(); ctx.strokeStyle = rg; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(X, p.ruleY + dy); ctx.lineTo(X + 156, p.ruleY + dy); ctx.stroke();
    diamond(ctx, X + 164, p.ruleY + dy, 3.2, css(mix(p.accent, p.lid, 0.5), 0.9));
    ctx.restore();
    lines(p.body, p.bodyFirst, BODY_STEP, bodyFont, 'rgba(240, 231, 214, 0.93)');
  }

  // Closing: warm sign-off, handwritten signature and the sender's name.
  text('Với thật nhiều yêu thương,', X, warmBase + dy, warmFont, css(mix(shine, '#ffe3ad', 0.5), 0.92));
  const signGrad = ctx.createLinearGradient(0, sigFirst + dy - 56, 0, sigLast + dy + 18);
  signGrad.addColorStop(0, '#ffe3c8');
  signGrad.addColorStop(0.55, css(mix(velvet, '#ff9d9a', 0.35)));
  signGrad.addColorStop(1, css(mix(shine, '#f0a391', 0.45)));
  lines(signLines, sigFirst, 72, signFont, signGrad);
  lines(sendLines, senderFirst, 40, senderFont, 'rgba(243, 232, 212, 0.82)');

  // Festive footer, kept clear of the inner frame.
  ornamentRule(ctx, X, 962, height - 166, gold, 0.5);
  text('MERRY CHRISTMAS · GIỮ LẠI MỘT ĐIỀU DỊU DÀNG', X, height - 126, footFont, css(mix(gold, '#fff2d6', 0.3), 0.86), '3px');
  const mark = 'noël.';
  const markW = measure(mark, footScript);
  text(mark, X, height - 94, footScript, css(mix(shine, '#ffe6b3', 0.4), 0.96));
  text('Một món quà nhỏ, gửi riêng một người.', X + markW + 14, height - 96, footBody, 'rgba(243, 233, 214, 0.72)');
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  let blob;
  try {
    blob = await new Promise((resolve, reject) => {
      let done = false;
      const timer = setTimeout(() => { if (!done) { done = true; reject(Error('timeout')); } }, 30000);
      try {
        canvas.toBlob(b => { done = true; clearTimeout(timer); if (b) resolve(b); else reject(Error('empty')); }, 'image/png');
      } catch (e) { done = true; clearTimeout(timer); reject(e); }
    });
  } catch (e) {
    throw Error('Không tạo được ảnh thiệp trên máy này. Hãy thử lại hoặc lưu từng lời chúc nhé.');
  }

  const name = 'noel-' + (panels.length === 1 ? 'loi-chuc-' + panels[0].number : 'sau-loi-chuc') + '.png';
  if (share) {
    // Web Share needs a real File. A cancelled sheet must not download anything;
    // unsupported / refused sharing falls through to an honest PNG download.
    try {
      const file = new File([blob], name, { type: 'image/png' });
      const can = typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && !!navigator.canShare({ files: [file] });
      if (can) {
        try {
          await navigator.share({ files: [file], title: 'Một lời chúc Noël', text: 'Một chút dịu dàng gửi đến bạn trong mùa Giáng sinh này.' });
          return 'Đã mở chia sẻ thiệp qua hệ thống.';
        } catch (e) {
          if (e && e.name === 'AbortError') return 'Đã hủy chia sẻ.';
        }
      }
    } catch {}
  }
  let url = '';
  try {
    url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name; a.rel = 'noopener'; a.style.display = 'none';
    document.body.append(a); a.click(); a.remove();
  } catch (e) {
    if (url) { try { URL.revokeObjectURL(url); } catch {} }
    throw Error('Không tải được ảnh thiệp. Hãy thử lại hoặc kiểm tra quyền tải tệp của trình duyệt.');
  }
  setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 1000);
  return share
    ? 'Chưa thể chia sẻ trực tiếp. Mình đã yêu cầu trình duyệt tải ảnh xuống. Bạn kiểm tra mục Tải xuống nhé.'
    : 'Đã tạo ảnh thiệp và yêu cầu trình duyệt tải xuống.';
}
"#)]
extern "C" {
    #[wasm_bindgen(js_name = downloadText, catch)]
    pub fn download_text(text: &str, name: &str) -> Result<(), JsValue>;
    #[wasm_bindgen(js_name = copyLink, catch)]
    pub async fn copy_link(text: &str) -> Result<JsValue, JsValue>;
    #[wasm_bindgen(js_name = exportCards, catch)]
    pub async fn export_cards(encoded: &str, share: bool) -> Result<JsValue, JsValue>;
}

pub fn card_data(content: &crate::config::Content, indices: &[usize]) -> String {
    let data = js_sys::Object::new();
    for (key, value) in [
        ("sender", &content.sender),
        ("recipient", &content.recipient),
        ("signature", &content.signature),
    ] {
        let _ = js_sys::Reflect::set(&data, &key.into(), &value.clone().into());
    }
    let wishes = js_sys::Array::new();
    let ids = js_sys::Array::new();
    for &i in indices {
        if let Some(w) = content.wishes.get(i) {
            let obj = js_sys::Object::new();
            for (key, value) in [("title", &w.title), ("message", &w.message)] {
                let _ = js_sys::Reflect::set(&obj, &key.into(), &value.clone().into());
            }
            // Accent colours travel with each wish so the exported card echoes
            // the gift's box and lid from the room.
            let (color, lid) = crate::model::WISHES
                .get(i)
                .map(|m| (m.color, m.lid))
                .unwrap_or(("#a84550", "#e3bd7c"));
            for (key, value) in [("color", color), ("lid", lid)] {
                let _ = js_sys::Reflect::set(&obj, &key.into(), &value.into());
            }
            wishes.push(&obj);
            ids.push(&JsValue::from_f64(i as f64));
        }
    }
    let _ = js_sys::Reflect::set(&data, &"wishes".into(), &wishes);
    let _ = js_sys::Reflect::set(&data, &"indices".into(), &ids);
    js_sys::JSON::stringify(&data)
        .ok()
        .and_then(|s| s.as_string())
        .unwrap_or_default()
}
