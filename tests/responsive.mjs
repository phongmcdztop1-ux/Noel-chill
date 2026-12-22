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
const motion = reduce => api.send('Emulation.setEmulatedMedia', {
  features: [{ name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }],
});

function geometry() {
  const bounds = selector => {
    const r = document.querySelector(selector).getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom };
  };
  const content = document.querySelector('.room-content');
  const selectors = ['.scene-room>.site-header', '.room-content', '.room-heading', '.room-heading h1', '.room-composition', '.room-wall', '.music-card', '.music-identity', '#audio-status', '.music-transport',
    '.lyrics-viewport', '#current-lyric', '.album-cover', '.room-art', '.room-nook', '.tree-viewport',
    '.tree-canvas', '.window-scene', '.window-scene img', '.fireplace-scene', '.fireplace-scene img',
    '.room-companion', '.room-companion .tiny-robot', '.record-dock', '.record-stage', '.record-portrait',
    '.room-footer', '#decor-open', '#personalize-button', '#back-button',
    ...Array.from({ length: 6 }, (_, i) => `#tree-gift-${i}`), ...Array.from({ length: 6 }, (_, i) => `#tree-gift-art-${i}`)];
  const controls = [...document.querySelectorAll('.tree-gift,.tree-rotation-toggle,#play-button,#open-music-settings,#decor-open,#personalize-button,#back-button')];
  const portrait = document.querySelector('.record-portrait');
  // Include the decorative layers in hit testing to catch visually covered controls.
  const style = document.createElement('style');
  style.textContent = '.vinyl-record,.record-portrait,.window-scene img,.fireplace-scene img{pointer-events:auto!important}';
  document.head.append(style);
  const paintedControls = controls.map(e => {
    const r = e.getBoundingClientRect();
    const covered = [];
    for (const x of [.25, .5, .75]) for (const y of [.25, .5, .75]) {
      const top = document.elementFromPoint(r.x + r.width * x, r.y + r.height * y);
      if (e !== top && !e.contains(top)) covered.push({ x, y, by: top?.id || top?.getAttribute('class') || top?.tagName });
    }
    return { id: e.id || e.className, width: r.width, height: r.height, painted: covered.length === 0, covered };
  });
  const sceneryVisible = ['.window-scene img', '.fireplace-scene img'].every(selector => {
    const image = document.querySelector(selector), r = image.getBoundingClientRect();
    return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === image;
  });
  style.remove();
  return {
    viewport: [innerWidth, innerHeight],
    boxes: Object.fromEntries(selectors.map(s => [s, bounds(s)])),
    overflow: {
      document: document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1,
      room: content.scrollWidth > content.clientWidth + 1 || content.scrollHeight > content.clientHeight + 1,
      player: document.querySelector('.music-card').scrollHeight > document.querySelector('.music-card').clientHeight + 2,
    },
    controls: paintedControls,
    sceneryVisible,
    wall: { opacity: +getComputedStyle(document.querySelector('.room-wall')).opacity,
      background: getComputedStyle(document.querySelector('.room-wall')).backgroundImage },
    portrait: { loaded: portrait.complete && portrait.naturalWidth > 0, naturalWidth: portrait.naturalWidth,
      naturalHeight: portrait.naturalHeight, source: portrait.currentSrc },
    images: [...document.querySelectorAll('#room img')].map(e => ({source: e.currentSrc, loaded:e.complete && e.naturalWidth > 0})),
    scrollTop: content.scrollTop,
  };
}

// Hit testing temporarily includes decoration, so an image hidden by another layer fails.
function portraitVisible() {
  const style = document.createElement('style');
  style.textContent = '.record-portrait{pointer-events:auto!important}';
  document.head.append(style);
  try {
    const portrait = document.querySelector('.record-portrait');
    const r = portrait.getBoundingClientRect();
    return [.2, .5, .8].every(x => [.2, .5, .8].every(y =>
      document.elementFromPoint(r.x + r.width * x, r.y + r.height * y) === portrait));
  } finally {
    style.remove();
  }
}

function disjoint(a, b) {
  return a.right <= b.x + 1 || b.right <= a.x + 1 || a.bottom <= b.y + 1 || b.bottom <= a.y + 1;
}

