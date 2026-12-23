export class SoundEngine {

  constructor() {
    /** @type {AudioContext|null} Lazy-initialized on first play */
    this.ctx = null;
    /** Whether sounds are enabled */
    this.enabled = true;
    /** Master volume (0 to 1) */
    this.volume = 0.4;
  }

  /**
   * Play a sound effect.
   * @param {'meow'|'purr'|'bell'|'pop'|'happy'|'sleepy'|'chirp'|'alert'} sound
   */
  play(sound) {
    if (!this.enabled) return;
    this._init();

    switch (sound) {
      case 'meow':   this._meow(); break;
      case 'purr':   this._purr(); break;
      case 'bell':   this._bell(); break;
      case 'pop':    this._pop(); break;
      case 'happy':  this._happy(); break;
      case 'sleepy': this._sleepy(); break;
      case 'chirp':  this._chirp(); break;
      case 'alert':  this._alert(); break;
    }
  }

  /** Toggle sound on/off */
  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }


  _init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    // Resume if suspended (browsers require user gesture)
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  /** Create a gain node connected to destination with master volume */
  _makeGain() {
    const gain = this.ctx.createGain();
    gain.connect(this.ctx.destination);
    return gain;
  }

  _meow() {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this._makeGain();
    osc.connect(gain);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(700, now);
    osc.frequency.exponentialRampToValueAtTime(500, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(380, now + 0.3);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(this.volume * 0.6, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    osc.start(now);
    osc.stop(now + 0.42);
  }

  /** 😺 Purr — low-frequency rumble with amplitude modulation */
  _purr() {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const gain = this._makeGain();

    osc.connect(gain);
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(65, now);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(22, now);
    lfoGain.gain.setValueAtTime(this.volume * 0.25, now);

    gain.gain.setValueAtTime(this.volume * 0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.7);
    lfo.stop(now + 0.7);
  }


  _bell() {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this._makeGain();
    osc.connect(gain);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(1100, now + 0.02);

    gain.gain.setValueAtTime(this.volume * 0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    osc.start(now);
    osc.stop(now + 0.52);
  }

  _pop() {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this._makeGain();
    osc.connect(gain);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.08);

    gain.gain.setValueAtTime(this.volume * 0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.start(now);
    osc.stop(now + 0.13);
  }

  _happy() {
    const now = this.ctx.currentTime;
    const notes = [523, 659, 784]; // C5, E5, G5

    notes.forEach((freq, i) => {
      const delay = i * 0.1;
      const osc = this.ctx.createOscillator();
      const gain = this._makeGain();
      osc.connect(gain);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);

      gain.gain.setValueAtTime(0, now + delay);
      gain.gain.linearRampToValueAtTime(this.volume * 0.4, now + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.18);

      osc.start(now + delay);
      osc.stop(now + delay + 0.2);
    });
  }

  _sleepy() {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this._makeGain();
    osc.connect(gain);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(350, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.6);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(this.volume * 0.25, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

    osc.start(now);
    osc.stop(now + 0.72);
  }


  _chirp() {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this._makeGain();
    osc.connect(gain);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.06);

    gain.gain.setValueAtTime(this.volume * 0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.start(now);
    osc.stop(now + 0.12);
  }


  _alert() {
    const now = this.ctx.currentTime;

    [0, 0.2].forEach((delay) => {
      const osc = this.ctx.createOscillator();
      const gain = this._makeGain();
      osc.connect(gain);

      osc.type = 'square';
      osc.frequency.setValueAtTime(800, now + delay);

      gain.gain.setValueAtTime(0, now + delay);
      gain.gain.linearRampToValueAtTime(this.volume * 0.2, now + delay + 0.01);
      gain.gain.setValueAtTime(this.volume * 0.2, now + delay + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.15);

      osc.start(now + delay);
      osc.stop(now + delay + 0.16);
    });
  }
}
