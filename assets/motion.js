// Progressive enhancement layer for noël: scroll reveals, gentle pointer
// parallax on the room / atelier stage, and a tiny sparkle burst on press.
// Everything is delegated or observed so Yew can remount scenes freely.
const root = document.documentElement;
const reduceQuery = matchMedia('(prefers-reduced-motion: reduce)');
const coarseQuery = matchMedia('(pointer: coarse)');
const reduced = () => root.dataset.motion === 'reduce' || reduceQuery.matches;
const lightMode = () => root.hasAttribute('data-lite') || root.hasAttribute('data-page-hidden');

/* ---------------------------------------------------------------- reveal -- */
const REVEAL_SELECTOR = '[data-reveal],.music-card,.album-wish,.decor-choice,.decor-preset';
const observedReveals = new Set();
const revealObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('is-inview');
    observedReveals.delete(entry.target);
    revealObserver.unobserve(entry.target);
  }
}, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }) : null;

function revealIndex(el) {
  let index = 0;
  for (let sib = el.previousElementSibling; sib && index < 8; sib = sib.previousElementSibling) {
    if (sib.matches(REVEAL_SELECTOR) || sib.classList.contains('motion-reveal')) index++;
  }
  return index;
}

function scanReveals(scope) {
  if (!revealObserver || reduced() || !scope || scope.nodeType !== 1) return;
  const list = scope.matches(REVEAL_SELECTOR) ? [scope] : [];
  if (scope.querySelectorAll) list.push(...scope.querySelectorAll(REVEAL_SELECTOR));
  for (const el of list) {
    if (el.closest('[inert]')) continue;
    if (el.classList.contains('motion-reveal')) {
      // A previously revealed node moved by Yew: keep its state, but resume
      // observing it if it was silently released while detached.
      if (!el.classList.contains('is-inview') && !observedReveals.has(el)) {
        observedReveals.add(el);
        revealObserver.observe(el);
      }
      continue;
    }
    el.style.setProperty('--reveal-index', String(revealIndex(el)));
    el.classList.add('motion-reveal');
    observedReveals.add(el);
    revealObserver.observe(el);
  }
}

let frameQueued = false;
let needsPrune = false;
const pendingRoots = new Set();

function flushScan() {
  frameQueued = false;
  if (pendingRoots.size) {
    const roots = [...pendingRoots];
    pendingRoots.clear();
    for (const el of roots) if (el.isConnected) scanReveals(el);
  }
  if (needsPrune) {
    needsPrune = false;
    pruneDetached();
  }
}
function scheduleFrame() {
  if (frameQueued) return;
  frameQueued = true;
  requestAnimationFrame(flushScan);
}
function queueScan(node) {
  if (!node || node.nodeType !== 1) return;
  // Skip work already covered by a pending ancestor; drop pending descendants.
  for (const root of pendingRoots) {
    if (root === node || root.contains(node)) return;
  }
  for (const root of pendingRoots) {
    if (node.contains(root)) pendingRoots.delete(root);
  }
  pendingRoots.add(node);
  scheduleFrame();
}
function queuePrune() {
  needsPrune = true;
  scheduleFrame();
}
function pruneDetached() {
  if (revealObserver) {
    for (const el of observedReveals) {
      if (el.isConnected) continue;
      revealObserver.unobserve(el);
      observedReveals.delete(el);
      el.classList.remove('motion-reveal', 'is-inview');
    }
  }
  for (const stage of touchedStages) {
    if (stage.isConnected) continue;
    stage.style.removeProperty('--parallax-x');
    stage.style.removeProperty('--parallax-y');
    touchedStages.delete(stage);
    if (parallaxHost === stage) { parallaxHost = null; parallaxPoint = null; }
  }
}

/* -------------------------------------------------------------- parallax -- */
const STAGE_SELECTOR = '.room-art,.decor-preview';
const touchedStages = new Set();
let parallaxFrame = 0;
let parallaxPoint = null;
let parallaxHost = null;

function clearStage(stage) {
  stage.style.removeProperty('--parallax-x');
  stage.style.removeProperty('--parallax-y');
  touchedStages.delete(stage);
}
function clearAllStages() {
  if (parallaxFrame) { cancelAnimationFrame(parallaxFrame); parallaxFrame = 0; }
  parallaxPoint = null; parallaxHost = null;
  for (const stage of touchedStages) {
    stage.style.removeProperty('--parallax-x');
    stage.style.removeProperty('--parallax-y');
  }
  touchedStages.clear();
}
function runParallax() {
  parallaxFrame = 0;
  const point = parallaxPoint;
  if (!point) return;
  const stage = parallaxHost;
  if (!stage || !stage.isConnected) { clearAllStages(); return; }
  if (reduced() || coarseQuery.matches || lightMode()) {
    clearStage(stage);
    parallaxPoint = null;
    parallaxHost = null;
    return;
  }
  const box = stage.getBoundingClientRect();
  if (!box.width || !box.height) return;
  const x = Math.max(-1, Math.min(1, ((point.x - box.left) / box.width - .5) * 2));
  const y = Math.max(-1, Math.min(1, ((point.y - box.top) / box.height - .5) * 2));
  stage.style.setProperty('--parallax-x', x.toFixed(3));
  stage.style.setProperty('--parallax-y', y.toFixed(3));
  touchedStages.add(stage);
}

