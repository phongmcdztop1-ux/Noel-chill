import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch, delay } from './cdp.mjs';
import { finishStory } from './story.mjs';

const api = await launch();
const out = resolve('artifacts'); mkdirSync(out, { recursive: true });
const downloads = resolve(out, 'decor-downloads'); mkdirSync(downloads, { recursive: true });
const report = { checks: [], layouts: [], performance: {} };
const ok = (name, value) => { assert.ok(value, name); report.checks.push(name); console.log('PASS', name); };
const base = process.env.NOEL_URL || 'http://127.0.0.1:8080/';
const motion = async reduce => {
  await api.eval(`document.documentElement.dataset.motion='${reduce?'reduce':'full'}';try{localStorage.setItem('noel-motion-v1','${reduce?'reduce':'full'}')}catch{}`);
};
const ready = () => api.until('document.documentElement?.dataset.appReady === "true"');
const stage = n => api.until(`document.querySelector('.decor-shell')?.dataset.step === '${n}'`);
const choose = id => api.click(`label:has(#${id})`);
async function reachTreeLine() {
  await motion(true); await api.eval('document.getElementById("intro").focus()');
  for (let i = 0; i < 7; i++) { await api.key('Enter', 'Enter', 13); await delay(50); }
  await api.until('document.querySelector(".story-layer")?.dataset.step === "7"');
}
async function room() {
  await finishStory(api); const r = await api.center('#open-gift');
  await api.mouse('mousePressed', r.x, r.y, { button: 'left', clickCount: 1 }); await delay(1750);
  await api.mouse('mouseReleased', r.x, r.y, { button: 'left', clickCount: 1 });
  await api.until('!!document.getElementById("room")'); await delay(180);
}
async function layout(w, h, text = false) {
  await api.viewport(w, h, w < 600); await api.eval(`document.documentElement.style.fontSize=${text ? '"32px"' : '""'}`); await delay(130);
  const result = await api.eval(`(() => {
    const rect = e => { const r = e.getBoundingClientRect(); return { x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom }; };
    const d = document.getElementById('decor-dialog'), options=document.getElementById('decor-options');
    const next=document.getElementById('decor-next'), close=document.getElementById('decor-close'), canvas=d.querySelector('canvas'),preview=d.querySelector('.decor-preview');
    const hit = e => { const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;const target=document.elementFromPoint(x,y);return !!target && e.contains(target); };
    return { dialog:rect(d),preview:rect(canvas),next:rect(next),close:rect(close),doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],
      options:[options.clientWidth,options.scrollWidth],centered:Math.abs(canvas.getBoundingClientRect().x+canvas.getBoundingClientRect().width/2-preview.getBoundingClientRect().x-preview.getBoundingClientRect().width/2)<2,
      nextReachable:hit(next),closeReachable:hit(close),render:canvas.dataset.renderer };
  })()`);
  report.layouts.push({ viewport: [w, h], text200: text, ...result });
  const fits = result.dialog.x >= -1 && result.dialog.y >= -1 && result.dialog.right <= w + 1 && result.dialog.bottom <= h + 1
    && result.preview.w >= 85 && result.preview.h >= 135 && result.options[1] <= result.options[0] + 1
    && result.doc[0] <= w + 1 && result.centered && result.nextReachable && result.closeReachable;
  if (!fits) console.log('LAYOUT-DEBUG', JSON.stringify({ w, h, text, ...result }));
  ok(`Studio fits with a visible tree and reachable navigation at ${w}×${h}${text ? ' / text 200%' : ''}`, fits);
}
try {
  await api.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloads, eventsEnabled: true });
  await api.viewport(1440, 900); await api.goto(base); await ready();await motion(true);
  await reachTreeLine();
  ok('Tiny reaches the existing tree sentence before the studio opens', await api.eval('document.querySelector(".story-copy").textContent.includes("cây thông")'));
  await api.until('!!document.getElementById("decor-dialog")?.open'); await stage(0); await delay(220);
  ok('Tiny automatically opens Decor my tree at the tree sentence', await api.eval('document.getElementById("decor-title").textContent.includes("Decor my tree")'));
  ok('Studio uses a native modal and focuses its step heading', await api.eval('document.getElementById("decor-dialog").matches(":modal") && document.activeElement.id === "decor-step-title"'));
  ok('First step has twelve tree forms and future steps wait for construction', await api.eval('document.querySelectorAll("input[name=decor-shape]").length === 12 && document.getElementById("decor-step-1").disabled'));
  ok('3D preview initializes without a renderer error', await api.eval('!!document.querySelector(".decor-preview canvas").dataset.renderer && !document.querySelector(".tree-render-error") && !document.querySelector(".decor-preview canvas").dataset.renderError'));
  await api.shot(out + '/decor-01-shape.png');
  await api.click('.decor-preset-2'); await choose('decor-shape-2');
  await api.click('#decor-next'); await stage(1); await delay(200);
  ok('Preset prepares a coordinated palette for subsequent steps', await api.eval('document.getElementById("decor-foliage-2").checked'));
  ok('Foliage offers 24 botanical architectures independently of six colors',await api.eval('document.querySelectorAll("input[name=decor-species]").length===24 && document.querySelectorAll("input[name=decor-foliage]").length===6 && document.getElementById("decor-species-3").checked'));
  const low = await api.eval('document.querySelector(".decor-preview canvas").dataset.needles');
  await api.eval('document.getElementById("decor-density").focus()'); await api.key('End', 'End', 35);
  await api.until(`+document.querySelector(".decor-preview canvas").dataset.needles > ${+low}`, 4000);
  ok('Density slider changes the number of individual needle blades', +(await api.eval('document.querySelector(".decor-preview canvas").dataset.needles')) > +low);
  await choose('decor-species-4');await choose('decor-foliage-0'); await api.shot(out + '/decor-02-foliage.png');
  const foliageBuilds=await api.eval('document.querySelector(".decor-preview canvas").dataset.foliageBuilds');
  await api.click('#decor-next'); await stage(2); await choose('decor-lights-4'); await choose('decor-light_motion-2');
  ok('LED stage offers seven palettes and four animation rhythms', await api.eval('document.querySelectorAll("input[name=decor-lights]").length===7 && document.querySelectorAll("input[name=decor-light_motion]").length===4'));
  await api.click('#decor-next'); await stage(3); await choose('decor-ornaments-3'); await choose('decor-garland-1');
  await api.eval('document.getElementById("decor-ornament_count").focus()'); await api.key('End', 'End', 35);
  ok('Ornaments and garland have separate independent choices', await api.eval('document.getElementById("decor-ornaments-3").checked && document.getElementById("decor-garland-1").checked && document.getElementById("decor-ornament_count").value==="60"'));
  ok('Changing LED and decorations reuses the detailed foliage mesh',await api.eval('document.querySelector(".decor-preview canvas").dataset.foliageBuilds')===foliageBuilds);
  await api.click('#decor-next'); await stage(4); await choose('decor-topper-0'); await api.shot(out + '/decor-05-topper.png');
  await api.click('#decor-next'); await stage(5); await choose('decor-base-1'); await api.fill('#decor-tree-name', 'Điều ước của Phong ✨');
  await api.fill('#decor-tree-name', '');
  ok('An empty name cannot finish or persist an invalid tree', await api.eval('document.getElementById("decor-next").disabled && document.getElementById("decor-tree-name").getAttribute("aria-invalid")==="true"'));
  await api.fill('#decor-tree-name', 'Điều ước của Phong ✨');
  await api.click('#decor-step-1'); await stage(1);
  ok('Revisiting a step keeps previously chosen parts and the complete preview', await api.eval('document.querySelector(".decor-preview canvas").dataset.stage === "5" && document.getElementById("decor-foliage-0").checked'));
  for (const [w,h] of [[320,568],[360,800],[390,844],[600,900],[768,1024],[1024,768],[1440,900],[1920,1080],[2560,1440],[844,390],[667,375]]) await layout(w,h);
  await layout(390,844,true); await api.eval('document.documentElement.style.fontSize=""');
  await api.viewport(390,844,true); await api.click('#decor-step-5'); await stage(5); await api.shot(out + '/decor-mobile.png');
  // Native radio keyboard behavior is preserved despite the custom card presentation.
  await api.click('#decor-step-4'); await stage(4); await api.eval('document.getElementById("decor-topper-0").focus()'); await api.key('ArrowRight','ArrowRight',39);
  ok('Arrow keys select the next native radio option', await api.eval('document.getElementById("decor-topper-1").checked'));
  const yaw = await api.eval('+document.getElementById("decor-tree-focus").dataset.yaw');
  const r = await api.center('#decor-tree-focus');
  await api.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x,y:r.y,id:1}]});
  for(let i=1;i<=5;i++){await api.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:r.x+i*10,y:r.y-i*3,id:1}]});await delay(20);}
  await api.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await delay(100);
  ok('Touch rotates and tilts the 3D preview without scrolling the room', await api.eval(`Math.abs(+document.getElementById('decor-tree-focus').dataset.yaw-${yaw})>.2 && Math.abs(+document.getElementById('decor-tree-focus').dataset.pitch)>0 && scrollY===0`));
  await api.click('.decor-reset-view'); await delay(80);
  ok('Reset view restores the tree without changing the design', await api.eval('Math.abs(+document.getElementById("decor-tree-focus").dataset.yaw)<.01 && Math.abs(+document.getElementById("decor-tree-focus").dataset.pitch)<.01'));
  await api.click('#decor-step-5'); await stage(5); await delay(180);
  await api.eval('window.treeExportSource=null;const drawImage=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(source,...args){if(this.canvas.width===1200&&this.canvas.height===1600&&source.classList?.contains("tree-canvas"))window.treeExportSource=[source.width,source.height];return drawImage.call(this,source,...args)}');
  await api.click('#decor-save-image');
  await api.until('document.querySelector(".decor-save-status").textContent.includes("đã được")');
  // Browser.downloadWillBegin is queued independently of the WASM status update.
  const treeDownload=()=>api.downloads.find(d => d.suggestedFilename === 'cay-thong-cua-minh.png');
  for (let i=0; i<50 && !treeDownload(); i++) await delay(60);
  const download = treeDownload();
  assert.ok(download, 'PNG download began');
  await api.until('!document.getElementById("decor-save-image").disabled');
  for (let i = 0; i < 30 && download.state !== 'completed'; i++) await delay(60);
  const image = readFileSync(resolve(downloads, download.suggestedFilename));
  ok('Tree image export downloads a complete 1200×1600 PNG', download.state === 'completed'
    && image.subarray(1,4).toString() === 'PNG' && image.readUInt32BE(16) === 1200 && image.readUInt32BE(20) === 1600 && image.length > 50000);
  ok('A phone exports a complete tree at full resolution and restores the live preview',await api.eval('treeExportSource[0]===900&&treeExportSource[1]===1227&&document.querySelector(".decor-preview canvas").width<900'));
  await api.viewport(1440,900); await delay(130); await api.shot(out + '/decor-complete.png');
  await motion(false); await api.mouse('mouseMoved',3,3); await delay(900);
  const before=await api.eval('+document.querySelector(".decor-preview canvas").dataset.frames');
  await delay(700); const after=await api.eval('({frames:+document.querySelector(".decor-preview canvas").dataset.frames,draws:+document.querySelector(".decor-preview canvas").dataset.drawCalls,needles:+document.querySelector(".decor-preview canvas").dataset.needles,triangles:+document.querySelector(".decor-preview canvas").dataset.triangles,branches:+document.querySelector(".decor-preview canvas").dataset.branches,renderer:document.querySelector(".decor-preview canvas").dataset.renderer})');
  report.performance={...after,framesIn700ms:after.frames-before};
  ok('Detailed needle blades and branches render in three GPU draws', after.renderer==='webgl' && after.draws===3 && after.needles>10000 && after.triangles>40000 && after.frames-before>5);
  await motion(true); await delay(180); const reducedBefore=await api.eval('document.querySelector(".decor-preview canvas").dataset.frames');await delay(200);
  ok('Reduced motion stops repeated drawing in the studio', await api.eval('document.querySelector(".decor-preview canvas").dataset.frames')===reducedBefore);
  const draft=await api.eval('document.getElementById("decor-tree-focus").dataset.design');
  await api.click('#decor-next');await api.until('!document.getElementById("decor-dialog")');
  ok('Finishing returns to the next Tiny sentence and saves the exact design',await api.eval('document.querySelector(".story-layer")?.dataset.step==="8" && localStorage.getItem("noel-tree-v1")')===draft);
  await room();
  ok('The room renders the personalized tree with all six gift buttons',await api.eval('document.getElementById("tree-focus").dataset.design')===draft && await api.eval('document.querySelectorAll(".tree-gift").length===6'));
  await api.click('#decor-open');await stage(0);await api.until('document.getElementById("decor-dialog").open');
  await motion(false);await delay(150);
  const coveredFrames=await api.eval('document.querySelector("#room .tree-canvas").dataset.frames');await delay(200);
  ok('Opening the studio suspends rendering of the room tree behind it',await api.eval('document.querySelector("#room .tree-canvas").dataset.frames')===coveredFrames);
  await motion(true);
  await choose('decor-shape-3');await api.key('Escape','Escape',27);await api.until('!document.getElementById("decor-dialog")');
  ok('Escape discards an unfinished edit and returns focus to the room opener',await api.eval('document.activeElement.id==="decor-open" && document.getElementById("tree-focus").dataset.design')===draft);
  await api.reload();await ready();await room();
  ok('Saved tree survives a reload and the original story/hold sequence',await api.eval('document.getElementById("tree-focus").dataset.design')===draft);
  await api.click('#tree-gift-0');await api.until('document.getElementById("wish-dialog").open');await api.click('#close-wish');
  ok('A gift still opens and restores focus on the custom needle tree',await api.eval('document.activeElement.id==="tree-gift-0"'));
  await api.click('#decor-open');await stage(0);
  await api.eval('window.originalTreeStore=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==="noel-tree-v1")throw new DOMException("blocked","SecurityError");return window.originalTreeStore.call(this,k,v)}');
  await choose('decor-shape-1');await api.click('#decor-step-5');await stage(5);await api.fill('#decor-tree-name','Cây tạm xinh');await api.click('#decor-next');await api.until('!document.getElementById("decor-dialog")');
  ok('Blocked storage still applies the tree for the current visit with an honest message',await api.eval('document.getElementById("tree-focus").dataset.design.includes("tree-v2~1~") && document.getElementById("toast").textContent.includes("chặn lưu")'));
  await api.eval('Storage.prototype.setItem=window.originalTreeStore;localStorage.setItem("noel-tree-v1","tree-v1~999~broken")');await api.reload();await ready();await room();
  ok('Corrupt tree data falls back to a usable default',await api.eval('document.getElementById("tree-focus").dataset.design.startsWith("tree-v2~0~0~78") && !document.querySelector(".tree-render-error")'));
  await api.eval('localStorage.setItem("noel-tree-v1","tree-v1~2~4~91~3~2~65~1~48~2~5~1~0~C%C3%A2y%20c%C5%A9")');await api.reload();await ready();await room();
  ok('An existing v1 tree migrates without losing shape, colors or its Vietnamese name',await api.eval('document.getElementById("tree-focus").dataset.design==="tree-v2~2~4~91~3~2~65~1~48~2~5~1~0~C%C3%A2y%20c%C5%A9~0" && document.querySelector("#room .tree-canvas").dataset.species==="0"'));
  ok('The complete decoration flow has no uncaught browser errors',api.errors.length===0);
  report.errors=api.errors;report.httpErrors=api.responses;report.complete=true;
} catch(error) {report.failure=error.stack;report.errors=api.errors;try{await api.shot(out+'/decor-failure.png');report.failureText=await api.eval('document.body.innerText.slice(-6000)');}catch{}console.error(error);process.exitCode=1;}
finally {writeFileSync(out+'/decor-report.json',JSON.stringify(report,null,2));await api.close();}
