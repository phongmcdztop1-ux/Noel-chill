# Noël winter expansion — integration contracts

These contracts keep parallel work independent. All modules are vanilla ES modules, offline-first, no npm dependencies, no network at runtime. All user-facing copy is Vietnamese.

## Room model catalog

Each `assets/models-<group>.js` exports a default array of 44 plain objects:

```js
{
  id: 'furniture-armchair-velvet', // lowercase kebab-case, globally unique
  name: 'Ghế bành nhung đỏ',       // short Vietnamese display name, <= 32 chars
  category: 'furniture',           // matches the file group
  tags: ['ghe', 'banh', 'nhung', 'do'], // unaccented lowercase search tags
  layer: 'back',                   // 'back' | 'front'
  anchor: 'floor',                 // 'floor' | 'wall' | 'free'
  svg: '<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" ...>...</svg>'
}
```

- SVG is inline, self-contained, no `<script>`, no external URLs, no event attributes. Avoid `<defs>` ids (or prefix every id with the model id) because many models share a document.
- Use rich detail: 4+ shapes for most items, warm cozy palette, dark outlines or soft shadows where appropriate.
- `viewBox="0 0 160 160"` is preferred. Center/foot the art intentionally inside the box.
- Do not edit `assets/room-models.js`; the lead owns the aggregator.

Groups and category ids:
- `models-furniture.js` → `furniture`
- `models-lighting.js` → `lighting`
- `models-textiles.js` → `textiles`
- `models-decor.js` → `decor`
- `models-festive.js` → `festive`

## Snowman engine (`assets/snowman-engine.js`)

Preferred export:

```js
export const DEFAULT_SNOWMAN = {
  body: 'classic',   // 8 dáng: 'plump' | 'tall' | 'petite' | 'pear' | 'slim' | 'chubby' | 'giant'
  hat: 'top',        // 10 mũ: 'beanie' | 'bucket' | 'crown' | 'earmuffs' | 'reindeer' | 'nightcap' | 'halo' | 'trapper' | 'santa'
  scarf: 'crimson',  // 10 khăn: 'emerald' | 'gold' | 'violet' | 'ice' | 'plaid' | 'snow-dots' | 'candy-stripe' | 'aurora' | 'rainbow'
  arms: 'twig',      // 3 kiểu tay: 'curved' | 'mittens'
  extras: ['holly'], // 40 phụ kiện: 24 món đầu (bird, lantern, broom, cocoa, holly, camera, book, mistletoe, snow-globe, gift-sack, candy-cane, star-friend, wings, penguin, sled, crystal, ribbon, candle, bell, umbrella, skates, aurora-fox, letter, gift-tower)
                     // + 16 món đồ chơi/chibi: gingerbread, mini-deer, snow-buddy, music-box, paper-lantern, owl, shooting-star, mittens, stocking, cupcake, toy-drum, nutcracker, ginger-house, peppermint, tiny-train, star-wand
};
// Không có khoá: cả 8 dáng · 10 mũ · 10 khăn · 3 tay · 40 phụ kiện đều chọn được ngay từ lần đầu.
export function createSnowmanEngine(canvas, { onFrame } = {}) {
  // returns { backend: 'webgl'|'canvas2d', setConfig(config), setConfig(config, {rebuild:true}),
  //   start(), stop(), resize(), setView(yaw,pitch), getView(), snapshot(), dispose() }
}
export function normalizeSnowmanConfig(input) { ... } // tolerant of bad/missing data
```

- The engine owns the canvas pixels. It must use WebGL when available and fall back to `createSnowmanFallback` from `./snowman-fallback.js`.
- `canvas.dataset.backend` is set to `webgl` or `canvas2d`; `canvas.dataset.parts` is a positive number of separately built detail parts; `canvas.dataset.frames` increments per rendered frame; `canvas.dataset.rebuilding` is `1` during the assembly animation, else `0`.
- Reduced motion (`document.documentElement.dataset.motion === 'reduce'`) renders a still frame and no continuous loop.
- `snapshot()` returns a PNG data URL (drawing the current frame first if needed).
- Preview size is responsive; resize through ResizeObserver in the controller or the engine.

