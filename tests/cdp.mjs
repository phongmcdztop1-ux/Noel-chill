// Chrome's DevTools Protocol using Node 22's built-in WebSocket; no npm packages.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { resolve } from 'node:path';

export const delay = ms => new Promise(r => setTimeout(r, ms));

const isWindows = process.platform === 'win32';
const root = resolve('artifacts');
const lockDir = resolve(root, '.chrome-launch.lock');
const lockOwner = resolve(lockDir, 'owner.json');
const lockDisabled = process.env.NOEL_CHROME_LOCK === '0';
const lockTimeout = Number(process.env.NOEL_CHROME_LOCK_TIMEOUT_MS || 600000);
const bootTimeout = Number(process.env.NOEL_CHROME_BOOT_TIMEOUT_MS || 30000);
const cdpTimeout = Number(process.env.NOEL_CDP_TIMEOUT_MS || 20000);

const pidAlive = pid => {
  try { process.kill(pid, 0); return true; }
  catch (error) { return error.code === 'EPERM'; }
};

// Only one headless Chrome may run its test at a time by default. Four parallel
// GPU Chromes starve a 4-core machine, CDP calls time out, and orphaned
// browsers pile up. Set NOEL_CHROME_LOCK=0 to opt out explicitly.
async function acquireLaunchLock() {
  if (lockDisabled) return () => {};
  mkdirSync(root, { recursive: true });
  const started = Date.now();
  let waiting = false;
  for (;;) {
    try {
      mkdirSync(lockDir);
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      let owner = null;
      try { owner = JSON.parse(readFileSync(lockOwner, 'utf8')); } catch {}
      let stale = false;
      if (owner?.pid) stale = !pidAlive(owner.pid);
      else { try { stale = Date.now() - statSync(lockDir).mtimeMs > 5000; } catch { stale = true; } }
      if (stale) { try { rmSync(lockDir, { recursive: true, force: true }); } catch {} continue; }
      if (Date.now() - started > lockTimeout) throw Error(`Timed out waiting for browser test pid ${owner?.pid ?? '?'} to release Chrome`);
      if (!waiting) {
        waiting = true;
        console.log(`Waiting for browser test pid ${owner?.pid ?? '?'} to release the shared test Chrome…`);
      }
      await delay(200);
      continue;
    }
    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      try {
        const owner = JSON.parse(readFileSync(lockOwner, 'utf8'));
        if (owner.pid === process.pid) rmSync(lockDir, { recursive: true, force: true });
      } catch {}
    };
    try {
      writeFileSync(lockOwner, JSON.stringify({ pid: process.pid, started: Date.now() }));
    } catch (error) {
      try { rmSync(lockDir, { recursive: true, force: true }); } catch {}
      throw error;
    }
    process.once('exit', release);
    return () => { process.off('exit', release); release(); };
  }
}

// Chrome spawns a tree of helper processes. Killing only the browser PID on
// Windows can leave GPU/renderer/crashpad processes behind, so kill the tree.
function killTree(proc) {
  if (!proc || proc.pid == null) return;
  if (isWindows) spawnSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
  else { try { proc.kill('SIGKILL'); } catch {} }
}

