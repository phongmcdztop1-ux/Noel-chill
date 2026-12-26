/* Noël — persisted state and pure helpers for the room decorator. */
import { MODEL_BY_ID, ROOM_MODELS, normalizeSearch } from './room-models.js';

export const ROOM_DECOR_KEY = 'noel-room-decor-v1';
export const MAX_ITEMS = 60;
export const SCALE_MIN = 0.35;
export const SCALE_MAX = 2.4;
export const EDITOR_WIDTH = 10.5;
export const LIVE_WIDTH = EDITOR_WIDTH;
export const backdropFor = value => ['pine', 'plain'].includes(value) ? value : 'brick';

let uidCounter = 0;
export function newUid() {
  uidCounter += 1;
  return `p${Date.now().toString(36)}${uidCounter.toString(36)}`;
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Number.isFinite(Number(value)) ? Number(value) : min));
}

export function normalizeRotation(value) {
  let angle = Number(value);
  if (!Number.isFinite(angle)) return 0;
  angle %= 360;
  if (angle > 180) angle -= 360;
  if (angle <= -180) angle += 360;
  return Math.round(angle * 10) / 10;
}

export function cloneItems(items) {
  return (Array.isArray(items) ? items : []).map(item => ({ ...item }));
}

// Keep only plain placement data in memory. Neither SVG nodes nor the saved room
// belong in the draft history. Selection is restored but isn't itself an edit.
export class DraftHistory {
  #past = [];
  #future = [];
  get canUndo() { return this.#past.length > 0; }
  get canRedo() { return this.#future.length > 0; }
  clear() { this.#past.length = this.#future.length = 0; }
  #snapshot({ draft, originals, selectedUid, backdrop }) {
    return { draft: cloneItems(draft), originals: cloneItems(originals), selectedUid, backdrop };
  }
  record(state) {
    this.#future.length = 0;
    this.#past.push(this.#snapshot(state));
    if (this.#past.length > 50) this.#past.shift();
  }
  #move(from, to, state) {
    if (!from.length) return null;
    to.push(this.#snapshot(state));
    return from.pop();
  }
  undo(state) { return this.#move(this.#past, this.#future, state); }
  redo(state) { return this.#move(this.#future, this.#past, state); }
}

/** Accepts either an array or a `{version, items}` payload and drops anything invalid. */
export function sanitizeItems(raw, { keepUids = true } = {}) {
  const source = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.items) ? raw.items : []);
  const out = [];
  const seen = new Set();
  for (const candidate of source) {
    if (!candidate || typeof candidate !== 'object') continue;
    const model = MODEL_BY_ID.get(candidate.id);
    if (!model) continue;
    const x = Number(candidate.x);
    const y = Number(candidate.y);
    const scale = Number(candidate.scale);
    let uid = keepUids && typeof candidate.uid === 'string' && /^[a-zA-Z0-9_-]{1,40}$/.test(candidate.uid)
      ? candidate.uid : newUid();
    while (seen.has(uid) || uid.startsWith('base-')) uid = newUid();
    seen.add(uid);
    out.push({
      uid,
      id: model.id,
      x: Math.round(clamp(Number.isFinite(x) ? x : 50, 0, 100) * 10) / 10,
      y: Math.round(clamp(Number.isFinite(y) ? y : 58, 0, 100) * 10) / 10,
      scale: Math.round(clamp(Number.isFinite(scale) ? scale : 1, SCALE_MIN, SCALE_MAX) * 100) / 100,
      rotation: normalizeRotation(candidate.rotation),
      flip: Boolean(candidate.flip),
      layer: candidate.layer === 'front' ? 'front' : 'back',
    });
    if (out.length >= MAX_ITEMS) break;
  }
  return out;
}

export function loadRoom() {
  try {
    const raw = JSON.parse(localStorage.getItem(ROOM_DECOR_KEY));
    const room = { items: sanitizeItems(raw), originals: Array.isArray(raw?.originals) ? raw.originals : [] };
    if (typeof raw?.backdrop === 'string') room.backdrop = backdropFor(raw.backdrop);
    return room;
  } catch {
    return { items: [], originals: [] };
  }
}
export function loadSavedItems() { return loadRoom().items; }

/** Saves only valid items and reports whether localStorage accepted the write. */
export function saveItems(items, originals = [], backdrop) {
  const clean = sanitizeItems(items);
  try {
    const room = { version: 1, items: clean, originals };
    if (backdrop !== undefined) room.backdrop = backdropFor(backdrop);
    localStorage.setItem(ROOM_DECOR_KEY, JSON.stringify(room));
    return true;
  } catch {
    return false;
  }
}

export function createPlacedItem(model, x = 50, y = 58, overrides = {}) {
  if (!model) return null;
  return {
    uid: newUid(),
    id: model.id,
    x: Math.round(clamp(x, 4, 96) * 10) / 10,
    y: Math.round(clamp(y, 5, 95) * 10) / 10,
    scale: 1,
    rotation: 0,
    flip: false,
    layer: model.layer === 'front' ? 'front' : 'back',
    ...overrides,
  };
}

export function modelFor(item) {
  return item ? MODEL_BY_ID.get(item.id) || null : null;
}

/** Applies position, size, rotation, flip and layer to an editor or live node. */
export function applyPlacedStyle(el, item, { live = false } = {}) {
  const width = (live ? LIVE_WIDTH : EDITOR_WIDTH) * clamp(item.scale, SCALE_MIN, SCALE_MAX);
  el.style.left = `${clamp(item.x, 0, 100)}%`;
  el.style.top = `${clamp(item.y, 0, 100)}%`;
  el.style.width = `${width}%`;
  el.style.maxWidth = `${width * 1.6}cqh`;
  el.style.zIndex = String(item.layer === 'front' ? 30 : 10);
  if (!live) el.style.setProperty('--prop-width', `${width}cqw`);
  el.style.transform = `translate(-50%, -50%) rotate(${normalizeRotation(item.rotation)}deg) scaleX(${item.flip ? -1 : 1})`;
}

// Normalize the static catalog once; never cache user input.
const searchIndex = new Map(ROOM_MODELS.map(model => [model.id,
  normalizeSearch([model.name, model.id, ...(model.tags || [])].join(' ')),
]));

export function recentModelIds(ids) {
  return [...new Set(ids.filter(id => MODEL_BY_ID.has(id)))].slice(0, 8);
}

export function filterModels({ category = 'all', query = '', recent = [] } = {}) {
  const terms = normalizeSearch(query).split(' ').filter(Boolean);
  const models = category === 'recent' ? recentModelIds(recent).map(id => MODEL_BY_ID.get(id)) : ROOM_MODELS;
  return models.filter(model => {
    if (category && category !== 'all' && category !== 'recent' && model.category !== category) return false;
    const text = searchIndex.get(model.id);
    return terms.every(term => text.includes(term));
  });
}

// Preferred centres in the original 16:10 templates. The editor adjusts
// them to the actual room. Paint rugs first and tabletop objects last.
const layouts = {
  cozy: [
    ['textiles-rug-persian-burgundy', 48, 79, 2.4],
    ['decor-picture-frame-winter', 30, 29, 1.55],
    ['lighting-sconce-candle', 47, 34, .98],
    ['festive-wreath-bow', 87, 21, 1.3],
    ['lighting-floor-reading', 11, 56, 2.04],
    ['furniture-bookcase-tall', 86, 54, 2.23],
    ['furniture-sofa-velvet', 30, 61, 2.4],
    ['decor-fiddle-leaf', 70, 63, 1.48],
    ['textiles-cushion-knit-cream', 34, 60, .66, -9, 'front'],
    ['decor-cat-bed', 63, 83, 1.22, 0, 'front'],
    ['furniture-coffee-table-oak', 45, 75, 1.72, 0, 'front'],
    ['decor-floral-tea-set', 45, 70, .74, 0, 'front'],
  ],
  festive: [
    ['textiles-rug-braided-round', 49, 79, 2.4],
    ['lighting-string-lights', 25, 19, 2.08],
    ['festive-wreath-bow', 46, 31, 1.63],
    ['festive-bells', 87, 20, 1.11],
    ['textiles-stocking-knit-red', 16, 36, .92, -8],
    ['lighting-floor-globe', 58, 59, 1.64],
    ['furniture-sofa-loveseat', 33, 60, 2.3],
    ['festive-mini-pine', 79, 55, 2.4],
    ['festive-nutcracker', 12, 67, 1.46, 0, 'front'],
    ['festive-gift-tower', 71, 72, 1.22, 0, 'front'],
    ['festive-gift-box-gold', 83, 78, 1.04, 4, 'front'],
    ['festive-toy-train', 60, 84, 1.44, -4, 'front'],
    ['furniture-coffee-table-round', 44, 76, 1.68, 0, 'front'],
    ['festive-gingerbread-house', 44, 70, .8, 0, 'front'],
  ],
  minimal: [
    ['textiles-rug-shag-cream', 43, 79, 2.35],
    ['decor-round-rattan-mirror', 30, 31, 1.62],
    ['lighting-floor-tripod', 14, 57, 1.96],
    ['furniture-armchair-scandi', 31, 63, 2.1],
    ['decor-snake-plant', 82, 65, 1.52],
    ['furniture-coffee-table-round', 48, 74, 1.52, 0, 'front'],
    ['decor-open-book-cocoa', 48, 69, .77, 0, 'front'],
  ],
};

export function createPreset(key) {
  if (!Object.hasOwn(layouts, key)) return [];
  return layouts[key].map(([id, x, y, scale, rotation = 0, layer = 'back']) =>
    createPlacedItem(MODEL_BY_ID.get(id), x, y, { scale, rotation, layer })).filter(Boolean);
}

// Only infer a furnishing layer for a complete pre-layer preset. Never move
// a saved item or write back to storage while opening the room.
export function isLegacyPreset({ items, originals, backdrop }) {
  return !backdrop && !originals.length && Object.values(layouts).some(layout =>
    items.length === layout.length && layout.every(([id], i) => items[i].id === id));
}
