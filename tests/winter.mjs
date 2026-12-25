import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
import { launch,delay } from './cdp.mjs';
import { finishStory, openStudio } from './story.mjs';

const api=await launch();
const checks=[];
let failure;
const ok=async (name,condition)=>{
  assert.ok(await api.eval(condition),name);checks.push(name);console.log('PASS',name);
};
const ready=()=>api.until('document.documentElement.dataset.appReady==="true"');
const escape=()=>api.key('Escape','Escape',27);
const step=i=>api.until(`document.querySelector('.decor-shell')?.dataset.step==='${i}'`);
const motion=async value=>{
  await api.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value}]});
  const reduce=value==='reduce';
  try{await api.eval(`document.documentElement.dataset.motion='${reduce?'reduce':'full'}';try{localStorage.setItem('noel-motion-v1','${reduce?'reduce':'full'}')}catch{}`)}catch{}
};
// The room and the studio each own a winter-tools element. Once the studio is
// open its panel comes second in DOM order, so always target the open dialog.
const studioRoot = '#decor-dialog';
const studioPanel = `${studioRoot} .winter-panel[open]`;
const studioClosed = `${studioRoot} .winter-panel`;
const open=async()=>{const scope=await api.eval(`document.querySelector('#decor-dialog')?.open ? '#decor-dialog' : '#room'`);await api.click(`${scope} .winter-launch`);await api.until(`!!document.querySelector('${scope} .winter-panel[open]')`);};
async function scenery(lite){
  await api.until(`[...document.querySelectorAll('.room-scenery img')].every(i=>i.complete&&i.naturalWidth)`);
  await ok(`${lite?'Light':'Full'} scenery keeps both illustrations and the reading corner`, `(()=>{
    const images=[...document.querySelectorAll('.fireplace-scene img,.window-scene img')];
    const nook=getComputedStyle(document.querySelector('.reading-corner')).backgroundImage;
    const still=${lite}||document.documentElement.dataset.motion==='reduce';
    const extras=['.room-shelf','.tree-rug','.room-garland'].map(s=>getComputedStyle(document.querySelector(s)).backgroundImage);
    return images.length===2&&images.every(i=>i.src.endsWith('#still')===still)&&nook.includes('reading-corner.svg')&&nook.includes('#still')===still&&extras.every(src=>src.includes('.svg')&&src.includes('#still')===still);
  })()`);
}
const room=async()=>{
  await finishStory(api);
  await api.eval(`document.querySelector('#open-gift').focus();
    window.song=document.querySelector('#audio');window.starts=[];
    const play=song.play;song.play=function(){starts.push([this.currentTime,!!document.querySelector('#intro')]);return play.call(this)};void 0`);
  await api.keydown(' ','Space',32);await delay(400);
  const duringHold=await api.eval(`song.currentTime`);
  assert.ok(await api.eval(`starts.length===1&&starts[0][0]===0&&starts[0][1]&&!song.paused&&!!document.querySelector('#intro')`));
  await delay(1400);await api.keyup(' ','Space',32);
  await api.until('!!document.querySelector("#room canvas.tree-canvas")?.dataset.needles');
  await ok('Holding starts at zero and the same song continues into the room',`song===document.querySelector('#audio')&&starts.length===1&&!song.paused&&song.currentTime>${duringHold}`);
};
try {
  await api.viewport(1440,900);await motion('reduce');
  const {identifier}=await api.send('Page.addScriptToEvaluateOnNewDocument',{source:`Object.defineProperties(navigator,{hardwareConcurrency:{value:8},deviceMemory:{value:8},connection:{value:{saveData:false}}})`});
  await api.goto(process.env.NOEL_URL||'http://127.0.0.1:8080/');await ready();await motion('reduce');
  await api.eval('document.getElementById("intro").focus()');
  await openStudio(api);
  await step(0);
  await api.eval(`window.studioTiny0=document.querySelector('.decor-tiny p')?.textContent||'';void 0`);
  await api.eval(`window.hit=selector=>{const e=document.querySelector(selector);if(!e)return false;let r=e.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight||r.left<0||r.right>innerWidth)e.scrollIntoView({block:'center',inline:'center'});r=e.getBoundingClientRect();return r.width>1&&r.height>1&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}`);
  await api.click('label:has(#decor-shape-1)');
  for(let i=0;i<8;i++){
    await api.click(`.decor-preset-${i}`);
    await ok(`Theme ${i} preserves the slender tree`, `document.querySelector('#decor-dialog').dataset.theme==='${i}'&&document.querySelector('#decor-shape-1').checked`);
  }
  await api.click('#decor-next');await step(1);
  await ok('Frost is active in Aurora','document.querySelector("#decor-frost").checked');
  await api.click('#decor-frost');await api.click('#decor-frost');
  await api.click('#decor-next');await step(2);await api.click('#decor-next');await step(3);
  await api.eval('document.querySelectorAll(".winter-accents input:not(:checked)").forEach(el=>el.click())');
  await api.until(`document.querySelector('#decor-tree-focus').dataset.design.endsWith('~winter~7~1023~1~1')`);
  await api.click('[data-winter-open]');
  await ok('Memory editor opens above the studio',`document.querySelector('${studioPanel}')?.matches(':modal')`);
  await api.file(`${studioPanel} input[type=file]`,resolve('assets/holly.svg'));
  await ok('Unsupported image does not change the album',`document.querySelector('${studioPanel} .winter-status').textContent.includes('8 MB')&&!document.querySelector('${studioPanel} .winter-album img')`);
  await api.file(`${studioPanel} input[type=file]`,resolve('assets/character.png'));
  await api.until(`!!document.querySelector("${studioPanel} .winter-album img")?.naturalWidth`);
  await api.fill(`${studioPanel} .winter-album input`,'Noël <b>ấm</b>');
  await api.fill(`${studioPanel} [name=letter]`,'Gửi từ căn phòng');await api.fill(`${studioPanel} [name=wish]`,'   Bên nhau   ');
  await api.click(`${studioPanel} [data-action=save]`);await api.until(`!document.querySelector('${studioPanel}')`);
  await api.until(`document.querySelectorAll('.memory-pin:not([hidden])').length===3`);
  await ok('Wish, letter and photo are separate from the unsaved tree',`!localStorage.getItem('noel-tree-v1')&&JSON.parse(localStorage.getItem('noel-keepsakes-v1')).wish==='Bên nhau'`);
  await api.click(`${studioRoot} [data-peg="0"]`);
  await api.until(`!!document.querySelector('${studioPanel}')`);
  await ok('Photo opens with literal caption',`document.querySelector('${studioPanel} figcaption').textContent==='Noël <b>ấm</b>'&&!document.querySelector('${studioPanel} figcaption b')`);
  await escape();await delay(120);
  await ok('Escape closes only the inner dialog',`document.querySelector('#decor-dialog')?.open&&!document.querySelector('${studioPanel}')`);
  await ok('Closing restores focus and clears private details from the panel',`document.activeElement.matches('[data-peg="0"]')&&!document.querySelector('${studioClosed} figure img')&&!document.querySelector('${studioClosed} figcaption').textContent`);
  await api.eval(`document.querySelector('#decor-tree-focus').focus()`);
  const pin = `document.querySelector('${studioRoot} [data-peg="0"]')`;
  const pinX=await api.eval(`${pin}.style.left`);
  await api.key('ArrowRight','ArrowRight',39);
  await api.until(`${pin}.style.left!=='${pinX}'`);
  await api.key('Home','Home',36);
  await api.until(`${pin}.style.left==='${pinX}'`);
  await ok('Pins follow rotation and Home on the slender tree',`document.querySelectorAll('${studioRoot} .memory-pin:not([hidden])').length===3`);
  await api.click('#decor-step-0');await step(0);await api.click('label:has(#decor-shape-3)');
  await api.until(`${pin}.style.left!=='${pinX}'`);
  await api.eval(`document.querySelector('#decor-tree-focus').focus()`);
  const visible=new Set();
  for(let i=0;i<4;i++){
    for(const peg of await api.eval(`[...document.querySelectorAll('${studioRoot} .memory-pin:not([hidden])')].map(el=>el.dataset.peg)`))visible.add(peg);
    for(let k=0;k<6;k++)await api.key('ArrowRight','ArrowRight',39);
    await api.until(`+document.querySelector('#decor-tree-focus').dataset.yaw>${(i+1)*1.56-.01}`);
    await api.eval('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
  }
  assert.deepEqual([...visible].sort(),['0','3','4']);
  await api.key('Home','Home',36);await api.click('label:has(#decor-shape-1)');
  await api.click('#decor-step-3');await step(3);
  await api.until(`${pin}.style.left==='${pinX}'`);
  await ok('All memories rotate into view on spiral branches and return with the original shape',`document.querySelectorAll('${studioRoot} .memory-pin:not([hidden])').length===3`);
  await ok('Tiny speaks in the studio',`(()=>{
    const p=document.querySelector('.decor-tiny p');if(!p)return false;
    const cs=getComputedStyle(p),r=p.getBoundingClientRect(),text=p.textContent.trim();
    return p.getAttribute('aria-live')==='polite'&&text.length>10&&text!==window.studioTiny0&&r.width>1&&r.height>1&&cs.visibility!=='hidden'&&Number(cs.opacity)>0;
  })()`);
  await open();await api.click('.winter-panel[open] [data-tab=settings]');await api.click('.winter-panel[open] [name=sounds]');
  await api.until('document.querySelector(".winter-panel[open] .winter-status").textContent.includes("Đã bật")');
  await api.click('.winter-panel[open] [data-action=music]');await api.click('.winter-panel[open] [name=sounds]');
  await ok('Effects mute independently of the song',`!document.querySelector('.winter-panel[open] [name=sounds]').checked&&!document.querySelector('#audio').paused`);
  await api.click('.winter-panel[open] [data-action=view]');
  await ok('Studio capture mode keeps a visible exit',`hit('.exit-winter-view')&&getComputedStyle(document.querySelector('.decor-footer')).visibility==='hidden'`);
  await escape();await step(3);
  await api.click('#decor-next');await step(4);await api.click('#decor-next');await step(5);
  await api.click('label:has(#decor-skirt-2)');await api.shot('artifacts/winter-studio.png');
  await api.click('#decor-next');await api.until(`!document.querySelector('#decor-dialog')&&!!document.querySelector('#room canvas.tree-canvas')`);
  await motion('no-preference');await scenery(false);
  await motion('reduce');
  await scenery(false);
  await ok('Room restores the full design and memories',`document.querySelector('#room').dataset.theme==='7'&&document.querySelectorAll('.memory-pin').length===3&&localStorage.getItem('noel-tree-v1').endsWith('~7~1023~1~2')`);
  for(const [w,h] of [[1440,900],[768,1024],[390,844],[320,568],[844,390]]){
    await api.viewport(w,h,w<500);await delay(200);
    await ok(`Tiny and memories accessible at ${w}x${h}`,`hit('.room-companion')&&hit('.winter-launch')`);
    await api.shot(`artifacts/winter-room-${w}.png`);
    await open();await api.click('.winter-panel[open] [data-tab=globe]');await api.click('.winter-panel[open] [data-action=shake]');
    await ok(`Globe reveals the saved wish at ${w}x${h}`,`document.querySelector('.winter-panel[open] .globe-message').textContent==='Bên nhau'&&document.querySelector('.winter-panel[open]').scrollWidth<=document.querySelector('.winter-panel[open]').clientWidth+1`);
    await escape();
  }
  await api.viewport(1440,900);await api.click('.room-companion');await ok('Tiny responds in the room','!!document.querySelector(".tiny-message")');
  await open();await api.click('.winter-panel[open] [data-tab=globe]');
  await api.eval(`void Object.defineProperty(window,'DeviceMotionEvent',{configurable:true,value:{requestPermission:async()=> 'denied'}})`);
  await api.click('.winter-panel[open] [data-action=sensor]');
  await ok('Permission denial retains tap control',`document.querySelector('.winter-panel[open] .winter-status').textContent.includes('chạm quả cầu')&&hit('[data-action=shake]')`);
  await api.eval(`DeviceMotionEvent.requestPermission=async()=> 'granted';void 0`);
  await api.click('.winter-panel[open] [data-action=sensor]');
  await api.eval(`window.dispatchEvent(Object.assign(new Event('devicemotion'),{accelerationIncludingGravity:{x:22,y:2,z:1}}))`);
  await ok('Simulated phone shake reveals the wish',`document.querySelector('.winter-panel[open] .globe-message').textContent==='Bên nhau'`);
  await api.click('.winter-panel[open] [data-tab=settings]');
  await ok('Switching tabs releases the sensor',`!document.querySelector('#room winter-tools').motion`);
  await api.click('.winter-panel[open] [data-action=fullscreen]');
  await api.until(`!!document.fullscreenElement||document.querySelector('.exit-winter-view')?.textContent.includes('không khả dụng')`);
  await ok('Fullscreen or its fallback keeps a usable exit',`hit('.exit-winter-view')&&document.querySelector('#room').classList.contains('winter-view')`);
  await api.click('.exit-winter-view');await api.until(`!document.fullscreenElement&&!document.querySelector('.winter-view')`);
  await ok('Exiting restores controls and keyboard focus',`hit('.winter-launch')&&document.activeElement.matches('.winter-launch')`);
  await api.send('Page.removeScriptToEvaluateOnNewDocument',{identifier});
  await api.send('Page.addScriptToEvaluateOnNewDocument',{source:`Object.defineProperty(navigator,'hardwareConcurrency',{value:2})`});
  await api.reload();await ready();await room();await scenery(true);await open();
  await ok('Local album survives reload',`document.querySelector('.winter-panel[open] .winter-album input')?.value==='Noël <b>ấm</b>'`);
  await api.eval(`window.addPhoto=async file=>{
    const input=document.querySelector('.winter-panel[open] .photo-picker input'),transfer=new DataTransfer();
    transfer.items.add(file);input.files=transfer.files;await input.onchange();
  };void 0`);
  await api.eval(`addPhoto(new File([new Uint8Array(8*1024*1024+1)],'too-large.jpg',{type:'image/jpeg'}))`);
  await ok('Files larger than 8 MB are rejected before decoding',`document.querySelector('.winter-panel[open] .winter-status').textContent.includes('8 MB')`);
  await api.eval(`addPhoto(new File(['broken'],'broken.jpg',{type:'image/jpeg'}))`);
  await ok('Invalid JPEG keeps the saved album intact',`document.querySelector('.winter-panel[open] .winter-status').textContent.includes('không đọc được')&&document.querySelectorAll('.winter-panel[open] .winter-album img').length===1`);
  await api.eval('window.originalBitmap=window.createImageBitmap;window.createImageBitmap=undefined');
  await api.file('.photo-picker input',resolve('assets/share-preview.png'));
  await api.until(`document.querySelectorAll('.winter-panel[open] .winter-album img')[1]?.naturalWidth===800`);
  await api.eval('window.createImageBitmap=window.originalBitmap;delete window.originalBitmap');
  await api.eval(`(async()=>{
    const canvas=document.createElement('canvas');canvas.width=600;canvas.height=1200;
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp'));
    await addPhoto(new File([blob],'portrait.webp',{type:blob.type}));
    await Promise.all([...document.querySelectorAll('.winter-panel[open] .winter-album img')].map(i=>i.decode()));
  })()`);
  await ok('Three photos keep aspect ratios, become JPEG and fill the album',`document.querySelector('.winter-panel[open] .photo-picker').hidden&&[...document.querySelectorAll('.winter-panel[open] .winter-album img')].map(i=>[i.naturalWidth,i.naturalHeight,i.src.startsWith('data:image/jpeg;')].join('x')).join(',')==='290x283xtrue,800x420xtrue,400x800xtrue'`);
  await api.fill('[name=letter]','Bỏ bản nháp');await escape();await api.until(`!document.querySelector('.winter-panel[open]')`);await open();
  await ok('Escape discards only the draft and restores the saved letter and photo',`document.querySelector('[name=letter]').value==='Gửi từ căn phòng'&&document.querySelectorAll('.winter-panel[open] .winter-album img').length===1&&!document.querySelector('.winter-panel[open] .photo-picker').hidden`);
  await api.click('.winter-panel[open] .winter-album button:last-child');await api.fill('[name=wish]','');await api.fill('[name=letter]','');await api.click('.winter-panel[open] [data-action=save]');
  await ok('Removing memories keeps the tree',`!localStorage.getItem('noel-keepsakes-v1')&&!document.querySelector('.memory-pin')&&!!localStorage.getItem('noel-tree-v1')`);
  await api.eval(`Storage.prototype.setItem=function(){throw Error('blocked')}`);
  await api.fill('[name=letter]','Thử trong phiên');await api.click('.winter-panel[open] [data-action=save]');
  await ok('Blocked storage keeps the letter for the session',`document.querySelector('.winter-panel[open] .winter-status').textContent.includes('chặn lưu')&&!!document.querySelector('[data-peg="3"]')`);
  await api.eval(`window.contexts=[];window.AudioContext=class extends AudioContext{constructor(){super();contexts.push(this)}};void 0`);
  await api.click('.winter-panel[open] [data-tab=settings]');await api.click('.winter-panel[open] [name=sounds]');
  await api.until(`document.querySelector('.winter-panel[open] .winter-status').textContent.includes('Đã bật')`);
  await api.eval(`Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))`);
  await api.until(`contexts[0].state==='suspended'`);
  await api.eval(`delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))`);
  await api.until(`contexts[0].state==='running'`);
  await api.click('.winter-panel[open] [name=sounds]');await api.until(`contexts[0].state==='closed'`);
  await api.click('.winter-panel[open] [name=sounds]');await api.until(`contexts[1]?.state==='running'`);
  await ok('Hiding pauses effects, returning resumes them and toggling leaves only one active context',`contexts.filter(c=>c.state==='running').length===1&&!song.paused`);
  await escape();await motion('no-preference');await delay(150);
  await api.click('#tree-gift-0');await api.until('!!document.querySelector(".untying .gift-shower")');
  await api.until('document.querySelector("#wish-dialog").open');
  await ok('Animated card has accessible text and opened star',`!!document.querySelector('#wish-message .sr-only')&&document.querySelector('#tree-gift-0 .gift-badge').textContent==='★'`);
  await escape();await motion('reduce');
  for(let i=1;i<6;i++){
    await api.click(`#tree-gift-${i}`);await api.until('document.querySelector("#wish-dialog").open');await escape();await delay(100);
  }
  await api.until('document.querySelector("#finale-dialog").open');
  await ok('All six cards appear in the finale',`document.querySelectorAll('.finale-keepsakes li').length===6`);
  await api.click('#finale-reset');await api.until('document.querySelector("#gift-counter").textContent.startsWith("0 / 6")');
  await api.click('#back-button');await api.until(`!!document.querySelector('#intro')&&contexts.every(c=>c.state==='closed')`);
  await ok('Leaving the room stops effects and song',`song.paused&&contexts.length===2`);
  assert.deepEqual(api.errors,[]);assert.deepEqual(api.responses,[]);
} catch(error){failure=error.stack;console.error(api.errors,api.responses);await api.shot('artifacts/winter-failure.png');throw error;}
finally {writeFileSync('artifacts/winter-report.json',JSON.stringify({checks,complete:!failure,failure,errors:api.errors,responses:api.responses},null,2));await api.close();}
