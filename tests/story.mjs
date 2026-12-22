import { delay } from './cdp.mjs';

// Unrelated regression suites explicitly dismiss the new optional studio.
// The complete creation flow is exercised separately in decor.mjs.
export async function finishStory(api) {
  for (let i = 0; i < 18; i++) {
    if (await api.eval('!!document.getElementById("open-gift")')) return;
    if (await api.eval('!!document.getElementById("decor-dialog")?.open')) {
      await api.click('#decor-close');
      await api.until('!document.getElementById("decor-dialog")');
    } else {
      await api.eval('document.getElementById("intro")?.focus()');
      await api.key('Enter', 'Enter', 13);
    }
    await delay(70);
  }
  await api.until('!!document.getElementById("open-gift")');
}