## Snowman fallback (`assets/snowman-fallback.js`)

```js
export function createSnowmanFallback(canvas, options = {}) { /* same return surface as engine */ }
```

- Pure Canvas2D rich illustrated snowman with shading, textured snow, twig branches, scarf, hats, extras and a shimmering snow backdrop. Must accept the same config values and render every option. Backend `'canvas2d'`.

## Snowman controller (`assets/snowman.js`)

- Defines custom element `<snowman-studio>` (already defined guard) and mounts on `connectedCallback`.
- Renders inside itself: heading/copy, canvas (`.snowman-canvas`, id `snowman-canvas`), build progress (`#snowman-progress`), catalog panel (`#snowman-collection` with the static line `#snowman-catalog-summary`: “Bộ sưu tập: 8 dáng · 10 mũ · 10 khăn · 3 tay · 40 phụ kiện — chọn thoải mái, không cần mở khoá.”), option rails (`.snowman-rail-wrap` with 44×44 `‹`/`›` arrows `.snowman-rail-arrow--prev/--next` and `.snowman-rail` `#snowman-rail-<key>`, `role="group"`), option buttons with `data-option` and `data-value` (body/hat/scarf/arms; extras also `.snowman-extra` and `data-extra`; no `data-unlock`/`data-locked`/`aria-disabled`/lock badge/`#snowman-unlock-*`), action buttons `#snowman-rewrap` (Xây lại từng nét), `#snowman-random`, `#snowman-reset`, `#snowman-save`, `#snowman-card` (opens the souvenir-card dialog), and `#snowman-status` live region.
- Persists config in `localStorage['noel-snowman-v1']`; handles blocked/corrupt storage gracefully.
- Canvas has `tabindex="0"`, `role="img"` and an aria-label describing the snowman. Arrow keys rotate the view.
- Pointer drag orbits the view. Motion respects `[data-motion="reduce"]`.
- `snowman-save` downloads `nguoi-tuyet-noel.png` from the engine snapshot and reports status. If download fails, report honestly.
- Uses `createSnowmanEngine` (import from `./snowman-engine.js`) and `DEFAULT_SNOWMAN`/`normalizeSnowmanConfig`.
- The studio offers **8 body shapes, 10 hats, 10 scarves, 3 arm styles and 40 extras** (24 món đầu + 16 món đồ chơi/chibi). **All 71 options are selectable from a fresh visit; there are no locks.**
- Rails are horizontal single-line scrollers (`overflow-x: auto; scroll-snap-type: x proximity`) with 44 px arrows scrolling ~70% of the visible width, pointer drag (6 px threshold, click suppressed while dragging), vertical wheel scrolling horizontally while the rail can still move, `ArrowLeft`/`ArrowRight` moving focus between options, and selected options centered in view. No unlock glyphs, labels or gating.
- `assets/snowman-unlocks.js` stays as a lock-free compatibility layer (see `docs/SNOWMAN-ENGINE-CONTRACT.md`): `ALL_UNLOCKED`, `unlockedSet()` returns all 17 milestone ids, `unlockStates()` reports every milestone unlocked (`shortText: 'Chọn tự do'`) while still mirroring stored progress for card scoring. `randomize` draws from the full pools (2–4 distinct extras from all 40).
- Progress events: `window` `CustomEvent('noel:progress', { detail })` from `outdoor.js` (`{ stars }`, `{ wishes }`), `snowball.js` (`{ snowball }`) and the card save (`{ cards }`). The studio listens for them to refresh the card score/collection points (not access control), plus `storage`, `focus` and `visibilitychange`.

## Souvenir card dialog (`#snowman-card-dialog`)

