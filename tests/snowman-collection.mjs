// Snowman studio: lock-free catalog (8 dáng · 10 mũ · 10 khăn · 3 tay · 40 phụ kiện),
// horizontal option rails, 16 new toy/chibi extras, progress-driven card scoring,
// card reveal, PNG copy and the 1080×1350 souvenir card dialog.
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

const NEW_EXTRAS = [
  'gingerbread', 'mini-deer', 'snow-buddy', 'music-box', 'paper-lantern', 'owl', 'shooting-star', 'mittens',
  'stocking', 'cupcake', 'toy-drum', 'nutcracker', 'ginger-house', 'peppermint', 'tiny-train', 'star-wand',
];
const OLD_EXTRAS = [
  'bird', 'lantern', 'broom', 'cocoa', 'holly', 'gift-sack', 'candy-cane', 'star-friend', 'wings', 'penguin', 'sled', 'crystal',
  'camera', 'book', 'mistletoe', 'snow-globe', 'ribbon', 'candle', 'bell', 'umbrella', 'skates', 'aurora-fox', 'letter', 'gift-tower',
];
const ALL_EXTRAS = [...OLD_EXTRAS, ...NEW_EXTRAS];
const BODIES = ['classic', 'plump', 'tall', 'petite', 'pear', 'slim', 'chubby', 'giant'];
const HATS = ['top', 'beanie', 'bucket', 'crown', 'earmuffs', 'santa', 'reindeer', 'nightcap', 'halo', 'trapper'];
const SCARVES = ['crimson', 'emerald', 'gold', 'violet', 'ice', 'rainbow', 'plaid', 'snow-dots', 'candy-stripe', 'aurora'];
const ARMS = ['twig', 'curved', 'mittens'];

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
  await api.until(`(() => { const s = document.getElementById('snowman-studio'); return !!s && s.dataset.ready === '1' && !!s.engine; })()`, 25000);
}

async function bootToOutdoor() {
  await api.until('document.documentElement.dataset.appReady === "true"', 20000);
  await enterRoom();
  await enterOutdoor();
}

async function dispatchProgress(detail) {
  await api.run(value => { window.dispatchEvent(new CustomEvent('noel:progress', { detail: value })); }, detail);
  await delay(80);
}

const optionSel = (group, value) => `.snowman-option[data-option="${group}"][data-value="${value}"]`;
const extraSel = value => `.snowman-option[data-extra="${value}"]`;
const waitSettled = async () => {
  // The engine only advances its rebuild while the canvas is on screen.
  await api.eval(`document.getElementById('snowman-stage').scrollIntoView({ block: 'center', behavior: 'instant' })`);
  await delay(120);
  await api.until(`document.getElementById('snowman-canvas').dataset.rebuilding === '0'`, 7000);
};

const state = () => api.eval(`(() => {
  const s = document.getElementById('snowman-studio');
  const c = document.getElementById('snowman-canvas');
  return { ...s.config, extras: [...s.config.extras], parts: +c.dataset.parts, frames: +c.dataset.frames, backend: c.dataset.backend, rebuilding: c.dataset.rebuilding };
})()`);

const clickEl = (selector) => api.eval(`(document.querySelector(${JSON.stringify(selector)}) || { click() {} }).click()`);
const railPoint = key => api.eval(`(() => {
  const rail = document.getElementById('snowman-rail-${key}');
  rail.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
  const r = rail.getBoundingClientRect();
  return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height, y: r.top + r.height / 2 };
})()`);

async function dragRail(key, fromX, toX, y, steps = 6) {
  await api.mouse('mouseMoved', fromX, y);
  await api.mouse('mousePressed', fromX, y, { button: 'left', clickCount: 1, buttons: 1 });
  for (let i = 1; i <= steps; i += 1) {
    const x = fromX + ((toX - fromX) * i) / steps;
    await api.mouse('mouseMoved', x, y, { button: 'left', buttons: 1 });
    await delay(16);
  }
  await api.mouse('mouseReleased', toX, y, { button: 'left', clickCount: 1, buttons: 0 });
  await delay(80);
}

