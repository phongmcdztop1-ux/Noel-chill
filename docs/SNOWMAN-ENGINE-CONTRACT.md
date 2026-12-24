# Snowman 3D engine internal contract

All geometry is in world units: snow ground at y=0, snowman centered on x=0,z=0, front faces +z. Total height ~3.4–4.9 depending on `config.body`.

## Shared config
`normalizeSnowmanConfig` values: `body`: classic|plump|tall|petite|pear|slim|chubby|giant; `hat`: top|beanie|bucket|crown|earmuffs|santa; `scarf`: crimson|emerald|gold|violet|ice|rainbow; `arms`: twig|curved|mittens; `extras`: subset of bird|lantern|broom|cocoa|holly|gift-sack|candy-cane|star-friend|wings|penguin|sled|crystal. Unknown values fall back to the defaults (`classic`, `top`, `crimson`, `twig`, `['holly']`) — the original 68-part scene.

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
- Scarf `rainbow`: `SCARVES.rainbow.bands` cycles seven rainbow bands across wrap, tail and fringe; other scarves keep the original stripe code path.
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
- The Canvas2D fallback mirrors every shape, hat, scarf and extra, including behind-torso wings.
- Order values: scarf 0.58–0.68, hat 0.72–0.84, extras 0.84–0.98.

## Collection progression (`assets/snowman-unlocks.js`)

Nine decorations are earned from progress already stored by the other mini-games — no duplicate save key:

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

Exports: `UNLOCKABLES`, `UNLOCK_BY_ID`, `UNLOCK_IDS`, `EMPTY_PROGRESS`, `readProgress(storage)`, `mergeProgress(base, extra)`, `progressFromEvent(detail)`, `unlockStates(progress)`, `unlockedSet(progress)`, `unlockCount(states)`, `SNOWMAN_STATS_KEY`. Storage reads are guarded; a blocked storage just yields zeros. `outdoor.js` (stars, wishes) and `snowball.js` (record) dispatch `window` `CustomEvent('noel:progress', { detail })`; `snowman.js` listens for it plus `storage`/`focus`/`visibilitychange`.

The studio only offers unlocked hats/scarves/extras: locked buttons stay focusable with `aria-disabled="true"`, a lock badge with `current/target`, `title` and `aria-label` explaining the condition. Stored configs with a locked item are sanitized back to defaults; randomization only draws from unlocked pools.

## Souvenir card (`assets/snowman-card.js`)

`renderSnowmanCard(canvas, options)` draws a deterministic 1080×1350 Canvas2D card: cream/gold rounded frame around the snowman snapshot, `CARD_THEMES` (`aurora`, `cozy`, `midnight`, each with a Vietnamese label), `DEFAULT_CARD_PREFS` / `normalizeCardPrefs({ title, note, theme })` (title ≤ 40 chars, note ≤ 90 chars, control characters stripped). Options: `{ snowman, title, note, theme, subtitle, dateText, unlockedCount, unlockedTotal }`. Missing snapshot draws a graceful placeholder. The dialog in `snowman.js` persists prefs under `noel-snowman-card-v1`, saves `card-nguoi-tuyet-noel.png`, increments `{ cards }` in `noel-snowman-stats-v1` once per save and emits `noel:progress`.

## `snowman-webgl.js`
`export function createWebGLSnowman(canvas, options = {})` — raw WebGL1 renderer with its own opaque painted backdrop (fullscreen gradient/aurora + stars), depth-tested lit shader using vertex colors + emissive, camera orbit (yaw/pitch), auto-rotation, per-part assembly animation, context-loss recovery, resize, snapshot and the exact API/datasets in docs/WINTER-EXPANSION-CONTRACT.md. Imports geometry helpers and part builders. If WebGL context cannot be created, throws so the facade falls back.

## `snowman-engine.js`
Facade: re-export `DEFAULT_SNOWMAN`, `normalizeSnowmanConfig`; `createSnowmanEngine(canvas, options)` tries `createWebGLSnowman` and on any throw falls back to `createSnowmanFallback(canvas, options)`.
