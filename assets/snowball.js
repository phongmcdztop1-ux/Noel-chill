/* Noël — "Ném tuyết trúng đèn lồng" mini-game vô tận.
 * Vanilla ES module, zero dependencies. Self-mounts inside #snowball-game,
 * renders its own UI + Canvas2D scene, and keeps working when Yew swaps
 * the element out from under it (MutationObserver + WeakMap guard).
 * Endless waves: 3 tim, đèn đặc biệt (vàng / băng / hoa tuyết / pháo / Tuyết tinh),
 * hệ số chuỗi và phép tuyết chọn sau mỗi đợt. Best score stays in
 * localStorage['noel-snowball-best-v1'] and emits noel:progress { snowball }.
 */
const STYLE_ID = 'snowball-styles';
const BEST_KEY = 'noel-snowball-best-v1';
const TARGET_COUNT = 3;
const BASE_WAVE_THROWS = 6;
const BASE_LIVES = 3;
const CYCLE_DELAY = 0.38;
const GRACE_TIME = 0.75;
const MAX_DPR = 1.5;

/* Phép tuyết — thưởng sau mỗi đợt, cộng dồn có giới hạn. */
const PERKS = [
  { id: 'shield', name: 'Khiên băng', glyph: '❄', desc: 'Mỗi đợt có thêm 1 khiên đỡ một lần hụt hoặc trúng pháo.', max: 4 },
  { id: 'heart', name: 'Tuyết ấm', glyph: '♥', desc: '+1 tim tối đa và hồi ngay 1 tim khi chọn.', max: 2 },
  { id: 'score', name: 'Lộc vàng', glyph: '★', desc: 'Mọi điểm nhận được nhân thêm ×1,2 (cộng dồn).', max: 4 },
  { id: 'ice', name: 'Băng vĩnh cửu', glyph: '✳', desc: 'Đèn băng nhiều hơn, đóng băng lâu hơn, đèn đung đưa chậm hơn.', max: 4 },
  { id: 'combo', name: 'Tay ném nóng', glyph: '⚡', desc: 'Hệ số chuỗi bắt đầu cao hơn +0,5 (cộng dồn).', max: 4 },
  { id: 'gold', name: 'Mắt vàng', glyph: '✦', desc: 'Đèn vàng nhiều hơn, mỗi đèn vàng thưởng thêm +10 điểm × hệ số.', max: 4 },
];
const PERK_BY_ID = Object.fromEntries(PERKS.map(p => [p.id, p]));
const ROLE_LABELS = {
  normal: '', gold: 'Vàng ×2', ice: 'Băng +1 tim', snow: 'Hoa tuyết +1 lượt',
  bomb: 'Pháo tuyết · né!', boss: 'Tuyết tinh',
};

/* Sự kiện đặc biệt — xoay vòng cố định theo đợt (đợt 2: sao băng, 3: bão tuyết,
 * 4: cực quang, 5: Ông già Noel, rồi lặp lại). Đợt 1 không có sự kiện. */
const EVENTS = {
  meteor: {
    type: 'meteor', name: 'Mưa sao băng', glyph: '☄', color: '255,213,138',
    blurb: 'Sao băng vàng bay ngang trời! Bắn trúng để nhận thêm 25–40 điểm × hệ số, không mất tim nếu trúng.',
    bannerSub: 'Bắn sao băng vàng để nhận thêm điểm!',
    chip: 'Mưa sao băng · bắn sao băng vàng +điểm thưởng',
    scoreMult: 1,
  },
  blizzard: {
    type: 'blizzard', name: 'Bão tuyết', glyph: '🌨', color: '158,216,255',
    blurb: 'Gió tuyết thổi mạnh: đèn đung đưa rộng hơn, mỗi lần trúng được cộng thêm 25% điểm.',
    bannerSub: 'Đèn đung đưa mạnh hơn · mỗi lần trúng +25% điểm!',
    chip: 'Bão tuyết · đèn đung đưa mạnh · mỗi lần trúng +25% điểm',
    scoreMult: 1.25, sway: 1.85,
  },
  aurora: {
    type: 'aurora', name: 'Đêm cực quang', glyph: '🌌', color: '150,140,255',
    blurb: 'Trời rực rỡ cực quang xanh tím: mọi điểm kiếm được trong đợt này được nhân ×2.',
    bannerSub: 'Mọi điểm trong đợt này ×2!',
    chip: 'Đêm cực quang · mọi điểm ×2 cả đợt',
    scoreMult: 2,
  },
  santa: {
    type: 'santa', name: 'Ông già Noel ghé thăm', glyph: '🎅', color: '255,150,160',
    blurb: 'Túi quà của Ông già Noel xuất hiện! Bắn trúng để nhận +80 điểm và hồi 1 tim nếu còn thiếu.',
    bannerSub: 'Bắn túi quà: +80 điểm và hồi 1 tim!',
    chip: 'Ông già Noel ghé thăm · túi quà +80 điểm, hồi 1 tim',
    scoreMult: 1,
  },
};
const EVENT_ORDER = ['meteor', 'blizzard', 'aurora', 'santa'];
function eventTypeForWave(wave) {
  const w = Math.max(1, wave | 0);
  if (w <= 1) return 'none';
  return EVENT_ORDER[(w - 2) % EVENT_ORDER.length];
}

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
#snowball-game.snowball-game .snowball-hud{display:grid;gap:clamp(10px,2.2cqw,16px);min-width:0}
#snowball-game.snowball-game .snowball-head{display:grid;gap:12px;align-items:start;min-width:0}
#snowball-game.snowball-game .snowball-heading{display:grid;gap:5px;min-width:0}
#snowball-game.snowball-game .snowball-eyebrow{display:flex;align-items:center;gap:7px;margin:0;color:var(--snowball-gold);font-size:.64rem;font-weight:700;letter-spacing:.2em;line-height:1.5;text-transform:uppercase}
#snowball-game.snowball-game .snowball-eyebrow::before{content:"";width:7px;height:7px;flex:none;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff8df,var(--snowball-gold) 55%,#d18a2e);box-shadow:0 0 10px rgba(255,200,110,.85)}
#snowball-game.snowball-game .snowball-title{margin:0;color:#fff7e6;font-family:"Be Vietnam Pro","Segoe UI",system-ui,sans-serif;font-size:clamp(1.28rem,4.4cqw,1.85rem);font-weight:700;line-height:1.22;letter-spacing:-.015em;text-wrap:balance}
#snowball-game.snowball-game .snowball-instruction{margin:0;max-width:62ch;color:var(--snowball-muted);font-size:clamp(.74rem,2.35cqw,.84rem);line-height:1.65}
#snowball-game.snowball-game .snowball-instruction strong{color:#ffe4b0;font-weight:600}
#snowball-game.snowball-game .snowball-kbd{display:inline-block;padding:1px 6px;border:1px solid rgba(255,222,170,.45);border-bottom-width:2px;border-radius:6px;background:rgba(255,226,170,.1);color:#ffe9c4;font-family:inherit;font-size:.7em;font-weight:600;line-height:1.5;letter-spacing:.02em;white-space:nowrap}
#snowball-game.snowball-game .snowball-scoreboard{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:0;min-width:0}
#snowball-game.snowball-game .snowball-stat{position:relative;display:grid;gap:1px;min-width:0;padding:7px 10px 8px;border-radius:14px;border:1px solid rgba(255,226,170,.16);background:linear-gradient(160deg,rgba(8,28,32,.72),rgba(6,20,26,.5));box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}
#snowball-game.snowball-game .snowball-stat dt{margin:0;color:var(--snowball-muted);font-size:.6rem;font-weight:600;letter-spacing:.12em;line-height:1.5;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#snowball-game.snowball-game .snowball-stat dd{margin:0;color:#fff4dd;font-size:clamp(.9rem,3cqw,1.08rem);font-weight:700;font-variant-numeric:tabular-nums;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#snowball-game.snowball-game .snowball-stat--score{border-color:rgba(255,205,125,.42);background:linear-gradient(160deg,rgba(84,54,22,.55),rgba(22,30,30,.55))}
#snowball-game.snowball-game .snowball-stat--score dd{color:var(--snowball-gold)}
#snowball-game.snowball-game .snowball-stat--combo dd{color:#ffc9cf}
#snowball-game.snowball-game .snowball-stat--wave dd{color:#c8ecff}
#snowball-game.snowball-game .snowball-stat--lives dd{color:#ffb3c0;letter-spacing:.06em}
#snowball-game.snowball-game .snowball-stat--lives[data-shield="1"]{border-color:rgba(158,216,255,.45)}
#snowball-game.snowball-game .snowball-stage{position:relative;min-width:0;border-radius:18px;overflow:hidden;border:1px solid rgba(158,216,255,.26);background:#07162b;box-shadow:0 18px 36px -20px rgba(0,0,0,.9),0 0 0 4px rgba(5,16,24,.45)}
#snowball-game.snowball-game .snowball-canvas{display:block;width:100%;height:auto;aspect-ratio:16 / 8;min-height:172px;background:#07162b;cursor:crosshair;touch-action:manipulation;user-select:none;-webkit-user-select:none;outline:none}
#snowball-game.snowball-game .snowball-canvas:focus-visible{outline:3px solid var(--snowball-gold);outline-offset:-3px}
#snowball-game.snowball-game .snowball-canvas[data-round-over="1"],#snowball-game.snowball-game .snowball-canvas[data-phase="perk"]{cursor:default}
#snowball-game.snowball-game .snowball-corner{position:absolute;z-index:2;top:9px;right:9px;display:inline-flex;align-items:center;gap:6px;max-width:calc(100% - 18px);padding:4px 9px;border-radius:999px;border:1px solid rgba(255,222,170,.28);background:rgba(5,19,26,.62);color:#ffe7bd;font-size:.62rem;font-weight:600;letter-spacing:.06em;line-height:1.5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none;backdrop-filter:blur(4px)}
#snowball-game.snowball-game .snowball-corner::before{content:"";width:6px;height:6px;flex:none;border-radius:50%;background:#ff8a9a;box-shadow:0 0 8px #ff8a9a;animation:snowball-pulse 1.6s ease-in-out infinite}
#snowball-game.snowball-game[data-phase="perk"] .snowball-corner::before{background:#ffd58a;box-shadow:0 0 8px #ffd58a;animation:none}
#snowball-game.snowball-game[data-round-over="1"] .snowball-corner::before{background:#9fb4c4;box-shadow:none;animation:none}
@keyframes snowball-pulse{50%{opacity:.35;transform:scale(.8)}}
@keyframes snowball-rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
#snowball-game.snowball-game .snowball-targets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;min-width:0}
#snowball-game.snowball-game .snowball-target{--snowball-target-color:#ffc247;position:relative;display:flex;align-items:center;gap:6px;min-width:0;min-height:44px;margin:0;padding:5px 7px;border-radius:13px;border:1px solid rgba(255,226,170,.16);background:rgba(7,26,31,.62);color:var(--snowball-ink);font:inherit;text-align:left;cursor:pointer;touch-action:manipulation;transition:border-color .18s ease,background-color .18s ease,box-shadow .18s ease,opacity .18s ease}
#snowball-game.snowball-game .snowball-target[data-target="0"]{--snowball-target-color:#ff6b7f}
#snowball-game.snowball-game .snowball-target[data-target="1"]{--snowball-target-color:#ffc247}
#snowball-game.snowball-game .snowball-target[data-target="2"]{--snowball-target-color:#5fe3c2}
#snowball-game.snowball-game .snowball-target[data-role="gold"]{--snowball-target-color:#ffd166;border-color:rgba(255,209,102,.5)}
#snowball-game.snowball-game .snowball-target[data-role="ice"]{--snowball-target-color:#9ed8ff;border-color:rgba(158,216,255,.5)}
#snowball-game.snowball-game .snowball-target[data-role="snow"]{--snowball-target-color:#f2fbff;border-color:rgba(226,244,255,.5)}
#snowball-game.snowball-game .snowball-target[data-role="bomb"]{--snowball-target-color:#ff5d6c;border-color:rgba(255,93,108,.55);background:rgba(58,14,24,.5)}
#snowball-game.snowball-game .snowball-target[data-role="boss"]{--snowball-target-color:#c9a6ff;border-color:rgba(201,166,255,.6);background:linear-gradient(150deg,rgba(56,34,92,.6),rgba(10,28,36,.6))}
#snowball-game.snowball-game .snowball-target-dot{width:11px;height:11px;flex:none;border-radius:50%;background:radial-gradient(circle at 34% 30%,#fff,rgba(255,255,255,.15) 34%,transparent 38%),var(--snowball-target-color);box-shadow:0 0 10px var(--snowball-target-color),inset 0 -2px 3px rgba(0,0,0,.35)}
#snowball-game.snowball-game .snowball-target[data-role="boss"] .snowball-target-dot{border-radius:3px;transform:rotate(45deg)}
#snowball-game.snowball-game .snowball-target[data-role="bomb"] .snowball-target-dot{background:radial-gradient(circle at 34% 30%,#fff,rgba(255,255,255,.15) 34%,transparent 38%),#ff5d6c;animation:snowball-pulse 1s ease-in-out infinite}
#snowball-game.snowball-game .snowball-target-text{display:grid;gap:0;min-width:0;line-height:1.25}
#snowball-game.snowball-game .snowball-target-name{overflow:hidden;font-size:clamp(.68rem,2.2cqw,.8rem);font-weight:600;text-overflow:ellipsis;white-space:nowrap}
#snowball-game.snowball-game .snowball-target-state{overflow:hidden;color:var(--snowball-muted);font-size:clamp(.56rem,1.9cqw,.64rem);font-weight:500;letter-spacing:.02em;text-overflow:ellipsis;white-space:nowrap}
#snowball-game.snowball-game .snowball-target[data-role="gold"] .snowball-target-state{color:#ffd166}
#snowball-game.snowball-game .snowball-target[data-role="ice"] .snowball-target-state{color:#9ed8ff}
#snowball-game.snowball-game .snowball-target[data-role="snow"] .snowball-target-state{color:#e6f6ff}
#snowball-game.snowball-game .snowball-target[data-role="bomb"] .snowball-target-state{color:#ff96a0}
#snowball-game.snowball-game .snowball-target[data-role="boss"] .snowball-target-state{color:#d9c2ff}
#snowball-game.snowball-game .snowball-target:hover:not(:disabled){border-color:rgba(255,222,170,.5);background:rgba(14,44,48,.78)}
#snowball-game.snowball-game .snowball-target[aria-pressed="true"]{border-color:rgba(255,213,138,.8);background:linear-gradient(150deg,rgba(96,66,28,.62),rgba(15,44,46,.72));box-shadow:inset 0 0 0 1px rgba(255,224,170,.18),0 0 16px -6px rgba(255,205,125,.55)}
#snowball-game.snowball-game .snowball-target[aria-pressed="true"] .snowball-target-state{color:var(--snowball-gold)}
#snowball-game.snowball-game .snowball-target[data-hit="1"]{border-color:rgba(158,190,214,.16);background:rgba(8,20,28,.45);opacity:.58}
#snowball-game.snowball-game .snowball-target[data-hit="1"] .snowball-target-dot{filter:grayscale(.85);box-shadow:none;animation:none}
#snowball-game.snowball-game .snowball-target[data-hit="1"] .snowball-target-state{color:var(--snowball-muted)}
#snowball-game.snowball-game .snowball-target:disabled{cursor:default}
#snowball-game.snowball-game .snowball-target:focus-visible,#snowball-game.snowball-game .snowball-button:focus-visible,#snowball-game.snowball-game .snowball-perk:focus-visible{outline:3px solid var(--snowball-gold);outline-offset:2px}
#snowball-game.snowball-game .snowball-modstrip{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;min-width:0;margin-top:-2px}
#snowball-game.snowball-game .snowball-mod{display:inline-flex;align-items:center;gap:6px;min-width:0;max-width:100%;padding:4px 10px;border-radius:999px;border:1px solid rgba(158,216,255,.24);background:rgba(6,24,34,.58);color:#d7ebf7;font-size:.68rem;font-weight:600;line-height:1.5}
#snowball-game.snowball-game .snowball-mod--wave{color:#ffe3ae;border-color:rgba(255,214,150,.28)}
#snowball-game.snowball-game .snowball-mod--perks{color:#cfe6ff}
#snowball-game.snowball-game .snowball-mod--event{border-color:rgba(255,213,138,.5);background:linear-gradient(150deg,rgba(70,52,24,.62),rgba(6,24,34,.72));color:#ffe6b0}
#snowball-game.snowball-game .snowball-mod--event[data-event="none"]{border-color:rgba(255,226,170,.18);background:rgba(6,24,34,.45);color:var(--snowball-muted);font-weight:500}
#snowball-game.snowball-game .snowball-mod--event[data-event="meteor"]{border-color:rgba(255,209,102,.6);color:#ffeab5}
#snowball-game.snowball-game .snowball-mod--event[data-event="blizzard"]{border-color:rgba(158,216,255,.55);color:#d9f0ff}
#snowball-game.snowball-game .snowball-mod--event[data-event="aurora"]{border-color:rgba(150,140,255,.65);background:linear-gradient(150deg,rgba(56,40,110,.62),rgba(8,38,44,.72));color:#e6dcff}
#snowball-game.snowball-game .snowball-mod--event[data-event="santa"]{border-color:rgba(255,150,160,.6);background:linear-gradient(150deg,rgba(96,30,40,.6),rgba(8,30,34,.72));color:#ffd9de}
#snowball-game.snowball-game .snowball-mod span{min-width:0;overflow-wrap:anywhere}
#snowball-game.snowball-game .snowball-perks{display:grid;gap:8px;min-width:0;padding:11px;border-radius:16px;border:1px solid rgba(255,213,138,.42);background:linear-gradient(160deg,rgba(60,46,26,.6),rgba(7,28,34,.72));box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 14px 30px -22px rgba(0,0,0,.9);animation:snowball-rise .24s ease-out both}
#snowball-game.snowball-game .snowball-perks-title{margin:0;color:#ffe6b8;font-size:.8rem;font-weight:700;line-height:1.4}
#snowball-game.snowball-game .snowball-perks-title small{display:block;color:var(--snowball-muted);font-size:.68rem;font-weight:500}
#snowball-game.snowball-game .snowball-perk-list{display:grid;grid-template-columns:minmax(0,1fr);gap:7px;min-width:0}
#snowball-game.snowball-game .snowball-perk{display:grid;gap:3px;align-content:start;min-width:44px;min-height:44px;margin:0;padding:9px 11px;border-radius:13px;border:1px solid rgba(255,226,170,.3);background:linear-gradient(160deg,rgba(14,46,50,.9),rgba(8,28,34,.86));color:var(--snowball-ink);font:inherit;text-align:left;cursor:pointer;touch-action:manipulation;transition:transform .14s ease,border-color .18s ease,background-color .18s ease,box-shadow .18s ease}
#snowball-game.snowball-game .snowball-perk:hover{border-color:rgba(255,213,138,.85);background:linear-gradient(160deg,rgba(30,64,62,.95),rgba(12,36,42,.92));box-shadow:0 0 18px -8px rgba(255,205,125,.7)}
#snowball-game.snowball-game .snowball-perk:active{transform:translateY(1px)}
#snowball-game.snowball-game .snowball-perk-top{display:flex;align-items:center;gap:6px;min-width:0}
#snowball-game.snowball-game .snowball-perk-glyph{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;flex:none;border-radius:8px;background:radial-gradient(circle at 35% 30%,rgba(255,246,214,.95),rgba(255,205,125,.55) 60%,rgba(160,100,30,.5));color:#1a2c2c;font-size:.82rem;font-weight:800;line-height:1}
#snowball-game.snowball-game .snowball-perk-name{min-width:0;color:#fff4dd;font-size:.78rem;font-weight:700;line-height:1.25;overflow-wrap:anywhere}
#snowball-game.snowball-game .snowball-perk-desc{color:var(--snowball-muted);font-size:.67rem;line-height:1.45}
#snowball-game.snowball-game .snowball-perk-stack{color:#ffd58a;font-size:.62rem;font-weight:600;letter-spacing:.02em;line-height:1.4}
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
#snowball-game.snowball-game[data-banner="1"] .snowball-corner{opacity:0;visibility:hidden}
@container snowball (min-width:480px){
  #snowball-game.snowball-game .snowball-perk-list{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@container snowball (min-width:560px){
  #snowball-game.snowball-game .snowball-head{grid-template-columns:minmax(0,1fr) minmax(270px,44%);gap:16px 22px;align-items:start}
  #snowball-game.snowball-game .snowball-scoreboard{grid-template-columns:repeat(3,minmax(0,1fr))}
  #snowball-game.snowball-game .snowball-corner{top:12px;right:12px;padding:5px 11px;font-size:.66rem}
  #snowball-game.snowball-game .snowball-canvas{min-height:220px}
  #snowball-game.snowball-game .snowball-button{flex:0 1 auto;min-width:150px;padding-inline:26px}
  #snowball-game.snowball-game .snowball-mod{font-size:.72rem}
}
@container snowball (min-width:920px){
  #snowball-game.snowball-game .snowball-head{grid-template-columns:minmax(0,1fr) minmax(380px,50%)}
  #snowball-game.snowball-game .snowball-scoreboard{grid-template-columns:repeat(6,minmax(0,1fr))}
  #snowball-game.snowball-game .snowball-stat{padding:8px 9px 9px}
  #snowball-game.snowball-game .snowball-stat dd{font-size:1rem}
}
#snowball-game.snowball-game .snowball-button--expand{flex:0 1 auto;min-width:44px;padding-inline:14px;font-size:.82rem;white-space:nowrap}
#snowball-game.snowball-game .snowball-button-glyph{font-size:1em;line-height:1}
/* Khoá cuộn trang + giữ chiều cao thẻ khi game phóng to (popover top-layer). */
html.snowball-expanded-lock,html.snowball-expanded-lock body{overflow:hidden!important;overscroll-behavior:none}
html.snowball-expanded-lock .snowball-card{min-height:var(--snowball-hold-h,0px)}
/* Trình duyệt chưa có Popover API: nút phóng to dùng position:fixed bên trong
   .outdoor-card (overflow:hidden + backdrop-filter tạo containing block). Gỡ
   kẹp đó khi mở rộng để lớp phủ thực sự phủ viewport thay vì bị cắt theo thẻ. */
