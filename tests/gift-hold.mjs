// Gift hold regression: pressing and holding #open-gift must not move the button,
// the gift artwork, the stage or the hint box while the label text changes.
// Also checks pointer/touch/keyboard cancel before 1.65 s and one full hold.
import assert from 'node:assert/strict';
import { launch, delay } from './cdp.mjs';

const baseUrl = process.env.NOEL_URL || 'http://127.0.0.1:8081/';
const api = await launch();
const checks = [];
const ok = (name, condition) => {
  assert.ok(condition, name);
  checks.push(name);
  console.log('PASS', name);
};

const viewports = [
  { w: 1440, h: 900, mobile: false },
  { w: 390, h: 844, mobile: true },
  { w: 844, h: 390, mobile: true },
  { w: 320, h: 568, mobile: true },
];

async function fullMotion() {
  await api.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await api.eval(`document.documentElement.dataset.motion='full';try{localStorage.setItem('noel-motion-v1','full')}catch{}`);
}

const filmReady = () => api.until(`(() => {
  const skip = document.getElementById('khe-uoc-skip');
  return !!skip && typeof window.__kheUoc?.snapshot === 'function' && window.__kheUoc.snapshot().state === 'playing';
})()`, 15000);

const giftReady = () => api.until(`(() => {
  const gift = document.getElementById('open-gift');
  return !!gift && !document.getElementById('khe-uoc-film')
    && document.getElementById('intro')?.dataset.chapter === 'gift';
})()`, 8000);

async function pressShiftTab() {
  const key = { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9, modifiers: 8 };
  await api.send('Input.dispatchKeyEvent', { type: 'keyDown', ...key });
  await api.send('Input.dispatchKeyEvent', { type: 'keyUp', ...key });
}

async function checkOpeningTrack(tag) {
  await api.until(`window.__kheUoc.snapshot().track.lrcLoaded && !document.querySelector('#khe-uoc-sound').hidden`, 8000);
  const state = await api.eval(`(async () => {
    const { KHE_UOC_TRACK } = await import('./assets/khe-uoc-track.js');
    const snap = window.__kheUoc.snapshot();
    const resources = performance.getEntriesByType('resource').map(entry => entry.name);
    return {
      gateEnabled: KHE_UOC_TRACK && KHE_UOC_TRACK.enabled === true,
      enabled: snap.track.enabled === true,
      active: snap.track.active === true,
      title: snap.track.title,
      credit: snap.track.credit,
      source: snap.source,
      domTrackAudio: document.querySelectorAll('audio[src*="khe-uoc"], audio source[src*="khe-uoc"]').length,
      trackRequests: resources.filter(name => /khe-uoc\\.(mp3|lrc)(?:[?#]|$)/i.test(name)),
    };
  })()`);
  assert.ok(state.gateEnabled && state.enabled, tag);
  assert.equal(state.title, 'Khế ước');
  assert.match(state.credit, /mcp-music-studio/);
  assert.equal(state.source, state.active ? 'audio' : 'clock');
  assert.equal(state.domTrackAudio, 0, `${tag}: no khe-uoc audio element may be mounted`);
  for (const ext of ['mp3', 'lrc']) assert.ok(state.trackRequests.some(name => name.endsWith(`/assets/audio/khe-uoc.${ext}`)));
  return state;
}