- Native `<dialog>` inside `<snowman-studio>` with a non-modal fallback (`open` attribute + `.snowman-card-dialog--fallback`) when `showModal` is unavailable. Opens from `#snowman-card`, closes from `#snowman-card-close`, backdrop click, `Escape` (`cancel` prevented and handled) and restores focus to `#snowman-card`.
- Preview canvas `#snowman-card-canvas` (1080×1350 internal pixels, displayed 4:5 responsive) rendered by `./snowman-card.js` `renderSnowmanCard` from the current engine snapshot, or an inline vector portrait of `this.config` (including all 8 bodies, 10 hats, 10 scarves, 3 arms and 40 extras) before the snapshot arrives / when the engine is unavailable. It receives `config`, `progress`, `unlockedCount` and `unlockedTotal` (derived from the 17 progress thresholds, used only for the “Bộ sưu tập” score and collection chip), so the polaroid scene, collection chip and score reflect live state. Inputs `#snowman-card-title-input` (maxlength 40), `#snowman-card-note-input` (maxlength 90), theme radios `input[name="snowman-card-theme"]` from `CARD_THEMES`; prefs persist in `localStorage['noel-snowman-card-v1']`.
- Live score HUD inside the dialog: `#snowman-card-score-total` (0–100), `#snowman-card-score-rank` ("Hạng S/A/B/C/D"), `#snowman-card-score-caption` (stars, rank label, serial), `#snowman-card-score-breakdown` (4 `<li>` rows: Phối đồ / Bộ sưu tập / Kỉ niệm / Phong cách); canvas datasets `score`, `rank`, `serial`. Score comes from `scoreSnowmanCard(input)`.
- On every open the dialog gets `.is-revealing` (flip + sheen + 18 sparkles, ~900 ms–1.6 s; disabled under reduced motion or `data-motion="reduce"`) and the title shimmer plays; the card is usable immediately.
- `#snowman-card-download` saves `card-nguoi-tuyet-noel.png` (PNG blob, data-URL fallback), disables while saving, increments `{ cards }` in `localStorage['noel-snowman-stats-v1']` exactly once per save (in-memory fallback if storage blocked), emits `noel:progress` `{ cards }`, refreshes the collection score and writes status to `#snowman-card-status` and `#snowman-status`.
- `#snowman-card-copy` (“Sao chép ảnh”, ≥ 44 px, same `.snowman-card-actions` row) writes `new ClipboardItem({ 'image/png': blob })` via `navigator.clipboard.write`; on rejection/unavailable API it falls back to downloading the PNG with an honest status, never throws, never increments `{ cards }`.

## Aurora (`assets/aurora.js`)

```js
export function mountAurora(canvas) { /* returns { start, stop, resize, dispose } */ }
```

- Canvas2D animated northern lights with emerald/teal/violet/rose curtains, twinkling stars, occasional shooting star and a faint reflection band.
- `canvas.dataset.frames` increments; `canvas.dataset.backend = 'canvas2d'`; `canvas.dataset.motion = 'full'|'reduce'`.
- Static tasteful frame under reduced motion; pauses when document hidden; handles resize and DPR cap (<= 1.5, area cap).

## Outdoor FX (`assets/outdoor-fx.js`)

```js
export function mountOutdoorFx(canvas, root) { /* returns { start, stop, resize, burst(x,y,count), dispose } */ }
```

- Canvas2D over the landscape: drifting snow with depth, twinkling glints on snowdrifts/pines/lake, optional pointer sparkle trail. Additive `lighter` compositing, DPR cap, reduced-motion still/limited, hidden-document pause.
- `canvas.dataset.frames`, `canvas.dataset.backend='canvas2d'`.
- `root` is `#outdoor`; read `[data-sparkle-anchor]` elements for highlight positions when present.

## Snowball mini-game (`assets/snowball.js`) — endless mode, sự kiện & phóng to

