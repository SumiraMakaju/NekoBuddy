/**
 * ParticleSystem.js — Cute particle effects for NekoBuddy
 * 
 * Supports: hearts, Zzz, sparkles, music notes, confetti, sweat drops.
 * Particles are drawn on Canvas with physics (velocity, gravity, fade-out).
 */
export class ParticleSystem {

  constructor() {
    /** @type {Particle[]} Active particles */
    this.particles = [];
  }

  /**
   * Emit particles at a position.
   * @param {'hearts'|'zzz'|'sparkles'|'notes'|'confetti'|'sweat'} type
   * @param {number} x  Center X position
   * @param {number} y  Center Y position
   * @param {number} count  Number of particles to emit
   */
  emit(type, x, y, count = 5) {
    for (let i = 0; i < count; i++) {
      this.particles.push(this._create(type, x, y));
    }
  }

  /** Update all particles (call each frame) */
  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      p.rotation += p.rotSpeed;

      // Gravity effects
      if (p.type === 'confetti') p.vy += 0.06;
      if (p.type === 'sweat')   p.vy += 0.04;

      // Remove dead particles
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  /** Draw all particles on the canvas */
  draw(ctx) {
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      switch (p.type) {
        case 'hearts':   this._heart(ctx, p.size); break;
        case 'zzz':      this._zzz(ctx, p.size); break;
        case 'sparkles': this._sparkle(ctx, p.size); break;
        case 'notes':    this._note(ctx, p.size); break;
        case 'confetti': this._confetti(ctx, p.size, p.color); break;
        case 'sweat':    this._sweat(ctx, p.size); break;
      }

      ctx.restore();
    }
  }

  /** Check if any particles are alive */
  get active() {
    return this.particles.length > 0;
  }



  _create(type, x, y) {
    const base = {
      x, y, type,
      vx: (Math.random() - 0.5) * 2,
      vy: -Math.random() * 2 - 1,
      life: 1,
      decay: 0.012,
      size: 10 + Math.random() * 6,
      rotation: 0,
      rotSpeed: 0,
      color: null,
    };

    switch (type) {
      case 'hearts':
        base.vy = -1.5 - Math.random() * 1.2;
        base.vx = (Math.random() - 0.5) * 1.8;
        base.decay = 0.014;
        base.size = 12 + Math.random() * 6;
        break;

      case 'zzz':
        base.vy = -0.4 - Math.random() * 0.3;
        base.vx = 0.3 + Math.random() * 0.3;
        base.decay = 0.006;
        base.size = 16 + Math.random() * 6;
        base.rotation = -0.15;
        break;

      case 'sparkles':
        base.vy = -2.5 - Math.random() * 2;
        base.vx = (Math.random() - 0.5) * 3.5;
        base.decay = 0.02;
        base.size = 5 + Math.random() * 7;
        base.rotSpeed = (Math.random() - 0.5) * 0.15;
        break;

      case 'notes':
        base.vy = -1.2 - Math.random() * 0.8;
        base.vx = (Math.random() - 0.5) * 2;
        base.decay = 0.01;
        base.size = 16;
        base.rotSpeed = (Math.random() - 0.5) * 0.05;
        break;

      case 'confetti':
        base.vy = -3 - Math.random() * 2;
        base.vx = (Math.random() - 0.5) * 5;
        base.decay = 0.006;
        base.size = 8 + Math.random() * 4;
        base.rotSpeed = (Math.random() - 0.5) * 0.2;
        base.color = ['#FF6B8A', '#FFD700', '#7ED321', '#4ECDC4', '#A8D8EA', '#FF8A9E'][
          Math.floor(Math.random() * 6)
        ];
        break;

      case 'sweat':
        base.vy = 0.8 + Math.random() * 0.5;
        base.vx = (Math.random() - 0.5) * 0.4;
        base.decay = 0.025;
        base.size = 5 + Math.random() * 3;
        break;
    }

    return base;
  }


  /** ❤️ Heart shape */
  _heart(ctx, s) {
    ctx.fillStyle = '#FF6B8A';
    ctx.beginPath();
    const hs = s / 2;
    ctx.moveTo(0, hs * 0.6);
    ctx.bezierCurveTo(-hs * 1.1, hs * 0.1, -hs * 1.1, -hs * 0.8, 0, -hs * 0.3);
    ctx.bezierCurveTo(hs * 1.1, -hs * 0.8, hs * 1.1, hs * 0.1, 0, hs * 0.6);
    ctx.fill();
  }

  /** 💤 Zzz text */
  _zzz(ctx, s) {
    ctx.font = `bold ${s}px "Segoe UI", Arial, sans-serif`;
    ctx.fillStyle = '#A8D8EA';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Z', 0, 0);
  }

  /** ✨ Four-pointed sparkle star */
  _sparkle(ctx, s) {
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? s / 2 : s / 6;
      const a = (i * Math.PI) / 4;
      if (i === 0) ctx.moveTo(r * Math.cos(a), r * Math.sin(a));
      else ctx.lineTo(r * Math.cos(a), r * Math.sin(a));
    }
    ctx.closePath();
    ctx.fill();
  }

  /** 🎵 Music note */
  _note(ctx, s) {
    ctx.font = `${s}px "Segoe UI", Arial, sans-serif`;
    ctx.fillStyle = '#FF8A9E';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const notes = ['♪', '♫', '♬'];
    ctx.fillText(notes[Math.floor(Math.random() * 100) % 3], 0, 0);
  }

  /** 🎊 Confetti rectangle */
  _confetti(ctx, s, color) {
    ctx.fillStyle = color || '#FFD700';
    ctx.fillRect(-s / 2, -s / 4, s, s / 2);
  }

  /** 💧 Sweat drop */
  _sweat(ctx, s) {
    ctx.fillStyle = '#87CEEB';
    ctx.beginPath();
    ctx.moveTo(0, -s / 2);
    ctx.quadraticCurveTo(s / 2, s * 0.1, 0, s / 2);
    ctx.quadraticCurveTo(-s / 2, s * 0.1, 0, -s / 2);
    ctx.fill();
  }
}