html.snowball-expanded-lock #outdoor .outdoor-card.snowball-card{overflow:visible!important;backdrop-filter:none!important}
#snowball-game.snowball-game.is-expanded{
  position:fixed;inset:0;z-index:var(--ds-z-dialog,50);margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;
  border-radius:0;border:0;
  padding:max(clamp(8px,1.8vmin,18px),var(--ds-safe-top,env(safe-area-inset-top,0px))) max(clamp(8px,1.8vmin,18px),var(--ds-safe-right,env(safe-area-inset-right,0px))) max(clamp(8px,1.8vmin,18px),var(--ds-safe-bottom,env(safe-area-inset-bottom,0px))) max(clamp(8px,1.8vmin,18px),var(--ds-safe-left,env(safe-area-inset-left,0px)));
  display:flex;flex-direction:column;overflow:hidden;
  background:radial-gradient(120% 90% at 84% -12%,rgba(255,187,104,.16),transparent 55%),radial-gradient(90% 80% at 0% 108%,rgba(64,180,164,.2),transparent 60%),linear-gradient(158deg,#0f3338 0%,#0a2429 50%,#06161c 100%);
  box-shadow:none;color:var(--snowball-ink);
}
#snowball-game.snowball-game.is-expanded .snowball-shell{
  grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:"head" "stage" "hud";
  gap:clamp(6px,1.3vmin,12px);width:100%;height:100%;min-height:0;flex:1 1 auto;
}
#snowball-game.snowball-game.is-expanded .snowball-head{grid-area:head;grid-template-columns:minmax(0,1fr);gap:6px}
#snowball-game.snowball-game.is-expanded .snowball-eyebrow,
#snowball-game.snowball-game.is-expanded .snowball-instruction{display:none}
#snowball-game.snowball-game.is-expanded .snowball-title{font-size:clamp(.95rem,2.2cqw,1.3rem)}
#snowball-game.snowball-game.is-expanded .snowball-scoreboard{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
#snowball-game.snowball-game.is-expanded .snowball-stat{padding:5px 9px 6px}
#snowball-game.snowball-game.is-expanded .snowball-stat dd{font-size:clamp(.86rem,2.6cqw,1.05rem)}
#snowball-game.snowball-game.is-expanded .snowball-stage{grid-area:stage;min-height:0;height:100%;border-radius:14px}
#snowball-game.snowball-game.is-expanded .snowball-canvas{width:100%;height:100%;aspect-ratio:auto;min-height:0}
#snowball-game.snowball-game.is-expanded .snowball-hud{grid-area:hud;display:grid;grid-template-columns:minmax(0,1fr);gap:clamp(6px,1.2vmin,10px);min-width:0;min-height:0}
#snowball-game.snowball-game.is-expanded .snowball-modstrip{margin-top:0}
#snowball-game.snowball-game.is-expanded .snowball-controls{gap:8px}
#snowball-game.snowball-game.is-expanded .snowball-button{min-width:44px;min-height:46px;padding:9px 14px}
#snowball-game.snowball-game.is-expanded .snowball-button--primary{flex:1.4 1 auto}
#snowball-game.snowball-game.is-expanded .snowball-button--expand{flex:0 1 auto;padding-inline:12px}
#snowball-game.snowball-game.is-expanded .snowball-status{min-height:0;padding:6px 11px}
#snowball-game.snowball-game.is-expanded .snowball-perks{
  position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:8;animation:none;
  width:min(680px,calc(100vw - 20px - var(--ds-safe-left,env(safe-area-inset-left,0px)) - var(--ds-safe-right,env(safe-area-inset-right,0px))));max-height:calc(100dvh - 20px - var(--ds-safe-top,env(safe-area-inset-top,0px)) - var(--ds-safe-bottom,env(safe-area-inset-bottom,0px)));overflow-y:auto;overscroll-behavior:contain;
  background:linear-gradient(160deg,rgba(56,44,28,.97),rgba(6,24,30,.98));
  box-shadow:0 26px 60px -18px rgba(0,0,0,.92),0 0 0 100vmax rgba(3,12,20,.55);
}
@container snowball (min-width:500px){
  #snowball-game.snowball-game.is-expanded .snowball-scoreboard{grid-template-columns:repeat(6,minmax(0,1fr))}
}
@container snowball (max-width:380px){
  #snowball-game.snowball-game.is-expanded .snowball-button{flex:1 1 auto;padding:8px 9px;font-size:.78rem;gap:5px}
  #snowball-game.snowball-game.is-expanded .snowball-button--primary::before{width:9px;height:9px}
}
@media (orientation:landscape) and (max-height:640px){
  #snowball-game.snowball-game.is-expanded .snowball-shell{
    grid-template-columns:minmax(0,1fr) minmax(236px,32%);grid-template-rows:auto minmax(0,1fr);grid-template-areas:"head head" "stage hud";
  }
  #snowball-game.snowball-game.is-expanded .snowball-head{grid-template-columns:minmax(0,1fr)}
  #snowball-game.snowball-game.is-expanded .snowball-heading{display:none}
  #snowball-game.snowball-game.is-expanded .snowball-hud{height:100%;grid-template-rows:auto auto minmax(0,1fr) auto auto;gap:6px;overflow:hidden}
  #snowball-game.snowball-game.is-expanded .snowball-modstrip{grid-row:1;flex-wrap:nowrap;overflow:hidden}
  #snowball-game.snowball-game.is-expanded .snowball-mod{flex:0 1 auto}
  #snowball-game.snowball-game.is-expanded .snowball-mod span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #snowball-game.snowball-game.is-expanded .snowball-targets{grid-row:2}
  #snowball-game.snowball-game.is-expanded .snowball-perks{grid-row:3}
  #snowball-game.snowball-game.is-expanded .snowball-controls{grid-row:4}
  #snowball-game.snowball-game.is-expanded .snowball-status{grid-row:5;max-height:4.9em;overflow-y:auto;font-size:.7rem;line-height:1.5}
  #snowball-game.snowball-game.is-expanded .snowball-target{gap:5px;padding:4px 6px;min-height:44px}
  #snowball-game.snowball-game.is-expanded .snowball-target-dot{width:9px;height:9px}
  #snowball-game.snowball-game.is-expanded .snowball-button{flex:1 1 auto;padding:8px 8px;font-size:.76rem;gap:5px}
  #snowball-game.snowball-game.is-expanded .snowball-button--primary{flex:1.25 1 auto}
  #snowball-game.snowball-game.is-expanded .snowball-button--expand{flex:0 1 auto;padding-inline:7px}
  #snowball-game.snowball-game.is-expanded .snowball-button--primary::before{width:9px;height:9px}
}
@media (orientation:portrait) and (max-height:640px){
  #snowball-game.snowball-game.is-expanded .snowball-heading{display:none}
  #snowball-game.snowball-game.is-expanded .snowball-status{max-height:4.4em;overflow-y:auto;font-size:.72rem;line-height:1.45}
}
@media (prefers-reduced-motion:reduce){
  html:not([data-motion="full"]) #snowball-game.snowball-game .snowball-corner::before,
  html:not([data-motion="full"]) #snowball-game.snowball-game .snowball-target[data-role="bomb"] .snowball-target-dot{animation:none}
  html:not([data-motion="full"]) #snowball-game.snowball-game .snowball-target,
  html:not([data-motion="full"]) #snowball-game.snowball-game .snowball-button,
  html:not([data-motion="full"]) #snowball-game.snowball-game .snowball-perk{transition:none}
  html:not([data-motion="full"]) #snowball-game.snowball-game .snowball-perks{animation:none}
}
[data-motion="reduce"] #snowball-game.snowball-game .snowball-corner::before,[data-motion="reduce"] #snowball-game.snowball-game .snowball-target[data-role="bomb"] .snowball-target-dot{animation:none}
[data-motion="reduce"] #snowball-game.snowball-game .snowball-target,[data-motion="reduce"] #snowball-game.snowball-game .snowball-button,[data-motion="reduce"] #snowball-game.snowball-game .snowball-perk{transition:none}
[data-motion="reduce"] #snowball-game.snowball-game .snowball-perks{animation:none}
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
    const mode = document.documentElement.dataset.motion;
    if (mode === 'reduce') return true;
    // Match the CSS contract: an explicit "full" choice wins over the OS setting,
    // while an unset attribute falls back to the OS preference.
    return mode !== 'full' && !!(reducedQuery && reducedQuery.matches);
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

