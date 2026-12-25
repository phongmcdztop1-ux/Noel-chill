import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { launch, delay } from './cdp.mjs';
import { finishStory } from './story.mjs';

const api = await launch();
const report = { checks: [], failures: [], layouts: [], resize: [], intro: [], treeRotation: [], lyrics: [] };
const ok = (name, value) => {
  if (value) {
    report.checks.push(name);
    console.log('PASS', name);
  } else {
    report.failures.push(name);
    console.error('FAIL', name);
  }
};
const motion = async reduce => {
  await api.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }] });
  try {
    await api.eval(`document.documentElement.dataset.motion='${reduce ? 'reduce' : 'full'}';try{localStorage.setItem('noel-motion-v1','${reduce ? 'reduce' : 'full'}')}catch{}`);
  } catch { /* before first navigation */ }
};

// The room is now a three-zone composition: reading nook (window, shelf,
// fireplace, armchair, Tiny, polaroid) | 3D tree on its rug | music player.
// Desktop and short landscape place the player beside the stage; tablet and
// mobile stack a full-width player strip above the stage and the page scrolls.
function geometry() {
  const bounds = selector => {
    const el = document.querySelector(selector);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom };
  };
  const content = document.querySelector('.room-content');
  const selectors = ['.scene-room>.site-header', '.room-heading', '.room-heading h1', '.room-content', '.room-composition', '.room-art', '.room-scenery', '.room-nook', '.tree-scene', '.tree-viewport',
    '.tree-canvas', '.window-scene', '.window-scene img', '.fireplace-scene', '.fireplace-scene img', '.room-companion', '.room-companion .tiny-robot',
    '.record-dock', '.record-stage', '.record-portrait', '.music-card', '.music-identity', '#audio-status', '.music-transport', '.lyrics-viewport', '#current-lyric',
    '.room-wall', '.room-quest', '.room-footer', '#decor-room-open', '#decor-open', '#open-outdoor', '#personalize-button', '#back-button', '#play-button', '.tree-rotation-toggle',
    ...Array.from({ length: 6 }, (_, i) => `#tree-gift-${i}`), ...Array.from({ length: 6 }, (_, i) => `#tree-gift-art-${i}`)];
  const boxes = Object.fromEntries(selectors.map(s => [s, bounds(s)]));
  // Each main control must be reachable and not visually covered. Elements are
  // scrolled into view (mobile scrolls by design) before hit testing, and the
  // page is returned to the top so later measurements stay deterministic.
  const controls = [...document.querySelectorAll('.tree-gift,.tree-rotation-toggle,#play-button,#decor-open,#decor-room-open,#open-outdoor,#personalize-button,#back-button')];
  const paintedControls = controls.map(e => {
    e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    const r = e.getBoundingClientRect();
    const covered = [];
    for (const x of [.25, .5, .75]) for (const y of [.25, .5, .75]) {
      const top = document.elementFromPoint(r.x + r.width * x, r.y + r.height * y);
      if (e !== top && !e.contains(top)) covered.push({ x, y, by: top?.id || top?.getAttribute('class') || top?.tagName });
    }
    return { id: e.id || e.getAttribute('class'), width: r.width, height: r.height, painted: r.width > 0 && r.height > 0 && covered.length === 0, covered };
  });
  // Scroll the portrait into view for hit testing on tall mobile layouts,
  // then restore the top of the page for deterministic later measurements.
  window.scrollTo(0, 0);
  const layer = document.createElement('style');
  layer.textContent = '.record-portrait{pointer-events:auto!important}';
  document.head.append(layer);
  const portrait = document.querySelector('.record-portrait');
  portrait.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
  const portraitRect = portrait.getBoundingClientRect();
  const portraitVisible = [.2, .5, .8].every(x => [.2, .5, .8].every(y =>
    document.elementFromPoint(portraitRect.x + portraitRect.width * x, portraitRect.y + portraitRect.height * y) === portrait));
  layer.remove();
  window.scrollTo(0, 0);
  return {
    viewport: [innerWidth, innerHeight],
    doc: { sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, cw: document.documentElement.clientWidth, ch: document.documentElement.clientHeight },
    content: { x: content.getBoundingClientRect().x, width: content.getBoundingClientRect().width, clientWidth: content.clientWidth, scrollWidth: content.scrollWidth },
    boxes,
    controls: paintedControls,
    portraitVisible,
    tinyNote: !!document.querySelector('.tiny-room-note'),
    wall: { opacity: +getComputedStyle(document.querySelector('.room-wall')).opacity, background: getComputedStyle(document.querySelector('.room-wall')).backgroundImage },
    portrait: { loaded: portrait.complete && portrait.naturalWidth > 0, naturalWidth: portrait.naturalWidth, naturalHeight: portrait.naturalHeight },
    images: [...document.querySelectorAll('#room img')].map(e => ({ source: e.currentSrc, loaded: e.complete && e.naturalWidth > 0 })),
  };
}