async function checkLayout(width, height, label = `${width}×${height}`) {
  await api.viewport(width, height, width < 600);
  // Wait through the tree renderer's ResizeObserver + frame before measuring moved gifts.
  // Device emulation can deliver its resize after a fixed delay on a busy GPU.
  await api.until(`(()=>{const c=document.querySelector('.tree-canvas'),r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);
    return innerWidth===${width}&&innerHeight===${height}&&c.width===Math.max(1,Math.round(r.width*d))&&c.height===Math.max(1,Math.round(r.height*d));})()`);
  await api.eval('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
  const sample = await api.run(geometry);
  report.current = { label, sample };
  const b = sample.boxes, disc = b['.record-stage'], portrait = b['.record-portrait'];
  ok(`Room fits both viewport dimensions without scrolling at ${label}`,
    !sample.overflow.document && !sample.overflow.room && !sample.overflow.player
    && b['.room-content'].width <= width + 1);
  ok(`Half record remains circular and centered at ${label}`,
    Math.abs(disc.width - disc.height) < 1 && Math.abs(disc.x + disc.width / 2 - width / 2) < 1
    && Math.abs((height - disc.y) / disc.height - .5) < .01);
  ok(`Original portrait loads at its natural ratio at ${label}`,
    sample.portrait.loaded && sample.portrait.naturalWidth === 290 && sample.portrait.naturalHeight === 283
    && Math.abs(portrait.width / portrait.height - 290 / 283) < .01);
  ok(`Scenery images load and fit inside their frames at ${label}`,
    sample.images.every(image => image.loaded) && ['.window-scene', '.fireplace-scene', '.room-companion'].every(s => {
      const parent = b[s], child = b[s + (s === '.room-companion' ? ' .tiny-robot' : ' img')];
      return child.width > 0 && child.height > 0 && child.x >= parent.x - 1 && child.right <= parent.right + 1
        && child.y >= parent.y - 1 && child.bottom <= parent.bottom + 1;
    }) && Math.abs(b['.tree-canvas'].width / b['.tree-canvas'].height - 440 / 600) < .01);
  ok(`Portrait matches the record width without covering the half record at ${label}`,
    portrait.y >= b['.record-dock'].y && portrait.bottom > disc.y
    && portrait.bottom - disc.y < disc.height * .05 && Math.abs(portrait.width - disc.width) < 1
    && await api.run(portraitVisible));
  ok(`Music player leaves room for the scene at ${label}`,
    b['.music-card'].width <= 361 && b['.music-card'].width * b['.music-card'].height <= width * height * .32);
  ok(`Music and scenery sit lower in the room at ${label}`,
    b['.room-art'].y >= b['.room-composition'].y + 9
    && b['.music-card'].y >= b['.room-art'].y - 1
    && b['.window-scene'].y >= b['.room-art'].y - 1
    && b['.fireplace-scene'].y >= b['.room-art'].y - 1);
  ok(`Record overlaps the room without an empty band at ${label}`,
    b['.room-composition'].bottom > portrait.y
    && disc.y - b['.room-composition'].bottom <= 32);
  ok(`Player, tree, window, fireplace and footer are all visible at ${label}`,
    ['.room-heading h1', '.music-card', '.music-transport', '#current-lyric', '.tree-canvas', '.window-scene', '.fireplace-scene', '.room-footer'].every(s => {
      const r = b[s];
      return r.width > 0 && r.height > 0 && r.x >= -1 && r.right <= width + 1
        && r.y >= -1 && r.bottom <= height + 1;
    }));
  ok(`Current lyric has its own space beside the player controls at ${label}`,
    b['#current-lyric'].y >= b['#audio-status'].bottom - 1 && disjoint(b['#current-lyric'], b['.music-transport']));
  ok(`Each gift and main control can be reached without scrolling at ${label}`,
    sample.controls.every(c => c.painted && c.width >= 44 && c.height >= 32)
    && Array.from({ length: 6 }, (_, i) => b[`#tree-gift-${i}`]).every(r => r.height >= 44));
  ok(`Fireplace and tree do not overlap at ${label}`, disjoint(b['.fireplace-scene'], b['.tree-viewport']));
  const window = b['.window-scene'], fire = b['.fireplace-scene'], tree = b['.tree-canvas'];
  ok(`Window sits between the portrait and tree at ${label}`,
    window.x + window.width / 2 >= portrait.right - 1
    && window.x + window.width / 2 < tree.x + tree.width / 2
    && window.bottom > portrait.y && window.y < portrait.bottom
    && window.bottom > tree.y && window.y < tree.bottom
    && disjoint(window, portrait) && disjoint(window, tree) && sample.sceneryVisible);
  ok(`Fireplace occupies the former window area beside the lowered player at ${label}`,
    fire.x > b['.music-card'].x + 44 && fire.right < portrait.right
      && fire.bottom <= b['.music-card'].bottom && disjoint(fire, b['.music-card']));
  if (label === '1440×900') {
    ok('Taller desktop music HUD keeps its lower edge anchored',
      b['.music-card'].height >= 370 && Math.abs(b['.music-card'].bottom - b['.room-art'].bottom) < 1);
    ok('Desktop fireplace is enlarged and lower than the raised window',
      fire.height >= 190 && fire.y > window.y && fire.bottom > window.bottom);
  }
  if (label === '390×844') {
    ok('Taller mobile music HUD preserves its previous lower edge',
      b['.music-card'].height >= 190 && Math.abs(b['.music-card'].bottom - 517.3) < 2);
  }
  const wall = b['.room-wall'];
  ok(`Brick wall fills the room from below the header to the viewport bottom at ${label}`,
    Math.abs(wall.x) < 1 && Math.abs(wall.width - width) < 1 && Math.abs(wall.bottom - height) < 1
    && Math.abs(wall.y - b['.scene-room>.site-header'].bottom) < 1
    && wall.y <= b['.room-heading h1'].y + 1 && wall.height >= height * .6
    && sample.wall.opacity >= .7 && sample.wall.background.includes('warm-brick-wall.svg'));
  const gifts = Array.from({ length: 6 }, (_, i) => b[`#tree-gift-${i}`]);
  ok(`Gift hit areas do not overlap at ${label}`, gifts.every((a, i) => gifts.slice(i + 1).every(c => disjoint(a, c))));
  const giftArt = Array.from({ length: 6 }, (_, i) => b[`#tree-gift-art-${i}`]), viewport = b['.tree-viewport'];
  ok(`Six gift boxes remain on projected tree branches while their touch locators stay reachable at ${label}`,
    gifts.every(g => g.x >= viewport.x - 1 && g.right <= viewport.right + 1
      && g.y >= viewport.y - 1 && g.bottom <= viewport.bottom + 1)
    && giftArt.every(g => g.x + g.width / 2 >= tree.x - 1 && g.x + g.width / 2 <= tree.right + 1
      && g.y >= tree.y - 1 && g.y <= tree.bottom + 1)
    && Math.max(...giftArt.map(g => g.y)) - Math.min(...giftArt.map(g => g.y)) >= 25);
  report.layouts.push({ label, top: sample });
  if (['390×844', '768×1024', '1440×900', '2560×1440'].includes(label)) {
    await api.shot(`artifacts/fit-room-${width}.png`);
  }
}

try {
  mkdirSync('artifacts', { recursive: true });
  await api.viewport(1440, 900);
  await api.goto(process.env.NOEL_URL || 'http://127.0.0.1:8080/');
  await api.until('document.documentElement?.dataset.appReady === "true"');
  await motion(true);
  for (const [width, height] of [[320,568], [390,844], [768,1024], [1440,900], [844,390]]) {
    await api.viewport(width, height, width < 600);
    await api.eval('document.fonts.ready');
    const intro = await api.eval('({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight})');
    report.intro.push({ scene: 'story', ...intro });
    ok(`Intro story fits without scrolling at ${width}×${height}`, intro.scrollWidth <= width + 1 && intro.scrollHeight <= height + 1);
  }
  await api.eval('document.getElementById("intro").focus()');
  await finishStory(api);
  await api.until('!!document.getElementById("open-gift")');
  for (const [width, height] of [[320,568], [390,844], [768,1024], [1440,900], [844,390]]) {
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

  for (const [width, height] of [[320,568], [360,800], [390,844], [600,900], [760,900], [768,1024],
    [991,900], [992,900], [1000,900], [1024,768], [1280,720], [1440,900], [1920,1080],
    [2560,1440], [844,390], [2560,720], [1920,600], [1440,501], [1920,390], [667,375]]) await checkLayout(width, height);

  for (const [width, height] of [[320,568], [390,844], [768,1024], [991,900], [1440,900], [2560,1440], [844,390]]) {
    await api.viewport(width, height, width < 600);
    await api.eval('document.getElementById("tree-focus").focus()');
    await api.key('Home', 'Home', 36);
    for (let angle = 0; angle < 8; angle++) {
      for (let step = 0; step < 5; step++) await api.key('ArrowRight', 'ArrowRight', 39);
      await api.key(angle % 2 ? 'ArrowUp' : 'ArrowDown', angle % 2 ? 'ArrowUp' : 'ArrowDown', angle % 2 ? 38 : 40);
      await delay(50);
      const sample = await api.run(geometry);
      const gifts = Array.from({ length: 6 }, (_, i) => sample.boxes[`#tree-gift-${i}`]);
      const tree = sample.boxes['.tree-canvas'];
      report.treeRotation.push({ viewport: [width, height], yaw: await api.eval('+document.getElementById("tree-focus").dataset.yaw'),
        separate: gifts.every((a, i) => gifts.slice(i + 1).every(b => disjoint(a, b))),
        attached: gifts.every(g => g.x >= sample.boxes['.tree-viewport'].x && g.right <= sample.boxes['.tree-viewport'].right
          && g.y >= sample.boxes['.tree-viewport'].y && g.bottom <= sample.boxes['.tree-viewport'].bottom)
          && Array.from({length:6},(_,i)=>sample.boxes[`#tree-gift-art-${i}`]).every(g=>g.x+g.width/2>=tree.x&&g.x+g.width/2<=tree.right&&g.y>=tree.y&&g.y<=tree.bottom),
        covered: sample.controls.filter(c => c.id.startsWith('tree-gift-') && !c.painted).map(c => c.id),
        painted: sample.controls.filter(c => c.id.startsWith('tree-gift-')).every(c => c.painted) });
    }
  }
  ok('Small and large trees keep six separate gift boxes branch-anchored and touch locators on-screen while rotating',
    report.treeRotation.every(s => s.separate && s.attached && s.painted));

  // Resize the same page in both directions; catching fixed caps needs a fixed height.
  for (const width of [320,390,600,768,992,1024,1280,1440,1920,2560]) {
    await api.viewport(width, 900, width < 600);
    await delay(50);
    const sample = await api.run(geometry);
    report.resize.push({ width, record: sample.boxes['.record-stage'].width });
  }
  ok('Record grows across screen sizes and respects the height needed for the full portrait',
    report.resize.every((sample, i, all) => !i || sample.record >= all[i - 1].record - 1)
    && report.resize.at(-1).record > report.resize[0].record * 1.5);
  for (const sample of [...report.resize].reverse()) {
    await api.viewport(sample.width, 900, sample.width < 600);
    const current = await api.run(geometry);
    assert.ok(Math.abs(current.boxes['.record-stage'].width - sample.record) < 1);
    assert.ok(await api.run(portraitVisible));
  }
  ok('Shrinking the same window restores layout without a reload', true);

  await api.eval('document.documentElement.style.fontSize="32px"');
  await checkLayout(390, 844, '390×844 at 200% text');
  await api.eval('document.documentElement.style.fontSize=""');
  const longest = [...readFileSync('src/model.rs', 'utf8').matchAll(/time:\s*([0-9.]+),\s*text:\s*"([^"]*)"/g)]
    .map(m => ({ time: +m[1], text: m[2] })).sort((a, b) => b.text.length - a.text.length).slice(0, 5);
  await api.eval('document.getElementById("audio").pause()');
  for (const [width, height] of [[320,568], [390,844], [768,1024], [844,390], [1440,501], [1440,900], [2560,1440]]) {
    await api.viewport(width, height, width < 600);
    const samples = [];
    for (const line of longest) {
      await api.run(time => document.getElementById('audio').currentTime = time, line.time + .05);
      await api.until(`document.getElementById("current-lyric").textContent === ${JSON.stringify(line.text)}`);
      const { boxes: b } = await api.run(geometry);
      samples.push({ text: line.text, lyric: b['#current-lyric'],
        fits: b['#current-lyric'].y >= b['#audio-status'].bottom - 1
          && disjoint(b['#current-lyric'], b['.music-transport']) });
    }
    report.lyrics.push({ viewport: [width, height], samples });
    ok(`Five longest default lyrics fit without covering the controls at ${width}×${height}`, samples.every(s => s.fits));
  }
  await api.viewport(1440, 900);
  await api.eval('document.getElementById("audio").pause()');
  await motion(false);
  await api.until('document.querySelector(".vinyl-record").getAnimations().some(a => !a.pending && a.currentTime > 0)');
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
  ok('Unavailable portrait recovers with the original local image', await api.run(portraitVisible));
  await api.send('Network.setBlockedURLs', { urls: [] });
  await api.click('#tree-gift-0');
  await api.until('document.getElementById("wish-dialog").open');
  ok('Resizing preserves gift interaction', true);
  await api.key('Escape', 'Escape', 27);
  await api.until('!document.getElementById("wish-dialog").open');
  await api.click('#back-button');
  await api.until('!!document.getElementById("intro")');
  ok('Returning to intro removes the room layout', await api.eval('!document.querySelector(".record-dock,.room-content")'));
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