// Keyboard path while the film is playing: initial focus on #khe-uoc-skip,
// unrelated keys ignored, Shift+Tab/Tab traverse the preceding motion switch,
// and Enter on that switch is not stolen as a film skip.
async function checkFilmKeyboard(tag) {
  await filmReady();
  await api.until('document.activeElement?.id === "khe-uoc-skip"', 3000);
  const skipInfo = await api.eval(`(() => {
    const skip = document.getElementById('khe-uoc-skip');
    const r = skip.getBoundingClientRect();
    return { w: r.width, h: r.height, label: skip.getAttribute('aria-label'), inView: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight };
  })()`);
  ok(`${tag}: film mounts with focus on #khe-uoc-skip, a visible ≥44px labelled control`, skipInfo.label === 'Bỏ qua phần mở đầu' && skipInfo.w >= 44 && skipInfo.h >= 44 && skipInfo.inView);

  await api.key('ArrowRight', 'ArrowRight', 39);
  await delay(100);
  const afterArrow = await api.eval(`({ state: window.__kheUoc.snapshot().state, focus: document.activeElement?.id || '', film: !!document.getElementById('khe-uoc-film'), gift: !!document.getElementById('open-gift') })`);
  assert.equal(afterArrow.state, 'playing', `${tag}: ArrowRight must not skip the film`);
  assert.equal(afterArrow.focus, 'khe-uoc-skip', `${tag}: ArrowRight must not move focus off #khe-uoc-skip`);
  assert.ok(afterArrow.film && !afterArrow.gift, `${tag}: ArrowRight must leave the film mounted`);

  await pressShiftTab();
  await api.until('document.activeElement?.id === "intro-motion-toggle"', 2500);
  const motionBefore = await api.eval('document.documentElement.dataset.motion');
  await api.key('Enter', 'Enter', 13);
  await delay(100);
  const afterToggle = await api.eval(`({ motion: document.documentElement.dataset.motion, state: window.__kheUoc.snapshot().state, film: !!document.getElementById('khe-uoc-film'), gift: !!document.getElementById('open-gift') })`);
  assert.equal(afterToggle.state, 'playing', `${tag}: Enter on #intro-motion-toggle must not skip the film`);
  assert.ok(afterToggle.film && !afterToggle.gift, `${tag}: Enter on #intro-motion-toggle must keep the film mounted`);
  assert.notEqual(afterToggle.motion, motionBefore, `${tag}: Enter on #intro-motion-toggle must still activate the switch`);

  await api.key('Enter', 'Enter', 13);
  await delay(100);
  const restored = await api.eval(`({ motion: document.documentElement.dataset.motion, state: window.__kheUoc.snapshot().state, focus: document.activeElement?.id || '' })`);
  assert.equal(restored.motion, motionBefore, `${tag}: second Enter restores the previous motion mode`);
  assert.equal(restored.state, 'playing', `${tag}: toggling motion must not skip the film`);
  assert.equal(restored.focus, 'intro-motion-toggle', `${tag}: motion switch keeps focus`);

  await api.key('Tab', 'Tab', 9);
  await api.until('document.activeElement?.id === "khe-uoc-skip"', 2500);
  ok(`${tag}: Shift+Tab then Tab returns focus from #khe-uoc-skip via #intro-motion-toggle without ending the film`, await api.eval('document.activeElement?.id === "khe-uoc-skip" && window.__kheUoc.snapshot().state === "playing"'));
}

// The opening film is required: wait for its real #khe-uoc-skip control (or the
// gift if the film already finished) and click it with real pointer events.
// No legacy selectors and no fallback story helper that could mask a failure.
async function reachGift() {
  try {
    await api.until(`(() => {
      if (document.getElementById('open-gift')) return true;
      const skip = document.getElementById('khe-uoc-skip');
      if (!skip) return false;
      const r = skip.getBoundingClientRect();
      return r.width >= 1 && r.height >= 1;
    })()`, 20000);
  } catch {
    const diag = await api.eval(`({ film: !!document.getElementById('khe-uoc-film'), skip: !!document.getElementById('khe-uoc-skip'), gift: !!document.getElementById('open-gift'), state: window.__kheUoc?.snapshot?.().state || '' })`);
    throw Error(`Opening film never offered #khe-uoc-skip or the gift: ${JSON.stringify(diag)}`);
  }
  if (await api.eval('!!document.getElementById("open-gift")')) {
    await giftReady();
    return;
  }
  const skip = await api.eval(`(() => {
    const el = document.getElementById('khe-uoc-skip');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height };
  })()`);
  assert.ok(skip, 'film skip control #khe-uoc-skip must be mounted before the gift');
  assert.ok(skip.w >= 44 && skip.h >= 44, `#khe-uoc-skip should be at least 44px (${skip.w}×${skip.h})`);
  await api.mouse('mouseMoved', skip.x, skip.y);
  await api.mouse('mousePressed', skip.x, skip.y, { button: 'left', clickCount: 1 });
  await api.mouse('mouseReleased', skip.x, skip.y, { button: 'left', clickCount: 1 });
  await giftReady();
  await api.until('document.activeElement?.id === "open-gift"', 3000);
}

