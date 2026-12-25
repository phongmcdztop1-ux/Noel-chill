# Snowman 3D engine internal contract

All geometry is in world units: snow ground at y=0, snowman centered on x=0,z=0, front faces +z. Total height ~3.4–4.9 depending on `config.body`.

## Shared config
`normalizeSnowmanConfig` values: `body`: classic|plump|tall|petite|pear|slim|chubby|giant; `hat`: top|beanie|bucket|crown|earmuffs|santa|reindeer|nightcap|halo|trapper; `scarf`: crimson|emerald|gold|violet|ice|rainbow|plaid|snow-dots|candy-stripe|aurora; `arms`: twig|curved|mittens; `extras`: subset of 40 ids — bird|lantern|broom|cocoa|holly|gift-sack|candy-cane|star-friend|wings|penguin|sled|crystal|camera|book|mistletoe|snow-globe|ribbon|candle|bell|umbrella|skates|aurora-fox|letter|gift-tower|gingerbread|mini-deer|snow-buddy|music-box|paper-lantern|owl|shooting-star|mittens|stocking|cupcake|toy-drum|nutcracker|ginger-house|peppermint|tiny-train|star-wand. Unknown values fall back to the defaults (`classic`, `top`, `crimson`, `twig`, `['holly']`) — the original 68-part scene. **Nothing is locked:** every listed value (8 bodies, 10 hats, 10 scarves, 3 arms, 40 extras) is accepted on a fresh visit and none is filtered out of a saved config.

Body layout used consistently by both geometry files:
- classic:  base center y 0.95 r 0.95, mid y 2.02 r 0.72, head y 2.86 r 0.51
- plump:    base y 1.05 r 1.12, mid y 2.22 r 0.84, head y 3.16 r 0.63
- tall:     base y 0.86 r 0.86, mid y 1.92 r 0.62, head y 2.78 r 0.46
- petite:   base y 0.74 r 0.74, mid y 1.58 r 0.52, head y 2.27 r 0.39
- pear:     base y 0.98 r 1.08, mid y 2.16 r 0.66, head y 2.86 r 0.46
- slim:     base y 0.82 r 0.80, mid y 2.00 r 0.56, head y 2.84 r 0.41
- chubby:   base y 0.92 r 0.92, mid y 1.94 r 0.80, head y 2.84 r 0.63
- giant:    base y 1.18 r 1.22, mid y 2.52 r 0.92, head y 3.58 r 0.68
Export `BODY_LAYOUT` from the geometry helper module so both files use identical numbers. Each WebGL view distance and target Y is tuned per body so the new silhouettes stay in frame.

## `snowman-geometry.js`
Exports:
- `BODY_LAYOUT` object keyed by body id: `{body:[cx,cy,cz,r], mid:[...], head:[...], baseY:0}`.
- `color(hex)` → `[r,g,b]` linear-ish 0..1 array.
- `class MeshBuilder`:
  - `add(p, n, c)` adds one vertex; `tri(i1,i2,i3)`; `quad(i1,i2,i3,i4)`; `build()` → `{ positions:Float32Array, normals:Float32Array, colors:Float32Array, indices:Uint16Array }`.
- Geometry helpers adding vertices/triangles into a MeshBuilder:
  - `addSphere(mb, {cx,cy,cz,r,sx=1,sy=1,sz=1,rings=18,sectors=28,color,shade,emissive=0,noise=0,seed=1})` — UV sphere ellipsoid, optional lumpy noise (radial fractional), vertex colors vary slightly toward `shade` at bottom.
  - `addCylinder(mb, {a:[x,y,z], b:[x,y,z], r1, r2, sides=12, caps=true, color, color2, emissive=0})` — frustum/cone/capsule-like segment between points a and b (r2=0 allowed). Or `addSegment`.
  - `addTorus(mb, {cx,cy,cz, R, r, axis='y', tubular=10, radial=28, color, emissive=0, arc=Math.PI*2, start=0, scaleY=1})` — torus around y axis (ring lying flat, hole along y) or z axis.
  - `addBox(mb, {cx,cy,cz, w,h,d, color, rotationY=0, rotationX=0, rotationZ=0, emissive=0})`.
  - `makePart(name, order, mb)` → Part `{name, order, positions, normals, colors, indices}` from `mb.build()`.
  - `partCenter(part)` optional.
All vertex colors are 4 floats `[r,g,b,emissive]` where emissive 0..1 makes the fragment self-luminous (used for lantern cores, snow crystals, eye glints, jewels).

