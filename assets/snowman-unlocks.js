/* Noël — snowman progression milestones.
 * The studio has NO locks: every body, hat, scarf, arms style and extra is
 * selectable from the first visit. This module keeps the old API surface for
 * compatibility (every unlockable is always reported as unlocked) and still
 * reads the five progress metrics from the existing local keys: cards use them
 * for scoring ("Bộ sưu tập" breakdown) and `noel:progress` events keep them
 * fresh. No decoration choice is ever gated on progress.
 */

const GIFTS_KEY = 'noel-opened-gifts-v1';
const LEGACY_GIFTS_KEY = 'noel-opened-gifts';
const STARS_KEY = 'noel-outdoor-stars-v1';
const WISHES_KEY = 'noel-aurora-wishes-v1';
const SNOWBALL_KEY = 'noel-snowball-best-v1';
const STATS_KEY = 'noel-snowman-stats-v1';
const WISH_LIMIT = 8;

export const UNLOCKABLES = Object.freeze([
  Object.freeze({
    id: 'santa', group: 'hat', label: 'Mũ ông già Noel',
    metric: 'gifts', target: 6, unit: 'quà',
    condition: 'Mở đủ 6 món quà trong phòng',
  }),
  Object.freeze({
    id: 'rainbow', group: 'scarf', label: 'Khăn cầu vồng',
    metric: 'wishes', target: 2, unit: 'lời ước',
    condition: 'Gửi 2 lời ước dưới cực quang',
  }),
  Object.freeze({
    id: 'gift-sack', group: 'extra', label: 'Túi quà',
    metric: 'gifts', target: 2, unit: 'quà',
    condition: 'Mở 2 món quà trong phòng',
  }),
  Object.freeze({
    id: 'candy-cane', group: 'extra', label: 'Kẹo gậy',
    metric: 'gifts', target: 4, unit: 'quà',
    condition: 'Mở 4 món quà trong phòng',
  }),
  Object.freeze({
    id: 'star-friend', group: 'extra', label: 'Sao ước',
    metric: 'stars', target: 3, unit: 'sao',
    condition: 'Tìm thấy 3 ngôi sao ẩn',
  }),
  Object.freeze({
    id: 'wings', group: 'extra', label: 'Cánh cực quang',
    metric: 'stars', target: 6, unit: 'sao',
    condition: 'Tìm đủ 6 ngôi sao ẩn',
  }),
  Object.freeze({
    id: 'penguin', group: 'extra', label: 'Chim cánh cụt',
    metric: 'snowball', target: 40, unit: 'điểm',
    condition: 'Đạt 40 điểm ném tuyết',
  }),
  Object.freeze({
    id: 'sled', group: 'extra', label: 'Xe trượt tuyết',
    metric: 'snowball', target: 80, unit: 'điểm',
    condition: 'Đạt 80 điểm ném tuyết',
  }),
  Object.freeze({
    id: 'crystal', group: 'extra', label: 'Bông tuyết pha lê',
    metric: 'cards', target: 1, unit: 'card',
    condition: 'Tạo 1 card kỉ niệm',
  }),
  Object.freeze({
    id: 'ribbon', group: 'extra', label: 'Nơ đỏ may mắn',
    metric: 'gifts', target: 3, unit: 'quà',
    condition: 'Mở 3 món quà trong phòng',
  }),
  Object.freeze({
    id: 'candle', group: 'extra', label: 'Nến ấm',
    metric: 'gifts', target: 5, unit: 'quà',
    condition: 'Mở 5 món quà trong phòng',
  }),
  Object.freeze({
    id: 'bell', group: 'extra', label: 'Chuông vàng',
    metric: 'wishes', target: 4, unit: 'lời ước',
    condition: 'Gửi 4 lời ước dưới cực quang',
  }),
  Object.freeze({
    id: 'umbrella', group: 'extra', label: 'Ô tuyết',
    metric: 'wishes', target: 6, unit: 'lời ước',
    condition: 'Gửi 6 lời ước dưới cực quang',
  }),
  Object.freeze({
    id: 'skates', group: 'extra', label: 'Giày trượt băng',
    metric: 'snowball', target: 120, unit: 'điểm',
    condition: 'Đạt 120 điểm ném tuyết',
  }),
  Object.freeze({
    id: 'aurora-fox', group: 'extra', label: 'Cáo cực quang',
    metric: 'snowball', target: 220, unit: 'điểm',
    condition: 'Đạt 220 điểm ném tuyết',
  }),
  Object.freeze({
    id: 'letter', group: 'extra', label: 'Lá thư gửi Tiny',
    metric: 'cards', target: 2, unit: 'card',
    condition: 'Tạo 2 card kỉ niệm',
  }),
  Object.freeze({
    id: 'gift-tower', group: 'extra', label: 'Tháp quà',
    metric: 'cards', target: 3, unit: 'card',
    condition: 'Tạo 3 card kỉ niệm',
  }),
]);

export const UNLOCK_BY_ID = new Map(UNLOCKABLES.map(item => [item.id, item]));
export const UNLOCK_IDS = new Set(UNLOCK_BY_ID.keys());
/* Every milestone decoration is always available — kept as a Set for callers
 * that want a shared read-only collection of all ids. */
export const ALL_UNLOCKED = new Set(UNLOCK_IDS);

