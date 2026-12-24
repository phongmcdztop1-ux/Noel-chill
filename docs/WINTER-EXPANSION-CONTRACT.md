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
  body: 'classic',   // also 'plump' | 'tall' | 'petite' | 'pear' | 'slim' | 'chubby' | 'giant'
  hat: 'top',        // also 'beanie' | 'bucket' | 'crown' | 'earmuffs' (free), 'reindeer' | 'nightcap' | 'halo' | 'trapper' (free), 'santa' (earned)
  scarf: 'crimson',  // also 'emerald' | 'gold' | 'violet' | 'ice' | 'plaid' | 'snow-dots' | 'candy-stripe' | 'aurora' (free), 'rainbow' (earned)
  arms: 'twig',      // 'twig' | 'curved' | 'mittens'
  extras: ['holly'], // free: 'bird' | 'lantern' | 'broom' | 'cocoa' | 'holly' | 'camera' | 'book' | 'mistletoe' | 'snow-globe';
                     // earned: 'gift-sack' | 'candy-cane' | 'star-friend' | 'wings' | 'penguin' | 'sled' | 'crystal'
                     //         | 'ribbon' | 'candle' | 'bell' | 'umbrella' | 'skates' | 'aurora-fox' | 'letter' | 'gift-tower'
};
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
- Renders inside itself: heading/copy, canvas (`.snowman-canvas`, id `snowman-canvas`), build progress (`#snowman-progress`), collection panel (`#snowman-unlock-summary`, `#snowman-unlock-bar`, `#snowman-unlock-fill`, `#snowman-unlock-hint`), option buttons with `data-option` and `data-value` (body/hat/scarf/arms, extras with `data-extra`; earned items also carry `data-unlock`), action buttons `#snowman-rewrap` (Xây lại), `#snowman-random`, `#snowman-reset`, `#snowman-save`, `#snowman-card` (opens the souvenir-card dialog), and `#snowman-status` live region.
- Persists config in `localStorage['noel-snowman-v1']`; handles blocked/corrupt storage gracefully.
- Canvas has `tabindex="0"`, `role="img"` and an aria-label describing the snowman. Arrow keys rotate the view.
- Pointer drag orbits the view. Motion respects `[data-motion="reduce"]`.
- `snowman-save` downloads `nguoi-tuyet-noel.png` from the engine snapshot and reports status. If download fails, report honestly.
- Uses `createSnowmanEngine` (import from `./snowman-engine.js`) and `DEFAULT_SNOWMAN`/`normalizeSnowmanConfig`.
- The studio offers **8 body shapes, 10 hats, 10 scarves, 3 arm styles and 24 extras** (12 free + 12 earned/new; 17 total unlockables).
- Earned decorations come from `./snowman-unlocks.js` (see `docs/SNOWMAN-ENGINE-CONTRACT.md`): locked controls use `aria-disabled="true"` with `data-locked="true"`, a lock badge showing `current/target`, and `title`/`aria-label` with the unlock condition. Clicking one leaves the config unchanged and explains why in `#snowman-status`. A stored config containing a locked item is sanitized. `randomize` only draws from unlocked options (2–4 extras from the unlocked pool).
- Progress events: `window` `CustomEvent('noel:progress', { detail })` from `outdoor.js` (`{ stars }`, `{ wishes }`), `snowball.js` (`{ snowball }`) and the card save (`{ cards }`). The studio also refreshes on `storage`, `focus` and `visibilitychange`.

## Souvenir card dialog (`#snowman-card-dialog`)

- Native `<dialog>` inside `<snowman-studio>` with a non-modal fallback (`open` attribute + `.snowman-card-dialog--fallback`) when `showModal` is unavailable. Opens from `#snowman-card`, closes from `#snowman-card-close`, backdrop click, `Escape` (`cancel` prevented and handled) and restores focus to `#snowman-card`.
- Preview canvas `#snowman-card-canvas` (1080×1350 internal pixels, displayed 4:5 responsive) rendered by `./snowman-card.js` `renderSnowmanCard` from the current engine snapshot, or an inline vector portrait of `this.config` (including new hats/scarves/extras) before the snapshot arrives / when the engine is unavailable. It receives `config`, `progress`, `unlockedCount` and `unlockedTotal`, so the polaroid scene, collection chip and score reflect live state. Inputs `#snowman-card-title-input` (maxlength 40), `#snowman-card-note-input` (maxlength 90), theme radios `input[name="snowman-card-theme"]` from `CARD_THEMES`; prefs persist in `localStorage['noel-snowman-card-v1']`.
- Live score HUD inside the dialog: `#snowman-card-score-total` (0–100), `#snowman-card-score-rank` ("Hạng S/A/B/C/D"), `#snowman-card-score-caption` (stars, rank label, serial), `#snowman-card-score-breakdown` (4 `<li>` rows: Phối đồ / Bộ sưu tập / Kỉ niệm / Phong cách); canvas datasets `score`, `rank`, `serial`. Score comes from `scoreSnowmanCard(input)`.
- `#snowman-card-download` saves `card-nguoi-tuyet-noel.png` (PNG blob, data-URL fallback), disables while saving, increments `{ cards }` in `localStorage['noel-snowman-stats-v1']` exactly once per save (in-memory fallback if storage blocked), emits `noel:progress` `{ cards }`, refreshes unlock badges (card 1 unlocks `crystal`, card 2 unlocks `letter`, card 3 unlocks `gift-tower`) and writes status to `#snowman-card-status` and `#snowman-status`.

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

