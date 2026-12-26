import assert from 'node:assert/strict';
import { launch, delay } from './cdp.mjs';
import { enterRoom } from './story.mjs';
import { originalEdits, positionOriginal } from '../assets/room-originals.js';

assert.deepEqual(originalEdits([{ id:'tree', hidden:true, scale:0, rotation:90 },
  { id:'unknown', x:2 }, { id:'fire', x:-33, y:101, scale:500, src:'foreign' }]),
  [{ id:'fire', x:0, y:100, scale:2.4 }]);
const constrained=positionOriginal({ id:'tree',interactive:true,homex:70,homey:50,x:70,y:50,w:40,h:100 }, {x:85,y:65});
assert.equal(constrained.x,80);
assert.equal(constrained.y,50);
assert.deepEqual(originalEdits([constrained]),[{id:'tree',x:85,y:65}]);
const api=await launch();
const read=expr=>api.eval(`(()=>{const d=document.querySelector('room-decorator');return ${expr}})()`);
const key='noel-room-decor-v1';
const saved=()=>api.eval(`JSON.parse(localStorage.getItem('${key}'))`);
const open=async()=>{
  await api.click('#decor-room-open');
  await api.until(`document.getElementById('room-decor-dialog').open`);
  await api.until(`[...document.querySelectorAll('.room-original img')].every(i=>i.complete && i.naturalWidth>0)`);
  await read(`Promise.all(d.dialog.getAnimations().map(a=>a.finished.catch(()=>{}))).then(()=>true)`);
};
const center=selector=>api.run(s=>{
  const rect=document.querySelector('#room .room-scenery').getBoundingClientRect();
  const r=document.querySelector(s).getBoundingClientRect();
  return [(r.x+r.width/2-rect.x)*100/rect.width,(r.y+r.height/2-rect.y)*100/rect.height];
},selector);
const pick=id=>read(`(()=>{d.picker.value='base-${id}';d.picker.dispatchEvent(new Event('change'));return d.selectedUid})()`);
const click=selector=>api.eval(`document.querySelector('${selector}').click()`);
const boot=async()=>{
  await api.until('document.documentElement.dataset.appReady==="true"',20000);
  await enterRoom(api);
  await api.until(`+document.querySelector('#room .tree-canvas')?.dataset.frames>0`,12000);
  await delay(500);
};
try {
  await api.viewport(1440,900);
  await api.goto(process.env.NOEL_URL || 'http://127.0.0.1:8080/');
  await boot();
  const edge=await api.eval(`(async()=>{
    const source=document.querySelector('#room .tree-aurora');
    const el=source.cloneNode(true); el.classList.add('test-aurora');
    Object.assign(el.style,{position:'fixed',inset:'0 auto auto 0',width:'440px',height:'600px',zIndex:'999999'});
    const host=document.createElement('div');
    Object.assign(host.style,{position:'fixed',inset:'0',zIndex:'999998',background:'black'});
    host.append(el); document.body.append(host); window.auroraSample=host;
    return getComputedStyle(el).maskImage;
  })()`);
  assert.ok(edge.includes('radial-gradient'));
  const {data}=await api.send('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:440,height:600,scale:1}});
  const levels=await api.run(async b64=>{
    window.auroraSample.remove();
    const img=new Image(); img.src='data:image/png;base64,'+b64; await img.decode();
    const c=document.createElement('canvas');c.width=440;c.height=600;
    const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
    const pixels=ctx.getImageData(0,0,440,600).data;
    let edge=0,lit=0;
    for(let y=0;y<600;y++)for(let x=0;x<440;x++){
      const i=(y*440+x)*4,level=Math.max(pixels[i],pixels[i+1],pixels[i+2]);
      if(x<3||x>=437||y<3||y>=597) edge=Math.max(edge,level);
      if(level>5) lit++;
    }
    return {edge,lit};
  },data);
  assert.ok(levels.edge<2 && levels.lit>3000,JSON.stringify(levels));
  console.log('PASS rendered aurora fades to black on all four boundaries',levels);
  await api.eval(`window.treeNode=document.querySelector('#tree-focus'); treeNode.focus()`);
  const yaw=await api.eval('+treeNode.dataset.yaw');
  for(const key of ['ArrowUp','ArrowDown']) {
    assert.equal(await api.eval(`treeNode.dispatchEvent(new KeyboardEvent('keydown',{key:'${key}',bubbles:true,cancelable:true}))`),true);
    await delay(85);
    assert.deepEqual(await api.eval('[+treeNode.dataset.pitch,+treeNode.dataset.yaw]'),[0,yaw]);
  }
  await api.key('ArrowRight','ArrowRight',39);
  await api.until(`Math.abs(+treeNode.dataset.yaw-${yaw})>.2`);
  console.log('PASS vertical arrows unhandled, horizontal rotation intact');
  const home=await center('.reading-corner');
  await open();
  assert.equal(await read('d.originals.length'),10);
  assert.equal(await read(`d.originals.find(o=>o.id==='tree').src.startsWith('data:image/png')`),true);
  await api.shot('artifacts/room-originals-editor.png');
  const chair=await api.center('[data-uid="base-chair"]');
  await api.mouse('mousePressed',chair.x,chair.y,{button:'left',clickCount:1});
  await api.mouse('mouseMoved',chair.x+32,chair.y-43,{button:'left',buttons:1});
  await api.mouse('mouseReleased',chair.x+32,chair.y-43,{button:'left',clickCount:1});
  const moved=await read('[d.selectedUid,d.getSelected()?.x,d.getSelected()?.y]');
  assert.equal(moved[0],'base-chair');
  assert.ok(moved[1]>home[0]+2 && moved[2]<home[1]-2);
  assert.deepEqual(await center('.reading-corner'),home);
  await click('#room-decor-undo'); assert.equal(await read('d.history.canUndo'),false);
  await click('#room-decor-redo'); await click('#room-decor-scale-up'); await click('#room-decor-flip');
  await pick('fire'); await click('#room-decor-delete');
  await pick('door'); await api.key('ArrowRight','ArrowRight',39);
  assert.ok(await read(`d.tools['room-decor-delete'].disabled`));
  await pick('tree'); await api.key('ArrowLeft','ArrowLeft',37);
  const rug=await center('.tree-rug');
  await pick('rug'); await click('#room-decor-flip'); await click('#room-decor-rotate-right');
  await click('.room-decor-model'); await click('#room-decor-save');
  const state=await saved();
  assert.equal(state.items.length,1); assert.equal(state.originals.length,5);
  assert.ok((await center('.tree-rug')).every((v,i)=>Math.abs(v-rug[i])<.1));
  assert.ok(!JSON.stringify(state).includes('data:image'));
  assert.equal(await api.eval(`getComputedStyle(document.querySelector('.fireplace-scene')).visibility`),'hidden');
  assert.ok(await api.eval(`document.querySelector('#tree-focus')===treeNode && treeNode.querySelectorAll('.tree-gift').length===6`));
  assert.ok(await api.eval(`['#open-outdoor','.room-companion',...Array.from({length:6},(_,i)=>'#tree-gift-'+i)].every(s=>{
    const el=document.querySelector(s),r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
  })`),'Door, Tiny and six live gifts receive pointer input after applying the draft');
  const applied=await center('.reading-corner');
  assert.ok(applied.every((v,i)=>Math.abs(v-moved[i+1])<.1),JSON.stringify({applied,moved}));
  console.log('PASS original drag, undo/redo, scale, flip, hide, door and tree move alongside a new item');
  await open();
  const originals=await read(`d.originals.map(({id,x,y,hidden})=>[id,x,y,hidden])`);
  const visibleDraft=()=>read(`Array.from(d.itemsEl.querySelectorAll('.room-original'),e=>e.dataset.uid)`);
  const essentials=['base-tree','base-door','base-tiny'];
  await api.click('#room-furnishings');
  assert.deepEqual(await visibleDraft(), essentials);
  await api.click('#room-furnishings');
  assert.equal((await visibleDraft()).length,9);
  assert.deepEqual(await read(`d.originals.map(({id,x,y,hidden})=>[id,x,y,hidden])`),originals);
  await api.click('.room-backdrops [data-backdrop="pine"]');
  assert.equal(await read(`d.canvasEl.dataset.backdrop`),'pine');
  assert.equal(await read(`d.closest('#room').dataset.backdrop`),'brick');
  assert.equal(await read(`d.querySelector('.room-backdrops [aria-pressed=true]').dataset.backdrop`),'pine');
  assert.equal(await read(`getComputedStyle(d.canvasEl).backgroundImage.includes('warm-brick-wall')`),false);
  await click('#room-decor-undo'); assert.equal(await read('d.backdrop'),'brick');
  await click('#room-decor-redo'); assert.equal(await read('d.backdrop'),'pine');
  await click('.room-decor-preset'); await click('#room-decor-clear');
  assert.deepEqual(await visibleDraft(), essentials);
  assert.deepEqual(await read(`d.originals.map(({id,x,y,hidden})=>[id,x,y,hidden])`),originals);
  await click('#room-decor-undo'); await click('#room-decor-undo');
  assert.deepEqual(await read('d.draft'),state.items);
  assert.equal((await visibleDraft()).length,9);
  await pick('fire'); assert.equal(await read('d.itemsEl.querySelectorAll(".room-original").length'),10);
  await click('#room-original-reset'); await click('#room-decor-close');
  assert.deepEqual(await saved(),state); assert.deepEqual(await center('.reading-corner'),applied);
  assert.equal(await read(`d.closest('#room').dataset.backdrop`),'brick');
  console.log('PASS stow, restore, keep individual hiding, undo/redo and cancel a new backdrop');
  for(const [width,height] of [[1440,900],[1024,768],[390,844],[320,568],[844,390]]) {
    await api.viewport(width,height,width<600); await delay(180); await open();
    const differences=await read(`(() => {
      const live=d.liveEl.parentElement.getBoundingClientRect(), frame=d.itemsEl.getBoundingClientRect();
      const relative=(box,r)=>[(box.left+box.width/2-r.left)/r.width,(box.top+box.height/2-r.top)/r.height,box.width/r.width,box.height/r.height];
      const delta=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])));
      const result={};
      for(const o of d.originals.filter(o=>!o.hidden)) {
        const real=document.querySelector('#room '+(o.id==='tree'?'.tree-canvas':o.selector));
        const draft=d.itemsEl.querySelector('[data-uid="'+o.uid+'"]');
        result[o.id]=delta(relative(real.getBoundingClientRect(),live),relative(draft.getBoundingClientRect(),frame));
      }
      result.added=delta(relative(d.liveEl.querySelector('svg').getBoundingClientRect(),live),
        relative(d.itemsEl.querySelector('.room-decor-placed-item > svg').getBoundingClientRect(),frame));
      return result;
    })()`);
    assert.ok(Object.values(differences).every(n=>n<.01),`${width}×${height} ${JSON.stringify(differences)}`);
    assert.ok(await read(`d.backdrops.concat(d.furnishings).every(el=>{
      const box=el.getBoundingClientRect();
      return box.width>=44 && box.height>=44 && el.scrollWidth<=el.clientWidth+1;
    })`),`Backdrop buttons fit at ${width}×${height}`);
    if (width===320) {
      for (const selector of ['.room-backdrops [data-backdrop="plain"]','#room-furnishings']) {
        const {x,y}=await api.center(selector);
        await api.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
        await api.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await delay(150);
      }
      assert.equal(await read('d.backdrop'),'plain');
      assert.deepEqual(await visibleDraft(),essentials);
    }
    await click('#room-decor-close');
  }
  console.log('PASS live room and preview centres and sizes match within 1% at five viewports');
  await api.viewport(1440,900);
  await api.eval('navigator.serviceWorker.ready.then(()=>true)');
  await api.send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  await api.reload(); await boot();
  assert.deepEqual(await saved(),state);
  await api.viewport(390,844,true); await delay(300);
  const mobile=await center('.reading-corner');
  assert.ok(mobile.every((v,i)=>Math.abs(v-applied[i])<.15));
  await api.shot('artifacts/room-originals-phone.png');
  await open(); await click('#room-decor-save');
  assert.deepEqual(await saved(),state);
  await open(); await click('#room-original-reset'); await click('#room-decor-save');
  assert.deepEqual((await saved()).originals,[]); assert.deepEqual((await saved()).items,state.items);
  assert.equal(await api.eval(`getComputedStyle(document.querySelector('.fireplace-scene')).visibility`),'visible');
  console.log('PASS cancel, offline reload, resize, repeat save and original reset without losing additions');
  const visibleLive=()=>read(`['.tree-rug','.window-scene','.room-garland','.room-shelf','.fireplace-scene','.reading-corner','.record-dock','.tree-viewport','.room-door','.room-companion'].filter(s=>getComputedStyle(d.liveEl.parentElement.querySelector(s)).visibility==='visible')`);
  for(const [preset,backdrop] of [['cozy','pine'],['festive','plain'],['minimal','brick']]) {
    await open();
    await api.click(`.room-backdrops [data-backdrop="${backdrop}"]`);
    await api.click(`.room-decor-preset[data-preset="${preset}"]`);
    assert.deepEqual(await visibleDraft(),essentials);
    const draftWall=await read('getComputedStyle(d.canvasEl).backgroundImage');
    const draftFloor=await read(`getComputedStyle(d.canvasEl,'::after').backgroundImage`);
    const draft=await read('d.draft');
    await api.click('#room-decor-save');
    const stored=await saved();
    assert.equal(stored.backdrop,backdrop);
    assert.equal(stored.originals.filter(i=>i.stowed).length,7);
    assert.deepEqual(stored.items,draft);
    if (backdrop==='plain') { await api.reload(); await boot(); }
    assert.deepEqual(await visibleLive(),['.tree-viewport','.room-door','.room-companion']);
    assert.equal(await read(`d.closest('#room').dataset.backdrop`),backdrop);
    assert.equal(await read(`d.liveEl.children.length`),draft.length);
    const wall=await read(`getComputedStyle(document.querySelector('#room > .room-wall')).backgroundImage`);
    assert.equal(wall.includes('warm-brick-wall'),backdrop==='brick');
    if(backdrop!=='brick') {
      assert.equal(wall,draftWall);
      assert.equal(await read(`getComputedStyle(d.liveEl.parentElement,'::after').backgroundImage`),draftFloor);
    }
    console.log('PASS offline',preset,backdrop,'has a single furniture set on the chosen wall and floor');
  }
  await open(); await pick('window'); await click('#room-decor-save');
  assert.deepEqual(await visibleLive(),['.window-scene','.tree-viewport','.room-door','.room-companion']);
  const legacy={version:1,items:(await saved()).items};
  await api.run((k,value)=>localStorage.setItem(k,JSON.stringify(value)),key,legacy);
  await api.reload(); await boot();
  assert.deepEqual(await saved(),legacy);
  assert.deepEqual(await visibleLive(),['.tree-viewport','.room-door','.room-companion']);
  await open(); await click('#room-furnishings'); await click('#room-decor-save');
  await api.reload(); await boot();
  assert.equal((await visibleLive()).length,10);
  assert.deepEqual((await saved()).items,legacy.items);
  console.log('PASS individual restoration, legacy preset read without writes and explicit restoration across reload');
  assert.deepEqual(api.errors,[]);
} finally { await api.close(); }
