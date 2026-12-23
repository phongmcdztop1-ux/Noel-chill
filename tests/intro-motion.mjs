import assert from 'node:assert/strict';
import { launch, delay } from './cdp.mjs';
import { finishStory } from './story.mjs';

const api = await launch();
const checks = [];
async function check(name, expression) {
  assert.ok(await api.eval(expression), name);
  checks.push(name);
  console.log('PASS', name);
}
try {
  await api.viewport(1440, 900);
  await api.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await api.goto(process.env.NOEL_URL || 'http://127.0.0.1:8081/');
  await api.until('document.documentElement.dataset.appReady === "true"');
  await check('Full motion starts even with OS reduction; intro has an explicit control', `document.documentElement.dataset.motion === 'full' && !!document.querySelector('#intro-motion-toggle')`);
  await check('Tiny has independently animated body, head, arms, hat and scarf', `['.tiny-bob','.tiny-motion','.tiny-head','.tiny-arm-left','.tiny-arm-right','.tiny-hat','.tiny-scarf'].every(s=>document.querySelector(s).getAnimations().some(a=>a.playState==='running'))`);
  await api.eval(`window.bob=document.querySelector('.tiny-bob');window.dance=bob.getAnimations()[0];window.phase=dance.currentTime`);
  await api.until(`bob.getAnimations()[0]?.currentTime > 80`, 8000);
  await api.eval(`window.matrix=getComputedStyle(bob).transform;window.phase=dance.currentTime`);
  await delay(220);
  await check('Tiny transform actually changes over time', `getComputedStyle(bob).transform!==matrix && dance.currentTime>phase`);
  await api.key('Enter', 'Enter', 13);
  await delay(70);
  await api.key('Enter', 'Enter', 13);
  await delay(250);
  await check('Story updates retain the same body node and dance timeline', `bob===document.querySelector('.tiny-bob')&&dance===bob.getAnimations()[0]&&dance.currentTime>phase`);
  await api.click('#intro-motion-toggle');
  await check('Intro control stops motion and persists the choice', `document.documentElement.dataset.motion==='reduce'&&localStorage.getItem('noel-motion-v1')==='reduce'&&bob.getAnimations().length===0`);
  await api.reload();
  await api.until('document.documentElement.dataset.appReady === "true"');
  await check('Reduced motion survives reload', `document.documentElement.dataset.motion==='reduce'&&document.querySelector('.tiny-bob').getAnimations().length===0`);
  await api.click('#intro-motion-toggle');
  await check('Motion can be enabled again immediately', `document.querySelector('.tiny-bob').getAnimations().length>0`);
  await api.viewport(390, 844, true);
  await check('Mobile intro fits viewport', `document.documentElement.scrollWidth<=innerWidth&&(()=>{const r=document.querySelector('.tiny-robot').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})()`);
  await api.click('#intro-motion-toggle');
  await finishStory(api);
  await api.eval(`document.querySelector('#open-gift').focus()`);
  await api.keydown(' ', 'Space', 32);
  await delay(1850);
  await api.keyup(' ', 'Space', 32);
  await api.until(`!!document.querySelector('#play-button')`);
  await api.eval(`window.song=document.querySelector('#audio');song.pause();song.currentTime=25`);
  await api.click('#play-button');
  await check('Play after pause restarts at zero', `!song.paused&&song.currentTime<2`);
  await api.click('#play-button');
  await api.eval(`song.currentTime=40`);
  await api.click('#play-button');
  await check('Repeated play also restarts at zero', `!song.paused&&song.currentTime<2`);
  await api.click('#open-playlist');
  await api.until(`document.querySelector('#playlist-dialog').open`);
  await check('Forty-two music suggestions use honest search labels', `document.querySelectorAll('.noel-tracklist li').length===42&&!document.querySelector('.playlist-sub').textContent.includes('đang hot')&&!document.querySelector('.playlist-sub').textContent.includes('viral')`);
  await api.until(`document.activeElement.id==='playlist-search'`);
  await api.key('ArrowDown','ArrowDown',40);
  await check('ArrowDown reaches the first track',`document.activeElement===document.querySelector('.track-link')`);
  await api.key('End','End',35);
  await check('End reaches the last suggestion',`document.activeElement===document.querySelectorAll('.track-link')[41]`);
  await api.key('Home','Home',36);await api.key('ArrowUp','ArrowUp',38);
  await check('Home and ArrowUp return to search',`document.activeElement.id==='playlist-search'`);
  await api.fill('#playlist-search','zzzz-no-results-0000');
  await api.until(`!!document.querySelector('#playlist-empty')`);
  await api.click('#clear-playlist-filter');
  await api.until(`document.querySelectorAll('.track-link').length===42`);
  for(const [w,h] of [[1440,900],[390,844],[320,568],[844,390],[768,1024]]) {
    await api.viewport(w,h,w<500);await delay(120);
    await check(`Playlist stays inside ${w}×${h}`, `(()=>{const d=document.querySelector('#playlist-dialog'),r=d.getBoundingClientRect();return r.width>0&&r.x>=-1&&r.right<=innerWidth+1&&r.y>=-1&&r.bottom<=innerHeight+1&&d.scrollWidth<=d.clientWidth+1})()`);
    await api.shot(`artifacts/playlist-${w}.png`);
  }
  await api.key('Escape', 'Escape', 27);
  await api.until(`!document.querySelector('#playlist-dialog').open&&document.activeElement.id==='open-playlist'`);
  assert.deepEqual(api.errors, []);
  console.log(`${checks.length} checks passed; no runtime exceptions`);
} finally {
  await api.close();
}