## Snowball mini-game (`assets/snowball.js`) — endless mode

- Self-mounts on `#snowball-game` when present in DOM (MutationObserver + initial call). Renders inside: canvas `#snowball-canvas` (role=application tabindex=0), score `#snowball-score`, throws `#snowball-throws`, wave `#snowball-wave`, lives `#snowball-lives` (`#snowball-lives-stat`), combo/multiplier `#snowball-combo`, best `#snowball-best`, wave modifier `#snowball-wave-mod`, active perks `#snowball-perks-active`, targets board, buttons `#snowball-throw` (44px, "Ném tuyết!") and `#snowball-reset` ("Chơi lại"), status `#snowball-status`.
- **Endless run:** 3 hearts, 6 throws per wave, unlimited waves. Aim at 3 hanging lanterns with arrows/target chips; Space/Enter or `#snowball-throw` hits the highlighted safe lantern; clicking/tapping the canvas throws to that point and can hit anything or miss. A miss or **Pháo tuyết** bomb costs a heart (0.75s grace window; Khiên băng shields absorb a hit) and resets the streak. Run ends only when hearts reach 0 (`phase='over'`, `roundOver='1'`).
- **Variety:** each wave re-rolls lantern roles — `normal`, `gold` (×2 points), `ice` (heart/freeze), `snow` (+1 throw), `bomb` (avoid; never auto-aimed) and a **Tuyết tinh** boss every 4th wave with HP. Swing speed/special chance ramp gently and cap. After each wave a perfect-wave bonus is awarded and the player picks one of three **Phép tuyết** cards (`button.snowball-perk[data-perk="shield|heart|score|ice|combo|gold"]`, panel `#snowball-perks` / `#snowball-perk-list`; number keys 1/2/3 or click). Perks stack and auto-skip once maxed.
- **Scoring:** streak multiplier `×1…×6` (`min(6, 1 + 0.25·floor(streak/2) + 0.5·comboStacks)`), base points grow gently per wave. Best score persisted in `localStorage['noel-snowball-best-v1']` (clamped 1..999999) with blocked-storage session fallback. A new best at run end dispatches `window` `CustomEvent('noel:progress', { detail: { snowball: best } })`.
- **Datasets on `#snowball-game`:** `throws`, `hits`, `score`, `roundOver`/`roundover`, `targets`, `aim`, `best`, `combo`, `streak`, `multiplier`, `wave`, `cycle`, `waveThrows`, `waveTarget`, `lives`, `maxLives`, `shield`, `misses`, `phase` (`aim|perk|over`), `roles`, `offers`, `perks`. Target chips carry `data-role`, `data-hp`, `data-max-hp`.
- **Test/debug API:** `#snowball-game.__snowball` exposes `throwAtAim`, `reset`, `moveAim`, `setAim`, `pointerThrowAt`, `forceMiss`, `selectPerk`, `snapshot`, `destroy` (removed on unmount).
- Canvas2D only, DPR-aware, pauses when hidden/off-screen, reduced-motion friendly (static banners, no shake/sway).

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

## Rust/HTML ids owned by the lead

- `#outdoor` section; `#aurora-canvas`; `#outdoor-fx`; `#outdoor-back`; `#snowman-studio` (`<snowman-studio>`); `#snowball-game`; `#outdoor-star-game`.
- `#open-outdoor` door button in room; `#decor-room-open` header button; `#room-decor-live` layer; `<room-decorator>`.
- Scripts: `assets/outdoor.js` (entry imported from index.html) imports aurora, fx, snowman, snowball, and mounts star game; `assets/room-decor.js` is imported directly from index.html.
- JS/Rust bridge: `assets/rust-bridge.js` is a module loaded from `index.html` before the app. It sets `globalThis.__noelBridge` to `{ downloadText, copyLink, exportCards }` (from `assets/export-bridge.js`, the former inline Rust JS) and `{ createTreeScene, updateTreeScene, installBotanical, viewTreeScene, destroyTreeScene, saveTreeScene }` (from `assets/tree-bridge.js`, which re-exports `../src/tree_scene.js`). `index.html` copies `src/tree_scene.js` with `data-target-path="src"` so the relative import resolves in `dist/src/tree_scene.js`; `sw.js` precaches the bridge files and `./src/tree_scene.js`. Rust calls the bridge through `js_sys::Reflect`/`Function`/`Promise` with no inline JS or wasm-bindgen externs.
