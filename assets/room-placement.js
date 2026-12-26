/* Automatic placement is only used when creating a new draft item. */
import { createPlacedItem, EDITOR_WIDTH, SCALE_MIN } from './room-decor-state.js';
import { concealed } from './room-originals.js';

const ASPECT = 1.6;
const modelId = value => typeof value === 'string' ? value : value?.id || '';
const isRug = value => modelId(value).startsWith('textiles-rug-');
const isSeat = value => /^furniture-(sofa-|armchair-|daybed|bench-)/.test(modelId(value));
const isTable = value => /^furniture-((coffee|side|console|dining)-table|desk-)/.test(modelId(value));
const round = value => Math.round(value * 10) / 10;

function tabletop({ id, category, anchor }) {
  if (anchor === 'free' || id === 'textiles-table-runner-plaid') return true;
  if (category === 'decor') {
    return !/^decor-(ceramic-|terracotta-|acoustic-|cat-bed|sleeping-dog|yarn-basket|rattan-storage)/.test(id);
  }
  return /^festive-(gingerbread-house|reindeer-figurine|snow-globe|snowman-figurine|menorah|village-|candle-)/.test(id);
}

// Preferred centre x, floor contact or wall centre y, and initial scale. The
// catalog's broad anchors also include hanging lights and small floor props.
function placement(model) {
  const { id, anchor } = model;
  if (isRug(id)) return { x: 49, y: 92, scale: 2.25 };
  if (/^lighting-(pendant|chandelier)/.test(id)) return { x: 34, y: 12, scale: 1.2, wall: true, hanging: true };
  if (anchor === 'wall' || id === 'furniture-shelf-wall' || /^festive-(ornament-|hanging-)/.test(id)) {
    const curtain = /curtain|drapes|valance/.test(id);
    return { x: curtain ? 89 : 30, y: curtain ? 27 : 31, scale: curtain ? 1.75 : 1.25, wall: true };
  }
  if (isTable(id)) return { x: 48, y: 89, scale: id.includes('side-table') ? 1.34 : 1.72 };
  if (isSeat(id)) return { x: 29, y: 78, scale: id.includes('sofa') ? 2.05 : 1.65 };
  if (/^textiles-(cushion|throw)-/.test(id)) return { x: 36, y: 89, scale: .75, support: isSeat };
  if (/^lighting-floor-/.test(id)) return { x: 12, y: 74, scale: 1.8 };
  if (/^furniture-(bookcase|wardrobe|floor-mirror|room-divider|shelf-|cabinet|sideboard)|^decor-(upright-piano|snake-plant|fiddle-leaf)|^festive-mini-pine/.test(id)) {
    return { x: 87, y: 76, scale: 1.76 };
  }
  if (tabletop(model)) {
    return { x: 61, y: 91, scale: .86, support: isTable };
  }
  return model.category === 'furniture' ? { x: 69, y: 80, scale: 1.45 } : { x: 72, y: 87, scale: 1 };
}

// Half extents in stage percentages, including rotation and the CSS rug stretch.
function footprint(item, aspect) {
  const radians = item.rotation * Math.PI / 180;
  const c = Math.abs(Math.cos(radians)), s = Math.abs(Math.sin(radians));
  const r = EDITOR_WIDTH * item.scale * Math.min(1, ASPECT / aspect) / 2;
  const w = isRug(item.id) ? r * 1.65 : r, h = isRug(item.id) ? r * .62 : r;
  return { rx: w * c + h * s, ry: (w * s + h * c) * aspect };
}

function fits({ x, y, rx, ry }, legacy) {
  return x - rx >= 1 && x + rx <= 99 && y - ry >= 1.5 && y + ry <= 98.5 &&
    (!legacy || x + rx <= 55 || x - rx >= 80 || y - ry >= 45 || y + ry <= 6);
}

function overlap(a, b) {
  const w = Math.min(2 * a.rx, 2 * b.rx, a.rx + b.rx - Math.abs(a.x - b.x));
  const h = Math.min(2 * a.ry, 2 * b.ry, a.ry + b.ry - Math.abs(a.y - b.y));
  if (w <= 0 || h <= 0) return 0;
  return w * h / (4 * Math.min(a.rx * a.ry, b.rx * b.ry));
}

