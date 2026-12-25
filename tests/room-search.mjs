import assert from 'node:assert/strict';
import { ROOM_MODELS, ROOM_CATEGORIES, normalizeSearch } from '../assets/room-models.js';
import { filterModels, recentModelIds } from '../assets/room-decor-state.js';

const ids = (query, category = 'all', recent = []) => filterModels({ query, category, recent }).map(m => m.id);
const catalog = ROOM_MODELS.map(m => m.id);
assert.equal(catalog.length, 220);
assert.deepEqual(ids(' \t\u00a0 '), catalog);
assert.equal(normalizeSearch('  ĐÈN   đỎ\t\n  '), 'den do');
for (const { id } of ROOM_CATEGORIES) assert.equal(ids('', id).length, 44);
for (const model of ROOM_MODELS) {
  const matches = ids(model.name);
  assert.ok(matches.includes(model.id), model.name);
  assert.deepEqual(ids(model.name.toUpperCase().normalize('NFD')), matches);
  assert.deepEqual(ids(normalizeSearch(model.name).replaceAll(' ', '   ')), matches);
  assert.ok(ids(model.id).includes(model.id));
}
const lamp = 'lighting-table-moon';
const pine = 'festive-mini-pine';
assert.deepEqual(ids(' ĐÈN  mặt   TRĂNG ', 'lighting'), [lamp]);
assert.deepEqual(ids('trang den mat', 'lighting'), [lamp]);
assert.deepEqual(ids('den mat trang', 'festive'), []);
assert.deepEqual(ids('mini NOEL thong'), [pine]);
assert.deepEqual(ids('den khongtimthayxyz'), []);
assert.deepEqual(ids('[]*'), []);
const recent = recentModelIds([lamp, pine, 'missing', null, lamp]);
assert.deepEqual(recent, [lamp, pine]);
assert.deepEqual(ids('', 'recent', recent), [lamp, pine]);
assert.deepEqual(ids('cây   thông', 'recent', recent), [pine]);
assert.deepEqual(ids('', 'recent'), []);
assert.deepEqual(recentModelIds(catalog), catalog.slice(0, 8));
assert.deepEqual(ids(''), catalog);
console.log('PASS 220 Vietnamese names, NFC/NFD, đ/Đ, spacing, tags, categories, recent order, deduplication and limit');
