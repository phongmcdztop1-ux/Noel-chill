import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { launch, delay } from './cdp.mjs';
import { openStudio } from './story.mjs';

mkdirSync('./artifacts', { recursive: true });
const api = await launch();
const checks = [];
const check = async (name, expression, timeout = 10000) => {
  const started = Date.now();
  let ok = false;
  while (Date.now() - started < timeout) {
    try { if (await api.eval(expression)) { ok = true; break; } } catch { /* UI đang vẽ */ }
    await delay(80);
  }
  assert.ok(ok, name);
  checks.push(name);
  console.log('PASS', name);
};

async function openCard() {
  await api.eval(`document.getElementById('decor-card-open').focus(); document.getElementById('decor-card-open').click()`);
  await api.until(`document.getElementById('tree-card-dialog')?.open && !!document.querySelector('#tree-card-canvas')?.dataset.serial`, 10000);
  await delay(160);
}

async function closeCard(method = 'escape') {
  if (method === 'escape') await api.key('Escape', 'Escape', 27);
  else await api.click('#tree-card-close');
  await api.until(`!document.getElementById('tree-card-dialog')?.open`, 6000);
  await delay(120);
}

try {
  await api.viewport(1440, 900);
  // The host OS may ask for reduced motion; this test verifies the default full
  // reveal animation explicitly, then checks data-motion=reduce below.
  await api.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await api.goto(process.env.NOEL_URL || 'http://127.0.0.1:8081/');
  await api.until('document.documentElement.dataset.appReady === "true"', 20000);
  await api.eval(`try { localStorage.removeItem('noel-tree-card-v1'); } catch {}`);
  // Đóng overlay winter nếu nó tự mở không mong muốn không xảy ra; mở studio từ phòng.
  await openStudio(api);

  await check('Studio exposes a 44px tree-card entry button in its footer', `(() => { const b = document.getElementById('decor-card-open'); const r = b.getBoundingClientRect(); return !!b && !b.disabled && r.width >= 44 && r.height >= 44 && b.getAttribute('aria-haspopup') === 'dialog'; })()`);
  const design = await api.eval(`document.getElementById('decor-tree-focus').dataset.design`);
  assert.ok(/^tree-v2~/.test(design), 'studio design should be exposed');
  await openCard();

  const initial = await api.eval(`(() => { const d = document.getElementById('tree-card-dialog'), c = document.getElementById('tree-card-canvas'), r = d.getBoundingClientRect(); return {
    open: d.open, theme: c.dataset.theme, serial: c.dataset.serial, score: +c.dataset.score, rank: c.dataset.rank,
    shape: c.dataset.shape, species: c.dataset.species, w: c.width, h: c.height,
    title: document.getElementById('tree-card-title-input').value, note: document.getElementById('tree-card-note-input').value,
    dialogTheme: d.dataset.theme, reveal: d.classList.contains('is-revealing'), animation: getComputedStyle(d.querySelector('.tree-card-frame')).animationName,
    dialogW: r.width, dialogH: r.height, dialogScroll: d.scrollWidth - d.clientWidth,
  }; })()`);
  assert.ok(initial.open && initial.w === 1080 && initial.h === 1350 && initial.theme === 'aurora' && /^NOEL-TREE-[0-9A-F]{6}$/.test(initial.serial), JSON.stringify(initial));
  assert.ok(initial.score >= 60 && initial.score <= 100 && 'SABCD'.includes(initial.rank) && initial.title.length > 0 && initial.note.length > 0, JSON.stringify(initial));
  assert.ok(initial.reveal && initial.animation !== 'none' && initial.dialogScroll <= 1, JSON.stringify(initial));
  checks.push('Card opens as a 1080×1350 polaroid with live score, rank, serial and sparkly reveal');
  console.log('PASS Card opens as a 1080×1350 polaroid with live score, rank, serial and sparkly reveal', JSON.stringify(initial));

  const digests = {};
  for (const theme of ['aurora', 'cocoa', 'midnight']) {
    await api.eval(`(() => { const r = document.querySelector('input[name="tree-card-theme"][value="${theme}"]'); r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    await api.until(`document.getElementById('tree-card-canvas').dataset.theme === '${theme}' && document.getElementById('tree-card-dialog').dataset.theme === '${theme}'`);
    digests[theme] = await api.eval(`(() => { const c = document.getElementById('tree-card-canvas'); const ctx = c.getContext('2d'); const d = ctx.getImageData(0, 0, 12, 12).data; let h = 0; for (let i = 0; i < d.length; i++) h = (h * 31 + d[i]) >>> 0; return h; })()`);
  }
  assert.equal(new Set(Object.values(digests)).size, 3, JSON.stringify(digests));
  checks.push('Three card themes repaint the canvas with distinct artwork');
  console.log('PASS Three card themes repaint the canvas with distinct artwork', JSON.stringify(digests));

  await api.fill('#tree-card-title-input', 'Cây của Linh <3');
  await api.fill('#tree-card-note-input', 'Mong bạn một mùa đông thật ấm, nhiều tiếng cười và luôn có Tiny bên cạnh.');
  await check('Editing title and note updates the live canvas label, score line and preferences', `(() => { const c = document.getElementById('tree-card-canvas'), s = JSON.parse(localStorage.getItem('noel-tree-card-v1') || '{}'); return c.getAttribute('aria-label').includes('Cây của Linh <3') && document.getElementById('tree-card-score').textContent.includes('Hạng') && s.title === 'Cây của Linh <3' && s.theme === 'midnight' && s.note.includes('mùa đông'); })()`);

  await closeCard('escape');
  await check('Escape closes the card and returns focus to the studio card button', `!document.getElementById('tree-card-dialog').open && document.activeElement.id === 'decor-card-open'`);
  await openCard();
  await check('Reopening remembers title, note and theme from localStorage', `document.getElementById('tree-card-title-input').value === 'Cây của Linh <3' && document.getElementById('tree-card-note-input').value.includes('mùa đông') && document.querySelector('input[name="tree-card-theme"][value="midnight"]').checked && document.getElementById('tree-card-canvas').dataset.theme === 'midnight'`);

  // Copy success path.
  await api.eval(`(() => {
    window.__clipCalls = [];
    window.__origClipItem = window.ClipboardItem;
    if (typeof window.ClipboardItem !== 'function') window.ClipboardItem = class { constructor(data) { this.data = data; } };
    window.__origClipWrite = navigator.clipboard && navigator.clipboard.write;
    try { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { write: async items => { window.__clipCalls.push(items); } } }); } catch { navigator.clipboard.write = async items => { window.__clipCalls.push(items); }; }
  })()`);
  await api.click('#tree-card-copy');
  await check('Copy image writes a PNG ClipboardItem and reports success honestly', `(async () => {
    const s = document.getElementById('tree-card-status'), b = document.getElementById('tree-card-copy'), item = window.__clipCalls[0]?.[0];
    const blob = item?.data?.['image/png'] || (item?.getType ? await item.getType('image/png') : null);
    const bytes = blob ? new Uint8Array(await blob.arrayBuffer()) : [];
    return window.__clipCalls.length === 1 && blob instanceof Blob && bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71 && s.textContent.includes('Đã sao chép ảnh') && s.dataset.tone === 'success' && b.getAttribute('aria-busy') !== 'true' && !b.disabled;
  })()`);

  // Copy fallback: clipboard blocked -> PNG download, no false success.
  await api.eval(`(() => {
    window.__downloads = [];
    window.__origAnchorClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { window.__downloads.push({ name: this.download, href: this.href }); };
    try { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { write: async () => { throw new Error('blocked'); } } }); } catch { navigator.clipboard.write = async () => { throw new Error('blocked'); }; }
  })()`);
  await api.click('#tree-card-copy');
  await check('Blocked clipboard falls back to a PNG download with an honest fallback message', `(() => { const s = document.getElementById('tree-card-status'); return window.__downloads.length === 1 && /\\.png$/.test(window.__downloads[0].name) && s.textContent.includes('Đã tải PNG') && s.dataset.tone === 'fallback'; })()`);

  await api.click('#tree-card-download');
  await check('Save PNG downloads card-…-noel.png and reports completion', `(() => { const s = document.getElementById('tree-card-status'); return window.__downloads.length === 2 && window.__downloads[1].name.startsWith('card-') && window.__downloads[1].name.endsWith('-noel.png') && s.textContent.includes('Đã tải ảnh card') && s.dataset.tone === 'success'; })()`);
  await api.eval(`(() => { HTMLAnchorElement.prototype.click = window.__origAnchorClick; if (window.__origClipItem === undefined) delete window.ClipboardItem; else window.ClipboardItem = window.__origClipItem; try { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { write: window.__origClipWrite } }); } catch {} })()`);

  // Reduced motion suppresses reveal animations.
  await api.eval(`document.documentElement.dataset.motion = 'reduce'`);
  await closeCard('button');
  await openCard();
  await check('Reduced motion disables card reveal animations while preserving content', `(() => { const d = document.getElementById('tree-card-dialog'); return getComputedStyle(d.querySelector('.tree-card-frame')).animationName === 'none' && getComputedStyle(d.querySelector('.tree-card-sparkles')).display === 'none' && !!document.getElementById('tree-card-canvas').dataset.serial; })()`);
  await api.eval(`document.documentElement.dataset.motion = 'full'`);

  for (const [w, h] of [[390, 844], [844, 390], [320, 568]]) {
    await api.viewport(w, h, w < 500);
    await closeCard('button');
    await openCard();
    // Measure the settled card, not a mid-reveal scaled frame.
    await api.until(`!document.getElementById('tree-card-dialog')?.classList.contains('is-revealing')`, 4000);
    const fit = await api.eval(`(() => { const d = document.getElementById('tree-card-dialog'), r = d.getBoundingClientRect(), c = document.getElementById('tree-card-close').getBoundingClientRect(), b = document.getElementById('tree-card-download').getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, iw: innerWidth, ih: innerHeight, scroll: d.scrollWidth - d.clientWidth, close: c.width >= 44 && c.height >= 44, buttonBottom: b.bottom, canvas: document.getElementById('tree-card-canvas').getBoundingClientRect().width, sw: document.documentElement.scrollWidth }; })()`);
    assert.ok(fit.left >= -1 && fit.right <= fit.iw + 1 && fit.top >= -1 && fit.bottom <= fit.ih + 1 && fit.scroll <= 1 && fit.close && fit.sw <= fit.iw, `${w}x${h}: ${JSON.stringify(fit)}`);
    assert.ok(fit.canvas >= 100, `${w}x${h} canvas too small: ${JSON.stringify(fit)}`);
    checks.push(`Tree card fits ${w}×${h} with a 44px close button and readable preview`);
    console.log(`PASS Tree card fits ${w}×${h} with a 44px close button and readable preview`, JSON.stringify(fit));
    await api.shot(`./artifacts/tree-card-${w}x${h}.png`);
  }
  await api.viewport(1440, 900, false);
  await openCard();
  await api.shot('./artifacts/tree-card-1440.png');
  assert.deepEqual(api.errors, []);
  writeFileSync('./artifacts/tree-card-report.json', JSON.stringify({ complete: true, checks, initial, digests }, null, 2));
  console.log(`PASS ${checks.length} tree-card checks; no runtime exceptions`);
} finally {
  await api.close();
}
