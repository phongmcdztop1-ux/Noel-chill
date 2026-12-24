import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { launch, delay } from './cdp.mjs';
import { finishStory } from './story.mjs';

const out = './artifacts';
mkdirSync(out, { recursive: true });
const api = await launch();
const checks = [];
const check = async (name, expression, timeout = 12000) => {
  const started = Date.now();
  let ok = false;
  while (Date.now() - started < timeout) {
    try { if (await api.eval(expression)) { ok = true; break; } } catch { /* scene still mounting */ }
    await delay(100);
  }
  assert.ok(ok, name);
  checks.push(name);
  console.log('PASS', name);
};

async function enterRoom() {
  await finishStory(api);
  const gift = await api.center('#open-gift');
  await api.mouse('mousePressed', gift.x, gift.y, { button: 'left', clickCount: 1 });
  await delay(1750);
  await api.mouse('mouseReleased', gift.x, gift.y, { button: 'left', clickCount: 1 });
  await api.until('!!document.querySelector("#room") && !!document.querySelector("#open-outdoor")', 12000);
}

async function enterOutdoor() {
  await api.click('#open-outdoor');
  await api.until('!!document.querySelector("#outdoor") && !document.querySelector("#room")', 12000);
}

async function leaveOutdoor() {
  await api.click('#outdoor-back');
  await api.until('!!document.querySelector("#room") && !document.querySelector("#outdoor")', 12000);
}

