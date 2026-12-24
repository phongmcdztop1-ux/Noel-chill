/* Noël — persisted state and pure helpers for the room decorator. */
import { MODEL_BY_ID, ROOM_MODELS, normalizeSearch } from './room-models.js';

export const ROOM_DECOR_KEY = 'noel-room-decor-v1';
export const MAX_ITEMS = 60;
export const SCALE_MIN = 0.35;
export const SCALE_MAX = 2.4;
export const EDITOR_WIDTH = 10.5;
export const LIVE_WIDTH = 6.4;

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
    while (seen.has(uid)) uid = newUid();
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

export function loadSavedItems() {
  try {
    const raw = localStorage.getItem(ROOM_DECOR_KEY);
    if (!raw) return [];
    return sanitizeItems(JSON.parse(raw));
  } catch {
    return [];
  }
}

/** Saves only valid items and reports whether localStorage accepted the write. */
export function saveItems(items) {
  const clean = sanitizeItems(items);
  try {
    localStorage.setItem(ROOM_DECOR_KEY, JSON.stringify({ version: 1, items: clean }));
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
  el.style.zIndex = String((item.layer === 'front' ? 30 : 10) + (live ? 0 : 0));
  el.style.transform = `translate(-50%, -50%) rotate(${normalizeRotation(item.rotation)}deg) scaleX(${item.flip ? -1 : 1})`;
}

export function filterModels({ category = 'all', query = '' } = {}) {
  const needle = normalizeSearch(query);
  return ROOM_MODELS.filter(model => {
    if (category && category !== 'all' && model.category !== category) return false;
    if (!needle) return true;
    const haystack = normalizeSearch([model.name, model.id, ...(model.tags || [])].join(' '));
    return haystack.includes(needle);
  });
}

/** Picks real catalog ids by keyword, falling back to the first matching category items. */
export function pickModels(keywords, fallbackCategory, count) {
  const picked = [];
  const seen = new Set();
  const add = model => {
    if (!model || seen.has(model.id)) return;
    seen.add(model.id);
    picked.push(model);
  };
  const all = ROOM_MODELS;
  for (const word of keywords) {
    const w = normalizeSearch(word);
    const found = all.find(model => !seen.has(model.id)
      && normalizeSearch(`${model.name} ${model.id} ${(model.tags || []).join(' ')}`).includes(w));
    if (found) add(found);
    if (picked.length >= count) break;
  }
  for (const model of all) {
    if (picked.length >= count) break;
    if (model.category === fallbackCategory) add(model);
  }
  for (const model of all) {
    if (picked.length >= count) break;
    add(model);
  }
  return picked;
}