// Offsets measured from the centres of the 160×160 furniture SVGs.
function surface(item, aspect) {
  const unit = EDITOR_WIDTH * item.scale * Math.min(1, ASPECT / aspect) / 160;
  const dx = item.id.endsWith('-nesting') ? -32 : 0;
  let dy = -9;
  if (isSeat(item.id)) dy = -2;
  else if (item.id.endsWith('-nesting')) dy = 4;
  else if (item.id.endsWith('-oak')) dy = -3;
  else if (item.id.endsWith('-round') && item.id.includes('dining')) dy = -16;
  return { x: item.x + dx * unit * (item.flip ? -1 : 1), y: item.y + dy * unit * aspect };
}

// A full set has two open stretches of floor: door → Tiny and Tiny → tree.
// Reserve a spot for each piece before placing small props. The SVGs have
// transparent margins, so use the painted widths for furniture spacing.
// Each entry gives the side, centre within that gap, and maximum width as a
// fraction of the gap. Keep front props lower than the furniture behind them.
const floorSlots = {
  'lighting-floor-reading': ['left', .11, .78],
  'lighting-floor-globe': ['left', .12, .64],
  'lighting-floor-tripod': ['left', .17, .64],
  'furniture-sofa-velvet': ['left', .60, .99],
  'furniture-sofa-loveseat': ['left', .61, 1.02],
  'furniture-armchair-scandi': ['left', .66, .96],
  'decor-cat-bed': ['left', .23, .55],
  'festive-toy-train': ['left', .56, .72],
  'furniture-coffee-table-oak': ['right', .23, .57],
  'furniture-coffee-table-round': ['right', .22, .56],
  'furniture-bookcase-tall': ['right', .55, .69],
  'decor-fiddle-leaf': ['right', .88, .40],
  'decor-snake-plant': ['right', .77, .55],
  'festive-mini-pine': ['right', .58, .74],
  'festive-nutcracker': ['right', .89, .38],
  'festive-gift-tower': ['right', .54, .30],
  'festive-gift-box-gold': ['right', .75, .29],
};

function presetFloor(item, originals, aspect, floor) {
  const slot = floorSlots[item.id];
  if (!slot || originals.some(o => !o.interactive && !concealed(o))) return null;
  const door = originals.find(o => o.id === 'door'), tiny = originals.find(o => o.id === 'tiny');
  const tree = originals.find(o => o.id === 'tree');
  if (!door || !tiny || !tree) return null;
  const [side, fraction, maxWidth] = slot;
  const [a, b] = side === 'left' ? [door, tiny] : [tiny, tree];
  const start = a.x + a.w / 2, gap = b.x - b.w / 2 - start;
  // A user may have moved the controls to a different corner. In that case
  // fall back to the general obstacle search for the entire composition.
  if (tiny.x - tiny.w/2 - door.x - door.w/2 < 9 || tree.x - tree.w/2 - tiny.x - tiny.w/2 < 12) return null;
  const unit = EDITOR_WIDTH * Math.min(1, ASPECT / aspect);
  const scale = Math.min(item.scale, Math.floor(gap * maxWidth / unit * 100) / 100);
  if (scale < SCALE_MIN) return null;
  const {rx, ry} = footprint({ ...item, scale }, aspect);
  const x = round(start + fraction * gap);
  const front = item.layer === 'front' && item.id !== 'festive-nutcracker';
  const y = round(Math.min(98 - ry, front ? 98 - ry : floor - .82 * ry));
  return fits({x, y, rx, ry}, false) ? { ...item, scale, x, y } : null;
}

