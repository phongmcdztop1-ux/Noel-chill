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

class TinyRhythm extends HTMLElement {
  connectedCallback() {
    this.innerHTML = '<button type="button" class="rhythm-toggle" aria-pressed="false">Nhảy theo nhạc</button><label class="rhythm-level">Độ nhún<select aria-label="Cường độ Tiny nhảy"><option value=".45">Nhẹ</option><option value=".75" selected>Vừa</option><option value="1">Rộn ràng</option></select></label><span class="rhythm-status" role="status"></span>';
    this.button = this.querySelector('button');
    this.status = this.querySelector('[role=status]');
    this.level = this.querySelector('select');
    this.active = false;
    this.audio = null;
    this.context = null;
    this.frame = 0;
    this.energy = 0;
    this.toggle = async () => {
      this.active = !this.active;
      this.button.setAttribute('aria-pressed', String(this.active));
      if (this.active) await this.start(); else this.stop();
    };
    this.button.addEventListener('click', this.toggle);
    this.play = () => { if (this.active) this.start(); };
    this.pause = () => this.stop();
    this.listen = event => {
      if (event.target.id !== 'audio') return;
      this.audio = event.target;
      if (event.type === 'playing') this.play();
      else if (event.type === 'emptied') this.release();
      else this.pause();
    };
    for (const name of ['playing','pause','emptied','ended']) document.addEventListener(name,this.listen,true);
    this.visibility = () => { if (document.hidden) this.stop(); else if (this.active) this.start(); };
    document.addEventListener('visibilitychange',this.visibility);
    this.observer = new MutationObserver(() => {
      if (document.documentElement.dataset.motion === 'reduce') this.stop();
      else if (this.active) this.start();
    });
    this.observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  }
  async start() {
    const audio = this.audio = document.getElementById('audio');
    if (!audio || !this.active || this.starting || this.frame) return;
    if (document.hidden || document.documentElement.dataset.motion === 'reduce') {
      this.status.textContent = 'Đã giảm chuyển động'; return;
    }
    if (audio.paused) { this.status.textContent = 'Bật nhạc để Tiny bắt nhịp'; return; }
    const url = new URL(audio.currentSrc || audio.src,location.href);
    if ((url.origin !== location.origin && url.protocol !== 'blob:') || !audio.captureStream || !window.AudioContext) {
      this.status.textContent = 'Tiny dùng nhịp có sẵn với nguồn nhạc này'; return;
    }
    this.starting = true;
    try {
      if (!this.context) {
        this.context = new AudioContext();
        this.stream = audio.captureStream();
        this.source = this.context.createMediaStreamSource(this.stream);
        this.analyser = this.context.createAnalyser();this.analyser.fftSize = 1024;
        this.source.connect(this.analyser);
        this.data = new Uint8Array(this.analyser.frequencyBinCount);
      }
      const context = this.context;
      await context.resume();
      if (this.context !== context || !this.isConnected || !this.active || audio.paused || document.hidden || document.documentElement.dataset.motion === 'reduce') return;
      this.status.textContent = 'Tiny đang nghe nhịp bass';
      const tick = () => {
        this.analyser.getByteFrequencyData(this.data);
        const target = bassLevel(this.data,this.context.sampleRate,this.analyser.fftSize);
        this.energy += (target - this.energy) * .22;
        const strength = this.energy * Number(this.level.value);
        const root = document.documentElement;
        root.dataset.tinyRhythm = 'live';
        root.style.setProperty('--tiny-lift',`${(-strength * 13).toFixed(2)}px`);
        root.style.setProperty('--tiny-scale',(1 + strength * .035).toFixed(3));
        this.frame = requestAnimationFrame(tick);
      };
      this.frame = requestAnimationFrame(tick);
    } catch {
      this.status.textContent = 'Tiny dùng nhịp có sẵn trên trình duyệt này';
      this.release();
    } finally { this.starting = false; }
  }
  stop() {
    cancelAnimationFrame(this.frame); this.frame = 0; this.energy = 0;
    delete document.documentElement.dataset.tinyRhythm;
    document.documentElement.style.removeProperty('--tiny-lift');
    document.documentElement.style.removeProperty('--tiny-scale');
    this.context?.suspend().catch(()=>{});
    if (this.status) this.status.textContent = this.active ? 'Tiny đang nghỉ nhịp' : '';
  }
  release() {
    this.stop();this.source?.disconnect();
    this.stream?.getTracks().forEach(track=>track.stop());
    this.context?.close().catch(()=>{});this.context=null;
  }
  disconnectedCallback() {
    this.active=false; this.release();this.observer.disconnect();
    this.button.removeEventListener('click',this.toggle);
    for (const name of ['playing','pause','emptied','ended']) document.removeEventListener(name,this.listen,true);
    document.removeEventListener('visibilitychange',this.visibility);
  }
}
customElements.define('tiny-rhythm',TinyRhythm);
document.addEventListener('visibilitychange',()=>{
  document.documentElement.toggleAttribute('data-page-hidden',document.hidden);
});
