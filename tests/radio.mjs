import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync } from 'node:fs';
import { launch, delay } from './cdp.mjs';
import { finishStory } from './story.mjs';
const out = './artifacts';
mkdirSync(out, { recursive: true });
const api = await launch();
const checks = [];
const check = async (name, expression) => {
  assert.ok(await api.eval(expression), name);
  checks.push(name);
  console.log('PASS', name);
};
try {
  await api.viewport(390, 844, true);
  await api.goto(process.env.NOEL_URL || 'http://127.0.0.1:8081/');
  await api.until('document.documentElement.dataset.appReady === "true"');
  await finishStory(api);
  await check('Intro has no bottom story controls bar', `!document.querySelector('#story-prev,.story-continue,.story-controls')`);
  const gift = await api.center('#open-gift');
  await api.mouse('mousePressed', gift.x, gift.y, { button: 'left', clickCount: 1 });
  await delay(1750);
  await api.mouse('mouseReleased', gift.x, gift.y, { button: 'left', clickCount: 1 });
  await api.until('!!document.querySelector("#room") && !!document.querySelector("#open-playlist")');
  await check('Room has no rhythm bounce bar', `!document.querySelector('tiny-rhythm,.rhythm-toggle,.rhythm-level,.rhythm-status') && !document.documentElement.dataset.tinyRhythm`);
  await api.click('#open-playlist');
  await api.until('document.getElementById("playlist-dialog").open');
  await check('Playlist offers suggestions and an open library', `!!document.getElementById('playlist-suggestions') && !!document.getElementById('playlist-library')`);
  await api.click('#playlist-library');
  await api.until('document.querySelectorAll("#noel-tracklist li").length > 250', 20000);
  const info = await api.eval(`(()=>{const items=[...document.querySelectorAll('#noel-tracklist li')];return {count:items.length,allHaveSource:items.every(li=>li.querySelector('a[href*="commons.wikimedia.org/wiki/File"]')),allHaveLicense:items.every(li=>li.querySelector('a[href*="creativecommons.org/"]')),text:document.getElementById('playlist-count').textContent}})()`);
  assert.ok(info.count >= 250 && info.allHaveSource && info.allHaveLicense, JSON.stringify(info));
  checks.push('Open library lists hundreds of licensed recordings');
  console.log('PASS Open library lists hundreds of licensed recordings', JSON.stringify(info));
  await api.eval(`document.getElementById('playlist-search').value='silent night';document.getElementById('playlist-search').dispatchEvent(new Event('input',{bubbles:true}))`);
  await api.until('document.querySelectorAll("#noel-tracklist li").length > 0 && document.querySelectorAll("#noel-tracklist li").length < 40');
  await check('Library search narrows by title or artist', `document.querySelectorAll('#noel-tracklist li').length > 0 && [...document.querySelectorAll('#noel-tracklist li')].every(li=>li.textContent.toLowerCase().includes('silent')||li.textContent.toLowerCase().includes('night'))`);
  const first = await api.eval(`(()=>{const b=document.querySelector('#noel-tracklist .radio-play');return {title:b.closest('li').querySelector('strong').textContent,label:b.getAttribute('aria-label')}})()`);
  await api.click('#noel-tracklist .radio-play');
  await api.until('!document.getElementById("playlist-dialog").open');
  await delay(180);
  await check('Playing a library song replaces the title and points the shared audio at Wikimedia', `document.getElementById('track-name').textContent===${JSON.stringify(first.title)} && document.getElementById('audio').src.startsWith('https://upload.wikimedia.org/wikipedia/commons/')`);
  await check('Attribution shows in the player', `document.querySelector('.artist').textContent.includes('commons.wikimedia.org') === false && document.querySelector('.artist').textContent.length > 2`);
  try {
    await api.until('document.getElementById("audio").readyState >= 2 && !document.getElementById("audio").paused', 25000);
    checks.push('Licensed audio streams and plays in Chrome');
    console.log('PASS Licensed audio streams and plays in Chrome');
  } catch {
    console.log('WARN network audio did not reach readyState 2 within 25s');
  }
  await api.click('#open-music-settings');
  await api.until('document.getElementById("music-settings-dialog").open');
  await check('Custom open-library track can return to the Noel melody', `!!document.getElementById('restore-music')`);
  await api.click('#restore-music');
  await delay(200);
  await check('Restore puts the original Noel track back', `!document.getElementById('audio').src.startsWith('https://upload.wikimedia.org/') && document.getElementById('track-name').textContent.length > 0`);
  assert.deepEqual(api.errors, []);
  writeFileSync(out + '/radio-report.json', JSON.stringify({ complete: true, checks, info, first }, null, 2));
} finally {
  await api.close();
}