async function settleGift() {
  await api.eval('document.fonts && document.fonts.ready ? document.fonts.ready.then(() => true) : true');
  await api.until(`(() => {
    const b = document.getElementById('open-gift');
    if (!b) return false;
    const r = b.getBoundingClientRect();
    if (r.width < 40 || r.height < 40) return false;
    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return !!hit && (hit === b || b.contains(hit));
  })()`, 10000);
  let stable = 0;
  for (let i = 0; i < 60; i++) {
    const delta = await api.run(async () => {
      const read = () => {
        const el = document.querySelector('#open-gift');
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return [r.x + r.width / 2, r.y + r.height / 2, r.width, r.height];
      };
      const a = read();
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const b = read();
      if (!a || !b) return 999;
      return Math.max(...a.map((v, k) => Math.abs(v - b[k])));
    });
    if (delta < 0.2) stable++;
    else stable = 0;
    if (stable >= 3) {
      await delay(80);
      return;
    }
    await delay(60);
  }
}

// Runs in the browser; also injected into the in-page sampler below.
function pageRead() {
  const read = selector => {
    const el = document.querySelector(selector);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height, cx: r.x + r.width / 2, cy: r.y + r.height / 2 };
  };
  const intro = document.getElementById('intro');
  const label = document.getElementById('hold-label');
  const ring = document.querySelector('.ring-progress');
  return {
    btn: read('#open-gift'),
    art: read('.present-art'),
    stage: read('.gift-stage'),
    hint: read('#hold-hint'),
    label: read('#hold-label'),
    text: label ? label.textContent : null,
    holding: !!intro && intro.classList.contains('is-holding'),
    opening: !!intro && intro.classList.contains('is-opening'),
    room: !!document.getElementById('room'),
    ringStyle: ring ? ring.getAttribute('style') || '' : '',
    scrollX: window.scrollX,
    innerW: window.innerWidth,
    innerH: window.innerHeight,
    scrollW: Math.max(document.documentElement.scrollWidth, document.body ? document.body.scrollWidth : 0),
  };
}

const snapshot = () => api.eval(`(${pageRead.toString()})()`);

// Samples DOM rects at precise in-page times measured from the moment the
// browser actually paints the active hold state, so slow CDP dispatch cannot
// record a "not holding" sample before pointerdown/keydown is processed.
function sampler(times, read) {
  return new Promise((resolve, reject) => {
    const waitStart = performance.now();
    const out = [];
    let origin = 0;
    const step = i => {
      if (i >= times.length) {
        resolve(out);
        return;
      }
      const wait = Math.max(0, times[i] - (performance.now() - origin));
      setTimeout(() => {
        out.push({ at: performance.now() - origin, s: read() });
        step(i + 1);
      }, wait);
    };
    const arm = () => {
      const intro = document.getElementById('intro');
      if (intro && intro.classList.contains('is-holding')) {
        origin = performance.now();
        step(0);
        return;
      }
      if (performance.now() - waitStart > 8000) {
        reject(new Error('hold state never became active'));
        return;
      }
      setTimeout(arm, 4);
    };
    arm();
  });
}

const startSampler = times => api.eval(`(${sampler.toString()})(${JSON.stringify(times)}, ${pageRead.toString()})`);

