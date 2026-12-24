/* Noël — "Ném tuyết trúng đèn lồng" mini-game.
 * Vanilla ES module, zero dependencies. Self-mounts inside #snowball-game,
 * renders its own UI + Canvas2D scene, and keeps working when Yew swaps
 * the element out from under it (MutationObserver + WeakMap guard).
 */
const STYLE_ID = 'snowball-styles';
const BEST_KEY = 'noel-snowball-best-v1';
const THROWS_PER_ROUND = 8;
const HIT_POINTS = 10;
const SET_BONUS = 5;
const TARGET_COUNT = 3;
const MAX_DPR = 1.5;

/* ------------------------------------------------------------------ styles -- */
const CSS = `
#snowball-game.snowball-game{
  --snowball-ink:#fbf3e2;--snowball-muted:#b7cdc6;--snowball-gold:#ffd58a;--snowball-gold-deep:#e2a64c;
  --snowball-pine:#0f3437;--snowball-deep:#071b22;--snowball-red:#d23b52;--snowball-ice:#9ed8ff;
  position:relative;display:block;box-sizing:border-box;width:100%;max-width:100%;min-width:0;
  padding:clamp(12px,3.2cqw,24px);border-radius:24px;border:1px solid rgba(255,213,138,.34);
  background:radial-gradient(120% 100% at 88% -12%,rgba(255,187,104,.2),transparent 55%),radial-gradient(90% 80% at 0% 108%,rgba(64,180,164,.22),transparent 60%),linear-gradient(158deg,#143d3e 0%,#0c282d 50%,#071a20 100%);
  color:var(--snowball-ink);font-family:"Be Vietnam Pro","Segoe UI",system-ui,-apple-system,sans-serif;font-size:.9rem;line-height:1.55;text-align:left;
  box-shadow:0 26px 60px -30px rgba(0,0,0,.85),inset 0 2px 0 rgba(255,255,255,.06),0 0 0 1px rgba(0,0,0,.35);
  container-type:inline-size;container-name:snowball;-webkit-tap-highlight-color:transparent;
}
#snowball-game.snowball-game *,#snowball-game.snowball-game *::before,#snowball-game.snowball-game *::after{box-sizing:border-box}
#snowball-game.snowball-game [hidden]{display:none!important}
#snowball-game.snowball-game .snowball-shell{position:relative;display:grid;gap:clamp(10px,2.2cqw,16px);min-width:0;z-index:1}
#snowball-game.snowball-game .snowball-head{display:grid;gap:12px;align-items:start;min-width:0}
#snowball-game.snowball-game .snowball-heading{display:grid;gap:5px;min-width:0}
#snowball-game.snowball-game .snowball-eyebrow{display:flex;align-items:center;gap:7px;margin:0;color:var(--snowball-gold);font-size:.64rem;font-weight:700;letter-spacing:.2em;line-height:1.5;text-transform:uppercase}
#snowball-game.snowball-game .snowball-eyebrow::before{content:"";width:7px;height:7px;flex:none;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff8df,var(--snowball-gold) 55%,#d18a2e);box-shadow:0 0 10px rgba(255,200,110,.85)}
#snowball-game.snowball-game .snowball-title{margin:0;color:#fff7e6;font-family:"Be Vietnam Pro","Segoe UI",system-ui,sans-serif;font-size:clamp(1.28rem,4.4cqw,1.85rem);font-weight:700;line-height:1.22;letter-spacing:-.015em;text-wrap:balance}
#snowball-game.snowball-game .snowball-instruction{margin:0;max-width:60ch;color:var(--snowball-muted);font-size:clamp(.74rem,2.35cqw,.84rem);line-height:1.65}
#snowball-game.snowball-game .snowball-instruction strong{color:#ffe4b0;font-weight:600}
#snowball-game.snowball-game .snowball-kbd{display:inline-block;padding:1px 6px;border:1px solid rgba(255,222,170,.45);border-bottom-width:2px;border-radius:6px;background:rgba(255,226,170,.1);color:#ffe9c4;font-family:inherit;font-size:.7em;font-weight:600;line-height:1.5;letter-spacing:.02em;white-space:nowrap}
#snowball-game.snowball-game .snowball-scoreboard{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:0;min-width:0}
#snowball-game.snowball-game .snowball-stat{position:relative;display:grid;gap:1px;min-width:0;padding:7px 11px 8px;border-radius:14px;border:1px solid rgba(255,226,170,.16);background:linear-gradient(160deg,rgba(8,28,32,.72),rgba(6,20,26,.5));box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}
#snowball-game.snowball-game .snowball-stat dt{margin:0;color:var(--snowball-muted);font-size:.6rem;font-weight:600;letter-spacing:.12em;line-height:1.5;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#snowball-game.snowball-game .snowball-stat dd{margin:0;color:#fff4dd;font-size:clamp(.92rem,3.1cqw,1.1rem);font-weight:700;font-variant-numeric:tabular-nums;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#snowball-game.snowball-game .snowball-stat--score{border-color:rgba(255,205,125,.42);background:linear-gradient(160deg,rgba(84,54,22,.55),rgba(22,30,30,.55))}
#snowball-game.snowball-game .snowball-stat--score dd{color:var(--snowball-gold)}
#snowball-game.snowball-game .snowball-stat--combo dd{color:#ffc9cf}
#snowball-game.snowball-game .snowball-stage{position:relative;min-width:0;border-radius:18px;overflow:hidden;border:1px solid rgba(158,216,255,.26);background:#07162b;box-shadow:0 18px 36px -20px rgba(0,0,0,.9),0 0 0 4px rgba(5,16,24,.45)}
#snowball-game.snowball-game .snowball-canvas{display:block;width:100%;height:auto;aspect-ratio:16 / 8;min-height:172px;background:#07162b;cursor:crosshair;touch-action:manipulation;user-select:none;-webkit-user-select:none;outline:none}
#snowball-game.snowball-game .snowball-canvas:focus-visible{outline:3px solid var(--snowball-gold);outline-offset:-3px}
#snowball-game.snowball-game .snowball-canvas[data-round-over="1"]{cursor:default}
#snowball-game.snowball-game .snowball-corner{position:absolute;z-index:2;top:9px;right:9px;display:inline-flex;align-items:center;gap:6px;padding:4px 9px;border-radius:999px;border:1px solid rgba(255,222,170,.28);background:rgba(5,19,26,.62);color:#ffe7bd;font-size:.62rem;font-weight:600;letter-spacing:.06em;line-height:1.5;pointer-events:none;backdrop-filter:blur(4px)}
#snowball-game.snowball-game .snowball-corner::before{content:"";width:6px;height:6px;border-radius:50%;background:#ff8a9a;box-shadow:0 0 8px #ff8a9a;animation:snowball-pulse 1.6s ease-in-out infinite}
#snowball-game.snowball-game[data-round-over="1"] .snowball-corner::before{background:#9fb4c4;box-shadow:none;animation:none}
@keyframes snowball-pulse{50%{opacity:.35;transform:scale(.8)}}
#snowball-game.snowball-game .snowball-targets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;min-width:0}
#snowball-game.snowball-game .snowball-target{--snowball-target-color:#ffc247;position:relative;display:flex;align-items:center;gap:6px;min-width:0;min-height:44px;margin:0;padding:5px 7px;border-radius:13px;border:1px solid rgba(255,226,170,.16);background:rgba(7,26,31,.62);color:var(--snowball-ink);font:inherit;text-align:left;cursor:pointer;touch-action:manipulation;transition:border-color .18s ease,background-color .18s ease,box-shadow .18s ease,opacity .18s ease}
#snowball-game.snowball-game .snowball-target[data-target="0"]{--snowball-target-color:#ff6b7f}
#snowball-game.snowball-game .snowball-target[data-target="1"]{--snowball-target-color:#ffc247}
#snowball-game.snowball-game .snowball-target[data-target="2"]{--snowball-target-color:#5fe3c2}
#snowball-game.snowball-game .snowball-target-dot{width:11px;height:11px;flex:none;border-radius:50%;background:radial-gradient(circle at 34% 30%,#fff,rgba(255,255,255,.15) 34%,transparent 38%),var(--snowball-target-color);box-shadow:0 0 10px var(--snowball-target-color),inset 0 -2px 3px rgba(0,0,0,.35)}
#snowball-game.snowball-game .snowball-target-text{display:grid;gap:0;min-width:0;line-height:1.25}
#snowball-game.snowball-game .snowball-target-name{overflow:hidden;font-size:clamp(.68rem,2.2cqw,.8rem);font-weight:600;text-overflow:ellipsis;white-space:nowrap}
#snowball-game.snowball-game .snowball-target-state{overflow:hidden;color:var(--snowball-muted);font-size:clamp(.56rem,1.9cqw,.64rem);font-weight:500;letter-spacing:.02em;text-overflow:ellipsis;white-space:nowrap}
#snowball-game.snowball-game .snowball-target:hover:not(:disabled){border-color:rgba(255,222,170,.5);background:rgba(14,44,48,.78)}
#snowball-game.snowball-game .snowball-target[aria-pressed="true"]{border-color:rgba(255,213,138,.8);background:linear-gradient(150deg,rgba(96,66,28,.62),rgba(15,44,46,.72));box-shadow:inset 0 0 0 1px rgba(255,224,170,.18),0 0 16px -6px rgba(255,205,125,.55)}
#snowball-game.snowball-game .snowball-target[aria-pressed="true"] .snowball-target-state{color:var(--snowball-gold)}
#snowball-game.snowball-game .snowball-target[data-hit="1"]{border-color:rgba(158,190,214,.16);background:rgba(8,20,28,.45);opacity:.58}
#snowball-game.snowball-game .snowball-target[data-hit="1"] .snowball-target-dot{filter:grayscale(.85);box-shadow:none}
#snowball-game.snowball-game .snowball-target:disabled{cursor:default}
#snowball-game.snowball-game .snowball-target:focus-visible,#snowball-game.snowball-game .snowball-button:focus-visible{outline:3px solid var(--snowball-gold);outline-offset:2px}
#snowball-game.snowball-game .snowball-controls{display:flex;flex-wrap:wrap;gap:9px;min-width:0}
#snowball-game.snowball-game .snowball-button{position:relative;flex:1 1 108px;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:44px;min-height:46px;margin:0;padding:10px 14px;border-radius:999px;font:inherit;font-size:.9rem;font-weight:700;letter-spacing:.01em;line-height:1.3;text-align:center;cursor:pointer;touch-action:manipulation;transition:transform .14s ease,box-shadow .18s ease,border-color .18s ease,background-color .18s ease,filter .18s ease}
#snowball-game.snowball-game .snowball-button--primary{flex-grow:1.7;border:1px solid #ffe5b0;color:#122c2b;background:linear-gradient(180deg,#ffe6b0 0%,#ffc96f 52%,#ee9f3f 100%);box-shadow:0 10px 22px -10px rgba(255,170,70,.75),inset 0 1px 0 rgba(255,255,255,.7)}
#snowball-game.snowball-game .snowball-button--primary::before{content:"";width:12px;height:12px;flex:none;border-radius:50%;background:radial-gradient(circle at 34% 30%,#fff,#d9efff 55%,#8fbde6);box-shadow:0 0 0 2px rgba(255,255,255,.35),0 1px 3px rgba(20,50,70,.5)}
#snowball-game.snowball-game .snowball-button--primary:hover:not(:disabled){filter:brightness(1.05);transform:translateY(-1px)}
#snowball-game.snowball-game .snowball-button--primary:active:not(:disabled){transform:translateY(1px);filter:brightness(.97)}
#snowball-game.snowball-game .snowball-button--ghost{border:1px solid rgba(255,226,170,.38);color:#ffe7be;background:rgba(10,36,40,.55)}
#snowball-game.snowball-game .snowball-button--ghost:hover{background:rgba(18,52,56,.8);border-color:rgba(255,226,170,.7)}
#snowball-game.snowball-game .snowball-button:active:not(:disabled){transform:translateY(1px)}
#snowball-game.snowball-game .snowball-button:disabled{cursor:not-allowed;filter:saturate(.4) brightness(.8);opacity:.55;box-shadow:none;transform:none}
#snowball-game.snowball-game .snowball-status{display:flex;align-items:center;gap:8px;min-height:2.9em;margin:0;padding:8px 13px;border-radius:13px;border:1px solid rgba(255,214,150,.2);background:rgba(4,18,23,.58);color:#ffe9c2;font-size:clamp(.72rem,2.3cqw,.82rem);font-weight:500;line-height:1.55}
#snowball-game.snowball-game .snowball-status::before{content:"\\2726";flex:none;color:var(--snowball-gold);font-size:.95em;line-height:1}
#snowball-game.snowball-game .snowball-status:empty::before{opacity:.4}
#snowball-game.snowball-game .snowball-break{display:none}
#snowball-game.snowball-game[data-round-over="1"] .snowball-corner{color:#d7e6ef}
@container snowball (min-width:560px){
  #snowball-game.snowball-game .snowball-head{grid-template-columns:minmax(0,1fr) minmax(270px,44%);gap:16px 22px;align-items:start}
  #snowball-game.snowball-game .snowball-scoreboard{grid-template-columns:repeat(2,minmax(0,1fr))}
  #snowball-game.snowball-game .snowball-corner{top:12px;right:12px;padding:5px 11px;font-size:.66rem}
  #snowball-game.snowball-game .snowball-canvas{min-height:220px}
  #snowball-game.snowball-game .snowball-button{flex:0 1 auto;min-width:150px;padding-inline:26px}
}
@container snowball (min-width:860px){
  #snowball-game.snowball-game .snowball-head{grid-template-columns:minmax(0,1fr) minmax(340px,46%)}
  #snowball-game.snowball-game .snowball-scoreboard{grid-template-columns:repeat(4,minmax(0,1fr))}
  #snowball-game.snowball-game .snowball-stat{padding:9px 11px 10px}
}
@media (prefers-reduced-motion:reduce){
  #snowball-game.snowball-game .snowball-corner::before{animation:none}
  #snowball-game.snowball-game .snowball-target,#snowball-game.snowball-game .snowball-button{transition:none}
}
[data-motion="reduce"] #snowball-game.snowball-game .snowball-corner::before{animation:none}
[data-motion="reduce"] #snowball-game.snowball-game .snowball-target,[data-motion="reduce"] #snowball-game.snowball-game .snowball-button{transition:none}
`;

