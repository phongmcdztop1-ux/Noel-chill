import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { launch, delay } from './cdp.mjs';
import { enterRoom } from './story.mjs';

const api=await launch(), checks=[], trees=[];
async function check(name,expression){assert.ok(await api.eval(expression),name);checks.push(name);console.log('PASS',name);}
try{
  await api.viewport(1440,900);
  await api.goto(process.env.NOEL_URL||'http://127.0.0.1:8081/');
  await api.until('document.documentElement.dataset.appReady==="true"');
  await api.until('!!document.getElementById("khe-uoc-skip")', 10000);
  for(const [w,h] of [[1440,900],[390,844],[360,640],[320,568],[844,390]]){
    await api.viewport(w,h,w<500);
    await check(`Kinetic film fits ${w}x${h}`,`(()=>{const f=document.querySelector('.khe-uoc-film').getBoundingClientRect(),l=document.getElementById('khe-uoc-line').getBoundingClientRect(),s=document.getElementById('khe-uoc-skip').getBoundingClientRect();return f.top>=0&&l.bottom<=f.bottom+1&&s.bottom<=innerHeight&&s.left>=0&&s.right<=innerWidth&&s.height>=44&&document.documentElement.scrollWidth<=innerWidth})()`);
  }
  await api.viewport(390,844,true);
  await api.eval(`document.documentElement.dataset.motion='reduce';localStorage.setItem('noel-motion-v1','reduce')`);
  // Enter the room through the film skip, the gift hold and the room's studio door.
  await enterRoom(api);
  await api.click('#decor-open');
  await api.until(`!!document.querySelector('#decor-dialog')?.open && !!document.querySelector('.decor-shell')?.dataset.step`);
  await api.click('#decor-next');
  await check('Twenty-four selectable species',`document.querySelectorAll('[name=decor-species]').length===24`);
  for(const [group,count] of [['fir',8],['spruce',7],['pine',6],['soft',3]]){
    await api.eval(`document.querySelectorAll('.decor-species-filters button')[${['fir','spruce','pine','soft'].indexOf(group)+1}].click()`);
    await check(`${group} filter shows ${count} species`,`[...document.querySelectorAll('.decor-choices-species .decor-choice')].filter(e=>getComputedStyle(e).display!=='none').length===${count}`);
  }
  await api.eval(`document.querySelector('.decor-species-filters button').click()`);
  for(let i=0;i<24;i++){
    await api.eval(`document.querySelector('#decor-species-${i}').click()`);
    await api.until(`document.querySelector('#decor-dialog canvas').dataset.species==='${i}'`);
    const data=await api.eval(`({...document.querySelector('#decor-dialog canvas').dataset})`);
    assert.ok(+data.needles>0 && +data.triangles>0 && +data.detail<1);
    trees.push({species:i,needles:+data.needles,triangles:+data.triangles,geometryMs:+data.geometryMs,renderer:data.renderer});
    console.log('PASS rendered species',i);
  }
  await api.click('#decor-close');
  await api.until('!document.querySelector("#decor-dialog")?.open');
  await check('Room remains reachable after closing the studio',`!!document.querySelector('#room') && !document.querySelector('#decor-dialog')?.open`);
  // Force the established Canvas2D fallback on a separate preview canvas.
  await api.run(async url=>{
    const {createTreeScene}=await import(url);
    const c=document.createElement('canvas');c.style.cssText='width:200px;height:280px';document.body.append(c);
    const get=c.getContext.bind(c);c.getContext=(type,...args)=>type==='2d'?get(type,...args):null;
    window.fallback=createTreeScene(c);window.fallbackCanvas=c;
    fallback.update('tree-v2~0~0~78~6~0~80~6~12~3~0~0~0~Fallback~23',5);
  },'/src/tree_scene.js');
  await api.until(`fallbackCanvas.dataset.species==='23'`);
  await check('New species renders with Canvas2D fallback',`fallbackCanvas.dataset.renderer==='canvas'&&+fallbackCanvas.dataset.needles>0`);
  for(let i=0;i<24;i++){
    await api.eval(`fallback.update('tree-v2~0~0~78~6~0~80~6~12~3~0~0~0~Fallback~${i}',5)`);
    await api.until(`fallbackCanvas.dataset.species==='${i}'`);
    assert.ok(await api.eval(`+fallbackCanvas.dataset.needles>0`));
  }
  console.log('PASS all 24 species in Canvas2D fallback');
  await api.eval('fallback.destroy();fallbackCanvas.remove()');
  assert.deepEqual(api.errors,[]);
  writeFileSync('artifacts/tiny-collection-report.json',JSON.stringify({complete:true,checks,trees},null,2));
  console.log('PASS collection browser tests; no runtime exceptions');
}finally{await api.close();}