## `snowman-parts-body.js`
`export function buildBodyParts(config) -> Part[]` (order 0..0.55):
- `ground` snow mound (large flattened noisy ellipsoid radius ~2.6, height .18 at y≈.04, snowy blue-white)
- `mound-ring` a few lumpy snow drifts/hummocks around base
- `snow-base`, `snow-mid`, `snow-head` — three separate UV spheres (rings 24–30, sectors 36–48) with lumpy radial noise (~3–4%), bright snow white with cooler lower shading. NOT one merged ball.
- `clump-*` at least 10 separate small lumpy snow clumps tucked at the seams and base (order interleaved).
- `ice-*` at least 8 tiny emissive octahedra/crystals on ground/snow (order ~0.45).
- `eye-left`, `eye-right` glossy coal spheres (r ~ head.r*0.15) on front of head at angles ±~22°; `glint-*` tiny emissive white spheres slightly offset front-top; `carrot-nose` tapered 6-segment curved cone pointing +z (~0.95*head.r long, base r ~.16*head.r) orange shades with recessed ring shadows; optional green stem cap.
- `smile-0..4` five small coal spheres on a smiling arc on lower front of head following sphere surface.
- `button-0..3` four bigger coal spheres on front of mid along vertical center curve, following sphere surface.
- arms per `config.arms`: `arm-left`, `arm-right` (+ optional sub-branches as separate parts with higher order). Twig/curved: tapered brown cylinder segments from shoulder x=±mid.r*.92,y=mid.y+.1,z=0 outward/up, with 2-3 branching sub-twigs each (recursive segments). Mittens: red rounded capsule arms with cream cuffs and mitten thumb spheres.
- Face front must sit at z = +sqrt(r² − dx² − dy²) on the head sphere so features hug the surface. Use `headZ(x,y) = cz + sqrt(max(0, r² - (x-cx)² - (y-cy)²))`.

## `snowman-parts-outfit.js`
`export function buildOutfitParts(config) -> Part[]` (order 0.55..1):
- Scarf: `scarf-wrap` ribbed band/torus around the neck seam between mid and head (center near `[0, headY - headR*0.78, 0]`, radius X ~ midR*0.9–1.05 & flattened tube; colors from scheme crimson/emerald/gold/violet/ice with stripe bands), `scarf-tail` hanging down front-left with knit ridges and 2–3 color stripes, `scarf-fringe-*` or merged fringe tassels at bottom.
- Hat (exactly per `config.hat`), placed at top of head around y = headY + headR*0.68, radius scaled to headR:
  - `top`: wide brim disc/torus + tall slightly flared crown + colored ribbon band + gold buckle + snow dusting on top.
  - `beanie`: ribbed half-dome with raised ribs + rolled cuff torus + fluffy pom-pom cluster (several small spheres).
  - `bucket`: dented tapered metal frustum wider at bottom, rolled rims, handle arc (segments), snow cap.
  - `crown`: gold band with 5 peaks + jewels (emissive colored spheres) + tip balls.
  - `earmuffs`: arch band over head + two fluffy cluster ear pads.
  - `santa`: red drooping cone + fluffy white fur brim + pom-pom.
  - `reindeer`: brown branching antlers on a red/cream headband with gold bells.
  - `nightcap`: drooping indigo sleeping cap with stars, cream cuff and pom-pom.
  - `halo`: floating golden emissive ring with soft glow above the head.
  - `trapper`: teal ushanka with cream shearling brow, ear flaps and a gold star badge.
