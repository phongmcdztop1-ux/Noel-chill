import assert from 'node:assert/strict';
import { ROOM_MODELS, getModel } from '../assets/room-models.js';
import { createPreset, EDITOR_WIDTH, MAX_ITEMS, sanitizeItems, modelFor } from '../assets/room-decor-state.js';
import { placeModel } from '../assets/room-placement.js';
import { stowFurnishings } from '../assets/room-originals.js';

// Transform all four SVG corners independently of the placement cost function.
function bounds(item) {
  const rug = item.id.startsWith('textiles-rug-');
  const theta = item.rotation * Math.PI / 180;
  const xs = [], ys = [];
  for (const u of [-.5, .5]) for (const v of [-.5, .5]) {
    const x = u * EDITOR_WIDTH * item.scale * (rug ? 1.65 : 1);
    const y = v * EDITOR_WIDTH * item.scale * (rug ? .62 : 1);
    xs.push(item.x + x * Math.cos(theta) - y * Math.sin(theta));
    ys.push(item.y + (x * Math.sin(theta) + y * Math.cos(theta)) * 1.6);
  }
  return { left: Math.min(...xs), top: Math.min(...ys), right: Math.max(...xs), bottom: Math.max(...ys) };
}

function checkBounds(item) {
  const b = bounds(item);
  const detail = JSON.stringify({item, b});
  assert.ok(b.left >= 0 && b.top >= 0 && b.right <= 100 && b.bottom <= 100, detail);
  assert.ok(b.right < 57 || b.left > 78 || b.bottom < 9 || b.top > 42, detail);
  assert.deepEqual(sanitizeItems([item]), [item]);
  return b;
}

for (const model of ROOM_MODELS) {
  const fresh = placeModel(model, []);
  const box = checkBounds(fresh);
  if (model.anchor === 'wall' || model.id === 'furniture-shelf-wall') assert.ok(box.bottom < 53, model.id);
  if (model.anchor === 'floor' && model.id !== 'furniture-shelf-wall') assert.ok(box.bottom >= 70, model.id);
  if (/^lighting-(chandelier|pendant)/.test(model.id)) assert.ok(box.top < 4, model.id);
  if (model.id.startsWith('textiles-rug-')) assert.ok(box.top >= 67, model.id);
  for (const rotation of [-165, -45, 0, 30, 60, 90, 135]) {
    const source = Object.freeze({ ...fresh, x: 99, y: 2, rotation, flip: true, scale: 2.4, layer: 'front' });
    const copy = placeModel(model, Object.freeze([source]), source);
    checkBounds(copy);
    assert.notEqual(copy.uid, source.uid);
    for (const key of ['id', 'rotation', 'flip', 'layer', 'scale']) assert.equal(copy[key], source[key]);
  }
}
console.log('PASS all 220 models and 1540 edge copies at maximum scale: frame, window, wall/floor, styling and v1');

function add(id, draft, source) {
  const previous = structuredClone(draft);
  const item = placeModel(getModel(id), draft, source);
  assert.deepEqual(draft, previous);
  checkBounds(item);
  draft.push(item);
  return item;
}

const scene = [];
const sofa = add('furniture-sofa-velvet', scene);
const table = add('furniture-coffee-table-oak', scene);
const cup = add('decor-floral-tea-set', scene);
assert.equal(cup.x, table.x);
assert.ok(Math.abs(bounds(cup).bottom - table.y) < 1.5 && cup.scale < table.scale && cup.layer === 'front');
const pillow = add('textiles-cushion-knit-cream', scene);
assert.ok(Math.abs(pillow.x - sofa.x) < 1 && Math.abs(pillow.y - sofa.y) < 1 && pillow.layer === 'front');
const spare = add(cup.id, scene, cup);
assert.ok(bounds(spare).left >= bounds(cup).right || bounds(spare).right <= bounds(cup).left);
const secondTable = add('furniture-side-table-drum', scene);
const lamp = add('lighting-table-moon', scene);
assert.equal(lamp.x, secondTable.x);
assert.ok(lamp.y < secondTable.y && lamp.scale < secondTable.scale);
const moved = { ...table, x: 21.2, y: 76.7 };
assert.equal(add('decor-mug-pair', [moved]).x, moved.x);
assert.ok(add('decor-mug-pair', [{ ...moved, rotation: 45 }]).y > moved.y);
const nested = { ...table, id: 'furniture-coffee-table-nesting', flip: true };
assert.ok(add('decor-mug-pair', [nested]).x > nested.x);
console.log('PASS table, cushion, occupied or tilted surfaces, moved and mirrored tables');