/* ------------------------------------------------------- endless wave math -- */
function waveBase(wave) {
  const w = Math.max(1, wave | 0);
  return 10 + 2 * Math.min(w - 1, 15) + Math.max(0, w - 16);
}
function bossHpFor(wave) {
  const w = Math.max(1, wave | 0);
  return Math.min(7, 2 + Math.floor(w / 4));
}
function waveParams(wave) {
  const w = Math.max(1, wave | 0);
  const boss = w % 4 === 0;
  const speed = boss
    ? 0.92 + 0.035 * Math.min(w, 20) + 0.01 * Math.max(0, w - 20)
    : 1 + 0.06 * Math.min(w - 1, 20) + 0.012 * Math.max(0, w - 21);
  const special = w === 1 ? 0 : (boss ? Math.min(0.8, 0.4 + (w - 1) * 0.03) : Math.min(0.66, 0.1 + (w - 1) * 0.075));
  const bomb = boss || w < 3 ? 0 : Math.min(0.26, 0.08 + (w - 3) * 0.02);
  return { boss, speed: Math.min(speed, 2.8), special, bomb };
}
function waveBlurb(wave) {
  const w = Math.max(1, wave | 0);
  if (w === 1) return 'Khởi động — làm quen nhịp ném';
  if (w === 2) return 'Đèn đặc biệt bắt đầu xuất hiện';
  if (w === 3) return 'Pháo tuyết xuất hiện — đừng ném vào!';
  if (waveParams(w).boss) return 'Tuyết tinh xuất hiện — hạ gục để nhận thưởng lớn!';
  const tails = ['Gió tuyết — đèn đung đưa nhanh hơn', 'Đêm sao băng — nhiều đèn đặc biệt', 'Sương giá — nhịp độ khó dần'];
  return tails[(w - 2) % 3];
}
// Deterministic per (wave, cycle) so rapid throws and the virtual aim planner agree.
function rollCycle(wave, cycle, bias = {}) {
  const p = waveParams(wave);
  const rng = mulberry32((((wave | 0) * 7919) ^ ((cycle | 0) * 104729) ^ 0x5eed1e) >>> 0);
  const roles = ['normal', 'normal', 'normal'];
  const goldW = Math.min(0.56, 0.34 + 0.09 * (bias.gold || 0));
  const iceW = Math.min(1 - goldW, 0.26 + 0.09 * (bias.ice || 0));
  const specialRole = () => {
    const t = rng();
    return t < goldW ? 'gold' : (t < goldW + iceW ? 'ice' : 'snow');
  };
  if (p.boss) {
    roles[1] = 'boss';
    for (const i of [0, 2]) if (rng() < p.special) roles[i] = specialRole();
    return roles;
  }
  const order = [0, 1, 2];
  for (let i = 2; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = order[i]; order[i] = order[j]; order[j] = tmp;
  }
  let bombs = 0;
  for (const i of order) {
    if (bombs < 1 && rng() < p.bomb) { roles[i] = 'bomb'; bombs++; }
  }
  for (const i of order) {
    if (roles[i] === 'bomb') continue;
    if (rng() < p.special) roles[i] = specialRole();
  }
  return roles;
}
function perkScoreMult(perks) { return Math.pow(1.2, (perks && perks.score) || 0); }
function comboMultFor(streak, comboCards) {
  return Math.min(6, 1 + 0.25 * Math.floor(Math.max(0, streak) / 2) + 0.5 * (comboCards || 0));
}
function formatMult(m) {
  const r = Math.round(m * 100) / 100;
  return Number.isInteger(r) ? String(r) : String(r).replace('.', ',');
}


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
        <p class="snowball-eyebrow">TRÒ CHƠI TUYẾT · VÔ TẬN</p>
        <h3 class="snowball-title" id="snowball-dialog-title">Ném tuyết trúng đèn lồng</h3>
        <p class="snowball-instruction" id="snowball-instruction">Nhắm một chiếc đèn rồi nhấn <span class="snowball-kbd">Space</span> hoặc chạm vào màn hình tuyết để ném. Chơi <strong>vô tận</strong> qua từng đợt <strong>6 lượt</strong>: trúng liên tiếp để tăng hệ số, đừng để mất <strong>3 tim</strong>. Mỗi đợt sẽ có đèn đặc biệt và phép tuyết mới — cẩn thận <strong>đèn pháo tuyết</strong>! Từ đợt 2 sẽ có <strong>sự kiện đặc biệt</strong> báo trước như mưa sao băng, bão tuyết, cực quang hay Ông già Noel ghé thăm.</p>
      </div>
      <dl class="snowball-scoreboard" aria-label="Bảng điểm">
        <div class="snowball-stat snowball-stat--score"><dt>Điểm</dt><dd id="snowball-score">0 điểm</dd></div>
        <div class="snowball-stat snowball-stat--throws"><dt>Lượt đợt</dt><dd id="snowball-throws">0 / 6 lượt</dd></div>
        <div class="snowball-stat snowball-stat--wave"><dt>Đợt</dt><dd id="snowball-wave">Đợt 1</dd></div>
        <div class="snowball-stat snowball-stat--lives" id="snowball-lives-stat" data-shield="0"><dt>Tim</dt><dd id="snowball-lives" aria-label="3 trên 3 tim">♥♥♥</dd></div>
        <div class="snowball-stat snowball-stat--combo"><dt>Hệ số</dt><dd id="snowball-combo">×1</dd></div>
        <div class="snowball-stat snowball-stat--best"><dt>Kỷ lục</dt><dd id="snowball-best">0 điểm</dd></div>
      </dl>
    </header>
    <div class="snowball-stage">
      <canvas id="snowball-canvas" class="snowball-canvas" width="640" height="320" tabindex="0" role="application"
        aria-label="Sân tuyết với ba chiếc đèn lồng đang đung đưa. Dùng phím mũi tên trái và phải để chọn đèn, nhấn Space hoặc Enter để ném tuyết vào đèn đang nhắm, hoặc chạm vào màn hình để ném tới vị trí đó. Hãy tránh đèn pháo tuyết."
        aria-describedby="snowball-instruction"></canvas>
      <span class="snowball-corner" aria-hidden="true">Đợt 1 · 6 lượt</span>
    </div>
    <div class="snowball-hud">
      <div class="snowball-modstrip">
        <span class="snowball-mod snowball-mod--wave"><span id="snowball-wave-mod">Đợt 1 · Khởi động — làm quen nhịp ném</span></span>
        <span class="snowball-mod snowball-mod--event" id="snowball-event" data-event="none" role="status" aria-live="polite" aria-atomic="true">Không có sự kiện</span>
        <span class="snowball-mod snowball-mod--perks" id="snowball-perks-active" hidden></span>
      </div>
      <div class="snowball-perks" id="snowball-perks" role="group" aria-labelledby="snowball-perks-title" hidden>
        <p class="snowball-perks-title" id="snowball-perks-title">Chọn 1 phép tuyết cho đợt sau<small>Bấm số 1, 2, 3 hoặc chọn thẻ bên dưới.</small></p>
        <div class="snowball-perk-list" id="snowball-perk-list"></div>
      </div>
      <div class="snowball-targets" role="group" aria-label="Chọn đèn để nhắm">
        ${TARGET_SPECS.map((spec, i) => `
        <button type="button" class="snowball-target" data-target="${i}" data-role="normal" data-hit="0" aria-pressed="${i === 1 ? 'true' : 'false'}" aria-label="${spec.label} — ${i === 1 ? 'đang nhắm' : 'chưa trúng'}">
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
        <button type="button" id="snowball-expand" class="snowball-button snowball-button--ghost snowball-button--expand" aria-pressed="false" aria-label="Phóng to trò chơi ném tuyết" title="Phóng to trò chơi ném tuyết"><span class="snowball-button-glyph" aria-hidden="true">⛶</span><span class="snowball-expand-label">Phóng to</span></button>
      </div>
      <p id="snowball-status" class="snowball-status" role="status" aria-live="polite" aria-atomic="true"></p>
    </div>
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
  const waveEl = $('#snowball-wave');
  const livesEl = $('#snowball-lives');
  const livesStat = $('#snowball-lives-stat');
  const statusEl = $('#snowball-status');
  const cornerEl = $('.snowball-corner');
  const waveModEl = $('#snowball-wave-mod');
  const perksActiveEl = $('#snowball-perks-active');
  const perksPanel = $('#snowball-perks');
  const perkListEl = $('#snowball-perk-list');
  const throwBtn = $('#snowball-throw');
  const resetBtn = $('#snowball-reset');
  const expandBtn = $('#snowball-expand');
  const expandLabelEl = expandBtn ? expandBtn.querySelector('.snowball-expand-label') : null;
  const eventEl = $('#snowball-event');
  const targetEls = [...shell.querySelectorAll('.snowball-target')];

  const emptyPerks = () => ({ shield: 0, heart: 0, score: 0, ice: 0, combo: 0, gold: 0 });
  const S = {
    throws: 0, hits: 0, misses: 0, score: 0, streak: 0, combo: 1, mult: 1,
    best: readBest(), roundOver: false, phase: 'aim',
    aim: 1, wave: 1, cycle: 0, waveThrows: 0, waveExtra: 0, waveTarget: BASE_WAVE_THROWS,
    waveMisses: 0, waveHits: 0, waveGain: 0,
    lives: BASE_LIVES, maxLives: BASE_LIVES, shield: 0, perks: emptyPerks(),
    offers: [], graceUntil: 0, freezeUntil: 0, damageFlash: 0, shake: 0,
    records: false, saved: true, banner: null,
    event: null, bonusTargets: [], expanded: false,
    targets: TARGET_SPECS.map(() => ({ hit: false, role: 'normal', hp: 1, maxHp: 1, spawn: 1, flash: 0, wobble: 0, wobbleVel: 0, angle: 0, cx: 0, cy: 0 })),
    flying: [], queue: [], effects: [],
    pointer: null,
    time: 0, clock: 0, pendingRelightAt: 0, armKick: 0,
  };
  let offersSig = '';
  let topLayerOpen = false;
  let dialogSemanticsOn = false;
  let modalRestore = [];
  let expandRaf = 0;
  let savedScroll = null;
  let scrollLocked = false;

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
  function biasOf() { return { gold: S.perks.gold || 0, ice: S.perks.ice || 0 }; }
  function waveBias() { return biasOf(); }
  function isSafeAimable(t) { return !!t && !t.hit && t.role !== 'bomb'; }
  function canThrow() {
    return S.phase === 'aim' && S.lives > 0 && S.waveThrows < S.waveTarget;
  }
  function nearestSafeIdx(list) {
    let best = -1;
    let bestD = Infinity;
    for (let i = 0; i < TARGET_COUNT; i++) {
      const t = list[i];
      if (!t || t.hit || t.role === 'bomb') continue;
      const d = Math.abs(TARGET_SPECS[i].x - 0.5);
      if (d < bestD - 1e-6) { bestD = d; best = i; }
    }
    return best;
  }
  function allSafeCleared(list) {
    for (let i = 0; i < TARGET_COUNT; i++) {
      const t = list[i];
      if (t && t.role !== 'bomb' && !t.hit) return false;
    }
    return true;
  }
  function cycleCleared() { return allSafeCleared(S.targets); }

  // Deterministic volleys are planned ahead so even rapid presses stay on target:
  // each pending volley hit is simulated in order (including boss HP, cycle clears
  // and the deterministic role rolls of the next cycle) to find the next lantern.
  function realVirtual() {
    return S.targets.map(t => ({ hit: t.hit, hp: t.hp, role: t.role }));
  }
  function freshVirtual(wave, cycle) {
    const roles = rollCycle(wave, cycle, waveBias());
    const bossMax = bossHpFor(wave);
    return roles.map(r => ({ role: r, hit: false, hp: r === 'boss' ? bossMax : 1 }));
  }
  function pendingPlan() {
    const plan = [];
    for (const b of S.flying) if (b.autoTarget !== null) plan.push(b.autoTarget);
    for (const o of S.queue) plan.push(o.target);
    return plan;
  }
  function simulatePending() {
    let v = realVirtual();
    let wave = S.wave;
    let cycle = S.cycle;
    for (const want of pendingPlan()) {
      if (allSafeCleared(v)) {
        cycle += 1;
        v = freshVirtual(wave, cycle);
      }
      let idx = want;
      const cur = v[idx];
      if (!cur || cur.hit || cur.role === 'bomb') {
        idx = nearestSafeIdx(v);
        if (idx < 0) { cycle += 1; v = freshVirtual(wave, cycle); idx = nearestSafeIdx(v); }
      }
      if (idx < 0) continue;
      if (v[idx].hp > 1) v[idx].hp -= 1;
      else { v[idx].hp = 0; v[idx].hit = true; }
    }
    return { v, wave, cycle };
  }
  function predictedAim() {
    const sim = simulatePending();
    let idx = nearestSafeIdx(sim.v);
    if (idx >= 0) return idx;
    const next = freshVirtual(sim.wave, sim.cycle + 1);
    idx = nearestSafeIdx(next);
    return idx >= 0 ? idx : 1;
  }
  function virtualNextForThrow() {
    if (S.aim >= 0 && S.aim < TARGET_COUNT && isSafeAimable(S.targets[S.aim])) return S.aim;
    const sim = simulatePending();
    let idx = nearestSafeIdx(sim.v);
    if (idx >= 0) return idx;
    return nearestSafeIdx(freshVirtual(sim.wave, sim.cycle + 1));
  }

  function roleHint(t) {
    switch (t.role) {
      case 'gold': return 'vàng ×2';
      case 'ice': return 'băng +tim';
      case 'snow': return 'hoa tuyết +1 lượt';
      case 'boss': return `Tuyết tinh ${t.hp}/${t.maxHp} máu`;
      default: return '';
    }
  }

  function activePerksText() {
    const parts = [];
    for (const p of PERKS) { const n = S.perks[p.id] || 0; if (n > 0) parts.push(`${p.name} ×${n}`); }
    return parts.length ? `Phép đã có: ${parts.join(' · ')}` : '';
  }

  /* ---- sự kiện đặc biệt ---- */
  function eventMeta() { return S.event ? EVENTS[S.event.type] || null : null; }
  function eventScoreMult() { const m = eventMeta(); return m && m.scoreMult ? m.scoreMult : 1; }
  function eventSwayMult() { const m = eventMeta(); return m && m.sway ? m.sway : 1; }
  function eventStatusText() {
    const m = eventMeta();
    return m ? ` Sự kiện ${m.name}: ${m.blurb}` : '';
  }
  function syncEventUI() {
    const type = S.event ? S.event.type : 'none';
    const mult = Math.round(eventScoreMult() * 100) / 100;
    const bonusN = S.bonusTargets.length;
    const setData = (el, key, val) => { if (el && el.dataset[key] !== val) el.dataset[key] = val; };
    setData(root, 'event', type);
    setData(root, 'eventMult', String(mult));
    setData(root, 'bonus', String(bonusN));
    if (eventEl) {
      const meta = S.event ? EVENTS[S.event.type] : null;
      setText(eventEl, meta ? `${meta.glyph} ${meta.chip}` : 'Không có sự kiện');
      setData(eventEl, 'event', type);
    }
  }
  function bonusRadius(b) { return Math.max(18, (b && b.kind === 'santa' ? 31 : 27) * k); }
  function bonusCenter(b) { return { x: b.nx * view.w, y: b.ny * view.h }; }
  function bonusBasePoints(b) { return b.kind === 'santa' ? 80 : 25 + Math.min(15, 2 * S.wave); }
  function spawnBonus(kind, opts = {}) {
    const ev = S.event;
    if (!ev) return null;
    if (S.bonusTargets.length >= 8) S.bonusTargets.shift();
    ev.spawned = (ev.spawned || 0) + 1;
    const rnd = mulberry32((ev.seed + ev.spawned * 2654435761) >>> 0);
    const reduce = prefersReduced();
    let b;
    if (kind === 'meteor') {
      b = {
        kind: 'meteor',
        nx: opts.nx != null ? opts.nx : 0.9 + rnd() * 0.14,
        ny: opts.ny != null ? opts.ny : 0.06 + rnd() * 0.36,
        vx: reduce || opts.nx != null ? 0 : -(0.34 + rnd() * 0.14),
        vy: reduce || opts.nx != null ? 0 : 0.04 + rnd() * 0.05,
        age: 0, life: reduce || opts.nx != null ? 1e9 : 6, spin: rnd() * 6.28, seed: rnd() * 10,
      };
    } else {
      b = {
        kind: 'santa',
        nx: opts.nx != null ? opts.nx : 0.18 + rnd() * 0.62,
        ny: opts.ny != null ? opts.ny : 0.16 + rnd() * 0.12,
        vx: reduce || opts.nx != null ? 0 : 0.022 + rnd() * 0.018,
        vy: 0, age: 0, life: reduce || opts.nx != null ? 1e9 : 10, spin: 0, seed: rnd() * 10,
      };
    }
    S.bonusTargets.push(b);
    syncEventUI();
    return b;
  }
  function closeEventState() {
    S.event = null;
    S.bonusTargets.length = 0;
  }
  function applyEvent(type, opts = {}) {
    const meta = EVENTS[type];
    closeEventState();
    if (!meta) {
      syncEventUI();
      return false;
    }
    S.event = {
      type: meta.type, name: meta.name, glyph: meta.glyph, blurb: meta.blurb, wave: S.wave,
      t: 0, seed: (((S.wave * 2654435761) ^ 0x51f0a7 ^ ((S.throws + 3) * 40503) ^ ((S.cycle + 1) * 7919)) >>> 0),
      spawned: 0, nextMeteorAt: 0, santaLeft: 0, nextSantaAt: 0,
    };
    const reduce = prefersReduced();
    if (meta.type === 'meteor') {
      if (reduce) {
        spawnBonus('meteor', { nx: 0.2, ny: 0.14 });
        spawnBonus('meteor', { nx: 0.8, ny: 0.14 });
      } else {
        spawnBonus('meteor');
        S.event.nextMeteorAt = 1.05;
      }
    } else if (meta.type === 'santa') {
      S.event.santaLeft = reduce ? 1 : 2;
      spawnBonus('santa');
    }
    if (opts.banner) {
      S.banner = {
        text: `Đợt ${S.wave} · ${meta.glyph} ${meta.name}`, sub: meta.bannerSub, color: meta.color, t: 0, dur: 2.7,
      };
    }
    syncEventUI();
    if (opts.announce) setStatus(`Sự kiện đặc biệt: ${meta.name}! ${meta.blurb}`);
    if (!opts.quiet) {
      syncUI();
      ensureLoop();
      redraw();
    }
    return true;
  }
  function triggerEvent(type) {
    if (destroyed) return false;
    const key = type == null ? 'none' : String(type);
    if (key !== 'none' && !EVENTS[key]) return false;
    if (S.phase !== 'aim' || S.lives <= 0) return false;
    if (key === 'none') return clearEvent();
    if (S.event && S.event.type === key) {
      // Idempotent: already active for this wave.
      syncEventUI();
      return true;
    }
    applyEvent(key, { banner: true, announce: true });
    return true;
  }
  function clearEvent() {
    if (destroyed) return false;
    closeEventState();
    syncEventUI();
    if (S.phase === 'aim') setStatus('Đã tắt sự kiện đặc biệt cho đợt này.');
    syncUI();
    ensureLoop();
    redraw();
    return true;
  }
  function updateEvent(dt) {
    const ev = S.event;
    if (!ev) {
      if (S.bonusTargets.length) { S.bonusTargets.length = 0; syncEventUI(); }
      return;
    }
    const reduce = prefersReduced();
    ev.t += dt;
    let changed = false;
    for (let i = S.bonusTargets.length - 1; i >= 0; i--) {
      const b = S.bonusTargets[i];
      b.age += dt;
      if (!reduce) {
        b.nx += b.vx * dt;
        b.ny += b.vy * dt;
        b.spin += dt * (b.kind === 'meteor' ? 2.4 : 0.5);
      }
      const gone = b.nx < -0.12 || b.nx > 1.12 || b.ny < -0.14 || b.ny > 0.8 || b.age > b.life;
      if (gone) { S.bonusTargets.splice(i, 1); changed = true; }
    }
    if (S.phase === 'aim' && S.lives > 0 && S.waveThrows < S.waveTarget) {
      if (ev.type === 'meteor' && !reduce) {
        if (ev.nextMeteorAt <= 0) ev.nextMeteorAt = ev.t + 1.05;
        if (ev.t >= ev.nextMeteorAt) {
          let alive = 0;
          for (const b of S.bonusTargets) if (b.kind === 'meteor') alive++;
          if (alive < 4) { spawnBonus('meteor'); changed = true; }
          ev.nextMeteorAt = ev.t + 0.95 + (ev.spawned % 3) * 0.18;
        }
      } else if (ev.type === 'santa' && !reduce && ev.santaLeft > 0) {
        let alive = false;
        for (const b of S.bonusTargets) if (b.kind === 'santa') { alive = true; break; }
        if (!alive) {
          if (ev.nextSantaAt <= 0) ev.nextSantaAt = ev.t + 2.4;
          if (ev.t >= ev.nextSantaAt) {
            ev.santaLeft--;
            ev.nextSantaAt = 0;
            spawnBonus('santa');
            changed = true;
          }
        }
      }
    }
    if (changed) syncEventUI();
  }
  function resolveBonusHit(bt, x, y) {
    const at = S.bonusTargets.indexOf(bt);
    if (at >= 0) S.bonusTargets.splice(at, 1);
    const reduce = prefersReduced();
    const evMult = eventScoreMult();
    const raw = bonusBasePoints(bt);
    S.hits++;
    S.streak++;
    S.mult = comboMultFor(S.streak, S.perks.combo);
    S.combo = S.mult;
    const pts = Math.max(1, Math.round(raw * S.mult * perkScoreMult(S.perks) * evMult));
    S.score += pts;
    S.waveGain += pts;
    let extra = '';
    let bonusPts = 0;
    let note = bt.kind === 'santa' ? 'TÚI QUÀ NOEL' : 'SAO BĂNG';
    if (bt.kind === 'santa') {
      if (S.lives < S.maxLives) {
        S.lives++;
        extra = ' Hồi 1 tim!';
      } else {
        bonusPts = Math.round(40 * S.mult * perkScoreMult(S.perks) * evMult);
        S.score += bonusPts;
        S.waveGain += bonusPts;
        extra = ` Đã đầy tim, thưởng thêm +${bonusPts} điểm!`;
      }
    }
    const rnd = Math.random;
    const particles = [];
    const count = reduce ? 8 : 18;
    const col = bt.kind === 'santa' ? ['#ffd166', '#ff8a96', '#fff3c9'] : ['#ffe9a8', '#ffd166', '#fff8dc'];
    for (let i = 0; i < count; i++) {
      const ang = rnd() * Math.PI * 2;
      const sp = (70 + rnd() * 180) * k * (reduce ? 0.5 : 1);
      particles.push({
        x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 40 * k,
        size: (1.4 + rnd() * 2.6) * k, color: col[i % col.length], glow: i % 2 === 0,
      });
    }
    pushEffect({
      type: 'burst', x, y, r: bonusRadius(bt), color: bt.kind === 'santa' ? '255,150,160' : '255,213,138',
      t: 0, dur: reduce ? 0.55 : 0.9, particles, text: `+${pts}`, bonus: bonusPts, note,
    });
    const who = bt.kind === 'santa' ? 'túi quà Ông già Noel' : 'sao băng vàng';
    const tail = S.streak >= 2 ? ` Chuỗi ${S.streak} · hệ số ×${formatMult(S.mult)}.` : '';
    const evNote = evMult !== 1 ? ` (${eventMeta().name} ×${formatMult(evMult)})` : '';
    const msg = `Trúng ${who}! +${pts} điểm${evNote}.${extra}${tail} Không mất lượt tim nào.`;
    setStatus(msg);
    syncEventUI();
    syncUI();
    return msg;
  }

  /* ---- phóng to / thu nhỏ (overlay toàn màn hình, top-layer popover) ---- */
  const DIALOG_ATTRS = {
    'role': 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'snowball-dialog-title',
    'aria-label': 'Trò chơi ném tuyết phóng to',
  };

  function restoreBackgroundInert() {
    const list = modalRestore;
    modalRestore = [];
    for (const rec of list) {
      try {
        if (rec.hadInert) rec.el.setAttribute('inert', '');
        else rec.el.removeAttribute('inert');
        if (rec.inertProp !== null) rec.el.inert = rec.hadInert;
      } catch { /* ignore */ }
      try {
        if (rec.ariaHidden === null) rec.el.removeAttribute('aria-hidden');
        else rec.el.setAttribute('aria-hidden', rec.ariaHidden);
      } catch { /* ignore */ }
    }
  }
  function applyBackgroundInert() {
    if (modalRestore.length) return;
    try {
      let node = root;
      while (node && node !== document.body && node.parentElement) {
        const parent = node.parentElement;
        for (const sibling of [...parent.children]) {
          if (sibling === node || sibling === root) continue;
          const tag = sibling.tagName;
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK' || tag === 'META' || tag === 'TEMPLATE') continue;
          const rec = {
            el: sibling,
            hadInert: sibling.hasAttribute('inert'),
            inertProp: typeof sibling.inert === 'boolean' ? sibling.inert : null,
            ariaHidden: sibling.getAttribute('aria-hidden'),
          };
          try { sibling.inert = true; } catch { /* ignore */ }
          sibling.setAttribute('inert', '');
          sibling.setAttribute('aria-hidden', 'true');
          modalRestore.push(rec);
        }
        node = parent;
      }
    } catch { restoreBackgroundInert(); }
  }
  function applyDialogSemantics() {
    if (dialogSemanticsOn) return;
    dialogSemanticsOn = true;
    try {
      for (const [name, value] of Object.entries(DIALOG_ATTRS)) root.setAttribute(name, value);
    } catch { /* ignore */ }
    applyBackgroundInert();
  }
  function removeDialogSemantics() {
    if (!dialogSemanticsOn) return;
    dialogSemanticsOn = false;
    restoreBackgroundInert();
    try {
      for (const name of Object.keys(DIALOG_ATTRS)) root.removeAttribute(name);
    } catch { /* ignore */ }
  }
  function focusableInDialog() {
    let list = [];
    try {
      list = [...root.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')];
    } catch { return []; }
    return list.filter(el => {
      if (!el || el.disabled || el.hidden) return false;
      if (el.closest && el.closest('[hidden], [inert]')) return false;
      try { return el.getClientRects().length > 0; } catch { return false; }
    });
  }
  function focusDialogEntry() {
    const active = document.activeElement;
    if (active && root.contains(active)) return;
    const target = (expandBtn && expandBtn.getClientRects().length > 0)
      ? expandBtn
      : (focusableInDialog()[0] || canvas);
    try { if (target && typeof target.focus === 'function') target.focus({ preventScroll: true }); } catch { /* ignore */ }
  }
  function openTopLayer() {
    if (topLayerOpen || destroyed) return;
    try {
      if (typeof root.showPopover === 'function' && root.setAttribute) {
        if (!root.hasAttribute('popover')) root.setAttribute('popover', 'manual');
        if (typeof root.matches !== 'function' || !root.matches(':popover-open')) root.showPopover();
        topLayerOpen = true;
      }
    } catch {
      topLayerOpen = false;
      try { if (root.getAttribute('popover') === 'manual') root.removeAttribute('popover'); } catch { /* ignore */ }
    }
  }
  function closeTopLayer() {
    if (!topLayerOpen) return;
    topLayerOpen = false;
    try {
      if (typeof root.hidePopover === 'function' && (typeof root.matches !== 'function' || root.matches(':popover-open'))) root.hidePopover();
    } catch { /* ignore */ }
    try { root.removeAttribute('popover'); } catch { /* ignore */ }
  }
  function lockScroll() {
    if (scrollLocked) return;
    scrollLocked = true;
    try {
      savedScroll = { x: window.scrollX || window.pageXOffset || 0, y: window.scrollY || window.pageYOffset || 0 };
      const card = root.closest ? root.closest('.snowball-card') : null;
      if (card) document.documentElement.style.setProperty('--snowball-hold-h', `${Math.round(card.getBoundingClientRect().height)}px`);
    } catch { savedScroll = null; }
    try { document.documentElement.classList.add('snowball-expanded-lock'); } catch { /* ignore */ }
  }
  function unlockScroll() {
    if (!scrollLocked) return;
    scrollLocked = false;
    try { document.documentElement.classList.remove('snowball-expanded-lock'); } catch { /* ignore */ }
    try { document.documentElement.style.removeProperty('--snowball-hold-h'); } catch { /* ignore */ }
    if (savedScroll) {
      try {
        const x = window.scrollX || window.pageXOffset || 0;
        const y = window.scrollY || window.pageYOffset || 0;
        if (Math.abs(x - savedScroll.x) > 1 || Math.abs(y - savedScroll.y) > 1) {
          window.scrollTo({ left: savedScroll.x, top: savedScroll.y, behavior: 'instant' });
        }
      } catch { /* ignore */ }
    }
    savedScroll = null;
  }
  function syncExpandUI() {
    const on = !!S.expanded;
    if (!destroyed) {
      root.classList.toggle('is-expanded', on);
      if (root.dataset.expanded !== (on ? '1' : '0')) root.dataset.expanded = on ? '1' : '0';
    }
    if (expandBtn) {
      expandBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      const label = on ? 'Thu nhỏ trò chơi ném tuyết' : 'Phóng to trò chơi ném tuyết';
      expandBtn.setAttribute('aria-label', label);
      if (typeof expandBtn.title === 'string') expandBtn.title = label;
    }
    setText(expandLabelEl, on ? 'Thu nhỏ' : 'Phóng to');
  }
  function setExpanded(on) {
    if (destroyed) return false;
    on = !!on;
    if (S.expanded === on) {
      syncExpandUI();
      return true;
    }
    if (on) {
      lockScroll();
      S.expanded = true;
      syncExpandUI();
      openTopLayer();
      applyDialogSemantics();
      focusDialogEntry();
    } else {
      let focusWasInside = false;
      try { focusWasInside = !!(document.activeElement && root.contains(document.activeElement)); } catch { /* ignore */ }
      S.expanded = false;
      syncExpandUI();
      closeTopLayer();
      removeDialogSemantics();
      unlockScroll();
      let activeNow = null;
      try { activeNow = document.activeElement; } catch { /* ignore */ }
      if (focusWasInside || !activeNow || activeNow === document.body) {
        try { if (expandBtn && typeof expandBtn.focus === 'function') expandBtn.focus({ preventScroll: true }); } catch { /* ignore */ }
      }
    }
    // Re-layout synchronously and again on the next frame (canvas grows/shrinks with CSS).
    resize();
    if (rafId) { redraw(); }
    if (expandRaf) cancelAnimationFrame(expandRaf);
    if (typeof requestAnimationFrame === 'function') {
      expandRaf = requestAnimationFrame(() => {
        expandRaf = 0;
        if (destroyed) return;
        resize();
        if (onScreen) ensureLoop();
        else redraw();
      });
    }
    return true;
  }
  function onExpandClick() {
    setExpanded(!S.expanded);
    try { if (expandBtn && typeof expandBtn.focus === 'function') expandBtn.focus({ preventScroll: true }); } catch { /* ignore */ }
  }
  function onWindowKeyDown(e) {
    if (destroyed || !S.expanded) return;
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      setExpanded(false);
      try { if (expandBtn && typeof expandBtn.focus === 'function') expandBtn.focus({ preventScroll: true }); } catch { /* ignore */ }
      return;
    }
    if (e.key === 'Tab') {
      const list = focusableInDialog();
      if (!list.length) { e.preventDefault(); return; }
      let active = null;
      try { active = document.activeElement; } catch { /* ignore */ }
      const idx = list.indexOf(active);
      if (e.shiftKey) {
        if (idx <= 0) {
          e.preventDefault();
          try { list[list.length - 1].focus({ preventScroll: true }); } catch { /* ignore */ }
        }
      } else if (idx === -1 || idx >= list.length - 1) {
        e.preventDefault();
        try { list[0].focus({ preventScroll: true }); } catch { /* ignore */ }
      }
    }
  }

  function renderOffers() {
    const sig = S.offers.join(',');
    if (sig === offersSig) return;
    offersSig = sig;
    while (perkListEl.firstChild) perkListEl.removeChild(perkListEl.firstChild);
    if (!S.offers.length) return;
    S.offers.forEach((id, i) => {
      const p = PERK_BY_ID[id];
      if (!p) return;
      const have = S.perks[id] || 0;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'snowball-perk';
      btn.dataset.perk = id;
      btn.dataset.index = String(i);
      btn.setAttribute('aria-label', `Phép ${i + 1}: ${p.name}. ${p.desc} Hiện có ${have}, chọn sẽ thành ${have + 1}.`);
      const top = document.createElement('span'); top.className = 'snowball-perk-top';
      const glyph = document.createElement('span'); glyph.className = 'snowball-perk-glyph'; glyph.setAttribute('aria-hidden', 'true'); glyph.textContent = p.glyph;
      const name = document.createElement('span'); name.className = 'snowball-perk-name'; name.textContent = p.name;
      top.append(glyph, name);
      const desc = document.createElement('span'); desc.className = 'snowball-perk-desc'; desc.textContent = p.desc;
      const stack = document.createElement('span'); stack.className = 'snowball-perk-stack';
      stack.textContent = have > 0 ? `Đang có ×${have} → ×${have + 1} · phím ${i + 1}` : `Phím ${i + 1} · chọn để nhận`;
      btn.append(top, desc, stack);
      perkListEl.appendChild(btn);
    });
  }

  function syncUI() {
    S.mult = comboMultFor(S.streak, S.perks.combo);
    S.combo = S.mult;
    setText(scoreEl, `${S.score} điểm`);
    setText(throwsEl, `${Math.min(S.waveThrows, S.waveTarget)} / ${S.waveTarget} lượt`);
    setText(bestEl, `${S.best} điểm`);
    setText(comboEl, `×${formatMult(S.mult)}`);
    setText(waveEl, `Đợt ${S.wave}`);
    setText(livesEl, `${'♥'.repeat(Math.max(0, S.lives))}${'♡'.repeat(Math.max(0, S.maxLives - S.lives))}`);
    livesEl.setAttribute('aria-label', `${S.lives} trên ${S.maxLives} tim${S.shield > 0 ? `, còn ${S.shield} khiên` : ''}`);
    if (livesStat) {
      livesStat.dataset.shield = S.shield > 0 ? '1' : '0';
      livesStat.title = S.shield > 0 ? `Còn ${S.shield} khiên băng` : 'Mỗi lần hụt hoặc trúng pháo tuyết mất 1 tim';
    }
    setText(waveModEl, `Đợt ${S.wave} · ${waveBlurb(S.wave)}`);
    const active = activePerksText();
    if (perksActiveEl) { setText(perksActiveEl, active); perksActiveEl.hidden = !active; }
    renderOffers();
    if (perksPanel) perksPanel.hidden = S.phase !== 'perk' || !S.offers.length;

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
    root.dataset.multiplier = String(S.mult);
    root.dataset.wave = String(S.wave);
    root.dataset.cycle = String(S.cycle);
    root.dataset.waveThrows = String(S.waveThrows);
    root.dataset.waveTarget = String(S.waveTarget);
    root.dataset.lives = String(S.lives);
    root.dataset.maxLives = String(S.maxLives);
    root.dataset.shield = String(S.shield);
    root.dataset.misses = String(S.misses);
    root.dataset.phase = S.phase;
    root.dataset.roles = S.targets.map(t => t.role).join(',');
    root.dataset.offers = S.offers.join(',');
    root.dataset.perks = PERKS.filter(p => S.perks[p.id] > 0).map(p => `${p.id}:${S.perks[p.id]}`).join(',');
    syncEventUI();

    throwBtn.disabled = !canThrow();
    canvas.dataset.roundOver = S.roundOver ? '1' : '0';
    canvas.dataset.phase = S.phase;
    if (cornerEl) {
      let corner;
      if (S.phase === 'over') corner = `Hết tim · Đợt ${S.wave} · Chơi lại nhé`;
      else if (S.phase === 'perk') corner = `Đợt ${S.wave} xong · Chọn phép tuyết`;
      else {
        const left = Math.max(0, S.waveTarget - S.waveThrows);
        corner = `Đợt ${S.wave} · ${left > 0 ? `còn ${left} lượt` : 'đang tính điểm'}${S.shield > 0 ? ` · ${S.shield} khiên` : ''}`;
      }
      setText(cornerEl, corner);
    }

    for (let i = 0; i < TARGET_COUNT; i++) {
      const el = targetEls[i];
      const t = S.targets[i];
      if (!el) continue;
      const aimed = i === S.aim && isSafeAimable(t) && S.phase === 'aim' && S.lives > 0;
      el.setAttribute('aria-pressed', aimed ? 'true' : 'false');
      el.dataset.hit = t.hit ? '1' : '0';
      el.dataset.role = t.role;
      el.dataset.hp = String(t.hp);
      el.dataset.maxHp = String(t.maxHp);
      el.disabled = !!t.hit || S.phase !== 'aim';
      const roleLabel = t.role === 'boss' ? `Tuyết tinh ${t.hp}/${t.maxHp} máu` : (ROLE_LABELS[t.role] || '');
      let stateText;
      if (t.hit) stateText = 'Đã trúng';
      else if (aimed) stateText = t.role === 'boss' ? `Đang nhắm · ${t.hp}/${t.maxHp} máu` : 'Đang nhắm';
      else if (t.role === 'boss') stateText = `${t.hp}/${t.maxHp} máu`;
      else stateText = roleLabel || 'Chưa trúng';
      setText(el.querySelector('.snowball-target-state'), stateText);
      const roleBit = roleLabel && t.role !== 'boss' && stateText !== roleLabel ? `${roleLabel} — ` : '';
      el.setAttribute('aria-label', `${TARGET_SPECS[i].label} — ${roleBit}${stateText.toLowerCase()}`);
    }
  }

  /* ---- cycles / waves / perks ---- */
  function applyCycleRoles(roles) {
    for (let i = 0; i < TARGET_COUNT; i++) {
      const t = S.targets[i];
      t.role = roles[i] || 'normal';
      t.maxHp = t.role === 'boss' ? bossHpFor(S.wave) : 1;
      t.hp = t.maxHp;
      t.hit = false;
      t.spawn = 0;
      t.flash = 0.55;
      t.wobble = 0;
      t.wobbleVel = 0;
    }
  }

  function relightNow() {
    S.pendingRelightAt = 0;
    S.cycle += 1;
    applyCycleRoles(rollCycle(S.wave, S.cycle, waveBias()));
    S.aim = predictedAim();
    syncUI();
    ensureLoop();
  }

  function startWave(n, opts = {}) {
    S.wave = Math.max(1, n | 0);
    S.cycle = 0;
    S.waveThrows = 0; S.waveExtra = 0; S.waveTarget = BASE_WAVE_THROWS;
    S.waveMisses = 0; S.waveHits = 0; S.waveGain = 0;
    S.pendingRelightAt = 0;
    S.offers = [];
    S.phase = 'aim';
    S.freezeUntil = 0;
    S.graceUntil = 0;
    S.shield = S.perks.shield || 0;
    S.lives = Math.min(S.lives, S.maxLives);
    closeEventState();
    applyCycleRoles(rollCycle(S.wave, 0, waveBias()));
    S.aim = predictedAim();
    const wc = waveParams(S.wave);
    const evType = eventTypeForWave(S.wave);
    const evMeta = evType !== 'none' ? EVENTS[evType] : null;
    if (evMeta) applyEvent(evType, { quiet: true });
    if (evMeta) {
      S.banner = {
        text: `Đợt ${S.wave} · ${evMeta.glyph} ${evMeta.name}${wc.boss ? ' + Tuyết tinh' : ''}`,
        sub: evMeta.bannerSub, color: evMeta.color, t: 0, dur: 2.7,
      };
    } else {
      S.banner = {
        text: wc.boss ? `Đợt ${S.wave} · TUYẾT TINH` : `Đợt ${S.wave}`,
        sub: waveBlurb(S.wave), color: wc.boss ? '201,166,255' : '255,213,138',
        t: 0, dur: 2.3,
      };
    }
    if (!opts.silent) {
      setStatus(`Đợt ${S.wave} bắt đầu: ${waveBlurb(S.wave)}.${eventStatusText()}${S.shield > 0 ? ` Bạn có ${S.shield} khiên băng.` : ''}`);
    }
    kickQueue();
    syncUI();
    ensureLoop();
    redraw();
  }

  function resetRound(first) {
    S.throws = 0; S.hits = 0; S.misses = 0; S.score = 0; S.streak = 0; S.combo = 1; S.mult = 1;
    S.roundOver = false; S.records = false; S.saved = true;
    S.lives = BASE_LIVES; S.maxLives = BASE_LIVES; S.shield = 0;
    S.perks = emptyPerks();
    S.wave = 1; S.cycle = 0; S.waveThrows = 0; S.waveExtra = 0; S.waveTarget = BASE_WAVE_THROWS;
    S.waveMisses = 0; S.waveHits = 0; S.waveGain = 0;
    S.offers = []; S.graceUntil = 0; S.freezeUntil = 0; S.damageFlash = 0; S.shake = 0;
    S.pendingRelightAt = 0;
    S.flying.length = 0; S.queue.length = 0; S.effects.length = 0;
    S.pointer = null; S.armKick = 0;
    for (const t of S.targets) { t.wobble = 0; t.wobbleVel = 0; }
    offersSig = '';
    startWave(1, { silent: true });
    setStatus(first
      ? 'Sẵn sàng! Nhắm đèn lồng rồi nhấn Ném tuyết! hoặc chạm vào màn hình tuyết. Bạn có 3 tim, mỗi đợt 6 lượt — trúng liên tiếp để tăng hệ số!'
      : 'Ván mới! Bạn có 3 tim, mỗi đợt 6 lượt. Trúng liên tiếp để tăng hệ số — chúc may mắn!');
    syncUI();
  }

  function offerPerks() {
    const pool = PERKS.filter(p => (S.perks[p.id] || 0) < p.max).map(p => p.id);
    const rng = mulberry32((((S.wave * 2654435761) ^ 0x9e3779b9 ^ ((S.score + 17) * 40503)) >>> 0));
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    const pick = pool.slice(0, 3);
    if (S.lives <= 1 && pick.length && !pick.includes('heart') && !pick.includes('shield') && pool.includes('heart')) {
      pick[pick.length - 1] = 'heart';
    }
    return pick;
  }

  function selectPerk(id) {
    if (S.phase !== 'perk') return false;
    if (!S.offers.includes(id)) return false;
    const p = PERK_BY_ID[id];
    if (!p) return false;
    S.perks[id] = (S.perks[id] || 0) + 1;
    if (id === 'heart') {
      S.maxLives = Math.min(5, S.maxLives + 1);
      S.lives = Math.min(S.maxLives, S.lives + 1);
    }
    const next = S.wave + 1;
    S.phase = 'aim';
    S.offers = [];
    offersSig = '';
    startWave(next, { silent: true });
    setStatus(`Đã chọn ${p.name}! Đợt ${next} bắt đầu: ${waveBlurb(next)}.${eventStatusText()}${S.shield > 0 ? ` Bạn có ${S.shield} khiên băng.` : ''}`);
    syncUI();
    try { if (typeof throwBtn.focus === 'function') throwBtn.focus({ preventScroll: true }); } catch { /* ignore */ }
    return true;
  }

  function focusFirstPerk() {
    try {
      const first = perkListEl.querySelector('.snowball-perk');
      if (first && typeof first.focus === 'function') first.focus({ preventScroll: true });
    } catch { /* ignore */ }
  }

  function endWave(prefix) {
    if (S.phase !== 'aim') return;
    const evMult = eventScoreMult();
    closeEventState(); // sự kiện kết thúc cùng đợt; đợt sau sẽ tung sự kiện mới
    const scoreMult = perkScoreMult(S.perks);
    let perfectNote = '';
    let perfectBonus = 0;
    if (S.waveMisses === 0 && S.waveHits > 0) {
      perfectBonus = Math.max(1, Math.round((20 + S.wave * 4) * scoreMult * evMult));
      S.score += perfectBonus;
      perfectNote = ` Đợt hoàn hảo! Thưởng +${perfectBonus} điểm.`;
    }
    const head = `${prefix || ''}Hết đợt ${S.wave}: ${S.waveHits} lần trúng, +${S.waveGain} điểm trong đợt.${perfectNote}`;
    S.pendingRelightAt = 0;
    S.pointer = null;
    S.offers = offerPerks();
    if (!S.offers.length) {
      S.phase = 'aim';
      S.offers = [];
      startWave(S.wave + 1, { silent: true });
      setStatus(`${head} Bạn đã có mọi phép tuyết! Đợt ${S.wave} tiếp tục: ${waveBlurb(S.wave)}.${eventStatusText()}`);
      syncUI();
      return;
    }
    S.phase = 'perk';
    S.banner = {
      text: `Hết đợt ${S.wave}!`,
      sub: S.waveMisses === 0 ? `Đợt hoàn hảo · +${perfectBonus} điểm` : 'Chọn 1 phép tuyết để tiếp tục',
      color: '255,213,138', t: 0, dur: 2.4,
    };
    setStatus(`${head} Chọn 1 phép tuyết cho đợt ${S.wave + 1}: ${S.offers.map((id, i) => `(${i + 1}) ${PERK_BY_ID[id].name}`).join(', ')}.`);
    syncUI();
    ensureLoop();
    redraw();
    focusFirstPerk();
  }

  function endRun(prefix) {
    if (S.phase === 'over') return;
    S.phase = 'over';
    S.roundOver = true;
    S.pendingRelightAt = 0;
    S.offers = [];
    S.pointer = null;
    S.banner = null;
    closeEventState();
    S.flying.length = 0;
    S.queue.length = 0;
    let record = false;
    let saved = true;
    if (S.score > S.best) {
      S.best = S.score;
      record = true;
      saved = writeBest(S.best);
      emitProgress(S.best);
    }
    S.records = record;
    S.saved = saved;
    const tail = record
      ? (saved ? 'Kỷ lục mới!' : 'Kỷ lục mới! (Trình duyệt chặn lưu, kỷ lục chỉ giữ trong phiên này.)')
      : `Kỷ lục hiện tại: ${S.best} điểm.`;
    setStatus(`${prefix || ''}Hết tim tại đợt ${S.wave}! Bạn đạt ${S.score} điểm sau ${S.throws} lượt ném. ${tail} Bấm Chơi lại để thử ván mới nhé.`);
    syncUI();
    ensureLoop();
    redraw();
  }

  function settleIfDone(prefix) {
    if (S.phase !== 'aim') return;
    if (S.flying.length || S.queue.length) return;
    if (S.lives <= 0) { endRun(prefix || ''); return; }
    if (S.waveThrows >= S.waveTarget) endWave(prefix || '');
  }

  /* ---- throwing ---- */
  function launchBall(toX, toY, autoTarget) {
    const ball = {
      fromX: origin.x, fromY: origin.y, toX, toY, autoTarget,
      t: 0,
      dur: prefersReduced() ? 0.3 : 0.5,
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
    if (S.phase !== 'aim') { S.queue.length = 0; return; }
    if (S.pendingRelightAt) relightNow();
    const order = S.queue[0];
    let idx = order.target;
    if (idx < 0 || idx >= TARGET_COUNT || !isSafeAimable(S.targets[idx])) {
      let alt = nearestSafeIdx(S.targets);
      if (alt < 0) {
        relightNow();
        alt = nearestSafeIdx(S.targets);
        if (alt < 0) return;
      }
      idx = alt;
      order.target = idx;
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
    const idx = virtualNextForThrow();
    if (idx < 0) return false;
    S.throws++;
    S.waveThrows++;
    S.queue.push({ target: idx });
    S.aim = predictedAim();
    const hint = roleHint(S.targets[idx]);
    setStatus(hint ? `Tuyết đang bay tới ${TARGET_SPECS[idx].name} (${hint})…` : `Tuyết đang bay tới ${TARGET_SPECS[idx].name}…`);
    kickQueue();
    syncUI();
    ensureLoop();
    return true;
  }

  function pointerThrowAt(x, y) {
    if (!canThrow()) return false;
    if (S.pendingRelightAt) { relightNow(); kickQueue(); }
    S.throws++;
    S.waveThrows++;
    launchBall(clamp(x, 0, view.w), clamp(y, 0, view.h), null);
    setStatus('Tuyết bay theo hướng bạn chạm…');
    syncUI();
    ensureLoop();
    return true;
  }

  // Test / accessibility helper: counts as a free throw that lands in the snow.
  function forceMiss(x, y) {
    if (!canThrow()) return false;
    if (S.pendingRelightAt) relightNow();
    S.throws++;
    S.waveThrows++;
    const px = x == null ? view.w * 0.5 : x;
    const py = y == null ? view.h * 0.14 : y;
    const prefix = applyDamage(px, py, 'miss');
    kickQueue();
    settleIfDone(prefix);
    syncUI();
    ensureLoop();
    return true;
  }

  /* ---- resolving a landed throw ---- */
  function applyDamage(x, y, kind) {
    S.misses++;
    S.waveMisses++;
    S.streak = 0;
    S.combo = 1;
    S.mult = 1;
    const what = kind === 'bomb' ? 'Trúng đèn pháo tuyết!' : 'Hụt rồi!';
    let prefix;
    const shielded = S.clock < S.graceUntil;
    if (shielded) {
      if (kind !== 'bomb') spawnMissPuff(x, y, 'Hụt', 'Vừa chịu đòn nên được miễn trừ');
      prefix = `${what} Vừa chịu đòn nên lần này được miễn trừ. `;
    } else if (S.shield > 0) {
      S.shield--;
      S.graceUntil = S.clock + GRACE_TIME;
      S.shake = Math.max(S.shake, 0.35);
      spawnShieldBreak(x, y);
      prefix = `${what} Khiên băng đỡ đòn, chưa mất tim. `;
    } else {
      S.lives = Math.max(0, S.lives - 1);
      S.graceUntil = S.clock + GRACE_TIME;
      S.shake = 0.75;
      S.damageFlash = 1;
      if (kind !== 'bomb') spawnMissPuff(x, y, 'Hụt', S.lives > 0 ? `-1 tim · còn ${S.lives}` : 'Hết tim!');
      prefix = S.lives > 0 ? `${what} Mất 1 tim, còn ${S.lives} tim. ` : `${what} Bạn đã hết tim. `;
    }
    setStatus(`${prefix}Chuỗi đặt lại về ×1.`);
    syncUI();
    return prefix;
  }

  function registerBombHit(ball, idx) {
    const t = S.targets[idx];
    t.flash = 1;
    if (!prefersReduced()) t.wobbleVel += 2.8;
    const prefix = applyDamage(ball.x, ball.y, 'bomb');
    spawnBombBurst(ball.x, ball.y);
    return prefix;
  }

  function registerHit(idx, ball) {
    const t = S.targets[idx];
    const spec = TARGET_SPECS[idx];
    if (!isSafeAimable(t)) return applyDamage(ball ? ball.x : view.w * 0.5, ball ? ball.y : view.h * 0.5, 'miss');

    const scoreMult = perkScoreMult(S.perks);
    const evMult = eventScoreMult();
    const base = waveBase(S.wave);
    const role = t.role;
    t.flash = 1;
    if (!prefersReduced()) t.wobbleVel += role === 'boss' ? 3.4 : 2.3;
    S.hits++;
    S.waveHits++;
    S.streak++;
    S.mult = comboMultFor(S.streak, S.perks.combo);
    S.combo = S.mult;

    let raw = base;
    let note = '';
    let bonus = 0;
    let extraStatus = '';
    let flavor = '';

    if (role === 'gold') {
      raw = base * 2;
      note = 'VÀNG ×2';
      flavor = ' (đèn vàng ×2)';
      if (S.perks.gold > 0) {
        bonus = Math.round(10 * S.perks.gold * S.mult * scoreMult * evMult);
      }
    } else if (role === 'ice') {
      S.freezeUntil = S.clock + 4 + 1.5 * (S.perks.ice || 0);
      if (S.lives < S.maxLives) {
        S.lives++;
        note = 'BĂNG +1 TIM';
        flavor = ' (đèn băng)';
        extraStatus = ' Hồi 1 tim!';
      } else {
        bonus = Math.round(15 * S.mult * scoreMult * evMult);
        note = 'BĂNG · ĐẦY TIM';
        flavor = ' (đèn băng)';
        extraStatus = ' Đã đầy tim, được thưởng thêm!';
      }
    } else if (role === 'snow') {
      S.waveExtra += 1;
      S.waveTarget = BASE_WAVE_THROWS + S.waveExtra;
      note = 'HOA TUYẾT +1 LƯỢT';
      flavor = ' (hoa tuyết)';
      extraStatus = ' Thêm 1 lượt trong đợt!';
    } else if (role === 'boss') {
      t.hp = Math.max(0, t.hp - 1);
      raw = base * 1.5;
      if (t.hp > 0) {
        note = `TUYẾT TINH ${t.hp}/${t.maxHp}`;
        flavor = ' (Tuyết tinh)';
        extraStatus = ` Tuyết tinh còn ${t.hp}/${t.maxHp} máu.`;
      } else {
        t.hit = true;
        bonus = Math.round(base * 2 * scoreMult * evMult);
        note = 'HẠ TUYẾT TINH!';
        flavor = ' (Tuyết tinh)';
        extraStatus = ` Hạ gục Tuyết tinh! Thưởng +${bonus} điểm.`;
      }
    } else {
      t.hit = true;
    }
    if (role !== 'boss') t.hit = true;

    const pts = Math.max(1, Math.round(raw * S.mult * scoreMult * evMult));
    S.score += pts;
    S.waveGain += pts;
    if (bonus > 0) { S.score += bonus; S.waveGain += bonus; }

    spawnHitBurst(t.cx, t.cy, idx, pts, bonus, note);

    const evTag = evMult !== 1 ? ` (${eventMeta() ? eventMeta().name : 'sự kiện'} ×${formatMult(evMult)})` : '';
    let msg = `Trúng ${spec.name}${flavor}! +${pts} điểm${evTag}.${extraStatus}`;
    if (bonus > 0 && role === 'gold') msg += ` Mắt vàng thưởng thêm +${bonus} điểm.`;
    if (S.streak >= 2) msg += ` Chuỗi ${S.streak} · hệ số ×${formatMult(S.mult)}.`;

    if (cycleCleared()) {
      const setBonus = Math.max(1, Math.round(base * 0.6 * S.mult * scoreMult * evMult));
      S.score += setBonus;
      S.waveGain += setBonus;
      S.pendingRelightAt = S.clock + (prefersReduced() ? 0.25 : CYCLE_DELAY);
      msg += ` Thắp lại đủ đèn: +${setBonus} điểm.`;
    }

    S.aim = predictedAim();
    setStatus(msg);
    syncUI();
    return msg + ' ';
  }

  function registerMiss(ball) {
    return applyDamage(ball ? ball.x : view.w * 0.5, ball ? ball.y : view.h * 0.5, 'miss');
  }

  function updateFlight(dt) {
    if (!S.flying.length) return;
    let prefix = null;
    let kickedOut = false;
    for (let i = S.flying.length - 1; i >= 0; i--) {
      const b = S.flying[i];
      if (!b) continue;
      if (b.autoTarget !== null) {
        const c0 = S.targets[b.autoTarget];
        if (c0) { b.toX = c0.cx; b.toY = c0.cy; }
      }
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
      let hitBomb = false;
      if (b.autoTarget !== null) {
        // Deterministic volley throw: only its own lantern can stop it.
        const c = S.targets[b.autoTarget];
        if (c && !c.hit && c.role !== 'bomb' && Math.hypot(c.cx - nx, c.cy - ny) <= radius) hitIdx = b.autoTarget;
      } else {
        // Free throw: bonus targets (sao băng / túi quà) first — hitting one is a reward, not a miss.
        for (let q = S.bonusTargets.length - 1; q >= 0; q--) {
          const bt = S.bonusTargets[q];
          if (!bt) continue;
          const bc = bonusCenter(bt);
          if (segmentDistance(bc.x, bc.y, prevX, prevY, nx, ny) <= bonusRadius(bt) + 2 * k) {
            b.bonusHit = true;
            S.flying.splice(i, 1);
            prefix = resolveBonusHit(bt, bc.x, bc.y);
            kickedOut = true;
            break;
          }
        }
        if (kickedOut) { kickedOut = false; kickQueue(); syncUI(); continue; }
        // Free throw: any lit lantern the snowball passes through is hit.
        for (let j = 0; j < TARGET_COUNT; j++) {
          const c = S.targets[j];
          if (c.hit) continue;
          if (segmentDistance(c.cx, c.cy, prevX, prevY, nx, ny) <= radius) {
            hitIdx = j;
            hitBomb = c.role === 'bomb';
            break;
          }
        }
      }

      if (hitIdx >= 0) {
        S.flying.splice(i, 1);
        prefix = hitBomb ? registerBombHit(b, hitIdx) : registerHit(hitIdx, b);
        kickQueue();
        syncUI();
        continue;
      }

      if (b.t >= 1) {
        S.flying.splice(i, 1);
        if (b.autoTarget !== null) {
          let idx = b.autoTarget;
          const t = S.targets[idx];
          if (!t || !isSafeAimable(t)) {
            const alt = nearestSafeIdx(S.targets);
            if (alt < 0) { prefix = registerMiss(b); kickQueue(); syncUI(); continue; }
            idx = alt;
          }
          prefix = registerHit(idx, b);
        } else if (b.bonusHit) {
          // The throw already earned a bonus target: no heart is lost for not hitting a lantern.
        } else {
          prefix = registerMiss(b);
        }
        kickQueue();
        syncUI();
      }
    }
    settleIfDone(prefix || '');
  }

  /* ---- aim selection ---- */
  function moveAim(dir) {
    if (S.phase !== 'aim' || S.lives <= 0) return;
    if (S.pendingRelightAt) { relightNow(); kickQueue(); }
    let i = S.aim;
    for (let step = 0; step < TARGET_COUNT; step++) {
      i = (i + dir + TARGET_COUNT) % TARGET_COUNT;
      if (isSafeAimable(S.targets[i])) {
        S.aim = i;
        S.pointer = null;
        syncUI();
        redraw();
        return;
      }
    }
  }

  function setAim(idx) {
    if (S.phase !== 'aim' || S.lives <= 0 || idx < 0 || idx >= TARGET_COUNT) return false;
    if (S.pendingRelightAt) { relightNow(); kickQueue(); }
    const cur = S.targets[idx];
    if (!cur || cur.hit) return false;
    if (cur.role === 'bomb') {
      S.aim = predictedAim();
      S.pointer = null;
      setStatus(`${TARGET_SPECS[idx].name} là đèn pháo tuyết — đừng ném vào! Hãy nhắm chiếc đèn khác.`);
      syncUI();
      redraw();
      return false;
    }
    S.aim = idx;
    S.pointer = null;
    syncUI();
    redraw();
    return true;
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
    const wc = waveParams(S.wave);
    const frozen = S.clock < S.freezeUntil;
    const iceRelief = 1 - Math.min(0.28, 0.07 * (S.perks.ice || 0));
    const speed = wc.speed * (frozen ? 0.35 : 1) * iceRelief;
    const evSway = eventSwayMult();
    const swayFreq = evSway > 1 ? 1.16 : 1;
    for (let i = 0; i < TARGET_COUNT; i++) {
      const g = geo[i];
      const t = S.targets[i];
      if (!g) continue;
      const spec = TARGET_SPECS[i];
      let a = spec.tilt;
      if (!reduce) {
        const swing = (t.role === 'boss' ? 0.036 : 0.05) * evSway;
        a += Math.sin(S.time * spec.speed * speed * swayFreq + spec.phase) * swing;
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
    if (!reduce) {
      if (S.armKick > 0) S.armKick = Math.max(0, S.armKick - dt / 0.34);
      if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 3.4);
      if (S.damageFlash > 0) S.damageFlash = Math.max(0, S.damageFlash - dt * 2.2);
    }
    if (S.banner && S.banner.t < S.banner.dur) S.banner.t += dt;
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
    const info = roleGlow(t);
    const rgb = info ? info.rgb : spec.glow;
    const s = clamp(t.spawn, 0, 1);
    if (s < 0.03) return;
    const pulse = reduce ? 1 : 1 + 0.06 * Math.sin(time * 1.8 + spec.phase);
    const boost = 1 + t.flash * 0.9;
    const baseR = t.role === 'boss' ? radius * 1.24 : radius;
    const R = baseR * (t.role && t.role !== 'normal' ? 3.9 : 3.5) * pulse * boost;
    g.save();
    g.globalCompositeOperation = 'lighter';
    const halo = g.createRadialGradient(t.cx, t.cy, baseR * 0.15, t.cx, t.cy, R);
    halo.addColorStop(0, `rgba(${rgb},${(0.5 * s).toFixed(3)})`);
    halo.addColorStop(0.3, `rgba(${rgb},${(0.24 * s).toFixed(3)})`);
    halo.addColorStop(0.62, `rgba(${rgb},${(0.08 * s).toFixed(3)})`);
    halo.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = halo;
    g.beginPath(); g.arc(t.cx, t.cy, R, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  function drawLantern(g, i, time, reduce) {
    const t = S.targets[i];
    const spec = TARGET_SPECS[i];
    const ge = geo[i];
    if (!ge) return;
    const role = t.role || 'normal';
    const r = role === 'boss' ? radius * 1.24 : radius, kk = k;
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
    const remaining = Math.min(8, Math.max(0, S.waveTarget - S.waveThrows));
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

  function pushEffect(e) {
    S.effects.push(e);
    if (S.effects.length > 20) S.effects.splice(0, S.effects.length - 20);
  }

  function spawnHitBurst(x, y, idx, points, bonus, note) {
    const reduce = prefersReduced();
    const spec = TARGET_SPECS[idx];
    const rnd = Math.random;
    const particles = [];
    const count = reduce ? 8 : 20;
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
    pushEffect({
      type: 'burst', x, y, r: radius, color: spec.glow,
      t: 0, dur: reduce ? 0.55 : 0.86, particles,
      text: `+${points}`, bonus: bonus || 0, note: note || '',
    });
  }

  function spawnMissPuff(x, y, text, note) {
    const reduce = prefersReduced();
    const rnd = Math.random;
    const particles = [];
    const count = reduce ? 5 : 10;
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
    pushEffect({
      type: 'puff', x, y, r: Math.max(6, 9 * k), color: '190,214,240',
      t: 0, dur: reduce ? 0.4 : 0.6, particles, text: text || 'Hụt', bonus: 0, note: note || '',
    });
  }

  function spawnShieldBreak(x, y) {
    const reduce = prefersReduced();
    const rnd = Math.random;
    const particles = [];
    const count = reduce ? 6 : 14;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + rnd() * 0.4;
      const sp = (60 + rnd() * 130) * k * (reduce ? 0.5 : 1);
      particles.push({
        x, y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 30 * k,
        size: (1.5 + rnd() * 2.2) * k,
        color: i % 2 ? '#bfe6ff' : '#ffffff',
        glow: true,
      });
    }
    pushEffect({
      type: 'shield', x, y, r: Math.max(10, 16 * k), color: '158,216,255',
      t: 0, dur: reduce ? 0.5 : 0.75, particles, text: 'KHIÊN BĂNG!', bonus: 0, note: '',
    });
  }

  function spawnBombBurst(x, y) {
    const reduce = prefersReduced();
    const rnd = Math.random;
    const particles = [];
    const count = reduce ? 8 : 22;
    for (let i = 0; i < count; i++) {
      const ang = rnd() * Math.PI * 2;
      const sp = (80 + rnd() * 210) * k * (reduce ? 0.5 : 1);
      particles.push({
        x, y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 30 * k,
        size: (1.6 + rnd() * 2.8) * k,
        color: i % 3 === 0 ? '#ffe08a' : (i % 3 === 1 ? '#ff8a96' : '#ffffff'),
        glow: i % 3 === 0,
      });
    }
    pushEffect({
      type: 'bomb', x, y, r: Math.max(10, 16 * k), color: '255,93,108',
      t: 0, dur: reduce ? 0.55 : 0.8, particles, text: 'PHÁO NỔ!', bonus: 0, note: '',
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
      const isBurst = e.type === 'burst';
      g.save();
      if (e.type !== 'puff') {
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
      const main = e.text || '';
      const subs = [];
      if (e.note) subs.push(e.note);
      if (e.bonus) subs.push(`thưởng +${e.bonus}`);
      if (main || subs.length) {
        const rise = (isBurst ? 34 : 22) * k * easeOutCubic(q);
        const pop = isBurst ? 1 + 0.25 * Math.sin(Math.min(1, q * 2.2) * Math.PI) : 1;
        const alpha = isBurst ? clamp(1 - Math.pow(q, 2.4), 0, 1) : clamp(1 - q * 1.15, 0, 1);
        const fsize = isBurst ? Math.max(14, 19 * k) : Math.max(11, 12.5 * k);
        g.globalAlpha = alpha;
        g.translate(e.x, e.y - e.r * 0.9 - rise);
        g.scale(pop, pop);
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.lineJoin = 'round';
        if (main) {
          g.font = `800 ${fsize.toFixed(1)}px ${FONT_STACK}`;
          g.lineWidth = Math.max(3, fsize * 0.24);
          g.strokeStyle = 'rgba(6,18,32,0.75)';
          if (isBurst) {
            const tg = g.createLinearGradient(0, -fsize * 0.6, 0, fsize * 0.6);
            tg.addColorStop(0, '#fff9dc');
            tg.addColorStop(1, e.bonus ? '#ffd166' : '#ffe4a3');
            g.strokeText(main, 0, 0);
            g.fillStyle = tg;
            g.fillText(main, 0, 0);
          } else {
            g.strokeText(main, 0, 0);
            g.fillStyle = e.type === 'bomb' ? '#ffd0d6' : (e.type === 'shield' ? '#d6efff' : '#dbe9f8');
            g.fillText(main, 0, 0);
          }
        }
        if (subs.length) {
          const bs = Math.max(9.5, 11 * k);
          g.font = `700 ${bs.toFixed(1)}px ${FONT_STACK}`;
          g.lineWidth = Math.max(2.4, bs * 0.24);
          g.strokeStyle = 'rgba(6,18,32,0.75)';
          g.fillStyle = '#ffe1a8';
          const baseY = main ? fsize * 0.92 : 0;
          subs.slice(0, 2).forEach((line, li) => {
            const ly = baseY + li * bs * 1.25;
            g.strokeText(line, 0, ly);
            g.fillText(line, 0, ly);
          });
        }
      }
      g.restore();
    }
  }

  function drawReticles(g, time, reduce) {
    const ai = S.aim;
    const at = S.targets[ai];
    if (S.phase === 'aim' && canThrow() && ai >= 0 && ai < TARGET_COUNT && at && isSafeAimable(at) && at.spawn > 0.55) {
      const baseR = at.role === 'boss' ? radius * 1.24 : radius;
      const rr = baseR * 1.42 + 6 * k;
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
    if (S.pointer && S.phase === 'aim' && canThrow()) {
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

  /* ------------------------------------------------------- endless polish -- */
  const CANVAS_TAGS = { gold: 'VÀNG ×2', ice: 'BĂNG +♥', snow: 'HOA TUYẾT +1', bomb: 'PHÁO · NÉ!', boss: 'TUYẾT TINH' };
  function roleGlow(t) {
    switch (t.role) {
      case 'gold': return { rgb: '255,209,102', css: '#ffd166' };
      case 'ice': return { rgb: '158,216,255', css: '#9ed8ff' };
      case 'snow': return { rgb: '228,246,255', css: '#e4f6ff' };
      case 'bomb': return { rgb: '255,93,108', css: '#ff5d6c' };
      case 'boss': return { rgb: '190,140,255', css: '#c9a6ff' };
      default: return null;
    }
  }

  function drawBossAurora(g, time, reduce) {
    if (!waveParams(S.wave).boss) return;
    const w = view.w, h = view.h;
    const pulse = reduce ? 0.6 : 0.45 + 0.25 * Math.sin(time * 1.4);
    g.save();
    g.globalCompositeOperation = 'lighter';
    const grad = g.createLinearGradient(0, h * 0.02, 0, h * 0.5);
    grad.addColorStop(0, `rgba(176,126,255,${(0.24 * pulse).toFixed(3)})`);
    grad.addColorStop(0.55, `rgba(120,200,255,${(0.12 * pulse).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(120,200,255,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, h * 0.04);
    g.bezierCurveTo(w * 0.22, h * 0.16, w * 0.36, h * 0.0, w * 0.56, h * 0.1);
    g.bezierCurveTo(w * 0.74, h * 0.18, w * 0.88, h * 0.05, w, h * 0.1);
    g.lineTo(w, h * 0.44);
    g.bezierCurveTo(w * 0.8, h * 0.34, w * 0.64, h * 0.46, w * 0.48, h * 0.34);
    g.bezierCurveTo(w * 0.3, h * 0.24, w * 0.14, h * 0.38, 0, h * 0.3);
    g.closePath();
    g.fill();
    g.restore();
  }

  function drawLanternRoleFx(g, i, time, reduce) {
    const t = S.targets[i];
    const role = t.role || 'normal';
    if (t.hit || t.spawn < 0.25) return;
    const r = role === 'boss' ? radius * 1.24 : radius;
    const kk = k;
    const info = roleGlow(t);
    if (info) {
      const pulse = reduce ? 0.85 : 0.72 + 0.28 * Math.sin(time * 3 + i * 1.7);
      g.save();
      g.translate(t.cx, t.cy);
      g.globalCompositeOperation = 'lighter';
      g.lineCap = 'round';
      g.rotate(reduce ? 0.3 : time * (role === 'boss' ? 0.28 : -0.42));
      g.strokeStyle = `rgba(${info.rgb},${(0.78 * pulse).toFixed(3)})`;
      g.lineWidth = Math.max(1.6, (role === 'boss' ? 3 : 2.2) * kk);
      g.setLineDash([Math.max(5, 9 * kk), Math.max(4, 7 * kk)]);
      g.beginPath(); g.arc(0, 0, r * (role === 'boss' ? 1.5 : 1.38), 0, Math.PI * 2); g.stroke();
      if (role === 'boss') {
        g.rotate(reduce ? -0.3 : -time * 0.5);
        g.setLineDash([Math.max(2, 3 * kk), Math.max(8, 12 * kk)]);
        g.lineWidth = Math.max(1.2, 1.8 * kk);
        g.beginPath(); g.arc(0, 0, r * 1.68, 0, Math.PI * 2); g.stroke();
      }
      g.setLineDash([]);
      g.restore();
    }
    // Boss crown + health pips.
    if (role === 'boss') {
      const cyCrown = t.cy - r * 1.5;
      g.save();
      g.fillStyle = '#ffd166';
      g.strokeStyle = 'rgba(60,30,10,0.55)';
      g.lineWidth = Math.max(1, 1.2 * kk);
      g.beginPath();
      g.moveTo(t.cx - r * 0.34, cyCrown + r * 0.2);
      g.lineTo(t.cx - r * 0.4, cyCrown - r * 0.12);
      g.lineTo(t.cx - r * 0.16, cyCrown + r * 0.04);
      g.lineTo(t.cx, cyCrown - r * 0.22);
      g.lineTo(t.cx + r * 0.16, cyCrown + r * 0.04);
      g.lineTo(t.cx + r * 0.4, cyCrown - r * 0.12);
      g.lineTo(t.cx + r * 0.34, cyCrown + r * 0.2);
      g.closePath();
      g.fill(); g.stroke();
      const n = Math.max(1, t.maxHp);
      const pipR = Math.max(2.2, 3.1 * kk);
      const gap = pipR * 2.9;
      const py = cyCrown - r * 0.24 - pipR * 1.6;
      for (let p = 0; p < n; p++) {
        const px = t.cx + (p - (n - 1) / 2) * gap;
        g.beginPath(); g.arc(px, py, pipR, 0, Math.PI * 2);
        if (p < t.hp) { g.fillStyle = '#ff8fb1'; g.fill(); g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = Math.max(0.8, 1 * kk); g.stroke(); }
        else { g.fillStyle = 'rgba(8,16,30,0.7)'; g.fill(); g.strokeStyle = 'rgba(201,166,255,0.65)'; g.lineWidth = Math.max(0.8, 1 * kk); g.stroke(); }
      }
      g.restore();
    }
    // Iconic tag plate inside the lower half of the lantern.
    const tag = CANVAS_TAGS[role];
    if (tag) {
      const fs = Math.max(8, 9.4 * kk);
      g.save();
      g.font = `800 ${fs.toFixed(1)}px ${FONT_STACK}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const tw = Math.min(r * 1.7, g.measureText(tag).width + 12 * kk);
      const th = fs + 6 * kk;
      const ty = t.cy + r * 0.52;
      g.fillStyle = 'rgba(4,14,24,0.78)';
      roundRectPath(g, t.cx - tw / 2, ty - th / 2, tw, th, th / 2);
      g.fill();
      g.strokeStyle = info ? `rgba(${info.rgb},0.85)` : 'rgba(255,255,255,0.5)';
      g.lineWidth = Math.max(1, 1.2 * kk);
      g.stroke();
      g.fillStyle = role === 'bomb' ? '#ffd7db' : (info ? info.css : '#fff4dd');
      g.fillText(tag, t.cx, ty + fs * 0.04, tw - 6 * kk);
      g.restore();
    }
  }

  function drawWavePips(g) {
    const total = Math.min(12, Math.max(1, S.waveTarget));
    const filled = Math.min(total, S.waveThrows);
    const r = Math.max(2.2, 3 * k);
    const gap = r * 2.9;
    const x0 = 14 * k + r;
    const y0 = view.h - 13 * k;
    g.save();
    for (let i = 0; i < total; i++) {
      g.beginPath();
      g.arc(x0 + i * gap, y0, r, 0, Math.PI * 2);
      if (i < filled) {
        g.fillStyle = i === filled - 1 ? 'rgba(255,213,138,0.95)' : 'rgba(255,213,138,0.62)';
        g.fill();
      } else {
        g.fillStyle = 'rgba(8,22,40,0.35)';
        g.fill();
        g.strokeStyle = 'rgba(255,236,200,0.55)';
        g.lineWidth = Math.max(0.8, 1.1 * k);
        g.stroke();
      }
    }
    g.restore();
  }

  function drawFreezeTint(g, time, reduce) {
    if (S.clock >= S.freezeUntil) return;
    const w = view.w, h = view.h, kk = k;
    const left = S.freezeUntil - S.clock;
    const a = Math.min(1, left / 0.6);
    g.save();
    g.globalAlpha = a;
    const frost = g.createLinearGradient(0, 0, 0, h * 0.3);
    frost.addColorStop(0, 'rgba(158,216,255,0.26)');
    frost.addColorStop(1, 'rgba(158,216,255,0)');
    g.fillStyle = frost;
    g.fillRect(0, 0, w, h * 0.3);
    const label = reduce ? 'ĐÓNG BĂNG' : `ĐÓNG BĂNG ${left.toFixed(1)}s`;
    const fs = Math.max(9, 10.5 * kk);
    g.font = `800 ${fs.toFixed(1)}px ${FONT_STACK}`;
    const tw = g.measureText(label).width + 18 * kk;
    const tx = 12 * k, ty = 11 * k;
    g.fillStyle = 'rgba(6,28,48,0.72)';
    roundRectPath(g, tx, ty, tw, fs + 9 * kk, (fs + 9 * kk) / 2);
    g.fill();
    g.strokeStyle = 'rgba(158,216,255,0.8)';
    g.lineWidth = Math.max(1, 1.2 * kk);
    g.stroke();
    g.fillStyle = '#d9f0ff';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText(label, tx + 9 * kk, ty + (fs + 9 * kk) / 2 + 0.5);
    g.restore();
  }

  function drawBanner(g, reduce) {
    if (S.phase === 'over') {
      if (root.dataset.banner) delete root.dataset.banner;
      return;
    }
    let text = '', sub = '', rgb = '255,213,138', alpha = 0, pop = 1;
    if (S.phase === 'perk') {
      text = `Hết đợt ${S.wave}!`;
      sub = 'Chọn 1 phép tuyết bên dưới ↓';
      alpha = 1;
    } else if (S.banner) {
      const b = S.banner;
      const t = clamp(b.t / b.dur, 0, 1);
      // Reduced motion keeps the banner static (no pop/in) and only fades it out at the very end.
      alpha = reduce ? clamp((1 - t) / 0.2, 0, 1) : clamp(Math.min(1, t / 0.12) * Math.min(1, (1 - t) / 0.22), 0, 1);
      pop = reduce ? 1 : 1 + 0.07 * Math.sin(Math.min(1, t / 0.3) * Math.PI);
      text = b.text; sub = b.sub; rgb = b.color || '255,213,138';
    }
    if (!text || alpha <= 0.01) {
      if (root.dataset.banner) delete root.dataset.banner;
      return;
    }
    if (root.dataset.banner !== '1') root.dataset.banner = '1';
    const w = view.w, kk = k;
    const fs = Math.max(14, 19 * kk);
    const ss = Math.max(9, 11 * kk);
    g.save();
    g.globalAlpha = alpha;
    g.translate(w * 0.5, view.h * 0.155);
    g.scale(pop, pop);
    g.font = `800 ${fs.toFixed(1)}px ${FONT_STACK}`;
    const tw = g.measureText(text).width;
    g.font = `600 ${ss.toFixed(1)}px ${FONT_STACK}`;
    const sw = sub ? g.measureText(sub).width : 0;
    const bw = Math.min(w - 18, Math.max(tw, sw) + 32 * kk);
    const bh = sub ? fs + ss + 15 * kk : fs + 12 * kk;
    g.fillStyle = 'rgba(4,16,26,0.76)';
    roundRectPath(g, -bw / 2, -bh / 2, bw, bh, Math.min(16, bh / 2));
    g.fill();
    g.strokeStyle = `rgba(${rgb},0.78)`;
    g.lineWidth = Math.max(1.2, 1.6 * kk);
    g.stroke();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `800 ${fs.toFixed(1)}px ${FONT_STACK}`;
    g.fillStyle = `rgb(${rgb})`;
    g.fillText(text, 0, sub ? -ss * 0.55 : 0, bw - 12);
    if (sub) {
      g.font = `600 ${ss.toFixed(1)}px ${FONT_STACK}`;
      g.fillStyle = '#e6f2fb';
      g.fillText(sub, 0, fs * 0.5, bw - 12);
    }
    g.restore();
  }

  function drawGameOver(g) {
    if (S.phase !== 'over') return;
    const w = view.w, h = view.h, kk = k;
    g.save();
    g.fillStyle = 'rgba(3,10,20,0.62)';
    g.fillRect(0, 0, w, h);
    const pw = Math.min(w - 24, 360 * kk + 60);
    const ph = Math.min(h - 20, 172 * kk + 18);
    const px = (w - pw) / 2, py = (h - ph) / 2;
    g.fillStyle = 'rgba(7,26,32,0.94)';
    roundRectPath(g, px, py, pw, ph, Math.min(20, 18 * kk));
    g.fill();
    g.strokeStyle = S.records ? 'rgba(255,213,138,0.9)' : 'rgba(158,216,255,0.5)';
    g.lineWidth = Math.max(1.4, 2 * kk);
    g.stroke();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const cx = w / 2;
    let y = py + ph * 0.19;
    g.fillStyle = S.records ? '#ffd58a' : '#ffe9c2';
    g.font = `800 ${Math.max(15, 21 * kk).toFixed(1)}px ${FONT_STACK}`;
    g.fillText(S.records ? 'Kỷ lục mới!' : 'Hết tim rồi!', cx, y, pw - 20);
    y += Math.max(19, 27 * kk);
    g.fillStyle = '#fff4dd';
    g.font = `700 ${Math.max(12, 16 * kk).toFixed(1)}px ${FONT_STACK}`;
    g.fillText(`${S.score} điểm · Đợt ${S.wave}`, cx, y, pw - 20);
    y += Math.max(16, 22 * kk);
    g.fillStyle = '#b7cdc6';
    g.font = `500 ${Math.max(10, 12 * kk).toFixed(1)}px ${FONT_STACK}`;
    g.fillText(`${S.hits} lần trúng · ${S.throws} lượt ném · Kỷ lục ${S.best} điểm`, cx, y, pw - 20);
    y += Math.max(18, 24 * kk);
    g.fillStyle = '#ffe4b0';
    g.font = `700 ${Math.max(10.5, 13 * kk).toFixed(1)}px ${FONT_STACK}`;
    g.fillText('Bấm "Chơi lại" để phá kỷ lục nhé!', cx, y, pw - 20);
    g.restore();
  }

  /* ----------------------------------------------------------- event visuals -- */
  function drawEventSky(g, time, reduce) {
    const ev = S.event;
    if (!ev) return;
    const w = view.w, h = view.h, kk = k;
    const tm = reduce ? 0 : time;
    g.save();
    if (ev.type === 'aurora') {
      g.save();
      g.globalCompositeOperation = 'lighter';
      drawAurora(g, w, h, 0.02 + Math.sin(tm * 0.22) * 0.03, '104,255,190', reduce ? 0.3 : 0.34);
      drawAurora(g, w, h, 0.16 + Math.sin(tm * 0.18 + 1.3) * 0.04, '176,126,255', reduce ? 0.27 : 0.3);
      drawAurora(g, w, h, 0.29 + Math.cos(tm * 0.2 + 0.6) * 0.03, '96,224,255', reduce ? 0.2 : 0.24);
      g.restore();
    } else if (ev.type === 'blizzard') {
      const tint = g.createLinearGradient(0, 0, 0, h);
      tint.addColorStop(0, 'rgba(150,208,255,0.2)');
      tint.addColorStop(0.6, 'rgba(158,216,255,0.11)');
      tint.addColorStop(1, 'rgba(200,230,255,0.06)');
      g.fillStyle = tint;
      g.fillRect(0, 0, w, h);
    } else if (ev.type === 'santa') {
      const glow = g.createRadialGradient(w * 0.5, 0, 0, w * 0.5, 0, w * 0.55);
      glow.addColorStop(0, 'rgba(255,170,140,0.22)');
      glow.addColorStop(1, 'rgba(255,170,140,0)');
      g.fillStyle = glow;
      g.fillRect(0, 0, w, h * 0.55);
    }
    g.restore();
  }

  function drawEventFx(g, time, reduce) {
    const ev = S.event;
    if (!ev) return;
    const w = view.w, h = view.h, kk = k;
    const tm = reduce ? 0 : time;
    g.save();
    if (ev.type === 'blizzard') {
      const rnd = mulberry32(0xb11a);
      g.lineCap = 'round';
      for (let i = 0; i < 16; i++) {
        const depth = 0.35 + rnd() * 0.65;
        const baseX = rnd(), baseY = 0.05 + rnd() * 0.72;
        const len = (16 + rnd() * 34) * kk * (0.5 + depth);
        const cyc = reduce ? (baseX + 0.2 + rnd() * 0.6) % 1 : ((tm * (0.4 + depth * 0.5) + rnd()) % 1);
        const x = (baseX + cyc * 1.25) * w - 0.15 * w;
        const y = baseY * h + Math.sin(cyc * 6.28 + i) * 4 * kk;
        const fade = reduce ? 0.5 : 0.4 + 0.6 * Math.sin(Math.PI * cyc);
        g.strokeStyle = `rgba(226,244,255,${(0.12 + depth * 0.3 * fade).toFixed(3)})`;
        g.lineWidth = Math.max(1, 1.6 * kk * depth);
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y + len * 0.22); g.stroke();
      }
      // Drifting snow sheet for the gust.
      const rnd2 = mulberry32(0x5eed);
      g.fillStyle = 'rgba(240,248,255,0.5)';
      for (let i = 0; i < 22; i++) {
        const bx = rnd2(), by = 0.05 + rnd2() * 0.8, sp = 0.25 + rnd2() * 0.3;
        const x = (((bx + (reduce ? 0.15 : tm * sp)) % 1) + 1) % 1;
        const y = (by + Math.sin(tm * 1.3 + i) * 0.012 + 1) % 1;
        g.beginPath(); g.arc(x * w, y * h, Math.max(0.8, (1 + rnd2() * 1.6) * kk), 0, Math.PI * 2); g.fill();
      }
    } else if (ev.type === 'meteor') {
      const count = reduce ? 1 : 4;
      for (let i = 0; i < count; i++) {
        const rnd = mulberry32((0x3a7 + i * 977) >>> 0);
        const rx = rnd(), ry = rnd(), sz = 0.6 + rnd() * 0.6;
        if (reduce) {
          g.strokeStyle = 'rgba(255,232,170,0.4)';
          g.lineWidth = Math.max(1.2, 1.8 * kk);
          g.beginPath(); g.moveTo(w * 0.18, h * 0.14); g.lineTo(w * 0.3, h * 0.22); g.stroke();
          g.fillStyle = 'rgba(255,244,206,0.6)';
          g.beginPath(); g.arc(w * 0.3, h * 0.22, Math.max(1.4, 2 * kk), 0, Math.PI * 2); g.fill();
          break;
        }
        const p = ((tm * 0.15 + i * 0.27) % 1);
        if (p > 0.3) continue;
        const q = p / 0.3;
        const sx = w * (0.08 + rx * 0.66) + q * w * 0.22;
        const sy = h * (0.05 + ry * 0.32) + q * h * 0.15;
        const tailX = sx - w * 0.1 * sz, tailY = sy - h * 0.075 * sz;
        const a = Math.sin(Math.PI * q) * 0.8;
        const grad = g.createLinearGradient(tailX, tailY, sx, sy);
        grad.addColorStop(0, 'rgba(255,224,150,0)');
        grad.addColorStop(1, `rgba(255,244,206,${a.toFixed(3)})`);
        g.strokeStyle = grad;
        g.lineWidth = Math.max(1.2, 2 * kk * sz);
        g.lineCap = 'round';
        g.beginPath(); g.moveTo(tailX, tailY); g.lineTo(sx, sy); g.stroke();
        g.fillStyle = `rgba(255,250,228,${a.toFixed(3)})`;
        g.beginPath(); g.arc(sx, sy, Math.max(1.4, 2.2 * kk * sz), 0, Math.PI * 2); g.fill();
      }
    } else if (ev.type === 'santa') {
      const rnd = mulberry32(0x5a17a);
      for (let i = 0; i < 10; i++) {
        const x = rnd() * w, y = rnd() * h * 0.4;
        const s = (1.6 + rnd() * 2) * kk;
        const tw = reduce ? 0.75 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(tm * 1.8 + i * 1.9));
        g.globalAlpha = tw;
        g.fillStyle = i % 2 ? '#ffe6b0' : '#ffb3bd';
        star4(g, x, y, s, s * 0.3);
      }
      g.globalAlpha = 1;
    }
    g.restore();
  }

  function drawBonusLabel(g, r, text, rgb, y) {
    const fs = Math.max(8.5, 9.6 * k);
    g.save();
    g.font = `800 ${fs.toFixed(1)}px ${FONT_STACK}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const tw = g.measureText(text).width + 10 * k;
    const th = fs + 6 * k;
    g.fillStyle = 'rgba(4,14,24,0.8)';
    roundRectPath(g, -tw / 2, y - th / 2, tw, th, th / 2);
    g.fill();
    g.strokeStyle = `rgba(${rgb},0.85)`;
    g.lineWidth = Math.max(1, 1.2 * k);
    g.stroke();
    g.fillStyle = `rgb(${rgb})`;
    g.fillText(text, 0, y + 0.5, tw - 4 * k);
    g.restore();
  }

  function drawBonusTargets(g, time, reduce) {
    if (!S.bonusTargets.length) return;
    const tm = reduce ? 0 : time;
    for (const b of S.bonusTargets) {
      const c = bonusCenter(b);
      const r = bonusRadius(b);
      const pulse = reduce ? 1 : 1 + 0.06 * Math.sin(tm * 4 + b.seed);
      g.save();
      g.translate(c.x, c.y);
      if (b.kind === 'meteor') {
        // Golden comet trail pointing behind the motion.
        const ang = reduce ? Math.PI * 0.88 : Math.atan2(b.vy * view.h, b.vx * view.w);
        g.save();
        g.rotate(ang + Math.PI);
        g.globalCompositeOperation = 'lighter';
        const tailLen = r * (reduce ? 2.3 : 3.4);
        const tg = g.createLinearGradient(0, 0, tailLen, 0);
        tg.addColorStop(0, 'rgba(255,226,140,0.85)');
        tg.addColorStop(0.45, 'rgba(255,170,80,0.42)');
        tg.addColorStop(1, 'rgba(255,150,60,0)');
        g.fillStyle = tg;
        g.beginPath();
        g.moveTo(0, -r * 0.48);
        g.quadraticCurveTo(tailLen * 0.55, -r * 0.26, tailLen, 0);
        g.quadraticCurveTo(tailLen * 0.55, r * 0.26, 0, r * 0.48);
        g.closePath();
        g.fill();
        g.restore();
        g.save();
        g.globalCompositeOperation = 'lighter';
        const halo = g.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 2.4 * pulse);
        halo.addColorStop(0, 'rgba(255,232,160,0.75)');
        halo.addColorStop(0.5, 'rgba(255,190,90,0.3)');
        halo.addColorStop(1, 'rgba(255,170,70,0)');
        g.fillStyle = halo;
        g.beginPath(); g.arc(0, 0, r * 2.4 * pulse, 0, Math.PI * 2); g.fill();
        g.restore();
        g.save();
        g.rotate(b.spin * 0.6);
        g.fillStyle = '#ffe9a8';
        star4(g, 0, 0, r * 0.86 * pulse, r * 0.34);
        g.fillStyle = '#ffd166';
        star4(g, 0, 0, r * 0.52 * pulse, r * 0.2);
        g.fillStyle = '#fffdf0';
        g.beginPath(); g.arc(-r * 0.08, -r * 0.1, r * 0.14, 0, Math.PI * 2); g.fill();
        g.restore();
        drawBonusLabel(g, r, '+SAO BĂNG', '255,213,138', r * 1.34);
      } else {
        const bob = reduce ? 0 : Math.sin(tm * 2.1 + b.seed) * r * 0.06;
        g.translate(0, bob);
        g.save();
        g.globalCompositeOperation = 'lighter';
        const halo = g.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 2.5);
        halo.addColorStop(0, 'rgba(255,170,160,0.6)');
        halo.addColorStop(0.55, 'rgba(255,120,130,0.22)');
        halo.addColorStop(1, 'rgba(255,110,120,0)');
        g.fillStyle = halo;
        g.beginPath(); g.arc(0, 0, r * 2.5, 0, Math.PI * 2); g.fill();
        g.restore();
        // Gift sack.
        const bag = g.createRadialGradient(-r * 0.3, -r * 0.1, r * 0.1, 0, r * 0.15, r * 1.05);
        bag.addColorStop(0, '#ff7f8c');
        bag.addColorStop(0.55, '#d7374e');
        bag.addColorStop(1, '#8f1730');
        g.fillStyle = bag;
        g.beginPath();
        g.moveTo(-r * 0.34, -r * 0.42);
        g.bezierCurveTo(-r * 1.05, -r * 0.2, -r * 1.02, r * 0.92, -r * 0.16, r * 0.96);
        g.quadraticCurveTo(0, r * 1.02, r * 0.16, r * 0.96);
        g.bezierCurveTo(r * 1.02, r * 0.92, r * 1.05, -r * 0.2, r * 0.34, -r * 0.42);
        g.closePath();
        g.fill();
        g.strokeStyle = 'rgba(50,10,20,0.45)';
        g.lineWidth = Math.max(1, r * 0.06);
        g.stroke();
        // Gold star emblem.
        g.fillStyle = '#ffd166';
        star4(g, 0, r * 0.24, r * 0.34, r * 0.14);
        g.fillStyle = '#fff3c9';
        star4(g, 0, r * 0.24, r * 0.16, r * 0.07);
        // Fur cuff + little Santa hat.
        g.fillStyle = '#fff8ea';
        roundRectPath(g, -r * 0.46, -r * 0.62, r * 0.92, r * 0.3, r * 0.15);
        g.fill();
        g.strokeStyle = 'rgba(120,80,60,0.3)';
        g.lineWidth = Math.max(0.8, r * 0.045);
        g.stroke();
        g.fillStyle = '#d7374e';
        g.beginPath();
        g.moveTo(-r * 0.44, -r * 0.62);
        g.quadraticCurveTo(-r * 0.22, -r * 1.24, r * 0.28, -r * 1.02);
        g.quadraticCurveTo(r * 0.5, -r * 0.92, r * 0.44, -r * 0.62);
        g.closePath();
        g.fill();
        g.strokeStyle = 'rgba(50,10,20,0.4)';
        g.lineWidth = Math.max(0.8, r * 0.05);
        g.stroke();
        g.fillStyle = '#fff8ea';
        roundRectPath(g, -r * 0.52, -r * 0.78, r * 1.04, r * 0.24, r * 0.12);
        g.fill();
        g.beginPath(); g.arc(r * 0.3, -r * 1.06, r * 0.16, 0, Math.PI * 2); g.fill();
        drawBonusLabel(g, r, '+QUÀ · ♥', '255,190,196', r * 1.36);
      }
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
    let sx = 0, sy = 0;
    if (!reduce && S.shake > 0) {
      const a = S.shake * 5 * k;
      sx = Math.sin(S.clock * 61) * a;
      sy = Math.cos(S.clock * 47) * a * 0.7;
    }
    g.setTransform(view.dpr, 0, 0, view.dpr, sx * view.dpr, sy * view.dpr);
    drawEventSky(g, time, reduce);
    drawTwinkles(g, time, reduce);
    drawBossAurora(g, time, reduce);
    drawRibbon(g, time, reduce);
    for (let i = 0; i < TARGET_COUNT; i++) drawLanternGlow(g, i, time, reduce);
    for (let i = 0; i < TARGET_COUNT; i++) drawLantern(g, i, time, reduce);
    for (let i = 0; i < TARGET_COUNT; i++) drawLanternRoleFx(g, i, time, reduce);
    drawSnowman(g, time, reduce);
    drawSnowfall(g, time, reduce);
    drawEventFx(g, time, reduce);
    drawBonusTargets(g, time, reduce);
    drawFlying(g, reduce);
    drawEffects(g, reduce);
    drawReticles(g, time, reduce);
    drawWavePips(g);
    drawFreezeTint(g, time, reduce);
    drawBanner(g, reduce);
    drawGameOver(g);
    if (!reduce && S.damageFlash > 0) {
      g.fillStyle = `rgba(255,70,96,${(S.damageFlash * 0.16).toFixed(3)})`;
      g.fillRect(0, 0, view.w, view.h);
    }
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
      for (const t of S.targets) if (t.spawn < 1 || t.flash > 0 || t.wobbleVel !== 0) return true;
      if (S.banner && S.banner.t < S.banner.dur) return true;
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
    updateEvent(dt);
    updateFlight(dt);
    updateEffects(dt);
    if (S.pendingRelightAt && S.clock >= S.pendingRelightAt) { relightNow(); kickQueue(); }
    settleIfDone('');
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
    if (!canThrow()) { clearPointer(); return; }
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
    if (S.phase === 'perk' && (key === '1' || key === '2' || key === '3')) {
      const id = S.offers[Number(key) - 1];
      if (id) { e.preventDefault(); selectPerk(id); }
      return;
    }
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
      if (S.phase === 'over') return; // keep the final score summary in the live region
      if (S.phase === 'perk') {
        const id = S.offers[0];
        if (id) selectPerk(id);
        return;
      }
      throwAtAim();
    }
  }

  function onThrowClick() { throwAtAim(); }
  function onResetClick() { resetRound(false); }
  function onTargetClick(e) {
    const btn = e.currentTarget;
    const idx = Number(btn && btn.dataset ? btn.dataset.target : NaN);
    if (Number.isInteger(idx)) setAim(idx);
  }
  function onPerkClick(e) {
    const btn = e.target && e.target.closest ? e.target.closest('.snowball-perk') : null;
    if (!btn || !perkListEl.contains(btn)) return;
    const id = btn.dataset.perk;
    if (id) selectPerk(id);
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
  if (expandBtn) expandBtn.addEventListener('click', onExpandClick);
  for (const el of targetEls) el.addEventListener('click', onTargetClick);
  perkListEl.addEventListener('click', onPerkClick);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerleave', onPointerLeave);
  canvas.addEventListener('pointercancel', onPointerLeave);
  root.addEventListener('keydown', onKeyDown);
  window.addEventListener('keydown', onWindowKeyDown);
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
  computeLayout();
  updateTargets(0);
  root.dataset.expanded = '0';
  syncExpandUI();
  syncEventUI();
  resetRound(true);
  resize();
  ensureLoop();

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (expandRaf) cancelAnimationFrame(expandRaf);
    expandRaf = 0;
    rafId = 0;
    closeTopLayer();
    removeDialogSemantics();
    unlockScroll();
    if (io) io.disconnect();
    if (ro) ro.disconnect();
    if (motionObserver) motionObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('resize', onWindowResize);
    window.removeEventListener('keydown', onWindowKeyDown);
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
    if (expandBtn) expandBtn.removeEventListener('click', onExpandClick);
    perkListEl.removeEventListener('click', onPerkClick);
    for (const el of targetEls) el.removeEventListener('click', onTargetClick);
    const entry = MOUNTED.get(root);
    if (entry && entry.destroy === destroy) MOUNTED.delete(root);
    try { root.classList.remove('is-expanded'); } catch { /* ignore */ }
    for (const attr of [
      'data-mounted', 'data-throws', 'data-hits', 'data-score', 'data-round-over', 'data-roundover',
      'data-targets', 'data-aim', 'data-best', 'data-combo', 'data-streak', 'data-multiplier',
      'data-wave', 'data-cycle', 'data-wave-throws', 'data-wave-target', 'data-lives', 'data-max-lives',
      'data-shield', 'data-misses', 'data-phase', 'data-roles', 'data-offers', 'data-perks', 'data-banner',
      'data-expanded', 'data-event', 'data-event-mult', 'data-bonus',
    ]) root.removeAttribute(attr);
    if (root.firstElementChild === shell) root.replaceChildren();
    try { if (root.__snowball === api) delete root.__snowball; } catch { /* ignore */ }
    bg = null;
  }

  const api = {
    root, throwAtAim, reset: () => resetRound(false), moveAim, setAim, pointerThrowAt, forceMiss, selectPerk, destroy,
    triggerEvent, clearEvent, setExpanded,
    snapshot: () => {
      const ev = S.event;
      return {
        throws: S.throws, hits: S.hits, misses: S.misses, score: S.score, streak: S.streak, best: S.best,
        combo: S.combo, mult: S.mult, roundOver: S.roundOver, phase: S.phase, aim: S.aim,
        wave: S.wave, cycle: S.cycle, waveThrows: S.waveThrows, waveTarget: S.waveTarget,
        lives: S.lives, maxLives: S.maxLives, shield: S.shield, offers: [...S.offers], perks: { ...S.perks },
        roles: S.targets.map(t => t.role), hp: S.targets.map(t => t.hp),
        hitsLit: S.targets.map(t => t.hit),
        pos: S.targets.map(t => ({ x: Number(t.cx.toFixed(1)), y: Number(t.cy.toFixed(1)) })),
        flying: S.flying.map(b => ({ auto: b.autoTarget, t: Number(b.t.toFixed(2)) })),
        queue: S.queue.map(o => o.target), pendingRelight: !!S.pendingRelightAt,
        event: ev ? { type: ev.type, name: ev.name, blurb: ev.blurb, wave: ev.wave } : null,
        eventType: ev ? ev.type : 'none',
        eventMult: eventScoreMult(),
        eventSway: eventSwayMult(),
        bonus: S.bonusTargets.map(b => ({ kind: b.kind, x: Number(b.nx.toFixed(2)), y: Number(b.ny.toFixed(2)) })),
        bonusCount: S.bonusTargets.length,
        expanded: !!S.expanded,
      };
    },
  };
  // Optional handle for integration tests / manual debugging (not required by the UI).
  try { root.__snowball = api; } catch { /* ignore */ }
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

if (typeof document !== 'undefined') {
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
}

export { mountSnowball };
export default mountSnowball;