- Scarf patterns: `rainbow` cycles seven rainbow bands; `plaid` draws red/green/gold tartan; `snow-dots` a deep-blue wrap with white snow dots; `candy-stripe` red/white peppermint stripes; `aurora` a teal→blue→violet→pink emissive gradient with glints.
- Extras based on `config.extras`:
  - `holly`: 3 green leaf ellipsoids + 3 red berries near hat base/head.
  - `bird`: cardinal perched on right arm/shoulder: red body/head/crest, orange beak, dark eye, tail.
  - `lantern`: hanging from left arm end: dark frame/cap, emissive golden core sphere, glow-like yellow/orange parts.
  - `broom`: leaning tall handle at right base with straw bristle bundle and red tie.
  - `cocoa`: mug on snow near front-left base: cream cylinder, red band, handle arc, brown cocoa disk.
  - `gift-sack`: sack + small presents + tag at left rear of base (`@0.885–0.891`).
  - `candy-cane`: single striped hook at front-right (`@0.895`).
  - `star-friend`: extruded emissive five-point star + sparks at upper-left of head (`@0.848/0.851`).
  - `wings`: emissive teal-violet feather fans + shoulder crystals behind the torso (`@0.835/0.838`).
  - `penguin`: small penguin at front, slightly left of centre (`@0.915/0.920`).
  - `sled`: wooden sled at right rear (`@0.907/0.911`).
  - `crystal`: six-fold emissive ice snowflake + halo + sparkles at upper-right of head (`@0.855/0.858`).
  - First free batch: `camera` (retro camera on wooden tripod, front-right base), `book` (open fluttering hardcover, front-left base), `mistletoe` (green sprig with white berries tied by gold/red ribbon, above-left of head), `snow-globe` (glass dome with tiny snowman + tree over walnut/gold base, left-rear base).
  - Milestone-themed extras (always selectable now, no lock): `ribbon` (red bow with gold trim + star charm, right chest), `candle` (four lit candles on a brass dish with glow, right-front base), `bell` (golden bell with star, red bow and cord, right side by arm), `umbrella` (red/cream striped open umbrella with snow cap, left-rear base), `skates` (pair of white figure skates with laces and silver blades, front-left base), `aurora-fox` (sitting white arctic fox with aurora tail, glowing ear tips and forehead diamond, front centre), `letter` (cream airmail envelope with tree stamp and red wax seal, front-right base), `gift-tower` (four stacked wrapped boxes with ribbons, snow and tag, right-rear base).
  - 16 new toy / chibi extras (all free; `build*` in `snowman-parts-outfit.js`, `drawExtra*` in `snowman-card.js`, `drawExtras` in `snowman-fallback.js`):
    - `gingerbread` (Bánh gừng — iced cookie person, front-left)
    - `mini-deer` (Tuần lộc con — baby reindeer with red nose, antlers and bell collar, far right)
    - `snow-buddy` (Bạn tuyết mini — tiny snowman in top hat and red scarf, far left)
    - `music-box` (Hộp nhạc — pink box, gold crank and floating notes, left)
    - `paper-lantern` (Đèn lồng giấy — glowing orange lantern on a stake, left)
    - `owl` (Cú mèo — round brown owl with big golden eyes, right)
    - `shooting-star` (Sao băng — smiling glowing star with pastel trail, upper-right sky)
    - `mittens` (Găng tay len — rose + teal knitted pair tied by a string, left)
    - `stocking` (Bít tất Giáng sinh — red stocking with fluffy cuff and tiny gifts, right)
    - `cupcake` (Bánh kem tuyết — pastel cupcake with swirl, cherry and sprinkles, front)
    - `toy-drum` (Trống đồ chơi — red drum, gold rims, crossed drumsticks, front-right)
    - `nutcracker` (Lính hạt dẻ — blue-jacket soldier with black shako and scepter, far right)
    - `ginger-house` (Nhà bánh gừng — iced gable roof, glowing windows, candy dots and chimney, right)
    - `peppermint` (Kẹo bạc hà — red + green swirl candies, front)
    - `tiny-train` (Tàu hỏa nhỏ — red engine, green cab, blue wagon and smoke, right)
    - `star-wand` (Đũa sao — striped wand with bow and glowing star, left-front)
  - Existing `holly` geometry is untouched: default `classic/top/crimson/twig + ['holly']` stays 68 total parts (57 body + 11 outfit).
  - The Canvas2D fallback mirrors every shape, hat, scarf and extra, including behind-torso wings and the behind-pass umbrella; `snowman-webgl.js`'s `EXTRAS` whitelist and the fallback's `EXTRA_VALUES` both list all 40 ids.
  - Order values: scarf 0.58–0.68, hat 0.72–0.84, extras 0.84–0.98 (new toys use 0.905–0.976).

## Collection progression (`assets/snowman-unlocks.js`) — lock-free compatibility

**The studio has no locks.** All 8 bodies, 10 hats, 10 scarves, 3 arms and 40 extras are selectable from a fresh visit; there is no lock badge, `data-unlock`, `data-locked`, `aria-disabled`, `[data-unlock]` filtering, `_sanitizeUnlocked`, unlock progress bar or `#snowman-unlock-*` element. Saved looks always load as-is (unknown/junk ids are still normalized away by the shared validators).

