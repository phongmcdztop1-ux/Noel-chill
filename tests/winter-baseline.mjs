import { launch, delay } from './cdp.mjs';
import { finishStory } from './story.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

if (process.platform !== 'linux') { console.log('SKIP winter baseline needs Linux /proc/stat'); process.exit(0); }
const api=await launch();
const cpu=()=>readFileSync('/proc/stat','utf8').split('\n')[0].trim().split(/\s+/).slice(1,9).map(Number);
try {
  await api.viewport(1440,900);
  const motion=value=>api.run(mode=>{document.documentElement.dataset.motion=mode;},value);
  await api.goto(process.env.NOEL_URL || 'http://127.0.0.1:8080/');
  await api.until('document.documentElement.dataset.appReady==="true"');
  await motion('reduce');
  const duration=await api.eval(`(async()=>{const audio=await fetch('./assets/dang-xinh.mp3');const context=new OfflineAudioContext(1,1,44100);return (await context.decodeAudioData(await audio.arrayBuffer())).duration})()`);
  const lyrics=readFileSync('src/model/lyrics.rs','utf8');
  const times=Array.from(lyrics.matchAll(/time: (\d+\.\d+),/g),m=>+m[1]+Number(lyrics.match(/LYRIC_OFFSET: f64 = (-?[\d.]+)/)[1]));
  assert.ok(times.length>1 && times.every((t,i)=>t>=0&&t<duration&&(!i||t>times[i-1])));
  await finishStory(api);
  await api.eval('document.getElementById("open-gift").focus()');
  await api.keydown(' ','Space',32);await delay(1800);await api.keyup(' ','Space',32);
  await api.until('!!document.querySelector("#room canvas.tree-canvas")?.dataset.needles');
  await motion('full');await delay(1200);
  const start=cpu();
  const frames=await api.eval(`new Promise(resolve=>{const c=document.querySelector('#room .tree-canvas'), count=+c.dataset.frames,t=performance.now();let frames=0;function tick(now){frames++;if(now-t<4000)requestAnimationFrame(tick);else resolve({seconds:(now-t)/1000,frames,treeFrames:c.dataset.frames-count,nodes:document.querySelectorAll('*').length})}requestAnimationFrame(tick)})`);
  const change=cpu().map((n,i)=>n-start[i]);
  const scene=await api.eval(`(()=>{
    const tree=document.querySelector('#room .tree-canvas').dataset;
    return {lite:document.documentElement.hasAttribute('data-lite'),led:+tree.ledParticles,
      needles:+tree.needles,passes:+tree.drawCalls,images:[...document.querySelectorAll('.fireplace-scene img,.window-scene img')].map(i=>i.getAttribute('src'))};
  })()`);
  const report={...frames,...scene,systemBusyPercent:100*(1-(change[3]+change[4])/change.reduce((a,b)=>a+b)),duration,lines:times.length,first:times[0],last:times.at(-1),errors:api.errors};
  assert.ok(frames.frames>0&&frames.treeFrames>0&&frames.seconds>=4);
  assert.equal(scene.led,156);
  assert.ok(scene.needles>0&&scene.passes>0);
  assert.deepEqual(api.errors,[]);
  if(process.argv[2]==='after'){
    const before=JSON.parse(readFileSync('artifacts/winter-before.json','utf8'));
    const rates=sample=>({browserFps:sample.frames/sample.seconds,treeFps:sample.treeFrames/sample.seconds,nodes:sample.nodes,systemBusyPercent:sample.systemBusyPercent});
    console.table({before:rates(before),after:rates(report)});
  }
  console.log(report);writeFileSync(`artifacts/winter-${process.argv[2] || 'after'}.json`,JSON.stringify(report,null,2));
} finally {await api.close();}
