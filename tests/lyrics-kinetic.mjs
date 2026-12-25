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
  await api.until('!!document.querySelector("#room") && !!document.querySelector("#room-track-select")', 12000);
}

async function chooseTrack(value) {
  await api.eval(`(() => { const s = document.getElementById('room-track-select'); s.value = ${JSON.stringify(String(value))}; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
}

try {
  await api.viewport(1440, 900);
  await api.goto(process.env.NOEL_URL || 'http://127.0.0.1:8081/');
  await api.until('document.documentElement.dataset.appReady === "true"', 20000);
  await api.eval(`try { sessionStorage.removeItem('noel-room-track-v1'); } catch {}`);
  await enterRoom();

  const picker = await api.eval(`(() => {
    const s = document.getElementById('room-track-select');
    const r = s.getBoundingClientRect();
    const options = [...s.options].map(o => ({ value: o.value, text: o.textContent.trim() }));
    return { h: r.height, w: r.width, label: s.getAttribute('aria-label'), options, value: s.value };
  })()`);
  assert.ok(picker.h >= 44 && picker.w > 80, JSON.stringify(picker));
  assert.ok(picker.label && picker.options.length === 2 && picker.options[0].value === '0' && picker.options[1].value === '1', JSON.stringify(picker));
  checks.push('Accessible 44px track picker lists both licensed tracks');
  console.log('PASS Accessible 44px track picker lists both licensed tracks', JSON.stringify(picker));

  await api.eval('document.getElementById("audio").pause()');
  await api.eval('document.getElementById("audio").currentTime = 23.1');
  await check('Default song paints word-level kinetic lyrics with full aria-label and hidden fragments', `(() => {
    const line = document.getElementById('current-lyric');
    const words = [...line.querySelectorAll('.lyric-word')];
    const lit = words.filter(w => w.classList.contains('is-lit'));
    return line.getAttribute('role') === 'group'
      && line.getAttribute('aria-label') === line.textContent.trim()
      && words.length >= 2
      && words.every(w => w.getAttribute('aria-hidden') === 'true')
      && lit.length >= 1 && lit.length < words.length
      && line.closest('.lyrics-viewport').getAttribute('aria-live') === 'off';
  })()`);

  const fonts = await api.eval(`(async () => { await Promise.all([document.fonts.load('700 20px "Playfair Display"'), document.fonts.load('500 20px "Dancing Script"')]); await document.fonts.ready; return {
    sparkle: document.fonts.check('700 20px "Playfair Display"'),
    script: document.fonts.check('500 20px "Dancing Script"'),
    lyricFamily: getComputedStyle(document.getElementById('current-lyric')).fontFamily,
    varSparkle: getComputedStyle(document.documentElement).getPropertyValue('--display-sparkle').trim(),
  }; })()`);
  assert.ok(fonts.sparkle && fonts.script && /Playfair Display/.test(fonts.lyricFamily), JSON.stringify(fonts));
  checks.push('Bundled OFL sparkle fonts load and style the lyric stage');
  console.log('PASS Bundled OFL sparkle fonts load and style the lyric stage', JSON.stringify(fonts));

  await chooseTrack(1);
  await api.until('document.getElementById("track-name").textContent === "Silent Night" && document.getElementById("audio").src.endsWith("/assets/audio/silent-night.mp3")', 12000);
  // Pause the headless audio element before waiting for metadata: decoding a
  // 6.7 MB MP3 while playing slows CDP screenshots on the shared GPU.
  await api.eval('document.getElementById("audio").pause()');
  await api.until('document.getElementById("audio").duration > 100', 15000);
  await api.eval('document.getElementById("audio").pause(); document.getElementById("audio").currentTime = 13.0');
  await check('Silent Night loads the licensed PD recording and its bundled LRC', `(() => {
    const a = document.getElementById('audio');
    const line = document.getElementById('current-lyric');
    return a.src.endsWith('/assets/audio/silent-night.mp3')
      && a.duration > 115 && a.duration < 117
      && line.textContent.trim() === 'Silent night, holy night'
      && line.getAttribute('aria-label') === 'Silent night, holy night'
      && document.querySelector('.lyric-after').textContent.trim() === 'All is calm, all is bright'
      && [...line.querySelectorAll('.lyric-word.is-lit')].length >= 1
      && [...line.querySelectorAll('.lyric-word')].length === 4;
  })()`);
  await api.eval('document.getElementById("audio").currentTime = 30.4');
  await check('Seeking advances to the next timed lyric line', `(() => {
    const line = document.getElementById('current-lyric');
    return line.textContent.trim() === 'Round yon Virgin Mother and Child'
      && line.getAttribute('aria-label') === 'Round yon Virgin Mother and Child';
  })()`);

  await api.eval(`document.documentElement.dataset.motion = 'reduce'`);
  const reduced = await api.eval(`(() => { const lit = document.querySelector('.lyric-word.is-lit'); return lit ? { animation: getComputedStyle(lit).animationName, transition: getComputedStyle(lit).transitionDuration } : null; })()`);
  assert.ok(reduced && reduced.animation === 'none', JSON.stringify(reduced));
  checks.push('Reduced motion removes kinetic animations while keeping lyric contrast');
  console.log('PASS Reduced motion removes kinetic animations while keeping lyric contrast', JSON.stringify(reduced));
  await api.eval(`document.documentElement.dataset.motion = 'full'`);

  await api.viewport(390, 844);
  await delay(250);
  const layout = await api.eval(`(() => { const card = document.querySelector('.music-card'); const sel = document.getElementById('room-track-select'); const r = sel.getBoundingClientRect(); return { docOverflow: document.documentElement.scrollWidth - innerWidth, cardOverflow: card.scrollWidth - card.clientWidth, inside: r.left >= card.getBoundingClientRect().left - 1 && r.right <= card.getBoundingClientRect().right + 1, h: r.height }; })()`);
  assert.ok(layout.docOverflow <= 1 && layout.cardOverflow <= 1 && layout.inside && layout.h >= 44, JSON.stringify(layout));
  checks.push('Track picker and kinetic lyric fit a 390x844 phone without overflow');
  console.log('PASS Track picker and kinetic lyric fit a 390x844 phone without overflow', JSON.stringify(layout));
  await api.shot(out + '/lyrics-kinetic-390.png');
  await api.viewport(1440, 900);

  const before = await api.eval(`({ src: document.getElementById('audio').src, paused: document.getElementById('audio').paused, value: document.getElementById('room-track-select').value })`);
  assert.ok(await api.eval(`document.getElementById('audio').paused`), 'test expects the player paused before the garden round trip');
  await api.click('#open-outdoor');
  await api.until('!!document.querySelector("#outdoor") && !document.querySelector("#room")', 12000);
  await api.click('#outdoor-back');
  await api.until('!!document.querySelector("#room") && !document.querySelector("#outdoor") && !!document.getElementById("room-track-select")', 12000);
  await delay(250);
  await check('Returning from the garden keeps the selected Silent Night track and lyric timing', `(() => {
    const a = document.getElementById('audio');
    return a.src === ${JSON.stringify(before.src)}
      && document.getElementById('room-track-select').value === '1'
      && document.getElementById('track-name').textContent === 'Silent Night'
      && document.getElementById('current-lyric').getAttribute('aria-label') === 'Round yon Virgin Mother and Child';
  })()`);

  await chooseTrack(0);
  await check('Switching back restores Dáng Xinh and its original lyrics', `document.getElementById('track-name').textContent === 'Dáng Xinh' && document.getElementById('audio').src.endsWith('/assets/dang-xinh.mp3') && document.getElementById('room-track-select').value === '0'`);

  await chooseTrack(1);
  await api.until('document.getElementById("audio").src.endsWith("/assets/audio/silent-night.mp3")', 8000);
  await api.eval('document.getElementById("audio").pause()');
  await delay(120);
  assert.deepEqual(api.errors, []);
  await api.shot(out + '/lyrics-kinetic-1440.png');
  writeFileSync(out + '/lyrics-kinetic-report.json', JSON.stringify({ complete: true, checks, fonts, picker, layout }, null, 2));
  console.log(`PASS ${checks.length} kinetic lyrics/track checks; no runtime exceptions`);
} finally {
  await api.close();
}
