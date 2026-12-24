// Synthesised harbour sounds — no audio files, everything is oscillators
// and filtered noise shaped at play time. Starts only after a user gesture.
export class ValeAudio {
  constructor() { this.ctx = null; this.muted = false; this.step = 0; }
  wake() {
    if (this.ctx) { this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC(); this.master = this.ctx.createGain();
    this.master.gain.value = .5; this.master.connect(this.ctx.destination);
    this.ambient();
  }
  tone(f, d = .18, type = 'sine', v = .16, slide = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + d + .02);
  }
  noise(d = .25, v = .08, freq = 700) {
    if (!this.ctx || this.muted) return;
    const n = this.ctx.sampleRate * d, buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const ch = buf.getChannelData(0); for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = this.ctx.createGain(); g.gain.value = v;
    src.connect(f); f.connect(g); g.connect(this.master); src.start();
  }
  ambient() { // gentle plucked loop in a coastal pentatonic
    const notes = [262, 294, 330, 392, 440, 392, 330, 294]; let i = 0;
    this.timer = setInterval(() => { if (!this.muted) { this.tone(notes[i % 8], .7, 'triangle', .045); if (i % 4 === 0) this.noise(1.4, .018, 420); } i++; }, 1150);
  }
  footstep() { this.noise(.07, .035, 300 + (this.step++ % 2) * 90); }
  gull() { this.tone(1180, .22, 'sawtooth', .025, -520); }
  pickup() { this.tone(880, .12, 'sine', .14); setTimeout(() => this.tone(1318, .2, 'sine', .12), 70); }
  chime() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, .5, 'triangle', .13), i * 110)); }
  bell() { this.tone(196, 1.6, 'sine', .22); this.tone(294, 1.1, 'sine', .1); }
  blip() { this.tone(620 + Math.random() * 160, .06, 'square', .035); }
  creak() { this.tone(140, .35, 'sawtooth', .03, 70); this.noise(.3, .03, 900); }
  splash() { this.noise(.35, .07, 1100); }
  festival() { [392, 523, 659, 784, 1046, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, .8, 'triangle', .14), i * 160)); this.bell(); }
  toggle() { this.muted = !this.muted; return this.muted; }
}
