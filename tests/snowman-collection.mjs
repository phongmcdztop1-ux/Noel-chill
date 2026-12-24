// Snowman studio growth: 8 body shapes, earned decorations, progress events,
// saved-progress migration and the 1080×1350 souvenir card dialog.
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
  await api.until(`(() => { const s = document.getElementById('snowman-studio'); return !!s && s.dataset.ready === '1' && !!s.engine; })()`, 25000);
}

async function bootToOutdoor() {
  await api.until('document.documentElement.dataset.appReady === "true"', 20000);
  await enterRoom();
  await enterOutdoor();
}

async function dispatchProgress(detail) {
  await api.run(value => {
    window.dispatchEvent(new CustomEvent('noel:progress', { detail: value }));
  }, detail);
  await delay(80);
}

const unlockedAttr = value => `document.querySelector('.snowman-option[data-unlock][data-value="${value}"], .snowman-option[data-unlock][data-extra="${value}"]')`;

try {
  await api.viewport(1440, 900);
  await api.goto(process.env.NOEL_URL || 'http://127.0.0.1:8081/');
  await bootToOutdoor();

  // ---------- Fresh progress: locked decorations and new free shapes ----------
  await check('Fresh studio starts with 0/17 earned decorations locked', `(() => {
    const s = document.getElementById('snowman-studio');
    const locked = [...s.querySelectorAll('[data-unlock]')];
    return s._progress.gifts === 0 && s._progress.stars === 0 && s._progress.wishes === 0 && s._progress.snowball === 0 && s._progress.cards === 0
      && locked.length === 17
      && locked.every(b => b.dataset.locked === 'true' && b.getAttribute('aria-disabled') === 'true' && !b.disabled)
      && document.getElementById('snowman-unlock-summary').textContent.includes('0/17')
      && document.getElementById('snowman-unlock-bar').getAttribute('aria-valuenow') === '0'
      && ${unlockedAttr('santa')}.querySelector('.snowman-option-lock').textContent === '0/6'
      && ${unlockedAttr('santa')}.getAttribute('aria-label').includes('Mở đủ 6 món quà')
      && ${unlockedAttr('ribbon')}.querySelector('.snowman-option-lock').textContent === '0/3'
      && document.querySelectorAll('.snowman-option[data-option="body"]').length === 8
      && document.querySelectorAll('.snowman-option[data-option="hat"]').length === 10
      && document.querySelectorAll('.snowman-option[data-option="scarf"]').length === 10
      && document.querySelectorAll('.snowman-option[data-extra]').length === 24
      && ['reindeer', 'nightcap', 'halo', 'trapper'].every(v => { const b = document.querySelector('.snowman-option[data-option="hat"][data-value="' + v + '"]'); return b && !b.hasAttribute('data-unlock'); })
      && ['plaid', 'snow-dots', 'candy-stripe', 'aurora'].every(v => { const b = document.querySelector('.snowman-option[data-option="scarf"][data-value="' + v + '"]'); return b && !b.hasAttribute('data-unlock'); })
      && ['camera', 'book', 'mistletoe', 'snow-globe'].every(v => { const b = document.querySelector('.snowman-option[data-extra="' + v + '"]'); return b && !b.hasAttribute('data-unlock'); })
      && ['ribbon', 'candle', 'bell', 'umbrella', 'skates', 'aurora-fox', 'letter', 'gift-tower'].every(v => document.querySelector('.snowman-option[data-extra="' + v + '"][data-unlock]'));
  })()`);

  const initialParts = await api.eval(`+document.getElementById('snowman-canvas').dataset.parts`);
  await api.click('.snowman-option[data-option="hat"][data-value="santa"]');
  await check('Clicking a locked hat explains the unlock condition and keeps the config', `(() => {
    const s = document.getElementById('snowman-studio');
    return s.config.hat === 'top'
      && document.getElementById('snowman-status').textContent.includes('chưa mở khoá')
      && document.getElementById('snowman-status').textContent.includes('Mở đủ 6 món quà')
      && ${unlockedAttr('santa')}.getAttribute('aria-pressed') === 'false';
  })()`);
  await api.click('.snowman-option[data-extra="gift-sack"]');
  await check('Clicking a locked extra explains the unlock condition and does not add it', `(() => {
    const s = document.getElementById('snowman-studio');
    return !s.config.extras.includes('gift-sack')
      && document.getElementById('snowman-status').textContent.includes('Túi quà chưa mở khoá')
      && ${unlockedAttr('gift-sack')}.getAttribute('aria-pressed') === 'false';
  })()`);

  // New free hats, scarves and extras are usable immediately and render in the engine.
  await api.click('.snowman-option[data-option="hat"][data-value="reindeer"]');
  await api.click('.snowman-option[data-option="scarf"][data-value="aurora"]');
  await check('New free hat and scarf apply, persist and render', `(() => {
    const s = document.getElementById('snowman-studio');
    const c = document.getElementById('snowman-canvas');
    const stored = JSON.parse(localStorage.getItem('noel-snowman-v1') || '{}');
    return s.config.hat === 'reindeer' && s.config.scarf === 'aurora'
      && stored.hat === 'reindeer' && stored.scarf === 'aurora'
      && document.querySelector('.snowman-option[data-option="hat"][data-value="reindeer"]').getAttribute('aria-pressed') === 'true'
      && document.querySelector('.snowman-option[data-option="scarf"][data-value="aurora"]').getAttribute('aria-pressed') === 'true'
      && +c.dataset.parts >= 60 && +c.dataset.frames > 0
      && ['webgl', 'canvas2d'].includes(c.dataset.backend)
      && document.getElementById('snowman-status').textContent.includes('Khăn cực quang');
  })()`, 9000);
  for (const extra of ['camera', 'book', 'mistletoe', 'snow-globe']) {
    await api.click(`.snowman-option[data-extra="${extra}"]`);
  }
  await check('Four new free extras can be combined on the snowman', `(() => {
    const s = document.getElementById('snowman-studio');
    const c = document.getElementById('snowman-canvas');
    return ['holly', 'camera', 'book', 'mistletoe', 'snow-globe'].every(v => s.config.extras.includes(v))
      && ['camera', 'book', 'mistletoe', 'snow-globe'].every(v => document.querySelector('.snowman-option[data-extra="' + v + '"]').getAttribute('aria-pressed') === 'true')
      && JSON.parse(localStorage.getItem('noel-snowman-v1')).extras.length === 5
      && +c.dataset.parts >= 60 && +c.dataset.frames > 0 && c.dataset.rebuilding === '0';
  })()`, 9000);

  // New body shapes are free and render in the engine.
  for (const body of ['pear', 'slim', 'chubby', 'giant']) {
    await api.click(`.snowman-option[data-option="body"][data-value="${body}"]`);
    await check(`Body shape "${body}" applies, persists and renders`, `(() => {
      const s = document.getElementById('snowman-studio');
      const c = document.getElementById('snowman-canvas');
      const b = document.querySelector('.snowman-option[data-option="body"][data-value="${body}"]');
      return s.config.body === '${body}' && b.getAttribute('aria-pressed') === 'true'
        && JSON.parse(localStorage.getItem('noel-snowman-v1')).body === '${body}'
        && +c.dataset.parts >= 60 && +c.dataset.frames > 0
        && ['webgl', 'canvas2d'].includes(c.dataset.backend);
    })()`, 8000);
    await api.eval(`document.getElementById('snowman-stage').scrollIntoView({ block: 'center', behavior: 'instant' })`);
    await delay(120);
    await api.until(`document.getElementById('snowman-canvas').dataset.rebuilding === '0'`, 6000);
  }
  await api.shot(`${out}/snowman-shape-giant-1440x900.png`);

  // ---------- Live progress events unlock categories one by one ----------
  await dispatchProgress({ gifts: 6 });
  await check('Six opened gifts unlock five gift decorations', `(() => {
    const s = document.getElementById('snowman-studio');
    return s._progress.gifts === 6
      && document.getElementById('snowman-unlock-summary').textContent.includes('5/17')
      && ['santa', 'gift-sack', 'candy-cane', 'ribbon', 'candle'].every(v => { const b = document.querySelector('.snowman-option[data-unlock][data-value="' + v + '"], .snowman-option[data-unlock][data-extra="' + v + '"]'); return b.dataset.locked === 'false' && b.getAttribute('aria-disabled') === 'false'; })
      && ${unlockedAttr('santa')}.querySelector('.snowman-option-lock').hidden
      && ${unlockedAttr('santa')}.getAttribute('aria-label') === 'Mũ ông già Noel'
      && ${unlockedAttr('rainbow')}.dataset.locked === 'true'
      && ${unlockedAttr('letter')}.dataset.locked === 'true';
  })()`);
  await api.click('.snowman-option[data-option="hat"][data-value="santa"]');
  await check('Unlocked Santa hat can be worn and renders', `(() => {
    const s = document.getElementById('snowman-studio');
    const c = document.getElementById('snowman-canvas');
    return s.config.hat === 'santa' && ${unlockedAttr('santa')}.getAttribute('aria-pressed') === 'true'
      && document.querySelector('.snowman-option[data-option="hat"][data-value="top"]').getAttribute('aria-pressed') === 'false'
      && +c.dataset.parts >= 60 && +c.dataset.frames > 0;
  })()`, 8000);

  await dispatchProgress({ wishes: 2 });
  await check('Two aurora wishes unlock the rainbow scarf', `${unlockedAttr('rainbow')}.dataset.locked === 'false' && document.getElementById('snowman-unlock-summary').textContent.includes('6/17')`);
  await api.click('.snowman-option[data-option="scarf"][data-value="rainbow"]');
  await check('Unlocked rainbow scarf applies', `document.getElementById('snowman-studio').config.scarf === 'rainbow' && document.querySelector('.snowman-option[data-option="scarf"][data-value="rainbow"]').getAttribute('aria-pressed') === 'true'`);
  await dispatchProgress({ wishes: 4 });
  await check('Four aurora wishes unlock the golden bell', `${unlockedAttr('bell')}.dataset.locked === 'false' && document.getElementById('snowman-unlock-summary').textContent.includes('7/17') && ${unlockedAttr('umbrella')}.dataset.locked === 'true'`);
  await api.click('.snowman-option[data-extra="bell"]');
  await dispatchProgress({ wishes: 6 });
  await check('Six aurora wishes unlock the snow umbrella', `${unlockedAttr('umbrella')}.dataset.locked === 'false' && document.getElementById('snowman-unlock-summary').textContent.includes('8/17')`);
  await api.click('.snowman-option[data-extra="umbrella"]');

  await dispatchProgress({ stars: 6 });
  await check('Six hidden stars unlock star friend and aurora wings', `document.getElementById('snowman-unlock-summary').textContent.includes('10/17') && ['star-friend', 'wings'].every(v => document.querySelector('.snowman-option[data-extra="' + v + '"][data-unlock]').dataset.locked === 'false')`);

  await dispatchProgress({ snowball: 80 });
  await check('An 80-point snowball record unlocks penguin and sled', `document.getElementById('snowman-unlock-summary').textContent.includes('12/17') && ['penguin', 'sled'].every(v => document.querySelector('.snowman-option[data-extra="' + v + '"][data-unlock]').dataset.locked === 'false') && ${unlockedAttr('skates')}.dataset.locked === 'true' && ${unlockedAttr('crystal')}.dataset.locked === 'true'`);
  await dispatchProgress({ snowball: 120 });
  await check('A 120-point snowball record unlocks figure skates', `${unlockedAttr('skates')}.dataset.locked === 'false' && document.getElementById('snowman-unlock-summary').textContent.includes('13/17') && ${unlockedAttr('aurora-fox')}.dataset.locked === 'true'`);
  await dispatchProgress({ snowball: 220 });
  await check('A 220-point snowball record unlocks the aurora fox', `${unlockedAttr('aurora-fox')}.dataset.locked === 'false' && document.getElementById('snowman-unlock-summary').textContent.includes('14/17')`);

  for (const extra of ['gift-sack', 'candy-cane', 'ribbon', 'candle', 'star-friend', 'wings', 'penguin', 'sled', 'skates', 'aurora-fox']) {
    await api.click(`.snowman-option[data-extra="${extra}"]`);
  }
  await check('All unlocked saved extras combine on the snowman', `(() => {
    const s = document.getElementById('snowman-studio');
    return ['holly', 'camera', 'book', 'mistletoe', 'snow-globe', 'gift-sack', 'candy-cane', 'ribbon', 'candle', 'bell', 'umbrella', 'star-friend', 'wings', 'penguin', 'sled', 'skates', 'aurora-fox'].every(v => s.config.extras.includes(v))
      && !s.config.extras.includes('crystal') && !s.config.extras.includes('letter') && !s.config.extras.includes('gift-tower')
      && +document.getElementById('snowman-canvas').dataset.parts >= 60 && +document.getElementById('snowman-canvas').dataset.frames > 0
      && document.getElementById('snowman-canvas').dataset.rebuilding === '0';
  })()`, 9000);
  await api.eval(`document.getElementById('snowman-stage').scrollIntoView({ block: 'center', behavior: 'instant' })`);
  await delay(150);
  await api.until(`document.getElementById('snowman-canvas').dataset.rebuilding === '0'`, 6000);
  await api.shot(`${out}/snowman-new-outfit-1440x900.png`);

  // Randomize must not pick still-locked extras, and may pick several unlocked ones.
  for (let i = 0; i < 4; i++) {
    await api.click('#snowman-random');
    await delay(80);
    const state = await api.eval(`(() => { const s = document.getElementById('snowman-studio'); return { hat: s.config.hat, scarf: s.config.scarf, extras: s.config.extras, hatOk: s._isUnlocked(s.config.hat), scarfOk: s._isUnlocked(s.config.scarf), crystalOk: s._isUnlocked('crystal'), letterOk: s._isUnlocked('letter'), towerOk: s._isUnlocked('gift-tower'), extrasOk: s.config.extras.every(v => s._isUnlocked(v)) }; })()`);
    assert.ok(!state.extras.includes('crystal') && !state.crystalOk, `randomize skipped locked crystal: ${JSON.stringify(state)}`);
    assert.ok(!state.extras.includes('letter') && !state.letterOk, `randomize skipped locked letter: ${JSON.stringify(state)}`);
    assert.ok(!state.extras.includes('gift-tower') && !state.towerOk, `randomize skipped locked gift tower: ${JSON.stringify(state)}`);
    assert.ok(state.extrasOk && state.extras.length >= 1, `randomize picked unlocked extras: ${JSON.stringify(state)}`);
    assert.ok(state.hatOk, `randomize picked an unlocked hat: ${JSON.stringify(state)}`);
    assert.ok(state.scarfOk, `randomize picked an unlocked scarf: ${JSON.stringify(state)}`);
  }
  checks.push('Randomize draws only from unlocked decorations');
  console.log('PASS Randomize draws only from unlocked decorations');

  // Storage-free helpers: blocked storage and legacy key produce safe numbers.
  await check('Unlock reader survives blocked storage, legacy gifts and junk data', `(async () => {
    const { readProgress, unlockStates } = await import('./assets/snowman-unlocks.js');
    const blocked = { getItem() { throw new Error('blocked'); } };
    const zeros = readProgress(blocked);
    const legacy = readProgress({ getItem: key => key === 'noel-opened-gifts' ? '0,2,4' : key === 'noel-outdoor-stars-v1' ? '[1,1,3,99,"x",2]' : key === 'noel-aurora-wishes-v1' ? JSON.stringify([{ text: 'An yên' }, { text: 'an yên' }, { text: 'Vui' }, { text: '' }]) : key === 'noel-snowball-best-v1' ? '75.9' : key === 'noel-snowman-stats-v1' ? JSON.stringify({ cards: '2' }) : null });
    const junk = readProgress({ getItem: () => '{oops' });
    return zeros.gifts === 0 && zeros.cards === 0 && legacy.gifts === 3 && legacy.stars === 3 && legacy.wishes === 2 && legacy.snowball === 75 && legacy.cards === 2
      && junk.gifts === 0 && junk.stars === 0 && junk.wishes === 0 && junk.snowball === 0 && junk.cards === 0
      && unlockStates({ gifts: 6, stars: 6, wishes: 2, snowball: 80, cards: 0 }).filter(x => x.unlocked).length === 10
      && unlockStates({ gifts: 6, stars: 6, wishes: 8, snowball: 220, cards: 3 }).filter(x => x.unlocked).length === 17;
  })()`);

  // ---------- Seeded local progress reloads, sanitizes locked config ----------
  await api.run(() => {
    localStorage.setItem('noel-opened-gifts-v1', '0,1,2,3,4,5');
    localStorage.setItem('noel-outdoor-stars-v1', JSON.stringify([0, 1, 2, 3, 4, 5]));
    localStorage.setItem('noel-aurora-wishes-v1', JSON.stringify([{ text: 'Mùa đông ấm áp', at: 1 }, { text: 'Mọi người bình an', at: 2 }, { text: 'Cùng nhau đón Noel', at: 3 }, { text: 'Thật nhiều tiếng cười', at: 4 }, { text: 'Ngủ ngon dưới cực quang', at: 5 }, { text: 'Một năm dịu dàng', at: 6 }]));
    localStorage.setItem('noel-snowball-best-v1', '220');
    localStorage.removeItem('noel-snowman-stats-v1');
    localStorage.removeItem('noel-snowman-card-v1');
    localStorage.setItem('noel-snowman-v1', JSON.stringify({ body: 'pear', hat: 'santa', scarf: 'aurora', arms: 'mittens', extras: ['crystal', 'sled', 'gift-sack', 'camera', 'gift-tower'] }));
  });
  await api.reload();
  await bootToOutdoor();
  await check('Reload reads saved progress (14/17) and strips still-locked items from the stored look', `(() => {
    const s = document.getElementById('snowman-studio');
    const c = s.config;
    return document.getElementById('snowman-unlock-summary').textContent.includes('14/17')
      && s._progress.gifts === 6 && s._progress.stars === 6 && s._progress.wishes === 6 && s._progress.snowball === 220 && s._progress.cards === 0
      && c.body === 'pear' && c.hat === 'santa' && c.scarf === 'aurora' && c.arms === 'mittens'
      && c.extras.includes('sled') && c.extras.includes('gift-sack') && c.extras.includes('camera')
      && !c.extras.includes('crystal') && !c.extras.includes('gift-tower')
      && JSON.parse(localStorage.getItem('noel-snowman-v1')).extras.length === 3
      && document.querySelector('.snowman-option[data-option="body"][data-value="pear"]').getAttribute('aria-pressed') === 'true'
      && ${unlockedAttr('crystal')}.dataset.locked === 'true'
      && ${unlockedAttr('letter')}.dataset.locked === 'true'
      && ${unlockedAttr('santa')}.getAttribute('aria-pressed') === 'true'
      && ${unlockedAttr('skates')}.dataset.locked === 'false'
      && ${unlockedAttr('aurora-fox')}.dataset.locked === 'false';
  })()`, 15000);

  // ---------- Card renderer contract in isolation ----------
  await check('Card renderer is deterministic, 1080×1350, theme-aware and sanitizes text', `(async () => {
    const { CARD_THEMES, DEFAULT_CARD_PREFS, normalizeCardPrefs, renderSnowmanCard } = await import('./assets/snowman-card.js');
    const make = () => { const c = document.createElement('canvas'); return c; };
    const a = make(), b = make(), c = make(), d = make();
    const opts = { snowman: null, title: 'Mùa Noel bên nhau', note: 'Chúc cả nhà ngủ ngon dưới cực quang.', theme: 'aurora', subtitle: 'Cổ điển, Mũ chóp', dateText: 'Noël 2026', unlockedCount: 17, unlockedTotal: 17 };
    renderSnowmanCard(a, opts);
    renderSnowmanCard(b, { ...opts });
    renderSnowmanCard(c, { ...opts, theme: 'cozy' });
    renderSnowmanCard(d, { ...opts, theme: 'midnight' });
    const img = document.createElement('canvas'); img.width = 440; img.height = 302;
    const g = img.getContext('2d'); g.fillStyle = '#e9f6ff'; g.fillRect(0, 0, 440, 302); g.fillStyle = '#ffb3c7'; g.beginPath(); g.arc(220, 150, 80, 0, Math.PI * 2); g.fill();
    const e = make(), f = make();
    renderSnowmanCard(e, { ...opts, snowman: img, theme: 'cozy' });
    renderSnowmanCard(f, { ...opts, snowman: img, theme: 'cozy' });
    const themes = (Array.isArray(CARD_THEMES) ? CARD_THEMES : Object.values(CARD_THEMES)).map(t => t.id);
    return a.width === 1080 && a.height === 1350 && b.width === 1080 && b.height === 1350
      && a.toDataURL() === b.toDataURL()
      && a.toDataURL() !== c.toDataURL() && c.toDataURL() !== d.toDataURL()
      && e.toDataURL() === f.toDataURL() && e.toDataURL() !== a.toDataURL()
      && a.toDataURL().length > 20000
      && themes.includes('aurora') && themes.includes('cozy') && themes.includes('midnight')
      && DEFAULT_CARD_PREFS.theme === 'aurora'
      && normalizeCardPrefs({ title: '  ' + 'x'.repeat(80), note: 'a\\u0000b'.repeat(60), theme: 'nope' }).title.length === 40
      && normalizeCardPrefs({ title: 'x'.repeat(80) }).note.length <= 90
      && normalizeCardPrefs({ note: 'a\\u0000b'.repeat(60) }).note.length <= 90
      && normalizeCardPrefs({ theme: 'nope' }).theme === 'aurora'
      && normalizeCardPrefs(null).title === DEFAULT_CARD_PREFS.title;
  })()`, 8000);

  await check('Card scoring rewards the look and progress; polaroid renders opaque with new decorations', `(async () => {
    const { renderSnowmanCard, scoreSnowmanCard } = await import('./assets/snowman-card.js');
    const bareConfig = { body: 'classic', hat: 'top', scarf: 'crimson', arms: 'twig', extras: ['holly'] };
    const richConfig = { body: 'giant', hat: 'reindeer', scarf: 'aurora', arms: 'mittens', extras: ['holly', 'aurora-fox', 'gift-tower', 'crystal', 'wings', 'candle', 'skates', 'sled'] };
    const bare = scoreSnowmanCard({ config: bareConfig, progress: { gifts: 0, stars: 0, wishes: 0, snowball: 0, cards: 0 }, title: 'Người tuyết của tôi', note: 'Mùa Noel ấm áp bên nhau' });
    const richInput = { config: richConfig, progress: { gifts: 6, stars: 6, wishes: 8, snowball: 220, cards: 3 }, unlockedCount: 17, unlockedTotal: 17, title: 'Đêm cực quang', note: 'Ấm áp bên nhau', hasSnapshot: true };
    const rich = scoreSnowmanCard(richInput);
    const richAgain = scoreSnowmanCard(richInput);
    const breakdownSum = rich.breakdown.reduce((sum, item) => sum + item.points, 0);
    const make = () => document.createElement('canvas');
    const p1 = make(), p2 = make();
    const opts = { snowman: null, config: richConfig, progress: richInput.progress, title: 'Đêm cực quang', note: 'Ấm áp bên nhau', theme: 'aurora', unlockedCount: 17, unlockedTotal: 17 };
    const ok1 = renderSnowmanCard(p1, opts);
    const ok2 = renderSnowmanCard(p2, opts);
    const ctx = p1.getContext('2d');
    const alpha = [ctx.getImageData(3, 3, 1, 1).data[3], ctx.getImageData(1076, 1346, 1, 1).data[3]];
    const colors = new Set();
    const pixels = ctx.getImageData(0, 0, 1080, 1350).data;
    for (let y = 20; y < 1350; y += 90) for (let x = 20; x < 1080; x += 90) {
      const i = (y * 1080 + x) * 4; colors.add(pixels[i] + ',' + pixels[i + 1] + ',' + pixels[i + 2]);
    }
    return ok1 && ok2 && p1.width === 1080 && p1.height === 1350
      && p1.toDataURL() === p2.toDataURL() && p1.toDataURL().length > 20000
      && alpha.every(a => a === 255) && colors.size > 40
      && bare.total >= 45 && bare.total <= 85 && rich.total >= 94 && rich.rank === 'S' && rich.stars === 5
      && rich.total > bare.total && rich.breakdown.length === 4 && breakdownSum === rich.total
      && richAgain.total === rich.total && richAgain.serial === rich.serial
      && /^NOEL-24-[A-Z2-9]{4}$/.test(rich.serial) && bare.serial !== rich.serial;
  })()`, 12000);

  // ---------- Souvenir card dialog ----------
  await api.eval(`document.getElementById('snowman-card').scrollIntoView({ block: 'center', behavior: 'instant' })`);
  await api.click('#snowman-card');
  await api.until(`document.getElementById('snowman-card-dialog').open === true`, 5000);
  await api.until(`document.getElementById('snowman-studio')._cardImage !== null`, 10000);
  await delay(150);
  await check('Card dialog opens with 1080×1350 preview, default text and saved look', `(() => {
    const s = document.getElementById('snowman-studio');
    const d = document.getElementById('snowman-card-dialog');
    const c = document.getElementById('snowman-card-canvas');
    return d.open && s.dataset.cardOpen === '1' && c.width === 1080 && c.height === 1350
      && document.getElementById('snowman-card-title-input').value === 'Người tuyết của tôi'
      && document.getElementById('snowman-card-note-input').value === 'Mùa Noel ấm áp bên nhau'
      && document.querySelector('input[name="snowman-card-theme"]:checked').value === 'aurora'
      && c.toDataURL('image/png').length > 20000
      && +c.dataset.score >= 50 && +c.dataset.score <= 100 && +document.getElementById('snowman-card-score-total').textContent === +c.dataset.score
      && /^Hạng [SABCD]$/.test(document.getElementById('snowman-card-score-rank').textContent)
      && document.getElementById('snowman-card-score-breakdown').querySelectorAll('li').length === 4
      && /^NOEL-24-[A-Z2-9]{4}$/.test(c.dataset.serial || '')
      && document.getElementById('snowman-card-download').getAttribute('aria-busy') === 'false';
  })()`, 8000);
  await api.shot(`${out}/snowman-card-dialog-1440x900.png`);

  const baselineCard = await api.eval(`document.getElementById('snowman-card-canvas').toDataURL('image/png')`);
  await api.click('input[name="snowman-card-theme"][value="cozy"]');
  await delay(120);
  const cozyCard = await api.eval(`document.getElementById('snowman-card-canvas').toDataURL('image/png')`);
  assert.notEqual(cozyCard, baselineCard, 'switching card theme redraws the preview');
  await api.click('input[name="snowman-card-theme"][value="midnight"]');
  await delay(120);
  const midnightCard = await api.eval(`document.getElementById('snowman-card-canvas').toDataURL('image/png')`);
  assert.notEqual(midnightCard, cozyCard, 'each card theme has distinct art');
  await check('Theme radios redraw the card preview and update prefs', `(() => { const s = document.getElementById('snowman-studio'); return s._cardPrefs.theme === 'midnight' && document.querySelector('input[name="snowman-card-theme"]:checked').value === 'midnight'; })()`);
  checks.push('Three card themes render distinct previews');
  console.log('PASS Three card themes render distinct previews');

  await api.fill('#snowman-card-title-input', 'Mùa Noel bên nhau');
  await api.fill('#snowman-card-note-input', 'Cùng nhau đón Giáng sinh ấm áp dưới cực quang.');
  await delay(120);
  const editedCard = await api.eval(`document.getElementById('snowman-card-canvas').toDataURL('image/png')`);
  assert.notEqual(editedCard, midnightCard, 'editing card text redraws the preview');
  await api.eval(`(() => { const i = document.getElementById('snowman-card-title-input'); i.value = 'x'.repeat(120); i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await delay(80);
  assert.equal(await api.eval(`document.getElementById('snowman-studio')._cardPrefs.title.length`), 40, 'overlong title is clamped to 40 chars');
  await api.fill('#snowman-card-title-input', 'Mùa Noel bên nhau');
  await delay(120);
  await check('Title and note edits redraw the preview and clamp long input', `(() => { const p = document.getElementById('snowman-studio')._cardPrefs; return p.title === 'Mùa Noel bên nhau' && p.note.startsWith('Cùng nhau đón Giáng sinh') && document.getElementById('snowman-card-dialog').textContent.includes('1080'); })()`);

  // Save card: one increment per click, crystal unlocks.
  await api.click('#snowman-card-download');
  await api.until(`document.getElementById('snowman-card-status').textContent.includes('Đã lưu card')`, 8000);
  await api.until(`JSON.parse(localStorage.getItem('noel-snowman-stats-v1') || '{}').cards === 1`, 5000);
  await check('Saving a card downloads PNG, records one card and unlocks crystal', `(() => {
    const s = document.getElementById('snowman-studio');
    const stats = JSON.parse(localStorage.getItem('noel-snowman-stats-v1'));
    return stats.cards === 1 && s._progress.cards === 1
      && document.getElementById('snowman-unlock-summary').textContent.includes('15/17')
      && ${unlockedAttr('crystal')}.dataset.locked === 'false'
      && ${unlockedAttr('crystal')}.getAttribute('aria-disabled') === 'false'
      && ${unlockedAttr('letter')}.dataset.locked === 'true'
      && document.getElementById('snowman-card-download').getAttribute('aria-busy') === 'false';
  })()`, 5000);
  await delay(350);
  assert.equal(await api.eval(`JSON.parse(localStorage.getItem('noel-snowman-stats-v1')).cards`), 1, 'one save increments cards once');
  await check('Crystal extra can now be added to the snowman', `(async () => {
    const b = ${unlockedAttr('crystal')};
    b.click();
    await new Promise(r => setTimeout(r, 120));
    const s = document.getElementById('snowman-studio');
    return s.config.extras.includes('crystal') && b.getAttribute('aria-pressed') === 'true';
  })()`);

  await api.click('#snowman-card-download');
  await api.until(`JSON.parse(localStorage.getItem('noel-snowman-stats-v1') || '{}').cards === 2`, 8000);
  await check('A second card save adds one more card and unlocks the letter', `JSON.parse(localStorage.getItem('noel-snowman-stats-v1')).cards === 2 && document.getElementById('snowman-studio')._progress.cards === 2 && document.getElementById('snowman-unlock-summary').textContent.includes('16/17') && ${unlockedAttr('letter')}.dataset.locked === 'false' && ${unlockedAttr('gift-tower')}.dataset.locked === 'true'`);
  await api.until(`document.getElementById('snowman-card-download').getAttribute('aria-busy') === 'false'`, 5000);

  // Close, prefs persist, reopen restores them.
  await api.click('#snowman-card-close');
  await api.until(`document.getElementById('snowman-card-dialog').open === false`, 5000);
  await check('Closing the dialog restores focus to the card button and saves prefs', `(() => {
    const prefs = JSON.parse(localStorage.getItem('noel-snowman-card-v1') || '{}');
    return document.activeElement && document.activeElement.id === 'snowman-card'
      && document.getElementById('snowman-studio').dataset.cardOpen === undefined
      && prefs.title === 'Mùa Noel bên nhau' && prefs.theme === 'midnight' && prefs.note.startsWith('Cùng nhau đón Giáng sinh');
  })()`);
  await api.click('#snowman-card');
  await api.until(`document.getElementById('snowman-card-dialog').open === true && document.getElementById('snowman-studio')._cardImage !== null`, 10000);
  await check('Reopening the card dialog restores title, note and theme', `document.getElementById('snowman-card-title-input').value === 'Mùa Noel bên nhau' && document.getElementById('snowman-card-note-input').value.startsWith('Cùng nhau đón Giáng sinh') && document.querySelector('input[name="snowman-card-theme"]:checked').value === 'midnight'`);
  await api.key('Escape', 'Escape', 27);
  await api.until(`document.getElementById('snowman-card-dialog').open === false`, 5000);
  await check('Escape closes the card dialog and restores focus', `document.getElementById('snowman-card-dialog').open === false && document.activeElement && document.activeElement.id === 'snowman-card'`);

  // Card still renders with no engine / placeholder image.
  await api.eval(`(() => { const s = document.getElementById('snowman-studio'); s._savedEngine = s.engine; s.engine = null; })()`);
  await api.click('#snowman-card');
  await api.until(`document.getElementById('snowman-card-dialog').open === true`, 5000);
  await delay(350);
  await check('Card dialog draws a placeholder when the 3D engine is unavailable', `(() => {
    const s = document.getElementById('snowman-studio');
    const c = document.getElementById('snowman-card-canvas');
    return s._cardImage === null && c.toDataURL('image/png').length > 15000;
  })()`);
  await api.click('#snowman-card-close');
  await api.until(`document.getElementById('snowman-card-dialog').open === false`, 5000);
  await api.eval(`(() => { const s = document.getElementById('snowman-studio'); s.engine = s._savedEngine; delete s._savedEngine; })()`);

  // Blocked storage while saving a card: still counts in memory, no crash.
  await check('Blocked card stats still update in-session without losing the card', `(() => {
    const s = document.getElementById('snowman-studio');
    const proto = Storage.prototype;
    const original = proto.setItem;
    let result;
    try {
      proto.setItem = function () { throw new DOMException('blocked', 'SecurityError'); };
      result = s._recordCardCreated();
    } finally {
      proto.setItem = original;
    }
    return result.saved === false && result.cards === 3 && s._progress.cards === 3 && document.getElementById('snowman-unlock-summary').textContent.includes('17/17') && ${unlockedAttr('gift-tower')}.dataset.locked === 'false';
  })()`);
  await api.eval(`document.getElementById('snowman-studio')._refreshProgress()`);
  await check('In-memory card progress survives the next refresh', `document.getElementById('snowman-studio')._progress.cards === 3`);

  // Responsive dialog layouts.
  for (const [width, height] of [[390, 844], [844, 390]]) {
    await api.viewport(width, height, width < 600);
    await delay(180);
    await api.eval(`document.getElementById('snowman-card').scrollIntoView({ block: 'center', behavior: 'instant' })`);
    await api.click('#snowman-card');
    await api.until(`document.getElementById('snowman-card-dialog').open === true`, 5000);
    await delay(200);
    await check(`Card dialog fits ${width}×${height} with usable preview and download`, `(() => {
      const d = document.getElementById('snowman-card-dialog'), r = d.getBoundingClientRect();
      const c = document.getElementById('snowman-card-canvas').getBoundingClientRect();
      const close = document.getElementById('snowman-card-close').getBoundingClientRect();
      const dl = document.getElementById('snowman-card-download');
      dl.scrollIntoView({ block: 'center', behavior: 'instant' });
      const dr = dl.getBoundingClientRect();
      return r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1
        && document.documentElement.scrollWidth <= innerWidth + 1
        && c.width >= 150 && c.height > c.width
        && close.width >= 40 && close.left >= 0 && close.right <= innerWidth
        && dr.height >= 44 && dr.left >= 0 && dr.right <= innerWidth && dr.top >= 0 && dr.bottom <= innerHeight + 1;
    })()`, 6000);
    await api.shot(`${out}/snowman-card-${width}x${height}.png`);
    await api.click('#snowman-card-close');
    await api.until(`document.getElementById('snowman-card-dialog').open === false`, 5000);
  }
  await api.viewport(1440, 900);
  assert.deepEqual(api.errors, []);
  writeFileSync(`${out}/snowman-collection-report.json`, JSON.stringify({ complete: true, checks, initialParts }, null, 2));
  console.log(`PASS ${checks.length} snowman collection checks; no runtime exceptions`);
} finally {
  await api.close();
}
