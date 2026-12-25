import { delay } from './cdp.mjs';

// The intro is now a kinetic film ("Khế ước") followed by the gift hold.
// Every legacy flow skips the film, then holds the gift (or uses the room door).
export async function finishStory(api) {
  for (let i = 0; i < 160; i++) {
    const state = await api.eval(`({
      gift: !!document.getElementById('open-gift'),
      room: !!document.getElementById('room'),
      film: !!document.getElementById('khe-uoc-skip'),
      filmState: document.getElementById('khe-uoc-film')?.dataset.state || '',
    })`);
    if (state.room || state.gift) return state;
    if (state.film) {
      await api.eval(`document.getElementById('khe-uoc-skip').click()`);
      await delay(90);
      continue;
    }
    await delay(80);
  }
  await api.until('!!document.getElementById("open-gift") || !!document.getElementById("room")');
  return api.eval(`({ gift: !!document.getElementById('open-gift'), room: !!document.getElementById('room') })`);
}

export async function enterRoom(api) {
  const state = await finishStory(api);
  if (state.room) return;
  await api.until('!!document.getElementById("open-gift")');
  const r = await api.center('#open-gift');
  await api.mouse('mousePressed', r.x, r.y, { button: 'left', clickCount: 1 });
  await delay(1750);
  await api.mouse('mouseReleased', r.x, r.y, { button: 'left', clickCount: 1 });
  await api.until('!!document.querySelector("#room")', 12000);
}

export async function openStudio(api) {
  await enterRoom(api);
  await api.until('!!document.getElementById("decor-open")', 12000);
  await api.eval('document.getElementById("decor-open").click()');
  await api.until('!!document.querySelector("#decor-dialog")?.open && !!document.querySelector(".decor-shell")?.dataset.step', 12000);
  await delay(120);
  return { studio: true };
}