- Self-mounts on `#snowball-game` when present in DOM (MutationObserver + initial call). Renders inside: canvas `#snowball-canvas` (role=application tabindex=0), score `#snowball-score`, throws `#snowball-throws`, wave `#snowball-wave`, lives `#snowball-lives` (`#snowball-lives-stat`), combo/multiplier `#snowball-combo`, best `#snowball-best`, wave modifier `#snowball-wave-mod`, chip sự kiện `#snowball-event` (role=status, aria-live=polite), active perks `#snowball-perks-active`, targets board, buttons `#snowball-throw` (44px, "Ném tuyết!"), `#snowball-reset` ("Chơi lại") và `#snowball-expand` ("⛶ Phóng to" / "Thu nhỏ", `aria-pressed`, `aria-label` đổi giữa "Phóng to trò chơi ném tuyết" và "Thu nhỏ trò chơi ném tuyết", ≥ 44×44), status `#snowball-status`. Các khối HUD (modstrip, perks, targets, controls, status) nằm trong `.snowball-hud`.
- **Endless run:** 3 hearts, 6 throws per wave, unlimited waves. Aim at 3 hanging lanterns with arrows/target chips; Space/Enter or `#snowball-throw` hits the highlighted safe lantern; clicking/tapping the canvas throws to that point and can hit anything or miss. A miss or **Pháo tuyết** bomb costs a heart (0.75s grace window; Khiên băng shields absorb a hit) and resets the streak. Run ends only when hearts reach 0 (`phase='over'`, `roundOver='1'`).
- **Variety:** each wave re-rolls lantern roles — `normal`, `gold` (×2 points), `ice` (heart/freeze), `snow` (+1 throw), `bomb` (avoid; never auto-aimed) and a **Tuyết tinh** boss every 4th wave with HP. Swing speed/special chance ramp gently and cap. After each wave a perfect-wave bonus is awarded and the player picks one of three **Phép tuyết** cards (`button.snowball-perk[data-perk="shield|heart|score|ice|combo|gold"]`, panel `#snowball-perks` / `#snowball-perk-list`; number keys 1/2/3 or click). Perks stack and auto-skip once maxed.
- **Sự kiện đặc biệt (báo trước, công bằng, xoay vòng cố định theo đợt):** đợt 1 không có sự kiện (`data-event="none"`). Từ đợt 2, mỗi đợt mới (khi bắt đầu đợt hoặc sau khi chọn phép) tung đúng một sự kiện theo chu kỳ `meteor → blizzard → aurora → santa` (đợt 2 Mưa sao băng, đợt 3 Bão tuyết, đợt 4 Đêm cực quang, đợt 5 Ông già Noel ghé thăm, đợt 6 Mưa sao băng…). Sự kiện tồn tại trọn đợt và bị xoá khi hết đợt (vào pha chọn phép), khi bắt đầu đợt mới, khi `reset`, khi game over; boss (mỗi đợt chia hết cho 4) vẫn chạy song song (ví dụ đợt 4 = Tuyết tinh + cực quang ×2).
  - `meteor` — **Mưa sao băng**: sao băng vàng bay ngang trời (tối đa 4 cùng lúc, làm mới ~1 giây/lần); bắn trúng bằng cú chạm/chuột (free throw) được `25 + min(15, 2×đợt)` điểm × hệ số chuỗi × phép điểm (khoảng 29–40 điểm gốc); trúng sao băng **không mất tim** dù không trúng đèn (cú ném vẫn tính 1 lượt), trượt sao băng không bị phạt. Nền trời có vệt sao băng trang trí.
  - `blizzard` — **Bão tuyết**: đèn đung đưa rộng hơn (biên độ ×1.85, nhịp ×1.16), mọi điểm trúng đèn trong đợt (kể cả thưởng vàng/băng/boss/thắng đợt/set bonus) được nhân ×1.25; nền tint xanh lạnh + gió tuyết + hạt bay.
  - `aurora` — **Đêm cực quang**: 3 dải cực quang xanh/tím phủ nền, mọi điểm trong đợt nhân ×2 (cộng dồn với hệ số chuỗi và phép điểm); HUD ghi rõ "×2".
  - `santa` — **Ông già Noel ghé thăm**: tối đa 2 túi quà (mỗi lần 1 túi, túi sau cách ~2.4s nếu đợt còn lượt); bắn trúng được +80 điểm × hệ số (cộng dồn như trên) và **hồi +1 tim nếu còn thiếu tim** (đầy tim thì thưởng thêm +40 điểm × hệ số); trượt túi quà không bị phạt.
  - Mục tiêu thưởng nằm riêng trong `S.bonusTargets` (không đụng 3 đèn chuẩn, `rollCycle`, boss, `waveTarget`, `cycleCleared`, `forceMiss`). Chỉ free throw mới bắn trúng mục tiêu thưởng. Sự kiện được thông báo bằng banner canvas (`S.banner`: "Đợt N · <tên sự kiện>"), chip `#snowball-event` ("☄ Mưa sao băng · …", "Không có sự kiện" khi không có) và `#snowball-status` (role=status, chỉ cập nhật khi có sự kiện/trúng, không spam mỗi khung hình).