Seventeen milestone records from progress already stored by the other mini-games remain for card scoring, progress events and old API callers — no duplicate save key:

| id | group | Requirement | Source key |
|---|---|---|---|
| `santa` | hat | 6 opened gifts | `noel-opened-gifts-v1` |
| `rainbow` | scarf | 2 aurora wishes | `noel-aurora-wishes-v1` |
| `gift-sack` | extra | 2 opened gifts | `noel-opened-gifts-v1` |
| `candy-cane` | extra | 4 opened gifts | `noel-opened-gifts-v1` |
| `star-friend` | extra | 3 hidden stars | `noel-outdoor-stars-v1` |
| `wings` | extra | 6 hidden stars | `noel-outdoor-stars-v1` |
| `penguin` | extra | 40 snowball points | `noel-snowball-best-v1` |
| `sled` | extra | 80 snowball points | `noel-snowball-best-v1` |
| `crystal` | extra | 1 souvenir card | `noel-snowman-stats-v1` (`{ cards }`) |
| `ribbon` | extra | 3 opened gifts | `noel-opened-gifts-v1` |
| `candle` | extra | 5 opened gifts | `noel-opened-gifts-v1` |
| `bell` | extra | 4 aurora wishes | `noel-aurora-wishes-v1` |
| `umbrella` | extra | 6 aurora wishes | `noel-aurora-wishes-v1` |
| `skates` | extra | 120 snowball points | `noel-snowball-best-v1` |
| `aurora-fox` | extra | 220 snowball points | `noel-snowball-best-v1` |
| `letter` | extra | 2 souvenir cards | `noel-snowman-stats-v1` (`{ cards }`) |
| `gift-tower` | extra | 3 souvenir cards | `noel-snowman-stats-v1` (`{ cards }`) |

Exports: `UNLOCKABLES`, `UNLOCK_BY_ID`, `UNLOCK_IDS`, `ALL_UNLOCKED` (Set of all 17 ids), `EMPTY_PROGRESS`, `readProgress(storage)`, `mergeProgress(base, extra)`, `progressFromEvent(detail)`, `unlockStates(progress)`, `unlockedSet(progress)`, `unlockCount(states)`, `SNOWMAN_STATS_KEY`. Storage reads are guarded; a blocked storage just yields zeros. `outdoor.js` (stars, wishes) and `snowball.js` (record) dispatch `window` `CustomEvent('noel:progress', { detail })`; `snowman.js` listens for it plus `storage`/`focus`/`visibilitychange`.

Lock-free API semantics:
- `unlockStates(progress)` returns 17 states that all have `unlocked: true`, `remaining: 0`, `shortText: 'Chọn tự do'`, `hint: 'Chọn tự do, không cần mở khoá'`; `current`/`value`/`progressText`/`target` still mirror the metric for scoring and legacy callers.
- `unlockedSet(progress)` returns a fresh `new Set(UNLOCK_IDS)` (17 ids) on every call; `ALL_UNLOCKED` is the shared equivalent. `unlockCount(states)` counts unlocked states (defaults to all 17).
- `readProgress`/`mergeProgress`/`progressFromEvent` are unchanged: they read `noel-opened-gifts-v1` (legacy `noel-opened-gifts`), `noel-outdoor-stars-v1`, `noel-aurora-wishes-v1`, `noel-snowball-best-v1`, `noel-snowman-stats-v1` (`{ cards }`), ignore junk/duplicates/out-of-range values and survive throwing storage.
- Scoring is unchanged: `snowman.js` derives the card's `unlockedCount`/`unlockedTotal` from the 17 progress thresholds (`unlockStates(progress)` with `current >= target`) so the "Bộ sưu tập" points still follow real progress. Calibration: default `classic/top/crimson/twig + ['holly']`, empty progress, default texts = **61 / C**; full look + full progress (`gifts 6, stars 6, wishes 8, snowball 220, cards 3`) + photo + default texts = **98 / S**; custom title + note = **100 / S**.
- Randomize (`#snowman-random`) draws from the complete pools (8 bodies, 10 hats, 10 scarves, 3 arms, 2–4 distinct extras picked from all 40).

## Studio UI (`assets/snowman.js`, `snowman.css`)

