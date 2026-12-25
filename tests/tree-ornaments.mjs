// Kho 200 mẫu trang trí, 12 bộ sưu tập, cực quang, tàu chạy và quà 3D quanh gốc.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { launch, delay } from './cdp.mjs';
import { openStudio } from './story.mjs';
import { TREE_ORNAMENTS, TREE_ORNAMENT_PACKS } from '../src/tree_scene.js';

const api = await launch();
const report = { checks: [], packs: [], layouts: [], styles: {}, errors: [] };

// --- Phần thuần Node: danh mục 200 mẫu --------------------------------------
assert.equal(TREE_ORNAMENT_PACKS.length, 12, '12 ornament packs');
assert.equal(TREE_ORNAMENTS.length, 200, '200 catalog ornaments');
assert.equal(new Set(TREE_ORNAMENTS.map(o => o.id)).size, 200, 'unique ornament ids');
assert.equal(new Set(TREE_ORNAMENTS.map(o => o.name)).size, 200, 'unique ornament names');
assert.ok(TREE_ORNAMENTS.every(o => /^#[0-9a-f]{6}$/i.test(o.color) && /^#[0-9a-f]{6}$/i.test(o.accent) && o.kind && o.pack >= 0 && o.pack <= 10));
assert.ok(TREE_ORNAMENTS.every(o => o.id === `orn-${String(TREE_ORNAMENTS.indexOf(o)).padStart(3, '0')}`));
const kinds = [...new Set(TREE_ORNAMENTS.map(o => o.kind))];
assert.equal(kinds.length, 29, '29 distinct procedural ornament kinds');
for (const kind of ['bauble', 'teardrop', 'finial', 'star', 'snowflake', 'bell', 'candycane', 'giftbox', 'heart', 'crescent', 'mushroom', 'acorn', 'pinecone', 'penguin', 'owl', 'fox', 'bear', 'reindeer', 'train', 'drum', 'horn', 'lantern', 'candy', 'berry', 'icicle', 'gingerbread', 'diamond', 'snowman', 'swirl']) {
  assert.ok(kinds.includes(kind), `catalog kind ${kind}`);
}
const perPack = TREE_ORNAMENT_PACKS.map((_, p) => TREE_ORNAMENTS.filter(o => o.pack === p).length);
assert.deepEqual(perPack, [20, 18, 20, 18, 18, 20, 16, 20, 20, 16, 14, 0]);
// "Kho 200 mẫu" (pack 11) mixes the whole catalog: 60 placements hit 60 models
// across every curated pack (37 is coprime with 200).
const mixed = Array.from({ length: 60 }, (_, i) => TREE_ORNAMENTS[(i * 37 + 7) % 200]);
assert.equal(new Set(mixed.map(o => o.id)).size, 60);
assert.equal(new Set(mixed.map(o => o.pack)).size, 11);
console.log('PASS Node catalog: 200 unique ornaments, 29 shapes in 12 packs, pack 11 mixes every model');
report.checks.push('Node catalog 200/12');

const out = 'artifacts'; mkdirSync(out, { recursive: true });
const ok = (name, value) => { assert.ok(value, name); report.checks.push(name); console.log('PASS', name); };
const base = process.env.NOEL_URL || 'http://127.0.0.1:8080/';
const reduced = async reduce => {
  await api.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }] });
  await api.eval(`document.documentElement.dataset.motion='${reduce ? 'reduce' : 'full'}';try{localStorage.setItem('noel-motion-v1','${reduce ? 'reduce' : 'full'}')}catch{}`);
};
const ready = () => api.until('document.documentElement?.dataset.appReady === "true"');
const step = async n => { await api.click(`#decor-step-${n}`); await api.until(`document.querySelector('.decor-shell')?.dataset.step === '${n}'`); };