- **Scoring:** streak multiplier `×1…×6` (`min(6, 1 + 0.25·floor(streak/2) + 0.5·comboStacks)`), base points grow gently per wave; nhân thêm `eventScoreMult` (×1.25 bão tuyết, ×2 cực quang, còn lại ×1). Best score persisted in `localStorage['noel-snowball-best-v1']` (clamped 1..999999) with blocked-storage session fallback. A new best at run end dispatches `window` `CustomEvent('noel:progress', { detail: { snowball: best } })`.
- **Phóng to / thu nhỏ (`#snowball-expand`):** bấm nút (hoặc `setExpanded(true)`) thêm class `is-expanded` lên `#snowball-game`, đặt `data-expanded="1"`, mở game thành top-layer popover (`popover="manual"` + `showPopover()`, tự động thoát khỏi `overflow:hidden`/`backdrop-filter` của thẻ cha) phủ `position:fixed; inset:0; width:100vw; height:100dvh; z-index:var(--ds-z-dialog, 50)`; khi phóng to, `#snowball-game` nhận `role="dialog"`, `aria-modal="true"`, `aria-labelledby="snowball-dialog-title"` (kèm `aria-label` dự phòng), các sibling ngoài game bị đặt `inert` + `aria-hidden` (khôi phục đúng trạng thái cũ khi đóng), Tab/Shift+Tab bị bẫy trong overlay, padding cộng `--ds-safe-*`/`env(safe-area-inset-*)`; canvas giãn theo grid (`.snowball-shell` flex/grid: head · stage · hud) và tự `resize()` lại backing store đúng `clientWidth/Height × DPR` (map toạ độ chuột/chạm vẫn qua `getBoundingClientRect` + `view.w/h`). Khoá cuộn trang bằng class `snowball-expanded-lock` trên `<html>` (overflow hidden, giữ chiều cao thẻ bằng biến `--snowball-hold-h` để không nhảy vị trí cuộn; khôi phục vị trí cuộn khi đóng). Bố cục: màn hình dọc xếp head gọn (ẩn eyebrow/instruction) → stage lớn → HUD; màn hình ngang thấp (≤640px cao) đặt stage bên trái và HUD bên phải (nút ném vẫn trong viewport, canvas ≥ 240px ở 844×390); panel phép tuyết khi mở là lớp nổi giữa màn hình, cuộn được. Bấm lại nút, `setExpanded(false)` hoặc phím `Escape` (chỉ khi đang phóng to) sẽ thu nhỏ, gỡ popover/lock, trả canvas về kích thước cũ và giữ focus trên `#snowball-expand`. Toggle không đổi `S.wave`/`S.expanded` khi `reset`.
- **Datasets on `#snowball-game`:** `throws`, `hits`, `score`, `roundOver`/`roundover`, `targets`, `aim`, `best`, `combo`, `streak`, `multiplier`, `wave`, `cycle`, `waveThrows`, `waveTarget`, `lives`, `maxLives`, `shield`, `misses`, `phase` (`aim|perk|over`), `roles`, `offers`, `perks`, `event` (`none|meteor|blizzard|aurora|santa`), `eventMult` (`1|1.25|2`), `bonus` (số mục tiêu thưởng đang có), `expanded` (`0|1`). Target chips carry `data-role`, `data-hp`, `data-max-hp`; `#snowball-event` mang `data-event`.
- **Test/debug API:** `#snowball-game.__snowball` exposes `throwAtAim`, `reset`, `moveAim`, `setAim`, `pointerThrowAt`, `forceMiss`, `selectPerk`, `triggerEvent(type)` (`meteor|blizzard|aurora|santa|none`, chỉ áp dụng khi pha `aim`; idempotent nếu gọi lại cùng loại; `false` với loại lạ), `clearEvent()`, `setExpanded(bool)`, `snapshot()` (thêm `event`, `eventType`, `eventMult`, `eventSway`, `bonus`, `bonusCount`, `expanded`), `destroy` (gỡ popover, mở khoá cuộn, xoá datasets `data-event*`/`data-bonus`/`data-expanded`, gỡ listener; removed on unmount).
- Canvas2D only, DPR-aware, pauses when hidden/off-screen, reduced-motion friendly: theo `prefersReduced()` (`data-motion="reduce"`, hoặc OS `prefers-reduced-motion` khi `data-motion` không phải `"full"`; `"full"` thắng OS), không rung/lắc, không hạt bay liên tục; hiệu ứng sự kiện là tint/giải tĩnh + chữ rõ ràng; sao băng xuất hiện 2 mục tiêu tĩnh ở hai bên (bắn trúng vẫn thưởng), bão tuyết chỉ còn tint + vệt gió tĩnh, chuỗi đèn không đung đưa; banner hiện tĩnh và tự mờ dần.
- **Kiểm thử:** phần snowball trong `tests/outdoor.mjs` kiểm tra: mount (3 đèn, đợt 1, `data-event="none"`, `data-expanded="0"`, chip + nút phóng to 44px), phóng to (fixed phủ viewport, canvas to lên + backing store đổi, khoá cuộn, focus giữ trên nút, `snapshot().expanded`), ném trúng khi đang phóng to, `Escape` thu nhỏ khôi phục kích thước canvas + focus, `setExpanded(true)` rồi bấm nút thu nhỏ; sóng 1 không sự kiện, chọn phép → sóng 2 tự động `meteor` + mục tiêu thưởng; `triggerEvent` cho `aurora` (×2), `blizzard` (×1.25 + sway), `santa` (túi quà), `meteor` (idempotent), `none`/`clearEvent`/loại lạ; 3 lần `forceMiss` kết thúc ván khi đang có sự kiện → game over xoá sự kiện + lưu kỷ lục; `reset` về sóng 1 không sự kiện, vẫn thu gọn.