export const EMPTY_PROGRESS = Object.freeze({
  gifts: 0, stars: 0, wishes: 0, snowball: 0, cards: 0,
});

function defaultStorage() {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function safeGet(storage, key) {
  try {
    return storage && typeof storage.getItem === 'function' ? storage.getItem(key) : null;
  } catch {
    return null;
  }
}

function parseIntList(raw, limit) {
  if (typeof raw !== 'string' || !raw.trim()) return 0;
  const seen = new Set();
  for (const part of raw.split(',')) {
    if (!/^\d+$/.test(part.trim())) continue;
    const value = Number(part.trim());
    if (Number.isInteger(value) && value >= 0 && value < limit) seen.add(value);
  }
  return seen.size;
}

function parseJsonArray(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function countStars(raw) {
  const seen = new Set();
  for (const value of parseJsonArray(raw)) {
    const n = Number(value);
    if (Number.isInteger(n) && n >= 0 && n < 6) seen.add(n);
  }
  return seen.size;
}

function countWishes(raw) {
  const seen = new Set();
  let count = 0;
  for (const item of parseJsonArray(raw)) {
    const text = typeof item === 'string' ? item : item && typeof item.text === 'string' ? item.text : '';
    const clean = text.trim().slice(0, 80);
    if (!clean) continue;
    const folded = clean.toLocaleLowerCase('vi');
    if (seen.has(folded)) continue;
    seen.add(folded);
    count += 1;
    if (count >= WISH_LIMIT) break;
  }
  return count;
}

function parseScore(raw) {
  if (typeof raw === 'string' && raw.trim()) {
    const value = Number(raw);
    if (Number.isFinite(value) && value > 0) return Math.min(9999, Math.floor(value));
  } else if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return Math.min(9999, Math.floor(raw));
  }
  return 0;
}

function countCards(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return 0;
  try {
    const parsed = JSON.parse(raw);
    const value = parsed && typeof parsed === 'object' ? Number(parsed.cards) : 0;
    return Number.isFinite(value) && value > 0 ? Math.min(9999, Math.floor(value)) : 0;
  } catch {
    return 0;
  }
}

/** Read the five progress metrics from a Storage-like object. */
export function readProgress(storage = defaultStorage()) {
  const giftsRaw = safeGet(storage, GIFTS_KEY) ?? safeGet(storage, LEGACY_GIFTS_KEY) ?? '';
  return {
    gifts: parseIntList(giftsRaw, 6),
    stars: countStars(safeGet(storage, STARS_KEY)),
    wishes: countWishes(safeGet(storage, WISHES_KEY)),
    snowball: parseScore(safeGet(storage, SNOWBALL_KEY)),
    cards: countCards(safeGet(storage, STATS_KEY)),
  };
}

/** Merge two progress snapshots by taking the best value for each metric. */
export function mergeProgress(base, extra) {
  const out = { ...EMPTY_PROGRESS };
  for (const key of Object.keys(EMPTY_PROGRESS)) {
    const a = Number(base && base[key]);
    const b = Number(extra && extra[key]);
    const best = Math.max(Number.isFinite(a) ? a : 0, Number.isFinite(b) ? b : 0);
    out[key] = Math.max(0, Math.min(9999, Math.floor(best)));
  }
  return out;
}

/** Normalize a `noel:progress` event detail into a partial metrics object. */
export function progressFromEvent(detail) {
  const out = {};
  if (!detail || typeof detail !== 'object') return out;
  const map = [
    ['gifts', 'gifts'], ['opened', 'gifts'],
    ['stars', 'stars'], ['wishes', 'wishes'],
    ['snowball', 'snowball'], ['best', 'snowball'],
    ['cards', 'cards'],
  ];
  for (const [source, metric] of map) {
    const value = Number(detail[source]);
    if (Number.isFinite(value) && value >= 0) out[metric] = Math.floor(value);
  }
  return out;
}

/** Milestone states (kept for API compatibility): every decoration is unlocked
 *  regardless of progress; `current`/`value` still mirror the progress metric
 *  so old callers can show milestone info if they want. */
export function unlockStates(progress = EMPTY_PROGRESS) {
  return UNLOCKABLES.map(def => {
    const raw = Number(progress && progress[def.metric]);
    const current = Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
    const value = Math.min(current, def.target);
    return {
      ...def,
      current,
      value,
      unlocked: true,
      remaining: 0,
      progressText: `${value}/${def.target}`,
      shortText: 'Chọn tự do',
      hint: 'Chọn tự do, không cần mở khoá',
    };
  });
}

/** All milestone decoration ids are always unlocked. Returns a fresh Set. */
export function unlockedSet(_progress = EMPTY_PROGRESS) {
  return new Set(UNLOCK_IDS);
}

export function unlockCount(states = UNLOCKABLES) {
  if (!Array.isArray(states)) return UNLOCKABLES.length;
  let count = 0;
  for (const state of states) {
    if (!state) continue;
    /* Raw definitions from UNLOCKABLES carry no `unlocked` flag; they describe
     * the always-unlocked milestone catalogue, so they count as unlocked too. */
    if (state.unlocked === true || (state.unlocked === undefined && UNLOCK_BY_ID.has(state.id))) count += 1;
  }
  return count;
}

export { STATS_KEY as SNOWMAN_STATS_KEY };
