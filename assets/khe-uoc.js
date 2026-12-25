// Phim chữ động "Khế ước" — nguyên bản của dự án Noël.
// Không phụ thuộc thư viện ngoài; tự dọn vòng lặp/nghe phím khi xong hoặc bỏ qua.
import { KHE_UOC_FILM } from './khe-uoc-data.js';
import { KHE_UOC_TRACK } from './khe-uoc-track.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const round3 = v => Math.round(v * 1000) / 1000;

function parseLrc(raw) {
  const result = [];
  if (typeof raw !== 'string' || raw.length > 512000) return result;
  for (const source of raw.split(/\r?\n/)) {
    let text = source.trim().replace(/^\uFEFF/, '');
    const times = [];
    while (text.startsWith('[')) {
      const end = text.indexOf(']');
      if (end < 0) break;
      const tag = text.slice(1, end);
      text = text.slice(end + 1).trim();
      const match = tag.match(/^(\d{1,3}):(\d{2})(?:\.(\d{1,3}))?$/);
      if (!match) continue;
      const seconds = Number(match[2]) + (match[3] ? Number(`0.${match[3]}`) : 0);
      if (!Number.isFinite(seconds) || seconds >= 60) continue;
      times.push(Number(match[1]) * 60 + seconds);
    }
    if (!times.length || !text) continue;
    for (const at of times) result.push({ at, text: text.normalize('NFC') });
  }
  result.sort((a, b) => a.at - b.at);
  return result.filter((line, i) => i === 0 || line.at > result[i - 1].at).slice(0, 200);
}

