import furniture from './models-furniture.js';
import lighting from './models-lighting.js';
import textiles from './models-textiles.js';
import decor from './models-decor.js';
import festive from './models-festive.js';

export const ROOM_CATEGORIES = [
  { id: 'furniture', label: 'Nội thất', icon: '🛋' },
  { id: 'lighting', label: 'Ánh sáng', icon: '🕯' },
  { id: 'textiles', label: 'Dệt may', icon: '🧣' },
  { id: 'decor', label: 'Đồ trang trí', icon: '🪴' },
  { id: 'festive', label: 'Lễ hội', icon: '🎄' },
];

/** Every catalog item is an original, self-contained inline SVG authored for Noël. */
export const ROOM_MODELS = [...furniture, ...lighting, ...textiles, ...decor, ...festive];

export const MODEL_BY_ID = new Map(ROOM_MODELS.map(item => [item.id, item]));

export function getModel(id) {
  return MODEL_BY_ID.get(id) || null;
}

export function normalizeSearch(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/\s+/gu, ' ')
    .trim();
}