## Room decorator (`assets/room-decor.js`)

- Imports `{ ROOM_MODELS, ROOM_CATEGORIES }` from `./room-models.js`.
- Defines custom element `<room-decorator>` and renders a native `<dialog id="room-decor-dialog">` inside itself. Native dialog is closed by default. Also binds the existing `#decor-room-open` header button to open it.
- All controls are real 44px buttons/inputs. Persists saved layout under `localStorage['noel-room-decor-v1']`; draft is edited in dialog and saved with `#room-decor-save`; closing/Esc discards unsaved edits.
- Applies saved props live to `#room-decor-live` inside `#room` as absolutely positioned, non-interactive, `aria-hidden="true"` `.room-decor-live-item` elements.
- Catalog: search `#room-decor-search`, category chips `.room-decor-cat[data-category]` plus "Tất cả", count `#room-decor-model-count` (`"220 mẫu"` etc.), grid `#room-decor-catalog-grid` of `.room-decor-model[data-model-id]` buttons with inline SVG and name. All catalog items can be rendered; 220 buttons is acceptable.
- Stage: `.room-decor-canvas` (16:10, background painted in CSS), items `.room-decor-placed-item[data-item-id]` positioned via percentages, selected item has `is-selected`, drag with pointer, arrow keys nudge when stage focused, Delete removes selected. Tools: `#room-decor-scale-down`, `#room-decor-scale-up`, `#room-decor-rotate-left`, `#room-decor-rotate-right`, `#room-decor-flip`, `#room-decor-layer`, `#room-decor-duplicate`, `#room-decor-delete`, `#room-decor-clear`, presets `[data-preset="cozy"]`, `[data-preset="festive"]`, `[data-preset="minimal"]`.
- Header/footer: `#room-decor-close`, `#room-decor-save`, `#room-decor-placed` (count), `#room-decor-selected-name`, `#room-decor-status` live region, `#room-decor-storage-note`.
- Exposes datasets for checks: dialog `data-ready="1"`, `data-items` count; `#room-decor-live` `data-count`.
- Limits: 60 placed items, scale 0.35–2.4, rotation normalized, coordinates 0–100. Invalid stored data is discarded safely. Blocked storage still applies for current visit with honest status.
- Must be responsive and usable at 320×568, 390×844, 768×1024, 1440×900, 844×390; dialog scrolls internally; never overflows viewport width.

