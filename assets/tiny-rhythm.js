// Analyse a captured copy of local audio. The original audio output is untouched.
// captureStream is optional: unsupported/CORS sources keep the CSS dance.
export function bassLevel(data, sampleRate, fftSize) {
  const end = Math.min(data.length - 1, Math.floor(180 * fftSize / sampleRate));
  const start = Math.max(1, Math.ceil(45 * fftSize / sampleRate));
  if (end < start) return 0;
  let sum = 0;
  for (let i = start; i <= end; i++) sum += data[i] / 255;
  return Math.min(1, sum / (end - start + 1));
}

const BEAT_INTERVAL = 90; // ms between public 'noel:bass' events (~11 Hz)
const EQ_BARS = 7;
const AUDIO_EVENTS = ['playing', 'pause', 'emptied', 'ended'];
const DEFAULT_LEVEL = .75;
const STATUS = {
  reduced: 'Đã giảm chuyển động',
  paused: 'Bật nhạc để Tiny bắt nhịp',
  fallbackSource: 'Tiny dùng nhịp có sẵn với nguồn nhạc này',
  listening: 'Tiny đang nghe nhịp bass',
  fallbackBrowser: 'Tiny dùng nhịp có sẵn trên trình duyệt này',
  resting: 'Tiny đang nghỉ nhịp',
};