function inspect(tag, base, snap) {
  if (!snap || !snap.btn || !snap.art || !snap.stage || !snap.hint || !snap.label) return [`${tag}: gift elements missing`];
  const problems = [];
  const near = (a, b, limit, what) => {
    if (!(Math.abs(a - b) <= limit)) problems.push(`${what} ${a >= b ? '+' : ''}${(a - b).toFixed(2)}px (limit ${limit})`);
  };
  near(snap.btn.cx, base.btn.cx, 1, '#open-gift x');
  near(snap.btn.cy, base.btn.cy, 1, '#open-gift y');
  near(snap.stage.cx, base.stage.cx, 1, '.gift-stage x');
  near(snap.stage.cy, base.stage.cy, 1, '.gift-stage y');
  near(snap.stage.w, base.stage.w, 0.5, '.gift-stage width');
  near(snap.stage.h, base.stage.h, 0.5, '.gift-stage height');
  near(snap.hint.cx, base.hint.cx, 1, '#hold-hint x');
  near(snap.hint.cy, base.hint.cy, 1, '#hold-hint y');
  near(snap.hint.w, base.hint.w, 0.5, '#hold-hint width');
  near(snap.hint.h, base.hint.h, 0.5, '#hold-hint height');
  near(snap.label.cx, base.label.cx, 1, '#hold-label x');
  near(snap.label.cy, base.label.cy, 1, '#hold-label y');
  near(snap.art.cx, snap.btn.cx, 1, 'gift artwork x offset inside #open-gift');
  near(snap.art.cy, snap.btn.cy, 8, 'gift artwork y offset inside #open-gift');
  if (!(snap.btn.w > 0 && snap.btn.h > 0)) problems.push('#open-gift has no size');
  if (!(snap.btn.cx > 0 && snap.btn.cx < snap.innerW && snap.btn.cy > 0 && snap.btn.cy < snap.innerH)) problems.push('#open-gift center outside viewport');
  if (snap.hint.x < -1 || snap.hint.x + snap.hint.w > snap.innerW + 1) problems.push(`#hold-hint overflows horizontally (${snap.hint.x.toFixed(1)}..${(snap.hint.x + snap.hint.w).toFixed(1)} of ${snap.innerW})`);
  if (snap.scrollW > snap.innerW + 1) problems.push(`horizontal overflow (${snap.scrollW} > ${snap.innerW})`);
  if (snap.scrollX !== 0) problems.push(`horizontal scroll offset ${snap.scrollX}`);
  return problems;
}

function assertSnapshots(tag, base, entries) {
  let maxDx = 0;
  let maxDy = 0;
  for (const { at, s } of entries) {
    if (!s || !s.btn) throw Error(`${tag} @${Math.round(at)}ms: gift elements missing`);
    maxDx = Math.max(maxDx, Math.abs(s.btn.cx - base.btn.cx));
    maxDy = Math.max(maxDy, Math.abs(s.btn.cy - base.btn.cy));
    const problems = inspect(`${tag} @${Math.round(at)}ms`, base, s);
    if (problems.length) throw Error(problems.join('; '));
  }
  return { maxDx, maxDy };
}

async function holdPointer(base, times, { touch = false } = {}) {
  const x = base.btn.cx;
  const y = base.btn.cy;
  if (!touch) await api.mouse('mouseMoved', x, y);
  const pending = startSampler(times);
  await delay(25);
  const t0 = Date.now();
  // Schedule release independently of Chrome returning the last DOM snapshot.
  // On a busy GPU that round trip can take longer than the 1.65 s hold.
  const press = touch ? api.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] })
    : api.mouse('mousePressed', x, y, { button: 'left', clickCount: 1 });
  await delay(times.at(-1) + 100);
  const holdMs = Date.now() - t0;
  const release = touch ? api.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    : api.mouse('mouseReleased', x, y, { button: 'left', clickCount: 1 });
  const [samples] = await Promise.all([pending, press, release]);
  const waitAfter = 1950 - (Date.now() - t0);
  if (waitAfter > 0) await delay(waitAfter);
  const after = await snapshot();
  return { samples, after, holdMs };
}

async function holdKey(base, key, code, keyCode, times) {
  const pending = startSampler(times);
  await delay(25);
  const t0 = Date.now();
  const press = api.keydown(key, code, keyCode);
  await delay(times.at(-1) + 100);
  const holdMs = Date.now() - t0;
  const [samples] = await Promise.all([pending, press, api.keyup(key, code, keyCode)]);
  const waitAfter = 1950 - (Date.now() - t0);
  if (waitAfter > 0) await delay(waitAfter);
  const after = await snapshot();
  return { samples, after, holdMs };
}

