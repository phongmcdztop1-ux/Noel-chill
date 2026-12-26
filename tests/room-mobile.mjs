import assert from 'node:assert/strict';
import { launch } from './cdp.mjs';
import { enterRoom } from './story.mjs';

const api = await launch();
const base = process.env.NOEL_URL || 'http://127.0.0.1:8080/';
const query = code => `(() => {const d=document.querySelector('room-decorator'); return ${code};})()`;
const read = code => api.eval(query(code));
const until = code => api.until(query(code), 8000);
let passed = 0;
function check(name, result) {
  assert.ok(result, name); console.log('PASS', name); passed++;
}
async function settle() {
  await api.eval(`new Promise(resolve => requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))`);
}
async function viewport(w,h) {
  await api.viewport(w,h,true);
  await settle();
}
async function open() {
  await api.click('#decor-room-open');
  await until('d.dialog.open');
  await read('Promise.all(d.dialog.getAnimations().map(a=>a.finished.catch(()=>{}))).then(()=>true)');
  await settle();
}
const touch = (type, ...touchPoints) => api.send('Input.dispatchTouchEvent', {type, touchPoints});
async function point(selector) {
  await api.center(selector);
  await settle();
  return api.run(s => {
    const el = document.querySelector(s), r = el.getBoundingClientRect();
    const x = r.left+r.width/2, y = r.top+r.height/2;
    if (!el.contains(document.elementFromPoint(x,y))) throw Error(`Obscured ${s} at ${x},${y}`);
    return {x,y};
  },selector);
}
async function tap(selector) {
  await api.run(s => {
    window.tapped = false;
    document.querySelector(s).addEventListener('click', () => { window.tapped = true; }, { once: true });
  }, selector);
  await touch('touchStart',await point(selector));
  await touch('touchEnd');
  await api.until('window.tapped',2000);
  await settle();
}
const selected = '.room-decor-placed-item.is-selected';
async function startDrag() {
  const {x,y} = await point(selected);
  await touch('touchStart',{x,y});
  await until('!!d.drag');
  await touch('touchMove',{x:x+31,y:y-17});
  await until('d.drag?.x != null && Math.abs(d.drag.x-d.drag.originX)>3');
}
async function memory() {
  // Allow the closed dialog's last frame and pending image callbacks to
  // finish before measuring retained nodes. Count the workshop separately
  // from the rest of the animated page, which also contributes to CDP totals.
  await api.send('HeapProfiler.collectGarbage');
  await settle();
  await api.send('HeapProfiler.collectGarbage');
  const workshop = await read(`(() => {
    const walker=document.createTreeWalker(d,NodeFilter.SHOW_ALL);
    let count=0; while(walker.nextNode()) count++;
    return count;
  })()`);
  return {...await api.send('Memory.getDOMCounters'), workshop, heap:(await api.send('Runtime.getHeapUsage')).usedSize};
}
async function cycle() {
  const duration = await read(`(() => {
    const start=performance.now(); document.getElementById('decor-room-open').click();
    const ms=performance.now()-start;
    if (!d.dialog.open || d.draft.length || d.history.canUndo || d.searchEl.value ||
        d.gridEl.scrollTop || d.querySelector('.room-decor-main').scrollTop || d.querySelector('.room-decor-panel').scrollTop) throw Error('stale editor');
    d.searchEl.value='sofa'; d.searchEl.dispatchEvent(new Event('input'));
    d.gridEl.querySelector('button:not([hidden])').click();
    if (d.draft.length!==1 || !d.history.canUndo) throw Error('unexpected edit count');
    d.presetBtns[1].click(); return ms;
  })()`);
  await settle();
  await read('d.closeBtn.click()');
  await settle();
  assert.ok(await read(`!d.dialog.open && !d.history.canUndo && !d.searchEl.value && !d.draft.length &&
    document.activeElement === document.getElementById('decor-room-open') && d.gridEl.firstElementChild === window.firstCard &&
    d.modelButtons.size === 220 && d.gridEl.querySelectorAll('svg').length === 220`));
  return duration;
}