export function placeModel(model, draft, source = null, originals = [], room = {}, preset = null) {
  const { aspect = ASPECT, floor = 67 } = room;
  const plan = placement(model);
  const style = source ? { scale: source.scale, rotation: source.rotation, flip: source.flip, layer: source.layer }
    : preset ? { scale: Math.round(preset.scale * 78) / 100, rotation: preset.rotation, layer: preset.layer } : { scale: plan.scale };
  const item = createPlacedItem(model, 50, 50, style);
  if (preset) {
    const placed = presetFloor(item, originals, aspect, floor);
    if (placed) return placed;
  }
  const obstacles = draft.map(other => ({ ...other, ...footprint(other, aspect) }));
  for (const o of originals) {
    if (concealed(o) || o.id === 'rug') continue;
    const a = o.rotation * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
    const w = o.w * o.scale / 2, h = o.h * o.scale / 2;
    obstacles.push({ ...o, rx: w*c + h*s/aspect, ry: h*c + w*s*aspect });
  }
  const rug = isRug(item.id);
  const size = footprint(item, aspect);
  const preferred = source || preset || { x: plan.x, y: plan.wall ? plan.y : plan.y - size.ry };
  let best, bestCost = Infinity;
  function consider(x, y, support = null, scale = item.scale) {
    const shape = scale === item.scale ? size : footprint({ ...item, scale }, aspect);
    const candidate = { x: round(x), y: round(y), ...shape };
    if (!fits(candidate, !originals.length)) return;
    const distance = Math.hypot(candidate.x - preferred.x, (candidate.y - preferred.y) / aspect);
    let cost = distance + (support ? -100 : 0);
    if (plan.hanging && !source) cost += Math.abs(candidate.y - shape.ry - 2) * 80;
    for (const other of obstacles) {
      if (other === support) continue;
      if (other.id === 'window') {
        // Prefer another spot even for a narrow intersection. Keep a fallback
        // when the visitor has stretched the window across the entire wall.
        if (overlap(candidate, { ...other, rx: other.rx + .6, ry: other.ry + .8 })) cost += 5000;
        continue;
      }
      // Large furniture can sit behind a tea set or a cushion. Only another
      // object on the same surface should displace it.
      if (rug !== isRug(other.id) || (support && (preset || other.selector || isSeat(other) || isTable(other)))) continue;
      const covered = overlap(candidate, other);
      if (support && covered > .25) return;
      if (other.id === 'tree' && covered > .1) cost += 2500;
      if (other.interactive && covered > .6) cost += 1200;
      // A copy must remain individually selectable beside its original.
      cost += (source?.uid === other.uid ? 900 : other.selector ? (other.interactive ? 650 : 65) : 300) * covered;
      if (Math.hypot(candidate.x - other.x, (candidate.y - other.y) / aspect) < 4) cost += 1000;
    }
    if (cost < bestCost) {
      bestCost = cost;
      best = { ...item, x: candidate.x, y: candidate.y, scale };
      if (support && !source) best.layer = 'front';
    }
  }

  if (plan.support && (!item.rotation || preset)) {
    for (const base of obstacles) {
      if (!plan.support(base.id) || base.rotation || base.y < 50 || (item.layer === 'back' && source && base.layer === 'front')) continue;
      const limit = base.scale * (isSeat(base.id) ? .39 : .49);
      if (limit < SCALE_MIN || (source && item.scale > limit)) continue;
      const scale = source ? item.scale : Math.min(item.scale, Math.floor(limit * 100) / 100);
      const top = surface(base, aspect);
      consider(top.x, top.y - (isSeat(base.id) ? 0 : EDITOR_WIDTH * scale * Math.min(aspect, ASPECT) * .42), base, scale);
    }
  }

  // A copy prefers a nearby clear spot. A floor item stays grounded even if
  // the source was dragged into mid-air. Never move an existing obstacle.
  const { rx, ry } = size;
  const floorY = rug ? Math.min(floor + ry, 98 - ry) : Math.min(floor + 5, 97) - ry;
  const minY = plan.wall ? ry + 2 : Math.max(ry + 2, floorY);
  const maxY = plan.wall ? Math.max(minY, 51 - ry) : 98 - ry;
  const y = Math.min(maxY, Math.max(minY, preferred.y));
  consider(preferred.x, y);
  if (source) {
    consider(source.x + 2 * rx + 1, y);
    consider(source.x - 2 * rx - 1, y);
  }
  // Test the edges of existing objects, including narrow spaces between
  // furniture and the sides of the room that the coarse grid can miss.
  for (const other of obstacles) {
    if (rug !== isRug(other.id)) continue;
    for (const direction of [-1, 1]) {
      consider(other.x + direction * (other.rx + rx + .2), y);
      const cy = other.y + direction * (other.ry + ry + .3);
      if (cy >= minY && cy <= maxY && !plan.hanging) consider(preferred.x, cy);
    }
  }
  for (let row = 0; row <= 6; row++) {
    const cy = minY + (maxY - minY) * row / 6;
    for (let cx = rx + 2 + (row % 2) * 2; cx <= 99 - rx; cx += 4) {
      consider(cx, cy);
    }
    if (plan.hanging && bestCost < 100) break;
  }
  return best;
}
