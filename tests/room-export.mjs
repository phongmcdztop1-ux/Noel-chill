import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, renameSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch, delay } from './cdp.mjs';
import { enterRoom } from './story.mjs';
import { roomSvg, WIDTH, HEIGHT } from '../assets/room-export.js';
import { createPreset } from '../assets/room-decor-state.js';

const cozy = createPreset('cozy');
const copy = structuredClone(cozy);
const svg = roomSvg(cozy);
assert.deepEqual(cozy, copy);
assert.equal(WIDTH, 1600); assert.equal(HEIGHT, 1000);
assert.ok(svg.includes('viewBox="0 0 1600 1000"') && !/foreignObject|\son\w+=|<script|https?:\/\//i.test(svg.replace(/xmlns="http:\/\/www.w3.org\/2000\/svg"/g, '')));
assert.equal((svg.match(/data-item-id=/g) || []).length, cozy.length);
assert.deepEqual([...roomSvg([...cozy].reverse()).matchAll(/data-item-id="([^"]+)"/g)].map(m => m[1]),
  ['back','front'].flatMap(layer => cozy.filter(i => i.layer === layer).reverse().map(i => i.id)));
for (const backdrop of ['brick','pine','plain']) {
  const empty = roomSvg([], [], { backdrop, floor: 83 });
  assert.doesNotMatch(empty,/translate\(800 850\)|moonlight|carpet|<image|data-item-id/);
  assert.ok(empty.includes('y="830" width="1600" height="170"'));
  assert.equal(empty.includes('url(#grain)'), backdrop !== 'plain');
}
assert.ok(svg.includes('scale(1.65 .62)') && svg.includes('rotate(-9)'));
const flipped = { ...cozy.at(-1), rotation: 45, flip: true, x: 25, y: 75, scale: 1 };
assert.match(roomSvg([flipped]), /translate\(400 750\) rotate\(45\) scale\(-1 1\)/);
assert.equal(roomSvg([{ id: '<script>bad</script>' }]), roomSvg([]));
console.log('PASS deterministic SVG, back/front order, rug stretch, rotation, flip, invalid IDs and input immutability');

const out = resolve('artifacts/room-export-downloads', String(Date.now())); mkdirSync(out, { recursive: true });
const api = await launch();
const base = process.env.NOEL_URL || 'http://127.0.0.1:8080/';
const checks = [];
const ok = (name, value) => { assert.ok(value, name); checks.push(name); console.log('PASS', name); };
const dec = expr => `(() => { const d = document.querySelector('room-decorator'); return ${expr}; })()`;
const ready = () => api.until('document.documentElement.dataset.appReady === "true"', 20000);
const snapshot = () => api.eval(dec(`({ draft: d.draft, saved: d.saved, backdrop:d.backdrop, stowed:d.originals.filter(o=>o.stowed).map(o=>o.id), uid: d.selectedUid, undo: d.history.canUndo, redo: d.history.canRedo, stored: localStorage.getItem('noel-room-decor-v1') })`));
async function open() {
  await api.click('#decor-room-open');
  await api.until('!!document.getElementById("room-decor-dialog")?.open', 12000);
  await api.eval(`Promise.all(document.getElementById('room-decor-dialog').getAnimations().map(a => a.finished.catch(() => {})))`);
  await delay(90);
}
async function exportPng(label) {
  const before = await snapshot();
  const count = api.downloads.length;
  if (label === 'Phone') {
    const {x, y} = await api.center('#room-decor-export');
    await api.send('Input.dispatchTouchEvent', {type:'touchStart',touchPoints:[{x,y}]});
    await api.send('Input.dispatchTouchEvent', {type:'touchEnd',touchPoints:[]});
  } else if (label === 'Retry') {
    await api.eval(dec('d.exportBtn.focus()'));
    await api.key('Enter','Enter',13);
  } else await api.click('#room-decor-export');
  await api.until(dec(`!d.exportBtn.disabled && d.statusEl.textContent.includes('Đã tạo bưu thiếp PNG')`), 20000);
  for (let i=0; i<120 && !api.downloads.slice(count).some(d => d.state === 'completed'); i++) await delay(60);
  const files = api.downloads.slice(count);
  assert.equal(files.length, 1);
  const file = files[0];
  assert.ok(/^phong-noel-\d{4}-\d{2}-\d{2}\.png$/.test(file.suggestedFilename) && file.state === 'completed');
  const path = resolve(out, file.suggestedFilename);
  const png = readFileSync(path);
  renameSync(path, resolve(out, `${label}-${file.suggestedFilename}`));
  assert.deepEqual([...png.subarray(0, 8)], [137,80,78,71,13,10,26,10]);
  assert.equal(png.readUInt32BE(16), 1600); assert.equal(png.readUInt32BE(20), 1000);
  assert.ok(png.length > 25000 && png.subarray(-8, -4).toString() === 'IEND');
  assert.deepEqual(await snapshot(), before);
  ok(`${label}: real 1600×1000 PNG downloaded; draft, history, selected item and saved layout unchanged`, true);
  return png;
}

// GPU rasterization can round individual edge pixels differently between
// encodes. Compare decoded channels, not compressed PNG bytes.
async function pixelDifference(first, second) {
  return api.run(async (a,b) => {
    const canvas = document.createElement('canvas'); canvas.width = 1600; canvas.height = 1000;
    const ctx = canvas.getContext('2d', {willReadFrequently:true});
    async function decode(data) {
      const img = new Image(); img.src = `data:image/png;base64,${data}`; await img.decode();
      ctx.clearRect(0,0,1600,1000); ctx.drawImage(img,0,0);
      return ctx.getImageData(0,0,1600,1000).data;
    }
    const left = await decode(a), right = await decode(b);
    let changed = 0, max = 0;
    for (let i=0; i<left.length; i+=4) {
      let delta = 0;
      for (let j=i; j<i+4; j++) delta = Math.max(delta,Math.abs(left[j]-right[j]));
      if (delta) changed++;
      max = Math.max(delta,max);
    }
    return {changed,max};
  }, first.toString('base64'), second.toString('base64'));
}

try {
  await api.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: out, eventsEnabled: true });
  await api.viewport(1440, 900); await api.goto(base); await ready();
  await api.until('!!navigator.serviceWorker?.controller', 20000);
  await enterRoom(api); await open();
  await api.click('.room-decor-preset[data-preset="cozy"]');
  const image = await exportPng('Desktop');
  const pixels = await api.run(async b64 => {
    const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
    const canvas = document.createElement('canvas'); canvas.width = img.width; canvas.height = img.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true }); ctx.drawImage(img,0,0);
    const data = ctx.getImageData(0,0,img.width,img.height).data;
    const colors = new Set(); let opaque = true;
    for (let i=0; i<data.length; i+=388) { colors.add(`${data[i]},${data[i+1]},${data[i+2]}`); if (data[i+3] !== 255) opaque=false; }
    const at = (x,y) => [...ctx.getImageData(x,y,1,1).data];
    return { colors:colors.size, opaque, wall:at(80,250), sky:at(1000,200), floor:at(80,900), sofa:at(480,610) };
  }, image.toString('base64'));
  ok('Downloaded pixels are opaque, multicolored and contain distinct wall and floor regions', pixels.opaque && pixels.colors > 1000 && new Set([pixels.wall,pixels.sky,pixels.floor,pixels.sofa].map(String)).size === 4);
  await api.click('.room-backdrops [data-backdrop="plain"]');
  const plain = await exportPng('Plain');
  ok('Changing only the backdrop repaints the PNG', (await pixelDifference(image,plain)).changed > 600000);
  await api.click('#room-furnishings');
  const furnished = await exportPng('Furnished');
  ok('Restored furnishings appear in the PNG', (await pixelDifference(plain,furnished)).changed > 50000);
  await api.click('#room-decor-undo'); await api.click('#room-decor-undo');
  assert.equal((await snapshot()).backdrop,'brick');
  assert.equal((await snapshot()).stowed.length,7);
  // Two overlapping models, front first in the array. Compare with standalone
  // catalog artwork transformed independently using the Canvas API.
  await api.eval(dec(`(() => {
    d.draft = ['furniture-bookcase-tall','decor-picture-frame-winter'].map((id,i) => ({
      id, uid:'pixel'+i, x:25, y:40, scale:2, layer:i?'back':'front', flip:!i, rotation:i?0:90
    }));
    d.selectedUid = d.draft[0].uid; d.renderAll();
  })()`));
  const layers = await exportPng('Layers');
  const comparison = await api.run(async b64 => {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 336;
    const ctx = canvas.getContext('2d', {willReadFrequently:true});
    async function sample(src, front, crop) {
      const img = new Image(); img.src = src; await img.decode();
      ctx.clearRect(0,0,336,336); ctx.save();
      if (front) { ctx.translate(168,168); ctx.rotate(Math.PI/2); ctx.scale(-1,1); ctx.translate(-168,-168); }
      if (crop) ctx.drawImage(img,232,232,336,336,0,0,336,336);
      else ctx.drawImage(img,0,0,336,336);
      ctx.restore();
      return ctx.getImageData(0,0,336,336).data;
    }
    const png = await sample(`data:image/png;base64,${b64}`, false, true);
    const models = [...document.querySelectorAll('.room-decor-placed-item > svg')];
    const art = models.map(el => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(el.outerHTML));
    const front = await sample(art[0],true), back = await sample(art[1],false);
    let different = 0, matched = 0;
    const delta = (a,b,i) => Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);
    for (let i=0; i<png.length; i+=4) {
      if (front[i+3]!==255 || back[i+3]!==255 || delta(front,back,i)<90) continue;
      different++;
      if (delta(front,png,i)<12) matched++;
    }
    return { different, matched };
  }, layers.toString('base64'));
  console.log('Overlapping pixels:', comparison);
  ok('Downloaded front layer matches independently flipped, rotated and scaled artwork',
    comparison.different > 1000 && comparison.matched > comparison.different * .95);
  await api.click('.room-decor-preset[data-preset="cozy"]');
  for (const [width,height] of [[390,844],[320,568],[844,390]]) {
    await api.viewport(width,height,width<600); await delay(120);
    const layout = await api.eval(dec(`(() => {
      const controls = [d.exportBtn,d.saveBtn,d.closeBtn];
      const [png,save] = controls.map(b=>b.getBoundingClientRect());
      return png.right <= save.left && Math.abs(png.y + png.height/2 - save.y - save.height/2) < 1 &&
        controls.every(b => { const r=b.getBoundingClientRect(); return r.width >= 44 && r.height >= 44 && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)); }) && document.documentElement.scrollWidth <= innerWidth + 1;
    })()`));
    ok(`PNG, apply and close remain reachable at ${width}×${height}`,layout);
  }
  await api.viewport(390,844,true); await delay(120);
  await api.click('.room-decor-preset[data-preset="festive"]');
  const mobile = await exportPng('Phone');
  ok('A different preset changes PNG pixels', (await pixelDifference(image,mobile)).changed > 100000);
  const snap = await snapshot();
  await api.eval(`window.__origRoomBlob=HTMLCanvasElement.prototype.toBlob;HTMLCanvasElement.prototype.toBlob=function(cb){cb(null)}`);
  const count = api.downloads.length;
  await api.click('#room-decor-export');
  await api.until(dec(`!d.exportBtn.disabled && d.statusEl.textContent.includes('Không tạo được ảnh PNG')`), 10000);
  assert.deepEqual(await snapshot(),snap);
  ok('Failed PNG encoding reports an error and keeps the draft and editor usable', api.downloads.length===count && await api.eval(dec(`d.dialog.open && !d.saveBtn.disabled && !d.exportBtn.hasAttribute('aria-busy')`)));
  await api.eval(`HTMLCanvasElement.prototype.toBlob=window.__origRoomBlob;delete window.__origRoomBlob`);
  const diff = await pixelDifference(mobile,await exportPng('Retry'));
  ok('Keyboard export keeps focus on the PNG control',await api.eval(dec('document.activeElement === d.exportBtn')));
  console.log('Retry pixel difference:', diff);
  ok('Retry reproduces the original image within edge rounding tolerance', diff.changed < 160 && diff.max <= 2);
  const prior = api.downloads.length;
  await api.eval(`window.__origRoomBlob=HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob=function(cb){window.__finishExport=()=>window.__origRoomBlob.call(this,cb,'image/png')}`);
  await api.click('#room-decor-export');
  await api.until(dec(`!!window.__finishExport && d.exportBtn.disabled && d.exportBtn.getAttribute('aria-busy') === 'true'`));
  await api.click('#room-decor-close');
  await api.until(dec(`!d.dialog.open && !d.exportJob && !d.exportBtn.disabled`));
  await open();
  await api.eval(`HTMLCanvasElement.prototype.toBlob=window.__origRoomBlob;window.__finishExport();delete window.__origRoomBlob;delete window.__finishExport`);
  const empty = await exportPng('Reopen');
  ok('Closing cancels late downloads; a new empty room exports normally', (await pixelDifference(mobile,empty)).changed > 100000 && api.downloads.length === prior+1);
  await api.click('.room-decor-preset[data-preset="cozy"]');
  await api.click('#room-decor-save');
  await api.until(dec('!d.dialog.open && d.saved.length === 12'));
  const saved = (await snapshot()).stored;
  assert.equal(JSON.parse(saved).version, 1);
  await api.send('Network.emulateNetworkConditions', { offline:true,latency:0,downloadThroughput:0,uploadThroughput:0 });
  await api.reload(); await ready(); await enterRoom(api); await open();
  assert.deepEqual((await snapshot()).draft,JSON.parse(saved).items);
  await api.click('.room-decor-preset[data-preset="minimal"]');
  const offline = await exportPng('Offline reload');
  const state = await snapshot();
  ok('Offline PNG uses the new draft and preserves the saved v1 room', state.draft.length === 7 &&
    state.stored === saved && state.saved.length === 12 && (await pixelDifference(image,offline)).changed > 100000);
  ok('Service worker cached room export and placement modules', await api.eval(`(async()=>{const keys=await caches.keys(); const c=await caches.open(keys.find(k=>k.startsWith('noel-shell-'))); return !!(await c.match('./assets/room-export.js')) && !!(await c.match('./assets/room-placement.js'));})()`));
  const rendered = await api.run(async () => {
    const { ROOM_MODELS } = await import('./assets/room-models.js');
    const { pngBlob } = await import('./assets/room-export.js');
    for (let i=0; i<ROOM_MODELS.length; i+=60) {
      const items = ROOM_MODELS.slice(i,i+60).map(({id,layer},j) => ({id,layer,x:5+j%10*10,y:8+Math.floor(j/10)*16,scale:.8,rotation:0,flip:false}));
      const blob = await pngBlob(items);
      if (blob.size < 25000 || blob.type !== 'image/png') return false;
    }
    return ROOM_MODELS.length;
  });
  ok('All 220 models encode offline in batches of up to 60', rendered === 220);
  assert.deepEqual(api.errors, []);
  console.log(`PASS ${checks.length} room export checks; no runtime exceptions`);
} finally {
  await api.close();
}
