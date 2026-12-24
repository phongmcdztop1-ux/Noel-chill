/* Noël — outdoor snowy garden: aurora, sparkle FX, star hunt and aurora wishes.
 * The snowman studio and snowball game register themselves when imported.
 */
import { mountAurora } from './aurora.js';
import { mountOutdoorFx } from './outdoor-fx.js';
import './snowman.js';
import './snowball.js';

const STARS_KEY = 'noel-outdoor-stars-v1';
const WISH_KEY = 'noel-aurora-wishes-v1';
const WISH_LIMIT = 8;

let active = null;

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch { return fallback; }
}

function writeJson(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { return false; }
}

function emitProgress(detail) {
  try {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent('noel:progress', { detail }));
    }
  } catch { /* progress events are optional */ }
}

function normalizeWishes(data) {
  if (!Array.isArray(data)) return [];
  const seen = new Set();
  const out = [];
  for (const item of data) {
    const text = typeof item === 'string' ? item : item?.text;
    if (typeof text !== 'string') continue;
    const clean = text.trim().slice(0, 80);
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push({ text: clean, at: Number.isFinite(item?.at) ? item.at : Date.now() });
    if (out.length >= WISH_LIMIT) break;
  }
  return out;
}

function mount(root) {
  const auroraCanvas = root.querySelector('#aurora-canvas');
  const fxCanvas = root.querySelector('#outdoor-fx');
  const aurora = auroraCanvas ? mountAurora(auroraCanvas) : null;
  const fx = fxCanvas ? mountOutdoorFx(fxCanvas, root) : null;
  aurora?.start();
  fx?.start();
  const controller = new AbortController();
  const { signal } = controller;

  /* ---------- Star hunt ---------- */
  const starButtons = [...root.querySelectorAll('.outdoor-hidden-star')];
  const starStatus = root.querySelector('#star-hunt-status');
  const storedStars = readJson(STARS_KEY, []);
  const found = new Set(
    (Array.isArray(storedStars) ? storedStars : [])
      .map(Number).filter(n => Number.isInteger(n) && n >= 0 && n < starButtons.length)
  );
  let starMessage = '';
  const paintStars = () => {
    starButtons.forEach((button, index) => {
      const isFound = found.has(index);
      button.classList.toggle('is-found', isFound);
      button.setAttribute('aria-pressed', String(isFound));
      button.setAttribute('aria-label', `Ngôi sao ẩn thứ ${index + 1}${isFound ? ', đã tìm thấy' : ''}`);
    });
    root.classList.toggle('stars-complete', found.size === starButtons.length && starButtons.length > 0);
    if (starStatus) {
      starStatus.textContent = starMessage || (found.size === starButtons.length && starButtons.length
        ? 'Đủ sáu ngôi sao rồi! Một điều ước đang sáng trên cực quang.'
        : `Sáu ngôi sao lấp lánh đang trốn trong cảnh tuyết. Đã tìm thấy ${found.size}/${starButtons.length}. Chạm để tìm nhé!`);
    }
  };
  const onStar = event => {
    const button = event.target.closest('.outdoor-hidden-star');
    if (!button || !root.contains(button)) return;
    const index = Number(button.dataset.star);
    if (!Number.isInteger(index) || index < 0 || index >= starButtons.length) return;
    if (found.has(index)) {
      starMessage = 'Ngôi sao này đã nằm trong túi sao của cậu rồi.';
      paintStars();
      return;
    }
    found.add(index);
    const saved = writeJson(STARS_KEY, [...found]);
    emitProgress({ stars: found.size });
    starMessage = found.size === starButtons.length
      ? 'Đủ sáu ngôi sao rồi! Điều ước của cậu đã được gửi lên cực quang.'
      : `Tìm thấy một ngôi sao! ${found.size}/${starButtons.length} ngôi sao đã sáng.${saved ? '' : ' (Chưa lưu được vào trình duyệt.)'}`;
    paintStars();
    button.classList.add('is-popping');
    setTimeout(() => button.classList.remove('is-popping'), 650);
    const rect = button.getBoundingClientRect();
    const rootRect = root.getBoundingClientRect();
    fx?.burst(rect.left - rootRect.left + rect.width / 2, rect.top - rootRect.top + rect.height / 2, 22);
  };
  root.addEventListener('click', onStar, { signal });
  paintStars();

  /* ---------- Aurora wishes ---------- */
  const form = root.querySelector('#wish-form');
  const input = root.querySelector('#wish-input');
  const list = root.querySelector('#wish-list');
  const sky = root.querySelector('.outdoor-wishes-sky');
  const wishStatus = root.querySelector('#wish-status');
  let wishes = normalizeWishes(readJson(WISH_KEY, []));

  const paintWishes = () => {
    if (list) {
      list.replaceChildren();
      wishes.forEach((wish, index) => {
        const li = document.createElement('li');
        li.className = 'outdoor-wish-item';
        const mark = document.createElement('span');
        mark.className = 'outdoor-wish-mark';
        mark.setAttribute('aria-hidden', 'true');
        mark.textContent = '✦';
        const text = document.createElement('span');
        text.textContent = wish.text;
        li.append(mark, text);
        li.style.setProperty('--wish-index', String(index));
        list.append(li);
      });
    }
    if (sky) {
      sky.replaceChildren();
      wishes.forEach((wish, index) => {
        const orb = document.createElement('span');
        orb.className = 'outdoor-wish-orb';
        orb.style.setProperty('--wx', `${9 + ((index * 37 + 11) % 82)}%`);
        orb.style.setProperty('--wy', `${16 + ((index * 23 + 5) % 32)}%`);
        orb.style.setProperty('--wd', `${(index % 5) * 0.9 - 1.2}s`);
        orb.dataset.wish = wish.text;
        orb.title = wish.text;
        sky.append(orb);
      });
    }
  };
  const onWish = event => {
    event.preventDefault();
    if (!input || !wishStatus) return;
    const text = input.value.trim().replace(/\s+/g, ' ').slice(0, 80);
    if (!text) {
      wishStatus.textContent = 'Hãy viết một điều nhỏ trước khi thả lên trời nhé.';
      input.focus();
      return;
    }
    if (wishes.some(wish => wish.text.toLocaleLowerCase('vi') === text.toLocaleLowerCase('vi'))) {
      wishStatus.textContent = 'Điều ước này đã ở trên bầu trời rồi.';
      return;
    }
    if (wishes.length >= WISH_LIMIT) {
      wishStatus.textContent = `Bầu trời đã giữ đủ ${WISH_LIMIT} lời ước. Một lời ước cũ vẫn đang lấp lánh ở đó.`;
      return;
    }
    wishes = [{ text, at: Date.now() }, ...wishes];
    const saved = writeJson(WISH_KEY, wishes);
    emitProgress({ wishes: wishes.length });
    input.value = '';
    paintWishes();
    wishStatus.textContent = saved
      ? 'Đã thả lời ước lên cực quang. Ngước lên, cậu sẽ thấy nó sáng.'
      : 'Đã thả lời ước cho lần xem này; trình duyệt đang chặn lưu.';
    const rootRect = root.getBoundingClientRect();
    fx?.burst(rootRect.width * 0.78, rootRect.height * 0.2, 18);
  };
  form?.addEventListener('submit', onWish, { signal });
  paintWishes();

  return () => {
    controller.abort();
    aurora?.dispose();
    fx?.dispose();
  };
}

function sync() {
  const root = document.getElementById('outdoor');
  if (root === active?.root && root?.isConnected) return;
  if (active) {
    try { active.cleanup(); } catch { /* unmounting */ }
    active = null;
  }
  if (!root) return;
  try {
    active = { root, cleanup: mount(root) };
  } catch (error) {
    console.error('Noël outdoor mount failed', error);
  }
}

const start = () => {
  sync();
  const root = document.getElementById('root') || document.body;
  if (root && typeof MutationObserver === 'function') {
    new MutationObserver(sync).observe(root, { childList: true, subtree: true });
  }
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
else start();