let initialParts = 0;
try {
  await api.viewport(1440, 900);
  await api.goto(process.env.NOEL_URL || 'http://127.0.0.1:8081/');
  await bootToOutdoor();
  await waitSettled();
  await delay(120);

  // ---------- 1. Fresh studio: lock-free catalog ----------
  await check('Fresh studio has every option selectable with no locks or unlock progress UI', `(() => {
    const s = document.getElementById('snowman-studio');
    const options = [...s.querySelectorAll('.snowman-option')];
    const summary = document.getElementById('snowman-catalog-summary');
    return s._progress.gifts === 0 && s._progress.stars === 0 && s._progress.wishes === 0 && s._progress.snowball === 0 && s._progress.cards === 0
      && s.querySelectorAll('[data-unlock]').length === 0
      && s.querySelectorAll('[data-locked]').length === 0
      && s.querySelectorAll('.snowman-option-lock, .snowman-option--earned').length === 0
      && options.length === 71
      && options.every(b => !b.disabled && !b.hasAttribute('aria-disabled') && !b.title && ['true', 'false'].includes(b.getAttribute('aria-pressed')))
      && s.querySelectorAll('.snowman-option[aria-pressed="true"]').length === 5
      && s.querySelector('.snowman-option[data-option="body"][data-value="classic"]').getAttribute('aria-pressed') === 'true'
      && s.querySelector('.snowman-option[data-extra="holly"]').getAttribute('aria-pressed') === 'true'
      && s.querySelectorAll('.snowman-option[data-option="body"]').length === 8
      && s.querySelectorAll('.snowman-option[data-option="hat"]').length === 10
      && s.querySelectorAll('.snowman-option[data-option="scarf"]').length === 10
      && s.querySelectorAll('.snowman-option[data-option="arms"]').length === 3
      && s.querySelectorAll('.snowman-option[data-extra]').length === 40
      && ['santa', 'rainbow', 'gift-sack', 'candy-cane', 'star-friend', 'wings', 'penguin', 'sled', 'crystal', 'ribbon', 'candle', 'bell', 'umbrella', 'skates', 'aurora-fox', 'letter', 'gift-tower'].every(v => { const b = s.querySelector('.snowman-option[data-value="' + v + '"], .snowman-option[data-extra="' + v + '"]'); return b && !b.disabled && !b.hasAttribute('data-unlock'); })
      && ${JSON.stringify(NEW_EXTRAS)}.every(v => { const b = s.querySelector('.snowman-option[data-extra="' + v + '"]'); return b && b.textContent.trim().length > 1; })
      && summary && summary.textContent.includes('8 dáng') && summary.textContent.includes('10 mũ') && summary.textContent.includes('10 khăn')
      && summary.textContent.includes('3 tay') && summary.textContent.includes('40 phụ kiện') && summary.textContent.includes('không cần mở khoá')
      && !summary.textContent.includes('0/17') && !s.textContent.includes('0/17')
      && !document.getElementById('snowman-unlock-summary') && !document.getElementById('snowman-unlock-bar')
      && !document.getElementById('snowman-unlock-fill') && !document.getElementById('snowman-unlock-hint')
      && s.querySelectorAll('.snowman-unlock-track, .snowman-unlock-fill, .snowman-collection [role="progressbar"], [aria-label*="mở khoá"]').length === 0
      && !s.textContent.includes('Đang mở khoá') && !s.textContent.includes('ổ khoá');
  })()`);
  initialParts = await api.eval(`+document.getElementById('snowman-canvas').dataset.parts`);

  // Previously "earned" items are immediately clickable from a fresh profile.
  await api.click(optionSel('hat', 'santa'));
  await api.click(optionSel('scarf', 'rainbow'));
  for (const extra of ['crystal', 'gift-sack', 'letter']) await api.click(extraSel(extra));
  await check('Earned-looking hats, scarves and extras apply immediately on a fresh profile', `(() => {
    const s = document.getElementById('snowman-studio');
    const c = document.getElementById('snowman-canvas');
    const stored = JSON.parse(localStorage.getItem('noel-snowman-v1') || '{}');
    return s.config.hat === 'santa' && s.config.scarf === 'rainbow'
      && ['holly', 'crystal', 'gift-sack', 'letter'].every(v => s.config.extras.includes(v))
      && stored.hat === 'santa' && stored.scarf === 'rainbow' && stored.extras.length === 4
      && document.querySelector('.snowman-option[data-option="hat"][data-value="santa"]').getAttribute('aria-pressed') === 'true'
      && ['crystal', 'gift-sack', 'letter'].every(v => document.querySelector('.snowman-option[data-extra="' + v + '"]').getAttribute('aria-pressed') === 'true')
      && c.dataset.frames > 0 && ['webgl', 'canvas2d'].includes(c.dataset.backend)
      && (c.dataset.backend !== 'webgl' || +c.dataset.parts > ${initialParts});
  })()`, 9000);

  // Reset to the classic default look before the rail checks.
  await api.click('#snowman-reset');
  await waitSettled();
  await check('Reset restores classic / top / crimson / twig / holly', `(() => {
    const s = document.getElementById('snowman-studio');
    return s.config.body === 'classic' && s.config.hat === 'top' && s.config.scarf === 'crimson' && s.config.arms === 'twig'
      && JSON.stringify(s.config.extras) === JSON.stringify(['holly']);
  })()`, 8000);

  // ---------- 2. Horizontal scroll rails ----------
  await check('Every option group uses a horizontal scroll rail with labelled 44px arrows', `(() => {
    const s = document.getElementById('snowman-studio');
    const keys = ['body', 'hat', 'scarf', 'arms', 'extras'];
    return keys.every(key => {
      const group = s.querySelector('.snowman-group[data-group="' + key + '"]');
      const wrap = group && group.querySelector('.snowman-rail-wrap');
      const rail = wrap && wrap.querySelector('.snowman-rail');
      const prev = wrap && wrap.querySelector('.snowman-rail-arrow--prev');
      const next = wrap && wrap.querySelector('.snowman-rail-arrow--next');
      if (!wrap || !rail || !prev || !next) return false;
      const pr = prev.getBoundingClientRect(), nr = next.getBoundingClientRect();
      const cs = getComputedStyle(rail);
      return rail.id === 'snowman-rail-' + key
        && rail.classList.contains('snowman-options--' + key)
        && rail.getAttribute('role') === 'group'
        && rail.getAttribute('tabindex') === '-1'
        && prev.dataset.rail === key && next.dataset.rail === key
        && prev.type === 'button' && next.type === 'button'
        && prev.getAttribute('aria-label').includes('trái') && next.getAttribute('aria-label').includes('phải')
        && pr.width >= 44 && pr.height >= 44 && nr.width >= 44 && nr.height >= 44
        && cs.flexWrap === 'nowrap' && ['auto', 'scroll'].includes(cs.overflowX) && cs.overflowY === 'hidden'
        && cs.scrollSnapType.includes('x') && cs.columnGap !== undefined
        && [...rail.querySelectorAll('.snowman-option')].every(b => b.getBoundingClientRect().height >= 44 && getComputedStyle(b).whiteSpace === 'nowrap');
    })
      && document.documentElement.scrollWidth <= innerWidth + 1
      && (() => { const r = document.getElementById('snowman-rail-hat'); return r.scrollWidth > r.clientWidth + 4; })()
      && (() => { const r = document.getElementById('snowman-rail-extras'); return r.scrollWidth > r.clientWidth + 4; })();
  })()`);

  await check('Mount scrolls the selected options into view and sets initial arrow states', `(() => {
    const s = document.getElementById('snowman-studio');
    const extras = document.getElementById('snowman-rail-extras');
    const holly = s.querySelector('.snowman-option[data-extra="holly"]');
    const er = extras.getBoundingClientRect(), hr = holly.getBoundingClientRect();
    const hat = document.getElementById('snowman-rail-hat');
    const hatPrev = s.querySelector('.snowman-rail-arrow--prev[data-rail="hat"]');
    const hatNext = s.querySelector('.snowman-rail-arrow--next[data-rail="hat"]');
    return er.width > 0 && hr.left >= er.left - 2 && hr.right <= er.right + 2
      && hat.scrollLeft === 0 && hatPrev.disabled === true && hatNext.disabled === false
      && extras.scrollLeft > 0;
  })()`);

  const hatGeom = await api.eval(`(() => {
    const rail = document.getElementById('snowman-rail-hat');
    rail.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = rail.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height, clientWidth: rail.clientWidth, max: rail.scrollWidth - rail.clientWidth };
  })()`);
  await api.click('.snowman-rail-arrow--next[data-rail="hat"]');
  await api.until(`document.getElementById('snowman-rail-hat').scrollLeft > 20`, 3000);
  await delay(520);
  const afterNext = await api.eval(`(() => {
    const s = document.getElementById('snowman-studio');
    const rail = document.getElementById('snowman-rail-hat');
    return { left: rail.scrollLeft, prevDisabled: s.querySelector('.snowman-rail-arrow--prev[data-rail="hat"]').disabled, nextDisabled: s.querySelector('.snowman-rail-arrow--next[data-rail="hat"]').disabled, max: rail.scrollWidth - rail.clientWidth, clientWidth: rail.clientWidth };
  })()`);
  assert.ok(afterNext.left > afterNext.clientWidth * 0.45 && afterNext.left <= afterNext.max, `next arrow scrolls about 70%: ${JSON.stringify(afterNext)}`);
  assert.equal(afterNext.prevDisabled, false, 'prev arrow enables after scrolling right');
  checks.push('Next arrow scrolls the rail forward and enables the prev arrow');
  console.log('PASS', checks[checks.length - 1]);
  await api.click('.snowman-rail-arrow--prev[data-rail="hat"]');
  await api.until(`document.querySelector('.snowman-rail-arrow--prev[data-rail="hat"]').disabled === true && document.getElementById('snowman-rail-hat').scrollLeft <= 1`, 4000);
  checks.push('Prev arrow returns to the start and disables itself at the edge');
  console.log('PASS', checks[checks.length - 1]);
  void hatGeom;

  // Off-screen option reached with scrollIntoView then clicked selects it.
  await check('Off-screen rail option selects when scrolled into view and clicked', `(async () => {
    const s = document.getElementById('snowman-studio');
    const rail = document.getElementById('snowman-rail-hat');
    const b = s.querySelector('.snowman-option[data-option="hat"][data-value="trapper"]');
    b.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'instant' });
    await new Promise(r => setTimeout(r, 120));
    const rr = rail.getBoundingClientRect(), br = b.getBoundingClientRect();
    if (!(br.left >= rr.left - 2 && br.right <= rr.right + 2)) return false;
    b.click();
    await new Promise(r => setTimeout(r, 160));
    const selected = s.config.hat === 'trapper' && b.getAttribute('aria-pressed') === 'true'
      && rail.scrollLeft > 0
      && s.querySelector('.snowman-rail-arrow--prev[data-rail="hat"]').disabled === false;
    document.querySelector('.snowman-option[data-option="hat"][data-value="top"]').scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'instant' });
    return selected;
  })()`, 6000);
  await clickEl(optionSel('hat', 'top'));
  await delay(180);

  // Keyboard ArrowLeft/ArrowRight moves focus without selecting; Enter still selects.
  await api.eval(`(() => { const b = document.querySelector('.snowman-option[data-option="hat"][data-value="top"]'); b.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'instant' }); b.focus({ preventScroll: true }); })()`);
  await api.key('ArrowRight', 'ArrowRight', 39);
  await delay(80);
  let kb = await api.eval(`(() => { const s = document.getElementById('snowman-studio'); const a = document.activeElement; const rail = document.getElementById('snowman-rail-hat'); const r = a.getBoundingClientRect(), rr = rail.getBoundingClientRect(); return { value: a && a.dataset ? a.dataset.value : null, hat: s.config.hat, inView: r.left >= rr.left - 2 && r.right <= rr.right + 2 }; })()`);
  assert.equal(kb.value, 'beanie', 'ArrowRight moves focus to the next option in the same rail');
  assert.equal(kb.hat, 'top', 'ArrowRight does not select the option');
  assert.equal(kb.inView, true, 'focused option is scrolled into view inside the rail');
  await api.key('Enter', 'Enter', 13);
  await delay(150);
  kb = await api.eval(`({ hat: document.getElementById('snowman-studio').config.hat, pressed: document.querySelector('.snowman-option[data-option="hat"][data-value="beanie"]').getAttribute('aria-pressed') })`);
  assert.equal(kb.hat, 'beanie', 'Enter on a focused option still selects it');
  assert.equal(kb.pressed, 'true');
  checks.push('Arrow keys move focus between rail options; Enter still selects');
  console.log('PASS', checks[checks.length - 1]);

  // Pointer drag scrolls the rail and suppresses the click on the option underneath.
  const extrasBeforeDrag = await api.eval(`JSON.stringify(document.getElementById('snowman-studio').config.extras)`);
  await api.eval(`(() => { const r = document.getElementById('snowman-rail-extras'); r.scrollLeft = 0; })()`);
  await delay(80);
  const dragGeom = await railPoint('extras');
  const dragFrom = dragGeom.left + dragGeom.width * 0.72;
  const dragTo = dragFrom - 140;
  await dragRail('extras', dragFrom, dragTo, dragGeom.y, 6);
  await delay(180);
  const dragState = await api.eval(`(() => { const s = document.getElementById('snowman-studio'); const r = document.getElementById('snowman-rail-extras'); return { scrollLeft: r.scrollLeft, dragging: r.classList.contains('is-dragging'), extras: JSON.stringify(s.config.extras), prevDisabled: s.querySelector('.snowman-rail-arrow--prev[data-rail="extras"]').disabled }; })()`);
  assert.ok(dragState.scrollLeft > 20, `drag scrolls the rail: ${JSON.stringify(dragState)}`);
  assert.equal(dragState.dragging, false, 'is-dragging is cleared after release');
  assert.equal(dragState.extras, extrasBeforeDrag, 'drag suppresses the click on the option underneath');
  assert.equal(dragState.prevDisabled, false, 'arrow state updates after drag');
  checks.push('Pointer drag scrolls the rail and suppresses the option click');
  console.log('PASS', checks[checks.length - 1]);

  // Vertical wheel over a scrollable rail becomes horizontal scrolling.
  await api.eval(`(() => { document.getElementById('snowman-rail-extras').scrollLeft = 0; })()`);
  await delay(120);
  const wheelGeom = await railPoint('extras');
  await api.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: wheelGeom.left + wheelGeom.width * 0.5, y: wheelGeom.y, deltaX: 0, deltaY: 120 });
  await api.until(`document.getElementById('snowman-rail-extras').scrollLeft > 20`, 3000);
  checks.push('Vertical mouse wheel scrolls the rail horizontally');
  console.log('PASS', checks[checks.length - 1]);

  // ---------- 3. Responsive rails: 390×844, 320×568 and 200% text ----------
  for (const [width, height] of [[390, 844], [320, 568]]) {
    await api.viewport(width, height, true);
    await delay(220);
    await api.eval(`document.getElementById('snowman-studio').scrollIntoView({ block: 'start', behavior: 'instant' })`);
    await check(`Rails stay inside the page at ${width}×${height} with scrollable extras and 44px arrows`, `(() => {
      const s = document.getElementById('snowman-studio');
      const wrap = s.querySelector('.snowman-group--extras .snowman-rail-wrap');
      const rail = document.getElementById('snowman-rail-extras');
      wrap.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
      const wr = wrap.getBoundingClientRect(), pr = wrap.querySelector('.snowman-rail-arrow--prev').getBoundingClientRect(), nr = wrap.querySelector('.snowman-rail-arrow--next').getBoundingClientRect();
      return document.documentElement.scrollWidth <= innerWidth + 1
        && wr.left >= -1 && wr.right <= innerWidth + 1
        && pr.width >= 44 && pr.height >= 44 && nr.width >= 44 && nr.height >= 44
        && nr.right <= innerWidth + 1
        && rail.scrollWidth > rail.clientWidth + 4
        && s.getBoundingClientRect().right <= innerWidth + 1;
    })()`, 6000);
  }
  await api.viewport(390, 844, true);
  await delay(200);
  await check('Rails survive 200% text size at 390px without internal overflow', `(() => {
    const html = document.documentElement;
    const before = html.style.fontSize;
    html.style.fontSize = '200%';
    try {
      const s = document.getElementById('snowman-studio');
      const wrap = s.querySelector('.snowman-group[data-group="hat"] .snowman-rail-wrap');
      wrap.scrollIntoView({ block: 'center', behavior: 'instant' });
      const wr = wrap.getBoundingClientRect();
      const rail = wrap.querySelector('.snowman-rail');
      return s.scrollWidth <= s.clientWidth + 1
        && wr.left >= -1 && wr.right <= innerWidth + 1
        && rail.clientWidth > 50
        && rail.scrollWidth > rail.clientWidth
        && wrap.querySelector('.snowman-rail-arrow--prev').getBoundingClientRect().width >= 44
        && wrap.querySelector('.snowman-rail-arrow--next').getBoundingClientRect().right <= innerWidth + 1
        && [...rail.querySelectorAll('.snowman-option')].every(b => b.getBoundingClientRect().height >= 44);
    } finally {
      html.style.fontSize = before;
    }
  })()`, 6000);
  await api.viewport(1440, 900, false);
  await delay(220);

  // ---------- 4. 16 new toy/chibi extras render in the engine ----------
  await clickEl('#snowman-reset');
  await waitSettled();
  await delay(120);
  const baselineParts = await api.eval(`+document.getElementById('snowman-canvas').dataset.parts`);
  for (const id of NEW_EXTRAS) {
    await api.click(extraSel(id));
    await api.until(`(() => { const s = document.getElementById('snowman-studio'); const c = document.getElementById('snowman-canvas'); const b = document.querySelector('.snowman-option[data-extra="${id}"]'); return s.config.extras.includes('${id}') && b.getAttribute('aria-pressed') === 'true' && c.dataset.rebuilding === '0'; })()`, 6000);
    const on = await state();
    assert.ok(on.frames > 0, `extra ${id} keeps rendering: ${JSON.stringify(on)}`);
    assert.ok(['webgl', 'canvas2d'].includes(on.backend), `extra ${id} backend: ${on.backend}`);
    assert.ok(on.parts >= baselineParts, `extra ${id} keeps at least baseline parts: ${on.parts} < ${baselineParts}`);
    if (on.backend === 'webgl') assert.ok(on.parts > baselineParts, `extra ${id} adds WebGL geometry parts: ${on.parts} vs ${baselineParts}`);
    await api.click(extraSel(id));
    await api.until(`(() => { const s = document.getElementById('snowman-studio'); const c = document.getElementById('snowman-canvas'); const b = document.querySelector('.snowman-option[data-extra="${id}"]'); return !s.config.extras.includes('${id}') && b.getAttribute('aria-pressed') === 'false' && c.dataset.rebuilding === '0'; })()`, 6000);
    checks.push(`New extra "${id}" toggles on, renders and toggles off`);
    console.log('PASS', checks[checks.length - 1]);
  }

  // Combined look with new + old extras and a real PNG snapshot.
  await api.eval(`(async () => {
    const ids = ['gingerbread', 'owl', 'paper-lantern', 'shooting-star', 'tiny-train', 'nutcracker', 'star-wand', 'cupcake', 'toy-drum', 'crystal', 'penguin', 'snow-globe'];
    for (const id of ids) {
      const b = document.querySelector('.snowman-option[data-extra="' + id + '"]');
      if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
      await new Promise(r => setTimeout(r, 40));
    }
  })()`);
  await api.until(`(() => { const s = document.getElementById('snowman-studio'); const c = document.getElementById('snowman-canvas'); return ['gingerbread', 'owl', 'paper-lantern', 'shooting-star', 'tiny-train', 'nutcracker', 'star-wand', 'cupcake', 'toy-drum', 'crystal', 'penguin', 'snow-globe'].every(v => s.config.extras.includes(v)) && c.dataset.rebuilding === '0'; })()`, 6000);
  const snap = await api.eval(`(async () => { const s = document.getElementById('snowman-studio'); const url = await s.engine.snapshot(); return { len: typeof url === 'string' ? url.length : 0, head: typeof url === 'string' ? url.slice(0, 22) : '' }; })()`);
  assert.ok(snap.len > 50000 && snap.head.startsWith('data:image/png'), `combined look snapshot PNG > 50000: ${JSON.stringify(snap)}`);
  checks.push('Combined look with new extras captures a PNG snapshot > 50000 bytes');
  console.log('PASS', checks[checks.length - 1]);

  await clickEl('#snowman-reset');
  await waitSettled();
  await api.eval(`document.getElementById('snowman-studio').scrollIntoView({ block: 'start', behavior: 'instant' })`);
  await delay(160);
  await api.shot(`${out}/snowman-studio-rails-1440x900.png`);

  // ---------- 5. Randomize, progress events and the unlock-compat API ----------
  const seen = { newExtra: false, earnedExtra: false };
  for (let i = 0; i < 18 && !(seen.newExtra && seen.earnedExtra); i += 1) {
    await api.click('#snowman-random');
    await delay(70);
    const r = await api.eval(`(() => {
      const s = document.getElementById('snowman-studio');
      const c = s.config;
      const stored = JSON.parse(localStorage.getItem('noel-snowman-v1') || '{}');
      return {
        body: c.body, hat: c.hat, scarf: c.scarf, arms: c.arms, extras: [...c.extras],
        storedOk: stored.body === c.body && stored.hat === c.hat && stored.scarf === c.scarf && stored.arms === c.arms && JSON.stringify([...stored.extras].sort()) === JSON.stringify([...c.extras].sort()),
        pressed: [...s.querySelectorAll('.snowman-option[aria-pressed="true"]')].length,
      };
    })()`);
    assert.ok(BODIES.includes(r.body), `random body valid: ${r.body}`);
    assert.ok(HATS.includes(r.hat), `random hat valid: ${r.hat}`);
    assert.ok(SCARVES.includes(r.scarf), `random scarf valid: ${r.scarf}`);
    assert.ok(ARMS.includes(r.arms), `random arms valid: ${r.arms}`);
    assert.ok(r.extras.length >= 2 && r.extras.length <= 4, `random extras count 2–4: ${JSON.stringify(r.extras)}`);
    assert.equal(new Set(r.extras).size, r.extras.length, `random extras unique: ${JSON.stringify(r.extras)}`);
    assert.ok(r.extras.every(v => ALL_EXTRAS.includes(v)), `random extras valid: ${JSON.stringify(r.extras)}`);
    assert.ok(r.storedOk, 'random look persisted to localStorage');
    assert.equal(r.pressed, 4 + r.extras.length, 'pressed buttons mirror the randomized look');
    if (r.extras.some(v => NEW_EXTRAS.includes(v))) seen.newExtra = true;
    if (r.extras.some(v => ['gift-sack', 'candy-cane', 'star-friend', 'wings', 'penguin', 'sled', 'crystal', 'ribbon', 'candle', 'bell', 'umbrella', 'skates', 'aurora-fox', 'letter', 'gift-tower'].includes(v))) seen.earnedExtra = true;
  }
  assert.ok(seen.newExtra && seen.earnedExtra, `randomize draws from the whole 40-extra catalog: ${JSON.stringify(seen)}`);
  await waitSettled();
  checks.push('Randomize draws 2–4 unique extras from all 40 and persists the look');
  console.log('PASS', checks[checks.length - 1]);

  await dispatchProgress({ gifts: 6, stars: 3, wishes: 2, snowball: 80 });
  await check('noel:progress still feeds scoring progress without creating any locks', `(() => {
    const s = document.getElementById('snowman-studio');
    const options = [...s.querySelectorAll('.snowman-option')];
    return s._progress.gifts === 6 && s._progress.stars === 3 && s._progress.wishes === 2 && s._progress.snowball === 80
      && s.querySelectorAll('[data-unlock], [data-locked], .snowman-option-lock, [aria-disabled]').length === 0
      && options.every(b => !b.disabled && !b.hasAttribute('aria-disabled'))
      && document.getElementById('snowman-catalog-summary').textContent.includes('40 phụ kiện')
      && !s.textContent.includes('6/17');
  })()`);

  await check('Unlock compatibility API reports everything unlocked and survives blocked/legacy/junk storage', `(async () => {
    const m = await import('./assets/snowman-unlocks.js');
    const blocked = { getItem() { throw new Error('blocked'); } };
    const zeros = m.readProgress(blocked);
    const legacy = m.readProgress({ getItem: key => key === 'noel-opened-gifts' ? '0,2,4' : key === 'noel-outdoor-stars-v1' ? '[1,1,3,99,"x",2]' : key === 'noel-aurora-wishes-v1' ? JSON.stringify([{ text: 'An yên' }, { text: 'an yên' }, { text: 'Vui' }, { text: '' }]) : key === 'noel-snowball-best-v1' ? '75.9' : key === 'noel-snowman-stats-v1' ? JSON.stringify({ cards: '2' }) : null });
    const junk = m.readProgress({ getItem: () => '{oops' });
    const freshStates = m.unlockStates({});
    const fullStates = m.unlockStates({ gifts: 6, stars: 6, wishes: 8, snowball: 220, cards: 3 });
    const partial = m.unlockStates({ gifts: 3, stars: 0, wishes: 0, snowball: 0, cards: 0 });
    const santa = partial.find(x => x.id === 'santa');
    const a = m.unlockedSet({}), b = m.unlockedSet({});
    return zeros.gifts === 0 && zeros.cards === 0
      && legacy.gifts === 3 && legacy.stars === 3 && legacy.wishes === 2 && legacy.snowball === 75 && legacy.cards === 2
      && junk.gifts === 0 && junk.stars === 0 && junk.wishes === 0 && junk.snowball === 0 && junk.cards === 0
      && m.UNLOCKABLES.length === 17 && m.UNLOCK_IDS.size === 17 && m.ALL_UNLOCKED.size === 17
      && freshStates.length === 17 && freshStates.every(x => x.unlocked === true && x.remaining === 0 && x.shortText === 'Chọn tự do' && x.hint.includes('không cần mở khoá'))
      && fullStates.every(x => x.unlocked === true) && m.unlockCount(fullStates) === 17 && m.unlockCount() === 17 && m.unlockCount(freshStates) === 17
      && santa.unlocked === true && santa.remaining === 0 && santa.current === 3 && santa.value === 3 && santa.target === 6 && santa.progressText === '3/6'
      && a !== b && a.size === 17 && b.size === 17 && [...a].every(x => m.UNLOCK_IDS.has(x))
      && m.mergeProgress({ gifts: 2, cards: 1 }, { gifts: 5, stars: 2, cards: 0 }).gifts === 5
      && m.progressFromEvent({ opened: 2, stars: 1, best: 90, cards: 4 }).snowball === 90;
  })()`, 8000);

  // ---------- 6. Saved earned + new items survive reloads (normal then junk progress) ----------
  await api.run(() => {
    localStorage.setItem('noel-opened-gifts-v1', '0,1,2,3,4,5');
    localStorage.setItem('noel-outdoor-stars-v1', JSON.stringify([0, 1, 2, 3, 4, 5]));
    localStorage.setItem('noel-aurora-wishes-v1', JSON.stringify([{ text: 'Mùa đông ấm áp', at: 1 }, { text: 'Mọi người bình an', at: 2 }, { text: 'Cùng nhau đón Noel', at: 3 }, { text: 'Thật nhiều tiếng cười', at: 4 }, { text: 'Ngủ ngon dưới cực quang', at: 5 }, { text: 'Một năm dịu dàng', at: 6 }]));
    localStorage.setItem('noel-snowball-best-v1', '220');
    localStorage.removeItem('noel-snowman-stats-v1');
    localStorage.removeItem('noel-snowman-card-v1');
    localStorage.setItem('noel-snowman-v1', JSON.stringify({
      body: 'pear', hat: 'santa', scarf: 'aurora', arms: 'mittens',
      extras: ['crystal', 'sled', 'gift-sack', 'gift-tower', 'gingerbread', 'owl', 'nutcracker', 'not-a-real-extra', 123, null],
    }));
  });
  await api.reload();
  await bootToOutdoor();
  await check('Reload keeps saved earned + new items, presses their buttons and reads progress', `(() => {
    const s = document.getElementById('snowman-studio');
    const c = s.config;
    return document.getElementById('snowman-catalog-summary').textContent.includes('40 phụ kiện')
      && s._progress.gifts === 6 && s._progress.stars === 6 && s._progress.wishes === 6 && s._progress.snowball === 220 && s._progress.cards === 0
      && c.body === 'pear' && c.hat === 'santa' && c.scarf === 'aurora' && c.arms === 'mittens'
      && ['crystal', 'sled', 'gift-sack', 'gift-tower', 'gingerbread', 'owl', 'nutcracker'].every(v => c.extras.includes(v))
      && c.extras.length === 7
      && document.querySelector('.snowman-option[data-option="hat"][data-value="santa"]').getAttribute('aria-pressed') === 'true'
      && document.querySelector('.snowman-option[data-option="scarf"][data-value="aurora"]').getAttribute('aria-pressed') === 'true'
      && document.querySelector('.snowman-option[data-extra="crystal"]').getAttribute('aria-pressed') === 'true'
      && document.querySelector('.snowman-option[data-extra="nutcracker"]').getAttribute('aria-pressed') === 'true'
      && s.querySelectorAll('[data-unlock], [data-locked], .snowman-option-lock, [aria-disabled]').length === 0
      && s.querySelectorAll('.snowman-option').length === 71;
  })()`, 15000);

  // Junk / empty progress + junk duplicate extras: the earned look must still load untouched.
  await api.run(() => {
    localStorage.setItem('noel-opened-gifts-v1', 'not,a,list');
    localStorage.setItem('noel-outdoor-stars-v1', '{broken');
    localStorage.setItem('noel-aurora-wishes-v1', 'null');
    localStorage.setItem('noel-snowball-best-v1', 'abc');
    localStorage.setItem('noel-snowman-stats-v1', '{oops');
    localStorage.removeItem('noel-snowman-card-v1');
    localStorage.setItem('noel-snowman-v1', JSON.stringify({
      body: 'tall', hat: 'santa', scarf: 'rainbow', arms: 'curved',
      extras: ['letter', 'crystal', 'sled', 'gift-tower', 'gingerbread', 'owl', 'crystal', 'junk', 'paper-lantern'],
    }));
  });
  await api.reload();
  await bootToOutdoor();
  await check('Junk progress storage resets to 0 safely while saved earned + new items still apply', `(() => {
    const s = document.getElementById('snowman-studio');
    const c = s.config;
    return s._progress.gifts === 0 && s._progress.stars === 0 && s._progress.wishes === 0 && s._progress.snowball === 0 && s._progress.cards === 0
      && c.body === 'tall' && c.hat === 'santa' && c.scarf === 'rainbow' && c.arms === 'curved'
      && ['letter', 'crystal', 'sled', 'gift-tower', 'gingerbread', 'owl', 'paper-lantern'].every(v => c.extras.includes(v))
      && c.extras.length === 7
      && s.querySelectorAll('[data-unlock], [data-locked], .snowman-option-lock, [aria-disabled]').length === 0
      && document.querySelector('.snowman-option[data-option="body"][data-value="tall"]').getAttribute('aria-pressed') === 'true'
      && document.querySelector('.snowman-option[data-option="hat"][data-value="santa"]').getAttribute('aria-pressed') === 'true'
      && document.querySelector('.snowman-option[data-extra="paper-lantern"]').getAttribute('aria-pressed') === 'true';
  })()`, 15000);

  await check('Blocked storage keeps earned items and in-session choices without relocking', `(async () => {
    const s = document.getElementById('snowman-studio');
    const proto = Storage.prototype;
    const origGet = proto.getItem, origSet = proto.setItem;
    const before = JSON.stringify(s.config.extras);
    try {
      proto.getItem = function () { throw new DOMException('blocked', 'SecurityError'); };
      proto.setItem = function () { throw new DOMException('blocked', 'SecurityError'); };
      s._readStoredProgress();
      s._refreshProgress();
      if (s.config.hat !== 'santa' || JSON.stringify(s.config.extras) !== before) return false;
      const b = document.querySelector('.snowman-option[data-extra="music-box"]');
      b.click();
      await new Promise(r => setTimeout(r, 120));
      const added = s.config.extras.includes('music-box') && b.getAttribute('aria-pressed') === 'true';
      const notice = document.getElementById('snowman-status').textContent.includes('Trình duyệt đang chặn lưu');
      b.click();
      await new Promise(r => setTimeout(r, 120));
      return added && notice && !s.config.extras.includes('music-box') && JSON.stringify(s.config.extras) === before
        && s.config.hat === 'santa' && s.querySelectorAll('[data-unlock], [data-locked], .snowman-option-lock, [aria-disabled]').length === 0;
    } finally {
      proto.getItem = origGet;
      proto.setItem = origSet;
    }
  })()`, 8000);
  await api.eval(`document.getElementById('snowman-studio')._refreshProgress()`);
  await waitSettled();

  // ---------- 7. Card renderer contract in isolation ----------
  await check('Card renderer is deterministic, 1080×1350, opaque, theme-aware and sanitizes text', `(async () => {
    const { CARD_THEMES, DEFAULT_CARD_PREFS, normalizeCardPrefs, renderSnowmanCard } = await import('./assets/snowman-card.js');
    const make = () => document.createElement('canvas');
    const a = make(), b = make(), c = make(), d = make();
    const opts = { snowman: null, title: 'Mùa Noel bên nhau', note: 'Chúc cả nhà ngủ ngon dưới cực quang.', theme: 'aurora', subtitle: 'Cổ điển · Mũ chóp', dateText: 'Noël 2026', unlockedCount: 17, unlockedTotal: 17 };
    renderSnowmanCard(a, opts);
    renderSnowmanCard(b, { ...opts });
    renderSnowmanCard(c, { ...opts, theme: 'cozy' });
    renderSnowmanCard(d, { ...opts, theme: 'midnight' });
    const img = document.createElement('canvas'); img.width = 440; img.height = 302;
    const g = img.getContext('2d'); g.fillStyle = '#e9f6ff'; g.fillRect(0, 0, 440, 302); g.fillStyle = '#ffb3c7'; g.beginPath(); g.arc(220, 150, 80, 0, Math.PI * 2); g.fill();
    const e = make(), f = make();
    renderSnowmanCard(e, { ...opts, snowman: img, theme: 'cozy' });
    renderSnowmanCard(f, { ...opts, snowman: img, theme: 'cozy' });
    const ctx = a.getContext('2d');
    const alpha = [ctx.getImageData(3, 3, 1, 1).data[3], ctx.getImageData(1076, 1346, 1, 1).data[3]];
    const themes = (Array.isArray(CARD_THEMES) ? CARD_THEMES : Object.values(CARD_THEMES)).map(t => t.id);
    return a.width === 1080 && a.height === 1350 && b.width === 1080 && b.height === 1350
      && a.toDataURL() === b.toDataURL()
      && a.toDataURL() !== c.toDataURL() && c.toDataURL() !== d.toDataURL()
      && e.toDataURL() === f.toDataURL() && e.toDataURL() !== a.toDataURL()
      && a.toDataURL().length > 20000 && alpha.every(x => x === 255)
      && themes.includes('aurora') && themes.includes('cozy') && themes.includes('midnight')
      && DEFAULT_CARD_PREFS.theme === 'aurora'
      && normalizeCardPrefs({ title: '  ' + 'x'.repeat(80), note: 'a\\u0000b'.repeat(60), theme: 'nope' }).title.length === 40
      && normalizeCardPrefs({ title: 'x'.repeat(80) }).note.length <= 90
      && normalizeCardPrefs({ note: 'a\\u0000b'.repeat(60) }).note.length <= 90
      && normalizeCardPrefs({ theme: 'nope' }).theme === 'aurora'
      && normalizeCardPrefs(null).title === DEFAULT_CARD_PREFS.title;
  })()`, 12000);

  await check('Card portrait draws all 16 new extras and labels them in Vietnamese', `(async () => {
    const { renderSnowmanCard, describeSnowmanLook } = await import('./assets/snowman-card.js');
    const ids = ${JSON.stringify(NEW_EXTRAS)};
    const baseConfig = { body: 'classic', hat: 'top', scarf: 'crimson', arms: 'twig', extras: ['holly'] };
    const baseOpts = { snowman: null, config: baseConfig, progress: { gifts: 0, stars: 0, wishes: 0, snowball: 0, cards: 0 }, title: 'Người tuyết của tôi', note: 'Mùa Noel ấm áp bên nhau', theme: 'aurora', subtitle: 'Cổ điển · Mũ chóp', dateText: 'Noël 2026', unlockedCount: 0, unlockedTotal: 17 };
    const baseCanvas = document.createElement('canvas');
    const okBase = renderSnowmanCard(baseCanvas, baseOpts);
    if (!okBase) return false;
    const baseUrl = baseCanvas.toDataURL('image/png');
    const baseLabel = describeSnowmanLook({ ...baseConfig, extras: [] });
    const drawn = [];
    for (const id of ids) {
      const c = document.createElement('canvas');
      const ok = renderSnowmanCard(c, { ...baseOpts, config: { ...baseConfig, extras: [id] } });
      const url = c.toDataURL('image/png');
      const label = describeSnowmanLook({ ...baseConfig, extras: [id] });
      if (!ok || url === baseUrl || url.length < 20000 || label === baseLabel) return false;
      drawn.push(id);
    }
    const combined = document.createElement('canvas');
    const okAll = renderSnowmanCard(combined, { ...baseOpts, config: { ...baseConfig, extras: ids }, theme: 'midnight' });
    return drawn.length === 16 && okAll && combined.toDataURL('image/png').length > 20000
      && describeSnowmanLook({ extras: ['gingerbread'] }).includes('bánh gừng')
      && describeSnowmanLook({ extras: ['peppermint'] }).includes('kẹo bạc hà')
      && describeSnowmanLook({ extras: ['paper-lantern'] }).includes('đèn lồng giấy')
      && describeSnowmanLook({ extras: ['snow-buddy'] }).includes('bạn tuyết mini');
  })()`, 20000);

  await check('Card scoring stays calibrated: default 61/C, rich full look + full progress 98/S, custom text 100/S', `(async () => {
    const { scoreSnowmanCard } = await import('./assets/snowman-card.js');
    const bareConfig = { body: 'classic', hat: 'top', scarf: 'crimson', arms: 'twig', extras: ['holly'] };
    const richConfig = { body: 'giant', hat: 'reindeer', scarf: 'aurora', arms: 'mittens', extras: ['holly', 'aurora-fox', 'gift-tower', 'crystal', 'wings', 'candle', 'skates', 'sled'] };
    const zeros = { gifts: 0, stars: 0, wishes: 0, snowball: 0, cards: 0 };
    const full = { gifts: 6, stars: 6, wishes: 8, snowball: 220, cards: 3 };
    const bare = scoreSnowmanCard({ config: bareConfig, progress: zeros, title: 'Người tuyết của tôi', note: 'Mùa Noel ấm áp bên nhau' });
    const richDefaultText = scoreSnowmanCard({ config: richConfig, progress: full, unlockedCount: 17, unlockedTotal: 17, hasSnapshot: true });
    const richInput = { config: richConfig, progress: full, unlockedCount: 17, unlockedTotal: 17, title: 'Đêm cực quang', note: 'Ấm áp bên nhau', hasSnapshot: true };
    const rich = scoreSnowmanCard(richInput);
    const richAgain = scoreSnowmanCard(richInput);
    const breakdownSum = rich.breakdown.reduce((sum, item) => sum + item.points, 0);
    return bare.total === 61 && bare.rank === 'C' && bare.stars === 2
      && richDefaultText.total === 98 && richDefaultText.rank === 'S'
      && rich.total === 100 && rich.rank === 'S' && rich.stars === 5
      && rich.total > bare.total && rich.breakdown.length === 4 && breakdownSum === rich.total
      && richAgain.total === rich.total && richAgain.serial === rich.serial
      && /^NOEL-24-[A-Z2-9]{4}$/.test(rich.serial) && /^NOEL-24-[A-Z2-9]{4}$/.test(bare.serial) && bare.serial !== rich.serial;
  })()`, 8000);

  // ---------- 8. Souvenir card dialog: reveal, redraw, save, copy ----------
  await api.eval(`document.getElementById('snowman-card').scrollIntoView({ block: 'center', behavior: 'instant' })`);
  await delay(120);
  await api.click('#snowman-card');
  await api.until(`document.getElementById('snowman-card-dialog').open === true`, 5000);
  const revealOpen = await api.eval(`(() => {
    const d = document.getElementById('snowman-card-dialog');
    const p = d.querySelector('.snowman-card-preview');
    const cs = getComputedStyle(p);
    const sparks = [...d.querySelectorAll('.snowman-card-spark')];
    return { revealing: d.classList.contains('is-revealing'), anim: cs.animationName, running: p.getAnimations().length, sparks: sparks.length, sparkAnim: sparks[0] ? getComputedStyle(sparks[0]).animationName : '', heading: d.querySelector('.snowman-card-heading').textContent.trim() };
  })()`);
  assert.equal(revealOpen.revealing, true, 'dialog carries is-revealing on open');
  assert.ok(revealOpen.anim.includes('snowman-card-flip'), `preview plays the flip animation: ${JSON.stringify(revealOpen)}`);
  assert.ok(revealOpen.running > 0, 'preview has a running reveal animation');
  assert.equal(revealOpen.sparks, 18, '18 sparkle particles are rendered');
  assert.ok(revealOpen.sparkAnim.includes('snowman-spark-burst'), `sparkles animate on reveal: ${revealOpen.sparkAnim}`);
  assert.equal(revealOpen.heading, 'Lưu khoảnh khắc người tuyết');
  checks.push('Opening the card dialog adds is-revealing with flip, sheen and 18 sparkles');
  console.log('PASS', checks[checks.length - 1]);
  await api.until(`document.getElementById('snowman-studio')._cardImage !== null`, 10000);
  await check('Card dialog opens with a 1080×1350 preview, defaults, score breakdown and both actions', `(() => {
    const s = document.getElementById('snowman-studio');
    const d = document.getElementById('snowman-card-dialog');
    const c = document.getElementById('snowman-card-canvas');
    const copy = document.getElementById('snowman-card-copy');
    const dl = document.getElementById('snowman-card-download');
    return d.open && s.dataset.cardOpen === '1' && c.width === 1080 && c.height === 1350
      && document.getElementById('snowman-card-title-input').value === 'Người tuyết của tôi'
      && document.getElementById('snowman-card-note-input').value === 'Mùa Noel ấm áp bên nhau'
      && document.querySelector('input[name="snowman-card-theme"]:checked').value === 'aurora'
      && c.toDataURL('image/png').length > 20000
      && +c.dataset.score >= 40 && +c.dataset.score <= 100 && document.getElementById('snowman-card-score-total').textContent === c.dataset.score
      && /^Hạng [SABCD]$/.test(document.getElementById('snowman-card-score-rank').textContent)
      && document.getElementById('snowman-card-score-breakdown').querySelectorAll('li').length === 4
      && /^NOEL-24-[A-Z2-9]{4}$/.test(c.dataset.serial || '')
      && dl && copy && dl.getAttribute('aria-busy') === 'false' && copy.getAttribute('aria-busy') === 'false'
      && !dl.disabled && !copy.disabled && copy.textContent.trim() === 'Sao chép ảnh' && dl.textContent.trim() === 'Lưu card PNG'
      && dl.closest('.snowman-card-actions') === copy.closest('.snowman-card-actions')
      && dl.getBoundingClientRect().height >= 44 && copy.getBoundingClientRect().height >= 44
      && copy.classList.contains('snowman-action');
  })()`, 8000);
  await api.until(`!document.getElementById('snowman-card-dialog').classList.contains('is-revealing')`, 3000);
  await check('is-revealing is removed after the reveal finishes and the preview rests visible', `(() => {
    const d = document.getElementById('snowman-card-dialog');
    const p = d.querySelector('.snowman-card-preview');
    const cs = getComputedStyle(p);
    return !d.classList.contains('is-revealing') && cs.animationName === 'none' && p.getAnimations().length === 0
      && cs.opacity === '1' && document.getElementById('snowman-card-canvas').getBoundingClientRect().width > 100;
  })()`, 3000);
  await api.shot(`${out}/snowman-card-dialog-1440x900.png`);

  // Reduced motion: no flip, no burst, card immediately visible.
  await api.click('#snowman-card-close');
  await api.until(`document.getElementById('snowman-card-dialog').open === false`, 5000);
  await api.eval(`(() => {
    const html = document.documentElement;
    window.__motionPrev = html.dataset.motion;
    html.dataset.motion = 'reduce';
    document.getElementById('snowman-card').scrollIntoView({ block: 'center', behavior: 'instant' });
  })()`);
  await delay(120);
  await api.click('#snowman-card');
  await api.until(`document.getElementById('snowman-card-dialog').open === true`, 5000);
  await check('Reduced motion skips flip and sparkle burst and shows the card immediately', `(() => {
    const d = document.getElementById('snowman-card-dialog');
    const p = d.querySelector('.snowman-card-preview');
    const cs = getComputedStyle(p);
    const spark = d.querySelector('.snowman-card-spark');
    const canvas = document.getElementById('snowman-card-canvas');
    const running = d.getAnimations({ subtree: true }).filter(a => a.playState === 'running');
    return cs.animationName === 'none' && (cs.transform === 'none' || cs.opacity === '1')
      && cs.opacity === '1'
      && getComputedStyle(spark).animationName === 'none' && (getComputedStyle(spark).display === 'none' || getComputedStyle(spark).opacity === '0')
      && running.length === 0
      && canvas.getBoundingClientRect().width > 100 && canvas.toDataURL('image/png').length > 20000;
  })()`, 4000);
  await api.until(`document.getElementById('snowman-studio')._cardImage !== null`, 10000);
  await api.eval(`(() => {
    const html = document.documentElement;
    document.getElementById('snowman-card-dialog').classList.remove('is-revealing');
    if (window.__motionPrev === undefined) delete html.dataset.motion; else html.dataset.motion = window.__motionPrev;
    delete window.__motionPrev;
  })()`);
  await delay(100);

  // Theme + title/note redraw.
  const baselineCard = await api.eval(`document.getElementById('snowman-card-canvas').toDataURL('image/png')`);
  await api.click('input[name="snowman-card-theme"][value="cozy"]');
  await delay(140);
  const cozyCard = await api.eval(`document.getElementById('snowman-card-canvas').toDataURL('image/png')`);
  assert.notEqual(cozyCard, baselineCard, 'switching card theme redraws the preview');
  await api.click('input[name="snowman-card-theme"][value="midnight"]');
  await delay(140);
  const midnightCard = await api.eval(`document.getElementById('snowman-card-canvas').toDataURL('image/png')`);
  assert.notEqual(midnightCard, cozyCard, 'each card theme has distinct art');
  await check('Theme radios redraw the card preview and update prefs', `(() => { const s = document.getElementById('snowman-studio'); return s._cardPrefs.theme === 'midnight' && document.querySelector('input[name="snowman-card-theme"]:checked').value === 'midnight'; })()`);
  checks.push('Three card themes render distinct previews');
  console.log('PASS', checks[checks.length - 1]);

  await api.fill('#snowman-card-title-input', 'Mùa Noel bên nhau');
  await api.fill('#snowman-card-note-input', 'Cùng nhau đón Giáng sinh ấm áp dưới cực quang.');
  await delay(140);
  const editedCard = await api.eval(`document.getElementById('snowman-card-canvas').toDataURL('image/png')`);
  assert.notEqual(editedCard, midnightCard, 'editing card text redraws the preview');
  await api.eval(`(() => { const i = document.getElementById('snowman-card-title-input'); i.value = 'x'.repeat(120); i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await delay(80);
  assert.equal(await api.eval(`document.getElementById('snowman-studio')._cardPrefs.title.length`), 40, 'overlong title is clamped to 40 chars');
  await api.fill('#snowman-card-title-input', 'Mùa Noel bên nhau');
  await delay(140);
  await check('Title and note edits redraw the preview and clamp long input', `(() => { const p = document.getElementById('snowman-studio')._cardPrefs; return p.title === 'Mùa Noel bên nhau' && p.note.startsWith('Cùng nhau đón Giáng sinh') && document.getElementById('snowman-card-dialog').textContent.includes('1080'); })()`);

  // Save card PNG: one increment per click, no lock UI appears.
  await api.eval(`(() => {
    window.__cardSaveDownloads = [];
    window.__cardSaveAnchorClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      const href = String(this.href || '');
      window.__cardSaveDownloads.push({ download: this.download, prefix: href.slice(0, 24), len: href.length });
      return window.__cardSaveAnchorClick.call(this);
    };
  })()`);
  await api.click('#snowman-card-download');
  await api.until(`(() => {
    const status = document.getElementById('snowman-card-status').textContent;
    const studioStatus = document.getElementById('snowman-status').textContent;
    return status === 'Đã lưu card kỉ niệm 1080 × 1350 về máy.'
      && studioStatus === status
      && JSON.parse(localStorage.getItem('noel-snowman-stats-v1') || '{}').cards === 1;
  })()`, 8000);
  await delay(350);
  await check('Saving a card downloads PNG, records exactly one card and creates no locks', `(() => {
    const s = document.getElementById('snowman-studio');
    const stats = JSON.parse(localStorage.getItem('noel-snowman-stats-v1') || '{}');
    const dl = document.getElementById('snowman-card-download');
    const status = document.getElementById('snowman-card-status').textContent;
    const studioStatus = document.getElementById('snowman-status').textContent;
    const downloads = window.__cardSaveDownloads || [];
    return stats.cards === 1 && s._progress.cards === 1
      && status === 'Đã lưu card kỉ niệm 1080 × 1350 về máy.'
      && studioStatus === status
      && !/Không thể lưu|Không thể vẽ|chặn lưu|chưa vẽ/i.test(status + ' ' + studioStatus)
      && document.getElementById('snowman-card-status').getAttribute('role') === 'status'
      && downloads.length === 1 && downloads[0].download === 'card-nguoi-tuyet-noel.png'
      && (downloads[0].prefix.startsWith('blob:') || downloads[0].prefix.startsWith('data:image/png')) && downloads[0].len > 8
      && dl.getAttribute('aria-busy') === 'false' && !dl.disabled
      && s.querySelectorAll('[data-unlock], [data-locked], .snowman-option-lock, [aria-disabled]').length === 0
      && !s.textContent.includes('2/17') && document.getElementById('snowman-catalog-summary').textContent.includes('40 phụ kiện');
  })()`, 5000);
  await api.eval(`(() => { if (window.__cardSaveAnchorClick) HTMLAnchorElement.prototype.click = window.__cardSaveAnchorClick; delete window.__cardSaveAnchorClick; delete window.__cardSaveDownloads; })()`);

  // Copy #1: clipboard available -> PNG blob copied, busy state announced, stats untouched.
  await api.eval(`(() => {
    window.__copyLog = [];
    window.__releaseCopy = null;
    window.__origClipboardItem = window.ClipboardItem;
    window.ClipboardItem = class { constructor(items) { this.items = items; this.types = Object.keys(items); } };
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      write: items => { window.__copyLog.push({ items }); return new Promise(resolve => { window.__releaseCopy = resolve; }); },
    } });
  })()`);
  await api.click('#snowman-card-copy');
  await api.until(`!!window.__releaseCopy && window.__copyLog.length === 1`, 5000);
  const copyBusy = await api.eval(`(() => {
    const s = document.getElementById('snowman-studio');
    const copy = document.getElementById('snowman-card-copy');
    const dl = document.getElementById('snowman-card-download');
    const first = window.__copyLog[0].items[0];
    const blob = first && first.items ? first.items['image/png'] : null;
    return {
      busy: copy.getAttribute('aria-busy'), disabled: copy.disabled, dlDisabled: dl.disabled,
      status: document.getElementById('snowman-card-status').textContent,
      types: first ? first.types : [], isBlob: blob instanceof Blob, type: blob && blob.type, size: blob && blob.size,
      cards: JSON.parse(localStorage.getItem('noel-snowman-stats-v1')).cards, progressCards: s._progress.cards,
    };
  })()`);
  assert.equal(copyBusy.busy, 'true', `copy shows aria-busy while writing: ${JSON.stringify(copyBusy)}`);
  assert.equal(copyBusy.disabled, true, 'copy button is disabled while busy');
  assert.equal(copyBusy.dlDisabled, true, 'download button is disabled while copying');
  assert.equal(copyBusy.status, 'Đang sao chép ảnh…');
  assert.ok(copyBusy.types.includes('image/png'), `ClipboardItem receives image/png: ${JSON.stringify(copyBusy)}`);
  assert.equal(copyBusy.isBlob, true, 'clipboard payload is a Blob');
  assert.equal(copyBusy.type, 'image/png');
  assert.ok(copyBusy.size > 5000, `copied PNG blob is a real image: ${copyBusy.size}`);
  assert.equal(copyBusy.cards, 1);
  assert.equal(copyBusy.progressCards, 1);
  await api.eval(`window.__releaseCopy()`);
  await api.until(`document.getElementById('snowman-card-status').textContent.includes('Đã sao chép ảnh card')`, 5000);
  const copyDone = await api.eval(`(() => {
    const s = document.getElementById('snowman-studio');
    const copy = document.getElementById('snowman-card-copy');
    const dl = document.getElementById('snowman-card-download');
    return {
      status: document.getElementById('snowman-card-status').textContent,
      busy: copy.getAttribute('aria-busy'), disabled: copy.disabled, dlDisabled: dl.disabled,
      cards: JSON.parse(localStorage.getItem('noel-snowman-stats-v1')).cards, progressCards: s._progress.cards,
    };
  })()`);
  assert.equal(copyDone.busy, 'false');
  assert.equal(copyDone.disabled, false);
  assert.equal(copyDone.dlDisabled, false);
  assert.ok(copyDone.status.includes('Đã sao chép ảnh card. Dán vào Zalo, Messenger hay Ghi chú để gửi ngay.'), `copy status is explicit: ${copyDone.status}`);
  assert.equal(copyDone.cards, 1, 'copying a card does not increment card stats');
  assert.equal(copyDone.progressCards, 1);
  await api.eval(`(() => { try { delete navigator.clipboard; } catch { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined }); } })()`);
  checks.push('Copy writes an image/png ClipboardItem, announces progress and does not count as a saved card');
  console.log('PASS', checks[checks.length - 1]);

  // Copy #2: clipboard rejects -> fallback downloads PNG honestly.
  await api.eval(`(() => {
    window.ClipboardItem = class { constructor(items) { this.items = items; this.types = Object.keys(items); } };
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { write: async () => { throw new DOMException('denied', 'NotAllowedError'); } } });
    window.__dlNames = [];
    window.__anchorClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { window.__dlNames.push(this.download); return window.__anchorClick.call(this); };
  })()`);
  await api.click('#snowman-card-copy');
  await api.until(`document.getElementById('snowman-card-status').textContent.includes('Đã tải ảnh PNG')`, 6000);
  const fallbackCopy = await api.eval(`(() => {
    const c = document.getElementById('snowman-card-copy');
    return {
      status: document.getElementById('snowman-card-status').textContent, busy: c.getAttribute('aria-busy'), disabled: c.disabled,
      downloads: [...window.__dlNames], cards: JSON.parse(localStorage.getItem('noel-snowman-stats-v1')).cards,
    };
  })()`);
  assert.ok(fallbackCopy.status.includes('Đã tải ảnh PNG'), `rejected clipboard falls back to PNG download: ${fallbackCopy.status}`);
  assert.equal(fallbackCopy.busy, 'false');
  assert.equal(fallbackCopy.disabled, false);
  assert.ok(fallbackCopy.downloads.includes('card-nguoi-tuyet-noel.png'), `fallback triggers a PNG download: ${JSON.stringify(fallbackCopy.downloads)}`);
  assert.equal(fallbackCopy.cards, 1, 'fallback copy does not count as a saved card');
  await api.eval(`(() => { HTMLAnchorElement.prototype.click = window.__anchorClick; delete window.__anchorClick; })()`);
  checks.push('When clipboard write is rejected the copy button falls back to downloading the PNG');
  console.log('PASS', checks[checks.length - 1]);

  // Copy #3: clipboard API unavailable -> fallback download.
  await api.eval(`(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
    window.ClipboardItem = undefined;
    window.__dlNames = [];
    window.__anchorClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { window.__dlNames.push(this.download); return window.__anchorClick.call(this); };
  })()`);
  await api.click('#snowman-card-copy');
  await api.until(`document.getElementById('snowman-card-status').textContent.includes('Đã tải ảnh PNG')`, 6000);
  const unavailableCopy = await api.eval(`(() => {
    const c = document.getElementById('snowman-card-copy');
    return {
      status: document.getElementById('snowman-card-status').textContent, busy: c.getAttribute('aria-busy'), disabled: c.disabled,
      downloads: [...window.__dlNames],
    };
  })()`);
  assert.ok(unavailableCopy.status.includes('Đã tải ảnh PNG'));
  assert.equal(unavailableCopy.busy, 'false');
  assert.equal(unavailableCopy.disabled, false);
  assert.ok(unavailableCopy.downloads.includes('card-nguoi-tuyet-noel.png'));
  await api.eval(`(() => { HTMLAnchorElement.prototype.click = window.__anchorClick; delete window.__anchorClick; })()`);
  checks.push('When the clipboard API is unavailable the copy button downloads the PNG instead');
  console.log('PASS', checks[checks.length - 1]);

  // Copy #4: clipboard + download both fail -> honest error status, never throws.
  await api.eval(`(() => {
    window.ClipboardItem = class { constructor(items) { this.items = items; this.types = Object.keys(items); } };
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { write: async () => { throw new DOMException('denied', 'NotAllowedError'); } } });
    const s = document.getElementById('snowman-studio');
    window.__origDownloadBlob = s._downloadBlob;
    s._downloadBlob = async () => { throw new Error('disk full'); };
  })()`);
  await api.click('#snowman-card-copy');
  await api.until(`document.getElementById('snowman-card-status').textContent.includes('Không sao chép được ảnh')`, 6000);
  const failedCopy = await api.eval(`(() => {
    const s = document.getElementById('snowman-studio');
    const c = document.getElementById('snowman-card-copy');
    const d = document.getElementById('snowman-card-download');
    const out = {
      status: document.getElementById('snowman-card-status').textContent, busy: c.getAttribute('aria-busy'),
      disabled: c.disabled, dlDisabled: d.disabled, cards: JSON.parse(localStorage.getItem('noel-snowman-stats-v1')).cards,
    };
    delete s._downloadBlob;
    return out;
  })()`);
  assert.equal(failedCopy.status, 'Không sao chép được ảnh. Hãy thử Lưu card PNG.');
  assert.equal(failedCopy.busy, 'false');
  assert.equal(failedCopy.disabled, false);
  assert.equal(failedCopy.dlDisabled, false);
  assert.equal(failedCopy.cards, 1);
  await api.eval(`(() => { try { delete navigator.clipboard; } catch { /* ignore */ } window.ClipboardItem = window.__origClipboardItem; delete window.__origClipboardItem; delete window.__copyLog; delete window.__dlNames; })()`);
  checks.push('When both clipboard and download fail the status points to Lưu card PNG without throwing');
  console.log('PASS', checks[checks.length - 1]);

  // ---------- 9. Close / reopen / Escape, placeholder, blocked stats ----------
  await api.click('#snowman-card-close');
  await api.until(`document.getElementById('snowman-card-dialog').open === false`, 5000);
  await check('Closing the dialog restores focus to the card button and saves prefs', `(() => {
    const prefs = JSON.parse(localStorage.getItem('noel-snowman-card-v1') || '{}');
    return document.activeElement && document.activeElement.id === 'snowman-card'
      && document.getElementById('snowman-studio').dataset.cardOpen === undefined
      && prefs.title === 'Mùa Noel bên nhau' && prefs.theme === 'midnight' && prefs.note.startsWith('Cùng nhau đón Giáng sinh');
  })()`);
  await api.eval(`document.getElementById('snowman-card').scrollIntoView({ block: 'center', behavior: 'instant' })`);
  await delay(100);
  await api.click('#snowman-card');
  await api.until(`document.getElementById('snowman-card-dialog').open === true`, 5000);
  const revealAgain = await api.eval(`(() => { const d = document.getElementById('snowman-card-dialog'); const p = d.querySelector('.snowman-card-preview'); return { cls: d.classList.contains('is-revealing'), anim: getComputedStyle(p).animationName }; })()`);
  assert.equal(revealAgain.cls, true, 'reopening the dialog re-triggers is-revealing');
  assert.ok(revealAgain.anim.includes('snowman-card-flip'), `reopening replays the flip animation: ${JSON.stringify(revealAgain)}`);
  await api.until(`document.getElementById('snowman-studio')._cardImage !== null`, 10000);
  await check('Reopening the card dialog restores title, note and theme while the reveal replays', `(() => {
    const d = document.getElementById('snowman-card-dialog');
    return document.getElementById('snowman-card-title-input').value === 'Mùa Noel bên nhau'
      && document.getElementById('snowman-card-note-input').value.startsWith('Cùng nhau đón Giáng sinh')
      && document.querySelector('input[name="snowman-card-theme"]:checked').value === 'midnight'
      && document.getElementById('snowman-studio')._cardImage !== null
      && Boolean(d.querySelector('.snowman-card-preview'));
  })()`, 6000);
  await api.until(`!document.getElementById('snowman-card-dialog').classList.contains('is-revealing')`, 3000);
  await api.key('Escape', 'Escape', 27);
  await api.until(`document.getElementById('snowman-card-dialog').open === false`, 5000);
  await check('Escape closes the card dialog and restores focus', `!document.getElementById('snowman-card-dialog').open && document.activeElement && document.activeElement.id === 'snowman-card'`);

  // Placeholder portrait when the 3D engine is unavailable.
  await api.eval(`(() => { const s = document.getElementById('snowman-studio'); s._savedEngine = s.engine; s.engine = null; document.getElementById('snowman-card').scrollIntoView({ block: 'center', behavior: 'instant' }); })()`);
  await delay(120);
  await api.click('#snowman-card');
  await api.until(`document.getElementById('snowman-card-dialog').open === true`, 5000);
  await delay(380);
  await check('Card dialog draws a placeholder when the 3D engine is unavailable', `(() => {
    const s = document.getElementById('snowman-studio');
    const c = document.getElementById('snowman-card-canvas');
    return s._cardImage === null && c.toDataURL('image/png').length > 15000
      && document.getElementById('snowman-card-dialog').textContent.includes('1080');
  })()`, 6000);
  await api.click('#snowman-card-close');
  await api.until(`document.getElementById('snowman-card-dialog').open === false`, 5000);
  await api.eval(`(() => { const s = document.getElementById('snowman-studio'); s.engine = s._savedEngine; delete s._savedEngine; })()`);

  // Blocked storage while recording a card: still counts in memory, no locks.
  await check('Blocked storage card stats update in-session without creating locks', `(() => {
    const s = document.getElementById('snowman-studio');
    const proto = Storage.prototype;
    const orig = proto.setItem;
    let result = false;
    try {
      const before = Math.max(0, Math.floor(Number(s._progress.cards) || 0));
      proto.setItem = function () { throw new DOMException('blocked', 'SecurityError'); };
      const r = s._recordCardCreated();
      result = r && r.saved === false && r.cards === before + 1 && s._progress.cards === r.cards
        && s.querySelectorAll('[data-unlock], [data-locked], .snowman-option-lock, [aria-disabled]').length === 0
        && document.getElementById('snowman-catalog-summary').textContent.includes('40 phụ kiện')
        && !document.getElementById('snowman-collection').textContent.includes('/17')
        && !s.querySelectorAll('.snowman-collection [role="progressbar"]').length;
    } finally {
      proto.setItem = orig;
    }
    return result;
  })()`, 5000);
  await api.eval(`document.getElementById('snowman-studio')._refreshProgress()`);
  await check('In-memory card progress survives the next refresh', `document.getElementById('snowman-studio')._progress.cards >= 2`);

  // ---------- 10. Responsive card dialog: 390×844, 844×390, 320×568 and 1440×900 ----------
  for (const [width, height] of [[390, 844], [844, 390], [320, 568], [1440, 900]]) {
    await api.viewport(width, height, width < 600);
    await delay(240);
    await api.eval(`document.getElementById('snowman-card').scrollIntoView({ block: 'center', behavior: 'instant' })`);
    await delay(120);
    await api.click('#snowman-card');
    await api.until(`document.getElementById('snowman-card-dialog').open === true`, 5000);
    await delay(240);
    await check(`Card dialog fits ${width}×${height} with preview, close, download and copy ≥44px`, `(() => {
      const d = document.getElementById('snowman-card-dialog'), r = d.getBoundingClientRect();
      const c = document.getElementById('snowman-card-canvas').getBoundingClientRect();
      const close = document.getElementById('snowman-card-close').getBoundingClientRect();
      const dl = document.getElementById('snowman-card-download');
      const cp = document.getElementById('snowman-card-copy');
      dl.scrollIntoView({ block: 'center', behavior: 'instant' });
      const dr = dl.getBoundingClientRect();
      cp.scrollIntoView({ block: 'center', behavior: 'instant' });
      const cr = cp.getBoundingClientRect();
      return r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1
        && document.documentElement.scrollWidth <= innerWidth + 1
        && c.width >= 150 && c.height > c.width
        && close.width >= 40 && close.height >= 40 && close.left >= 0 && close.right <= innerWidth
        && dr.height >= 44 && dr.width >= 44 && dr.left >= 0 && dr.right <= innerWidth && dr.top >= 0 && dr.bottom <= innerHeight + 1
        && cr.height >= 44 && cr.width >= 44 && cr.left >= 0 && cr.right <= innerWidth && cr.top >= 0 && cr.bottom <= innerHeight + 1
        && dl.getAttribute('aria-busy') === 'false' && cp.getAttribute('aria-busy') === 'false';
    })()`, 6000);
    await api.shot(`${out}/snowman-card-${width}x${height}.png`);
    await api.click('#snowman-card-close');
    await api.until(`document.getElementById('snowman-card-dialog').open === false`, 5000);
  }
  await api.viewport(1440, 900, false);
  await delay(200);

  assert.deepEqual(api.errors, []);
  writeFileSync(`${out}/snowman-collection-report.json`, JSON.stringify({
    complete: true,
    checks,
    initialParts,
    baselineParts,
    newExtras: NEW_EXTRAS,
    scoring: { bare: 61, richWithDefaultText: 98, richWithCustomText: 100 },
  }, null, 2));
  console.log(`PASS ${checks.length} snowman collection checks; no runtime exceptions`);
} finally {
  await api.close();
}