try {
  await api.viewport(1440, 900);
  await reduced(true);
  await api.goto(base); await ready(); await reduced(true);
  await api.eval('document.getElementById("intro").focus()');
  await openStudio(api);
  await api.until('!!document.querySelector(".decor-preview .tree-drawing .tree-canvas")?.dataset.needles');
  await step(3);
  await delay(180);

  // --- Catalog được công bố & 12 bộ chọn trong xưởng -----------------------
  const catalog = await api.eval(`(()=>{const c=window.__treeCatalog||[];const radios=[...document.querySelectorAll('#decor-dialog input[name=decor-ornaments]')];
    return {catalog:c.length, packs:new Set(c.map(o=>o.pack)).size, kinds:new Set(c.map(o=>o.kind)).size, radioCount:radios.length,
      radioNames:radios.map(r=>{const l=r.closest('label');return l?.querySelector('.decor-choice-copy strong')?.textContent.trim()||''}),
      radioIcons:radios.filter(r=>r.closest('label')?.querySelector('svg.decor-choice-icon')).length,
      sliderVisible:!!document.getElementById('decor-ornament_count')?.offsetParent};})()`);
  report.styles.catalog = catalog;
  ok('window.__treeCatalog publishes all 200 models across 29 shapes', catalog.catalog === 200 && catalog.packs === 11 && catalog.kinds === 29);
  ok('Decor studio shows 12 ornament packs with icons matching the scene catalog', catalog.radioCount === 12 && catalog.radioIcons === 12 && TREE_ORNAMENT_PACKS.every((name, i) => catalog.radioNames[i].includes(name)));
  ok('Ornament-count slider stays available for every pack', catalog.sliderVisible);
  ok('The last pack is the 200-model mixed catalog', catalog.radioNames.at(-1).includes('Kho 200 mẫu'));

  // --- Lớp hiệu ứng cây: cực quang, sao, tàu, quà 3D ------------------------
  const fx = await api.eval(`(()=>{
    const canvas=document.querySelector('.decor-preview .tree-canvas'),back=canvas.closest('.tree-drawing').querySelector('.tree-fx-back'),front=canvas.closest('.tree-drawing').querySelector('.tree-fx-front');
    const box=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]};
    const host=canvas.closest('.decor-preview');
    return {back:!!back,front:!!front,backFirst:canvas.closest('.tree-drawing').firstElementChild===back,
      aligned:!!back&&!!front&&box(back).every((v,i)=>Math.abs(v-box(canvas)[i])<1.5)&&box(front).every((v,i)=>Math.abs(v-box(canvas)[i])<1.5),
      aria:[back?.getAttribute('aria-hidden'),front?.getAttribute('aria-hidden')],
      pointer:[getComputedStyle(back).pointerEvents,getComputedStyle(front).pointerEvents],
      interactive:document.querySelectorAll('.decor-preview .tree-fx button,.decor-preview .tree-fx a,.decor-preview .tree-fx input,.decor-preview .tree-fx [tabindex]').length,
      ribbons:back?.querySelectorAll('.tree-aurora-ribbon').length,waves:back?.querySelectorAll('.tree-aurora-wave').length,
      stars:back?.querySelectorAll('.tree-stardust i').length,halo:!!back?.querySelector('.tree-aurora-halo'),ground:!!back?.querySelector('.tree-aurora-ground'),
      trainBack:!!back?.querySelector('.tree-train-back .tree-train-orbit .tree-train-turn .tree-train-svg'),
      trainFront:!!front?.querySelector('.tree-train-front .tree-train-orbit .tree-train-turn .tree-train-svg'),
      trainCars:back?.querySelectorAll('.tree-train-svg .tree-train-cars > *').length,
      smoke:back?.querySelectorAll('.tree-smoke').length,
      decoGifts:front?.querySelectorAll('.tree-deco-gifts .tree-deco-gift').length,sparks:front?.querySelectorAll('.tree-deco-spark path').length,
      decoHidden:!!front?.querySelector('.tree-deco-gifts')?.closest('.tree-fx[aria-hidden="true"]'),
      aurora:['--aurora-a','--aurora-b','--aurora-c','--aurora-d'].map(n=>getComputedStyle(back).getPropertyValue(n).trim()),
      hostAurora:['--aurora-a','--aurora-b','--aurora-c','--aurora-d'].map(n=>getComputedStyle(host).getPropertyValue(n).trim()),
      theme:[back.dataset.theme,front.dataset.theme],lights:[back.dataset.lights,front.dataset.lights],
      design:document.getElementById('decor-tree-focus')?.dataset.design};})()`);
  report.styles.fx = fx;
  ok('Preview tree mounts procedural back and front FX layers aligned to the canvas', fx.back && fx.front && fx.backFirst && fx.aligned);
  ok('FX layers are decorative, non-interactive and not focusable', fx.aria.every(v => v === 'true') && fx.pointer.every(v => v === 'none') && fx.interactive === 0);
  ok('Aurora layer carries halo, 4 ribbons, 2 waves, ground glow and 14 twinkling stars', fx.halo && fx.ground && fx.ribbons === 4 && fx.waves === 2 && fx.stars === 14);
  ok('Toy train rides back and front tracks with cars, smoke and bob', fx.trainBack && fx.trainFront && fx.trainCars >= 8 && fx.smoke === 3);
  ok('Base decoration SVG shows six gift groups and three sparkles', fx.decoGifts === 6 && fx.sparks === 3 && fx.decoHidden === true);
  ok('Aurora palette resolves from theme/lights on the layers and host', fx.aurora.every(v => /^\d+ \d+ \d+$/.test(v)) && fx.aurora.every((v, i) => v === fx.hostAurora[i]));
  ok('FX dataset mirrors the active design theme, lights and saved shape', fx.theme[0] === fx.theme[1] && fx.lights[0] === fx.lights[1] && fx.lights[0] === fx.design?.split('~')[4]);

  // --- Chuyển động bình thường: cực quang, sao, tàu -------------------------
  await reduced(false); await delay(260);
  const motionOn = await api.eval(`(()=>{
    const back=document.querySelector('.decor-preview .tree-fx-back'),front=document.querySelector('.decor-preview .tree-fx-front');
    const orbit=front.querySelector('.tree-train-orbit'),turn=front.querySelector('.tree-train-turn'),ribbon=back.querySelector('.tree-aurora-ribbon-1'),star=back.querySelector('.tree-stardust i'),smoke=back.querySelector('.tree-smoke');
    const names=e=>getComputedStyle(e).animationName;
    const running=e=>e.getAnimations().some(a=>a.playState==='running');
    return {orbit:names(orbit)==='tree-train-orbit'&&running(orbit),turn:names(turn)==='tree-train-turn'&&running(turn),ribbon:names(ribbon)==='tree-ribbon-a'&&running(ribbon),
      star:names(star)==='tree-twinkle'&&running(star),smoke:names(smoke)==='tree-smoke'&&running(smoke),orbitCount:document.querySelectorAll('.tree-train-orbit').length,
      clipBack:getComputedStyle(back.querySelector('.tree-train-back')).clipPath!==getComputedStyle(front.querySelector('.tree-train-front')).clipPath};})()`);
  report.styles.motionOn = motionOn;
  ok('Normal motion animates the train orbit, counter-turning cars, aurora ribbons, stardust and smoke', motionOn.orbit && motionOn.turn && motionOn.ribbon && motionOn.star && motionOn.smoke && motionOn.orbitCount === 4 && motionOn.clipBack);

  // --- 12 bộ trang trí: mỗi bộ rebuild lưới thật, slider luôn hiện ------------
  await reduced(true); await delay(140);
  await api.eval('window.__ornUploads=0;(()=>{const p=WebGLRenderingContext.prototype,orig=p.bufferData;p.bufferData=function(){window.__ornUploads++;return orig.apply(this,arguments)}})()');
  const before = await api.eval('window.__ornUploads');
  // The studio starts on pack 0; move to pack 1 first so every pack below is a real change.
  await api.click(`label:has(#decor-ornaments-1)`);
  await api.until(`document.getElementById('decor-ornaments-1').checked && window.__ornUploads > ${before}`, 8000);
  await delay(90);
  for (let i = 0; i < 12; i++) {
    const prev = await api.eval('window.__ornUploads');
    await api.click(`label:has(#decor-ornaments-${i})`);
    await api.until(`document.getElementById('decor-ornaments-${i}').checked`);
    await api.until(`window.__ornUploads > ${prev}`, 8000);
    await delay(90);
    const state = await api.eval(`(()=>{const r=document.getElementById('decor-ornament_count'),row=document.getElementById('decor-ornaments-${i}').closest('label'),p=document.querySelector('.decor-preview .tree-fx-back');
      return {uploads:window.__ornUploads-${prev},slider:!!r&&r.getBoundingClientRect().width>0&&r.getBoundingClientRect().top>=0,value:+r.value,label:row.querySelector('.decor-choice-copy strong').textContent.trim(),
        theme:p.dataset.theme,aurora:getComputedStyle(p).getPropertyValue('--aurora-a').trim(),checked:document.getElementById('decor-ornaments-${i}').checked};})()`);
    report.packs.push({ pack: i, ...state });
    ok(`Pack ${i + 1} “${TREE_ORNAMENT_PACKS[i]}” rebuilds the 3D ornament mesh`, state.checked && state.uploads > 0 && state.label.includes(TREE_ORNAMENT_PACKS[i]) && state.slider && state.value >= 12 && state.value <= 60);
  }
  ok('All 12 packs triggered fresh GPU uploads', report.packs.every(p => p.uploads > 0));
  ok('Pack 11 “Kho 200 mẫu” keeps the ornament count slider reachable', report.packs[11].slider && report.packs[11].value >= 12);
  // Increase ornament count to the maximum 60 on the mixed pack.
  await api.eval('document.getElementById("decor-ornament_count").focus()');
  const prevCount = await api.eval('window.__ornUploads');
  await api.key('End', 'End', 35);
  await api.until('document.getElementById("decor-ornament_count").value === "60" && window.__ornUploads > ' + prevCount, 8000);
  ok('Mixed pack accepts the maximum 60 ornament placements', await api.eval('document.getElementById("decor-ornament_count").value === "60"'));

  // --- Đổi theme đổi bảng màu cực quang --------------------------------------
  await step(0);
  const auroraBefore = await api.eval('getComputedStyle(document.querySelector(".decor-preview .tree-fx-back")).getPropertyValue("--aurora-a").trim()');
  await api.click('.decor-preset-2'); await delay(220);
  const auroraAfter = await api.eval('getComputedStyle(document.querySelector(".decor-preview .tree-fx-back")).getPropertyValue("--aurora-a").trim()');
  ok('Theme presets repaint the aurora palette', auroraBefore !== auroraAfter && /^\d+ \d+ \d+$/.test(auroraAfter));
  await step(3); await delay(120);

  // --- Reduced motion dừng mọi animation của lớp FX -------------------------
  const calm = await api.eval(`(()=>{
    const fx=document.querySelector('.decor-preview .tree-fx-back'),front=document.querySelector('.decor-preview .tree-fx-front');
    const orbit=front.querySelector('.tree-train-orbit'),turn=front.querySelector('.tree-train-turn');
    const all=[...fx.querySelectorAll('*'),...front.querySelectorAll('*')];
    const running=all.flatMap(e=>e.getAnimations?.()||[]).filter(a=>a.playState==='running'&&a.animationName&&a.animationName!=='none').map(a=>a.animationName);
    return {orbit:getComputedStyle(orbit).animationName,turn:getComputedStyle(turn).animationName,running:[...new Set(running)],
      orbitMatrix:getComputedStyle(orbit).transform!=='none',star:getComputedStyle(fx.querySelector('.tree-stardust i')).animationName,
      ribbon:getComputedStyle(fx.querySelector('.tree-aurora-ribbon-1')).animationName};})()`);
  report.styles.calm = calm;
  ok('Reduced motion stops the train orbit, aurora ribbons and stardust animations', calm.orbit === 'none' && calm.turn === 'none' && calm.ribbon === 'none' && calm.star === 'none' && calm.running.length === 0 && calm.orbitMatrix);

  // --- Khung hẹp: lớp FX vẫn khớp canvas và không gây tràn ------------------
  for (const [w, h] of [[320, 568], [390, 844], [844, 390]]) {
    await api.viewport(w, h, w < 600); await delay(140);
    // The canvas ResizeObserver can land a frame or two after the viewport swap.
    await api.until(`(()=>{const c=document.querySelector('.decor-preview .tree-canvas'),b=document.querySelector('.decor-preview .tree-fx-back'),f=document.querySelector('.decor-preview .tree-fx-front');if(!c||!b||!f)return false;const r=c.getBoundingClientRect();return [b,f].every(e=>{const x=e.getBoundingClientRect();return Math.abs(x.left-r.left)<1.5&&Math.abs(x.top-r.top)<1.5&&Math.abs(x.width-r.width)<1.5&&Math.abs(x.height-r.height)<1.5})})()`, 5000).catch(()=>{});
    await delay(100);
    const fit = await api.eval(`(()=>{const c=document.querySelector('.decor-preview .tree-canvas'),b=document.querySelector('.decor-preview .tree-fx-back'),f=document.querySelector('.decor-preview .tree-fx-front'),r=c.getBoundingClientRect(),rb=b.getBoundingClientRect(),rf=f.getBoundingClientRect();
      return {w:innerWidth,h:innerHeight,docW:document.documentElement.scrollWidth,delta:[Math.abs(rb.left-r.left),Math.abs(rb.top-r.top),Math.abs(rb.width-r.width),Math.abs(rb.height-r.height),Math.abs(rf.left-r.left),Math.abs(rf.top-r.top),Math.abs(rf.width-r.width),Math.abs(rf.height-r.height)],
        canvas:[r.width,r.height],deco:!!f.querySelector('.tree-deco-gifts'),train:!!f.querySelector('.tree-train-front')};})()`);
    report.layouts.push({ viewport: [w, h], ...fit });
    ok(`FX layers track the canvas at ${w}×${h} without horizontal overflow`, fit.canvas[0] > 40 && fit.canvas[1] > 60 && fit.delta.every(v => v < 1.5) && fit.docW <= w + 1 && fit.deco && fit.train);
  }

  // --- Phòng cũng có cực quang, tàu, quà trang trí + quà 3D -----------------
  await api.viewport(1440, 900); await delay(150);
  await api.click('#decor-close');
  await api.until('!document.querySelector("#decor-dialog")?.open');
  await api.until('!!document.querySelector("#room .tree-drawing .tree-fx-back")', 8000);
  await delay(220);
  const roomFx = await api.eval(`(()=>{const canvas=document.querySelector('#room .tree-canvas'),drawing=canvas.closest('.tree-drawing'),back=drawing.querySelector('.tree-fx-back'),front=drawing.querySelector('.tree-fx-front');
    const box=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]};
    return {back:!!back,front:!!front,aligned:box(back).every((v,i)=>Math.abs(v-box(canvas)[i])<1.5)&&box(front).every((v,i)=>Math.abs(v-box(canvas)[i])<1.5),
      ribbons:back?.querySelectorAll('.tree-aurora-ribbon').length,stars:back?.querySelectorAll('.tree-stardust i').length,
      trainFront:!!front?.querySelector('.tree-train-front .tree-train-svg'),decoGifts:front?.querySelectorAll('.tree-deco-gift').length,
      physics:document.querySelector('.tree-gifts')?.dataset.fx==='on',giftCube:!!document.querySelector('#room .tree-gifts .gift-cube .gift-lid-top'),giftBodies:document.querySelectorAll('#room .tree-gifts .gift-body').length};})()`);
  report.styles.roomFx = roomFx;
  ok('Room tree also shows aurora, train, six base gifts and spring-driven 3D gift cubes', roomFx.back && roomFx.front && roomFx.aligned && roomFx.ribbons === 4 && roomFx.stars === 14 && roomFx.trainFront && roomFx.decoGifts === 6 && roomFx.physics && roomFx.giftCube && roomFx.giftBodies === 6);

  await api.shot('artifacts/tree-ornaments-room.png');
  await delay(120);
  ok('No uncaught browser errors during tree FX checks', api.errors.length === 0);
  report.errors = api.errors; report.complete = true;
} catch (error) {
  report.failure = error.stack; report.errors = api.errors; console.error(error);
  try { await api.shot('artifacts/tree-ornaments-failure.png'); } catch {}
  process.exitCode = 1;
} finally {
  writeFileSync('artifacts/tree-ornaments-report.json', JSON.stringify(report, null, 2));
  await api.close();
}