function disjoint(a, b) {
  return a.right <= b.x + 1 || b.right <= a.x + 1 || a.bottom <= b.y + 1 || b.bottom <= a.y + 1;
}
function inside(child, parent, tolerance = 2) {
  return child.x >= parent.x - tolerance && child.right <= parent.right + tolerance
    && child.y >= parent.y - tolerance && child.bottom <= parent.bottom + tolerance;
}
function near(a, b, tolerance = 1.5) { return Math.abs(a - b) <= tolerance; }
// Desktop (>=1100px) and short landscape (height <=520px, wider than tall) place
// the player beside the stage; everything narrower stacks it above.
function isRow(width, height) { return width >= 1100 || (width > height && height <= 520); }
const settledSource = `(() => {
  const c = document.querySelector('.tree-canvas');
  if (!c) return false;
  const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  if (innerWidth !== __W || innerHeight !== __H) return false;
  if (c.width !== Math.max(1, Math.round(r.width * d)) || c.height !== Math.max(1, Math.round(r.height * d))) return false;
  const vp = document.querySelector('.tree-viewport').getBoundingClientRect();
  if (vp.width < 20 || vp.height < 20) return false;
  return [...document.querySelectorAll('.tree-gift')].every(g => {
    const b = g.getBoundingClientRect();
    return b.width > 0 && b.height > 0 && b.left >= vp.left - 1 && b.right <= vp.right + 1 && b.top >= vp.top - 1 && b.bottom <= vp.bottom + 1;
  });
})()`;

