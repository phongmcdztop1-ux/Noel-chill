import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { launch, delay } from './cdp.mjs';
import { finishStory } from './story.mjs';

const api=await launch(), checks=[], layouts=[];
const check=async(name,expression)=>{assert.ok(await api.eval(expression),name);checks.push(name);console.log('PASS',name);};
try {
  await api.viewport(1440,900);
  await api.goto(process.env.NOEL_URL||'http://127.0.0.1:8081/');
  await api.until('document.documentElement.dataset.appReady==="true"');
  await api.eval(`document.documentElement.dataset.motion='reduce';localStorage.setItem('noel-motion-v1','reduce')`);
  await check('Legacy chapter story is replaced by the Khế ước kinetic film',`!!document.querySelector('#khe-uoc-film') && !document.querySelector('.story-layer,.story-meta') && window.__kheUoc.snapshot().lineCount === 16 && window.__kheUoc.snapshot().state === 'playing'`);
  await check('Modified keys and IME input leave the film playing',`(()=>{
    const line=document.getElementById('khe-uoc-line');
    [{altKey:true},{isComposing:true},{ctrlKey:true},{metaKey:true},{shiftKey:true},{keyCode:229}].forEach(options=>
      document.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',key:' ',bubbles:true,cancelable:true,...options}))
    );
    return window.__kheUoc.snapshot().state === 'playing' && !!line.textContent.trim();
  })()`);
  await api.click('#khe-uoc-skip');
  await api.until('!!document.getElementById("open-gift") && !document.getElementById("khe-uoc-film")');
  await check('Skip reveals the gift stage and focuses the gift',`document.getElementById('intro').dataset.chapter === 'gift' && document.activeElement.id === 'open-gift'`);
  const gift=await api.center('#open-gift');
  await api.mouse('mousePressed',gift.x,gift.y,{button:'left',clickCount:1});await delay(1750);
  await api.mouse('mouseReleased',gift.x,gift.y,{button:'left',clickCount:1});
  await api.until('!!document.querySelector("#room")');
  await api.click('#decor-open');
  await api.until('document.querySelector("#decor-dialog")?.open && !!document.querySelector(".decor-shell")?.dataset.step');
  await delay(120);
  await api.click('#decor-next');
  await api.fill('#decor-species-search','Fraser');
  await check('Search narrows 24 trees to Fraser',`[...document.querySelectorAll('.decor-choices-species .decor-choice')].filter(e=>getComputedStyle(e).display!=='none').length===1 && getComputedStyle(document.querySelector('#decor-species-1-choice')).display!=='none'`);
  await api.click('.decor-species-filters button:nth-child(3)');
  await check('Search and family filter combine with an empty-state message',`document.querySelector('.species-result').textContent.includes('Chưa thấy') && [...document.querySelectorAll('.decor-choices-species .decor-choice')].every(e=>getComputedStyle(e).display==='none')`);
  await api.fill('#decor-species-search','');await api.click('.decor-species-filters button');
  await check('Clearing search restores all trees',`[...document.querySelectorAll('.decor-choices-species .decor-choice')].filter(e=>getComputedStyle(e).display!=='none').length===24`);
  await api.click('#decor-close');
  await api.until('!document.querySelector("#decor-dialog")?.open');
  await delay(160);
  await check('Six accessible journey stars are available',`document.querySelectorAll('.journey-stars button').length===6`);
  await check('Tiny note bar was removed while Tiny still talks',`!document.querySelector('.tiny-room-note') && !!document.querySelector('#tiny-room-message.sr-only') && document.querySelector('.room-footer .journey-stars')`);
  await api.click('.room-companion');
  await check('Tiny responds to a real click in the room',`document.querySelector('#tiny-room-message').textContent.includes('Nút trang trí')`);
  for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]){
    await api.viewport(width,height,width<500);
    const result=await api.eval(`({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,stars:[...document.querySelectorAll('.journey-stars button')].every(e=>e.getBoundingClientRect().width>=44),treeHeight:document.querySelector('#room .tree-canvas').getBoundingClientRect().height,footerClear:document.querySelector('.room-footer').getBoundingClientRect().top>=document.querySelector('.room-composition').getBoundingClientRect().bottom-1})`);
    assert.ok(result.scrollWidth<=width && result.stars && result.treeHeight>=130 && result.footerClear,JSON.stringify(result));layouts.push({width,height,...result});
  }
  await api.viewport(390,844,true);
  for(let i=0;i<6;i++){
    await api.click(`.journey-stars li:nth-child(${i+1}) button`);
    await api.until('document.querySelector("#wish-dialog").open');
    await check(`Gift ${i+1} sets its opening origin`,`document.querySelector('#wish-dialog').style.getPropertyValue('--gift-x').endsWith('px')`);
    await api.click('#close-wish');
    if(i<5) {
      await api.until(`document.activeElement.id==='wish-star-${i}'`);
      await check(`Star ${i+1} retains keyboard focus on mobile`,`document.activeElement.matches('.journey-stars button')`);
    }
  }
  await api.until('document.querySelector("#finale-dialog").open');
  await check('Completing all gifts opens an album with six readable entries',`document.querySelectorAll('.album-wish').length===6 && document.querySelectorAll('.journey-stars .is-lit').length===6`);
  await api.click('.album-wish');await api.until('document.querySelector("#wish-dialog").open');
  await check('Album entries reopen their original wish',`document.querySelector('#wish-dialog').classList.contains('is-wish-0') && !document.querySelector('#finale-dialog').open`);
  await api.click('#close-wish');
  await api.until(`document.activeElement.id==='tree-gift-0'`);
  await check('Reading an album entry does not retrigger the finale',`!document.querySelector('#finale-dialog').open && document.activeElement.id==='tree-gift-0'`);
  await check('Story controls bar was removed',`!document.querySelector('#story-prev,.story-continue,.story-controls')`);
  await api.click('#replay-finale');await api.until('document.querySelector("#finale-dialog").open');
  await api.click('#finale-reset');await api.until('!document.querySelector("#finale-dialog").open');
  await check('Rewrapping resets every star and the saved gift count',`!document.querySelector('.journey-stars .is-lit') && document.querySelector('#gift-counter').textContent.includes('0 / 6')`);
  await check('Rhythm bounce bar was removed',`!document.querySelector('tiny-rhythm,.rhythm-toggle,.rhythm-level')`);
  assert.deepEqual(api.errors,[]);
  writeFileSync('artifacts/journey-report.json',JSON.stringify({complete:true,checks,layouts},null,2));
  console.log(`PASS ${checks.length} journey checks; no runtime exceptions`);
}finally{await api.close();}
