import assert from 'node:assert/strict';
import { launch, delay } from './cdp.mjs';
import { finishStory } from './story.mjs';

const api = await launch();
const checks = [];
const base = process.env.NOEL_URL || 'http://127.0.0.1:8081/';
async function check(name, expression) {
  assert.ok(await api.eval(expression), name);
  checks.push(name);
  console.log('PASS', name);
}
const ready = () => api.until('document.documentElement.dataset.appReady === "true"', 20000);
const filmReady = () => api.until(`!!document.querySelector('#khe-uoc-skip') && typeof window.__kheUoc?.snapshot === 'function'`, 12000);

try {
  await api.viewport(1440, 900);
  await api.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await api.goto(base);
  await ready();
  await filmReady();
  await check('First visit respects reduced motion', `document.documentElement.dataset.motion === 'reduce' && window.__kheUoc.snapshot().reduced`);
  await api.click('#intro-motion-toggle');
  await api.reload();
  await ready();
  await filmReady();
  await check('Explicit in-app choice overrides system motion setting', `document.documentElement.dataset.motion === 'full'`);
  assert.ok(await api.eval(`window.__kheUoc.snapshot().state === 'playing' && window.__kheUoc.snapshot().lineCount === 16`));
  checks.push('Kinetic film mounts with 16 original lines'); console.log('PASS Kinetic film mounts with 16 original lines');
  await check('Film title, kicker and skip control are present and skip is at least 44px', `(() => { const t = document.querySelector('.khe-uoc-title'), s = document.querySelector('#khe-uoc-skip'), r = s.getBoundingClientRect(); return t.getAttribute('aria-label') === 'Khế ước' && t.textContent.trim() === 'Khế ước' && document.querySelector('.khe-uoc-kicker b').textContent.includes('PHIM') && r.height >= 44 && r.width >= 44 && document.activeElement === s; })()`);
  const t0 = await api.eval('window.__kheUoc.snapshot().time');
  await delay(900);
  const t1 = await api.eval('window.__kheUoc.snapshot().time');
  assert.ok(t1 > t0 + 0.45, `film should auto-advance (${t0} -> ${t1})`);
  checks.push('Film advances automatically'); console.log('PASS Film advances automatically');
  await check('Line is split into animated character spans with full aria-label and decorative pieces hidden', `(() => { const line = document.getElementById('khe-uoc-line'), chars = [...line.querySelectorAll('.khe-uoc-char')], words = [...line.querySelectorAll('.khe-uoc-word')]; return !!line.getAttribute('aria-label') && line.getAttribute('role') === 'group' && chars.length >= 12 && words.length >= 4 && words.every(w => w.getAttribute('aria-hidden') === 'true') && chars.every(c => c.getAnimations().some(a => a.playState === 'running' || a.playState === 'finished')); })()`);
  await api.eval('window.__kheUoc.seek(12.7)');
  await check('Seeking updates the active line, accent and progress hairline', `(() => { const s = window.__kheUoc.snapshot(), line = document.getElementById('khe-uoc-line'), stage = document.querySelector('.khe-uoc-stage'), bar = document.getElementById('khe-uoc-bar'); return s.lineIndex === 6 && line.getAttribute('aria-label') === 'Hôm nào cậu cạn lời,' && line.textContent === s.line && stage.dataset.accent === 'gold' && s.progress > .38 && s.progress < .42 && bar.style.transform.includes('scaleX'); })()`);
  await api.eval('window.__kheUoc.seek(14.7)');
  await check('Switching lines changes the accent without rebuilding the film', `window.__kheUoc.snapshot().line === 'cứ gửi tớ một vì sao.' && document.querySelector('.khe-uoc-stage').dataset.accent === 'rose' && document.querySelector('.khe-uoc-prev').textContent.includes('Hôm nào') && document.querySelector('.khe-uoc-next').textContent.includes('Tớ sẽ')`);
  await api.shot('./artifacts/intro-film-desktop.png');

  // ?film_t freezes on a deterministic mid-film frame for inspection.
  await api.goto(base + '?film_t=12.5');
  await ready();
  await filmReady();
  await delay(350);
  await check('?film_t freezes the film at the requested frame without audio', `(() => { const s = window.__kheUoc.snapshot(); return s.frozen && !s.track.active && !s.track.lrcLoaded && s.time === 12.5 && s.lineIndex === 6 && s.line === 'Hôm nào cậu cạn lời,' && s.progress > .38 && s.progress < .39; })()`);
  await delay(500);
  await check('Frozen film stays on the same frame', `window.__kheUoc.snapshot().time === 12.5 && window.__kheUoc.seek(24.8).line === 'Kìa, ô kính đã trong veo.'`);
  await api.shot('./artifacts/intro-film-frozen.png');

  // Motion toggle + persistence.
  await api.goto(base);
  await ready();
  await filmReady();
  await api.click('#intro-motion-toggle');
  await check('Intro control stops film motion and persists the choice', `document.documentElement.dataset.motion === 'reduce' && localStorage.getItem('noel-motion-v1') === 'reduce' && getComputedStyle(document.querySelector('.khe-uoc-canvas')).display === 'none' && [...document.querySelectorAll('.khe-uoc-char')].every(c => getComputedStyle(c).animationName === 'none') && window.__kheUoc.snapshot().reduced === true`);
  await api.reload();
  await ready();
  await filmReady();
  await check('Reduced motion survives reload and the film still shows its line statically', `document.documentElement.dataset.motion === 'reduce' && !!document.getElementById('khe-uoc-line').textContent.trim() && document.querySelectorAll('.khe-uoc-char').length > 0 && getComputedStyle(document.querySelector('.khe-uoc-canvas')).display === 'none'`);
  await api.click('#intro-motion-toggle');
  await delay(120);
  await check('Motion can be enabled again immediately', `document.documentElement.dataset.motion === 'full' && getComputedStyle(document.querySelector('.khe-uoc-canvas')).display !== 'none' && [...document.querySelectorAll('.khe-uoc-char')].some(c => c.getAnimations().some(a => a.playState === 'running'))`);
  await api.click('#intro-motion-toggle');

  // Mobile and landscape layouts.
  for (const [w, h] of [[390, 844], [844, 390], [320, 568]]) {
    await api.viewport(w, h, w < 500);
    await delay(220);
    const fit = await api.eval(`(() => { const stage = document.querySelector('.khe-uoc-stage').getBoundingClientRect(), line = document.getElementById('khe-uoc-line').getBoundingClientRect(), skip = document.getElementById('khe-uoc-skip').getBoundingClientRect(), head = document.querySelector('.khe-uoc-head').getBoundingClientRect(), controls = document.querySelector('.khe-uoc-controls').getBoundingClientRect(); return { sw: document.documentElement.scrollWidth, iw: innerWidth, inside: line.left >= stage.left - 1 && line.right <= stage.right + 1 && controls.left >= stage.left - 1 && controls.right <= stage.right + 1 && skip.bottom <= innerHeight + 1 && skip.height >= 44 && head.bottom <= line.top + 1 && line.bottom <= controls.top + 1, stageH: stage.height }; })()`);
    assert.ok(fit.sw <= fit.iw && fit.inside, `${w}x${h}: ${JSON.stringify(fit)}`);
    checks.push(`Kinetic film fits ${w}×${h} without overflow or overlap`);
    console.log(`PASS Kinetic film fits ${w}×${h} without overflow or overlap`, JSON.stringify(fit));
    await api.shot(`./artifacts/intro-film-${w}x${h}.png`);
  }
  await api.viewport(1440, 900, false);
  await api.eval(`document.documentElement.dataset.motion = 'reduce'`);

  // Skip with the skip button, and confirm focus lands on the gift.
  await api.goto(base);
  await ready();
  await filmReady();
  await api.click('#khe-uoc-skip');
  await api.until('!!document.getElementById("open-gift") && !document.getElementById("khe-uoc-film")', 6000);
  await delay(120);
  await check('Skip replaces the film with the gift hold and moves focus to the gift', `document.getElementById('open-gift').classList.contains('hero-gift') && document.getElementById('intro').dataset.chapter === 'gift' && document.activeElement.id === 'open-gift'`);
  await check('Legacy story/nav markup and auto-opened studio are gone', `!document.querySelector('.story-layer,.story-copy,.story-character,.decor-story-open') && !document.getElementById('decor-dialog')?.open`);

  // Complete hook -> gift stage.
  await api.goto(base);
  await ready();
  await filmReady();
  await api.eval('window.__kheUocDone=window.__kheUoc;window.__kheUoc.complete()');
  await api.until('!!document.getElementById("open-gift") && !document.getElementById("khe-uoc-film")', 6000);
  await check('Completing the film emits noel:film-done, cleans its hook and reveals the gift', `window.__kheUocDone.snapshot().state === 'done' && window.__kheUocDone.snapshot().reason === 'complete' && window.__kheUoc === undefined && !!document.getElementById('open-gift')`);

  // Gift hold -> room -> player regressions from the old intro motion suite.
  await api.eval(`document.querySelector('#open-gift').focus()`);
  await api.keydown(' ', 'Space', 32);
  await delay(1850);
  await api.keyup(' ', 'Space', 32);
  await api.until(`!!document.querySelector('#play-button')`, 12000);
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
  await api.key('ArrowDown', 'ArrowDown', 40);
  await check('ArrowDown reaches the first track', `document.activeElement===document.querySelector('.track-link')`);
  await api.key('End', 'End', 35);
  await check('End reaches the last suggestion', `document.activeElement===document.querySelectorAll('.track-link')[41]`);
  await api.key('Home', 'Home', 36); await api.key('ArrowUp', 'ArrowUp', 38);
  await check('Home and ArrowUp return to search', `document.activeElement.id==='playlist-search'`);
  await api.fill('#playlist-search', 'zzzz-no-results-0000');
  await api.until(`!!document.querySelector('#playlist-empty')`);
  await api.click('#clear-playlist-filter');
  await api.until(`document.querySelectorAll('.track-link').length===42`);
  for (const [w, h] of [[1440, 900], [390, 844], [320, 568], [844, 390], [768, 1024]]) {
    await api.viewport(w, h, w < 500); await delay(120);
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