class TinyRhythm extends HTMLElement {
  connectedCallback() {
    this.innerHTML = '<button type="button" class="rhythm-toggle" aria-pressed="false">Nhảy theo nhạc</button><label class="rhythm-level"><span>Độ nhún</span><select aria-label="Cường độ Tiny nhảy"><option value=".45">Nhẹ</option><option value=".75" selected>Vừa</option><option value="1">Rộn ràng</option></select></label><span class="rhythm-status" role="status" aria-live="polite"></span>';
    this.button = this.querySelector('button');
    this.status = this.querySelector('[role=status]');
    this.level = this.querySelector('select');
    this.active = false;
    this.audio = null;
    this.context = null;
    this.frame = 0;
    this.energy = 0;
    this.eq = null;
    this.lastBeat = -Infinity;
    this.wasLive = false;
    this.starting = false;
    this.queued = false;
    if (typeof this.token !== 'number') this.token = 0;
    this.toggle = () => {
      this.active = !this.active;
      this.button.setAttribute('aria-pressed', String(this.active));
      if (this.active) this.start(); else this.stop();
    };
    this.button.addEventListener('click', this.toggle);
    this.play = () => { if (this.active) this.start(); };
    this.pause = () => this.stop();
    this.listen = event => {
      if (event.target?.id !== 'audio') return;
      this.audio = event.target;
      if (event.type === 'playing') this.play();
      else if (event.type === 'emptied') this.release();
      else this.pause();
    };
    for (const name of AUDIO_EVENTS) document.addEventListener(name, this.listen, true);
    this.visibility = () => { if (document.hidden) this.stop(); else if (this.active) this.start(); };
    document.addEventListener('visibilitychange', this.visibility);
    this.observer = new MutationObserver(() => {
      if (document.documentElement.dataset.motion === 'reduce') this.stop();
      else if (this.active) this.start();
    });
    this.observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
  }
  setStatus(text) {
    if (this.status && this.status.textContent !== text) this.status.textContent = text;
  }
  // Decorative equalizer: lives inside .music-card when present, otherwise stays
  // inside this element. Always aria-hidden and hidden until live analysis runs.
  ensureEq() {
    if (!this.eq || !this.eq.isConnected) {
      this.eq = document.createElement('span');
      this.eq.className = 'bass-eq';
      this.eq.setAttribute('aria-hidden', 'true');
      this.eq.innerHTML = '<i></i>'.repeat(EQ_BARS);
      this.eq.hidden = true;
    }
    const host = document.querySelector('.music-card') || this;
    if (this.eq.parentNode !== host) host.append(this.eq);
    return this.eq;
  }
  emitBeat(energy, level) {
    document.dispatchEvent(new CustomEvent('noel:bass', { detail: { energy, level } }));
  }
  async start() {
    if (!this.active || !this.isConnected || this.frame) return;
    if (this.starting) { this.queued = true; return; }
    this.starting = true;
    const token = ++this.token;
    try {
      const audio = this.audio = document.getElementById('audio');
      if (!audio || document.hidden) return;
      if (document.documentElement.dataset.motion === 'reduce') { this.setStatus(STATUS.reduced); return; }
      if (audio.paused) { this.setStatus(STATUS.paused); return; }
      let url = null;
      try { url = new URL(audio.currentSrc || audio.src, location.href); } catch {}
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!url || (url.origin !== location.origin && url.protocol !== 'blob:') || !audio.captureStream || !AudioContextClass) {
        this.setStatus(STATUS.fallbackSource); return;
      }
      if (!this.context) {
        this.context = new AudioContextClass();
        this.stream = audio.captureStream();
        this.source = this.context.createMediaStreamSource(this.stream);
        this.analyser = this.context.createAnalyser();
        this.analyser.fftSize = 1024;
        this.source.connect(this.analyser);
        this.data = new Uint8Array(this.analyser.frequencyBinCount);
      }
      const context = this.context;
      await context.resume();
      if (this.context !== context || !this.isConnected || !this.active || audio.paused || document.hidden || document.documentElement.dataset.motion === 'reduce') return;
      this.setStatus(STATUS.listening);
      this.lastBeat = -Infinity;
      let tickCount = 0;
      const tick = now => {
        if (!this.context || !this.analyser || !this.data || !this.isConnected || !this.active) { this.frame = 0; return; }
        this.analyser.getByteFrequencyData(this.data);
        const target = bassLevel(this.data, this.context.sampleRate, this.analyser.fftSize);
        this.energy += (target - this.energy) * .22;
        const energy = Math.max(0, Math.min(1, this.energy));
        const rawLevel = Number(this.level?.value);
        const level = Number.isFinite(rawLevel) ? Math.max(0, Math.min(1, rawLevel)) : DEFAULT_LEVEL;
        const strength = energy * level;
        const root = document.documentElement;
        root.dataset.tinyRhythm = 'live';
        root.style.setProperty('--tiny-lift', `${(-strength * 13).toFixed(2)}px`);
        root.style.setProperty('--tiny-scale', (1 + strength * .035).toFixed(3));
        root.style.setProperty('--bass-energy', energy.toFixed(3));
        this.wasLive = true;
        // Re-home the equalizer if the card was remounted while music kept playing.
        if (!this.eq || !this.eq.isConnected) this.ensureEq();
        else if (tickCount % 24 === 0) {
          const host = document.querySelector('.music-card') || this;
          if (this.eq.parentNode !== host) host.append(this.eq);
        }
        if (this.eq) this.eq.hidden = false;
        tickCount++;
        if (typeof now === 'number' && now - this.lastBeat >= BEAT_INTERVAL) {
          this.lastBeat = now;
          this.emitBeat(Number(energy.toFixed(3)), Number(strength.toFixed(3)));
        }
        this.frame = requestAnimationFrame(tick);
      };
      this.frame = requestAnimationFrame(tick);
    } catch {
      this.active = false;
      this.button?.setAttribute('aria-pressed', 'false');
      this.release();
      this.setStatus(STATUS.fallbackBrowser);
    } finally {
      if (this.token === token) {
        this.starting = false;
        if (this.queued) {
          this.queued = false;
          if (this.active && this.isConnected) this.start();
        }
      }
    }
  }
  stop() {
    cancelAnimationFrame(this.frame); this.frame = 0; this.energy = 0;
    const root = document.documentElement;
    delete root.dataset.tinyRhythm;
    root.style.removeProperty('--tiny-lift');
    root.style.removeProperty('--tiny-scale');
    root.style.removeProperty('--bass-energy');
    if (this.eq) this.eq.hidden = true;
    this.context?.suspend?.().catch(() => {});
    this.setStatus(this.active ? STATUS.resting : '');
    if (this.wasLive) { this.wasLive = false; this.lastBeat = -Infinity; this.emitBeat(0, 0); }
  }
  release() {
    this.stop();
    this.source?.disconnect();
    this.stream?.getTracks().forEach(track => track.stop());
    const context = this.context;
    this.context = null;
    this.source = this.analyser = this.data = this.stream = null;
    if (context && context.state !== 'closed') context.close().catch(() => {});
    this.eq?.remove(); this.eq = null;
    this.audio = null;
    this.starting = false;
    this.queued = false;
    this.token++;
  }
  disconnectedCallback() {
    this.active = false;
    this.button?.setAttribute('aria-pressed', 'false');
    this.release();
    this.observer?.disconnect();
    this.button?.removeEventListener('click', this.toggle);
    for (const name of AUDIO_EVENTS) document.removeEventListener(name, this.listen, true);
    document.removeEventListener('visibilitychange', this.visibility);
  }
}
if (!customElements.get('tiny-rhythm')) customElements.define('tiny-rhythm', TinyRhythm);
const syncPageVisibility = () => {
  document.documentElement.toggleAttribute('data-page-hidden', document.hidden);
};
document.addEventListener('visibilitychange', syncPageVisibility);
syncPageVisibility();