try {
  await viewport(390,844); await api.goto(base);
  await api.until('document.documentElement.dataset.appReady==="true"',20000);
  await enterRoom(api);
  await api.until(`!!document.querySelector('#decor-room-open') && !document.querySelector('#audio').paused`,12000);
  check('Closed workshop defers the 220 SVG thumbnails',await read('!d.modelButtons.size && !d.gridEl.childElementCount'));
  await api.eval(`(() => {
    window.song = document.getElementById('audio'); window.audioEvents=[]; window.startTime=song.currentTime;
    for(const type of ['pause','play','seeking','emptied']) song.addEventListener(type,()=>audioEvents.push(type));
  })()`);
  await open();
  check('Initial focus is on Close and the full catalog is available',await read(`document.activeElement===d.closeBtn && d.gridEl.querySelectorAll('button svg').length===220`));
  await read('void (window.firstCard=d.gridEl.firstElementChild)');
  await api.fill('#room-decor-search','den ban');
  await api.key('Escape','Escape',27);
  check('Escape clears search without closing or losing focus', await read(`d.dialog.open && !d.searchEl.value && document.activeElement===d.searchEl`));
  await api.key('ArrowDown','ArrowDown',40);
  check('Down from search focuses the first card',await read('document.activeElement===window.firstCard'));
  await api.key('ArrowRight','ArrowRight',39);
  check('Right moves one card',await read('document.activeElement===d.gridEl.children[1]'));
  await api.key('ArrowDown','ArrowDown',40);
  check('Down moves one visual row',await read(`document.activeElement===d.gridEl.children[1+getComputedStyle(d.gridEl).gridTemplateColumns.split(' ').length]`));
  await api.key('End','End',35); await settle();
  check('End reaches the last rendered model without 220 Tab presses',await read(`(() => {
    const last=d.gridEl.lastElementChild, r=last.querySelector('svg').getBoundingClientRect();
    return document.activeElement===last && r.width>0 && last.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  })()`));
  await api.key('Home','Home',36);
  await api.key('Tab','Tab',9);
  check('Tab exits the card list to the stage',await read('document.activeElement===d.canvasEl'));
  await api.fill('#room-decor-search','sofa');
  await api.key('Enter','Enter',13); await api.key('Enter','Enter',13);
  check('Keyboard add focuses the selected item',await read(`d.draft.length===1 && document.activeElement.dataset.uid===d.selectedUid`));
  const initial = await read('d.getSelected()');
  await api.key('ArrowRight','ArrowRight',39);
  check('Stage keys move the focused item',await read('d.getSelected().x') === initial.x+1);
  await api.key('Delete','Delete',46);
  check('Delete returns focus to the canvas',await read('!d.draft.length && document.activeElement===d.canvasEl'));
  await api.key('Escape','Escape',27);
  await until(`!d.dialog.open && document.activeElement===document.getElementById('decor-room-open')`);
  await viewport(320,480); await open();
  await tap('.room-decor-model'); await until('d.draft.length === 1');
  check('Touch add reveals the stage on a short phone',await read(`(() => {
    const stage=d.canvasEl.getBoundingClientRect(), main=d.querySelector('.room-decor-main').getBoundingClientRect();
    return stage.top>=main.top-1 && stage.bottom<=main.bottom+1;
  })()`));
  const initialX=await read('d.draft[0].x');
  const start=await read(`(() => {
    const r=d.canvasEl.getBoundingClientRect();
    // Touch hit testing can snap a finger to the nearest button. Reserve
    // a clear fingertip-sized patch around the starting point.
    for(let y=.22;y<.85;y+=.05) for(let x=.76;x>.06;x-=.04){
      const p={x:r.left+r.width*x,y:r.top+r.height*y};
      if([-16,0,16].every(dx=>[-16,0,16].every(dy=>document.elementFromPoint(p.x+dx,p.y+dy)===d.canvasEl))) return p;
    }
  })()`);
  assert.ok(start,'Scroll gesture needs a clear part of the room');
  const scrollTop=await read(`d.querySelector('.room-decor-main').scrollTop`);
  await api.eval(`document.addEventListener('touchstart',e=>window.swipeTarget=e.target.closest('button')?.dataset.uid||e.target.className,{once:true})`);
  await touch('touchStart',start);
  assert.equal(await api.eval('window.swipeTarget'),'room-decor-canvas',`Empty stage at ${JSON.stringify(start)} should receive the swipe`);
  for (const offset of [22,52,89,117]) await touch('touchMove',{x:start.x,y:start.y-offset});
  await touch('touchEnd');
  await until(`d.querySelector('.room-decor-main').scrollTop>${scrollTop+20}`);
  check('Swiping empty room space scrolls toward tools and leaves the sofa in place',await read(`!d.drag && d.draft[0].x===${initialX}`));
  await read('d.select(d.draft[0].uid)');
  const original=await read('d.getSelected()');
  for (const [w,h] of [[568,320],[640,360],[844,390],[320,480],[320,568],[390,320],[533,300],[768,1024],[1024,540],[390,844]]) {
    await viewport(w,h);
    const metrics = await read(`(() => {
      const main=d.querySelector('.room-decor-main');
      const controls=[d.undoBtn,d.redoBtn,d.closeBtn,d.saveBtn,d.exportBtn];
      const taps=controls.every(btn=>{ const r=btn.getBoundingClientRect(); return r.width>=44 && r.height>=44 && btn.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)); });
      const stage=d.canvasEl.getBoundingClientRect();
      const scroll=main.scrollHeight<=main.clientHeight+2 || ['auto','scroll'].includes(getComputedStyle(main).overflowY);
      const presets=d.presetBtns.map(el=>el.getBoundingClientRect());
      const separate=presets.slice(1).every((r,i)=>r.left>=presets[i].right || r.top>=presets[i].bottom);
      return {taps,scroll,separate,grid:d.gridEl.clientHeight,stage:stage.width,font:parseFloat(getComputedStyle(d.searchEl).fontSize)};
    })()`);
    assert.ok(metrics.taps && metrics.scroll && metrics.separate && metrics.grid>=44 && metrics.stage>=200 && metrics.font>=16,`${w}×${h} ${JSON.stringify(metrics)}`);
    for (const s of ['#room-decor-search','.room-decor-model',selected,'[data-preset="minimal"]','#room-decor-clear']) await point(s);
    check(`Touch targets, scroll and search fit ${w}×${h}`,true);
  }
  for (const interrupt of ['touchCancel','blur','Escape','resize']) {
    await startDrag();
    assert.deepEqual(await read('d.getSelected()'),original);
    if (interrupt==='touchCancel') await touch('touchCancel');
    else {
      if (interrupt==='blur') await api.eval(`window.dispatchEvent(new Event('blur'))`);
      if (interrupt==='Escape') await api.key('Escape','Escape',27);
      if (interrupt==='resize') await api.send('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true});
      await until('!d.drag');
      await touch('touchEnd');
    }
    await settle();
    assert.deepEqual(await read('d.getSelected()'),original);
    check(`${interrupt} cancels the preview and leaves the draft open`,await read(`!d.drag && d.dialog.open && parseFloat(d.itemsEl.querySelector('.is-selected').style.left)===d.getSelected().x && parseFloat(d.itemsEl.querySelector('.is-selected').style.top)===d.getSelected().y`));
  }
  await startDrag(); await touch('touchEnd'); await until('!d.drag');
  const moved = await read('d.getSelected()');
  check('A fresh touch drag commits after interruptions',moved.x>original.x+3 && moved.y<original.y-3);
  await tap('#room-decor-undo'); assert.deepEqual(await read('d.getSelected()'),original);
  check('Immediate Undo tap after a quick drag returns the original position',await read('d.history.canRedo'));
  await tap('#room-decor-undo');
  check('Interruptions created no extra undo steps',await read('d.draft.length===0 && !d.history.canUndo'));
  await tap('#room-decor-close'); await until('!d.dialog.open');
  await open();
  await tap('.room-decor-model');
  await tap('.room-decor-model:nth-child(2)');
  const priorX=await read('d.draft[0].x');
  await read(`d.itemsEl.querySelector('.room-decor-placed-item').focus()`);
  await api.key('ArrowRight','ArrowRight',39);
  check('Focusing another placed item redirects arrow edits to that item',await read(`d.selectedUid===d.draft[0].uid && Math.abs(d.draft[0].x-${priorX}-1)<.001`));
  await tap('#room-decor-delete');
  check('Toolbar deletion keeps focus in the editor',await read(`d.draft.length===1 && document.activeElement===d.canvasEl`));
  await tap('#room-decor-close'); await until('!d.dialog.open');
  await viewport(390,844);
  await cycle(); await cycle();
  const before = await memory(), times=[];
  for (let i=0;i<12;i++) times.push(await cycle());
  const after = await memory();
  console.log('After GC, before/after 12 cycles',JSON.stringify({before,after,openMs:times.map(Math.round)}));
  check('No accumulating listeners, workshops or large retained heap after 12 cycles',
    after.workshop===before.workshop && after.jsEventListeners<=before.jsEventListeners+2 && after.nodes<=before.nodes+150 && after.heap<before.heap+1500000 &&
    await read(`document.querySelectorAll('room-decorator').length===1 && !d.drag && !d.exportJob && !d.dialog.open`));
  const song = await api.eval(`({same:window.song===document.querySelector('#audio'),paused:song.paused,elapsed:song.currentTime-startTime,events:audioEvents})`);
  console.log('Room audio',JSON.stringify(song));
  check('Return to the room preserves continuous music',song.same && !song.paused && song.elapsed>1 && !song.events.length);
  await api.eval(`window.originalWrite=Storage.prototype.setItem; Storage.prototype.setItem=function(k,v){
    if(k==='noel-room-decor-v1') throw new DOMException('quota','QuotaExceededError');
    return window.originalWrite.call(this,k,v);
  }`);
  for (const [w,h] of [[320,480],[568,320]]) {
    await viewport(w,h); await open();
    const count=await read('d.draft.length');
    await tap('.room-decor-model');
    const draft=await read('d.draft');
    assert.equal(draft.length,count+1);
    await tap('#room-decor-save');
    await until(`!d.dialog.open && d.warningEl.innerText.includes('chỉ giữ trong lần xem này') && +getComputedStyle(d.warningEl).opacity > .9`);
    check(`Storage warning fits the room at ${w}×${h}`,await read(`(() => {
      const r=d.warningEl.getBoundingClientRect();
      return r.width>0 && r.height>0 && r.left>=0 && r.top>=0 && r.right<=innerWidth && r.bottom<=innerHeight && !localStorage.getItem('noel-room-decor-v1');
    })()`));
    await open();
    assert.deepEqual(await read('d.draft'),draft);
    check(`Temporary layout and untruncated warning survive reopening at ${w}×${h}`,await read(`(() => {
      const e=d.storageNoteEl;
      return e.innerText.includes('chặn lưu') && e.offsetWidth>1 && e.scrollWidth<=e.clientWidth+1 && e.scrollHeight<=e.clientHeight+1 &&
        !d.warningEl.getClientRects().length && d.gridEl.clientHeight>=44;
    })()`));
    await tap('#room-decor-close');
  }
  await api.eval(`Storage.prototype.setItem=window.originalWrite;delete window.originalWrite`);
  assert.deepEqual(api.errors,[]);
  console.log(`PASS ${passed} room mobile checks; no runtime exceptions`);
} finally { await api.close(); }