for (const aspect of [.91, 1.1, 1.6, 1.86, 2.4, 2.75]) {
  const room = { aspect, floor: 88 };
  const originals = [
    { id:'window', x:35, y:45, w:19, h:31 },
    { id:'tree', x:79, y:60, w:40, h:80, interactive:true },
    { id:'door', x:8, y:65, w:14, h:46, interactive:true },
    { id:'tiny', x:34, y:82, w:9, h:12, interactive:true },
  ].map(o => ({ ...o, selector:'.'+o.id, scale:1, rotation:0 }));
  for (const key of ['cozy','festive','minimal']) {
    const draft=[];
    for(const t of createPreset(key)) {
      const item=placeModel(modelFor(t), draft, null, originals, room, t);
      assert.ok(item && item.x>0 && item.x<100 && item.y>0 && item.y<100);
      assert.ok(item.x<59 || item.y<20 || item.id.startsWith('textiles-rug-'),`${key} ${aspect} ${item.id} hides the tree`);
      draft.push(item);
    }
    assert.equal(draft.at(-1).x,draft.at(-2).x);
    assert.ok(draft.at(-1).y<draft.at(-2).y);
  }
}
console.log('PASS preset tables and tree clearance at six room aspect ratios');

// Wide, narrow and landscape measurements from the real room. A concealed
// wall or seat should take up no space, even if resized to fill the stage.
for (const [aspect,floor,door,tiny,tree] of [
  [1.85,86,[7.6,14],[33.9,7.4],[79.6,38.9]],
  [.91,91,[8.1,15.1],[37.5,14.7],[79.5,41]],
  [2.75,89,[5.8,10.7],[25.3,7.7],[71.1,26.7]],
]) {
  const controls = [door,tiny,tree].map(([x,w],index)=>({
    id:['door','tiny','tree'][index], interactive:true, selector:'.original', x, w,
    y:floor-13, h:26, scale:1, rotation:0,
  }));
  const hidden = stowFurnishings([...controls,{id:'window',selector:'.window',x:40,y:50,w:80,h:100,scale:1,rotation:0}]);
  for (const name of ['cozy','festive','minimal']) {
    const draft=[];
    for (const t of createPreset(name)) {
      const place = originals => placeModel(modelFor(t),draft,null,originals,{aspect,floor},t);
      const item=place(hidden);
      assert.deepEqual({...item,uid:null},{...place(controls),uid:null});
      draft.push(item);
    }
    const seat=draft.find(i=>/^furniture-(sofa|armchair)/.test(i.id));
    const table=draft.at(-2), top=draft.at(-1);
    assert.ok(seat.x>door[0]+door[1]/2 && seat.x<tiny[0]-tiny[1]/2);
    assert.ok(table.x>tiny[0]+tiny[1]/2 && table.x<tree[0]-tree[1]/2);
    assert.equal(top.x,table.x);
    assert.ok(top.y<table.y);
    const cushion=draft.find(i=>i.id.startsWith('textiles-cushion'));
    if (cushion) assert.equal(cushion.x,seat.x);
  }
}
console.log('PASS stowed furnishings reserve no space; seats and tables use opposite sides of Tiny');

for (const name of ['cozy', 'festive', 'minimal']) {
  const draft = createPreset(name);
  const original = structuredClone(draft);
  for (const id of ['decor-wall-clock-oak', 'festive-gift-tower', 'lighting-sconce-candle']) {
    const first = add(id, draft);
    const copy = add(id, draft, first);
    assert.ok(Math.hypot(first.x - copy.x, (first.y - copy.y) / 1.6) >= first.scale * EDITOR_WIDTH * .85, id);
  }
  while (draft.length < MAX_ITEMS) add(ROOM_MODELS[(draft.length * 29) % ROOM_MODELS.length].id, draft);
  assert.deepEqual(draft.slice(0, original.length), original);
  assert.equal(new Set(draft.map(i => `${i.x},${i.y}`)).size, draft.length);
  assert.deepEqual(sanitizeItems({ version: 1, items: draft }), draft);
  console.log('PASS', name, 'preserved, additions and copies to 60 items without coincident centres');
}