function isReduced() {
  const root = document.documentElement;
  if (root.dataset.motion === 'reduce') return true;
  return root.dataset.motion !== 'full'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function makeStage(container) {
  const stage = document.createElement('section');
  stage.className = 'khe-uoc-stage';
  stage.setAttribute('aria-label', 'Phim chữ động Khế ước');
  stage.dataset.state = 'playing';
  stage.innerHTML = `
    <canvas id="khe-uoc-canvas" class="khe-uoc-canvas" aria-hidden="true"></canvas>
    <span class="khe-uoc-aura khe-uoc-aura-one" aria-hidden="true"></span>
    <span class="khe-uoc-aura khe-uoc-aura-two" aria-hidden="true"></span>
    <span class="khe-uoc-grain" aria-hidden="true"></span>
    <header class="khe-uoc-head">
      <span class="khe-uoc-kicker"><i></i><b></b><i></i></span>
      <h1 class="khe-uoc-title" aria-label="Khế ước"><span></span></h1>
      <p class="khe-uoc-sub"></p>
    </header>
    <div class="khe-uoc-marquee" aria-hidden="true">
      <svg class="khe-uoc-ribbon" viewBox="0 0 1200 90" preserveAspectRatio="none" focusable="false">
        <path id="khe-uoc-ribbon-path" d="M20 62 C 220 8 360 92 600 44 S 980 6 1180 58" fill="none"/>
        <text><textPath href="#khe-uoc-ribbon-path" startOffset="0"></textPath></text>
      </svg>
    </div>
    <div class="khe-uoc-lyrics" aria-live="off">
      <p class="khe-uoc-ghost khe-uoc-prev" aria-hidden="true"></p>
      <p id="khe-uoc-line" class="khe-uoc-line" role="group" aria-label=""></p>
      <p class="khe-uoc-ghost khe-uoc-next" aria-hidden="true"></p>
    </div>
    <footer class="khe-uoc-controls">
      <div class="khe-uoc-meter" aria-hidden="true"><span id="khe-uoc-bar"></span></div>
      <span id="khe-uoc-count" class="khe-uoc-count" aria-hidden="true">01 / 01</span>
      <button id="khe-uoc-skip" class="khe-uoc-skip" type="button" aria-label="Bỏ qua phần mở đầu">Bỏ qua <span aria-hidden="true">→</span></button>
      <button id="khe-uoc-sound" class="khe-uoc-skip" type="button" hidden>Bật nhạc</button>
    </footer>
  `;
  stage.querySelector('.khe-uoc-kicker b').textContent = KHE_UOC_FILM.kicker;
  stage.querySelector('.khe-uoc-title span').textContent = KHE_UOC_FILM.title;
  stage.querySelector('.khe-uoc-title').setAttribute('aria-label', KHE_UOC_FILM.title);
  stage.querySelector('.khe-uoc-sub').textContent = KHE_UOC_FILM.subtitle;
  stage.querySelector('.khe-uoc-ribbon textPath').textContent = KHE_UOC_FILM.ribbon;
  container.replaceChildren(stage);
  return stage;
}

export function mountKheUocFilm(container) {
  if (!container || container.querySelector(':scope > .khe-uoc-stage')) return null;
  container.dataset.kheUocMounted = 'true';
  container.dataset.state = 'playing';

  const originalLines = KHE_UOC_FILM.lines.map(line => ({ ...line }));
  let lines = originalLines;
  const duration = KHE_UOC_FILM.duration;
  let state = 'playing';
  let reason = '';
  let finished = false;
  let lineIndex = -2;
  let currentTime = 0;
  let raf = 0;
  let lastFrame = 0;
  let pausedAt = 0;
  let destroyed = false;
  let audio = null;
  let audioActive = false;
  let audioUrl = '';
  let lrcLoaded = false;
  let timer = 0;
  const pending = new AbortController();
  let kheUocApi = null;
  // Độ trễ tích lũy khi tab bị ẩn (chỉ dùng cho đồng hồ nội bộ, không dùng khi audio đang phát).
  let clockShift = 0;

  const params = new URLSearchParams(window.location.search);
  const rawFrozen = params.get('film_t');
  const frozenValue = rawFrozen === null ? NaN : Number(rawFrozen);
  const frozen = Number.isFinite(frozenValue);
  const initialTime = frozen ? clamp(frozenValue, 0, duration) : 0;
  currentTime = initialTime;

  const stage = makeStage(container);
  const lineEl = stage.querySelector('#khe-uoc-line');
  const prevEl = stage.querySelector('.khe-uoc-prev');
  const nextEl = stage.querySelector('.khe-uoc-next');
  const barEl = stage.querySelector('#khe-uoc-bar');
  const countEl = stage.querySelector('#khe-uoc-count');
  const skipEl = stage.querySelector('#khe-uoc-skip');
  const soundEl = stage.querySelector('#khe-uoc-sound');
  const canvas = stage.querySelector('#khe-uoc-canvas');
  const ctx = canvas.getContext('2d', { alpha: true });

  const clockStart = performance.now() - initialTime * 1000;
  const hasAudioTrack = Boolean(KHE_UOC_TRACK && KHE_UOC_TRACK.enabled && KHE_UOC_TRACK.audio);

  const particles = Array.from({ length: 64 }, (_, i) => ({
    x: ((i * 37) % 100) / 100,
    y: ((i * 59 + 13) % 100) / 100,
    r: 1.1 + ((i * 7) % 5) * 0.55,
    vy: 0.018 + ((i * 11) % 7) * 0.005,
    vx: -0.012 + ((i * 13) % 9) * 0.004,
    phase: i * 0.71,
  }));
  const stars = Array.from({ length: 30 }, (_, i) => ({
    x: ((i * 71 + 9) % 100) / 100,
    y: ((i * 43 + 17) % 100) / 100,
    r: 0.8 + ((i * 5) % 4) * 0.45,
    phase: i * 0.93,
  }));

  function nowMs() {
    return typeof performance !== 'undefined' ? performance.now() : Date.now();
  }

  function currentSeconds() {
    if (state !== 'playing' || frozen || pausedAt) return currentTime;
    if (audio && audioActive && !audio.paused && !audio.ended && audio.error === null) {
      return clamp(audio.currentTime, 0, duration);
    }
    return clamp((nowMs() - clockStart - clockShift) / 1000, 0, duration);
  }

  function paintLine(index) {
    const line = lines[index];
    stage.dataset.accent = line ? (line.accent || 'gold') : 'gold';
    lineEl.dataset.line = String(index);
    lineEl.textContent = '';
    if (!line) {
      lineEl.setAttribute('aria-label', '');
      prevEl.textContent = '';
      nextEl.textContent = '';
      return;
    }
    lineEl.setAttribute('aria-label', line.text);
    let charIndex = 0;
    line.text.split(/\s+/).forEach((word, wordIndex, words) => {
      const wordEl = document.createElement('span');
      wordEl.className = 'khe-uoc-word';
      wordEl.style.setProperty('--wi', String(wordIndex));
      wordEl.setAttribute('aria-hidden', 'true');
      // Keep connected script letters together so the font can shape the word.
      for (const char of line.accent === 'rose' ? [word] : word) {
        const charEl = document.createElement('span');
        charEl.className = 'khe-uoc-char';
        charEl.style.setProperty('--ci', String(charIndex));
        charEl.textContent = char;
        wordEl.appendChild(charEl);
        charIndex += 1;
      }
      lineEl.appendChild(wordEl);
      if (wordIndex < words.length - 1) {
        lineEl.appendChild(document.createTextNode(' '));
        charIndex += 1;
      }
    });
    prevEl.textContent = index > 0 ? lines[index - 1].text : '';
    nextEl.textContent = index + 1 < lines.length ? lines[index + 1].text : '';
  }

  function activeAt(time) {
    let found = 0; // Show the first line during the short pickup.
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].at <= time + 1e-6) found = i;
      else break;
    }
    return found;
  }

  function resizeCanvas() {
    if (!ctx) return;
    const w = Math.max(1, stage.clientWidth || window.innerWidth || 1);
    const h = Math.max(1, stage.clientHeight || window.innerHeight || 1);
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    const cw = Math.round(w * scale);
    const ch = Math.round(h * scale);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function clearCanvas() {
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  function drawCanvas(time, dt) {
    if (!ctx || isReduced()) return;
    const w = stage.clientWidth || window.innerWidth || 1;
    const h = stage.clientHeight || window.innerHeight || 1;
    ctx.clearRect(0, 0, w, h);
    // Aurora mềm phía sau chữ.
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let band = 0; band < 3; band++) {
      const cx = w * (0.22 + band * 0.28 + Math.sin(time * 0.16 + band * 1.7) * 0.08);
      const cy = h * (0.18 + Math.sin(time * 0.21 + band) * 0.05);
      const rx = w * (0.34 + band * 0.05);
      const ry = h * 0.34;
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
      const hue = band === 0 ? '140, 233, 213' : band === 1 ? '255, 195, 220' : '243, 198, 107';
      glow.addColorStop(0, `rgba(${hue}, ${(0.14 + 0.03 * Math.sin(time * 0.5 + band)).toFixed(3)})`);
      glow.addColorStop(1, `rgba(${hue}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, -0.22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // Sao lấp lánh.
    for (const star of stars) {
      const alpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(time * 0.8 + star.phase));
      ctx.fillStyle = `rgba(255, 244, 214, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(star.x * w, star.y * h, star.r, 0, Math.PI * 2);
      ctx.fill();
      // Four-point glints answer the downbeat of each three-beat bar.
      if (star.r > 1.75) {
        const x = star.x * w, y = star.y * h;
        const ray = star.r * (2.4 + 1.8 * Math.cos((time - .4) * Math.PI + star.phase));
        ctx.beginPath();
        ctx.moveTo(x, y - ray * 1.7);
        ctx.quadraticCurveTo(x, y, x + ray, y);
        ctx.quadraticCurveTo(x, y, x, y + ray * 1.7);
        ctx.quadraticCurveTo(x, y, x - ray, y);
        ctx.quadraticCurveTo(x, y, x, y - ray * 1.7);
        ctx.fill();
      }
    }
    // Tuyết nhẹ trôi.
    for (const p of particles) {
      p.x = (p.x + p.vx * dt + 1) % 1;
      p.y = (p.y + p.vy * dt + 1) % 1;
      const drift = Math.sin(time * 0.7 + p.phase) * 0.006;
      const x = (p.x + drift + 1) % 1 * w;
      const y = p.y * h;
      ctx.fillStyle = `rgba(255, 250, 236, ${(0.28 + 0.28 * Math.sin(time + p.phase)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function snapshot() {
    const t = state === 'playing' && !frozen ? currentSeconds() : currentTime;
    const index = activeAt(t);
    return {
      mounted: true,
      state,
      reason,
      done: state === 'done',
      time: round3(t),
      duration: round3(duration),
      progress: round3(duration > 0 ? clamp(t / duration, 0, 1) : 0),
      lineIndex: index,
      line: index >= 0 ? lines[index].text : '',
      lineCount: lines.length,
      frozen,
      reduced: isReduced(),
      accent: index >= 0 ? (lines[index].accent || 'gold') : 'gold',
      source: audioActive ? 'audio' : 'clock',
      track: {
        enabled: hasAudioTrack,
        active: audioActive,
        lrcLoaded,
        muted: !audioActive || audio?.muted,
        title: hasAudioTrack && KHE_UOC_TRACK.title ? KHE_UOC_TRACK.title : '',
        credit: hasAudioTrack && KHE_UOC_TRACK.credit ? KHE_UOC_TRACK.credit : '',
      },
    };
  }

  function render(time) {
    currentTime = clamp(time, 0, duration);
    const index = activeAt(currentTime);
    if (index !== lineIndex) {
      lineIndex = index;
      paintLine(index);
      stage.dataset.line = String(index);
      container.dataset.line = String(index);
      countEl.textContent = `${String(index + 1).padStart(2, '0')} / ${String(lines.length).padStart(2, '0')}`;
    }
    const ratio = duration > 0 ? clamp(currentTime / duration, 0, 1) : 0;
    barEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
    barEl.style.setProperty('--khe-progress', ratio.toFixed(4));
    stage.dataset.progress = ratio.toFixed(3);
    stage.dataset.time = currentTime.toFixed(2);
    container.dataset.progress = ratio.toFixed(3);
  }

  function removeListeners() {
    clearTimeout(timer);
    pending.abort();
    soundEl.removeEventListener('click', toggleSound);
    document.removeEventListener('keydown', onKeyDown, true);
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('resize', onResize);
    skipEl.removeEventListener('click', onSkipClick);
  }

  function updateSound() {
    soundEl.hidden = !audio || !!audio.error;
    soundEl.textContent = audioActive && !audio.muted ? 'Tắt nhạc' : 'Bật nhạc';
  }

  function playAudio() {
    if (!audio || finished) return;
    if (document.hidden) { resumeAudio = true; return; }
    audio.currentTime = currentSeconds();
    audio.play().catch(updateSound);
  }

  function toggleSound() {
    if (!audio) return;
    if (!audio.volume) audio.volume = .42;
    audio.muted = audioActive && !audio.muted;
    if (!audioActive) playAudio();
    updateSound();
  }

  function onAudioPlaying() {
    if (!audio || audio.paused) return;
    const time = currentSeconds();
    if (!audioActive && Math.abs(audio.currentTime - time) > .1) audio.currentTime = time;
    audioActive = true;
    updateSound();
  }

  function onAudioInactive() {
    if (audioActive && audio) {
      currentTime = audio.error ? currentTime : audio.currentTime;
      clockShift = (pausedAt || nowMs()) - clockStart - currentTime * 1000;
    }
    audioActive = false;
    updateSound();
  }

  function releaseAudio() {
    audioActive = false;
    if (!audio) return;
    const media = audio;
    audio = null;
    URL.revokeObjectURL(audioUrl);
    media.removeEventListener('playing', onAudioPlaying);
    media.removeEventListener('pause', onAudioInactive);
    media.removeEventListener('ended', onAudioInactive);
    media.removeEventListener('error', onAudioInactive);
    try { media.pause(); } catch { /* đã dừng */ }
    media.removeAttribute('src');
    try { media.load(); } catch { /* bỏ qua */ }
  }

  function clearWindowHook() {
    if (kheUocApi && window.__kheUoc === kheUocApi) delete window.__kheUoc;
    kheUocApi = null;
  }

  function destroy() {
    if (destroyed || finished) return;
    destroyed = true;
    finished = true;
    state = 'destroyed';
    reason = 'destroy';
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    stage.dataset.state = 'destroyed';
    container.dataset.state = 'destroyed';
    removeListeners();
    releaseAudio();
    clearWindowHook();
  }

  function finish(why) {
    if (finished || destroyed) return;
    const at = currentSeconds();
    finished = true;
    state = 'done';
    reason = why;
    if (why === 'skip' && !frozen) currentTime = at;
    else if (!frozen) currentTime = Math.max(currentTime, duration);
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    stage.dataset.state = 'done';
    container.dataset.state = 'done';
    container.dataset.reason = why;
    removeListeners();
    releaseAudio();
    clearWindowHook();
    window.dispatchEvent(new CustomEvent('noel:film-done', { detail: { reason: why, time: round3(currentTime) } }));
  }

  function frame(now) {
    if (state !== 'playing' || destroyed) return;
    const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000 || 0.016));
    lastFrame = now;
    const time = currentSeconds();
    render(time);
    if (!isReduced()) {
      if (!canvas.width || !canvas.height) resizeCanvas();
      drawCanvas(time, dt);
    }
    if (!frozen && time >= duration - 0.001) {
      finish('complete');
      return;
    }
    if (isReduced()) timer = setTimeout(() => frame(nowMs()), 100);
    else raf = requestAnimationFrame(frame);
  }

  function onKeyDown(event) {
    if (event.isComposing || event.keyCode === 229 || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;
    // A skip link, logo link or the motion switch must keep its own keyboard
    // activation. Only film keys on the stage/body or the film's skip button
    // finish the film.
    const control = event.target?.closest?.('a[href], button, input, select, textarea, summary, [contenteditable="true"]');
    if (control && control !== skipEl && !(control === soundEl && event.key === 'Escape')) return;
    if (event.code === 'Escape' || event.code === 'Enter' || event.code === 'Space' || event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      finish('skip');
    }
  }

  let resumeAudio = false;
  function onVisibility() {
    if (document.hidden) {
      if (pausedAt) return;
      currentTime = currentSeconds();
      pausedAt = nowMs();
      resumeAudio = !!audio && !audio.paused;
      audio?.pause();
    } else if (pausedAt) {
      clockShift = nowMs() - clockStart - currentTime * 1000;
      pausedAt = 0;
      if (resumeAudio) playAudio();
    }
  }

  function onResize() {
    resizeCanvas();
    if (frozen || isReduced()) {
      if (frozen && state === 'playing') drawCanvas(currentTime, 0.016);
      else clearCanvas();
    }
  }

  function onSkipClick(event) {
    event.preventDefault();
    finish('skip');
  }

  skipEl.addEventListener('click', onSkipClick);
  document.addEventListener('keydown', onKeyDown, true);
  document.addEventListener('visibilitychange', onVisibility);
  if (document.hidden) onVisibility();
  window.addEventListener('resize', onResize);

  if (hasAudioTrack && !frozen) {
    soundEl.addEventListener('click', toggleSound);
    (async () => {
      try {
        const response = await fetch(KHE_UOC_TRACK.lrc, { signal: pending.signal });
        if (!response.ok) return;
        const parsed = parseLrc(await response.text());
        if (!finished && parsed.length === originalLines.length && parsed.every(l => l.at < duration)) {
          lines = parsed.map((line, i) => ({ ...line, accent: originalLines[i].accent }));
          lrcLoaded = true;
          if (lines.some((l, i) => l.text !== originalLines[i].text)) lineIndex = -2;
        }
      } catch { /* Khi không tải được LRC, giữ lời tích hợp. */ }
    })();
    // A complete, small file can be served offline without intercepting Range requests.
    (async () => {
      try {
        const response = await fetch(KHE_UOC_TRACK.audio, { signal: pending.signal });
        if (!response.ok) return;
        const blob = await response.blob();
        if (finished) return;
        audio = new Audio();
        audioUrl = URL.createObjectURL(blob);
        audio.src = audioUrl;
        let volume = .42;
        try { volume = Number(localStorage.getItem('noel-volume-v1') ?? .42); } catch { /* private storage */ }
        audio.volume = volume >= 0 && volume <= 1 ? volume : .42;
        audio.muted = !audio.volume;
        audio.addEventListener('playing', onAudioPlaying);
        audio.addEventListener('pause', onAudioInactive);
        audio.addEventListener('ended', onAudioInactive);
        audio.addEventListener('error', onAudioInactive);
        updateSound();
        if (!audio.muted) playAudio();
      } catch { releaseAudio(); updateSound(); }
    })();
  }

  kheUocApi = {
    seek(value) {
      const t = Number(value);
      if (!Number.isFinite(t)) return snapshot();
      const clamped = clamp(t, 0, duration);
      if (audio) audio.currentTime = clamped;
      clockShift = nowMs() - clockStart - clamped * 1000;
      currentTime = clamped;
      render(clamped);
      if (frozen || state !== 'playing') drawCanvas(clamped, 0.016);
      return snapshot();
    },
    snapshot,
    complete() { finish('complete'); return snapshot(); },
    skip() { finish('skip'); return snapshot(); },
    destroy,
  };
  window.__kheUoc = kheUocApi;

  paintLine(-1);
  resizeCanvas();
  render(initialTime);
  stage.dataset.state = 'playing';
  container.dataset.state = 'playing';
  if (frozen) {
    drawCanvas(initialTime, 0.016);
  } else {
    lastFrame = nowMs();
    raf = requestAnimationFrame(frame);
  }
  try { skipEl.focus({ preventScroll: true }); } catch { /* bỏ qua */ }

  return {
    destroy,
    complete: () => finish('complete'),
    skip: () => finish('skip'),
    snapshot,
    seek: value => kheUocApi?.seek(value),
    get state() { return state; },
  };
}

let observer = null;
let mounted = null;
function scanForFilm() {
  if (typeof document === 'undefined') return;
  const container = document.querySelector('#khe-uoc-film');
  if (mounted && (mounted.container !== container || !mounted.stage.isConnected)) {
    mounted.film.destroy();
    mounted = null;
  }
  // The intro can mount again after returning from the room. Keep watching
  // for a fresh film container instead of mounting only once per page.
  if (!container || container.querySelector(':scope > .khe-uoc-stage')) return;
  const film = mountKheUocFilm(container);
  if (film) mounted = { container, stage: container.querySelector('.khe-uoc-stage'), film };
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  const boot = () => {
    scanForFilm();
    if (observer) return;
    observer = new MutationObserver(scanForFilm);
    observer.observe(document.documentElement, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
}

export { KHE_UOC_FILM };
