/* Noël — progressive enhancement only: offline shell, update hint, opt-in install.
 * Nothing here is required for the card to work. All failures are silent.
 * Opt out of the worker for a visit with ?nosw in the URL.
 */
const SW_URL = './sw.js';
const UPDATE_AUTO_HIDE = 16000;
const UPDATE_CHECK_INTERVAL = 30 * 60 * 1000;
const DISMISS_KEY = 'noel-install-dismissed-v1';

const localHosts = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);
// Service workers need a trustworthy origin: HTTPS (GitHub Pages) or localhost.
const secure = location.protocol === 'https:'
  || (location.protocol === 'http:' && localHosts.has(location.hostname));
const disabled = new URLSearchParams(location.search).has('nosw');

let dock = null;

function getDock() {
  if (dock && dock.isConnected) return dock;
  dock = document.createElement('div');
  dock.id = 'pwa-dock';
  dock.className = 'pwa-dock';
  dock.hidden = true;
  document.body.append(dock);
  return dock;
}

function syncDock() {
  if (!dock) return;
  dock.hidden = !Array.from(dock.children).some(child => !child.hidden);
}

/* ---------- Service worker + one-time update hint ---------- */

let updateShown = false;

function showUpdateNotice() {
  if (updateShown || !document.body) return;
  updateShown = true;
  const note = document.createElement('div');
  note.className = 'pwa-update';
  const text = document.createElement('span');
  text.setAttribute('role', 'status');
  text.textContent = 'Đã có bản mới của Noël.';
  const reload = document.createElement('button');
  reload.type = 'button';
  reload.className = 'pwa-reload';
  reload.textContent = 'Tải lại';
  let timer = 0;
  const remove = () => {
    clearTimeout(timer);
    timer = 0;
    updateShown = false; // a later deploy may still announce itself
    note.remove();
    syncDock();
  };
  // Fades away on its own so it never lingers over the room controls, but not
  // while someone is hovering it, reading it with a screen reader or tabbing to it.
  const scheduleHide = () => {
    clearTimeout(timer);
    timer = 0;
    if (!note.isConnected) return;
    if (note.matches(':hover') || note.contains(document.activeElement)) return;
    timer = setTimeout(remove, UPDATE_AUTO_HIDE);
  };
  reload.addEventListener('click', () => {
    clearTimeout(timer);
    reload.disabled = true;
    reload.textContent = 'Đang tải lại…';
    location.reload();
  });
  const dismiss = document.createElement('button');
  dismiss.type = 'button';
  dismiss.className = 'pwa-dismiss';
  dismiss.setAttribute('aria-label', 'Ẩn thông báo bản mới');
  dismiss.textContent = '×';
  dismiss.addEventListener('click', remove);
  note.addEventListener('pointerenter', () => clearTimeout(timer));
  note.addEventListener('pointerleave', scheduleHide);
  note.addEventListener('focusin', () => clearTimeout(timer));
  note.addEventListener('focusout', scheduleHide);
  note.append(text, reload, dismiss);
  getDock().prepend(note);
  syncDock();
  scheduleHide();
}

async function startWorker() {
  if (!('serviceWorker' in navigator) || !secure || disabled) return;
  const container = navigator.serviceWorker;
  // Track control over time: the first claim after install takes over silently;
  // any later controllerchange means a newer worker replaced the one serving us.
  let controlled = Boolean(container.controller);
  container.addEventListener('controllerchange', () => {
    if (controlled) showUpdateNotice();
    controlled = true;
  });
  const registration = await container.register(new URL(SW_URL, location.href).href, {
    updateViaCache: 'none',
  });
  const activate = worker => {
    try { worker.postMessage({ type: 'SKIP_WAITING' }); } catch { /* ignore */ }
  };
  if (registration.waiting) activate(registration.waiting);
  registration.addEventListener('updatefound', () => {
    const installing = registration.installing;
    if (!installing) return;
    installing.addEventListener('statechange', () => {
      if (installing.state !== 'installed') return;
      // Only replace an existing controller; the very first install activates itself.
      if (container.controller || registration.waiting === installing) activate(installing);
    });
  });
  // Long-lived tabs: look for a new worker when the page returns to the foreground.
  let lastCheck = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    const now = Date.now();
    if (now - lastCheck < UPDATE_CHECK_INTERVAL) return;
    lastCheck = now;
    registration.update().catch(() => { /* offline or blocked: try again later */ });
  });
}

function registerWorker() {
  startWorker().catch(() => { /* insecure origin, blocked storage or private mode: fine */ });
}

/* ---------- Install pill: only when the browser offers installation ---------- */

let installEvent = null;
let installWrap = null;

const isStandalone = () => {
  try {
    return Boolean(window.matchMedia && matchMedia('(display-mode: standalone)').matches)
      || navigator.standalone === true;
  } catch { return false; }
};

const installDismissed = () => {
  try { return sessionStorage.getItem(DISMISS_KEY) === '1'; } catch { return false; }
};

function syncInstall() {
  if (!installWrap) return;
  // Never sit over the room controls; hidden unless a real install prompt exists.
  const show = Boolean(installEvent) && !isStandalone() && !installDismissed()
    && !document.getElementById('room') && !document.getElementById('outdoor');
  installWrap.hidden = !show;
  syncDock();
}

function ensureInstall() {
  if (installWrap && installWrap.isConnected) return installWrap;
  const wrap = document.createElement('div');
  wrap.className = 'pwa-install-group';
  wrap.hidden = true;
  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'install-app';
  button.className = 'pwa-install';
  button.textContent = 'Cài Noël';
  button.setAttribute('aria-label', 'Cài Noël như ứng dụng để mở ngoại tuyến');
  button.addEventListener('click', async () => {
    const promptEvent = installEvent;
    if (!promptEvent) return;
    installEvent = null; // a prompt can only be used once
    button.disabled = true;
    syncInstall();
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice && choice.outcome === 'accepted') {
        if (installWrap) installWrap.remove();
        installWrap = null;
        syncDock();
        return;
      }
    } catch { /* prompt refused: stay quiet */ }
    button.disabled = false;
    syncInstall(); // dismissed: hidden until the browser itself offers again
  });
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'pwa-dismiss';
  close.setAttribute('aria-label', 'Ẩn nút cài đặt');
  close.textContent = '×';
  close.addEventListener('click', () => {
    try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch { /* ignore */ }
    installEvent = null;
    if (installWrap) installWrap.remove();
    installWrap = null;
    syncDock();
  });
  wrap.append(button, close);
  getDock().append(wrap);
  installWrap = wrap;
  return wrap;
}

window.addEventListener('beforeinstallprompt', event => {
  if (isStandalone() || installDismissed()) return;
  event.preventDefault();
  installEvent = event;
  ensureInstall();
  syncInstall();
});

window.addEventListener('appinstalled', () => {
  installEvent = null;
  if (installWrap) installWrap.remove();
  installWrap = null;
  syncDock();
});

/* ---------- Wiring ---------- */

const root = document.getElementById('root');
if (root) new MutationObserver(syncInstall).observe(root, { childList: true, subtree: true });

if (document.readyState === 'complete') registerWorker();
else window.addEventListener('load', registerWorker, { once: true });