function checkActiveHold(tag, base, result) {
  const { samples, holdMs } = result;
  if (!samples.length) throw Error(`${tag}: no samples collected`);
  for (const { at, s } of samples) {
    if (!s || !s.btn) throw Error(`${tag}: gift disappeared at ${Math.round(at)}ms`);
    if (!s.holding) throw Error(`${tag}: hold state was not active at ${Math.round(at)}ms (hold lasted ${Math.round(holdMs)}ms)`);
    if (!s.text || s.text === base.text) throw Error(`${tag}: hold label did not change at ${Math.round(at)}ms (${JSON.stringify(s.text)})`);
  }
  if (samples[0].s.text === samples[samples.length - 1].s.text) {
    throw Error(`${tag}: hold label never advanced (${JSON.stringify(samples[0].s.text)})`);
  }
}

function checkCancel(tag, base, result) {
  const { after, holdMs } = result;
  if (after.room || after.opening || after.holding) {
    throw Error(`${tag}: unfinished hold was not cancelled after release (held ${Math.round(holdMs)}ms; room=${after.room}, opening=${after.opening}, holding=${after.holding})`);
  }
  if (after.text !== base.text) throw Error(`${tag}: label was not restored after release (${JSON.stringify(after.text)})`);
  if (!/\.4s/.test(after.ringStyle) || !/697\.44/.test(after.ringStyle)) throw Error(`${tag}: ring was not reset after release (${after.ringStyle})`);
  const problems = inspect(`${tag} after release`, base, after);
  if (problems.length) throw Error(problems.join('; '));
}