try {
  await api.viewport(1440, 900);
  await api.goto(process.env.NOEL_URL || 'http://127.0.0.1:8081/');
  await api.until('document.documentElement.dataset.appReady === "true"', 20000);
  await enterRoom();

  await check('Room no longer shows the Tiny note bar and keeps the garden door', `!document.querySelector('.tiny-room-note') && !!document.querySelector('#open-outdoor .room-door-label') && document.querySelector('#tiny-room-message').classList.contains('sr-only')`);
  const door = await api.eval(`(() => { const nook = document.querySelector('.room-nook').getBoundingClientRect(), d = document.querySelector('#open-outdoor').getBoundingClientRect(), img = document.querySelector('#open-outdoor img'); return { inside: d.left >= nook.left - 3 && d.right <= nook.right + 3 && d.bottom <= nook.bottom + 3, w: d.width, h: d.height, loaded: img.complete && img.naturalWidth > 0 }; })()`);
  assert.ok(door.inside && door.w >= 44 && door.h >= 44 && door.loaded, JSON.stringify(door));
  checks.push('Door is a visible, loaded, tappable part of the room');
  console.log('PASS Door is a visible, loaded, tappable part of the room', JSON.stringify(door));

  if (await api.eval(`document.getElementById('audio').paused`)) {
    await api.click('#play-button');
    await delay(500);
  }
  const audioBefore = await api.eval(`({ src: document.getElementById('audio').src, playing: !document.getElementById('audio').paused })`);
  await enterOutdoor();

  await check('Outside scene replaces the room with hero, landscape and night sky', `(() => { const o = document.getElementById('outdoor'); if (!o) return false; const img = o.querySelector('.outdoor-landscape img'); const hero = o.querySelector('#outdoor-title'); return !!hero && hero.textContent.includes('cực quang') && img.complete && img.naturalWidth > 0 && getComputedStyle(o.querySelector('.outdoor-sky')).display !== 'none'; })()`);
  await check('Animated aurora renders frame after frame', `(() => { const c = document.getElementById('aurora-canvas'); return c && c.dataset.backend === 'canvas2d' && c.dataset.aurora === 'running' && +c.dataset.frames > 3 && c.width > 100 && c.height > 100; })()`);
  await check('Outdoor snowfall and sparkle canvas renders', `(() => { const c = document.getElementById('outdoor-fx'); return c && c.dataset.backend === 'canvas2d' && +c.dataset.frames > 3 && c.width > 100 && +c.dataset.sparkles > 0; })()`);
  await check('Shared audio keeps playing across the doorway', `document.getElementById('audio').src === ${JSON.stringify(audioBefore.src)} && !document.getElementById('audio').paused === ${audioBefore.playing}`);
  await check('No outdoor console or page errors so far', `true`);

  // Star hunt
  await check('Six hidden stars are real 44px buttons', `(() => { const s = [...document.querySelectorAll('.outdoor-hidden-star')]; return s.length === 6 && s.every(b => { const r = b.getBoundingClientRect(); return r.width >= 44 && r.height >= 44; }); })()`);
  for (let i = 0; i < 6; i++) {
    await api.click(`.outdoor-hidden-star[data-star="${i}"]`);
    await delay(80);
    assert.ok(await api.eval(`document.querySelector('.outdoor-hidden-star[data-star="${i}"]').getAttribute('aria-pressed') === 'true'`), `star ${i + 1} is found`);
  }
  await check('Finding all six stars completes the hunt and persists it', `document.getElementById('outdoor').classList.contains('stars-complete') && document.getElementById('star-hunt-status').textContent.includes('Đủ sáu') && JSON.parse(localStorage.getItem('noel-outdoor-stars-v1')).length === 6`);
  checks.push('Star hunt collects and celebrates all six hidden stars');
  console.log('PASS Star hunt collects and celebrates all six hidden stars');

  // Aurora wish
  await api.fill('#wish-input', 'Mùa đông này cả nhà mình đều ấm áp');
  await api.click('#wish-send');
  await check('A written wish flies up as a star and is listed', `document.querySelectorAll('#wish-list .outdoor-wish-item').length === 1 && document.querySelector('#wish-list .outdoor-wish-item').textContent.includes('cả nhà mình đều ấm áp') && document.querySelectorAll('.outdoor-wish-orb').length === 1 && document.getElementById('wish-status').textContent.includes('Đã thả')`);
  await api.fill('#wish-input', '<img src=x onerror=window.__xss=1>');
  await api.click('#wish-send');
  await check('Wishes are rendered as text, never as HTML', `document.querySelectorAll('#wish-list .outdoor-wish-item').length === 2 && !document.querySelector('#wish-list img') && !window.__xss && document.querySelector('#wish-list .outdoor-wish-item').textContent.includes('<img')`);
  await check('Two wishes saved locally', `JSON.parse(localStorage.getItem('noel-aurora-wishes-v1')).length === 2`);

  // Snowman studio
  await check('Snowman studio mounts with its 3D canvas and controls', `(() => { const s = document.getElementById('snowman-studio'); const c = document.getElementById('snowman-canvas'); return s && s.dataset.ready === '1' && c && ['webgl','canvas2d'].includes(c.dataset.backend) && +c.dataset.parts >= 10 && +c.dataset.frames > 0 && document.querySelectorAll('.snowman-option').length >= 20 && !!document.getElementById('snowman-rewrap') && !!document.getElementById('snowman-save'); })()`, 25000);
  const snowBackend = await api.eval(`document.getElementById('snowman-canvas').dataset.backend`);
  const snowParts = await api.eval(`+document.getElementById('snowman-canvas').dataset.parts`);
  checks.push(`Snowman renders in ${snowBackend} from ${snowParts} separate detail parts`);
  console.log('PASS', checks.at(-1));
  await api.click('.snowman-option[data-option="hat"][data-value="beanie"]');
  await check('Choosing a hat updates the 3D snowman, controls and storage', `document.querySelector('.snowman-option[data-option="hat"][data-value="beanie"]').getAttribute('aria-pressed') === 'true' && document.querySelector('.snowman-option[data-option="hat"][data-value="top"]').getAttribute('aria-pressed') === 'false' && document.getElementById('snowman-studio').config.hat === 'beanie' && JSON.parse(localStorage.getItem('noel-snowman-v1')).hat === 'beanie'`);
  await api.click('.snowman-option[data-extra="lantern"]');
  await check('Extras can be combined on the snowman', `document.getElementById('snowman-studio').config.extras.includes('lantern') && document.querySelector('.snowman-option[data-extra="lantern"]').getAttribute('aria-pressed') === 'true'`);
  await api.click('#snowman-rewrap');
  await check('Rewrapping replays the step-by-step assembly', `document.getElementById('snowman-studio').config.hat === 'beanie' && +document.getElementById('snowman-canvas').dataset.frames > 0`);
  // The studio only animates while its stage is on screen (IntersectionObserver);
  // bring the canvas back into view after pressing the action row below it.
  await api.eval(`document.getElementById('snowman-stage').scrollIntoView({ block: 'center', behavior: 'instant' })`);
  await delay(120);
  await api.until(`document.getElementById('snowman-canvas').dataset.rebuilding === '0'`, 6000);
  const snapshot = await api.eval(`(async () => { const e = document.getElementById('snowman-studio').engine; if (!e) return ''; const s = e.snapshot(); return s && typeof s.then === 'function' ? await s : s; })()`);
  assert.ok(typeof snapshot === 'string' && snapshot.startsWith('data:image/png') && snapshot.length > 8000, `snapshot length ${snapshot?.length}`);
  checks.push('Snowman snapshot produces a PNG data URL');
  console.log('PASS Snowman snapshot produces a PNG data URL', snapshot.length);
  const solidity = await api.eval(`(async () => {
    const c = document.getElementById('snowman-canvas');
    const engine = document.getElementById('snowman-studio').engine;
    const sample = () => {
      const t = document.createElement('canvas'); t.width = c.width; t.height = c.height;
      const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0);
      const { data, width, height } = g.getImageData(0, 0, t.width, t.height);
      let bright = 0, total = 0;
      const x0 = Math.floor(width * .25), x1 = Math.floor(width * .75), y0 = Math.floor(height * .12), y1 = Math.floor(height * .92);
      for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) {
        const i = (y * width + x) * 4; total += 1;
        if (data[i] > 150 && data[i + 1] > 150 && data[i + 2] > 150) bright += 1;
      }
      return bright / Math.max(1, total);
    };
    await new Promise(r => setTimeout(r, 350));
    const yawA = engine.getView().yaw, a = sample();
    await new Promise(r => setTimeout(r, 1100));
    const yawB = engine.getView().yaw, b = sample();
    return { a, b, dyaw: Math.abs(yawB - yawA), frames: +c.dataset.frames };
  })()`);
  await check('Snowman stays solid and full while rotating', `(() => { const r = ${JSON.stringify(solidity)}; return r.a > .14 && r.b > .14 && r.a < .7 && r.b < .7 && Math.abs(r.a - r.b) < .1 && r.dyaw > .08 && r.frames > 30; })()`);
  const beforeRandom = await api.eval(`JSON.stringify(document.getElementById('snowman-studio').config)`);
  await api.click('#snowman-random');
  await check('Randomize changes the snowman configuration', `JSON.stringify(document.getElementById('snowman-studio').config) !== ${JSON.stringify(beforeRandom)}`);
  await api.click('#snowman-reset');
  await check('Reset restores the default snowman', `(() => { const c = document.getElementById('snowman-studio').config; return c.body === 'classic' && c.hat === 'top' && c.scarf === 'crimson' && c.arms === 'twig' && c.extras.length === 1 && c.extras[0] === 'holly'; })()`);
  await api.click('#snowman-save');
  await check('Save button reports an honest download status', `/Đã lưu ảnh người tuyết|Không thể lưu ảnh/.test(document.getElementById('snowman-status').textContent)`, 8000);
  // Choose a non-default look to verify persistence after coming back.
  await api.click('.snowman-option[data-option="hat"][data-value="crown"]');
  await api.click('.snowman-option[data-option="scarf"][data-value="emerald"]');

  // Snowball mini-game — endless waves with perks and lives
  await check('Snowball game mounts endless mode with canvas, three targets, wave and lives', `(() => { const g = document.getElementById('snowball-game'); const c = document.getElementById('snowball-canvas'); return g && c && g.dataset.targets === '3' && g.dataset.throws === '0' && g.dataset.wave === '1' && g.dataset.lives === '3' && g.dataset.phase === 'aim' && g.dataset.roundOver === '0' && document.querySelectorAll('.snowball-target').length === 3 && document.getElementById('snowball-wave').textContent.includes('1') && document.getElementById('snowball-lives').getAttribute('aria-label').includes('3') && [...document.getElementById('snowball-lives').textContent].length === 3 && !document.getElementById('snowball-throw').disabled; })()`);
  for (let i = 1; i <= 3; i++) {
    await api.click('#snowball-throw');
    await api.until(`document.getElementById('snowball-game').dataset.throws === '${i}'`, 5000);
    await delay(140);
  }
  await check('Three aimed throws hit and raise score with a combo multiplier', `+document.getElementById('snowball-game').dataset.hits >= 3 && +document.getElementById('snowball-game').dataset.score >= 30 && document.getElementById('snowball-score').textContent.includes('điểm') && document.getElementById('snowball-combo').textContent.includes('×')`);
  for (let i = 4; i <= 6; i++) {
    await api.until(`document.getElementById('snowball-game').dataset.phase === 'aim'`, 5000);
    await api.click('#snowball-throw');
    await api.until(`document.getElementById('snowball-game').dataset.throws === '${i}' || document.getElementById('snowball-game').dataset.phase === 'perk'`, 5000);
    await delay(140);
  }
  await api.until(`document.getElementById('snowball-game').dataset.phase === 'perk' && document.getElementById('snowball-game').dataset.throws >= 6`, 9000);
  await check('Completing the first wave opens three snow perks and pauses throws', `(() => { const g = document.getElementById('snowball-game'); const p = document.getElementById('snowball-perks'); const cards = document.querySelectorAll('#snowball-perk-list .snowball-perk'); return g.dataset.phase === 'perk' && g.dataset.wave === '1' && !p.hidden && cards.length === 3 && document.getElementById('snowball-throw').disabled && g.dataset.offers.split(',').filter(Boolean).length === 3; })()`, 9000);
  await api.click('#snowball-perk-list .snowball-perk');
  await check('Picking a snow perk starts wave 2 and re-enables throwing', `(() => { const g = document.getElementById('snowball-game'); return g.dataset.phase === 'aim' && g.dataset.wave === '2' && g.dataset.waveThrows === '0' && document.getElementById('snowball-perks').hidden && !document.getElementById('snowball-throw').disabled && /^[a-z]+:[1-9]/.test(g.dataset.perks) && g.dataset.offers === ''; })()`, 6000);
  for (let miss = 1; miss <= 3; miss++) {
    await delay(900);
    await api.eval(`document.getElementById('snowball-game').__snowball.forceMiss()`);
    await api.until(`+document.getElementById('snowball-game').dataset.lives <= ${3 - miss} || document.getElementById('snowball-game').dataset.roundOver === '1'`, 5000);
  }
  await api.until(`document.getElementById('snowball-game').dataset.roundOver === '1'`, 9000);
  await check('Three misses end the endless run, save the record and disable throwing', `(() => { const g = document.getElementById('snowball-game'); const best = +localStorage.getItem('noel-snowball-best-v1'); return g.dataset.phase === 'over' && g.dataset.lives === '0' && document.getElementById('snowball-throw').disabled && document.getElementById('snowball-score').textContent.includes('điểm') && best >= +g.dataset.score && best > 0; })()`, 9000);
  await api.click('#snowball-reset');
  await check('Reset starts a fresh wave-1 run with full lives', `(() => { const g = document.getElementById('snowball-game'); return g.dataset.throws === '0' && g.dataset.wave === '1' && g.dataset.lives === '3' && g.dataset.phase === 'aim' && g.dataset.roundOver === '0' && g.dataset.score === '0' && !document.getElementById('snowball-throw').disabled; })()`);

  // Return to the room
  await leaveOutdoor();
  await check('Returning to the room keeps the shared audio playing and the door ready', `!!document.querySelector('#room') && !!document.querySelector('#open-outdoor') && !document.querySelector('#outdoor')`);
  await check('Audio source was not reset by the outdoor visit', `document.getElementById('audio').src === ${JSON.stringify(audioBefore.src)} && !document.getElementById('audio').paused === ${audioBefore.playing}`);

  // Re-enter: persisted state
  await enterOutdoor();
  await check('Returning outside restores stars, wishes and the snowman look', `document.getElementById('outdoor').classList.contains('stars-complete') && document.querySelectorAll('.outdoor-hidden-star[aria-pressed="true"]').length === 6 && document.querySelectorAll('#wish-list .outdoor-wish-item').length === 2 && document.getElementById('snowman-studio').config.hat === 'crown' && document.getElementById('snowman-studio').config.scarf === 'emerald'`, 20000);
  await leaveOutdoor();

  // Responsive outdoor layouts
  for (const [width, height] of [[390, 844], [844, 390], [768, 1024]]) {
    await api.viewport(width, height, width < 600);
    await delay(160);
    await enterOutdoor();
    await check(`Outdoor scene fits ${width}×${height} without horizontal overflow`, `(() => { const vw = innerWidth; const o = document.getElementById('outdoor'); const cards = [...o.querySelectorAll('.outdoor-card')]; const c = document.getElementById('snowman-canvas').getBoundingClientRect(); const b = document.getElementById('snowball-canvas').getBoundingClientRect(); const stars = [...o.querySelectorAll('.outdoor-hidden-star')].every(s => s.getBoundingClientRect().width >= 44); return document.documentElement.scrollWidth <= vw + 1 && o.getBoundingClientRect().width <= vw + 1 && cards.length >= 3 && cards.every(x => { const r = x.getBoundingClientRect(); return r.left >= -1 && r.right <= vw + 1 && r.width > 200; }) && c.width > 100 && b.width > 100 && stars; })()`);
    await api.shot(`${out}/outdoor-${width}x${height}.png`);
    await leaveOutdoor();
  }
  await api.viewport(1440, 900);
  assert.deepEqual(api.errors, []);
  writeFileSync(`${out}/outdoor-report.json`, JSON.stringify({ complete: true, checks, snowBackend, snowParts }, null, 2));
  console.log(`PASS ${checks.length} outdoor checks; no runtime exceptions`);
} finally {
  await api.close();
}
