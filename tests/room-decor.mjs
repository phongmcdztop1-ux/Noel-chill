import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { launch, delay } from './cdp.mjs';
import { finishStory } from './story.mjs';

const out = './artifacts';
mkdirSync(out, { recursive: true });
const api = await launch();
const checks = [];
const KEY = 'noel-room-decor-v1';
const dec = expr => `(() => { const d = document.querySelector('room-decorator'); return ${expr}; })()`;

async function shortcut(key, modifiers = 2) {
  const code = `Key${key.toUpperCase()}`;
  for (const type of ['keyDown', 'keyUp']) {
    await api.send('Input.dispatchKeyEvent', { type, key, code, modifiers, windowsVirtualKeyCode: key.toUpperCase().charCodeAt(0) });
  }
}

async function enterRoom() {
  await finishStory(api);
  const gift = await api.center('#open-gift');
  await api.mouse('mousePressed', gift.x, gift.y, { button: 'left', clickCount: 1 });
  await delay(1750);
  await api.mouse('mouseReleased', gift.x, gift.y, { button: 'left', clickCount: 1 });
  await api.until('!!document.querySelector("#room") && !!document.querySelector("#decor-room-open")', 12000);
  await delay(220);
}

async function reloadRoom() {
  await api.reload();
  await api.until('document.documentElement.dataset.appReady === "true"', 20000);
  await enterRoom();
}

async function openEditor() {
  await api.click('#decor-room-open');
  await api.until('document.getElementById("room-decor-dialog")?.open === true', 6000);
  // Measure the settled dialog, not a mid-entrance transform that is briefly
  // scaled/translated beyond the viewport.
  await api.eval(`(async () => { const d = document.getElementById('room-decor-dialog'); await Promise.all(d.getAnimations({ subtree: false }).map(a => a.finished.catch(() => {}))); })()`);
  await delay(80);
}

async function check(name, expression, timeout = 8000) {
  const started = Date.now();
  let ok = false;
  while (Date.now() - started < timeout) {
    try { if (await api.eval(expression)) { ok = true; break; } } catch { /* still settling */ }
    await delay(90);
  }
  assert.ok(ok, name);
  checks.push(name);
  console.log('PASS', name);
}