try {
  await api.viewport(1440, 900, false);
  await api.goto(baseUrl);
  await api.until('document.documentElement?.dataset.appReady === "true"', 20000);
  await fullMotion();
  await filmReady();

  const track = await checkOpeningTrack('default film');
  ok('Original MP3 and LRC load with credits and a synchronized clock', track.enabled);
  await checkFilmKeyboard('Keyboard film');
  await api.key('Enter', 'Enter', 13);
  await giftReady();
  await api.until('document.activeElement?.id === "open-gift"', 3000);
  ok('Enter on #khe-uoc-skip skips the film, reveals the gift and moves focus to #open-gift', await api.eval('document.getElementById("intro")?.dataset.chapter === "gift" && document.activeElement?.id === "open-gift"'));

  // Space on the focused skip control takes the same path on a fresh load.
  await api.goto(baseUrl);
  await api.until('document.documentElement?.dataset.appReady === "true"', 20000);
  await fullMotion();
  await filmReady();
  await api.until('document.activeElement?.id === "khe-uoc-skip"', 3000);
  await api.key(' ', 'Space', 32);
  await giftReady();
  await api.until('document.activeElement?.id === "open-gift"', 3000);
  ok('Space on #khe-uoc-skip skips the film, reveals the gift and moves focus to #open-gift', await api.eval('document.getElementById("intro")?.dataset.chapter === "gift" && document.activeElement?.id === "open-gift"'));

  // Fresh load for the pointer-driven skip and the hold-to-open checks.
  await api.goto(baseUrl);
  await api.until('document.documentElement?.dataset.appReady === "true"', 20000);
  await fullMotion();
  await delay(120);
  await reachGift();
  await fullMotion();
  await delay(100);
  await settleGift();

  await api.keydown(' ', 'Space', 32);
  await api.key('Enter', 'Enter', 13);
  await delay(100);
  ok('Releasing a second key keeps the Space hold active', await api.eval(`!!document.querySelector('.is-holding')`));
  await api.keyup(' ', 'Space', 32);
  await settleGift();

  const primary = await api.center('#open-gift');
  await api.mouse('mousePressed', primary.x, primary.y, { button: 'left', clickCount: 1 });
  await api.until(`!!document.querySelector('#intro.is-holding')`);
  await api.eval(`(() => {
    const gift = document.getElementById('open-gift');
    for (const type of ['pointerdown', 'pointerup', 'lostpointercapture']) {
      gift.dispatchEvent(new PointerEvent(type, {bubbles:true, pointerId:99, pointerType:'touch'}));
    }
  })()`);
  await delay(100);
  ok('Another pointer cannot cancel the first hold', await api.eval(`!!document.querySelector('#intro.is-holding')`));
  await api.mouse('mouseReleased', primary.x, primary.y, { button: 'left', clickCount: 1 });
  await api.until(`!document.querySelector('#intro.is-holding')`);

  for (const vp of viewports) {
    const tag = `${vp.w}×${vp.h}`;
    await api.viewport(vp.w, vp.h, vp.mobile);
    await delay(220);
    await api.eval('window.scrollTo(0,0)');
    await delay(60);
    await settleGift();
    const before = await snapshot();
    const baseProblems = inspect(`${tag} baseline`, before, before);
    if (baseProblems.length) throw Error(`${tag} baseline: ${baseProblems.join('; ')}`);
    ok(`Gift fits the viewport before hold at ${tag}`, before.btn.x >= -1 && before.btn.x + before.btn.w <= before.innerW + 1 && before.btn.y >= -1 && before.btn.y + before.btn.h <= before.innerH + 1);

    // Pointer (mouse) hold, released just before the 1.65 s finish.
    const mouse = await holdPointer(before, [150, 500, 900, 1250]);
    checkActiveHold(`Mouse hold at ${tag}`, before, mouse);
    const mouseDrift = assertSnapshots(`Mouse hold at ${tag}`, before, mouse.samples);
    ok(`Mouse hold keeps #open-gift within 1px at ${tag} (max dx ${mouseDrift.maxDx.toFixed(2)}, dy ${mouseDrift.maxDy.toFixed(2)})`, mouseDrift.maxDx <= 1 && mouseDrift.maxDy <= 1);
    ok(`Hold label changes while pressing at ${tag}`, mouse.samples.every(e => e.s.holding && e.s.text !== before.text) && new Set(mouse.samples.map(e => e.s.text)).size >= 2);
    ok(`Hold ring starts 1.65s transition at ${tag}`, mouse.samples.some(e => /stroke-dashoffset\s*1\.65s/.test(e.s.ringStyle)));
    checkCancel(`Mouse cancel at ${tag}`, before, mouse);
    ok(`Releasing mouse before 1.65s cancels opening at ${tag}`, !mouse.after.room && !mouse.after.opening && !mouse.after.holding);

    // Keyboard Space hold.
    await api.eval('document.getElementById("open-gift").focus()');
    await delay(40);
    const focused = await snapshot();
    const focusProblems = inspect(`Focus at ${tag}`, before, focused);
    if (focusProblems.length) throw Error(focusProblems.join('; '));
    ok(`Focusing #open-gift does not move the stage at ${tag}`, Math.abs(focused.btn.cx - before.btn.cx) <= 1 && Math.abs(focused.btn.cy - before.btn.cy) <= 1 && focused.scrollX === 0);
    const space = await holdKey(before, ' ', 'Space', 32, [300, 1200]);
    checkActiveHold(`Space hold at ${tag}`, before, space);
    const spaceDrift = assertSnapshots(`Space hold at ${tag}`, before, space.samples);
    ok(`Space hold keeps #open-gift within 1px at ${tag} (max dx ${spaceDrift.maxDx.toFixed(2)}, dy ${spaceDrift.maxDy.toFixed(2)})`, spaceDrift.maxDx <= 1 && spaceDrift.maxDy <= 1);
    checkCancel(`Space cancel at ${tag}`, before, space);
    ok(`Releasing Space before 1.65s cancels opening at ${tag}`, !space.after.room && !space.after.opening && !space.after.holding);

    // Keyboard Enter hold once on desktop.
    if (vp.w === 1440) {
      await api.eval('document.getElementById("open-gift").focus()');
      await delay(30);
      const enter = await holdKey(before, 'Enter', 'Enter', 13, [300, 1000]);
      checkActiveHold(`Enter hold at ${tag}`, before, enter);
      const enterDrift = assertSnapshots(`Enter hold at ${tag}`, before, enter.samples);
      ok(`Enter hold keeps #open-gift within 1px at ${tag} (max dx ${enterDrift.maxDx.toFixed(2)}, dy ${enterDrift.maxDy.toFixed(2)})`, enterDrift.maxDx <= 1 && enterDrift.maxDy <= 1);
      checkCancel(`Enter cancel at ${tag}`, before, enter);
      ok(`Releasing Enter before 1.65s cancels opening at ${tag}`, !enter.after.room && !enter.after.opening && !enter.after.holding);

      // Losing focus also cancels an active hold.
      await api.eval('document.getElementById("open-gift").focus()');
      await delay(30);
      const blurStart = Date.now();
      await api.keydown(' ', 'Space', 32);
      await delay(450);
      const blurDuring = await snapshot();
      await api.eval('document.getElementById("open-gift").blur()');
      await api.keyup(' ', 'Space', 32);
      if (!blurDuring.holding || blurDuring.text === before.text) throw Error(`Blur hold at ${tag}: hold never started`);
      const waitBlur = 1950 - (Date.now() - blurStart);
      if (waitBlur > 0) await delay(waitBlur);
      const blurAfter = await snapshot();
      checkCancel(`Blur cancel at ${tag}`, before, { after: blurAfter, holdMs: 450 });
      ok(`Blurring #open-gift cancels the hold at ${tag}`, !blurAfter.room && !blurAfter.opening && !blurAfter.holding);
    }

    // Touch pointer hold once on a touch-emulated phone viewport.
    if (vp.mobile && vp.w === 390) {
      const touch = await holdPointer(before, [150, 500, 900, 1250], { touch: true });
      checkActiveHold(`Touch hold at ${tag}`, before, touch);
      const touchDrift = assertSnapshots(`Touch hold at ${tag}`, before, touch.samples);
      ok(`Touch hold keeps #open-gift within 1px at ${tag} (max dx ${touchDrift.maxDx.toFixed(2)}, dy ${touchDrift.maxDy.toFixed(2)})`, touchDrift.maxDx <= 1 && touchDrift.maxDy <= 1);
      checkCancel(`Touch cancel at ${tag}`, before, touch);
      ok(`Ending touch before 1.65s cancels opening at ${tag}`, !touch.after.room && !touch.after.opening && !touch.after.holding);
      await delay(120);
    }
  }

  // One full successful hold on desktop must still open the gift and enter the room.
  await api.viewport(1440, 900, false);
  await delay(250);
  await api.eval('window.scrollTo(0,0)');
  await delay(80);
  await settleGift();
  const fullBefore = await snapshot();
  if (fullBefore.room) throw Error('Room already open before the final full hold');
  const fullBaseProblems = inspect('full hold baseline', fullBefore, fullBefore);
  if (fullBaseProblems.length) throw Error(`full hold baseline: ${fullBaseProblems.join('; ')}`);
  const fx = fullBefore.btn.cx;
  const fy = fullBefore.btn.cy;
  await api.mouse('mouseMoved', fx, fy);
  const pendingFull = startSampler([300, 950, 1400]);
  await delay(25);
  const fullStart = Date.now();
  await api.mouse('mousePressed', fx, fy, { button: 'left', clickCount: 1 });
  const fullSamples = await pendingFull;
  for (const { at, s } of fullSamples) if (!s.holding) throw Error(`Full hold ended early at ${Math.round(at)}ms`);
  if (!fullSamples.some(e => /stroke-dashoffset\s*1\.65s/.test(e.s.ringStyle))) throw Error('Ring did not start the 1.65s hold transition');
  const fullDrift = assertSnapshots('Full hold at 1440×900', fullBefore, fullSamples);
  ok(`Full hold keeps #open-gift within 1px at 1440×900 (max dx ${fullDrift.maxDx.toFixed(2)}, dy ${fullDrift.maxDy.toFixed(2)})`, fullDrift.maxDx <= 1 && fullDrift.maxDy <= 1);
  const waitFinish = 1750 - (Date.now() - fullStart);
  if (waitFinish > 0) await delay(waitFinish);
  await api.until('!!document.querySelector("#intro.is-opening") || !!document.getElementById("room")', 3000);
  const opening = await snapshot();
  await api.mouse('mouseReleased', fx, fy, { button: 'left', clickCount: 1 });
  ok('Completing the 1.65s hold marks the gift as opening', opening.opening || opening.room);
  await api.until('!!document.getElementById("room")', 5000);
  ok('Completing the 1.65s hold reaches the room', await api.eval('!!document.getElementById("room")'));
  await delay(150);

  ok('No uncaught runtime exceptions', api.errors.length === 0);
  console.log(`PASS ${checks.length} gift-hold checks; no runtime exceptions`);
} catch (error) {
  console.error(error);
  try { await api.shot('artifacts/gift-hold-failure.png'); } catch {}
  process.exitCode = 1;
} finally {
  await api.close();
}
