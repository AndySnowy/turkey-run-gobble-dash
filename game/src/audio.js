// Synthesized sounds: no audio files, every effect is built with WebAudio.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.alarmUntil = 0;
  }

  ensure() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.ctx = new AudioContext();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, dur, type, vol, slideTo) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  noise(dur, vol, low) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const length = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = low || 900;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start(now);
  }

  click() {
    this.tone(660, 0.07, 'triangle', 0.12);
  }

  jump() {
    this.tone(280, 0.18, 'sine', 0.16, 620);
  }

  dash() {
    this.noise(0.22, 0.18, 2400);
    this.tone(180, 0.2, 'sawtooth', 0.07, 720);
  }

  pickup() {
    this.tone(880, 0.09, 'triangle', 0.14);
    setTimeout(() => this.tone(1320, 0.12, 'triangle', 0.12), 70);
  }

  golden() {
    [880, 1108, 1318, 1760].forEach((f, i) => setTimeout(() => this.tone(f, 0.12, 'triangle', 0.13), i * 70));
  }

  hit() {
    this.noise(0.25, 0.3, 500);
    this.tone(140, 0.3, 'sawtooth', 0.18, 55);
  }

  gobble() {
    const notes = [420, 380, 460, 340, 500];
    notes.forEach((f, i) => setTimeout(() => this.tone(f, 0.09, 'square', 0.09, f * 0.8), i * 95));
  }

  alarm() {
    const now = performance.now();
    if (now < this.alarmUntil) return;
    this.alarmUntil = now + 900;
    this.tone(520, 0.16, 'square', 0.08, 780);
    setTimeout(() => this.tone(780, 0.16, 'square', 0.08, 520), 180);
  }

  stageClear() {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.16, 'triangle', 0.14), i * 110));
  }

  fanfare() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.15), i * 130));
  }

  caught() {
    [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, 0.28, 'sawtooth', 0.12), i * 180));
  }
}
