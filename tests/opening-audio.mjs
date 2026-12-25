import assert from 'node:assert/strict';
import { launch, delay } from './cdp.mjs';
import { KHE_UOC_FILM } from '../assets/khe-uoc-data.js';

const base = process.env.NOEL_URL || 'http://127.0.0.1:8081/';
const api = await launch();
const playing = `window.__kheUoc?.snapshot().source === 'audio' && window.__kheUoc.snapshot().track.lrcLoaded`;
try {
  await api.viewport(390, 844, true);
  await api.send('Page.addScriptToEvaluateOnNewDocument', { source: `
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function() {
      if (this.src.startsWith('blob:')) {
        window.opening = this;
        if (location.search.includes('blocked') && !window.blocked) {
          window.blocked = true;
          return Promise.reject(new DOMException('Blocked', 'NotAllowedError'));
        }
      }
      return play.call(this);
    };
  ` });
  await api.goto(base + '?blocked');
  await api.until('window.blocked && window.__kheUoc?.snapshot().track.lrcLoaded', 15000);
  assert.equal(await api.eval('window.__kheUoc.snapshot().source'), 'clock');
  await api.eval('window.__kheUoc.seek(8.6)');
  await api.click('#khe-uoc-sound');
  await api.until(playing);
  assert.ok(await api.eval(`opening.currentTime >= 8.5 && Math.abs(opening.duration - 32.4) < .08`));
  await api.click('#khe-uoc-sound');
  assert.ok(await api.eval('opening.muted && !opening.paused'));
  await api.click('#khe-uoc-sound');
  assert.ok(await api.eval('!opening.muted'));
  const paused = await api.eval(`(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
    return window.__kheUoc.snapshot().time;
  })()`);
  await delay(360);
  assert.ok(await api.eval(`opening.paused && Math.abs(window.__kheUoc.snapshot().time - ${paused}) < .08`));
  await api.eval(`delete document.hidden; document.dispatchEvent(new Event('visibilitychange'))`);
  await api.until(playing);
  assert.ok(await api.eval(`Math.abs(opening.currentTime - ${paused}) < .3`));
  for (const [index, line] of KHE_UOC_FILM.lines.entries()) {
    const s = await api.eval(`window.__kheUoc.seek(${line.at + .1})`);
    assert.equal(s.lineIndex, index);
    assert.equal(s.line, line.text);
    assert.equal(s.accent, line.accent);
  }
  await api.eval('window.__kheUoc.seek(32.1)');
  await api.until(`!!document.querySelector('#open-gift') && opening.paused && !opening.hasAttribute('src')`);
  console.log('PASS autoplay denial, manual start, mute, all 16 lines and natural handoff');

  await api.until('!!navigator.serviceWorker.controller', 20000);
  // The denial simulation belongs to the first visit only.
  await api.eval(`history.replaceState(null, '', location.pathname)`);
  await api.send('Network.clearBrowserCache');
  await api.send('Network.emulateNetworkConditions', {offline:true, latency:0, downloadThroughput:0, uploadThroughput:0});
  await api.reload();
  await api.until(playing, 15000);
  const t = await api.eval('opening.currentTime');
  await delay(450);
  assert.ok(await api.eval(`opening.currentTime > ${t + .2}`));
  await api.eval(`window.oldFilm = window.__kheUoc; document.querySelector('#khe-uoc-film').remove()`);
  await api.until(`!window.__kheUoc && opening.paused && oldFilm.snapshot().state === 'destroyed'`);
  console.log('PASS offline MP3/LRC playback and cleanup after abrupt removal');

  await api.send('Network.setBlockedURLs', { urls: ['*khe-uoc.mp3', '*khe-uoc.lrc'] });
  await api.reload();
  await api.until('!!window.__kheUoc', 15000);
  const start = await api.eval('window.__kheUoc.seek(14.5).time');
  await delay(600);
  const fallback = await api.eval('window.__kheUoc.snapshot()');
  assert.equal(fallback.source, 'clock');
  assert.equal(fallback.track.lrcLoaded, false);
  assert.ok(fallback.time > start + .3);
  assert.equal(fallback.line, KHE_UOC_FILM.lines[7].text);
  assert.deepEqual(api.errors, []);
  console.log('PASS embedded lyrics and clock when both audio files are unavailable');
} finally { await api.close(); }
