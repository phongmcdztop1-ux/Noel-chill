import { delay } from './cdp.mjs';

// Unrelated regression suites explicitly dismiss the new optional studio.
// The complete creation flow is exercised separately in decor.mjs.
// Works in both full and reduced motion: in full motion each sentence first
// reveals its words, then transitions for ~160 ms before the step advances.
export async function openStudio(api) {
  for (let i = 0; i < 120; i++) {
    const state = await api.eval(`({
      studio: !!document.getElementById('decor-dialog')?.open,
      shell: !!document.querySelector('.decor-shell'),
      gift: !!document.getElementById('open-gift'),
      room: !!document.getElementById('room'),
      step: document.querySelector('.story-layer')?.dataset.step || null,
    })`);
    if (state.room) return state;
    if (state.gift) throw Error('Story reached the gift without opening the studio');
    if (state.studio) {
      await api.until(`!!document.querySelector('.decor-shell')?.dataset.step`);
      return state;
    }
    if (state.step === '7') {
      // The studio auto-opens 650 ms after the tree sentence is revealed.
      await delay(220);
      const opened = await api.eval(`!!document.getElementById('decor-dialog')?.open`);
      if (!opened) await api.eval(`document.getElementById('decor-story-open')?.click()`);
      await delay(180);
      continue;
    }
    await api.eval(`document.querySelector('.story-copy')?.click()`);
    await delay(180);
  }
  await api.until('!!document.getElementById("decor-dialog")?.open');
  return { studio: true };
}

export async function finishStory(api) {
  for (let i = 0; i < 120; i++) {
    const state = await api.eval(`({
      gift: !!document.getElementById('open-gift'),
      room: !!document.getElementById('room'),
      studio: !!document.getElementById('decor-dialog')?.open,
      step: document.querySelector('.story-layer')?.dataset.step || null,
    })`);
    if (state.gift || state.room) return;
    if (state.studio) {
      await api.click('#decor-close');
      await api.until('!document.getElementById("decor-dialog")?.open');
      await delay(240);
      continue;
    }
    if (state.step === '7') {
      await delay(220);
      if (!(await api.eval(`!!document.getElementById('decor-dialog')?.open`))) {
        await api.eval(`document.querySelector('.story-copy')?.click()`);
      }
      await delay(180);
      continue;
    }
    await api.eval(`document.querySelector('.story-copy')?.click()`);
    await delay(180);
  }
  await api.until('!!document.getElementById("open-gift")');
}