## Các bề mặt mới (đợt 25/12/2026) — tài liệu chi tiết

- **Hệ thống thiết kế Aurora & Clay:** `design-system.css` (nạp trước `styles.css`), `docs/DESIGN-SYSTEM.md`, `docs/GUI-AUDIT.md`, `tools/ds-audit.mjs`.
- **Phim mở đầu “Khế ước”:** `assets/khe-uoc.js` + `khe-uoc-data.js` + `khe-uoc-track.js` (cổng cắm bản thu hợp pháp, mặc định tắt), `khe-uoc.css`, `src/intro.rs`; chi tiết ở `docs/KHE-UOC.md`.
- **Cây thông — kho 200 mẫu, cực quang, tàu, quà 3D:** `src/tree_scene.js` (`TREE_ORNAMENTS`, `TREE_ORNAMENT_PACKS`, `window.__treeCatalog`), `tree-fx.css`, `src/tree/gifts.rs`; chi tiết ở `docs/TREE-FX.md`.
- **Card cây thông 1080×1350:** `assets/tree-card.js`, `tree-card.css`, `#decor-card-open` trong `src/decor/footer.rs`; chi tiết ở `docs/TREE-CARD.md`.
- **Lời nhạc kinetic, font OFL & Silent Night:** `src/player/track.rs`, `src/model/music.rs` (`BUNDLED_TRACKS`), `assets/fonts/*`, `assets/audio/silent-night.*`; chi tiết ở `docs/LYRICS-KINETIC.md` và `assets/audio/ATTRIBUTION.md`.

## Rust/HTML ids owned by the lead

- `#outdoor` section; `#aurora-canvas`; `#outdoor-fx`; `#outdoor-back`; `#snowman-studio` (`<snowman-studio>`); `#snowball-game`; `#outdoor-star-game`.
- `#open-outdoor` door button in room; `#decor-room-open` header button; `#room-decor-live` layer; `<room-decorator>`.
- Scripts: `assets/outdoor.js` (entry imported from index.html) imports aurora, fx, snowman, snowball, and mounts star game; `assets/room-decor.js` is imported directly from index.html.
- JS/Rust bridge: `assets/rust-bridge.js` is a module loaded from `index.html` before the app. It sets `globalThis.__noelBridge` to `{ downloadText, copyLink, exportCards }` (from `assets/export-bridge.js`, the former inline Rust JS) and `{ createTreeScene, updateTreeScene, installBotanical, viewTreeScene, destroyTreeScene, saveTreeScene }` (from `assets/tree-bridge.js`, which re-exports `../src/tree_scene.js`). `index.html` copies `src/tree_scene.js` with `data-target-path="src"` so the relative import resolves in `dist/src/tree_scene.js`; `sw.js` precaches the bridge files and `./src/tree_scene.js`. Rust calls the bridge through `js_sys::Reflect`/`Function`/`Promise` with no inline JS or wasm-bindgen externs.