async function settle(width, height) {
  // Wait through ResizeObserver + a rendered frame before measuring moved gifts.
  // Under software rendering a frame can take close to a second, so poll the
  // renderer's own settled state instead of relying on a fixed timeout.
  const ready = settledSource.replace('__W', String(width)).replace('__H', String(height));
  try { await api.until(ready, 12000); } catch { /* measured below and reported as a failure */ }
  await api.eval('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
}

async function checkLayout(width, height, label = `${width}×${height}`) {
  await api.viewport(width, height, width < 600);
  await settle(width, height);
  const sample = await api.run(geometry);
  report.current = { label, sample };
  const b = sample.boxes, vp = b['.tree-viewport'], canvas = b['.tree-canvas'], art = b['.room-art'], card = b['.music-card'];
  const comp = b['.room-composition'], footer = b['.room-footer'];
  const header = b['.scene-room>.site-header'], heading = b['.room-heading'], nook = b['.room-nook'], tree = b['.tree-scene'];
  const giftButtons = Array.from({ length: 6 }, (_, i) => b[`#tree-gift-${i}`]);
  const giftArt = Array.from({ length: 6 }, (_, i) => b[`#tree-gift-art-${i}`]);
  const row = isRow(width, height);
  // Tablet strip (700–1099px, not short landscape): the player is one
  // horizontal row, so lyrics, transport and identity sit side by side and the
  // card grows vertically instead of stacking transport under the lyrics.
  const tabletStrip = !row && width >= 700;

  ok(`No horizontal overflow or clipped content at ${label}`,
    sample.doc.sw <= sample.doc.cw + 1 && sample.doc.cw <= width + 1
    && ['.scene-room>.site-header', '.room-heading', '.room-heading h1', '.room-composition', '.room-art', '.room-scenery', '.room-nook', '.tree-scene',
      '.tree-viewport', '.tree-canvas', '.window-scene', '.fireplace-scene', '.room-companion', '.record-dock', '.record-portrait', '.music-card',
      '.music-identity', '#audio-status', '.music-transport', '.lyrics-viewport', '#current-lyric', '.room-quest', '#open-outdoor', '.room-footer',
      '#decor-room-open', '#decor-open', '#personalize-button', '#back-button', '#play-button', '.tree-rotation-toggle'].every(s => {
        const r = b[s];
        return r && r.width > 0 && r.height > 0 && r.x >= -1 && r.right <= sample.doc.cw + 1;
      })
    && [...giftButtons, ...giftArt].every(r => r && r.x >= -1 && r.right <= sample.doc.cw + 1));

  ok(`Header, stage and footer stack without overlap, with no Tiny note bar, at ${label}`,
    heading.y >= header.bottom - 1 && comp.y >= heading.bottom - 1 && comp.bottom <= footer.y + 1
    && footer.bottom <= sample.doc.sh + 1 && !sample.tinyNote);

  if (row) {
    ok(`Player sits beside the stage without overlapping it at ${label}`,
      card.x >= art.right - 1 && card.y >= art.y - 1 && card.bottom <= art.bottom + 1 && disjoint(card, art));
  } else {
    ok(`Player sits above the stage as a full-width strip at ${label}`,
      card.bottom <= art.y + 1 && near(card.x, art.x, 2) && near(card.width, art.width, 2) && disjoint(card, art));
  }

  ok(`Reading nook and tree share the stage side by side at ${label}`,
    nook.right <= tree.x + 1 && nook.x >= art.x - 1 && nook.right <= art.right + 1 && nook.y >= art.y - 1 && nook.bottom <= art.bottom + 1
    && tree.x >= art.x - 1 && tree.right <= art.right + 1 && tree.y >= art.y - 1 && tree.bottom <= art.bottom + 1
    && vp.x >= tree.x - 1 && vp.right <= tree.right + 1 && vp.bottom <= tree.bottom + 1
    && canvas.x >= vp.x - 1 && canvas.right <= vp.right + 1 && canvas.y >= vp.y - 1 && canvas.bottom <= vp.bottom + 1
    && Math.abs(canvas.width / canvas.height - 440 / 600) < .02);

  ok(`Window, fireplace, polaroid and Tiny sit inside the nook with loaded artwork at ${label}`,
    sample.images.every(image => image.loaded) && sample.portrait.loaded && sample.portrait.naturalWidth === 290 && sample.portrait.naturalHeight === 283
    && ['.window-scene', '.fireplace-scene', '.record-dock', '.room-companion', '.record-portrait', '#open-outdoor'].every(s => inside(b[s], nook, 8))
    && b['.window-scene img'].width > 0 && b['.fireplace-scene img'].width > 0
    && disjoint(b['.window-scene'], b['.fireplace-scene']) && disjoint(b['.window-scene'], vp) && disjoint(b['.fireplace-scene'], vp)
    && sample.portraitVisible && Math.abs(b['.record-portrait'].width / b['.record-portrait'].height - 290 / 283) < .12);

  const playerBoxesOk = inside(b['.music-identity'], card, 2) && inside(b['.music-transport'], card, 2) && inside(b['.lyrics-viewport'], card, 2) && inside(b['#current-lyric'], card, 2);
  ok(`Lyrics, identity and transport stay inside the player without covering each other at ${label}`,
    playerBoxesOk && (tabletStrip
      ? b['.music-identity'].right <= b['.lyrics-viewport'].x + 1 && b['.lyrics-viewport'].right <= b['.music-transport'].x + 1
      : b['.lyrics-viewport'].bottom <= b['.music-transport'].y + 1
        && b['#current-lyric'].y >= b['.lyrics-viewport'].y - 1 && b['#current-lyric'].bottom <= b['.music-transport'].y + 1));

  const mainControls = sample.controls.filter(c => c.id !== 'back-button');
  const back = sample.controls.find(c => c.id === 'back-button');
  ok(`Main controls are 44px targets and hit-testable at ${label}`,
    mainControls.length === 12 && mainControls.every(c => c.painted && c.width >= 44 && c.height >= 44));
  ok(`Back control stays reachable and hit-testable at ${label}`, !!back && back.painted && back.width >= 44 && back.height >= 32);

  ok(`Six gift boxes stay inside the tree stage, apart, on branches and 44px at ${label}`,
    giftButtons.every(g => g.x >= vp.x - 1 && g.right <= vp.right + 1 && g.y >= vp.y - 1 && g.bottom <= vp.bottom + 1 && g.width >= 44 && g.height >= 44)
    && giftButtons.every((a, i) => giftButtons.slice(i + 1).every(c => disjoint(a, c)))
    && giftArt.every(g => g.x + g.width / 2 >= canvas.x - 1 && g.x + g.width / 2 <= canvas.right + 1 && g.y >= canvas.y - 1 && g.y <= canvas.bottom + 1)
    && Math.max(...giftArt.map(g => g.y)) - Math.min(...giftArt.map(g => g.y)) >= 25);

  ok(`Brick wall fills the room behind the stage at ${label}`,
    sample.wall.opacity >= .7 && sample.wall.background.includes('warm-brick-wall.svg')
    && b['.room-wall'].x <= 1 && b['.room-wall'].right >= sample.doc.cw - 1 && b['.room-wall'].height >= height * .6);

  if (label === '1440×900') {
    ok('Desktop three-zone composition fits above the fold without scrolling',
      comp.y >= 0 && comp.bottom <= height + 1 && card.width <= 361 && card.height >= 370 && card.width * card.height <= width * height * .2);
    ok('Desktop reading nook, tree and player read left to right',
      nook.x < tree.x && tree.right < card.x && b['.window-scene'].x < b['.fireplace-scene'].x);
  }
  if (label === '2560×1440') {
    ok('Ultra-wide desktop centres a capped room column instead of stretching it',
      sample.content.width <= 1601 && near(b['.room-content'].x, (width - b['.room-content'].width) / 2, 2));
  }
  if ((label === '390×844' || label === '320×568') && !row) {
    ok(`Mobile flow scrolls vertically so the whole room is reachable at ${label}`,
      sample.doc.sh > height && b['.room-heading h1'].y >= 0 && footer.bottom <= sample.doc.sh + 1 && back.painted);
  }
  report.layouts.push({ label, row, sample });
  if (['390×844', '768×1024', '1440×900', '2560×1440'].includes(label)) {
    await api.shot(`artifacts/fit-room-${width}.png`);
  }
}

try {
  mkdirSync('artifacts', { recursive: true });
  await api.viewport(1440, 900);
  await api.goto(process.env.NOEL_URL || 'http://127.0.0.1:8081/');
  await api.until('document.documentElement?.dataset.appReady === "true"');
  await motion(true);
  for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1440, 900], [844, 390]]) {
    await api.viewport(width, height, width < 600);
    await api.eval('document.fonts.ready');
    const intro = await api.eval('({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight})');
    report.intro.push({ scene: 'story', ...intro });
    ok(`Intro story fits without scrolling at ${width}×${height}`, intro.scrollWidth <= width + 1 && intro.scrollHeight <= height + 1);
  }
  await api.eval('document.getElementById("intro").focus()');
  await finishStory(api);
  await api.until('!!document.getElementById("open-gift")');
  for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1440, 900], [844, 390]]) {
    await api.viewport(width, height, width < 600);
    const intro = await api.eval('(()=>{const r=document.getElementById("open-gift").getBoundingClientRect();return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,gift:{y:r.y,bottom:r.bottom}}})()');
    report.intro.push({ scene: 'hold', ...intro });
    ok(`Intro hold fits without scrolling at ${width}×${height}`, intro.scrollWidth <= width + 1 && intro.scrollHeight <= height + 1 && intro.gift.y >= 0 && intro.gift.bottom <= height);
  }
  await api.viewport(1440, 900);
  await api.eval('document.getElementById("open-gift").focus()');
  await api.keydown(' ', 'Space', 32); await delay(1750); await api.keyup(' ', 'Space', 32);
  await api.until('!!document.getElementById("room")');
  await api.eval('document.fonts.ready');

  for (const [width, height] of [[320, 568], [360, 800], [390, 844], [600, 900], [760, 900], [768, 1024],
    [991, 900], [992, 900], [1000, 900], [1024, 768], [1280, 720], [1440, 900], [1920, 1080],
    [2560, 1440], [844, 390], [2560, 720], [1920, 600], [1440, 501], [1920, 390], [667, 375]]) await checkLayout(width, height);

  for (const [width, height] of [[390, 844], [768, 1024], [1440, 900], [844, 390], [320, 568]]) {
    await api.viewport(width, height, width < 600);
    await settle(width, height);
    await api.eval('document.getElementById("tree-focus").focus()');
    await api.eval('window.__frames=+document.querySelector(".tree-canvas").dataset.frames');
    await api.key('Home', 'Home', 36);
    await api.until('+document.querySelector(".tree-canvas").dataset.frames > window.__frames', 8000).catch(() => {});
    for (let angle = 0; angle < 8; angle++) {
      await api.eval('window.__frames=+document.querySelector(".tree-canvas").dataset.frames');
      for (let step = 0; step < 5; step++) await api.key('ArrowRight', 'ArrowRight', 39);
      await api.key(angle % 2 ? 'ArrowUp' : 'ArrowDown', angle % 2 ? 'ArrowUp' : 'ArrowDown', angle % 2 ? 38 : 40);
      await api.until('+document.querySelector(".tree-canvas").dataset.frames > window.__frames', 8000).catch(() => {});
      const sample = await api.run(geometry);
      const gifts = Array.from({ length: 6 }, (_, i) => sample.boxes[`#tree-gift-${i}`]);
      const tree = sample.boxes['.tree-canvas'], stage = sample.boxes['.tree-viewport'];
      report.treeRotation.push({ viewport: [width, height], yaw: await api.eval('+document.getElementById("tree-focus").dataset.yaw'),
        separate: gifts.every((a, i) => gifts.slice(i + 1).every(b => disjoint(a, b))),
        attached: gifts.every(g => g.x >= stage.x - 1 && g.right <= stage.right + 1 && g.y >= stage.y - 1 && g.bottom <= stage.bottom + 1)
          && Array.from({ length: 6 }, (_, i) => sample.boxes[`#tree-gift-art-${i}`]).every(g => g.x + g.width / 2 >= tree.x - 1 && g.x + g.width / 2 <= tree.right + 1 && g.y >= tree.y - 1 && g.y <= tree.bottom + 1),
        covered: sample.controls.filter(c => c.id.startsWith('tree-gift-') && !c.painted).map(c => c.id),
        painted: sample.controls.filter(c => c.id.startsWith('tree-gift-')).every(c => c.painted) });
    }
  }
  ok('Small and large trees keep six separate gift boxes branch-anchored and touch locators on-screen while rotating',
    report.treeRotation.length === 40 && report.treeRotation.every(s => s.separate && s.attached && s.painted));

  // Resize the same page in both directions; catching fixed caps needs a fixed height.
  for (const width of [320, 390, 600, 768, 992, 1024, 1280, 1440, 1920, 2560]) {
    await api.viewport(width, 900, width < 600);
    await delay(50);
    const sample = await api.run(geometry);
    report.resize.push({ width, record: sample.boxes['.record-stage'].width, portrait: sample.portraitVisible });
  }
  // Each layout regime (mobile column, tablet strip, desktop three zones)
  // sizes the nook from its own column; the polaroid must grow with the width
  // inside a regime, step down at the tablet->desktop column change, and never
  // exceed the stage cap needed for the full portrait.
  const regime = w => w < 700 ? 'mobile' : w < 1100 ? 'tablet' : 'desktop';
  ok('Polaroid record scales within each layout regime and respects the height needed for the full portrait',
    report.resize.every((sample, i, all) => !i || regime(sample.width) !== regime(all[i - 1].width) || sample.record >= all[i - 1].record - 1)
    && report.resize.every((sample, i, all) => !i || !(regime(all[i - 1].width) === 'tablet' && regime(sample.width) === 'desktop') || sample.record <= all[i - 1].record + 1)
    && report.resize.at(-1).record > report.resize[0].record * 1.5
    && Math.max(...report.resize.map(sample => sample.record)) <= 120);
  for (const sample of [...report.resize].reverse()) {
    await api.viewport(sample.width, 900, sample.width < 600);
    await delay(80);
    const current = await api.run(geometry);
    const diff = Math.abs(current.boxes['.record-stage'].width - sample.record);
    assert.ok(diff < 1, `Restoring ${sample.width}px width keeps the polaroid at ${sample.record}px (measured ${current.boxes['.record-stage'].width}px)`);
    assert.ok(await api.run(() => {
      const style = document.createElement('style');
      style.textContent = '.record-portrait{pointer-events:auto!important}';
      document.head.append(style);
      try {
        const portrait = document.querySelector('.record-portrait'), r = portrait.getBoundingClientRect();
        return [.2, .5, .8].every(x => [.2, .5, .8].every(y => document.elementFromPoint(r.x + r.width * x, r.y + r.height * y) === portrait));
      } finally { style.remove(); }
    }));
  }
  ok('Shrinking the same window restores layout without a reload', true);

  // 200% text on a phone: nothing may overflow horizontally once layout settles.
  await api.viewport(390, 844, true);
  await api.eval('document.documentElement.style.fontSize="32px"');
  await settle(390, 844);
  const zoomed = await api.run(geometry);
  const zoomedContent = zoomed.content;
  ok('200% text on mobile has no horizontal overflow', zoomed.doc.sw <= 390 + 1 && zoomedContent.scrollWidth <= zoomedContent.clientWidth + 1
    && ['.room-heading h1', '.room-quest', '.room-footer', '.music-card', '.music-transport', '.tree-viewport', '.tree-canvas', '#open-outdoor', '#back-button', '#decor-open', '#decor-room-open', '#personalize-button']
      .every(s => zoomed.boxes[s] && zoomed.boxes[s].x >= -1 && zoomed.boxes[s].right <= 390 + 1)
    && [...Array.from({ length: 6 }, (_, i) => zoomed.boxes[`#tree-gift-${i}`])].every(g => g.x >= zoomed.boxes['.tree-viewport'].x - 1 && g.right <= zoomed.boxes['.tree-viewport'].right + 1));
  await api.shot('artifacts/fit-room-390-text-200.png');
  await api.eval('document.documentElement.style.fontSize=""');
  await api.viewport(1440, 900);
  await settle(1440, 900);

  const longest = [...readFileSync('src/model/lyrics.rs', 'utf8').matchAll(/time:\s*([0-9.]+),\s*text:\s*"([^"]*)"/g)]
    .map(m => ({ time: +m[1], text: m[2] })).sort((a, b) => b.text.length - a.text.length).slice(0, 5);
  await api.eval('document.getElementById("audio").pause()');
  for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [844, 390], [1440, 501], [1440, 900], [2560, 1440]]) {
    await api.viewport(width, height, width < 600);
    await settle(width, height);
    const samples = [];
    const strip = !isRow(width, height) && width >= 700;
    for (const line of longest) {
      await api.run(time => document.getElementById('audio').currentTime = time, line.time + .05);
      await api.until(`document.getElementById("current-lyric").textContent === ${JSON.stringify(line.text)}`);
      const { boxes: b } = await api.run(geometry);
      const lyric = b['#current-lyric'], view = b['.lyrics-viewport'], transport = b['.music-transport'];
      const visible = lyric.x >= view.x - 1 && lyric.right <= view.right + 1 && lyric.y >= view.y - 2 && lyric.bottom <= view.bottom + 2
        && lyric.y >= 0 && lyric.bottom <= height + 1;
      const separated = strip
        ? b['.music-identity'].right <= view.x + 1 && view.right <= transport.x + 1
        : view.bottom <= transport.y + 1 && transport.y - view.bottom < 24;
      samples.push({ text: line.text, lyric, viewport: view, transport, fits: visible && separated });
    }
    report.lyrics.push({ viewport: [width, height], samples });
    ok(`Five longest default lyrics fit without covering the controls at ${width}×${height}`, samples.length === 5 && samples.every(s => s.fits));
  }
  await api.viewport(1440, 900);
  await settle(1440, 900);
  await api.eval('document.getElementById("audio").pause()');
  await motion(false);
  // A software/busy GPU can stall the first compositor frame for several seconds.
  await api.until('document.querySelector(".vinyl-record").getAnimations().some(a => !a.pending && a.currentTime > 0)', 15000);
  const first = await api.eval('getComputedStyle(document.querySelector(".vinyl-record")).transform');
  await api.run(value => window.recordTransform = value, first);
  await api.until('getComputedStyle(document.querySelector(".vinyl-record")).transform !== window.recordTransform');
  ok('Record still spins when audio is paused', await api.eval('document.getElementById("audio").paused'));
  await motion(true);
  await api.until('getComputedStyle(document.querySelector(".vinyl-record")).animationName === "none"');
  ok('Reduced motion stops the record', true);
  await api.click('#open-music-settings');
  await api.until('document.getElementById("music-settings-dialog").open');
  ok('Music options remain available in their dialog', await api.eval('!!document.getElementById("audio-volume") && !!document.getElementById("import-lyrics")'));
  await api.key('Escape', 'Escape', 27);
  await api.until('!document.getElementById("music-settings-dialog").open');
  ok('Closing music options restores focus', await api.eval('document.activeElement.id === "open-music-settings"'));
  await api.send('Network.setBlockedURLs', { urls: ['*/assets/character.png*'] });
  await api.send('Network.setCacheDisabled', { cacheDisabled: true });
  await api.eval('document.querySelector(".record-portrait").src="./assets/character.png?retry-test"');
  await api.until('document.querySelector(".record-portrait").currentSrc.endsWith("character-original.png") && document.querySelector(".record-portrait").complete && document.querySelector(".record-portrait").naturalWidth === 290');
  ok('Unavailable portrait recovers with the original local image', await api.run(() => {
    const style = document.createElement('style');
    style.textContent = '.record-portrait{pointer-events:auto!important}';
    document.head.append(style);
    try {
      const portrait = document.querySelector('.record-portrait'), r = portrait.getBoundingClientRect();
      return [.2, .5, .8].every(x => [.2, .5, .8].every(y => document.elementFromPoint(r.x + r.width * x, r.y + r.height * y) === portrait));
    } finally { style.remove(); }
  }));
  await api.send('Network.setBlockedURLs', { urls: [] });
  await api.click('#tree-gift-0');
  await api.until('document.getElementById("wish-dialog").open');
  ok('Resizing preserves gift interaction', true);
  await api.key('Escape', 'Escape', 27);
  await api.until('!document.getElementById("wish-dialog").open');
  await api.click('#back-button');
  await api.until('!!document.getElementById("intro")');
  ok('Returning to intro removes the room layout', await api.eval('!document.querySelector(".record-dock,.room-content,.room-composition")'));
  ok('No uncaught browser errors', api.errors.length === 0);
  assert.equal(report.failures.length, 0, report.failures.join('\n'));
  report.complete = true;
} catch (error) {
  report.failure = error.stack;
  console.error(error);
  try { await api.shot('artifacts/responsive-failure.png'); } catch {}
  process.exitCode = 1;
} finally {
  report.errors = api.errors;
  writeFileSync('artifacts/responsive-report.json', JSON.stringify(report, null, 2));
  await api.close();
}