export async function launch({ requireGesture = false } = {}) {
  const port = Number(process.env.NOEL_CDP_PORT || 9444);
  mkdirSync(root, { recursive: true });
  const releaseLock = await acquireLaunchLock();
  let profile = null, proc = null, running = false, exited = null, stopped = false;
  let unlocked = false;
  const unlock = () => { if (!unlocked) { unlocked = true; try { releaseLock(); } catch {} } };
  const onExit = () => { if (proc && running) killTree(proc); };
  const cleanupProfile = async () => {
    if (!profile) return;
    const dir = profile; profile = null;
    try { await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }); } catch {}
  };
  const stop = async (graceful = false) => {
    if (stopped) return;
    stopped = true;
    try {
      if (proc && running) {
        if (graceful) {
          const finished = await Promise.race([exited, delay(1500).then(() => false)]);
          if (!finished && running) killTree(proc);
        } else killTree(proc);
        await Promise.race([exited, delay(5000)]);
      }
    } finally {
      process.off('exit', onExit);
      await cleanupProfile();
      unlock();
    }
  };
  try {
    profile = mkdtempSync(resolve(root, 'noel-chrome-'));
    proc = spawn(process.env.CHROME_BIN || 'google-chrome', [
      '--headless=new', '--no-sandbox', '--mute-audio',
      '--disable-component-update', '--disable-background-networking', '--disable-default-apps',
      '--no-first-run', '--disable-breakpad', '--disable-crash-reporter',
      ...(process.env.NOEL_GPU ? ['--use-gl=angle', `--use-angle=${process.env.NOEL_ANGLE || (isWindows ? 'd3d11' : 'gl')}`, '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] : ['--disable-gpu']),
      `--autoplay-policy=${requireGesture ? 'document-user-activation-required' : 'no-user-gesture-required'}`,
      `--user-data-dir=${profile}`, `--remote-debugging-port=${port}`, 'about:blank'
    ], { stdio: 'ignore', windowsHide: true });
    running = true;
    exited = new Promise(r => proc.once('exit', () => { running = false; r(true); }));
    proc.once('error', () => { running = false; });
    process.once('exit', onExit);
    let list;
    const deadline = Date.now() + bootTimeout;
    while (Date.now() < deadline) {
      if (!running) break;
      try {
        list = await (await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(800) })).json();
        if (list.some(t => t.type === 'page')) break;
      } catch {}
      await delay(120);
    }
    if (!list?.some(t => t.type === 'page')) throw Error('Chrome did not start');
    const page = list.find(t => t.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolveOpen, rejectOpen) => {
      const timer = setTimeout(() => rejectOpen(Error('Chrome DevTools socket did not open')), 10000);
      ws.onopen = () => { clearTimeout(timer); resolveOpen(); };
      ws.onerror = () => { clearTimeout(timer); rejectOpen(Error('Chrome DevTools socket failed')); };
    });
    let id = 0; let navigation = 0; const pending = new Map(); const errors = []; const responses = []; const downloads = [];
    ws.onmessage = e => {
      const m = JSON.parse(e.data);
      if (m.id && pending.has(m.id)) { const p = pending.get(m.id); clearTimeout(p.timer); pending.delete(m.id); m.error ? p.reject(Error(m.error.message)) : p.resolve(m.result); }
      else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
      else if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) responses.push({ url: m.params.response.url, status: m.params.response.status });
      else if (m.method === 'Browser.downloadWillBegin') downloads.push({ ...m.params, state: 'inProgress' });
      else if (m.method === 'Browser.downloadProgress') { const item = downloads.find(d => d.guid === m.params.guid); if (item) Object.assign(item, m.params); }
      else if (m.method === 'Page.frameNavigated' && !m.params.frame.parentId) navigation++;
    };
    const send = (method, params = {}, timeout = cdpTimeout) => new Promise((resolve, reject) => {
      const n = ++id;
      const timer = setTimeout(() => { pending.delete(n); const label = method === 'Runtime.evaluate' ? `Runtime.evaluate(` + String(params.expression ?? '').replace(/\\s+/g, ' ').slice(0, 140) + ')' : method; reject(Error(`CDP timeout: ${label}`)); }, timeout);
      pending.set(n, { resolve, reject, timer });
      ws.send(JSON.stringify({ id: n, method, params }));
    });
    const api = {
      send, errors, responses, downloads,
      async eval(expression) { const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (exceptionDetails) throw Error(exceptionDetails.exception?.description || exceptionDetails.text); return result.value; },
      async run(fn, ...args) { return api.eval(`(${fn.toString()})(${args.map(a => JSON.stringify(a)).join(',')})`); },
      async until(expression, timeout = 6000) { const start = Date.now(); while (Date.now() - start < timeout) { if (await api.eval(expression)) return; await delay(60); } throw Error(`Timed out: ${expression}`); },
      async goto(url) { await send('Page.navigate', { url }); await delay(150); },
      async reload() { const previous = navigation; await send('Page.reload'); const start = Date.now(); while (navigation === previous) { if (Date.now() - start > 6000) throw Error('Reload did not navigate'); await delay(25); } await api.until('document.readyState !== "loading" && !!document.documentElement'); },
      async viewport(width, height, mobile = false) { await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile }); await send('Emulation.setTouchEmulationEnabled', { enabled: mobile }); },
      async mouse(type, x, y, extra = {}) { await send('Input.dispatchMouseEvent', { type, x, y, ...extra }); },
      async center(selector) { return api.run(s => { const el = document.querySelector(s); if (!el) throw Error('Missing ' + s); el.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, width: r.width, height: r.height }; }, selector); },
      async click(selector) { const r = await api.center(selector); await api.mouse('mouseMoved', r.x, r.y); await api.mouse('mousePressed', r.x, r.y, { button: 'left', clickCount: 1 }); await api.mouse('mouseReleased', r.x, r.y, { button: 'left', clickCount: 1 }); await delay(60); },
      async key(key, code = key, keyCode = 0) { await api.keydown(key, code, keyCode); await api.keyup(key, code, keyCode); },
      async keydown(key, code = key, keyCode = 0) { await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode, ...(key === 'Enter' ? { text: '\r' } : {}) }); },
      async keyup(key, code = key, keyCode = 0) { await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode }); },
      async fill(selector, text) { await api.run(s => { const el = document.querySelector(s); el.focus(); el.select(); }, selector); await send('Input.insertText', { text }); await delay(60); },
      async file(selector, path) { const { root } = await send('DOM.getDocument'); const { nodeId } = await send('DOM.querySelector', { nodeId: root.nodeId, selector }); await send('DOM.setFileInputFiles', { nodeId, files: [path] }); await delay(180); },
      async shot(path) {
        await api.eval('document.fonts.ready');
        // Headless captureScreenshot can stall while media is playing; pause the main song
        // for the capture and resume it afterwards so playback assertions still hold.
        const resume = await api.eval(`(() => { const a = document.getElementById('audio'); if (a && !a.paused) { a.pause(); return true; } return false; })()`);
        try {
          // A full-motion room can take well over 20 s to rasterize on a busy GPU.
          const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, optimizeForSpeed: true }, 60000);
          writeFileSync(path, Buffer.from(data, 'base64'));
        } finally {
          if (resume) { try { await api.eval(`(async () => { const a = document.getElementById('audio'); if (a) { try { await a.play(); } catch {} } })()`); } catch {} }
        }
      },
      async close() { for (const p of pending.values()) clearTimeout(p.timer); const graceful = ws.readyState === WebSocket.OPEN; if (graceful) ws.send(JSON.stringify({ id: ++id, method: 'Browser.close' })); ws.close(); await stop(graceful); }
    };
    try {
      await Promise.all(['Page.enable', 'Runtime.enable', 'Network.enable', 'Performance.enable'].map(s => send(s)));
      // Use a deterministic initial OS preference before WASM reads it. Motion
      // tests explicitly override this for first visits and saved settings.
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    }
    catch (error) { await api.close(); throw error; }
    return api;
  } catch (error) {
    await stop(false);
    throw error;
  }
}