/* ------------------------------------------------------------------ helpers -- */
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutCubic = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const easeOutBack = t => {
  const x = clamp(t, 0, 1);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const reducedQuery = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : null;
function prefersReduced() {
  try {
    if (document.documentElement.dataset.motion === 'reduce') return true;
    if (document.documentElement.dataset.motion === 'full') return false;
    return !!(reducedQuery && reducedQuery.matches);
  } catch { return false; }
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const FONT_STACK = '"Be Vietnam Pro","Segoe UI",system-ui,sans-serif';

/* ------------------------------------------------------------------ targets -- */
const TARGET_SPECS = [
  { key: 'ruby', name: 'đèn đỏ', label: 'Đèn đỏ', x: 0.22, tilt: -0.03, phase: 0.4, speed: 1.02, base: '#f2435f', light: '#ffb3bd', deep: '#7c102a', glow: '255,84,110', glowCss: '#ff6b7f' },
  { key: 'gold', name: 'đèn vàng', label: 'Đèn vàng', x: 0.50, tilt: 0.018, phase: 2.2, speed: 0.9, base: '#ffb62e', light: '#ffe58f', deep: '#a8500c', glow: '255,176,60', glowCss: '#ffc247' },
  { key: 'emerald', name: 'đèn xanh', label: 'Đèn xanh', x: 0.78, tilt: 0.036, phase: 3.7, speed: 1.08, base: '#1fb89b', light: '#a8f7e2', deep: '#0a5258', glow: '64,224,196', glowCss: '#5fe3c2' },
];

/* ------------------------------------------------------------------ markup -- */
function ensureStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = CSS;
  (document.head || document.documentElement).appendChild(style);
}

function buildShell() {
  const shell = document.createElement('div');
  shell.className = 'snowball-shell';
  shell.innerHTML = `
    <header class="snowball-head">
      <div class="snowball-heading">
        <p class="snowball-eyebrow">TRÒ CHƠI TUYẾT</p>
        <h3 class="snowball-title">Ném tuyết trúng đèn lồng</h3>
        <p class="snowball-instruction" id="snowball-instruction">Nhắm một chiếc đèn rồi nhấn <span class="snowball-kbd">Space</span> hoặc chạm vào màn hình tuyết để ném. Mỗi ván có <strong>8 lượt</strong>: trúng đèn <strong>+10 điểm</strong>, thắp lại đủ 3 đèn <strong>+5 điểm</strong>.</p>
      </div>
      <dl class="snowball-scoreboard" aria-label="Bảng điểm">
        <div class="snowball-stat snowball-stat--score"><dt>Điểm</dt><dd id="snowball-score">0 điểm</dd></div>
        <div class="snowball-stat snowball-stat--throws"><dt>Lượt ném</dt><dd id="snowball-throws">0 / 8 lượt</dd></div>
        <div class="snowball-stat snowball-stat--best"><dt>Kỷ lục</dt><dd id="snowball-best">0 điểm</dd></div>
        <div class="snowball-stat snowball-stat--combo"><dt>Chuỗi thắng</dt><dd id="snowball-combo">×0</dd></div>
      </dl>
    </header>
    <div class="snowball-stage">
      <canvas id="snowball-canvas" class="snowball-canvas" width="640" height="320" tabindex="0" role="application"
        aria-label="Sân tuyết với ba chiếc đèn lồng đang đung đưa. Dùng phím mũi tên trái và phải để chọn đèn, nhấn Space hoặc Enter để ném tuyết vào đèn đang nhắm, hoặc chạm vào màn hình để ném tới vị trí đó."
        aria-describedby="snowball-instruction"></canvas>
      <span class="snowball-corner" aria-hidden="true">8 lượt · 3 đèn</span>
    </div>
    <div class="snowball-targets" role="group" aria-label="Chọn đèn để nhắm">
      ${TARGET_SPECS.map((spec, i) => `
      <button type="button" class="snowball-target" data-target="${i}" aria-pressed="${i === 1 ? 'true' : 'false'}" aria-label="${spec.label} — ${i === 1 ? 'đang nhắm' : 'chưa trúng'}">
        <span class="snowball-target-dot" aria-hidden="true"></span>
        <span class="snowball-target-text">
          <span class="snowball-target-name">${spec.label}</span>
          <span class="snowball-target-state">${i === 1 ? 'Đang nhắm' : 'Chưa trúng'}</span>
        </span>
      </button>`).join('')}
    </div>
    <div class="snowball-controls">
      <button type="button" id="snowball-throw" class="snowball-button snowball-button--primary">Ném tuyết!</button>
      <button type="button" id="snowball-reset" class="snowball-button snowball-button--ghost">Chơi lại</button>
    </div>
    <p id="snowball-status" class="snowball-status" role="status" aria-live="polite" aria-atomic="true"></p>
  `;
  return shell;
}

/* ------------------------------------------------------------------ storage -- */
function readBest() {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    const n = Number.parseInt(raw == null ? '' : String(raw), 10);
    return Number.isFinite(n) && n > 0 ? Math.min(n, 999999) : 0;
  } catch { return 0; }
}
function writeBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); return true; } catch { return false; }
}
function emitProgress(value) {
  try {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent('noel:progress', { detail: { snowball: value } }));
    }
  } catch { /* progress events are optional */ }
}

/* ------------------------------------------------------------------ helpers -- */
function segmentDistance(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  let t = lenSq > 1e-9 ? ((px - ax) * dx + (py - ay) * dy) / lenSq : 0;
  t = clamp(t, 0, 1);
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}
function setText(el, value) { if (el && el.textContent !== value) el.textContent = value; }

