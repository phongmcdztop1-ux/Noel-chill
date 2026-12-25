// Focused error recovery, export bounds, and media lifecycle checks.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { launch, delay } from './cdp.mjs';
import { finishStory } from './story.mjs';

const out = resolve('artifacts');
mkdirSync(out, { recursive: true });
const downloadDir = process.env.NOEL_DOWNLOAD_DIR || mkdtempSync(join(tmpdir(), 'noel-resilience-'));
const base = process.env.NOEL_URL || 'http://127.0.0.1:8080/';
const api = await launch();
const report = { checks: [] };
const ok = (name, condition) => {
  assert.ok(condition, name);
  report.checks.push(name);
  console.log('PASS', name);
};
const media = async value => {
  await api.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: value ? 'reduce' : 'no-preference' }],
  });
  try { await api.eval(`document.documentElement.dataset.motion='${value ? 'reduce' : 'full'}';try{localStorage.setItem('noel-motion-v1','${value ? 'reduce' : 'full'}')}catch{}`); } catch {}
};
const ready = () => api.until('document.documentElement?.dataset.appReady === "true"');
async function enter() {
  await media(true);
  await api.eval('document.getElementById("intro").focus()');
  await finishStory(api);
  await api.until('!!document.getElementById("open-gift")');
  await api.eval('document.getElementById("open-gift").focus()');
  await api.keydown(' ', 'Space', 32); await delay(1760); await api.keyup(' ', 'Space', 32);
  await api.until('!!document.getElementById("room")');
  await delay(120); await media(false);
}
async function settled(selector, timeout = 6000) {
  await api.until(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});return !!el&&el.getAnimations().every(a=>a.playState==='finished'||a.playState==='idle')})()`, timeout);
}
async function settings() {
  await api.click('#personalize-button');
  await api.until('document.getElementById("settings-dialog").open');
  await settled('#settings-dialog');
}
async function closeWish() {
  await api.key('Escape', 'Escape', 27);
  await api.until('!document.getElementById("wish-dialog").open && !document.getElementById("wish-title").textContent');
}
// Mobile rooms scroll vertically by design; the player itself must still fit its contents,
// keep its recovery control at a 44px target, and hit-test cleanly once scrolled into view.
async function playerRecoveryContract(retryId) {
  let state;
  for (let attempt = 0; attempt < 20; attempt++) {
    await api.eval(`document.getElementById(${JSON.stringify(retryId)}).scrollIntoView({block:'center',behavior:'instant'})`);
    await delay(60);
    state = await api.eval(`(()=>{
      const c=document.querySelector('.music-card'),b=document.getElementById(${JSON.stringify(retryId)}),r=b.getBoundingClientRect();
      const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      const content=document.querySelector('.room-content');
      const fits=c.scrollHeight<=c.clientHeight+2&&c.scrollWidth<=c.clientWidth+1;
      const target=r.width>=44&&r.height>=44&&r.top>=0&&r.bottom<=innerHeight;
      const hits=hit?.closest(${JSON.stringify('#'+retryId)})===b;
      const noOverflow=document.documentElement.scrollWidth<=innerWidth+1&&content.scrollWidth<=content.clientWidth+1;
      return {ok:fits&&target&&hits&&noOverflow,fits,target,hits,noOverflow,
        card:[c.scrollWidth,c.clientWidth,c.scrollHeight,c.clientHeight],rect:[r.x,r.y,r.width,r.height,r.bottom],
        hit:hit?.id||hit?.className||hit?.tagName,doc:[document.documentElement.scrollWidth,innerWidth,scrollY,innerHeight],
        content:[content.scrollWidth,content.clientWidth]};
    })()`);
    if (state.ok) break;
  }
  return state;
}
async function waitForNewPng(count, timeout = 10000) {
  const start = Date.now();
  let pngs = [];
  while (Date.now() - start < timeout) {
    pngs = api.downloads.filter(d => d.suggestedFilename.endsWith('.png'));
    if (pngs.length > count && pngs.slice(count).every(d => d.state === 'completed')) break;
    await delay(60);
  }
  return pngs;
}

try {
  await api.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir, eventsEnabled: true });
  await api.viewport(1440, 900);
  await api.goto(base); await ready(); await enter();
  await api.eval(`document.getElementById("tree-focus").focus()`);
  await api.eval(`new Promise(r=>{document.getElementById('tree-gift-0').click();setTimeout(()=>{document.getElementById('back-button').click();r()},120)})`);
  await api.until('!!document.getElementById("intro")'); await delay(650);
  await enter();
  ok('Leaving during gift animation does not count or open it later', await api.eval(
    'document.getElementById("gift-counter").textContent.startsWith("0 / 6") && !document.getElementById("wish-dialog").open'));

  await api.eval(`window.originalPlay=HTMLMediaElement.prototype.play;
    document.getElementById('audio').pause();
    HTMLMediaElement.prototype.play=function(){return Promise.reject(new DOMException('test policy','NotAllowedError'))};`);
  await api.click('#play-button'); await delay(180);
  ok('Autoplay policy error has a distinct actionable message', await api.eval(
    'document.getElementById("audio-status").textContent.includes("cho phép") && !document.getElementById("audio-status").classList.contains("is-error")'));
  await api.eval('HTMLMediaElement.prototype.play=window.originalPlay');
  await api.click('#play-button'); await delay(180);
  ok('Retry after policy error reflects real playback', await api.eval(
    '!document.getElementById("audio").paused && document.querySelector(".vinyl-record").classList.contains("is-playing")'));
  await api.viewport(320, 568, true);
  await api.send('Network.setBlockedURLs', { urls: ['*dang-xinh.mp3*'] });
  await api.send('Network.setCacheDisabled', { cacheDisabled: true });
  await api.eval('document.getElementById("audio").load()');
  await api.until('!!document.getElementById("retry-audio")');
  ok('Unavailable audio offers retry without claiming autoplay blocking', await api.eval(
    '!document.getElementById("audio-status").textContent.includes("cho phép")'));
  report.audioRecovery = await playerRecoveryContract('retry-audio');
  ok('Audio failure keeps controls and 44px retry reachable inside scrolling short-phone player', report.audioRecovery.ok);
  await api.send('Network.setBlockedURLs', { urls: [] });
  await api.click('#retry-audio');
  await api.until('document.getElementById("audio").readyState >= 3 && !document.getElementById("retry-audio")');
  ok('Audio retry recovers after network returns', true);
  await api.viewport(1440, 900);

  const wav = Buffer.alloc(44 + 88200);
  wav.write('RIFF'); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(44100, 24); wav.writeUInt32LE(88200, 28); wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(wav.length - 44, 40);
  writeFileSync(out + '/lifecycle.wav', wav);
  await api.eval(`window.localURLs=new Set();window.originalURL=URL.createObjectURL;window.originalRevoke=URL.revokeObjectURL;
    URL.createObjectURL=function(...args){const url=originalURL.apply(this,args);localURLs.add(url);return url};
    URL.revokeObjectURL=function(url){localURLs.delete(url);return originalRevoke.call(this,url)};`);
  await api.file('#audio-file', out + '/lifecycle.wav');
  await settings();
  await api.click('#settings-dialog>details:nth-of-type(3)>summary');
  await api.fill('#music-title', 'Bản nhạc của Linh');
  await api.click('#apply-settings'); await delay(150);
  ok('Editing configured music replaces local track and releases its URL', await api.eval(
    'document.getElementById("track-name").textContent==="Bản nhạc của Linh" && !document.getElementById("audio").src.startsWith("blob:") && localURLs.size===0'));
  await api.file('#audio-file', out + '/lifecycle.wav');
  await api.until(`localURLs.has(document.getElementById('audio').src)`);
  await api.eval(`window.roomURL = document.getElementById('audio').src`);
  await api.click('#back-button'); await api.until('!!document.getElementById("intro")');
  ok('Leaving room releases local media URL and pauses audio', await api.eval(
    '!localURLs.has(roomURL) && document.getElementById("audio").paused'));
  await enter();
  ok('Re-entering the room also revokes the opening film URL', await api.eval('localURLs.size===0'));
  ok('Second hold starts configured music from beginning', await api.eval(
    'document.getElementById("track-name").textContent==="Bản nhạc của Linh" && document.getElementById("audio").currentTime<4 && !document.getElementById("audio").paused'));

  await settings(); await api.click('#create-link');
  await api.until('!!document.getElementById("share-link")');
  const fields = (await api.eval('document.getElementById("share-link").value')).split('#card=')[1].split('~').map(decodeURIComponent);
  fields[1] = 'Phong thương gửi'; fields[2] = 'Linh 🎄'; fields[3] = 'Mến thương, Phong';
  fields[19] = ('Chúc cậu một Noël bình yên, thật nhiều tiếng cười. ').repeat(24).slice(0, 1199);
  const encoded = fields.map(s => encodeURIComponent(s).replaceAll('~', '%7E')).join('~');
  writeFileSync(out + '/long.noel', encoded);
  await api.file('#config-file', out + '/long.noel'); await api.click('#apply-settings');
  await api.click('#tree-gift-0'); await api.until('document.getElementById("wish-dialog").open');
  await settled('#wish-dialog');
  await api.eval(`window.exportText=[];
    const original=CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText=function(text,x,y,...args){
      if(this.canvas.width===1080){const metrics=this.measureText(text);exportText.push({text,x,y,width:metrics.width,descent:metrics.actualBoundingBoxDescent,font:this.font,height:this.canvas.height});}
      return original.call(this,text,x,y,...args);
    };`);
  const pngDownloads = () => api.downloads.filter(d => d.suggestedFilename.endsWith('.png'));
  const savesBefore = pngDownloads().length;
  await api.click('#save-wish'); await api.until('!document.getElementById("save-wish").disabled', 15000);
  await waitForNewPng(savesBefore);
  report.export = await api.eval('exportText');
  ok('Long Vietnamese card includes every word and stays inside paper bounds',
    report.export.every(t => t.x >= 80 && t.x + t.width <= 990 && t.y + t.descent < t.height - 70)
    && report.export.map(t => t.text).join('').replace(/\s/g, '').includes(fields[19].replace(/\s/g, '')));
  ok('PNG export waits for local body, title and signature fonts', await api.eval(
    'document.fonts.check(\'30px "Be Vietnam Pro"\') && document.fonts.check(\'600 44px "Be Vietnam Pro"\') && document.fonts.check(\'36px "Pattaya"\')'));
  await api.shot(out + '/long-card.png');
  await api.eval(`window.shareCalls=0;
    Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});
    Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{shareCalls++;if(!data.files[0].size)throw Error('empty file');throw new DOMException('cancelled','AbortError')}});`);
  const count = pngDownloads().length;
  await api.click('#share-wish'); await api.until('!document.getElementById("save-wish").disabled', 15000); await delay(180);
  ok('Share cancellation does not download an unwanted image', pngDownloads().length === count
    && await api.eval('shareCalls===1 && document.getElementById("toast").textContent.includes("hủy")'));
  ok('Toast stays visible above an open dialog', await api.eval(
    'document.getElementById("toast").matches(":popover-open") && document.getElementById("wish-dialog").open'));
  await api.eval('Object.defineProperty(navigator,"share",{configurable:true,value:async()=>{throw new DOMException("unavailable","NotAllowedError")}})');
  await api.click('#share-wish'); await api.until('!document.getElementById("save-wish").disabled', 15000);
  const fallbackDownloads = await waitForNewPng(count);
  report.shareFallback = { before: count, downloads: fallbackDownloads.slice(count) };
  ok('Failed native sharing falls back to a real PNG download', fallbackDownloads.length > count
    && fallbackDownloads.slice(count).every(d => d.state === 'completed'));
  await api.eval('Object.defineProperty(navigator,"canShare",{configurable:true,value:()=>{throw new TypeError("unavailable")}})');
  const fallbackCount = pngDownloads().length;
  await api.click('#share-wish'); await api.until('!document.getElementById("save-wish").disabled', 15000);
  const capabilityDownloads = await waitForNewPng(fallbackCount);
  report.shareCapabilityFallback = { before: fallbackCount, downloads: capabilityDownloads.slice(fallbackCount) };
  ok('Throwing sharing capability check also falls back to PNG', capabilityDownloads.length === fallbackCount + 1
    && capabilityDownloads.slice(fallbackCount).every(d => d.state === 'completed'));
  await api.send('CSS.enable');
  const fontFor = async selector => {
    const { root } = await api.send('DOM.getDocument');
    const { nodeId } = await api.send('DOM.querySelector', { nodeId: root.nodeId, selector });
    return (await api.send('CSS.getPlatformFontsForNode', { nodeId })).fonts;
  };
  report.fonts = { body: await fontFor('#wish-message'), signature: await fontFor('#wish-dialog .wish-signature') };
  ok('Browser renders Vietnamese body and signature with the local fonts',
    report.fonts.body.some(f => f.isCustomFont && /Be Vietnam Pro/.test(f.familyName) && f.glyphCount > 0)
    && report.fonts.signature.some(f => f.isCustomFont && /Pattaya/.test(f.familyName) && f.glyphCount > 0));
  await closeWish();
  for (let i = 1; i < 6; i++) {
    await api.run(id => document.getElementById(id).focus(), `tree-gift-${i}`);
    await api.key('Enter', 'Enter', 13); await api.until('document.getElementById("wish-dialog").open');
    await closeWish();
  }
  await api.until('document.getElementById("finale-dialog").open');
  await settled('#finale-dialog');
  await api.eval('window.exportText=[]'); await api.click('#save-summary');
  await api.until('!document.getElementById("save-summary").disabled', 15000);
  report.summaryExport = await api.eval('exportText');
  const summaryText = report.summaryExport.map(t => t.text).join('').replace(/\s/g, '');
  ok('Six-card export includes long content and keeps signature inside bounds',
    report.summaryExport.every(t => t.x >= 80 && t.x + t.width <= 990 && t.y + t.descent < t.height - 70)
    && [19, 21, 23, 25, 27, 29].every(i => summaryText.includes(fields[i].replace(/\s/g, ''))));
  await api.key('Escape', 'Escape', 27);
  await api.viewport(390, 844, true);
  await delay(120);
  // The mobile room scrolls vertically: bring the tree into view before swiping it.
  await api.eval('document.getElementById("tree-focus").scrollIntoView({block:"center",behavior:"instant"})');
  await delay(80);
  // Start on the tree itself: gift buttons intentionally reserve taps for opening gifts.
  const tree = await api.eval(`(()=>{
    const root=document.getElementById('tree-focus'),r=root.getBoundingClientRect();
    for(const fy of [.15,.5,.85,.05,.95])for(const fx of [.5,.15,.85,.05,.95]){
      const x=r.x+r.width*fx,y=r.y+r.height*fy,hit=document.elementFromPoint(x,y);
      if(hit&&root.contains(hit)&&!hit.closest('button'))return {x,y,step:x>innerWidth/2?-12:12};
    }
    throw Error('No uncovered tree area is available for touch rotation');
  })()`);
  report.touchRotation = { start: tree };
  const yaw = await api.eval('+document.getElementById("tree-focus").dataset.yaw');
  const scroll = await api.eval('scrollY');
  await api.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: tree.x, y: tree.y, id: 1 }] });
  for (let i = 1; i <= 6; i++) {
    await api.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: tree.x + i * tree.step, y: tree.y, id: 1 }] });
    await delay(20);
  }
  await api.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await delay(120);
  report.touchRotation.yawChange = Math.abs(await api.eval('+document.getElementById("tree-focus").dataset.yaw') - yaw);
  report.touchRotation.scrollChange = Math.abs(await api.eval('scrollY') - scroll);
  ok('Horizontal touch rotates tree while preserving vertical room position',
    report.touchRotation.yawChange > .2 && report.touchRotation.scrollChange < 2);
  await api.viewport(1440, 900);

  await api.viewport(320, 568, true);
  await api.send('Network.setBlockedURLs', { urls: ['*album.jpg*'] });
  await api.reload(); await ready(); await enter();
  await api.until('!!document.getElementById("retry-cover")');
  ok('Missing cover has a readable fallback and retry button', await api.eval('!!document.querySelector(".cover-fallback")'));
  report.coverRecovery = await playerRecoveryContract('retry-cover');
  ok('Cover failure keeps its 44px retry and music controls reachable inside scrolling phone player', report.coverRecovery.ok);
  await api.send('Network.setBlockedURLs', { urls: [] }); await api.click('#retry-cover');
  await api.until('!!document.querySelector(".album-cover") && document.querySelector(".album-cover").naturalWidth>0');
  ok('Cover retry recovers after network returns', true);
  await api.viewport(1440, 900);

  await settings(); await api.click('#settings-dialog>details:nth-of-type(3)>summary');
  await api.fill('#music-offset', ''); await api.click('#apply-settings');
  ok('Empty lyric offset is rejected without applying an old value', await api.eval(
    'document.getElementById("settings-dialog").open && !!document.querySelector(".form-error")'));
  await api.key('Escape', 'Escape', 27);

  const ax = await api.send('Accessibility.getFullAXTree');
  ok('Canvas gifts remain six named buttons in the accessibility tree', ax.nodes.filter(n =>
    n.role?.value === 'button' && /^(Mở|Đọc lại) quà [1-6]:/.test(n.name?.value)).length === 6);
  await api.send('Network.setBlockedURLs', { urls: ['*wasm*'] });
  await api.reload();
  await api.until('!document.getElementById("boot-retry").hidden', 23000);
  ok('Blocked WASM keeps a visible error and retry path', await api.eval(
    '!document.documentElement.dataset.appReady && getComputedStyle(document.getElementById("boot")).display!=="none"'));
  await api.send('Network.setBlockedURLs', { urls: [] }); await api.click('#boot-retry'); await ready();
  ok('Bootstrap retry recovers when resources return', true);
  for (const raw of ['noel-v1~missing', 'x'.repeat(24001)]) {
    await api.goto(base + '#card=' + raw); await api.reload(); await ready();
    ok(`Invalid shared content falls back safely (${raw.length > 24000 ? 'oversized' : 'missing fields'})`, await api.eval(
      '!!document.getElementById("intro") && document.getElementById("toast").textContent.includes("Không đọc được liên kết")'));
  }
  fields[8] = 'Thương'.repeat(45);
  const longStory = fields.map(s => encodeURIComponent(s).replaceAll('~', '%7E')).join('~');
  await api.viewport(360, 800, true);
  await api.goto(base + '#card=' + longStory); await api.reload(); await ready();
  await api.eval('document.fonts.ready');
  ok('Personalized config keeps the kinetic film within a 360px mobile viewport', await api.eval(
    '!!document.getElementById("khe-uoc-film") && !!document.getElementById("khe-uoc-line")?.textContent.trim() && innerWidth===360 && document.documentElement.scrollWidth<=360'));
  await api.eval('document.documentElement.style.fontSize="32px"');
  ok('Film header, line and footer also fit at 360px with text at 200 percent', await api.eval('document.documentElement.scrollWidth<=360'));
  await api.shot(out + '/intro-long-mobile.png');
  await api.eval('document.documentElement.style.fontSize=""'); await api.viewport(1440, 900);
  const { identifier } = await api.send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.WebAssembly=undefined' });
  await api.reload(); await delay(250);
  ok('Unsupported WebAssembly keeps its specific message', await api.eval(
    '!document.getElementById("boot-retry").hidden && document.getElementById("boot-message").textContent.includes("chưa hỗ trợ WebAssembly")'));
  await api.send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
  await api.send('Emulation.setScriptExecutionDisabled', { value: true });
  await api.reload(); await delay(250);
  ok('JavaScript disabled shows the noscript explanation', await api.eval(
    '!!document.querySelector("noscript .boot") && document.querySelector("noscript .boot").textContent.includes("Bật JavaScript")'));
  await api.send('Emulation.setScriptExecutionDisabled', { value: false });
  report.downloads = api.downloads.filter(d => d.suggestedFilename.endsWith('.png'));
  report.complete = true;
} catch (error) {
  report.failure = error.stack;
  report.errors = api.errors;
  report.downloads = api.downloads;
  try { await api.shot(out + '/resilience-failure.png'); report.dom = await api.eval('document.body.innerText.slice(0,6000)'); } catch {}
  console.error(error); process.exitCode = 1;
} finally {
  writeFileSync(out + '/resilience-report.json', JSON.stringify(report, null, 2));
  await api.close();
}
