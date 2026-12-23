/* Noël — skip link: follows the scene currently on stage and moves focus there.
 * The link itself is static HTML (first focusable element); this only wires it.
 */
(() => {
  const link = document.getElementById('skip-link');
  if (!link) return;

  const sceneId = () => (document.getElementById('intro') ? 'intro'
    : document.getElementById('room') ? 'room' : null);

  const sync = () => {
    const id = sceneId();
    const href = id ? `#${id}` : '#root';
    if (link.getAttribute('href') !== href) link.setAttribute('href', href);
  };

  sync();
  const root = document.getElementById('root');
  if (root && typeof MutationObserver === 'function') {
    new MutationObserver(sync).observe(root, { childList: true, subtree: true });
  }

  const prefersReducedMotion = () => {
    if (document.documentElement.dataset.motion === 'reduce') return true;
    try {
      return typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch { return false; }
  };

  link.addEventListener('click', event => {
    // Leave modified clicks alone (open in new tab/window, etc.) and never
    // double-handle an activation another script has already claimed.
    if (event.defaultPrevented || event.button !== 0
      || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const id = sceneId();
    const target = id && document.getElementById(id);
    if (!target) return; // scene not mounted yet: keep plain anchor behaviour
    event.preventDefault();
    // Sections are not focusable by default; the room has no tabindex of its own.
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    try { target.focus({ preventScroll: true }); } catch { try { target.focus(); } catch { /* ignore */ } }
    try {
      target.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    } catch { try { target.scrollIntoView(); } catch { /* ignore */ } }
  });
})();