/* ------------------------------------------------------------------- game -- */
function createGame(root, shell) {
  const $ = sel => shell.querySelector(sel);
  const canvas = $('#snowball-canvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = $('#snowball-score');
  const throwsEl = $('#snowball-throws');
  const bestEl = $('#snowball-best');
  const comboEl = $('#snowball-combo');
  const statusEl = $('#snowball-status');
  const throwBtn = $('#snowball-throw');
  const resetBtn = $('#snowball-reset');
  const cornerEl = $('.snowball-corner');
  const targetEls = [...shell.querySelectorAll('.snowball-target')];

  const S = {
    throws: 0, hits: 0, misses: 0, score: 0, streak: 0, combo: 0,
    best: readBest(), roundOver: false,
    aim: 1,
    targets: TARGET_SPECS.map(() => ({ hit: false, spawn: 1, flash: 0, wobble: 0, wobbleVel: 0, angle: 0, cx: 0, cy: 0 })),
    flying: [], queue: [], effects: [],
    pointer: null,
    time: 0, clock: 0, pendingRelightAt: 0, armKick: 0,
  };

  /* ---- dynamic view geometry (filled by resize / computeLayout) ---- */
  const view = { w: 640, h: 320, dpr: 1 };
  let k = 1;            // scale factor relative to the 640x320 art board
  let radius = 46;      // target hit radius in CSS px
  let arcHeight = 84;
  let geo = [];         // per-target pivots { px, py, len }
  let origin = { x: 320, y: 275 };
  let bg = null;        // cached static background canvas
  let bgStamp = '';

  let rafId = 0;
  let lastTs = 0;
  let onScreen = true;
  let destroyed = false;
  let drawnOnce = false;

  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

  /* ---------------------------------------------------------- state helpers -- */
  function setStatus(text) { setText(statusEl, text); }

  function canThrow() { return !S.roundOver && S.throws < THROWS_PER_ROUND; }

  // Deterministic volleys are planned ahead so even rapid presses stay on target:
  // each pending volley hit is simulated in order (including set clears and relights)
  // to find the lantern the next press should aim at.
  function nearestUnhit(v) {
    let best = -1;
    let bestD = Infinity;
    for (let i = 0; i < TARGET_COUNT; i++) {
      if (v[i]) continue;
      const d = Math.abs(TARGET_SPECS[i].x - 0.5);
      if (d < bestD - 1e-6) { bestD = d; best = i; }
    }
    return best;
  }
  function pendingPlan() {
    const plan = [];
    for (const b of S.flying) if (b.autoTarget !== null) plan.push(b.autoTarget);
    for (const o of S.queue) plan.push(o.target);
    return plan;
  }
  function virtualAfterPending() {
    const v = S.targets.map(t => t.hit);
    if (v.every(Boolean)) v.fill(false);
    for (const idx of pendingPlan()) {
      let t = idx;
      if (t < 0 || t >= TARGET_COUNT || v[t]) {
        const alt = nearestUnhit(v);
        if (alt < 0) { v.fill(false); t = nearestUnhit(v); }
        else t = alt;
      }
      if (t < 0) continue;
      v[t] = true;
      if (v.every(Boolean)) v.fill(false);
    }
    return v;
  }
  function predictedAim() {
    const n = nearestUnhit(virtualAfterPending());
    return n >= 0 ? n : 1;
  }
  function chooseAimIndex() { return nearestUnhit(S.targets.map(t => t.hit)); }

  function syncUI() {
    setText(scoreEl, `${S.score} điểm`);
    setText(throwsEl, `${S.throws} / ${THROWS_PER_ROUND} lượt`);
    setText(bestEl, `${S.best} điểm`);
    setText(comboEl, `×${S.combo}`);

    root.dataset.throws = String(S.throws);
    root.dataset.hits = String(S.hits);
    root.dataset.score = String(S.score);
    root.dataset.roundOver = S.roundOver ? '1' : '0';
    root.dataset.roundover = S.roundOver ? '1' : '0'; // tolerate both dataset spellings
    root.dataset.targets = String(TARGET_COUNT);
    root.dataset.aim = String(S.aim);
    root.dataset.best = String(S.best);
    root.dataset.combo = String(S.combo);
    root.dataset.streak = String(S.streak);

    throwBtn.disabled = S.roundOver || S.throws >= THROWS_PER_ROUND;
    canvas.dataset.roundOver = S.roundOver ? '1' : '0';
    if (cornerEl) {
      setText(cornerEl, S.roundOver
        ? 'Hết lượt · Chơi lại nhé'
        : `${THROWS_PER_ROUND - S.throws} lượt · 3 đèn`);
    }

    for (let i = 0; i < TARGET_COUNT; i++) {
      const el = targetEls[i];
      const t = S.targets[i];
      if (!el) continue;
      const aimed = i === S.aim && !t.hit && !S.roundOver;
      el.setAttribute('aria-pressed', aimed ? 'true' : 'false');
      el.dataset.hit = t.hit ? '1' : '0';
      el.disabled = t.hit || S.roundOver;
      const stateText = t.hit ? 'Đã trúng' : (aimed ? 'Đang nhắm' : 'Chưa trúng');
      setText(el.querySelector('.snowball-target-state'), stateText);
      el.setAttribute('aria-label', `${TARGET_SPECS[i].label} — ${stateText.toLowerCase()}`);
    }
  }

  /* ---- resetting / relighting ---- */
  function relightNow() {
    S.pendingRelightAt = 0;
    for (let i = 0; i < TARGET_COUNT; i++) {
      const t = S.targets[i];
      t.hit = false;
      t.flash = 0.6;
      t.spawn = 0;
      t.wobble = 0;
      t.wobbleVel = 0;
    }
    S.aim = predictedAim();
    syncUI();
    ensureLoop();
  }

  function resetRound() {
    S.throws = 0; S.hits = 0; S.misses = 0; S.score = 0; S.streak = 0; S.combo = 0;
    S.roundOver = false;
    S.aim = 1;
    S.pendingRelightAt = 0;
    S.flying.length = 0;
    S.queue.length = 0;
    S.effects.length = 0;
    S.pointer = null;
    S.armKick = 0;
    for (const t of S.targets) { t.hit = false; t.spawn = 1; t.flash = 0; t.wobble = 0; t.wobbleVel = 0; }
    updateTargets(0);
    setStatus('Ván mới! Bạn có 8 lượt ném. Chúc bạn may mắn!');
    syncUI();
    ensureLoop();
    redraw();
  }

  /* ---- throwing ---- */
  function launchBall(toX, toY, autoTarget) {
    const ball = {
      fromX: origin.x, fromY: origin.y, toX, toY, autoTarget,
      t: 0,
      dur: prefersReduced() ? 0.3 : 0.52,
      arc: arcHeight,
      x: origin.x, y: origin.y, lastX: origin.x, lastY: origin.y,
      trail: [],
    };
    S.flying.push(ball);
    S.armKick = 1;
    ensureLoop();
    return ball;
  }

  // Start the next deterministic volley throw when the lane is clear.
  function kickQueue() {
    if (!S.queue.length) return;
    if (S.flying.some(b => b.autoTarget !== null)) return;
    if (S.pendingRelightAt) relightNow();
    const order = S.queue[0];
    let idx = order.target;
    if (idx < 0 || idx >= TARGET_COUNT || S.targets[idx].hit) {
      const alt = chooseAimIndex();
      if (alt < 0) return; // nothing lit yet; the relight timer will retry
      idx = alt;
    }
    S.queue.shift();
    const t = S.targets[idx];
    launchBall(t.cx, t.cy, idx);
    S.aim = predictedAim();
    syncUI();
  }

  function throwAtAim() {
    if (!canThrow()) return false;
    if (S.pendingRelightAt) relightNow();
    let idx = virtualNextForThrow();
    if (idx < 0) return false;
    S.throws++;
    S.queue.push({ target: idx });
    S.aim = predictedAim();
    setStatus(`Tuyết đang bay tới ${TARGET_SPECS[idx].name}…`);
    kickQueue();
    syncUI();
    ensureLoop();
    return true;
  }

  // Target for a new deterministic throw: respect an explicit arrow/chip aim when
  // that lantern is still lit, otherwise take the simulated next lantern.
  function virtualNextForThrow() {
    if (S.aim >= 0 && S.aim < TARGET_COUNT && !S.targets[S.aim].hit) return S.aim;
    return nearestUnhit(virtualAfterPending());
  }

  function pointerThrowAt(x, y) {
    if (!canThrow()) return false;
    if (S.pendingRelightAt) { relightNow(); kickQueue(); }
    S.throws++;
    launchBall(clamp(x, 0, view.w), clamp(y, 0, view.h), null);
    syncUI();
    ensureLoop();
    return true;
  }

  /* ---- resolving a landed throw ---- */
  function settleRoundIfDone(prefix) {
    if (S.roundOver) return;
    if (S.throws >= THROWS_PER_ROUND && S.flying.length === 0 && S.queue.length === 0) endRound(prefix || '');
  }

  function endRound(prefix) {
    S.roundOver = true;
    S.pendingRelightAt = 0;
    let record = false;
    let saved = true;
    if (S.score > S.best) {
      S.best = S.score;
      record = true;
      saved = writeBest(S.best);
      emitProgress(S.best);
    }
    const tail = record
      ? (saved ? 'Kỷ lục mới!' : 'Kỷ lục mới! (Trình duyệt chặn lưu, kỷ lục chỉ giữ trong phiên này.)')
      : `Kỷ lục hiện tại: ${S.best} điểm.`;
    setStatus(`${prefix}Hết 8 lượt! Bạn trúng ${S.hits}/${THROWS_PER_ROUND} lần và đạt ${S.score} điểm. ${tail}`);
    syncUI();
    redraw();
  }

  function registerHit(idx, ball) {
    const t = S.targets[idx];
    const spec = TARGET_SPECS[idx];
    if (t.hit) { registerMiss(ball); return 'Hụt rồi. '; }

    t.hit = true;
    t.flash = 1;
    if (!prefersReduced()) t.wobbleVel += 2.3;

    S.hits++;
    S.streak++;
    S.score += HIT_POINTS;

    const cx = t.cx;
    const cy = t.cy;
    const left = THROWS_PER_ROUND - S.throws;
    const moreThrows = S.queue.length > 0 || left > 0;
    let bonus = 0;
    let relit = false;
    if (S.targets.every(x => x.hit) && moreThrows) {
      bonus = SET_BONUS;
      S.score += SET_BONUS;
      S.combo++;
      S.pendingRelightAt = S.clock + 0.44;
      relit = true;
    }

    spawnHitBurst(cx, cy, idx, HIT_POINTS, bonus);

    // Keep the reticle on the lantern the next deterministic press will hit.
    S.aim = predictedAim();

    let msg = `Trúng ${spec.name}! ${HIT_POINTS} điểm.`;
    if (relit) msg += ` Thưởng thắp lại đủ 3 đèn +${SET_BONUS} điểm.`;
    if (S.streak >= 2) msg += ` Chuỗi ${S.streak} lần trúng.`;
    setStatus(msg);
    syncUI();
    return msg + ' ';
  }

  function registerMiss(ball) {
    S.misses++;
    S.streak = 0;
    S.combo = 0;
    spawnMissPuff(ball.x, ball.y);
    const left = THROWS_PER_ROUND - S.throws;
    if (left > 0) setStatus(`Hụt rồi, còn ${left} lượt.`);
    syncUI();
    return 'Hụt rồi. ';
  }

  function updateFlight(dt) {
    if (!S.flying.length) return;
    let resolvedPrefix = null;
    for (let i = S.flying.length - 1; i >= 0; i--) {
      const b = S.flying[i];
      const prevX = b.lastX;
      const prevY = b.lastY;
      b.t += dt / b.dur;
      const tt = Math.min(1, b.t);
      const nx = lerp(b.fromX, b.toX, tt);
      const ny = lerp(b.fromY, b.toY, tt) - Math.sin(Math.PI * tt) * b.arc;
      b.x = nx;
      b.y = ny;
      b.trail.push({ x: prevX, y: prevY });
      if (b.trail.length > 9) b.trail.shift();
      b.lastX = nx;
      b.lastY = ny;

      let hitIdx = -1;
      if (b.autoTarget !== null) {
        // Deterministic volley throw: only its own lantern can stop it.
        const c = S.targets[b.autoTarget];
        if (!c.hit && Math.hypot(c.cx - nx, c.cy - ny) <= radius) hitIdx = b.autoTarget;
      } else {
        // Free throw: any lit lantern the snowball passes through is a hit.
        for (let j = 0; j < TARGET_COUNT; j++) {
          const c = S.targets[j];
          if (c.hit) continue;
          if (segmentDistance(c.cx, c.cy, prevX, prevY, nx, ny) <= radius) { hitIdx = j; break; }
        }
      }

      if (hitIdx >= 0) {
        S.flying.splice(i, 1);
        resolvedPrefix = registerHit(hitIdx, b);
        kickQueue();
        syncUI();
        continue;
      }

      if (b.t >= 1) {
        S.flying.splice(i, 1);
        if (b.autoTarget !== null) {
          let idx = b.autoTarget;
          if (S.targets[idx].hit) {
            // Sniped by a pointer throw mid-flight: be generous, redirect to a lit lantern.
            const alt = chooseAimIndex();
            if (alt >= 0) idx = alt;
            else { resolvedPrefix = registerMiss(b); kickQueue(); syncUI(); continue; }
          }
          resolvedPrefix = registerHit(idx, b);
        } else {
          resolvedPrefix = registerMiss(b);
        }
        kickQueue();
        syncUI();
      }
    }
    settleRoundIfDone(resolvedPrefix || '');
  }

  /* ---- aim selection ---- */
  function moveAim(dir) {
    if (S.roundOver) return;
    if (S.pendingRelightAt) { relightNow(); kickQueue(); }
    let i = S.aim;
    for (let step = 0; step < TARGET_COUNT; step++) {
      i = (i + dir + TARGET_COUNT) % TARGET_COUNT;
      if (!S.targets[i].hit) {
        S.aim = i;
        S.pointer = null;
        syncUI();
        redraw();
        return;
      }
    }
  }

  function setAim(idx) {
    if (S.roundOver || idx < 0 || idx >= TARGET_COUNT) return;
    if (S.targets[idx].hit) return;
    if (S.pendingRelightAt) { relightNow(); kickQueue(); }
    S.aim = idx;
    S.pointer = null;
    syncUI();
    redraw();
  }

  /* ------------------------------------------------------------- geometry -- */
  function qPoint(p0, p1, p2, t) {
    const a = (1 - t) * (1 - t);
    const b = 2 * (1 - t) * t;
    const c = t * t;
    return { x: a * p0.x + b * p1.x + c * p2.x, y: a * p0.y + b * p1.y + c * p2.y };
  }

  function ribbonCurve() {
    const w = view.w, h = view.h;
    return {
      p0: { x: -0.02 * w, y: h * 0.055 },
      p1: { x: 0.5 * w, y: h * 0.055 + 2 * h * 0.12 },
      p2: { x: 1.02 * w, y: h * 0.055 },
    };
  }

  function computeLayout() {
    const w = Math.max(1, view.w), h = Math.max(1, view.h);
    k = clamp(Math.min(w / 640, h / 320), 0.55, 1.3);
    radius = 46 * k;
    arcHeight = Math.max(46, 84 * k);
    const rc = ribbonCurve();
    geo = TARGET_SPECS.map(spec => {
      // x is linear along the ribbon bezier, so u maps directly from the x fraction.
      const u = clamp((spec.x * w - rc.p0.x) / (rc.p2.x - rc.p0.x), 0, 1);
      const pt = qPoint(rc.p0, rc.p1, rc.p2, u);
      const len = h * 0.085 + radius * 1.18;
      return { px: pt.x, py: pt.y, len };
    });
    origin = { x: w * 0.5, y: h * 0.86 };
  }

  function updateTargets(dt) {
    const reduce = prefersReduced();
    for (let i = 0; i < TARGET_COUNT; i++) {
      const g = geo[i];
      const t = S.targets[i];
      const spec = TARGET_SPECS[i];
      if (!g) continue;
      let a = spec.tilt;
      if (!reduce) {
        a += Math.sin(S.time * spec.speed + spec.phase) * 0.045;
        const steps = Math.max(1, Math.ceil(dt / 0.016) || 1);
        const h = dt / steps;
        for (let s = 0; s < steps; s++) {
          t.wobbleVel += (-t.wobble * 86 - t.wobbleVel * 5.2) * h;
          t.wobble += t.wobbleVel * h;
        }
        t.wobble = clamp(t.wobble, -0.42, 0.42);
        a += t.wobble;
      } else {
        t.wobble = 0;
        t.wobbleVel = 0;
      }
      t.angle = a;
      t.cx = g.px + Math.sin(a) * g.len;
      t.cy = g.py + Math.cos(a) * g.len;
      if (t.spawn < 1) t.spawn = Math.min(1, t.spawn + dt / 0.42);
      if (t.flash > 0) t.flash = Math.max(0, t.flash - dt / 0.5);
    }
    if (!reduce && S.armKick > 0) S.armKick = Math.max(0, S.armKick - dt / 0.34);
  }

  /* ------------------------------------------------------- canvas helpers -- */
  function roundRectPath(g, x, y, w, h, r) {
    const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    g.beginPath();
    g.moveTo(x + rr, y);
    g.lineTo(x + w - rr, y);
    g.quadraticCurveTo(x + w, y, x + w, y + rr);
    g.lineTo(x + w, y + h - rr);
    g.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    g.lineTo(x + rr, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - rr);
    g.lineTo(x, y + rr);
    g.quadraticCurveTo(x, y, x + rr, y);
    g.closePath();
  }

  function star4(g, x, y, outer, inner) {
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = -Math.PI / 2 + i * Math.PI / 4;
      const rr = i % 2 === 0 ? outer : inner;
      const px = x + Math.cos(ang) * rr;
      const py = y + Math.sin(ang) * rr;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
  }

  function metalGrad(g, x0, x1) {
    const gr = g.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, '#fff3c9');
    gr.addColorStop(0.28, '#f1c66d');
    gr.addColorStop(0.55, '#b47a2a');
    gr.addColorStop(0.8, '#f7d68c');
    gr.addColorStop(1, '#9c6720');
    return gr;
  }

  /* --------------------------------------------------- cached static scene -- */
  function drawAurora(g, w, h, offset, rgb, alpha) {
    const base = h * offset;
    const grad = g.createLinearGradient(0, base - h * 0.08, 0, base + h * 0.36);
    grad.addColorStop(0, `rgba(${rgb},0)`);
    grad.addColorStop(0.3, `rgba(${rgb},${alpha})`);
    grad.addColorStop(0.68, `rgba(${rgb},${(alpha * 0.35).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(-w * 0.02, base + h * 0.02);
    g.bezierCurveTo(w * 0.2, base - h * 0.1, w * 0.36, base + h * 0.08, w * 0.56, base + h * 0.02);
    g.bezierCurveTo(w * 0.72, base - h * 0.05, w * 0.84, base + h * 0.12, w * 1.02, base + h * 0.06);
    g.lineTo(w * 1.02, base + h * 0.34);
    g.bezierCurveTo(w * 0.82, base + h * 0.4, w * 0.66, base + h * 0.2, w * 0.5, base + h * 0.27);
    g.bezierCurveTo(w * 0.32, base + h * 0.34, w * 0.18, base + h * 0.22, -w * 0.02, base + h * 0.32);
    g.closePath();
    g.fill();
  }

  function drawHill(g, w, h, baseY, amp, color, crest, flip) {
    const s = flip ? -1 : 1;
    const trace = () => {
      g.moveTo(0, baseY + amp * 0.25);
      g.bezierCurveTo(w * 0.16, baseY - amp * s, w * 0.34, baseY + amp * 0.6 * s, w * 0.52, baseY - amp * 0.1 * s);
      g.bezierCurveTo(w * 0.7, baseY - amp * 0.75 * s, w * 0.86, baseY + amp * 0.55 * s, w, baseY - amp * 0.2 * s);
    };
    g.beginPath();
    g.moveTo(0, h);
    g.lineTo(0, baseY + amp * 0.25);
    g.bezierCurveTo(w * 0.16, baseY - amp * s, w * 0.34, baseY + amp * 0.6 * s, w * 0.52, baseY - amp * 0.1 * s);
    g.bezierCurveTo(w * 0.7, baseY - amp * 0.75 * s, w * 0.86, baseY + amp * 0.55 * s, w, baseY - amp * 0.2 * s);
    g.lineTo(w, h);
    g.closePath();
    g.fillStyle = color;
    g.fill();
    g.beginPath();
    trace();
    g.strokeStyle = crest;
    g.lineWidth = Math.max(1.2, 2.2 * k);
    g.lineCap = 'round';
    g.stroke();
  }

  function drawPine(g, x, baseY, height, halfW, tones) {
    g.fillStyle = tones.trunk;
    g.beginPath();
    g.moveTo(x - halfW * 0.09, baseY);
    g.lineTo(x - halfW * 0.05, baseY - height * 0.22);
    g.lineTo(x + halfW * 0.05, baseY - height * 0.22);
    g.lineTo(x + halfW * 0.09, baseY);
    g.closePath();
    g.fill();
    for (let i = 0; i < 4; i++) {
      const top = baseY - height + i * height * 0.19;
      const bottom = top + height * (0.36 + i * 0.05);
      const hw = halfW * (0.36 + i * 0.215);
      g.beginPath();
      g.moveTo(x, top);
      g.quadraticCurveTo(x + hw * 0.45, top + (bottom - top) * 0.55, x + hw, bottom);
      g.quadraticCurveTo(x + hw * 0.62, bottom + height * 0.035, x + hw * 0.28, bottom - height * 0.008);
      g.quadraticCurveTo(x + hw * 0.1, bottom + height * 0.025, x, bottom + height * 0.012);
      g.quadraticCurveTo(x - hw * 0.1, bottom + height * 0.025, x - hw * 0.28, bottom - height * 0.008);
      g.quadraticCurveTo(x - hw * 0.62, bottom + height * 0.035, x - hw, bottom);
      g.quadraticCurveTo(x - hw * 0.45, top + (bottom - top) * 0.55, x, top);
      g.closePath();
      g.fillStyle = tones.body;
      g.fill();
      if (tones.snow) {
        g.beginPath();
        g.moveTo(x, top);
        g.quadraticCurveTo(x - hw * 0.42, top + (bottom - top) * 0.58, x - hw * 0.93, bottom);
        g.quadraticCurveTo(x - hw * 0.62, bottom + height * 0.035, x - hw * 0.28, bottom - height * 0.008);
        g.quadraticCurveTo(x - hw * 0.12, bottom + height * 0.02, x, bottom - height * 0.002);
        g.quadraticCurveTo(x + hw * 0.08, top + (bottom - top) * 0.55, x, top);
        g.closePath();
        g.fillStyle = tones.snow;
        g.fill();
        g.beginPath();
        g.ellipse(x + hw * 0.7, bottom - height * 0.01, hw * 0.26, Math.max(0.9, height * 0.02), -0.08, 0, Math.PI * 2);
        g.fillStyle = tones.snow;
        g.fill();
      }
    }
  }

  function snowfieldPath(g, w, h) {
    g.beginPath();
    g.moveTo(0, h);
    g.lineTo(0, h * 0.8);
    g.bezierCurveTo(w * 0.1, h * 0.775, w * 0.2, h * 0.83, w * 0.34, h * 0.84);
    g.bezierCurveTo(w * 0.44, h * 0.848, w * 0.56, h * 0.838, w * 0.66, h * 0.835);
    g.bezierCurveTo(w * 0.8, h * 0.83, w * 0.9, h * 0.775, w, h * 0.78);
    g.lineTo(w, h);
    g.closePath();
  }

  function ensureBackground() {
    const stamp = `${view.w}x${view.h}@${view.dpr}`;
    if (bg && bgStamp === stamp) return;
    bgStamp = stamp;
    if (!bg) bg = document.createElement('canvas');
    bg.width = Math.max(1, Math.round(view.w * view.dpr));
    bg.height = Math.max(1, Math.round(view.h * view.dpr));
    const g = bg.getContext('2d');
    if (!g) { bg = null; return; }
    g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    buildBackground(g);
  }

  function buildBackground(g) {
    const w = view.w, h = view.h, kk = k;
    const rnd = mulberry32(0x5eed1e);
    g.save();
    g.lineJoin = 'round';
    g.lineCap = 'round';

    // Winter night sky.
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#040e24');
    sky.addColorStop(0.34, '#0a2144');
    sky.addColorStop(0.66, '#143f6a');
    sky.addColorStop(1, '#28658c');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);

    // Soft horizon glow + aurora ribbons.
    const horizon = g.createRadialGradient(w * 0.52, h * 0.68, 0, w * 0.52, h * 0.68, w * 0.62);
    horizon.addColorStop(0, 'rgba(120,196,236,0.26)');
    horizon.addColorStop(0.55, 'rgba(80,150,210,0.1)');
    horizon.addColorStop(1, 'rgba(60,120,190,0)');
    g.fillStyle = horizon;
    g.fillRect(0, 0, w, h);
    g.save();
    g.globalCompositeOperation = 'lighter';
    drawAurora(g, w, h, 0.1, '96,232,202', 0.14);
    drawAurora(g, w, h, 0.24, '150,140,255', 0.11);
    g.restore();

    // Stars.
    for (let i = 0; i < 74; i++) {
      const x = rnd() * w;
      const y = rnd() * h * 0.56;
      const r = (0.45 + rnd() * 1.15) * kk + 0.15;
      const a = 0.22 + rnd() * 0.66;
      g.fillStyle = `rgba(232,243,255,${a.toFixed(3)})`;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
      if (rnd() < 0.13) {
        g.strokeStyle = `rgba(232,244,255,${(a * 0.65).toFixed(3)})`;
        g.lineWidth = Math.max(0.7, 0.9 * kk);
        g.beginPath();
        g.moveTo(x - r * 3.2, y); g.lineTo(x + r * 3.2, y);
        g.moveTo(x, y - r * 3.2); g.lineTo(x, y + r * 3.2);
        g.stroke();
      }
    }

    // Moon with halo and craters.
    const mx = w * 0.845, my = h * 0.165, mr = Math.min(w, h) * 0.06 + 7 * kk;
    const halo = g.createRadialGradient(mx, my, mr * 0.2, mx, my, mr * 4.4);
    halo.addColorStop(0, 'rgba(210,232,255,0.34)');
    halo.addColorStop(0.36, 'rgba(160,200,245,0.12)');
    halo.addColorStop(1, 'rgba(120,170,230,0)');
    g.fillStyle = halo;
    g.beginPath(); g.arc(mx, my, mr * 4.4, 0, Math.PI * 2); g.fill();
    const moon = g.createRadialGradient(mx - mr * 0.3, my - mr * 0.32, mr * 0.1, mx, my, mr);
    moon.addColorStop(0, '#fffdf2');
    moon.addColorStop(0.62, '#eef4ff');
    moon.addColorStop(1, '#bdd4ee');
    g.fillStyle = moon;
    g.beginPath(); g.arc(mx, my, mr, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(150,176,212,0.28)';
    for (const [dx, dy, rr] of [[-0.26, -0.12, 0.2], [0.28, 0.26, 0.14], [0.04, 0.42, 0.1], [-0.1, 0.1, 0.07]]) {
      g.beginPath(); g.arc(mx + dx * mr, my + dy * mr, rr * mr, 0, Math.PI * 2); g.fill();
    }

    // Distant hills and far pine line.
    drawHill(g, w, h, h * 0.665, h * 0.06, '#163c61', 'rgba(170,212,246,0.24)', false);
    const farPines = [
      [0.025, 0.705, 0.13, 0.07], [0.075, 0.71, 0.175, 0.092], [0.125, 0.7, 0.11, 0.062],
      [0.175, 0.708, 0.09, 0.05], [0.225, 0.71, 0.07, 0.042], [0.3, 0.705, 0.1, 0.056],
      [0.365, 0.7, 0.08, 0.046], [0.62, 0.705, 0.095, 0.054], [0.685, 0.7, 0.125, 0.07],
      [0.75, 0.708, 0.08, 0.048], [0.82, 0.712, 0.145, 0.082], [0.885, 0.705, 0.185, 0.1],
      [0.95, 0.71, 0.14, 0.078],
    ];
    const farTones = { trunk: '#0a2138', body: '#0f3052', snow: 'rgba(188,220,250,0.3)' };
    for (const [x, by, hh, ww] of farPines) drawPine(g, w * x, h * by, h * hh, w * ww * 0.5, farTones);

    drawHill(g, w, h, h * 0.745, h * 0.055, '#0e2b4b', 'rgba(180,216,246,0.26)', true);

    // Near pines framing the snowfield (drawn before the snow covers their feet).
    const nearPines = [
      [0.03, 0.845, 0.34, 0.17], [0.1, 0.85, 0.26, 0.135], [0.16, 0.86, 0.17, 0.095],
      [0.85, 0.86, 0.19, 0.1], [0.915, 0.85, 0.3, 0.15], [0.975, 0.845, 0.36, 0.175],
    ];
    const nearTones = { trunk: '#081a2c', body: '#0a2238', snow: 'rgba(204,230,252,0.5)' };
    for (const [x, by, hh, ww] of nearPines) drawPine(g, w * x, h * by, h * hh, w * ww * 0.5, nearTones);

    // Snowfield.
    snowfieldPath(g, w, h);
    const snowGrad = g.createLinearGradient(0, h * 0.76, 0, h);
    snowGrad.addColorStop(0, '#f3f9ff');
    snowGrad.addColorStop(0.3, '#d3e6fa');
    snowGrad.addColorStop(0.68, '#a8c8ea');
    snowGrad.addColorStop(1, '#7ba2d3');
    g.fillStyle = snowGrad;
    g.fill();
    const crest = () => {
      g.moveTo(0, h * 0.8);
      g.bezierCurveTo(w * 0.1, h * 0.775, w * 0.2, h * 0.83, w * 0.34, h * 0.84);
      g.bezierCurveTo(w * 0.44, h * 0.848, w * 0.56, h * 0.838, w * 0.66, h * 0.835);
      g.bezierCurveTo(w * 0.8, h * 0.83, w * 0.9, h * 0.775, w, h * 0.78);
    };
    g.beginPath(); crest();
    g.strokeStyle = 'rgba(255,255,255,0.82)';
    g.lineWidth = Math.max(1.4, 2.6 * kk);
    g.stroke();
    const drifts = [
      [0.05, 0.89, 0.16, 0.868, 0.28, 0.892], [0.3, 0.94, 0.42, 0.922, 0.55, 0.942],
      [0.66, 0.895, 0.79, 0.882, 0.94, 0.9], [0.74, 0.956, 0.86, 0.946, 0.98, 0.962],
    ];
    for (const [x0, y0, x1, y1, x2, y2] of drifts) {
      g.beginPath();
      g.moveTo(w * x0, h * y0);
      g.quadraticCurveTo(w * x1, h * y1 - h * 0.02, w * x2, h * y2);
      g.strokeStyle = 'rgba(92,134,190,0.3)';
      g.lineWidth = Math.max(1.2, 2.4 * kk);
      g.stroke();
      g.beginPath();
      g.moveTo(w * x0, h * y0 - 3 * kk);
      g.quadraticCurveTo(w * x1, h * y1 - h * 0.02 - 3 * kk, w * x2, h * y2 - 3 * kk);
      g.strokeStyle = 'rgba(255,255,255,0.5)';
      g.lineWidth = Math.max(1, 1.7 * kk);
      g.stroke();
    }
    for (let i = 0; i < 30; i++) {
      const sx = rnd() * w;
      const sy = h * (0.862 + rnd() * 0.125);
      const sr = (0.6 + rnd() * 1.1) * kk;
      g.fillStyle = `rgba(255,255,255,${(0.35 + rnd() * 0.5).toFixed(2)})`;
      g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
    }

    // Gentle vignette to frame the play field.
    const vg = g.createRadialGradient(w * 0.5, h * 0.46, Math.min(w, h) * 0.36, w * 0.5, h * 0.5, Math.max(w, h) * 0.74);
    vg.addColorStop(0, 'rgba(2,8,20,0)');
    vg.addColorStop(1, 'rgba(2,8,20,0.4)');
    g.fillStyle = vg;
    g.fillRect(0, 0, w, h);
    g.restore();
  }

  /* --------------------------------------------------------- ribbon + sky -- */
  function drawTwinkles(g, time, reduce) {
    const w = view.w, h = view.h;
    const rnd = mulberry32(0xa11ce);
    g.save();
    g.fillStyle = '#eaf4ff';
    for (let i = 0; i < 12; i++) {
      const x = rnd() * w;
      const y = rnd() * h * 0.5 + h * 0.025;
      const s = (1.5 + rnd() * 2.3) * k;
      const speed = 1.1 + rnd() * 1.7;
      const phase = rnd() * 6.28;
      const tw = reduce ? 0.6 : 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(time * speed + phase));
      g.globalAlpha = tw;
      star4(g, x, y, s * (0.8 + 0.5 * tw), s * 0.24);
    }
    g.restore();
  }

  function drawRibbon(g, time, reduce) {
    const rc = ribbonCurve();
    const kk = k;
    g.save();
    g.lineCap = 'round';
    // shadow
    g.strokeStyle = 'rgba(3,10,24,0.55)';
    g.lineWidth = Math.max(3.4, 7 * kk);
    g.beginPath();
    g.moveTo(rc.p0.x, rc.p0.y + 2 * kk);
    g.quadraticCurveTo(rc.p1.x, rc.p1.y + 2 * kk, rc.p2.x, rc.p2.y + 2 * kk);
    g.stroke();
    // red velvet ribbon
    g.strokeStyle = '#c8334a';
    g.lineWidth = Math.max(2.2, 4.4 * kk);
    g.beginPath();
    g.moveTo(rc.p0.x, rc.p0.y);
    g.quadraticCurveTo(rc.p1.x, rc.p1.y, rc.p2.x, rc.p2.y);
    g.stroke();
    // sheen dashes
    g.strokeStyle = 'rgba(255,172,184,0.62)';
    g.lineWidth = Math.max(0.9, 1.5 * kk);
    g.setLineDash([Math.max(6, 14 * kk), Math.max(5, 11 * kk)]);
    g.beginPath();
    g.moveTo(rc.p0.x, rc.p0.y - 0.9 * kk);
    g.quadraticCurveTo(rc.p1.x, rc.p1.y - 0.9 * kk, rc.p2.x, rc.p2.y - 0.9 * kk);
    g.stroke();
    g.setLineDash([]);
    // gold thread
    g.strokeStyle = 'rgba(255,222,150,0.85)';
    g.lineWidth = Math.max(0.8, 1.3 * kk);
    g.setLineDash([Math.max(2, 3 * kk), Math.max(7, 12 * kk)]);
    g.beginPath();
    g.moveTo(rc.p0.x, rc.p0.y + 1.4 * kk);
    g.quadraticCurveTo(rc.p1.x, rc.p1.y + 1.4 * kk, rc.p2.x, rc.p2.y + 1.4 * kk);
    g.stroke();
    g.setLineDash([]);

    // Fairy bulbs strung along the ribbon.
    const bulbs = 15;
    const palette = ['255,226,160', '255,150,160', '160,240,220', '255,238,206'];
    for (let i = 0; i < bulbs; i++) {
      if (i === 3 || i === 7 || i === 11) continue; // leave room for the three bows
      const t = 0.045 + (i / (bulbs - 1)) * 0.91;
      const pt = qPoint(rc.p0, rc.p1, rc.p2, t);
      const by = pt.y + 1.3 * kk;
      const col = palette[i % palette.length];
      const tw = reduce ? 0.8 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * 2.2 + i * 1.7));
      const br = Math.max(1.4, 2.3 * kk);
      const glow = g.createRadialGradient(pt.x, by, 0, pt.x, by, br * 3.6);
      glow.addColorStop(0, `rgba(${col},${(0.5 * tw).toFixed(3)})`);
      glow.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = glow;
      g.beginPath(); g.arc(pt.x, by, br * 3.6, 0, Math.PI * 2); g.fill();
      g.fillStyle = `rgba(${col},${(0.62 + 0.38 * tw).toFixed(3)})`;
      g.beginPath(); g.arc(pt.x, by, br, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.85)';
      g.beginPath(); g.arc(pt.x - br * 0.3, by - br * 0.32, br * 0.4, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }

  /* -------------------------------------------------------------- lanterns -- */
  function drawLanternGlow(g, i, time, reduce) {
    const t = S.targets[i];
    if (t.hit) return;
    const spec = TARGET_SPECS[i];
    const s = clamp(t.spawn, 0, 1);
    if (s < 0.03) return;
    const pulse = reduce ? 1 : 1 + 0.06 * Math.sin(time * 1.8 + spec.phase);
    const boost = 1 + t.flash * 0.9;
    const R = radius * 3.5 * pulse * boost;
    g.save();
    g.globalCompositeOperation = 'lighter';
    const halo = g.createRadialGradient(t.cx, t.cy, radius * 0.15, t.cx, t.cy, R);
    halo.addColorStop(0, `rgba(${spec.glow},${(0.5 * s).toFixed(3)})`);
    halo.addColorStop(0.3, `rgba(${spec.glow},${(0.24 * s).toFixed(3)})`);
    halo.addColorStop(0.62, `rgba(${spec.glow},${(0.08 * s).toFixed(3)})`);
    halo.addColorStop(1, `rgba(${spec.glow},0)`);
    g.fillStyle = halo;
    g.beginPath(); g.arc(t.cx, t.cy, R, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  function drawLantern(g, i, time, reduce) {
    const t = S.targets[i];
    const spec = TARGET_SPECS[i];
    const ge = geo[i];
    if (!ge) return;
    const r = radius, kk = k;
    const lit = !t.hit;
    const sc = lit ? easeOutBack(clamp(t.spawn, 0, 1)) : 1;
    if (sc < 0.03) return;
    const a = t.angle;

    g.save();
    g.translate(ge.px, ge.py);
    g.scale(sc, sc);
    const cx = Math.sin(a) * ge.len;
    const cy = Math.cos(a) * ge.len;
    const ringX = Math.sin(a) * (ge.len - r * 1.34);
    const ringY = Math.cos(a) * (ge.len - r * 1.34);

    // Hanging cord from the ribbon down to the bauble hook.
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(3,10,24,0.5)';
    g.lineWidth = Math.max(2.2, 3.6 * kk);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(ringX, ringY); g.stroke();
    g.strokeStyle = lit ? 'rgba(242,214,156,0.95)' : 'rgba(136,150,170,0.7)';
    g.lineWidth = Math.max(1.1, 1.8 * kk);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(ringX, ringY); g.stroke();

    // Little bow tied where the lantern hangs from the ribbon.
    g.fillStyle = lit ? '#ffd88f' : '#8b98ab';
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(-r * 0.36, -r * 0.3, -r * 0.44, r * 0.05);
    g.quadraticCurveTo(-r * 0.2, r * 0.1, 0, 0);
    g.closePath(); g.fill();
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(r * 0.36, -r * 0.3, r * 0.44, r * 0.05);
    g.quadraticCurveTo(r * 0.2, r * 0.1, 0, 0);
    g.closePath(); g.fill();
    g.fillStyle = lit ? '#c9344a' : '#5c687a';
    g.beginPath(); g.arc(0, 0, r * 0.11, 0, Math.PI * 2); g.fill();

    // Hook ring.
    g.strokeStyle = lit ? '#e8b85c' : '#7f8da2';
    g.lineWidth = Math.max(1.4, r * 0.075);
    g.beginPath(); g.arc(ringX, ringY, r * 0.12, 0, Math.PI * 2); g.stroke();

    g.translate(cx, cy);
    g.rotate(a);

    // Metal cap, knob and ridges.
    const capTop = -r * 1.16, capBot = -r * 0.82;
    g.fillStyle = metalGrad(g, -r * 0.3, r * 0.3);
    roundRectPath(g, -r * 0.17, -r * 1.31, r * 0.34, r * 0.21, r * 0.08);
    g.fill();
    g.beginPath();
    g.moveTo(-r * 0.3, capTop + r * 0.04);
    g.quadraticCurveTo(-r * 0.3, capTop, -r * 0.24, capTop);
    g.lineTo(r * 0.24, capTop);
    g.quadraticCurveTo(r * 0.3, capTop, r * 0.3, capTop + r * 0.04);
    g.lineTo(r * 0.46, capBot - r * 0.02);
    g.quadraticCurveTo(r * 0.46, capBot, r * 0.4, capBot);
    g.lineTo(-r * 0.4, capBot);
    g.quadraticCurveTo(-r * 0.46, capBot, -r * 0.46, capBot - r * 0.02);
    g.closePath();
    g.fillStyle = metalGrad(g, -r * 0.5, r * 0.5);
    g.fill();
    g.strokeStyle = 'rgba(60,32,8,0.45)';
    g.lineWidth = Math.max(1, r * 0.035);
    g.stroke();
    g.strokeStyle = 'rgba(92,52,10,0.32)';
    g.lineWidth = Math.max(1, r * 0.04);
    for (const rx of [-0.15, 0.15]) {
      g.beginPath();
      g.moveTo(r * rx * 0.62, capTop + r * 0.05);
      g.lineTo(r * rx * 1.05, capBot - r * 0.02);
      g.stroke();
    }

    // Glass / lacquer bauble body.
    const bodyGrad = g.createRadialGradient(-r * 0.34, -r * 0.38, r * 0.08, 0, 0, r * 1.08);
    if (lit) {
      bodyGrad.addColorStop(0, '#fffdf0');
      bodyGrad.addColorStop(0.18, spec.light);
      bodyGrad.addColorStop(0.52, spec.base);
      bodyGrad.addColorStop(0.84, spec.deep);
      bodyGrad.addColorStop(1, '#241028');
    } else {
      bodyGrad.addColorStop(0, '#93a7c1');
      bodyGrad.addColorStop(0.42, '#4d607b');
      bodyGrad.addColorStop(1, '#1b2a42');
    }
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2);
    g.fillStyle = bodyGrad;
    g.fill();

    g.save();
    g.beginPath(); g.arc(0, 0, r * 0.985, 0, Math.PI * 2); g.clip();
    if (lit) {
      // Warm core glow.
      g.save();
      g.globalCompositeOperation = 'lighter';
      const core = g.createRadialGradient(0, r * 0.12, 0, 0, r * 0.12, r * 0.8);
      core.addColorStop(0, 'rgba(255,250,224,0.92)');
      core.addColorStop(0.36, `rgba(${spec.glow},0.5)`);
      core.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = core;
      g.beginPath(); g.arc(0, r * 0.1, r * 0.82, 0, Math.PI * 2); g.fill();
      g.restore();
      // Glass ribs.
      g.lineCap = 'round';
      g.strokeStyle = 'rgba(255,255,255,0.2)';
      g.lineWidth = Math.max(1, r * 0.045);
      g.beginPath(); g.moveTo(-r * 0.2, -r * 0.92); g.quadraticCurveTo(-r * 0.62, 0, -r * 0.2, r * 0.92); g.stroke();
      g.beginPath(); g.moveTo(r * 0.2, -r * 0.92); g.quadraticCurveTo(r * 0.62, 0, r * 0.2, r * 0.92); g.stroke();
      g.strokeStyle = 'rgba(20,6,30,0.16)';
      g.lineWidth = Math.max(1, r * 0.04);
      g.beginPath(); g.moveTo(-r * 0.12, -r * 0.95); g.quadraticCurveTo(-r * 0.5, 0, -r * 0.12, r * 0.95); g.stroke();
      g.beginPath(); g.moveTo(r * 0.28, -r * 0.92); g.quadraticCurveTo(r * 0.74, 0, r * 0.28, r * 0.92); g.stroke();
      // Inner shade at the bottom.
      const shade = g.createLinearGradient(0, r * 0.2, 0, r);
      shade.addColorStop(0, 'rgba(10,8,30,0)');
      shade.addColorStop(1, 'rgba(10,8,30,0.42)');
      g.fillStyle = shade;
      g.fillRect(-r, r * 0.2, r * 2, r * 0.8);
      // Painted gold band, dots and centre star.
      g.strokeStyle = 'rgba(255,246,214,0.5)';
      g.lineWidth = Math.max(1, r * 0.045);
      g.beginPath(); g.moveTo(-r * 0.74, r * 0.34); g.quadraticCurveTo(0, r * 0.6, r * 0.74, r * 0.34); g.stroke();
      g.fillStyle = 'rgba(255,250,230,0.78)';
      for (const dx of [-0.52, 0, 0.52]) {
        g.beginPath(); g.arc(r * dx, r * (0.42 + (dx === 0 ? 0.05 : 0)), Math.max(1, r * 0.048), 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = 'rgba(255,252,236,0.88)';
      star4(g, 0, -r * 0.18, r * 0.21, r * 0.06);
      // Specular shine.
      g.fillStyle = 'rgba(255,255,255,0.72)';
      g.beginPath(); g.ellipse(-r * 0.36, -r * 0.46, r * 0.24, r * 0.11, -0.62, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.85)';
      g.beginPath(); g.arc(-r * 0.56, -r * 0.18, r * 0.06, 0, Math.PI * 2); g.fill();
      // Warm bounce light along the lower right rim.
      g.strokeStyle = 'rgba(255,236,196,0.5)';
      g.lineWidth = Math.max(1.4, r * 0.07);
      g.lineCap = 'round';
      g.beginPath(); g.arc(0, 0, r * 0.88, 0.35, 1.25); g.stroke();
    } else {
      // Knocked-down lantern: cool, dim glass with a faint rim light.
      const veil = g.createLinearGradient(0, -r, 0, r);
      veil.addColorStop(0, 'rgba(16,30,52,0.32)');
      veil.addColorStop(1, 'rgba(5,12,26,0.76)');
      g.fillStyle = veil;
      g.fillRect(-r, -r, r * 2, r * 2);
      g.strokeStyle = 'rgba(170,198,228,0.42)';
      g.lineWidth = Math.max(1.2, r * 0.055);
      g.lineCap = 'round';
      g.beginPath(); g.arc(0, 0, r * 0.86, 0.4, 1.3); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.22)';
      g.beginPath(); g.ellipse(-r * 0.34, -r * 0.44, r * 0.2, r * 0.09, -0.62, 0, Math.PI * 2); g.fill();
    }
    g.restore();

    g.strokeStyle = lit ? 'rgba(30,10,30,0.4)' : 'rgba(130,160,195,0.35)';
    g.lineWidth = Math.max(1, r * 0.035);
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();

    // Bottom finial, bead and tassel.
    g.fillStyle = lit ? metalGrad(g, -r * 0.2, r * 0.2) : '#63728a';
    roundRectPath(g, -r * 0.2, r * 0.9, r * 0.4, r * 0.2, r * 0.06);
    g.fill();
    g.beginPath(); g.arc(0, r * 1.24, r * 0.11, 0, Math.PI * 2); g.fill();
    g.strokeStyle = lit ? spec.base : '#55657c';
    g.lineWidth = Math.max(1.2, r * 0.06);
    g.beginPath();
    g.moveTo(-r * 0.05, r * 1.34); g.lineTo(-r * 0.08, r * 1.56);
    g.moveTo(r * 0.05, r * 1.34); g.lineTo(r * 0.08, r * 1.56);
    g.stroke();
    g.restore();
  }

  /* --------------------------------------------------------------- snowman -- */
  function drawSnowman(g, time, reduce) {
    const w = view.w, h = view.h, kk = k * 0.94;
    const cx = w * 0.5;
    const torsoR = 25 * kk, headR = 17.5 * kk;
    const baseY = h - 5 * kk;
    const bodyCx = cx - 4 * kk;
    const torsoCy = baseY - torsoR - 4 * kk;
    const headCy = torsoCy - torsoR - headR * 0.72;
    const aimSpec = TARGET_SPECS[clamp(S.aim, 0, TARGET_COUNT - 1)];
    const dir = clamp((aimSpec.x * w - bodyCx) / (w * 0.3), -1, 1);
    const line = (wv) => Math.max(1, wv);

    // Snow mound at bottom centre, where the thrower stands.
    const moundGrad = g.createLinearGradient(0, h - 44 * kk, 0, h);
    moundGrad.addColorStop(0, '#f8fcff');
    moundGrad.addColorStop(0.5, '#d2e5f9');
    moundGrad.addColorStop(1, '#9cbde3');
    g.fillStyle = moundGrad;
    g.beginPath();
    g.ellipse(cx, h + 16 * kk, 134 * kk, 56 * kk, 0, Math.PI, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.8)';
    g.lineWidth = line(2.4 * kk);
    g.lineCap = 'round';
    g.beginPath();
    g.ellipse(cx, h + 16 * kk, 130 * kk, 53 * kk, 0, Math.PI * 1.07, Math.PI * 1.58);
    g.stroke();
    g.fillStyle = 'rgba(96,134,186,0.28)';
    g.beginPath();
    g.ellipse(bodyCx + 6 * kk, h - 7 * kk, 54 * kk, 7 * kk, 0, 0, Math.PI * 2);
    g.fill();

    // Snowballs still in the pile = throws left.
    const remaining = Math.max(0, THROWS_PER_ROUND - S.throws);
    const br = 6.1 * kk;
    for (let i = 0; i < remaining; i++) {
      const row = i < 4 ? 0 : 1;
      const col = i % 4;
      const bx = cx - 108 * kk + col * 12.8 * kk + (row ? 6.4 * kk : 0);
      const by = h - 11 * kk - br - row * (br * 1.62);
      const sg = g.createRadialGradient(bx - br * 0.35, by - br * 0.4, br * 0.1, bx, by, br * 1.1);
      sg.addColorStop(0, '#ffffff');
      sg.addColorStop(0.62, '#dcebfb');
      sg.addColorStop(1, '#9dbde3');
      g.fillStyle = sg;
      g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(80,118,170,0.36)';
      g.lineWidth = line(1.1 * kk);
      g.stroke();
    }

    // Left twig arm, resting.
    const shoulderY = torsoCy - torsoR * 0.28;
    g.strokeStyle = '#5a3a22';
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.lineWidth = line(2.8 * kk);
    g.beginPath();
    g.moveTo(bodyCx - torsoR * 0.86, shoulderY + 2 * kk);
    g.quadraticCurveTo(bodyCx - torsoR * 1.5, shoulderY, bodyCx - torsoR * 1.72, shoulderY - torsoR * 0.6);
    g.stroke();
    g.lineWidth = line(1.9 * kk);
    g.beginPath();
    g.moveTo(bodyCx - torsoR * 1.52, shoulderY - torsoR * 0.24); g.lineTo(bodyCx - torsoR * 1.9, shoulderY - torsoR * 0.18);
    g.moveTo(bodyCx - torsoR * 1.66, shoulderY - torsoR * 0.44); g.lineTo(bodyCx - torsoR * 1.94, shoulderY - torsoR * 0.62);
    g.stroke();

    // Torso.
    const torsoGrad = g.createRadialGradient(bodyCx - torsoR * 0.4, torsoCy - torsoR * 0.45, torsoR * 0.1, bodyCx, torsoCy, torsoR * 1.25);
    torsoGrad.addColorStop(0, '#ffffff');
    torsoGrad.addColorStop(0.55, '#e3f0fc');
    torsoGrad.addColorStop(0.88, '#b8d2ee');
    torsoGrad.addColorStop(1, '#8fb0d8');
    g.fillStyle = torsoGrad;
    g.beginPath(); g.arc(bodyCx, torsoCy, torsoR, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(74,110,160,0.35)';
    g.lineWidth = line(1.5 * kk);
    g.stroke();
    // Coal buttons.
    g.fillStyle = '#223046';
    for (const dy of [0.06, 0.42, 0.78]) {
      const bx = bodyCx + torsoR * 0.04, by = torsoCy + torsoR * (dy - 0.2);
      g.beginPath(); g.arc(bx, by, Math.max(1.2, torsoR * 0.095), 0, Math.PI * 2); g.fill();
    }

    // Head, face and beanie.
    g.save();
    g.translate(bodyCx, headCy);
    g.rotate(dir * 0.09);
    const headGrad = g.createRadialGradient(-headR * 0.35, -headR * 0.4, headR * 0.1, 0, 0, headR * 1.25);
    headGrad.addColorStop(0, '#ffffff');
    headGrad.addColorStop(0.58, '#e4f1fd');
    headGrad.addColorStop(0.9, '#b9d3ef');
    headGrad.addColorStop(1, '#93b4db');
    g.fillStyle = headGrad;
    g.beginPath(); g.arc(0, 0, headR, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(74,110,160,0.35)';
    g.lineWidth = line(1.4 * kk);
    g.stroke();
    // Rosy cheeks.
    g.fillStyle = 'rgba(255,128,150,0.38)';
    g.beginPath(); g.arc(-headR * 0.52, headR * 0.22, headR * 0.22, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(headR * 0.52, headR * 0.22, headR * 0.22, 0, Math.PI * 2); g.fill();
    // Coal eyes with glints.
    g.fillStyle = '#1c2a3f';
    g.beginPath(); g.arc(-headR * 0.32, -headR * 0.12, Math.max(1.1, headR * 0.105), 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(headR * 0.32, -headR * 0.12, Math.max(1.1, headR * 0.105), 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.beginPath(); g.arc(-headR * 0.35, -headR * 0.16, Math.max(0.5, headR * 0.036), 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(headR * 0.29, -headR * 0.16, Math.max(0.5, headR * 0.036), 0, Math.PI * 2); g.fill();
    // Smile of tiny coal dots.
    g.fillStyle = '#1c2a3f';
    for (let mi = -2; mi <= 2; mi++) {
      const ma = mi * 0.3;
      g.beginPath();
      g.arc(Math.sin(ma) * headR * 0.5, headR * 0.3 + Math.cos(ma) * headR * 0.12, Math.max(0.8, headR * 0.055), 0, Math.PI * 2);
      g.fill();
    }
    // Carrot nose follows the aim direction.
    const look = dir < -0.12 ? -1 : 1;
    g.save();
    g.scale(look, 1);
    const noseLen = headR * (0.72 + 0.3 * Math.abs(dir));
    const noseGrad = g.createLinearGradient(headR * 0.1, 0, headR * 0.1 + noseLen, 0);
    noseGrad.addColorStop(0, '#ffa244');
    noseGrad.addColorStop(1, '#e8641a');
    g.fillStyle = noseGrad;
    g.beginPath();
    g.moveTo(headR * 0.08, -headR * 0.06);
    g.lineTo(headR * 0.1 + noseLen, headR * 0.12);
    g.lineTo(headR * 0.08, headR * 0.18);
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(140,50,10,0.35)';
    g.lineWidth = line(1 * kk);
    g.stroke();
    g.restore();
    // Knitted beanie with cream brim and pompom.
    const hatGrad = g.createLinearGradient(-headR, 0, headR, 0);
    hatGrad.addColorStop(0, '#e8495f');
    hatGrad.addColorStop(0.55, '#c92b44');
    hatGrad.addColorStop(1, '#8f1730');
    g.fillStyle = hatGrad;
    g.beginPath(); g.arc(0, -headR * 0.62, headR * 1.02, Math.PI, Math.PI * 2); g.closePath(); g.fill();
    g.strokeStyle = '#ffe7c2';
    g.lineWidth = Math.max(1.4, headR * 0.11);
    g.beginPath(); g.arc(0, -headR * 0.62, headR * 0.84, Math.PI * 1.14, Math.PI * 1.86); g.stroke();
    const brimGrad = g.createLinearGradient(0, -headR * 0.86, 0, -headR * 0.42);
    brimGrad.addColorStop(0, '#fffaf0');
    brimGrad.addColorStop(1, '#ecd8bd');
    g.fillStyle = brimGrad;
    roundRectPath(g, -headR * 1.1, -headR * 0.84, headR * 2.2, headR * 0.42, headR * 0.21);
    g.fill();
    g.strokeStyle = 'rgba(140,100,80,0.25)';
    g.lineWidth = line(1 * kk);
    g.stroke();
    const pom = g.createRadialGradient(-headR * 0.08, -headR * 1.7, headR * 0.04, 0, -headR * 1.64, headR * 0.3);
    pom.addColorStop(0, '#ffffff');
    pom.addColorStop(1, '#c8dcef');
    g.fillStyle = pom;
    g.beginPath(); g.arc(0, -headR * 1.64, headR * 0.27, 0, Math.PI * 2); g.fill();
    g.restore();

    // Red scarf wrapped around the neck, one tail hanging down.
    g.fillStyle = '#d7374e';
    roundRectPath(g, bodyCx - torsoR * 0.76, torsoCy - torsoR * 1.0, torsoR * 1.52, torsoR * 0.36, torsoR * 0.17);
    g.fill();
    g.fillStyle = 'rgba(255,236,200,0.85)';
    g.fillRect(bodyCx - torsoR * 0.7, torsoCy - torsoR * 0.86, torsoR * 1.4, Math.max(1.2, torsoR * 0.065));
    g.fillStyle = '#c22c44';
    roundRectPath(g, bodyCx - torsoR * 1.04, torsoCy - torsoR * 0.82, torsoR * 0.38, torsoR * 0.96, torsoR * 0.12);
    g.fill();
    g.fillStyle = 'rgba(255,236,200,0.8)';
    g.fillRect(bodyCx - torsoR * 1.0, torsoCy - torsoR * 0.36, torsoR * 0.32, Math.max(1.2, torsoR * 0.065));

    // Right throwing arm with a red mitten; kicks up when a throw starts.
    const lift = reduce ? 0.55 : 0.55 + 0.45 * S.armKick;
    const handX = bodyCx + torsoR * (1.5 + 0.42 * lift);
    const handY = shoulderY - torsoR * (0.7 + 0.38 * lift);
    g.strokeStyle = '#5a3a22';
    g.lineWidth = line(2.8 * kk);
    g.beginPath();
    g.moveTo(bodyCx + torsoR * 0.86, shoulderY + 2 * kk);
    g.quadraticCurveTo(bodyCx + torsoR * 1.36, shoulderY - torsoR * 0.1, handX, handY);
    g.stroke();
    g.lineWidth = line(1.9 * kk);
    g.beginPath();
    g.moveTo(bodyCx + torsoR * 1.24, shoulderY - torsoR * 0.28);
    g.lineTo(bodyCx + torsoR * 1.42, shoulderY - torsoR * 0.58);
    g.stroke();
    const mittR = Math.max(3.4, 5.8 * kk);
    g.fillStyle = '#e7d9c4';
    roundRectPath(g, handX - mittR * 0.95, handY - mittR * 0.25, mittR * 1.9, mittR * 0.8, mittR * 0.3);
    g.fill();
    const mitt = g.createRadialGradient(handX - mittR * 0.3, handY - mittR * 0.45, mittR * 0.1, handX, handY, mittR * 1.2);
    mitt.addColorStop(0, '#f2637a');
    mitt.addColorStop(0.6, '#d7374e');
    mitt.addColorStop(1, '#961a34');
    g.fillStyle = mitt;
    g.beginPath(); g.ellipse(handX, handY, mittR, mittR * 1.05, 0.25, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d7374e';
    g.beginPath(); g.ellipse(handX - mittR * 0.55, handY + mittR * 0.3, mittR * 0.45, mittR * 0.32, 0.5, 0, Math.PI * 2); g.fill();
  }

  /* -------------------------------------------------------------- snowfall -- */
  function drawSnowfall(g, time, reduce) {
    const w = view.w, h = view.h, kk = k;
    g.save();
    for (const f of SNOW_FLAKES) {
      let x = f.x, y = f.y;
      if (!reduce) {
        y = (f.y + time * f.speed * (0.55 + 0.75 * f.depth)) % 1;
        x = ((f.x + Math.sin(time * 0.8 + f.phase) * f.sway + (f.drift || 0) * time) % 1 + 1) % 1;
      }
      const size = Math.max(0.6, f.size * (0.5 + 0.65 * f.depth) * clamp(kk, 0.66, 1.2));
      const alpha = 0.22 + 0.55 * f.depth;
      g.fillStyle = `rgba(238,247,255,${alpha.toFixed(3)})`;
      g.beginPath(); g.arc(x * w, y * h, size, 0, Math.PI * 2); g.fill();
      if (f.depth > 0.82) {
        g.fillStyle = 'rgba(255,255,255,0.35)';
        g.beginPath(); g.arc(x * w - size * 0.3, y * h - size * 0.3, size * 0.4, 0, Math.PI * 2); g.fill();
      }
    }
    g.restore();
  }

  /* ------------------------------------------------------- flight + effects -- */
  function drawFlying(g, reduce) {
    const br = Math.max(4.4, 7.4 * k);
    for (const b of S.flying) {
      for (let i = 0; i < b.trail.length; i++) {
        const p = b.trail[i];
        const f = (i + 1) / (b.trail.length + 1);
        g.fillStyle = `rgba(226,242,255,${(0.26 * f).toFixed(3)})`;
        g.beginPath(); g.arc(p.x, p.y, br * (0.35 + 0.6 * f), 0, Math.PI * 2); g.fill();
      }
      const glow = g.createRadialGradient(b.x, b.y, br * 0.4, b.x, b.y, br * 2.9);
      glow.addColorStop(0, 'rgba(212,236,255,0.34)');
      glow.addColorStop(1, 'rgba(212,236,255,0)');
      g.fillStyle = glow;
      g.beginPath(); g.arc(b.x, b.y, br * 2.9, 0, Math.PI * 2); g.fill();
      const grad = g.createRadialGradient(b.x - br * 0.35, b.y - br * 0.4, br * 0.1, b.x, b.y, br * 1.15);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.6, '#e6f1fc');
      grad.addColorStop(0.88, '#b9d4ef');
      grad.addColorStop(1, '#8eb1d8');
      g.fillStyle = grad;
      g.beginPath(); g.arc(b.x, b.y, br, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(60,96,150,0.35)';
      g.lineWidth = Math.max(0.8, 1.1 * k);
      g.stroke();
      g.fillStyle = 'rgba(110,146,190,0.4)';
      const rot = b.t * 5 + b.toX * 0.01;
      for (let s = 0; s < 3; s++) {
        const ang = rot + s * 2.1;
        g.beginPath();
        g.arc(b.x + Math.cos(ang) * br * 0.42, b.y + Math.sin(ang) * br * 0.42, Math.max(0.6, br * 0.11), 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = 'rgba(255,255,255,0.9)';
      g.beginPath(); g.arc(b.x - br * 0.34, b.y - br * 0.36, Math.max(0.7, br * 0.2), 0, Math.PI * 2); g.fill();
    }
  }

  function spawnHitBurst(x, y, idx, points, bonus) {
    const reduce = prefersReduced();
    const spec = TARGET_SPECS[idx];
    const rnd = Math.random;
    const particles = [];
    const count = reduce ? 9 : 22;
    for (let i = 0; i < count; i++) {
      const ang = rnd() * Math.PI * 2;
      const sp = (70 + rnd() * 195) * k * (reduce ? 0.5 : 1);
      particles.push({
        x, y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 42 * k,
        size: (1.4 + rnd() * 2.7) * k,
        color: i % 3 === 0 ? spec.light : (rnd() < 0.5 ? '#ffffff' : '#cfe6ff'),
        glow: i % 3 === 0,
      });
    }
    S.effects.push({
      type: 'burst', x, y, r: radius, color: spec.glow,
      t: 0, dur: reduce ? 0.55 : 0.86, particles,
      text: `+${points}`, bonus,
    });
  }

  function spawnMissPuff(x, y) {
    const reduce = prefersReduced();
    const rnd = Math.random;
    const particles = [];
    const count = reduce ? 5 : 11;
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * (0.15 + rnd() * 0.7);
      const sp = (40 + rnd() * 95) * k * (reduce ? 0.5 : 1);
      particles.push({
        x, y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 22 * k,
        size: (1.3 + rnd() * 2.3) * k,
        color: '#eef6ff',
        glow: false,
      });
    }
    S.effects.push({
      type: 'puff', x, y, r: Math.max(6, 9 * k), color: '190,214,240',
      t: 0, dur: reduce ? 0.4 : 0.56, particles, text: 'Hụt', bonus: 0,
    });
  }

  function updateEffects(dt) {
    for (let i = S.effects.length - 1; i >= 0; i--) {
      const e = S.effects[i];
      e.t += dt;
      const drag = Math.exp(-dt * 1.7);
      for (const p of e.particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 280 * k * dt * (e.type === 'puff' ? 0.55 : 1);
        p.vx *= drag;
        if (e.type === 'puff') p.vy *= Math.exp(-dt * 2.2);
      }
      if (e.t >= e.dur) S.effects.splice(i, 1);
    }
  }

  function drawEffects(g, reduce) {
    for (const e of S.effects) {
      const q = clamp(e.t / e.dur, 0, 1);
      g.save();
      if (e.type === 'burst') {
        const rr = e.r * (0.8 + easeOutCubic(q) * 1.9);
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = `rgba(${e.color},${(0.6 * (1 - q)).toFixed(3)})`;
        g.lineWidth = Math.max(1.4, 3.4 * k * (1 - q * 0.6));
        g.beginPath(); g.arc(e.x, e.y, rr, 0, Math.PI * 2); g.stroke();
        g.restore();
      }
      for (const p of e.particles) {
        const a = clamp(1 - q * 1.05, 0, 1);
        if (a <= 0) continue;
        if (p.glow) {
          g.save();
          g.globalCompositeOperation = 'lighter';
          const gg = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 4);
          gg.addColorStop(0, p.color);
          gg.addColorStop(1, 'rgba(255,255,255,0)');
          g.globalAlpha = a * 0.7;
          g.fillStyle = gg;
          g.beginPath(); g.arc(p.x, p.y, p.size * 4, 0, Math.PI * 2); g.fill();
          g.restore();
        }
        g.globalAlpha = a;
        g.fillStyle = p.color;
        g.beginPath(); g.arc(p.x, p.y, p.size * (1 - q * 0.35), 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;
      if (e.text) {
        const rise = (e.type === 'burst' ? 34 : 20) * k * easeOutCubic(q);
        const pop = e.type === 'burst' ? 1 + 0.25 * Math.sin(Math.min(1, q * 2.2) * Math.PI) : 1;
        const alpha = e.type === 'burst' ? clamp(1 - Math.pow(q, 2.4), 0, 1) : clamp(1 - q * 1.3, 0, 1);
        const fsize = e.type === 'burst' ? Math.max(14, 19 * k) : Math.max(11, 13 * k);
        g.globalAlpha = alpha;
        g.translate(e.x, e.y - e.r * 0.9 - rise);
        g.scale(pop, pop);
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.lineJoin = 'round';
        g.font = `800 ${fsize.toFixed(1)}px ${FONT_STACK}`;
        g.lineWidth = Math.max(3, fsize * 0.24);
        g.strokeStyle = 'rgba(6,18,32,0.75)';
        if (e.type === 'burst') {
          const tg = g.createLinearGradient(0, -fsize * 0.6, 0, fsize * 0.6);
          tg.addColorStop(0, '#fff9dc');
          tg.addColorStop(1, e.bonus ? '#ffd166' : '#ffe4a3');
          g.strokeText(e.text, 0, 0);
          g.fillStyle = tg;
          g.fillText(e.text, 0, 0);
          if (e.bonus) {
            const bs = Math.max(10, 12.5 * k);
            g.font = `700 ${bs.toFixed(1)}px ${FONT_STACK}`;
            g.lineWidth = Math.max(2.4, bs * 0.24);
            g.strokeStyle = 'rgba(6,18,32,0.75)';
            g.strokeText(`thưởng +${e.bonus}`, 0, fsize * 0.9);
            g.fillStyle = '#ffe1a8';
            g.fillText(`thưởng +${e.bonus}`, 0, fsize * 0.9);
          }
        } else {
          g.fillStyle = '#dbe9f8';
          g.strokeText(e.text, 0, 0);
          g.fillText(e.text, 0, 0);
        }
      }
      g.restore();
    }
  }

  function drawReticles(g, time, reduce) {
    const ai = S.aim;
    const at = S.targets[ai];
    if (ai >= 0 && ai < TARGET_COUNT && at && !at.hit && !S.roundOver && at.spawn > 0.55) {
      const rr = radius * 1.42 + 6 * k;
      const dim = S.pointer ? 0.5 : 1;
      g.save();
      g.translate(at.cx, at.cy);
      g.rotate(reduce ? 0 : time * 0.55);
      g.lineCap = 'round';
      g.strokeStyle = 'rgba(4,12,26,0.45)';
      g.lineWidth = Math.max(3, 4.6 * k);
      g.beginPath(); g.arc(0, 0, rr, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = `rgba(255,236,190,${(0.92 * dim).toFixed(3)})`;
      g.lineWidth = Math.max(1.6, 2.4 * k);
      g.setLineDash([Math.max(7, 11 * k), Math.max(5, 8 * k)]);
      g.beginPath(); g.arc(0, 0, rr, 0, Math.PI * 2); g.stroke();
      g.setLineDash([]);
      g.fillStyle = `rgba(255,244,214,${(0.95 * dim).toFixed(3)})`;
      for (let c = 0; c < 4; c++) {
        g.save();
        g.rotate(c * Math.PI / 2);
        g.beginPath();
        g.moveTo(0, -(rr - 2 * k));
        g.lineTo(-5.5 * k, -(rr + 7 * k));
        g.lineTo(5.5 * k, -(rr + 7 * k));
        g.closePath();
        g.fill();
        g.restore();
      }
      g.restore();
    }
    if (S.pointer && !S.roundOver && canThrow()) {
      const px = S.pointer.x, py = S.pointer.y;
      const pr = Math.max(8, 12 * k);
      g.save();
      g.translate(px, py);
      g.lineCap = 'round';
      g.strokeStyle = 'rgba(4,12,26,0.55)';
      g.lineWidth = Math.max(3, 4.2 * k);
      g.beginPath(); g.arc(0, 0, pr, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(255,240,205,0.95)';
      g.lineWidth = Math.max(1.4, 2 * k);
      g.beginPath(); g.arc(0, 0, pr, 0, Math.PI * 2); g.stroke();
      g.beginPath();
      for (let c = 0; c < 4; c++) {
        const a = c * Math.PI / 2;
        g.moveTo(Math.cos(a) * (pr + 3 * k), Math.sin(a) * (pr + 3 * k));
        g.lineTo(Math.cos(a) * (pr + 7 * k), Math.sin(a) * (pr + 7 * k));
      }
      g.stroke();
      g.fillStyle = 'rgba(255,244,214,0.95)';
      g.beginPath(); g.arc(0, 0, Math.max(1.5, 2.2 * k), 0, Math.PI * 2); g.fill();
      g.restore();
    }
  }

  /* ------------------------------------------------------------- rendering -- */
  function draw() {
    if (destroyed || !ctx) return;
    if (view.w < 2 || view.h < 2) return;
    const reduce = prefersReduced();
    const time = reduce ? 0 : S.time;
    ensureBackground();
    const g = ctx;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    if (bg) g.drawImage(bg, 0, 0);
    g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    drawTwinkles(g, time, reduce);
    drawRibbon(g, time, reduce);
    for (let i = 0; i < TARGET_COUNT; i++) drawLanternGlow(g, i, time, reduce);
    for (let i = 0; i < TARGET_COUNT; i++) drawLantern(g, i, time, reduce);
    drawSnowman(g, time, reduce);
    drawSnowfall(g, time, reduce);
    drawFlying(g, reduce);
    drawEffects(g, reduce);
    drawReticles(g, time, reduce);
    canvas.dataset.frames = String((Number(canvas.dataset.frames) || 0) + 1);
    drawnOnce = true;
  }

  function resize() {
    if (destroyed) return false;
    const rect = canvas.getBoundingClientRect();
    const cw = Math.round(rect.width);
    const ch = Math.round(rect.height);
    if (cw < 2 || ch < 2) return false;
    const dpr = clamp(window.devicePixelRatio || 1, 1, MAX_DPR);
    if (cw === view.w && ch === view.h && dpr === view.dpr && drawnOnce) return true;
    view.w = cw;
    view.h = ch;
    view.dpr = dpr;
    canvas.width = Math.max(1, Math.round(cw * dpr));
    canvas.height = Math.max(1, Math.round(ch * dpr));
    computeLayout();
    updateTargets(0);
    bgStamp = '';
    draw();
    return true;
  }

  /* ------------------------------------------------------------ frame loop -- */
  function needsAnimation() {
    if (destroyed || !onScreen || document.hidden) return false;
    if (S.flying.length || S.effects.length || S.queue.length || S.pendingRelightAt) return true;
    if (prefersReduced()) {
      for (const t of S.targets) if (t.spawn < 1 || t.flash > 0) return true;
      return false;
    }
    return true; // ambient sway, snowfall, glints
  }

  function frame(ts) {
    rafId = 0;
    if (destroyed) return;
    if (!onScreen || document.hidden) { lastTs = 0; return; }
    const reduce = prefersReduced();
    let dt = lastTs ? (ts - lastTs) / 1000 : 0;
    lastTs = ts;
    if (!(dt > 0)) dt = 0;
    dt = Math.min(dt, 0.05);
    S.clock += dt;
    if (!reduce) S.time += dt;
    updateTargets(dt);
    updateFlight(dt);
    updateEffects(dt);
    if (S.pendingRelightAt && S.clock >= S.pendingRelightAt) { relightNow(); kickQueue(); }
    draw();
    if (needsAnimation()) {
      if (!rafId) rafId = requestAnimationFrame(frame);
    } else {
      lastTs = 0;
    }
  }

  function ensureLoop() {
    if (destroyed || rafId) return;
    if (!onScreen || document.hidden) return;
    if (!needsAnimation()) { draw(); return; }
    lastTs = 0;
    rafId = requestAnimationFrame(frame);
  }

  function redraw() {
    if (destroyed || view.w < 2 || view.h < 2) return;
    draw();
  }

  function onVisibility() {
    if (destroyed) return;
    if (document.hidden) {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      lastTs = 0;
      return;
    }
    if (onScreen) { resize(); ensureLoop(); }
  }

  /* --------------------------------------------------------------- events -- */
  function eventPos(e) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: (e.clientX - rect.left) * (view.w / rect.width),
      y: (e.clientY - rect.top) * (view.h / rect.height),
    };
  }

  function clearPointer() {
    if (!S.pointer) return;
    S.pointer = null;
    if (!rafId) redraw();
  }

  function onPointerMove(e) {
    if (e.pointerType === 'touch') return;
    if (S.roundOver) { clearPointer(); return; }
    const pos = eventPos(e);
    if (!pos) return;
    S.pointer = { x: pos.x, y: pos.y };
    if (!rafId) redraw();
  }

  function onPointerLeave() { clearPointer(); }

  function onPointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (!canThrow()) return;
    const pos = eventPos(e);
    if (!pos) return;
    if (e.cancelable) e.preventDefault();
    try { canvas.focus({ preventScroll: true }); } catch { /* ignore */ }
    if (e.pointerType !== 'touch') S.pointer = { x: pos.x, y: pos.y };
    else S.pointer = null;
    pointerThrowAt(pos.x, pos.y);
    if (!rafId) redraw();
  }

  function onKeyDown(e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const key = e.key;
    const tgt = e.target;
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      const onCanvas = tgt === canvas;
      const onChip = !!(tgt && tgt.closest && tgt.closest('.snowball-target'));
      if (!onCanvas && !onChip) return;
      e.preventDefault();
      moveAim(key === 'ArrowLeft' ? -1 : 1);
      return;
    }
    if (tgt === canvas && (key === ' ' || key === 'Spacebar' || key === 'Enter')) {
      e.preventDefault();
      if (e.repeat) return;
      if (S.roundOver) return; // keep the final score summary in the live region
      if (!throwAtAim()) return;
    }
  }

  function onThrowClick() { throwAtAim(); }
  function onResetClick() { resetRound(); }
  function onTargetClick(e) {
    const btn = e.currentTarget;
    const idx = Number(btn && btn.dataset ? btn.dataset.target : NaN);
    if (Number.isInteger(idx)) setAim(idx);
  }
  function onWindowResize() {
    if (destroyed) return;
    if (resize() && onScreen) ensureLoop();
  }
  function onMotionChange() {
    if (destroyed) return;
    canvas.dataset.motion = prefersReduced() ? 'reduce' : 'full';
    updateTargets(0);
    ensureLoop();
    if (!rafId) redraw();
  }

  throwBtn.addEventListener('click', onThrowClick);
  resetBtn.addEventListener('click', onResetClick);
  for (const el of targetEls) el.addEventListener('click', onTargetClick);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerleave', onPointerLeave);
  canvas.addEventListener('pointercancel', onPointerLeave);
  root.addEventListener('keydown', onKeyDown);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('resize', onWindowResize, { passive: true });
  if (reducedQuery) {
    if (typeof reducedQuery.addEventListener === 'function') reducedQuery.addEventListener('change', onMotionChange);
    else if (typeof reducedQuery.addListener === 'function') reducedQuery.addListener(onMotionChange);
  }
  const motionObserver = typeof MutationObserver !== 'undefined' ? new MutationObserver(onMotionChange) : null;
  if (motionObserver) motionObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });

  const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(entries => {
    if (destroyed) return;
    for (const en of entries) {
      if (en.target !== root) continue;
      onScreen = en.isIntersecting;
      if (!onScreen) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
        lastTs = 0;
      } else {
        resize();
        ensureLoop();
      }
    }
  }, { threshold: 0.02 }) : null;
  if (io) io.observe(root);

  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
    if (destroyed) return;
    if (resize() && onScreen) ensureLoop();
  }) : null;
  if (ro) ro.observe(canvas);

  /* ----------------------------------------------------------------- init -- */
  canvas.dataset.backend = 'canvas2d';
  canvas.dataset.motion = prefersReduced() ? 'reduce' : 'full';
  setStatus('Sẵn sàng! Nhắm đèn lồng rồi nhấn Ném tuyết! hoặc chạm vào màn hình tuyết.');
  computeLayout();
  updateTargets(0);
  syncUI();
  resize();
  ensureLoop();

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    if (io) io.disconnect();
    if (ro) ro.disconnect();
    if (motionObserver) motionObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('resize', onWindowResize);
    if (reducedQuery) {
      if (typeof reducedQuery.removeEventListener === 'function') reducedQuery.removeEventListener('change', onMotionChange);
      else if (typeof reducedQuery.removeListener === 'function') reducedQuery.removeListener(onMotionChange);
    }
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerleave', onPointerLeave);
    canvas.removeEventListener('pointercancel', onPointerLeave);
    root.removeEventListener('keydown', onKeyDown);
    throwBtn.removeEventListener('click', onThrowClick);
    resetBtn.removeEventListener('click', onResetClick);
    for (const el of targetEls) el.removeEventListener('click', onTargetClick);
    const entry = MOUNTED.get(root);
    if (entry && entry.destroy === destroy) MOUNTED.delete(root);
    for (const attr of ['data-mounted', 'data-throws', 'data-hits', 'data-score', 'data-round-over', 'data-roundover', 'data-targets', 'data-aim', 'data-best', 'data-combo', 'data-streak']) {
      root.removeAttribute(attr);
    }
    if (root.firstElementChild === shell) root.replaceChildren();
    bg = null;
  }

  const api = {
    root, throwAtAim, reset: resetRound, moveAim, setAim, pointerThrowAt, destroy,
    snapshot: () => ({
      throws: S.throws, hits: S.hits, misses: S.misses, score: S.score, streak: S.streak, combo: S.combo,
      roundOver: S.roundOver, aim: S.aim,
      hitsLit: S.targets.map(t => t.hit),
      flying: S.flying.map(b => ({ auto: b.autoTarget, t: Number(b.t.toFixed(2)) })),
      queue: S.queue.map(o => o.target), pendingRelight: !!S.pendingRelightAt,
    }),
  };
  return { root, api, destroy };
}

/* -------------------------------------------------------------- snowflakes -- */
const SNOW_FLAKES = (() => {
  const rnd = mulberry32(0x51f0a7);
  const list = [];
  for (let i = 0; i < 48; i++) {
    list.push({
      x: rnd(), y: rnd(), depth: 0.3 + rnd() * 0.7,
      size: 0.9 + rnd() * 2.1,
      speed: 0.03 + rnd() * 0.06,
      phase: rnd() * Math.PI * 2,
      sway: 0.012 + rnd() * 0.03,
      drift: (rnd() - 0.5) * 0.025,
    });
  }
  return list;
})();

/* ------------------------------------------------------------- self-mount -- */
const MOUNTED = new WeakMap();
let current = null;
let observer = null;
let scanQueued = false;

function findRoot() {
  let list = [];
  try { list = [...document.querySelectorAll('#snowball-game')]; } catch { list = []; }
  if (!list.length) return document.getElementById('snowball-game');
  if (current && current.root.isConnected && list.includes(current.root)) return current.root;
  return list[list.length - 1];
}

function mountSnowball(target) {
  const root = target && target.nodeType === 1 ? target : findRoot();
  if (!root) return null;
  const existing = MOUNTED.get(root);
  if (existing && existing.root.isConnected) return existing.api;
  if (existing) { try { existing.destroy(); } catch { /* ignore */ } }
  if (current && current.root !== root) {
    const prev = current;
    current = null;
    try { prev.destroy(); } catch { /* ignore */ }
  }
  ensureStyles();
  root.classList.add('snowball-game');
  const shell = buildShell();
  root.replaceChildren(shell);
  root.dataset.mounted = '1';
  const inst = createGame(root, shell);
  MOUNTED.set(root, inst);
  current = inst;
  return inst.api;
}

function scan() {
  if (current) {
    const shell = current.root.firstElementChild;
    const alive = !!(shell && shell.classList.contains('snowball-shell'));
    const latest = findRoot();
    if (!current.root.isConnected || !alive || (latest && latest !== current.root)) {
      // Yew replaced or wiped the element: tear the old instance down first.
      const old = current;
      current = null;
      try { old.destroy(); } catch { /* ignore */ }
    }
  }
  const root = findRoot();
  if (!root) return;
  const entry = MOUNTED.get(root);
  if (!entry) mountSnowball(root);
  else if (current !== entry) {
    if (current) { try { current.destroy(); } catch { /* ignore */ } }
    current = entry;
  }
}

function queueScan() {
  if (scanQueued) return;
  scanQueued = true;
  const run = () => { scanQueued = false; scan(); };
  if (typeof queueMicrotask === 'function') queueMicrotask(run);
  else Promise.resolve().then(run);
}

function startObserver() {
  if (observer) return;
  const host = document.body || document.documentElement;
  if (!host || typeof MutationObserver === 'undefined') return;
  observer = new MutationObserver(records => {
    for (const rec of records) {
      if (rec.type === 'childList') { queueScan(); return; }
    }
  });
  observer.observe(host, { childList: true, subtree: true });
}

function boot() {
  startObserver();
  scan();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
// If the module ran before <body> existed, start watching as soon as it appears.
if (!document.body && typeof MutationObserver !== 'undefined') {
  const bodyWatcher = new MutationObserver(() => {
    if (!document.body) return;
    bodyWatcher.disconnect();
    boot();
  });
  bodyWatcher.observe(document.documentElement, { childList: true });
}

export { mountSnowball };
export default mountSnowball;
