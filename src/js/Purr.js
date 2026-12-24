// Purr.js: a soft looping purr made with Web Audio
export class Purr {
  constructor() {
    // Browsers only allow audio after a click, so wake it on the first one
    window.addEventListener?.('pointerdown', () => this.audio?.resume());
  }

  start() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx || this.nodes) return;
    const a = this.audio ||= new AudioCtx();
    a.resume();
    const tone = a.createOscillator(), soft = a.createBiquadFilter();
    const pulse = a.createOscillator(), depth = a.createGain(), volume = a.createGain();
    const master = a.createGain();
    tone.type = 'sawtooth';
    tone.frequency.value = 52;
    soft.type = 'lowpass';
    soft.frequency.value = 280;
    pulse.frequency.value = 24;   // the rattle of a purr
    depth.gain.value = 0.5;
    volume.gain.value = 0.5;
    master.gain.setValueAtTime(0, a.currentTime);
    master.gain.linearRampToValueAtTime(0.25, a.currentTime + 0.3);
    pulse.connect(depth).connect(volume.gain);
    tone.connect(soft).connect(volume).connect(master).connect(a.destination);
    tone.start();
    pulse.start();
    this.nodes = { tone, pulse, master };
  }

  stop() {
    if (!this.nodes) return;
    const { tone, pulse, master } = this.nodes, end = this.audio.currentTime + 0.25;
    master.gain.linearRampToValueAtTime(0, end);
    tone.stop(end);
    pulse.stop(end);
    this.nodes = null;
  }
}