function onPointerMove(event) {
  if (event.pointerType && event.pointerType !== 'mouse') return;
  const stage = event.target && event.target.closest ? event.target.closest(STAGE_SELECTOR) : null;
  if (!stage) { if (parallaxHost) { clearStage(parallaxHost); parallaxHost = null; } return; }
  if (reduced() || coarseQuery.matches || lightMode()) {
    if (parallaxHost) { clearStage(parallaxHost); parallaxHost = null; }
    return;
  }
  if (parallaxHost && parallaxHost !== stage) clearStage(parallaxHost);
  parallaxHost = stage;
  parallaxPoint = { x: event.clientX, y: event.clientY };
  if (!parallaxFrame) parallaxFrame = requestAnimationFrame(runParallax);
}

function onPointerOut(event) {
  const stage = event.target && event.target.closest ? event.target.closest(STAGE_SELECTOR) : null;
  if (!stage) return;
  if (event.relatedTarget && stage.contains(event.relatedTarget)) return;
  if (parallaxHost === stage) parallaxHost = null;
  clearStage(stage);
}

/* --------------------------------------------------------------- sparkle -- */
const SPARKLE_SELECTOR = '.primary-button,.pill-button,.tree-gift';
const SPARKLE_MAX = 56;
const SPARKLE_COLORS = ['#ffe6a8', '#ffd27a', '#f7b0c8', '#fff6e2', '#bfe9d4'];
let sparklesLive = 0;

function burst(x, y, count, spread) {
  if (reduced() || lightMode() || !document.body) return;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return;
  const wanted = Math.max(0, Math.floor(Number(count)) || 0);
  const reach = Math.max(0, Number(spread) || 0);
  const total = Math.min(wanted, Math.max(0, SPARKLE_MAX - sparklesLive));
  if (total <= 0) return;
  const box = document.createElement('span');
  box.className = 'sparkle-burst';
  box.setAttribute('aria-hidden', 'true');
  box.style.left = `${Math.round(x)}px`;
  box.style.top = `${Math.round(y)}px`;
  for (let i = 0; i < total; i++) {
    const p = document.createElement('i');
    const angle = (Math.PI * 2 * i) / total + (Math.random() - .5) * .7;
    const distance = reach * (.55 + Math.random() * .55);
    p.style.setProperty('--spark-x', `${(Math.cos(angle) * distance).toFixed(1)}px`);
    p.style.setProperty('--spark-y', `${(Math.sin(angle) * distance - reach * .26).toFixed(1)}px`);
    p.style.setProperty('--spark-size', `${(3 + Math.random() * 4).toFixed(1)}px`);
    p.style.setProperty('--spark-delay', `${Math.round(Math.random() * 70)}ms`);
    p.style.setProperty('--spark-rotate', `${Math.round((Math.random() - .5) * 200)}deg`);
    p.style.setProperty('--spark-color', SPARKLE_COLORS[i % SPARKLE_COLORS.length]);
    box.append(p);
  }
  document.body.append(box);
  sparklesLive += total;
  setTimeout(() => {
    sparklesLive = Math.max(0, sparklesLive - total);
    box.remove();
  }, 900);
}

function sparkleTarget(event) {
  const el = event.target && event.target.closest ? event.target.closest(SPARKLE_SELECTOR) : null;
  if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true' || el.closest('[inert]')) return null;
  return el;
}

document.addEventListener('pointerdown', event => {
  if (typeof event.button === 'number' && event.button !== 0) return;
  const el = sparkleTarget(event);
  if (!el) return;
  const gift = el.matches('.tree-gift');
  burst(event.clientX, event.clientY, gift ? 8 : 6, gift ? 34 : 26);
}, { passive: true });

// Keyboard / assistive-tech activation (synthetic clicks have detail 0).
document.addEventListener('click', event => {
  if (event.detail !== 0) return;
  const el = sparkleTarget(event);
  if (!el) return;
  const box = el.getBoundingClientRect();
  burst(box.left + box.width / 2, box.top + box.height / 2, el.matches('.tree-gift') ? 8 : 6, 24);
});

/* ----------------------------------------------------------------- wiring -- */
document.addEventListener('pointermove', onPointerMove, { passive: true });
document.addEventListener('pointerout', onPointerOut, { passive: true });
document.addEventListener('pointercancel', onPointerOut, { passive: true });
window.addEventListener('blur', clearAllStages);
window.addEventListener('pagehide', clearAllStages);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearAllStages();
  else if (!reduced() && document.body) queueScan(document.body);
});

function onMotionPreferenceChange() {
  if (reduced()) { clearAllStages(); return; }
  if (document.body) queueScan(document.body);
}
if (typeof reduceQuery.addEventListener === 'function') reduceQuery.addEventListener('change', onMotionPreferenceChange);
else if (typeof reduceQuery.addListener === 'function') reduceQuery.addListener(onMotionPreferenceChange);

const domObserver = new MutationObserver(records => {
  let rootChanged = false;
  let removed = false;
  for (const record of records) {
    if (record.type === 'attributes') { rootChanged = true; continue; }
    for (const node of record.addedNodes) if (node.nodeType === 1) queueScan(node);
    if (!removed) {
      for (const node of record.removedNodes) if (node.nodeType === 1) { removed = true; break; }
    }
  }
  if (removed) queuePrune();
  if (rootChanged) {
    if (reduced() || lightMode()) clearAllStages();
    else if (document.body) queueScan(document.body);
  }
});
domObserver.observe(root, {
  childList: true, subtree: true, attributes: true,
  attributeFilter: ['data-motion', 'data-page-hidden', 'data-lite'],
});

if (document.body) scanReveals(document.body);
else document.addEventListener('DOMContentLoaded', () => scanReveals(document.body), { once: true });

export { burst as sparkleBurst, scanReveals };
