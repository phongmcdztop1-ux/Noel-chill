// Exercise real rendered output for every visual choice, context restoration and the fallback.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch, delay } from './cdp.mjs';
import { enterRoom, openStudio } from './story.mjs';

const api = await launch();
const out = resolve('artifacts/tree-variants'); mkdirSync(out, { recursive: true });
const report = { checks: [], groups: [], layouts: [] };
const ok = (name, value) => { assert.ok(value, name); report.checks.push(name); console.log('PASS', name); };
const ready = () => api.until('document.documentElement?.dataset.appReady === "true"');
const choose = (field, i) => api.click(`label:has(#decor-${field}-${i})`);
const step = async n => { await api.click(`#decor-step-${n}`); await api.until(`document.querySelector('.decor-shell')?.dataset.step === '${n}'`); };
const reduced=async reduce=>{
  await api.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }] });
  try{await api.eval(`document.documentElement.dataset.motion='${reduce?'reduce':'full'}';try{localStorage.setItem('noel-motion-v1','${reduce?'reduce':'full'}')}catch{}`)}catch{}
};
async function studio() {
  await ready(); await api.eval('document.getElementById("intro").focus()');
  await openStudio(api);
  for (let i = 0; i < 5; i++) await api.click('#decor-next');
  await api.until('document.querySelector(".decor-shell").dataset.step === "5"');
  await delay(100);
}
async function treeImage(name) {
  await delay(90);
  const box = await api.eval(`(()=>{const r=document.querySelector('.decor-preview canvas').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,scale:1}})()`);
  const { data } = await api.send('Page.captureScreenshot', { format: 'png', clip: box, captureBeyondViewport: false });
  const bytes = Buffer.from(data, 'base64'); writeFileSync(resolve(out, name + '.png'), bytes);
  return { name, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length };
}
async function group(field, at, count) {
  await step(at);
  const images = [];
  for (let i = 0; i < count; i++) { await choose(field, i); images.push(await treeImage(`${field}-${i}`)); }
  report.groups.push({ field, images });
  ok(`Every ${field} choice changes the actual tree image (${count} variants)`, new Set(images.map(i => i.sha256)).size === count && images.every(i => i.bytes > 8000));
}
try {
  await api.viewport(1440, 900); await reduced(true); await api.goto(process.env.NOEL_URL || 'http://127.0.0.1:8080/'); await ready(); await reduced(true);
  await studio();
   await group('shape', 0, 12); await choose('shape', 0);
   await group('species', 1, 6); await choose('species', 0);
  await group('foliage', 1, 6); await choose('foliage', 0);
  await group('lights', 2, 7); await choose('lights', 0);
  await group('ornaments', 3, 12); await choose('ornaments', 0);
  await group('garland', 3, 4); await choose('garland', 0);
  await group('topper', 4, 6); await choose('topper', 0);
  await group('base', 5, 4); await choose('base', 0);

  // All six construction stages, including the menu content, fit on small and large screens.
  for (const [w,h,text] of [[320,568,false],[390,844,false],[760,900,false],[1440,900,false],[667,375,false],[390,480,false],[320,480,false],[390,844,true]]) {
    await api.viewport(w,h,w<600); await api.eval(`document.documentElement.style.fontSize=${text ? '"32px"' : '""'}`);
    for (let i=0;i<6;i++) {
      await step(i);
      const result = await api.eval(`(() => {
        const d=document.getElementById('decor-dialog'),o=document.getElementById('decor-options'),preview=d.querySelector('.decor-preview'),c=preview.querySelector('canvas');
        const r=preview.getBoundingClientRect(),b=c.getBoundingClientRect(),n=document.getElementById('decor-next').getBoundingClientRect();
        const visibleControls=[...d.querySelectorAll('button:not(:disabled),.decor-choice')].filter(e=>{const b=e.getBoundingClientRect();return b.top>=r.top&&b.bottom<=n.bottom});
        return {step:d.querySelector('.decor-shell').dataset.step,overflow:o.scrollWidth>o.clientWidth+1,
          centered:Math.abs(b.x+b.width/2-r.x-r.width/2)<2,
          preview:{w:b.width,h:b.height,canvasRatio:b.width/b.height},
          nextReachable:document.elementFromPoint(n.x+n.width/2,n.y+n.height/2)?.closest('#decor-next')?.id==='decor-next',
          doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],
          targets:visibleControls.every(e=>{const b=e.getBoundingClientRect();return b.width>=43.5&&b.height>=43.5}),
          smallTargets:visibleControls.filter(e=>{const b=e.getBoundingClientRect();return b.width<43.5||b.height<43.5}).map(e=>({id:e.id,class:e.className,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}))};
      })()`);
      report.layouts.push({viewport:[w,h],text200:text,...result});
      ok(`Step ${i+1} stays centered, fits and keeps reachable controls at ${w}×${h}${text?' / text 200%':''}`,
        !result.overflow && result.centered && result.nextReachable && result.doc[0]<=w+1
        && Math.abs(result.preview.canvasRatio-440/600)<.01 && result.preview.h>=110 && result.targets);
    }
  }
  await api.eval('document.documentElement.style.fontSize=""'); await api.viewport(1440,900);
  await step(5);
  const before=await api.eval('+document.querySelector(".decor-preview canvas").dataset.frames');
  await api.eval('window.treeGL=document.querySelector(".decor-preview canvas").getContext("webgl");window.treeContextControl=window.treeGL.getExtension("WEBGL_lose_context");window.treeContextControl.loseContext()');
  await api.until('document.querySelector(".decor-preview canvas").dataset.contextLost === "true"');
  await api.eval('window.treeContextControl.restoreContext()');
  await api.until(`!document.querySelector('.decor-preview canvas').dataset.contextLost && +document.querySelector('.decor-preview canvas').dataset.frames > ${before}`);
  ok('WebGL context restoration rebuilds buffers and resumes rendering',await api.eval('document.querySelector(".decor-preview canvas").dataset.drawCalls === "3" && !document.querySelector(".tree-render-error")'));

  await reduced(false); await api.eval('document.getElementById("decor-step-title").focus()'); await api.mouse('mouseMoved',3,3); await delay(150);
  await api.eval('window.hiddenDescriptor=Object.getOwnPropertyDescriptor(Document.prototype,"hidden");Object.defineProperty(Document.prototype,"hidden",{configurable:true,get:()=>true});document.dispatchEvent(new Event("visibilitychange"))');
  const hiddenFrames=await api.eval('document.querySelector(".decor-preview canvas").dataset.frames');await delay(250);
  ok('Hidden document suspends the tree renderer',await api.eval('document.querySelector(".decor-preview canvas").dataset.frames')===hiddenFrames);
  await api.eval('Object.defineProperty(Document.prototype,"hidden",window.hiddenDescriptor);document.dispatchEvent(new Event("visibilitychange"))');
  await api.until(`+document.querySelector('.decor-preview canvas').dataset.frames > ${hiddenFrames}`);
  ok('Returning to the visible document resumes rendering',true);

  const { identifier }=await api.send('Page.addScriptToEvaluateOnNewDocument',{source:`
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(kind,...args){
      if(this.classList.contains('tree-canvas')&&kind==='webgl')return null;
      return get.call(this,kind,...args);
    };
  `});
  await reduced(true);await api.reload();await studio();
  const fallback=await api.eval(`(()=>{const c=document.querySelector('.decor-preview canvas'),data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let painted=0,top=0,bottom=0;for(let i=3;i<data.length;i+=4){if(data[i]>20){painted++;const y=Math.floor((i-3)/4/c.width);if(y<c.height*.23)top++;if(y>c.height*.85)bottom++;}}return {backend:c.dataset.renderer,painted,top,bottom,frames:+c.dataset.frames}})()`);
  report.fallback=fallback;
  ok('WebGL unavailable still renders foliage, topper and vessel with Canvas2D',fallback.backend==='canvas'&&fallback.painted>2000&&fallback.top>20&&fallback.bottom>20);
  await api.shot(resolve(out,'fallback-studio.png'));
  const r=await api.center('#decor-tree-focus');await api.mouse('mouseMoved',r.x,r.y);await api.mouse('mousePressed',r.x,r.y,{button:'left',clickCount:1});await api.mouse('mouseMoved',r.x+70,r.y-25,{buttons:1});await api.mouse('mouseReleased',r.x+70,r.y-25,{button:'left',clickCount:1});
  await api.until('Math.abs(+document.getElementById("decor-tree-focus").dataset.yaw)>.2&&+document.getElementById("decor-tree-focus").dataset.pitch===0');
  report.fallbackRotation=await api.eval('({yaw:+document.getElementById("decor-tree-focus").dataset.yaw,pitch:+document.getElementById("decor-tree-focus").dataset.pitch})');
  ok('Canvas fallback retains horizontal rotation with pitch locked',report.fallbackRotation.pitch===0);
  await api.eval('window.originalCreateURL=URL.createObjectURL;URL.createObjectURL=()=>{throw new Error("unavailable")}');
  await api.click('#decor-save-image');await api.until('document.querySelector(".decor-save-status").textContent.includes("Chưa tải được")');
  ok('An image export failure keeps the studio usable and permits retry',await api.eval('!document.getElementById("decor-save-image").disabled&&!document.getElementById("decor-next").disabled'));
  await api.eval('URL.createObjectURL=window.originalCreateURL');
  await api.send('Page.removeScriptToEvaluateOnNewDocument',{identifier});

  // Check the normal-motion studio construction, not only its reduced-motion shortcut.
  await reduced(false); await api.reload(); await ready();
  await api.eval(`window.treeReveals=[];const originalUniform=WebGLRenderingContext.prototype.uniform1fv;
    WebGLRenderingContext.prototype.uniform1fv=function(location,values){
      // Record only the Decor studio preview so the room tree's own reveal
      // values cannot satisfy the construction-layer waits prematurely.
      if(values.length===6 && this.canvas && this.canvas.closest && this.canvas.closest('.decor-preview'))treeReveals.push(Array.from(values));
      return originalUniform.call(this,location,values);
    };`);
  await enterRoom(api);
  await api.click('#decor-open');
  await api.until('document.getElementById("decor-dialog")?.open', 8000);
  await api.until('document.querySelector(".decor-shell")?.dataset.step === "0" && !!document.querySelector("#decor-tree-focus canvas.tree-canvas")?.dataset.needles', 8000);
  ok('Decor my tree opens from the room in full motion', await api.eval('document.getElementById("decor-dialog").matches(":modal") && !document.querySelector(".story-layer")'));
  for(let layer=1;layer<6;layer++){
    await api.click('#decor-next');
    await api.until(`treeReveals.some(a=>a[${layer}]>=.999)`);
    ok(`Construction layer ${layer} grows through intermediate GPU frames`,await api.eval(`treeReveals.some(a=>a[${layer}]>0&&a[${layer}]<.3)&&treeReveals.some(a=>a[${layer}]>=.3&&a[${layer}]<.95)`));
  }
  report.buildFrames=await api.eval('treeReveals.length');
  await api.click('#decor-next');
  ok('Finishing freezes choices during the final celebration',await api.eval('document.querySelector(".decor-fields").disabled && document.getElementById("decor-next").disabled'));
  await api.until('!document.getElementById("decor-dialog")');
  ok('Normal-motion celebration returns to the room with the saved tree',await api.eval('!!document.getElementById("room") && !!localStorage.getItem("noel-tree-v1") && !document.getElementById("decor-dialog")'));
  ok('All variants and recovery paths have no uncaught browser errors',api.errors.length===0);
  report.errors=api.errors;report.complete=true;
} catch(error) {report.failure=error.stack;report.errors=api.errors;try{await api.shot(resolve(out,'failure.png'));}catch{}console.error(error);process.exitCode=1;}
finally {writeFileSync(resolve('artifacts/tree-render-report.json'),JSON.stringify(report,null,2));await api.close();}