- Catalog panel: `#snowman-collection` with static line `<p class="snowman-collection-summary" id="snowman-catalog-summary">Bộ sưu tập: 8 dáng · 10 mũ · 10 khăn · 3 tay · 40 phụ kiện — chọn thoải mái, không cần mở khoá.</p>`; no `#snowman-unlock-summary`/`#snowman-unlock-bar`/`#snowman-unlock-fill`/`#snowman-unlock-hint`, no unlock progressbar and no `"0/17"`.
- Option lists are horizontal rails: each `.snowman-group` (fieldsets `data-group="body|hat|scarf|arms|extras"`) renders
  `<div class="snowman-rail-wrap">` with `<button type="button" class="snowman-rail-arrow snowman-rail-arrow--prev" data-rail="<key>" data-rail-dir="-1" aria-label="Cuộn … sang trái">‹</button>`, `<div class="snowman-options snowman-options--<key> snowman-rail" id="snowman-rail-<key>" data-rail="<key>" role="group" aria-label="Chọn …" tabindex="-1">` plus `.snowman-option` buttons (extras also have `.snowman-extra` and `data-extra`), and the matching `--next` arrow. Buttons keep `data-option`/`data-value`/`data-extra` and `aria-pressed`; no lock attributes exist.
- Rail CSS: single-line flex (`flex-wrap: nowrap`), `overflow-x: auto`, `overflow-y: hidden`, `scroll-snap-type: x proximity`, `overscroll-behavior: contain`, thin gold scrollbar (8px webkit thumb), fade masks driven by `--snowman-fade-start`/`--snowman-fade-end`, options `flex: 0 0 auto; min-height: 44px; white-space: nowrap; scroll-snap-align: start`, 44×44 arrows whose disabled state stays visible, wrapper `min-width: 0` so pages never overflow horizontally at 320/390/1440 or 200% text.
- Rail JS: arrow clicks scroll about 70% of `clientWidth` (`scrollTo({ left, behavior: 'smooth' })`, `'auto'` under reduced motion); arrow disabled states update on scroll/resize (ResizeObserver + rAF). Pointer drag starts after a 6px threshold, captures the pointer, scrolls `scrollLeft` and suppresses the click on the option underneath via a capture listener while `.is-dragging` is set. Vertical wheel (`wheel`, `{ passive: false }`) scrolls horizontally only while the rail can move (calls `preventDefault` only then). `ArrowLeft`/`ArrowRight` on a focused rail option move focus to the previous/next option in the same rail and keep it in view (Space/Enter still activate). The selected option(s) are centered in their rail (clamped to the rail bounds, instant) on mount/restore and after full-look changes (reset/randomize), so they stay visible even when scroll-snap settles; clicking a rail button needs no scroll because it is already visible. Listeners/observers are removed in `_teardown`.

## Souvenir card (`assets/snowman-card.js`)

