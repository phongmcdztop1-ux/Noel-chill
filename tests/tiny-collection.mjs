import assert from 'node:assert/strict';
import { writeFileSync, readdirSync } from 'node:fs';
import { launch, delay } from './cdp.mjs';
import { finishStory } from './story.mjs';

const api=await launch(), checks=[], trees=[];
async function check(name,expression){assert.ok(await api.eval(expression),name);checks.push(name);console.log('PASS',name);}
try{
  await api.viewport(1440,900);
  await api.goto(process.env.NOEL_URL||'http://127.0.0.1:8081/');
  await api.until('document.documentElement.dataset.appReady==="true"');
  for(const [w,h] of [[1440,900],[390,844],[360,640],[320,568],[844,390]]){
    await api.viewport(w,h,w<500);
    await check(`Tiny/dialogue fit ${w}x${h}`,`(()=>{const a=document.querySelector('.story-character').getBoundingClientRect(),b=document.querySelector('.story-copy').getBoundingClientRect();return a.top>=0&&b.bottom<=innerHeight&&b.left>=0&&b.right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth})()`);
  }
  await api.viewport(390,844,true);
  await api.eval(`document.documentElement.dataset.motion='reduce';localStorage.setItem('noel-motion-v1','reduce')`);
  // Advance to the studio with the existing user-facing flow.
  for(let i=0;i<20;i++){
    if(await api.eval(`!!document.querySelector('#decor-dialog')?.open`))break;
    await api.eval(`document.querySelector('#intro').focus()`);
    await api.key('Enter','Enter',13);
    await delay(100);
  }
  await api.until(`!!document.querySelector('#decor-dialog')?.open`);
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
  await finishStory(api);
  await check('Gift screen remains reachable',`!!document.querySelector('#open-gift')`);
  // Force the established Canvas2D fallback on a separate preview canvas.
  const snippet=readdirSync('dist/snippets').find(n=>n.startsWith('noel-'));
  await api.run(async url=>{
    const {createTreeScene}=await import(url);
    const c=document.createElement('canvas');c.style.cssText='width:200px;height:280px';document.body.append(c);
    const get=c.getContext.bind(c);c.getContext=(type,...args)=>type==='2d'?get(type,...args):null;
    window.fallback=createTreeScene(c);window.fallbackCanvas=c;
    fallback.update('tree-v2~0~0~78~6~0~80~6~12~3~0~0~0~Fallback~23',5);
  },`/snippets/${snippet}/src/tree_scene.js`);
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