try {
  await api.viewport(1440, 900);
  await api.goto(process.env.NOEL_URL || 'http://127.0.0.1:8081/');
  await api.until('document.documentElement.dataset.appReady === "true"', 20000);
  await api.eval(`localStorage.removeItem(${JSON.stringify(KEY)})`);
  await reloadRoom();

  await check('Room keeps the tree button and adds a 44px decorator door button', `(() => { const d = document.getElementById('decor-room-open'), t = document.getElementById('decor-open'), live = document.getElementById('room-decor-live'); if (!d || !t || !live) return false; const r = d.getBoundingClientRect(); return r.width >= 44 && r.height >= 44 && !document.querySelector('#room-decor-live .room-decor-live-item') && live.dataset.count === '0' && !!document.querySelector('room-decorator'); })()`);
  await check('Live decor layer stays behind room content and ignores pointers', `(() => { const live = document.getElementById('room-decor-live'); if (!live) return false; const s = getComputedStyle(live); const z = Number(s.zIndex); const content = document.querySelector('.room-content') || document.querySelector('.room-heading'); const cz = content ? Number(getComputedStyle(content).zIndex) : NaN; return (s.pointerEvents === 'none' || Number(s.opacity) === 0) && (s.zIndex === 'auto' || Number.isNaN(z) || Number.isNaN(cz) || z <= cz); })()`);

  await openEditor();
  await check('Decorator opens with 220 models, all, recent and five categories', dec(`d.dialog.open && d.dialog.dataset.ready === '1' && d.querySelectorAll('.room-decor-model').length === 220 && d.querySelectorAll('.room-decor-cat').length === 7 && ['all','recent','furniture','lighting','textiles','decor','festive'].every(id => d.chips.some(c => c.dataset.category === id)) && d.countEl.textContent.includes('220') && d.gridEl.querySelectorAll('svg').length === 220`));
  await check('Catalog model cards are real 44px+ buttons with names and inline SVG art', dec(`(() => { const b = [...d.querySelectorAll('.room-decor-model')]; const sizes = b.map(x => x.getBoundingClientRect()); return b.every((x, i) => x.tagName === 'BUTTON' && x.querySelector('svg') && x.querySelector('.room-decor-model-name').textContent.trim().length >= 2 && sizes[i].width >= 44 && sizes[i].height >= 44) && new Set(b.map(x => x.dataset.modelId)).size === 220; })()`));
  await check('Catalog has no interactive or external content inside its SVG art', dec(`(() => { const svgs = [...d.querySelectorAll('.room-decor-model svg')]; return svgs.every(s => !s.querySelector('script,foreignObject,image,a[href],use[href^="http"]') && ![...s.querySelectorAll('*')].some(n => [...n.attributes].some(a => /^on/i.test(a.name) || /^https?:/i.test(a.value) && a.name !== 'xmlns'))); })()`));
  await api.shot(`${out}/room-decor-desktop.png`);

  // Filtering and search
  const recentSelector = '.room-decor-cat[data-category="recent"]';
  const search = '#room-decor-search';
  const visibleIds = `[...d.gridEl.querySelectorAll('.room-decor-model:not([hidden])')].map(b => b.dataset.modelId)`;
  const lamp = 'lighting-table-moon', pine = 'festive-mini-pine';
  await api.click(recentSelector);
  await check('Empty recent category shows how to use it', dec(`!d.emptyEl.hidden && d.emptyEl.textContent.includes('Tất cả') && !${visibleIds}.length`));
  await api.click('.room-decor-cat[data-category="all"]');
  for (const [query, id] of [['  ĐÈN  mặt  TRĂNG  '.normalize('NFD'), lamp], ['mini   cay thong', pine]]) {
    await api.fill(search, query);
    await check(`Vietnamese search selects only ${id}`, dec(`${visibleIds}.join() === '${id}' && d.countEl.textContent === '1 / 220 mẫu'`));
    await api.click(`.room-decor-model[data-model-id="${id}"]`);
  }
  await api.click(recentSelector);
  await check('Recent respects the active query', dec(`${visibleIds}.join() === '${pine}' && d.searchEl.value === 'mini   cay thong'`));
  await api.fill(search, ' ');
  await check('Recent starts with the last item used', dec(`${visibleIds}.join() === '${pine},${lamp}'`));
  await api.click(`.room-decor-model[data-model-id="${lamp}"]`);
  await check('Reusing a model moves it to the front without losing focus or duplicating cards', dec(`${visibleIds}.join() === '${lamp},${pine}' && document.activeElement === d.gridEl.firstElementChild && d.draft.length === 3 && d.modelButtons.size === 220`));
  await api.fill(search, 'private-query-check-482');
  await api.click('#room-decor-close');
  await check('Closing drops the query and the unsaved draft without writing browser storage', dec(`!d.searchEl.value && !d.draft.length && !localStorage.getItem('${KEY}') && !JSON.stringify([localStorage,sessionStorage]).includes('private-query-check-482')`));
  await openEditor();
  await check('Catalog returns to original DOM order and keeps recent IDs in memory', dec(`d.category === 'all' && d.recent.join() === '${lamp},${pine}' && ${visibleIds}.join() === [...d.byId.keys()].join()`));
  await api.click('.room-decor-cat[data-category="festive"]');
  await check('Category chip filters to 44 festive models', dec(`(() => { const vis = [...d.querySelectorAll('.room-decor-model')].filter(x => !x.hidden); return vis.length === 44 && vis.every(x => d.byId.get(x.dataset.modelId).category === 'festive') && d.querySelector('.room-decor-cat[data-category="festive"]').getAttribute('aria-pressed') === 'true' && document.getElementById('room-decor-model-count').textContent.includes('44 / 220'); })()`));
  await api.eval(`(() => { const s = document.getElementById('room-decor-search'); s.value = 'thông'; s.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  const searchCount = await api.eval(dec(`[...d.querySelectorAll('.room-decor-model')].filter(x => !x.hidden).length`));
  assert.ok(searchCount > 0 && searchCount < 44, `search narrowed to ${searchCount}`);
  await check('Search narrows the catalog and reports the matching count', dec(`(() => { const vis = [...d.querySelectorAll('.room-decor-model')].filter(x => !x.hidden); return vis.length === ${searchCount} && vis.every(x => x.querySelector('.room-decor-model-name')) && document.getElementById('room-decor-model-count').textContent === '${searchCount} / 220 mẫu'; })()`));
  checks.push(`Search for “thông” inside festive returns ${searchCount} models`);
  console.log('PASS', checks.at(-1));
  await api.eval(`(() => { const s = document.getElementById('room-decor-search'); s.value = 'zzzz không có'; s.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await check('Empty search result explains itself without hiding the dialog', dec(`(() => { const vis = [...d.querySelectorAll('.room-decor-model')].filter(x => !x.hidden); const empty = document.getElementById('room-decor-catalog-empty'); return vis.length === 0 && !empty.hidden && empty.offsetParent !== null && d.dialog.open; })()`));
  await api.eval(`(() => { const s = document.getElementById('room-decor-search'); s.value = ''; s.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('.room-decor-cat[data-category="all"]').click(); })()`);
  await check('Clearing search and category restores all 220 models', dec(`[...d.querySelectorAll('.room-decor-model')].filter(x => !x.hidden).length === 220 && d.querySelector('.room-decor-cat[data-category="all"]').getAttribute('aria-pressed') === 'true'`));

  // Add, select, tools
  await check('New draft has empty history', dec(`d.undoBtn.disabled && d.redoBtn.disabled`));
  await api.click('.room-decor-model[data-model-id]');
  await check('Clicking a model places it in the draft stage and selects it', dec(`d.draft.length === 1 && d.dialog.dataset.items === '1' && document.getElementById('room-decor-placed').textContent.includes('1 món') && !!d.querySelector('.room-decor-placed-item.is-selected') && document.getElementById('room-decor-selected-name').textContent === d.byId.get(d.draft[0].id).name && !document.getElementById('room-decor-scale-up').disabled`));
  await check('Placed item is a 44px+ button showing the model art inside the room canvas', dec(`(() => { const el = d.querySelector('.room-decor-placed-item.is-selected'); const r = el.getBoundingClientRect(), c = d.canvasEl.getBoundingClientRect(); return el.tagName === 'BUTTON' && el.querySelector('svg') && r.width >= 44 && r.height >= 44 && r.left >= c.left - 2 && r.right <= c.right + 2 && r.top >= c.top - 2 && r.bottom <= c.bottom + 2; })()`));
  const itemSize = await api.eval(dec(`(() => { const el = d.querySelector('.room-decor-placed-item.is-selected'); const r = el.getBoundingClientRect(); return { w: r.width, h: r.height }; })()`));

  await api.click('#room-decor-scale-up');
  await check('Scale tool grows the sofa by 0.12 from its initial room scale', dec(`Math.abs(d.draft[0].scale - 2.17) < 0.001 && d.querySelector('.room-decor-placed-item.is-selected').getBoundingClientRect().width > ${itemSize.w + 1}`));
  await api.click('#room-decor-rotate-right');
  await check('Rotate tool turns the selected item by 15°', dec(`d.draft[0].rotation === 15 && d.querySelector('.room-decor-placed-item.is-selected').style.transform.includes('rotate(15deg)')`));
  await api.click('#room-decor-flip');
  await check('Flip tool mirrors the item', dec(`d.draft[0].flip === true && d.querySelector('.room-decor-placed-item.is-selected').style.transform.includes('scaleX(-1)')`));
  const layerBefore = await api.eval(dec(`d.draft[0].layer`));
  await api.click('#room-decor-layer');
  await check('Layer tool switches the item between back and front', dec(`d.draft[0].layer === '${layerBefore === 'front' ? 'back' : 'front'}' && d.querySelector('.room-decor-placed-item.is-selected').style.zIndex === '${layerBefore === 'front' ? 10 : 30}'`));

  // Drag
  const before = await api.eval(dec(`({ x: d.draft[0].x, y: d.draft[0].y })`));
  const box = await api.eval(dec(`(() => { const r = d.querySelector('.room-decor-placed-item.is-selected').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`));
  await api.mouse('mouseMoved', box.x, box.y);
  await api.mouse('mousePressed', box.x, box.y, { button: 'left', clickCount: 1, buttons: 1 });
  await api.mouse('mouseMoved', box.x + 46, box.y + 24, { buttons: 1 });
  await delay(60);
  await api.mouse('mouseMoved', box.x + 92, box.y + 48, { buttons: 1 });
  await delay(60);
  await api.mouse('mouseReleased', box.x + 92, box.y + 48, { button: 'left', clickCount: 1 });
  await delay(80);
  const after = await api.eval(dec(`({ x: d.draft[0].x, y: d.draft[0].y, drag: d.drag })`));
  assert.ok(Math.abs(after.x - before.x) > 3 && Math.abs(after.y - before.y) > 1.5 && after.drag === null, `drag ${JSON.stringify({ before, after })}`);
  checks.push(`Pointer drag moves the placed item and releases cleanly (${before.x},${before.y} → ${after.x},${after.y})`);
  console.log('PASS', checks.at(-1));

  // Keyboard on stage
  await shortcut('z');
  await check('One Ctrl+Z restores the whole drag and keeps keyboard focus on the stage', dec(`d.getSelected()?.x === ${before.x} && d.getSelected().y === ${before.y} && d.canvasEl.contains(document.activeElement) && !d.redoBtn.disabled`));
  await shortcut('Z', 10);
  await check('Ctrl+Shift+Z restores the final drop point', dec(`d.getSelected()?.x === ${after.x} && d.getSelected().y === ${after.y} && d.redoBtn.disabled`));
  await api.fill('#room-decor-search', 'thông');
  await shortcut('z');
  await check('Text undo belongs to the search field', dec(`d.searchEl.value === '' && d.getSelected()?.x === ${after.x} && d.redoBtn.disabled`));
  const kbBefore = await api.eval(dec(`({ x: d.draft[0].x, y: d.draft[0].y, s: d.draft[0].scale, r: d.draft[0].rotation })`));
  await api.eval(dec(`(() => { const b = d.querySelector('.room-decor-placed-item.is-selected'); b.focus(); b.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true })); b.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', shiftKey: true, bubbles: true, cancelable: true })); b.dispatchEvent(new KeyboardEvent('keydown', { key: '+', bubbles: true, cancelable: true })); b.dispatchEvent(new KeyboardEvent('keydown', { key: '[', bubbles: true, cancelable: true })); })()`));
  await check('Keyboard arrows, Shift+arrow, + and [ nudge, resize and rotate the selection', dec(`(() => { const i = d.draft[0]; return Math.abs(i.x - (${kbBefore.x} - 1)) < 0.001 && Math.abs(i.y - (${kbBefore.y} - 3)) < 0.001 && Math.abs(i.scale - (${kbBefore.s} + 0.12)) < 0.001 && i.rotation === ${kbBefore.r} - 15; })()`));

  // Duplicate, delete
  const movedSofa = await api.eval(dec('d.getSelected()'));
  await api.click('#room-decor-duplicate');
  await check('Duplicate adds a selected copy and Delete removes it', dec(`d.draft.length === 2 && d.selectedUid === d.draft[1].uid && d.querySelectorAll('.room-decor-placed-item').length === 2`));
  assert.deepEqual(await api.eval(dec('d.draft[0]')), movedSofa);
  await check('Duplicate preserves the moved original and keeps its style in a separate spot', dec(`(() => {
    const [a,b] = d.draft;
    const [first,copy] = [...d.itemsEl.querySelectorAll('svg')].map(el => el.getBoundingClientRect());
    return a.uid !== b.uid && ['scale','rotation','layer','flip'].every(key => a[key] === b[key]) &&
      (copy.right <= first.left || copy.left >= first.right || copy.bottom <= first.top || copy.top >= first.bottom);
  })()`));
  await api.click('#room-decor-delete');
  await check('Delete tool removes the selected item and disables selection tools', dec(`d.draft.length === 1 && d.selectedUid === null && document.getElementById('room-decor-scale-up').disabled && document.getElementById('room-decor-delete').disabled && d.querySelectorAll('.room-decor-placed-item.is-selected').length === 0`));

  // Presets and clear
  await api.click('#room-decor-undo');
  await check('Undoing delete restores the selected duplicate', dec(`d.draft.length === 2 && d.selectedUid === d.draft[1].uid && !d.redoBtn.disabled`));
  await shortcut('y');
  await check('Ctrl+Y redoes deletion', dec(`d.draft.length === 1 && !d.selectedUid && d.redoBtn.disabled`));
  await api.click('.room-decor-preset[data-preset="cozy"]');
  await check('Cozy preset lays out 12 distinct models on the stage', dec(`d.draft.length === 12 && new Set(d.draft.map(i => i.id)).size === 12 && d.dialog.dataset.items === '12' && d.querySelectorAll('.room-decor-placed-item').length === 12 && document.getElementById('room-decor-status').textContent.includes('Ấm cúng')`));
  await check('Preset items remain inside the stage bounds and do not overlap completely', dec(`(() => { const items = [...d.querySelectorAll('.room-decor-placed-item')]; const c = d.canvasEl.getBoundingClientRect(); return items.every(el => { const r = el.getBoundingClientRect(); return r.left >= c.left - 4 && r.right <= c.right + 4 && r.top >= c.top - 4 && r.bottom <= c.bottom + 4; }) && new Set(items.map(el => el.style.left + '|' + el.style.top)).size === 12; })()`));
  await api.shot(`${out}/room-decor-preset.png`);

  // Save cozy preset → live layer
  const cozy = await api.eval(dec('d.draft'));
  await api.click('#room-decor-undo');
  await check('Undoing a preset restores the previous draft without persisting', dec(`d.draft.length === 1 && d.saved.length === 0 && localStorage.getItem('${KEY}') === null`));
  await api.click('#room-decor-redo');
  assert.deepEqual(await api.eval(dec('d.draft')), cozy);
  await api.click('#room-decor-save');
  await check('Save closes the dialog and applies the 12 saved items to the room behind it', `(() => { const d = document.querySelector('room-decorator'); const saved = JSON.parse(localStorage.getItem(${JSON.stringify(KEY)})); const live = [...document.querySelectorAll('#room-decor-live .room-decor-live-item')]; return d.dialog.open === false && saved.version === 1 && saved.items.length === 12 && live.length === 12 && document.getElementById('room-decor-live').dataset.count === '12' && live.every(el => el.dataset.itemId && el.querySelector('svg') && getComputedStyle(el).position === 'absolute'); })()`);
  await check('Saved live items are decorative only and never block the room controls', `(() => { const live = document.getElementById('room-decor-live'); return getComputedStyle(live).pointerEvents === 'none' && [...live.children].every(el => el.getAttribute('aria-hidden') === 'true' && getComputedStyle(el).pointerEvents === 'none') && !!document.getElementById('decor-room-open') && !!document.getElementById('open-outdoor'); })()`);
  await api.shot(`${out}/room-decor-live.png`);

  // Reopen: draft starts from saved; clear + minimal preset + blocked storage
  await openEditor();
  await check('Reopening the editor loads the saved 12 items as the draft', dec(`d.draft.length === 12 && d.selectedUid === null && d.dialog.dataset.items === '12' && d.querySelectorAll('.room-decor-placed-item').length === 12`));
  await check('Saving discards history', dec('d.undoBtn.disabled && d.redoBtn.disabled'));
  await api.click('#room-decor-clear');
  await check('Clear removes every draft item and disables Clear', dec(`d.draft.length === 0 && document.getElementById('room-decor-clear').disabled && d.querySelectorAll('.room-decor-placed-item').length === 0 && d.dialog.dataset.items === '0'`));
  await api.click('#room-decor-undo');
  await check('Undoing Clear restores the saved layout as a single step', dec(`JSON.stringify(d.draft) === JSON.stringify(d.saved) && d.undoBtn.disabled && !d.redoBtn.disabled`));
  await api.click('.room-decor-preset[data-preset="minimal"]');
  await check('A new edit drops the redo branch', dec('d.redoBtn.disabled'));
  await check('Minimal preset lays out 7 models', dec(`d.draft.length === 7 && new Set(d.draft.map(i => i.id)).size === 7 && document.getElementById('room-decor-status').textContent.includes('Tối giản')`));

  // Close without saving discards draft
  await api.click('#room-decor-close');
  await check('Closing without saving discards the draft and keeps the saved room', dec(`!d.dialog.open && d.draft.length === 12 && document.querySelectorAll('#room-decor-live .room-decor-live-item').length === 12 && JSON.parse(localStorage.getItem(${JSON.stringify(KEY)})).items.length === 12`));

  // Persistence across reload
  await reloadRoom();
  await check('Saved layout survives a full page reload', `document.querySelectorAll('#room-decor-live .room-decor-live-item').length === 12 && document.getElementById('room-decor-live').dataset.count === '12'`);

  // Blocked storage honesty
  await openEditor();
  await api.click(recentSelector);
  await check('Reload derives up to eight recent cards from saved v1 items', dec(`${visibleIds}.length === 8 && ${visibleIds}.join() === d.saved.slice(-8).reverse().map(i => i.id).join()`));
  await api.eval(`window.__decorSetItem = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === ${JSON.stringify(KEY)}) throw new DOMException('blocked', 'SecurityError'); return window.__decorSetItem.call(this, k, v); };`);
  await api.click('.room-decor-preset[data-preset="festive"]');
  await api.click('#room-decor-save');
  await check('Blocked storage still applies the 14-item festive layout for this visit and says so', `(() => { const d = document.querySelector('room-decorator'); return !d.dialog.open && d.dialog.dataset.stored === '0' && d.saved.length === 14 && document.querySelectorAll('#room-decor-live .room-decor-live-item').length === 14 && JSON.parse(localStorage.getItem(${JSON.stringify(KEY)})).items.length === 12 && document.getElementById('room-decor-storage-note').textContent.includes('chặn lưu') && document.getElementById('room-decor-storage-note').textContent.includes('chỉ giữ trong lần xem này'); })()`);
  await check('After closing, a visible room status warns that the layout is temporary', `(() => {
    const status = [...document.querySelectorAll('[role="status"]')].find(el => el.innerText.includes('chỉ giữ trong lần xem này') && el.getClientRects().length);
    if (!status) return false;
    const r = status.getBoundingClientRect(), style = getComputedStyle(status);
    return style.visibility === 'visible' && +style.opacity > .9 && r.top >= 0 && r.left >= 0 &&
      r.bottom <= innerHeight && r.right <= innerWidth && document.activeElement.id === 'decor-room-open';
  })()`, 3000);
  await openEditor();
  await check('Editor reopens on the session-only draft after blocked storage', dec(`d.dialog.open && d.draft.length === 14 && document.getElementById('room-decor-placed').textContent.includes('14 món')`));
  await check('Reopened editor keeps the storage warning visible until a successful save', dec(`d.storageNoteEl.innerText.includes('chặn lưu') && d.storageNoteEl.offsetWidth > 1`));
  await api.eval(`Storage.prototype.setItem = window.__decorSetItem; delete window.__decorSetItem;`);
  await api.click('#room-decor-save');
  await check('Retry writes the session layout to v1 storage', dec(`!d.dialog.open && d.dialog.dataset.stored === '1' && JSON.parse(localStorage.getItem(${JSON.stringify(KEY)})).items.length === 14`));
  await openEditor();
  await check('Successful retry removes the warning', dec(`!d.storageNoteEl.innerText.includes('chặn lưu') && !d.warningEl.getClientRects().length`));
  await api.click('#room-decor-close');

  // Corrupt and hostile stored data
  await api.eval(`localStorage.setItem(${JSON.stringify(KEY)}, '{not json')`);
  await reloadRoom();
  await check('Corrupt saved layout falls back to an empty room decor layer', `document.querySelectorAll('#room-decor-live .room-decor-live-item').length === 0 && document.getElementById('room-decor-live').dataset.count === '0'`);
  await openEditor();
  await check('Editor opens cleanly after corrupt data', dec(`d.dialog.open && d.draft.length === 0`));
  await api.click('#room-decor-close');

  const firstModel = await api.eval(dec(`d.byId.keys().next().value`));
  const hostile = JSON.stringify({ version: 1, items: [
    { id: 'not-a-real-model', x: 10, y: 10 },
    null, 42, { id: '../../etc', x: 1 },
    { uid: 'ok-1', id: firstModel, x: 999, y: -50, scale: 99, rotation: 725, flip: true, layer: 'front' },
    { uid: 'ok-1', id: firstModel, x: 'abc', y: 50, scale: 'x', rotation: 'x', layer: 'weird' },
  ] });
  await api.eval(`localStorage.setItem(${JSON.stringify(KEY)}, ${JSON.stringify(hostile)})`);
  await reloadRoom();
  const sanitized = await api.eval(`(() => { const items = [...document.querySelectorAll('#room-decor-live .room-decor-live-item')]; const styles = items.map(el => ({ left: el.style.left, top: el.style.top, width: el.style.width, zIndex: el.style.zIndex, transform: el.style.transform, id: el.dataset.itemId })); const d = document.querySelector('room-decorator'); return { count: items.length, styles, saved: d.saved, draft: d.draft }; })()`);
  assert.equal(sanitized.count, 2, JSON.stringify(sanitized));
  assert.deepEqual(sanitized.styles[0], { left: '100%', top: '0%', width: '15.36%', zIndex: '30', transform: 'translate(-50%, -50%) rotate(5deg) scaleX(-1)', id: firstModel });
  assert.equal(sanitized.styles[1].left, '50%');
  assert.equal(sanitized.styles[1].top, '50%');
  assert.ok(sanitized.saved.every(i => i.id === firstModel));
  assert.ok(sanitized.styles.every(s => !/url\(|javascript:/i.test(s.transform + s.id)));
  checks.push('Hostile/corrupt stored layouts are sanitized: unknown ids dropped, coordinates and scale clamped, duplicate uids fixed');
  console.log('PASS', checks.at(-1));

  // Remove the hostile layout for responsive passes
  await api.eval(`localStorage.removeItem(${JSON.stringify(KEY)})`);
  await reloadRoom();

  // Responsive dialog
  for (const [width, height] of [[1440, 900], [1024, 768], [768, 1024], [390, 844], [320, 568], [844, 390]]) {
    await api.viewport(width, height, width < 600);
    await delay(180);
    await openEditor();
    // The last viewport may have left the scrollable panel at its presets.
    await api.eval(`document.querySelector('.room-decor-model:not([hidden])').scrollIntoView({ block: 'center', behavior: 'instant' })`);
    const metrics = await api.eval(`(() => { const dlg = document.getElementById('room-decor-dialog'); const r = dlg.getBoundingClientRect(); const save = document.getElementById('room-decor-save').getBoundingClientRect(); const close = document.getElementById('room-decor-close').getBoundingClientRect(); const stage = document.querySelector('.room-decor-canvas').getBoundingClientRect(); const hint = document.querySelector('.room-decor-hint'); const model = document.querySelector('.room-decor-model:not([hidden])'); const m = model ? model.getBoundingClientRect() : null; dlg.querySelector('#room-decor-search').scrollIntoView({ block: 'nearest' }); const search = dlg.querySelector('#room-decor-search').getBoundingClientRect(); const cat = dlg.querySelector('.room-decor-cat').getBoundingClientRect(); const inside = box => box.left >= r.left - 1 && box.right <= r.right + 1 && box.top >= r.top - 1 && box.bottom <= r.bottom + 1; const scroller = [...dlg.querySelectorAll('*')].some(el => { const s = getComputedStyle(el); return /(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 2; }); return { open: dlg.open, r: { l: r.left, t: r.top, w: r.width, h: r.height, right: r.right, bottom: r.bottom }, vw: innerWidth, vh: innerHeight, docW: document.documentElement.scrollWidth, inViewport: r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1, save: inside(save), close: inside(close), stageW: stage.width, stageH: stage.height, model: m ? { w: m.width, h: m.height, inside: inside(m) } : null, search: inside(search), cat: inside(cat), scroller }; })()`);
    assert.ok(metrics.open && metrics.inViewport, `dialog fits ${width}×${height}: ${JSON.stringify(metrics)}`);
    assert.ok(metrics.docW <= width + 1, `no page overflow at ${width}×${height}: ${metrics.docW}`);
    assert.ok(metrics.save && metrics.close && metrics.search && metrics.cat, `key controls inside dialog at ${width}×${height}: ${JSON.stringify(metrics)}`);
    assert.ok(metrics.stageW >= 200 && metrics.stageH >= 120, `stage has usable size at ${width}×${height}: ${metrics.stageW}×${metrics.stageH}`);
    assert.ok(metrics.model && metrics.model.w >= 44 && metrics.model.h >= 44 && metrics.model.inside, `catalog card fits and is 44px+ at ${width}×${height}: ${JSON.stringify(metrics.model)}`);
    assert.ok(metrics.scroller, `dialog has a scrollable area at ${width}×${height}`);
    assert.ok(await api.eval(dec(`[d.undoBtn, d.redoBtn].every(b => {
      const r = b.getBoundingClientRect();
      return b.disabled && r.width >= 44 && r.height >= 44 && document.elementFromPoint(r.x + r.width/2, r.y + r.height/2)?.closest('button') === b;
    })`)), `history controls fit and reset at ${width}×${height}`);
    checks.push(`Decorator dialog fits ${width}×${height} with accessible controls and a ${Math.round(metrics.stageW)}×${Math.round(metrics.stageH)} stage`);
    console.log('PASS', checks.at(-1));
    if (width <= 390 || height <= 390) await api.shot(`${out}/room-decor-${width}x${height}.png`);
    // Ensure adding by tap works on this viewport.
    await api.eval(`document.querySelector('.room-decor-cat[data-category="all"]').click()`);
    await api.click('.room-decor-model:not([hidden])');
    assert.ok(await api.eval(dec(`d.draft.length === 1 && !!d.querySelector('.room-decor-placed-item.is-selected')`)), `add model at ${width}×${height}`);
    if (width <= 390 || height <= 390) {
      await api.click(recentSelector);
      await check(`Recent cards are reachable at ${width}×${height}`, dec(`d.category === 'recent' && ${visibleIds}[0] === d.draft[0].id && d.gridEl.clientHeight >= 44 && d.gridEl.scrollTop === 0`));
    }
    await api.click('.room-decor-cat[data-category="all"]');
    for (const id of ['furniture-coffee-table-oak','decor-floral-tea-set','textiles-cushion-knit-cream',
      'decor-picture-frame-winter','lighting-pendant-bell','lighting-floor-reading','textiles-rug-braided-round']) {
      await api.click(`.room-decor-model[data-model-id="${id}"]`);
    }
    const geometry = await api.eval(dec(`(() => {
      const frame = d.itemsEl.getBoundingClientRect();
      const windowStyle = getComputedStyle(d.canvasEl, '::before');
      const left = frame.x + parseFloat(windowStyle.left), top = frame.y + parseFloat(windowStyle.top);
      const right = left + parseFloat(windowStyle.width), bottom = top + parseFloat(windowStyle.height);
      const floor = frame.y + .67 * frame.height;
      const shapes = [...d.itemsEl.children].map(el => el.querySelector('svg').getBoundingClientRect());
      const [rug,seat,table,tea,cushion,art,pendant,light] = shapes;
      const cx = r => r.x + r.width/2, cy = r => r.y + r.height/2;
      return {
        inside: shapes.length === 8 && shapes.every(r => r.width > 0 && r.left >= frame.left && r.right <= frame.right && r.top >= frame.top && r.bottom <= frame.bottom),
        window: right > left && bottom > top && shapes.every(r => r.right < left || r.left > right || r.bottom < top || r.top > bottom),
        grounded: [seat,table,light].every(r => r.bottom > floor) && rug.top >= floor && rug.width > seat.width,
        wall: art.bottom < floor && pendant.top < art.top,
        table: Math.abs(cx(tea) - cx(table)) < 1 && Math.abs(tea.bottom - cy(table)) < table.height * .14 && tea.width < table.width,
        cushion: Math.abs(cx(cushion) - cx(seat)) < 1 && Math.abs(cy(cushion) - cy(seat)) < seat.height * .1,
        selected: d.draft[0].uid === d.selectedUid && d.draft[0].id.startsWith('textiles-rug-') && d.draft[0].layer === 'back',
      };
    })()`));
    assert.ok(Object.values(geometry).every(Boolean), `automatic placement ${width}×${height}: ${JSON.stringify(geometry)}`);
    checks.push(`Added artwork clears the actual window and frame with layered floor, table and sofa at ${width}×${height}`);
    console.log('PASS', checks.at(-1));
    for (const name of ['cozy', 'festive', 'minimal']) {
      await api.click(`.room-decor-preset[data-preset="${name}"]`);
      const layout = await api.eval(dec(`(() => {
        const frame = d.canvasEl.getBoundingClientRect();
        const shapes = [...d.querySelectorAll('.room-decor-placed-item > svg')].map(el => el.getBoundingClientRect());
        const table = shapes.at(-2), top = shapes.at(-1);
        return {
          inside: shapes.every(r => r.width > 0 && r.left >= frame.left && r.right <= frame.right && r.top >= frame.top && r.bottom <= frame.bottom),
          onTable: top.width < table.width && Math.abs(top.x + top.width/2 - table.x - table.width/2) < 1 && Math.abs(top.bottom - table.y - table.height/2) < table.height * .14,
        };
      })()`));
      assert.ok(layout.inside && layout.onTable, `${name} ${width}×${height}: ${JSON.stringify(layout)}`);
    }
    checks.push(`All three presets keep their artwork inside the stage and objects on tables at ${width}×${height}`);
    await api.click('#room-decor-close');
    await api.until('!document.getElementById("room-decor-dialog").open');
  }
  await api.viewport(1440, 900);

  assert.deepEqual(api.errors, [], `browser errors: ${JSON.stringify(api.errors)}`);
  writeFileSync(`${out}/room-decor-report.json`, JSON.stringify({ complete: true, checks }, null, 2));
  console.log(`PASS ${checks.length} room decorator checks; no runtime exceptions`);
} finally {
  await api.close();
}
