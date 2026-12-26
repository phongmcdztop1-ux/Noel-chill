import assert from 'node:assert/strict';
import { DraftHistory, cloneItems, createPreset, loadRoom, saveItems, ROOM_DECOR_KEY } from '../assets/room-decor-state.js';
import { originalEdits } from '../assets/room-originals.js';

const history = new DraftHistory();
const items = createPreset('cozy');
let state = { draft: cloneItems(items), originals: [{ id: 'chair', x: 50 }], selectedUid: items[3].uid };
assert.equal(history.undo(state), null);
history.record(state);
state.draft[3].x += 1;
state.originals[0].x += 5;
state.draft.reverse();
state.selectedUid = null;
const changed = structuredClone(state);
state = history.undo(state);
assert.deepEqual(state.draft, items);
assert.equal(state.originals[0].x, 50);
assert.equal(state.selectedUid, items[3].uid);
assert.equal(history.canUndo, false);
assert.equal(history.canRedo, true);
state = history.redo(state);
assert.deepEqual(state, changed);
assert.equal(history.redo(state), null);
state = history.undo(state);
history.record(state);
state.draft.length = 0;
assert.equal(history.canRedo, false);
assert.deepEqual(history.undo(state).draft, items);
history.clear();
assert.equal(history.canRedo, false);
assert.equal(history.canUndo, false);

state = { draft: [{ ...items[0], x: 0 }], selectedUid: items[0].uid };
for (let x = 1; x <= 70; x++) {
  history.record(state);
  state.draft[0].x = x;
}
for (let x = 69; x >= 20; x--) {
  state = history.undo(state);
  assert.equal(state.draft[0].x, x);
}
assert.equal(history.undo(state), null);
for (let x = 21; x <= 70; x++) {
  state = history.redo(state);
  assert.equal(state.draft[0].x, x);
}
assert.equal(history.redo(state), null);
console.log('PASS draft history: selection, independent snapshots, order, branching, reset, 50-step limit');

let stored;
Object.defineProperty(globalThis, 'localStorage', { value: {
  getItem(key) { assert.equal(key, ROOM_DECOR_KEY); return stored; },
  setItem(key, value) { assert.equal(key, ROOM_DECOR_KEY); stored = value; },
} });
for (const legacy of [items, { version: 1, items }]) {
  stored = JSON.stringify(legacy);
  assert.deepEqual(loadRoom(), { items, originals: [] });
  assert.equal(stored, JSON.stringify(legacy));
  const originals = originalEdits([{id:'window', x:45, homey:40, y:40, src:'data:image/png,...'},
    {id:'chair',hidden:true}, {id:'tree',x:67,scale:2,hidden:true}]);
  assert.equal(saveItems(loadRoom().items, originals), true);
  assert.deepEqual(JSON.parse(stored), { version:1, items, originals:[{id:'window',x:45},{id:'chair',hidden:true},{id:'tree',x:67}] });
  assert.deepEqual(loadRoom(), { items, originals });
  const previous = stored;
  const write = localStorage.setItem;
  localStorage.setItem = () => { throw new Error('Storage full'); };
  assert.equal(saveItems([], []), false);
  assert.equal(stored, previous);
  localStorage.setItem = write;
}
console.log('PASS both legacy room formats, original edits, unchanged storage on read and rejected save');