`renderSnowmanCard(canvas, options)` draws a deterministic 1080×1350 Canvas2D photo-card: an opaque plum/warm/navy graph-paper desk backdrop per theme, a slightly tilted white polaroid with washi tape and soft shadow, bold uppercase editable title + look subtitle, a large photo window (engine snapshot, or an inline vector portrait drawn from the current snowman config + new decorations, or a labelled placeholder), a foil score seal, the editable note, a 2×2 score-breakdown grid, and a bottom strip with round snowflake emblem, deterministic waveform, date and serial.
- `CARD_THEMES` (`aurora`, `cozy`, `midnight`, each with a Vietnamese label), `DEFAULT_CARD_PREFS`, `normalizeCardPrefs({ title, note, theme })` (title ≤ 40 chars, note ≤ 90 chars, control characters stripped).
- `LOOK_BODY`/`LOOK_HAT`/`LOOK_SCARF`/`LOOK_ARMS` and `LOOK_EXTRAS` hold Vietnamese labels for every option; `LOOK_EXTRAS` now has 40 entries including the 16 new toys (`gingerbread: 'Bánh gừng'`, `mini-deer: 'Tuần lộc con'`, `snow-buddy: 'Bạn tuyết mini'`, `music-box: 'Hộp nhạc'`, `paper-lantern: 'Đèn lồng giấy'`, `owl: 'Cú mèo'`, `shooting-star: 'Sao băng'`, `mittens: 'Găng tay len'`, `stocking: 'Bít tất Giáng sinh'`, `cupcake: 'Bánh kem tuyết'`, `toy-drum: 'Trống đồ chơi'`, `nutcracker: 'Lính hạt dẻ'`, `ginger-house: 'Nhà bánh gừng'`, `peppermint: 'Kẹo bạc hà'`, `tiny-train: 'Tàu hỏa nhỏ'`, `star-wand: 'Đũa sao'`). `EXTRA_VALUES = Object.keys(LOOK_EXTRAS)` accepts all 40 ids; `RARE_EXTRAS` is unchanged and only drives style bonus points. The vector portrait has one `drawExtra*` function per extra, including all 16 new toys (drawn in `drawVectorSnowman` around the snow ring); `describeSnowmanLook` uses the new labels.
- `scoreSnowmanCard(input)` returns `{ total 0..100, rank S/A/B/C/D, label, stars 1..5, breakdown: [{ id, label, points, max }] (Phối đồ 42, Bộ sưu tập 20, Kỉ niệm 20, Phong cách 18), serial 'NOEL-24-XXXX' }`; deterministic from `{ config, progress, unlockedCount, unlockedTotal, snapshot/snowman, theme, title, note }`. Ranks: S ≥ 95, A ≥ 86, B ≥ 74, C ≥ 58, D < 58. Each of the 17 progress rules counts toward collection progress (see calibration above — unchanged).
- `renderSnowmanCard` options: `{ snowman, config, progress, score, title, note, theme, subtitle, dateText, unlockedCount, unlockedTotal }` (older subset still works). `describeSnowmanLook`, `rankForScore`, `SCORE_RANKS`, `CARD_GRID` are also exported.
- The dialog in `snowman.js` persists prefs under `noel-snowman-card-v1`, shows the live score HUD (`#snowman-card-score-total`, `#snowman-card-score-rank`, `#snowman-card-score-caption`, `#snowman-card-score-breakdown`; canvas datasets `score`/`rank`/`serial`), saves `card-nguoi-tuyet-noel.png`, increments `{ cards }` in `noel-snowman-stats-v1` once per save and emits `noel:progress`.
- Reveal on open: `#snowman-card-dialog` gets `.is-revealing` on every open (removed after ~900 ms or when the preview flip's `animationend` fires; re-triggered on each reopen). CSS runs `snowman-card-flip` (preview `rotateY(-92deg) scale(.86) opacity .2 → none`, 850 ms `cubic-bezier(.16,1,.3,1)`), `snowman-card-sheen` on `.snowman-card-preview::after`, `snowman-spark-burst` on 18 `.snowman-card-spark` spans and `snowman-card-title-shimmer` on `.snowman-card-heading-text`. Only transform/opacity/background-position animate, so the canvas stays visible and usable. Under `html[data-motion="reduce"]` or `prefers-reduced-motion: reduce`, animations are disabled (no flip/burst/shimmer) and the card is immediately visible.
- Copy button `<button type="button" id="snowman-card-copy" class="snowman-action snowman-action--copy" aria-busy="false">Sao chép ảnh</button>` shares `.snowman-card-actions` with `#snowman-card-download` (both ≥ 44px, wrap on narrow screens). Flow: refresh/redraw preview → `blob = await _canvasBlob(canvas)` → if `navigator.clipboard.write` is a function and `ClipboardItem` exists, `await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])` → status `Đã sao chép ảnh card. Dán vào Zalo, Messenger hay Ghi chú để gửi ngay.` While busy the button has `aria-busy="true"`, is disabled, the download button is disabled too and `#snowman-card-status` reads `Đang sao chép ảnh…`. If the write rejects or clipboard APIs are unavailable, it falls back to downloading the PNG (`card-nguoi-tuyet-noel.png`) with a status containing `Đã tải ảnh PNG`; if both fail the status is `Không sao chép được ảnh. Hãy thử Lưu card PNG.`. It never throws, clears busy in `finally`, and never increments `{ cards }` (only `#snowman-card-download` records a saved card).

## `snowman-webgl.js`
`export function createWebGLSnowman(canvas, options = {})` — raw WebGL1 renderer with its own opaque painted backdrop (fullscreen gradient/aurora + stars), depth-tested lit shader using vertex colors + emissive, camera orbit (yaw/pitch), auto-rotation, per-part assembly animation, context-loss recovery, resize, snapshot and the exact API/datasets in docs/WINTER-EXPANSION-CONTRACT.md. Imports geometry helpers and part builders. If WebGL context cannot be created, throws so the facade falls back.

## `snowman-engine.js`
Facade: re-export `DEFAULT_SNOWMAN`, `normalizeSnowmanConfig`; `createSnowmanEngine(canvas, options)` tries `createWebGLSnowman` and on any throw falls back to `createSnowmanFallback(canvas, options)`.
