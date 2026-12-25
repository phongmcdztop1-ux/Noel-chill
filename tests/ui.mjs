import { mkdirSync, readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { launch, delay } from './cdp.mjs';
import { finishStory } from './story.mjs';
const base=process.env.NOEL_URL||'http://127.0.0.1:8080/';
const out=resolve('artifacts');mkdirSync(out,{recursive:true});mkdirSync(out+'/downloads',{recursive:true});
const startedAt=Date.now();
const api=await launch();const results={environment:{gpu:!!process.env.NOEL_GPU,viewport:[1440,900],browser:await api.send('Browser.getVersion')},checks:[],performance:{},layouts:[]};
const ok=(name,value)=>{assert.ok(value,name);results.checks.push(name);console.log('PASS',name);};
const ready=()=>api.until('document.documentElement?.dataset.appReady === "true"');
const media=async reduce=>{
  await api.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduce?'reduce':'no-preference'}]});
  try{await api.eval(`document.documentElement.dataset.motion='${reduce?'reduce':'full'}';try{localStorage.setItem('noel-motion-v1','${reduce?'reduce':'full'}')}catch{}`)}catch{}
};
async function perf(label){
  const before=(await api.send('Performance.getMetrics')).metrics;
  const frames=await api.eval(`new Promise(resolve=>{const a=[];let last=performance.now();const start=last;function f(t){a.push(t-last);last=t;if(t-start<1500)requestAnimationFrame(f);else{a.sort((x,y)=>x-y);resolve({fps:+(a.length/((t-start)/1000)).toFixed(1),p95ms:+a[Math.floor(a.length*.95)].toFixed(1),frames:a.length});}}requestAnimationFrame(f);})`);
  const after=(await api.send('Performance.getMetrics')).metrics;const metric=(a,n)=>a.find(x=>x.name===n)?.value||0;
  frames.mainThreadBusyPercent=+((metric(after,'TaskDuration')-metric(before,'TaskDuration'))/(metric(after,'Timestamp')-metric(before,'Timestamp'))*100).toFixed(1);
  results.performance[label]=frames;console.log('PERF',label,frames);
}
async function enter(){
  await media(true);await api.eval('document.getElementById("intro").focus()');
  await finishStory(api);
  await api.until('!!document.getElementById("open-gift")');
  const r=await api.center('#open-gift');await api.mouse('mousePressed',r.x,r.y,{button:'left',clickCount:1});await delay(1750);await api.mouse('mouseReleased',r.x,r.y,{button:'left',clickCount:1});
  await api.until('!!document.getElementById("room")');await delay(180);await media(false);
}
async function wish(i){
  // The projected 3D gifts move while the tree settles; stop auto-rotation and
  // wait for a stable layout before aiming a pointer click at the requested gift.
  await api.eval('document.getElementById("tree-focus").focus()');
  await treeSettled();
  const r=await api.center(`#tree-gift-${i}`);
  await api.mouse('mouseMoved',r.x,r.y);await api.mouse('mousePressed',r.x,r.y,{button:'left',clickCount:1});await delay(60);await api.mouse('mouseReleased',r.x,r.y,{button:'left',clickCount:1});
  await api.until(`document.getElementById("wish-dialog").open && document.getElementById("wish-dialog").classList.contains("is-wish-${i}")`);
}
async function closeWish(){await api.key('Escape','Escape',27);await api.until('!document.getElementById("wish-dialog").open && !document.getElementById("wish-title").textContent');}
const treeSettled=()=>api.run(async()=>{
  const rects=()=>[...document.querySelectorAll('.tree-gift')].map(b=>{const r=b.getBoundingClientRect();return [r.x,r.y];});
  let prev=null,stable=0;const start=performance.now();
  while(performance.now()-start<4000){
    const cur=rects();
    if(prev&&cur.length===6&&cur.every((p,i)=>Math.abs(p[0]-prev[i][0])<.25&&Math.abs(p[1]-prev[i][1])<.25))stable+=60;else stable=0;
    if(stable>=180)return true;
    prev=cur;await new Promise(r=>requestAnimationFrame(r));await new Promise(r=>setTimeout(r,50));
  }
  return false;
});
// Measure button coordinates after the dialog's entrance transform has settled.
const settled=selector=>api.run(async s=>{
  const dialog=document.querySelector(s);
  await Promise.all(dialog.getAnimations().filter(a=>a.effect.target===dialog).map(a=>a.finished));
},selector);
try{
  await api.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:resolve(out,'downloads'),eventsEnabled:true});
  await api.viewport(1440,900);await api.goto(base);await ready();await delay(700);
  ok('HTML bootstrap hides when app is ready',await api.eval('getComputedStyle(document.getElementById("boot")).display === "none"'));
  await perf('intro');await api.shot(out+'/intro-desktop.png');
  await media(true);await api.eval('document.getElementById("intro").focus()');await finishStory(api);
  await api.until('!!document.getElementById("open-gift")');await media(false);await perf('intro-gift');await media(true);
  let r=await api.center('#open-gift');await api.mouse('mousePressed',r.x,r.y,{button:'left',clickCount:1});await delay(300);await api.mouse('mouseReleased',r.x,r.y,{button:'left',clickCount:1});await delay(180);
  ok('Releasing an unfinished hold cancels opening',await api.eval('!!document.getElementById("intro") && !document.getElementById("intro").classList.contains("is-holding")'));
  await api.eval('document.getElementById("open-gift").focus()');await api.keydown(' ','Space',32);await delay(1750);await api.keyup(' ','Space',32);await api.until('!!document.getElementById("room")');await delay(500);
  ok('Keyboard hold enters the room',true);await media(false);
  if(await api.eval('document.querySelector(".tree-rotation-toggle").getAttribute("aria-pressed")==="true"'))await api.click('.tree-rotation-toggle');
  await api.eval('document.getElementById("room-title").focus()');await api.mouse('mouseMoved',5,5);await perf('room');
  results.dom=await api.eval('({room:document.querySelectorAll("#room *").length,tree:document.querySelectorAll(".tree-viewport *").length})');
   // Budget includes the six 3D SVG gifts plus the aurora, stardust, train and
  // miniature ground-gift FX layers; the WebGL tree itself stays outside DOM.
  ok('Detailed foliage and six SVG room gifts keep the tree DOM compact',results.dom.tree<400);await api.eval('document.getElementById("audio").pause()');await api.shot(out+'/room-desktop.png');
  for(const [w,h]of[[360,800],[390,844],[768,1024],[1280,720],[1920,1080],[844,390]]){
    await api.viewport(w,h,w<500);await delay(100);
    const layout=await api.eval('({width:innerWidth,scroll:Math.max(document.documentElement.scrollWidth,document.querySelector(".room-content").scrollWidth),height:document.documentElement.scrollHeight,buttons:[...document.querySelectorAll(".tree-gift,#play-button,#decor-open,#personalize-button")].map(e=>({w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}))})');
    results.layouts.push({viewport:[w,h],...layout});ok(`No horizontal overflow ${w}×${h}`,layout.scroll<=w+1);ok(`Main touch targets 44px ${w}×${h}`,layout.buttons.every(b=>b.w>=44&&b.h>=44));
    await api.shot(`${out}/room-${w}x${h}.png`);
  }
  await api.viewport(390,844,true);await api.eval('document.documentElement.style.fontSize="32px"');await delay(100);ok('200% text has no horizontal overflow',await api.eval('document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector(".room-content").scrollWidth<=document.querySelector(".room-content").clientWidth+1'));await api.shot(out+'/room-text-200.png');await api.eval('document.documentElement.style.fontSize=""');
  await api.viewport(1440,900);await api.eval('document.getElementById("tree-focus").focus()');const yaw=await api.eval('+document.getElementById("tree-focus").dataset.yaw');await api.key('ArrowRight','ArrowRight',39);await api.until(`+document.getElementById("tree-focus").dataset.yaw > ${yaw}`,2000);ok('Arrow keys rotate the Canvas tree',await api.eval('+document.getElementById("tree-focus").dataset.yaw')>yaw);
  await api.key('Home','Home',36);await api.until('Math.abs(+document.getElementById("tree-focus").dataset.yaw)<.01',2000);ok('Home resets tree without jumping',Math.abs(await api.eval('+document.getElementById("tree-focus").dataset.yaw'))<.01);
  await wish(0);ok('Gift counted after dialog opens',await api.eval('document.getElementById("gift-counter").textContent.startsWith("1 / 6")'));
  await api.shot(out+'/wish-desktop.png');await perf('wish');await api.click('#save-wish');await api.until('!document.querySelector("#save-wish").disabled',15000);
  // Headless Chrome exposes Web Share but its OS sheet never settles; exercise the app's documented PNG fallback.
  await api.eval('Object.defineProperty(navigator,"canShare",{value:()=>false,configurable:true})');await api.click('#share-wish');await api.until('!document.querySelector("#share-wish").disabled',15000);await api.eval('delete navigator.canShare');
  await closeWish();await api.until('document.activeElement.id==="tree-gift-0"');ok('Closing wish returns focus to its gift',await api.eval('document.activeElement.id==="tree-gift-0"'));
  for(let i=1;i<6;i++){await api.run(id=>document.getElementById(id).focus(),`tree-gift-${i}`);await api.key('Enter','Enter',13);await api.until('document.getElementById("wish-dialog").open');await closeWish();}
  await api.until('document.getElementById("finale-dialog").open');ok('Sixth gift opens finale once',true);await settled('#finale-dialog');await api.shot(out+'/finale.png');await api.click('#save-summary');await api.until('!document.querySelector("#save-summary").disabled',20000);await api.click('#close-finale');
  await api.until('!document.querySelector("#finale-dialog").open');
  await wish(0);await settled('#wish-dialog');await api.click('#close-wish');await api.until('!document.querySelector("#wish-dialog").open&&!document.querySelector("#wish-title").textContent');ok('Reading a completed gift does not reopen finale',await api.eval('!document.getElementById("finale-dialog").open'));
  await api.click('#replay-finale');await api.until('document.getElementById("finale-dialog").open');await settled('#finale-dialog');await api.click('#finale-reset');await delay(180);ok('Reset clears gifts and closes finale',await api.eval('document.getElementById("gift-counter").textContent.startsWith("0 / 6")&&!document.getElementById("finale-dialog").open'));ok('Reset returns focus to tree',await api.eval('document.activeElement.id==="tree-focus"'));
  await api.eval('window.originalModal=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){if(this.id==="wish-dialog")throw new DOMException("test failure","InvalidStateError");return window.originalModal.call(this)}');await treeSettled();await api.click('#tree-gift-0');await delay(650);ok('Failed dialog does not count gift',await api.eval('document.getElementById("gift-counter").textContent.startsWith("0 / 6")'));await api.eval('HTMLDialogElement.prototype.showModal=window.originalModal');
  await api.eval('document.getElementById("tree-focus").focus()');await treeSettled();const gift=await api.center('#tree-gift-0');const gift2=await api.center('#tree-gift-1');await api.mouse('mousePressed',gift.x,gift.y,{button:'left',clickCount:1});await api.mouse('mouseReleased',gift.x,gift.y,{button:'left',clickCount:1});await api.mouse('mousePressed',gift2.x,gift2.y,{button:'left',clickCount:1});await api.mouse('mouseReleased',gift2.x,gift2.y,{button:'left',clickCount:1});await api.until('document.getElementById("wish-dialog").open');ok('Rapid gifts open only one dialog and count once',await api.eval('document.getElementById("gift-counter").textContent.startsWith("1 / 6")&&document.querySelectorAll("dialog[open]").length===1'));await closeWish();
  // Clock setup uses the real media element; timeline input itself is exercised by key events.
  await api.until('document.getElementById("audio").duration>0&&document.getElementById("audio").seekable.length>0&&document.getElementById("audio").seekable.end(0)>25');await api.eval('document.getElementById("audio").pause();document.getElementById("audio").currentTime=25');await delay(200);
  ok('Lyrics appear after seeking to vocal section',await api.eval('!document.getElementById("current-lyric").textContent.includes("Cứ để")'));
  await api.eval('document.getElementById("music-seek").focus()');await api.key('Home','Home',36);await delay(200);ok('Timeline keyboard Home clears old lyrics',await api.eval('document.getElementById("audio").currentTime<1&&document.getElementById("current-lyric").textContent.includes("Cứ để")'));
  const timeline=await api.center('#music-seek');await api.mouse('mousePressed',timeline.x,timeline.y,{button:'left',clickCount:1});await api.mouse('mouseReleased',timeline.x,timeline.y,{button:'left',clickCount:1});await delay(180);ok('Timeline mouse seeks audio',await api.eval('document.getElementById("audio").currentTime>80'));
  await api.eval('document.getElementById("audio").currentTime=document.getElementById("audio").duration-.12;document.getElementById("audio").play()');await api.until('document.getElementById("audio").currentTime<2',4000);await delay(200);ok('Audio loop clears final lyric',await api.eval('document.getElementById("audio").currentTime<2&&document.getElementById("current-lyric").textContent.includes("Cứ để")'));
  writeFileSync(out+'/broken.mp3','not an audio file');writeFileSync(out+'/tracknotmp3','bad');
  const wav=Buffer.alloc(44+44100*2);wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(44100,24);wav.writeUInt32LE(88200,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(wav.length-44,40);writeFileSync(out+'/valid.wav',wav);
  const oldSrc=await api.eval('document.getElementById("audio").src');await api.file('#audio-file',out+'/tracknotmp3');ok('Extension without dot rejected without changing track',await api.eval('document.getElementById("audio").src')===oldSrc);
  await api.file('#audio-file',out+'/broken.mp3');await api.until('document.getElementById("audio-status").classList.contains("is-error")');ok('Corrupt audio reports media error, not autoplay',await api.eval('!document.getElementById("audio-status").textContent.includes("cho phép")'));await api.file('#audio-file',out+'/broken.mp3');ok('Same file can be selected again',await api.eval('document.getElementById("audio-file").value===""'));
  await api.file('#audio-file',out+'/valid.wav');await api.until('document.getElementById("audio").duration>0&&!document.getElementById("audio-status").classList.contains("is-error")');ok('Valid local WAV loads without default lyrics',await api.eval('document.getElementById("current-lyric").textContent.includes("Chưa có lời")'));
  const localSrc=await api.eval('document.getElementById("audio").src');await api.eval('window.originalCreateURL=URL.createObjectURL;URL.createObjectURL=()=>{throw new Error("test failure")}');await api.file('#audio-file',out+'/valid.wav');ok('Object URL failure preserves prior track',await api.eval('document.getElementById("audio").src')===localSrc);await api.eval('URL.createObjectURL=window.originalCreateURL');
  writeFileSync(out+'/words.lrc','[00:00]<00:00>Xin <00:00.50>chào\n[00:00.9]Noël');await api.file('#lyrics-file',out+'/words.lrc');await api.eval('document.getElementById("audio").pause();document.getElementById("audio").currentTime=.6');await delay(150);ok('Enhanced LRC highlights only timestamped words',await api.eval('document.querySelectorAll(".lyric-word.is-lit").length===2'));
  writeFileSync(out+'/bad.lrc','[00:88]bad');await api.file('#lyrics-file',out+'/bad.lrc');ok('Malformed LRC keeps existing lyrics',await api.eval('document.getElementById("current-lyric").textContent.includes("Xin")'));
  await api.click('#open-music-settings');await api.until('document.getElementById("music-settings-dialog").open');await api.click('#restore-music');await api.until('document.getElementById("track-name").textContent==="Dáng Xinh"');ok('Restoring configured music clears custom lyrics',await api.eval('!document.getElementById("current-lyric").textContent.includes("Xin")'));await api.key('Escape','Escape',27);await api.until('!document.getElementById("music-settings-dialog").open');
  await api.click('#personalize-button');await api.until('document.getElementById("settings-dialog").open');await api.fill('#recipient','');await api.click('#apply-settings');ok('Empty personalization rejected with form error',await api.eval('!!document.querySelector(".form-error")&&document.getElementById("settings-dialog").open'));
  await api.fill('#recipient','Linh 🎄');await api.fill('#sender','Phong');await api.fill('#signature','Phong thương gửi');await api.click('#settings-preview>summary');await api.shot(out+'/personalization-preview.png');await api.click('#create-link');await api.until('!!document.getElementById("share-link")');const shareLink=await api.eval('document.getElementById("share-link").value');ok('Static share link uses current origin and encoded fragment',shareLink.startsWith(base+'#card=noel-v1'));
  await api.click('#settings-dialog .settings-actions button:nth-child(4)');
  // Chromium writes the download asynchronously; poll instead of assuming 250 ms.
  let configFile;
  for (let i = 0; i < 50 && !configFile; i++) {
    await delay(100);
    configFile=readdirSync(out+'/downloads').find(f=>f.endsWith('.noel')&&statSync(out+'/downloads/'+f).mtimeMs>=startedAt-2000);
  }
  ok('Personalization exports a local configuration file',!!configFile);
  writeFileSync(out+'/bad.noel','invalid');await api.file('#config-file',out+'/bad.noel');ok('Invalid config import preserves draft',await api.eval('document.getElementById("recipient").value==="Linh 🎄"&&!!document.querySelector(".form-error")'));
  await api.fill('#recipient','Tạm');await api.file('#config-file',out+'/downloads/'+configFile);ok('Configuration file restores Unicode draft',await api.eval('document.getElementById("recipient").value==="Linh 🎄"'));
  await api.click('#apply-settings');await api.until('!document.getElementById("settings-dialog").open');ok('Applied personalization updates room',await api.eval('document.getElementById("room-title").textContent.includes("Linh 🎄")'));
  await api.goto(shareLink);await api.reload();await ready();await enter();ok('Shared link restores recipient and signature',await api.eval('document.getElementById("room-title").textContent.includes("Linh 🎄")'));
  await api.eval('history.replaceState(null,"",location.pathname);localStorage.setItem("noel-opened-gifts-v1","0,broken");localStorage.setItem("noel-content-v1","invalid")');await api.reload();await ready();await enter();ok('Corrupt local data falls back without blank screen',await api.eval('document.getElementById("gift-counter").textContent.startsWith("0 / 6")&&document.getElementById("room-title").textContent.includes("bạn")'));
  await api.eval('window.originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException("blocked","SecurityError")}');await wish(0);await api.until('document.getElementById("gift-counter").textContent.startsWith("1 / 6")',2000);await api.key('Escape','Escape',27);ok('Blocked storage preserves temporary gift progress',await api.eval('document.getElementById("gift-counter").textContent.startsWith("1 / 6")'));await api.click('#back-button');await api.until('!!document.getElementById("intro")');await enter();ok('Temporary gifts survive a visit back to intro',await api.eval('document.getElementById("gift-counter").textContent.startsWith("1 / 6")'));await api.eval('Storage.prototype.setItem=window.originalSetItem');
  await api.viewport(390,844,true);await api.eval('document.getElementById("audio").pause();document.getElementById("audio").currentTime=0');const touchTimeline=await api.center('#music-seek');await api.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:touchTimeline.x,y:touchTimeline.y,id:1}]});await api.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await delay(180);ok('Timeline touch updates media position',await api.eval('document.getElementById("audio").currentTime>30'));
  const mobileLayout=await api.run(async()=>{
    const out={height:document.documentElement.scrollHeight,innerHeight,scrollWidth:document.documentElement.scrollWidth,innerWidth,controls:{}};
    for(const s of ['#play-button','#decor-open','#personalize-button','#tree-gift-0','#back-button']){const el=document.querySelector(s);el.scrollIntoView({block:'center',behavior:'instant'});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const r=el.getBoundingClientRect();out.controls[s]={visible:r.width>0&&r.height>0&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight,left:r.left,right:r.right,top:r.top,bottom:r.bottom};out.scrollY=scrollY;}
    return out;
  });
  ok('Mobile room scrolls vertically with key controls reachable',mobileLayout.height>mobileLayout.innerHeight&&mobileLayout.scrollWidth<=mobileLayout.innerWidth+1&&mobileLayout.scrollY>0&&Object.values(mobileLayout.controls).every(c=>c.visible&&c.left>=-1&&c.right<=mobileLayout.innerWidth+1));
  // center() scrolls the tree into view, so measure only after it has settled.
  const box=await api.center('#tree-focus');await api.eval('document.getElementById("tree-focus").focus()');await delay(150);
  const swipeBefore=await api.eval('({scrollX,scrollY,scrollWidth:document.documentElement.scrollWidth,treeW:document.querySelector(".tree-viewport").getBoundingClientRect().width,canvasW:document.querySelector(".tree-canvas").getBoundingClientRect().width,yaw:+document.getElementById("tree-focus").dataset.yaw})');
  await api.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x,y:box.y,id:1}]});for(let i=1;i<=5;i++){await api.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:box.x+i*8,y:box.y,id:1}]});await delay(20);}await api.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await api.until(`Math.abs(+document.getElementById("tree-focus").dataset.yaw - ${swipeBefore.yaw}) > 0.05`,2000);
  const swipeAfter=await api.eval('({scrollX,scrollY,scrollWidth:document.documentElement.scrollWidth,treeW:document.querySelector(".tree-viewport").getBoundingClientRect().width,canvasW:document.querySelector(".tree-canvas").getBoundingClientRect().width,yaw:+document.getElementById("tree-focus").dataset.yaw})');
  results.swipe={before:swipeBefore,after:swipeAfter,mobileInnerWidth:mobileLayout.innerWidth};
  ok('Mobile tree swipe rotates without horizontal scroll or compression',swipeAfter.scrollX===0&&swipeAfter.scrollWidth<=mobileLayout.innerWidth+1&&Math.abs(swipeAfter.scrollY-swipeBefore.scrollY)<=1&&Math.abs(swipeAfter.treeW-swipeBefore.treeW)<1&&Math.abs(swipeAfter.canvasW-swipeBefore.canvasW)<1&&Math.abs(swipeAfter.yaw-swipeBefore.yaw)>0.05);
  await api.viewport(1440,900);await api.eval('document.getElementById("audio").pause()');
  // Count the actual renderer frames and GPU batches, alongside the atmosphere's Canvas2D work.
  await api.eval(`window.canvasCounts={};for(const method of ['clearRect','beginPath','arc','fill','fillRect','stroke','lineTo','moveTo','quadraticCurveTo','ellipse','drawImage','closePath']){const original=CanvasRenderingContext2D.prototype[method];CanvasRenderingContext2D.prototype[method]=function(...args){const key=this.canvas.classList.contains('tree-canvas')?'tree':this.canvas.id==='atmosphere'?'snow':'other';const counts=window.canvasCounts[key]??={frames:0,calls:0};counts.calls++;if(method==='clearRect')counts.frames++;return original.apply(this,args);}}`);
  await media(true);await delay(150);await api.eval('window.canvasCounts={};window.treeFrames=document.querySelector(".tree-canvas").dataset.frames');await delay(220);ok('Reduced motion stops repeated tree and snow drawing',await api.eval('document.querySelector(".tree-canvas").dataset.frames===treeFrames&&!canvasCounts.snow?.frames'));
  await media(false);if(await api.eval('document.querySelector(".tree-rotation-toggle").getAttribute("aria-pressed")==="true"'))await api.click('.tree-rotation-toggle');await api.eval('document.getElementById("room-title").focus()');await api.mouse('mouseMoved',5,5);await api.eval('window.canvasCounts={};window.treeFrames=+document.querySelector(".tree-canvas").dataset.frames');await api.until('+document.querySelector(".tree-canvas").dataset.frames > window.treeFrames',6000).catch(()=>{});await delay(80);results.canvas=await api.eval('({atmosphere:canvasCounts.snow,tree:{backend:document.querySelector(".tree-canvas").dataset.renderer,frames:+document.querySelector(".tree-canvas").dataset.frames-treeFrames,drawCalls:+document.querySelector(".tree-canvas").dataset.drawCalls,needles:+document.querySelector(".tree-canvas").dataset.needles,triangles:+document.querySelector(".tree-canvas").dataset.triangles}})');ok('Active 3D tree renders over ten thousand solid needles in three GPU draws',results.canvas.tree.backend==='webgl'&&results.canvas.tree.frames>0&&results.canvas.tree.drawCalls===3&&results.canvas.tree.needles>10000&&results.canvas.tree.triangles>40000);
  await api.eval('Promise.all([document.fonts.load(\'600 44px "Be Vietnam Pro"\',"Chúc Giáng sinh an yên"),document.fonts.load(\'36px "Pattaya"\',"Phong thương gửi")])');ok('Local font files load with Vietnamese faces',await api.eval('document.fonts.check(\'600 44px "Be Vietnam Pro"\')&&document.fonts.check(\'36px "Pattaya"\')'));
  const images=readdirSync(out+'/downloads').filter(f=>f.endsWith('.png')&&statSync(out+'/downloads/'+f).mtimeMs>=startedAt);
  ok('PNG files really downloaded',images.length>=2);
  results.downloads=images.map(name=>{
    const file=readFileSync(resolve(out,'downloads',name));
    const width=file.readUInt32BE(16),height=file.readUInt32BE(20);
    ok(`Complete card PNG: ${name}`,file.subarray(0,8).toString('hex')==='89504e470d0a1a0a'&&file.subarray(-8,-4).toString()==='IEND'&&width===1080&&height>=1350&&height<=16000);
    return {name,width,height,bytes:file.length};
  });
  ok('Full effects are enabled without a settings selector',await api.eval('document.documentElement.dataset.effects==="full"&&!document.getElementById("effects")'));
  ok('Browser has no uncaught app errors',api.errors.length===0);
  results.httpErrors=api.responses;results.errors=api.errors;results.complete=true;
}catch(e){results.failure=e.stack;try{await api.shot(out+'/failure.png');results.failureDOM=await api.eval('document.body.innerText.slice(0,6000)');}catch{}console.error(e);process.exitCode=1;}
finally{writeFileSync(out+'/ui-report.json',JSON.stringify(results,null,2));await api.close();}
