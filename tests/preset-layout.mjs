import assert from 'node:assert/strict';
import { createPreset, EDITOR_WIDTH, modelFor, sanitizeItems } from '../assets/room-decor-state.js';

for (const [name, count] of Object.entries({ cozy: 12, festive: 14, minimal: 7 })) {
  const items = createPreset(name);
  assert.equal(items.length, count);
  assert.equal(new Set(items.map(i => i.id)).size, count);
  assert.deepEqual(sanitizeItems({version: 1, items}), items);
  assert.ok(new Set(items.map(i => i.y)).size >= count - 2);
  const table = items.find(i => i.id.startsWith('furniture-coffee-table-'));
  const top = items.at(-1);
  assert.equal(top.x, table.x);
  assert.ok(top.y < table.y && table.y - top.y <= 6 && top.scale < table.scale);
  assert.equal(top.layer, 'front');
  assert.equal(table.layer, 'front');
  assert.match(items[0].id, /^textiles-rug-/);
  assert.ok(items[0].y > table.y && items[0].layer === 'back');
  // Ignore the rug, tabletop and sofa cushion: each is meant to be layered.
  const separate = items.slice(1, -1).filter(i => !i.id.startsWith('textiles-cushion-'));
  for (const [index, a] of separate.entries()) {
    for (const b of separate.slice(index + 1)) {
      const distance = Math.hypot(a.x - b.x, (a.y - b.y) / 1.6);
      assert.ok(distance >= .8 * EDITOR_WIDTH * Math.min(a.scale, b.scale), `${a.id} overlaps ${b.id}`);
    }
  }
  for (const item of items) {
    const r = EDITOR_WIDTH * item.scale / 2;
    assert.ok(item.x >= r && item.x + r <= 100 && item.y >= r * 1.6 && item.y + r * 1.6 <= 100, item.id);
    if (modelFor(item).anchor === 'wall') {
      assert.ok(item.y < 45 && (item.x + r < 57 || item.x - r > 78), item.id);
    } else if (modelFor(item).anchor === 'floor') {
      assert.ok(item.y + 1.2 * r >= 67, item.id);
    }
  }
  console.log('PASS', name, count, 'items, wall/window, floor, tabletop, depth and persistence');
}
