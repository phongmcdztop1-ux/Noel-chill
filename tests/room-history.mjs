import assert from 'node:assert/strict';
import { DraftHistory, cloneItems, createPreset } from '../assets/room-decor-state.js';

const history = new DraftHistory();
const items = createPreset('cozy');
let state = { draft: cloneItems(items), selectedUid: items[3].uid };
assert.equal(history.undo(state), null);
history.record(state);
state.draft[3].x += 1;
state.draft.reverse();
state.selectedUid = null;
const changed = structuredClone(state);
state = history.undo(state);
assert.deepEqual(state.draft, items);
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
