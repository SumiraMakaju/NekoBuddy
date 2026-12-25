import { CatDrawer } from './CatDrawer.js';

export class CatFSM {

  /**
   * @param {CatDrawer} drawer  Cat drawing engine
   * @param {import('./ParticleSystem.js').ParticleSystem} particles
   * @param {import('./SoundEngine.js').SoundEngine} sound
   * @param {number} screenW  Screen width
   * @param {number} screenH  Screen height
   */
  constructor(drawer, particles, sound, screenW, screenH) {
    this.drawer    = drawer;
    this.particles = particles;
    this.sound     = sound;
    this.screenW   = screenW;
    this.screenH   = screenH;

    // Cat Position
    // y = ground line (bottom of paws)
    this.x = screenW / 2;
    this.y = screenH - 30;

    // State
    this.state         = 'idle';
    this.stateTimer    = 0;
    this.stateDuration = 0;
    this.time          = 0;

    // Movement
    this.targetX = this.x;
    this.targetY = this.y;
    this.speed   = 24; // pixels per second

    // Blink System
    this.blinkTimer    = 3 + Math.random() * 4;
    this.isBlinking    = false;
    this.blinkDuration = 0;

    // Interaction Cooldowns
    this.petCooldown = 0;

    // Ear Twitch Timer
    this.earTimer = 2 + Math.random() * 5;
    this.earTwitching = false;
    this.earTwitchSide = 1;
    this.earTwitchDur = 0;

    // Speech Bubble
    this.speechText = '';
    this.speechTimer = 0;

    // State Transition Weights
    this.transitions = {
      idle: [
        { state: 'idle',     weight: 15 },
        { state: 'walking',  weight: 35 },
        { state: 'running',  weight: 22 },
        { state: 'sleeping', weight: 22 },
        { state: 'playing',  weight: 10 },
      ],
      walking:  [{ state: 'idle', weight: 100 }],
      running:  [{ state: 'idle', weight: 100 }],
      sleeping: [{ state: 'idle', weight: 100 }],
      playing:  [{ state: 'idle', weight: 100 }],
    };

    // State Durations (seconds)
    this.durations = {
      idle:     () => 4 + Math.random() * 6,
      walking:  () => 999, // Ends when destination reached
      running:  () => 999,
      sleeping: () => 12 + Math.random() * 18,
      playing:  () => 2 + Math.random() * 3,
    };

    // Start in idle
    this._enterState('idle');


    // Startup greeting
    this._showSpeech("Hi! I'm NekoBuddy! 🐱", 4);
  }

  /** Following: walk (or run, if far) to a spot beside the cursor, then sit */
  _updateFollow(dt) {
    const c = this.drawer.cursor;
    this.stateDuration = 0; // no random behaviour while following
    let dist = 0;
    if (c && !this.isPointOverCat(c.x, c.y)) { // hold still so you can click it
      const side = this.x < c.x ? -90 : 90;
      this.targetX = Math.max(60, Math.min(c.x + side, this.screenW - 60));
      this.targetY = Math.max(110, Math.min(c.y + 50, this.screenH - 20));
      dist = Math.hypot(this.targetX - this.x, this.targetY - this.y);
    }
    const moving = this.state === 'walking' || this.state === 'running';
    let next = 'idle';
    if (dist > (moving ? 6 : 50)) next = dist > (this.state === 'running' ? 150 : 300) ? 'running' : 'walking';
    if (next !== this.state) {
      const { targetX, targetY } = this;
      this._enterState(next);
      Object.assign(this, { targetX, targetY, stateDuration: 0 });
    }
    if (next !== 'idle') {
      this.speed = next === 'running' ? 160 : 50;
      this.drawer.p.pace = next === 'running' ? 1.3 : 1.6; // quicker legs to match
      this._updateWalking(dt);
    } else {
      this._updateIdle(dt);
    }
  }

  /** Hovering over the cat is petting it. Returns true while being petted */
  _updatePetting(dt) {
    const c = this.drawer.cursor;
    const over = !!c && this.isPointOverCat(c.x, c.y);
    if (over !== !!this.petting) {
      this.petting = this.drawer.p.petting = over;
      if (over) {
        if (this.state !== 'sleeping') this._enterState('idle'); // stop and enjoy it
        this._showSpeech('Purrrr~ 💕', 2);
        this.heartTimer = 0;
      }
    }
    if (!over) return false;
    this.stateTimer = 0;
    this.heartTimer -= dt;
    if (this.heartTimer <= 0) {
      this.particles.emit('hearts', this.x, this.y - 85, 2);
      this.heartTimer = 0.8;
    }
    return true;
  }

  /** Picked up: the collar stays under the cursor, so the feet hang just below it */
  grab(mx, my) {
    this.held = true;
    this.petting = this.drawer.p.petting = false;
    this._enterState('idle');
    this.drawer.p.pose = 'held';
    this._showSpeech('Hey! Put me down!', 1.5);
    this.drag(mx, my);
  }

  drag(mx, my) {
    this.x = Math.max(40, Math.min(mx, this.screenW - 40));
    this.y = Math.max(100, Math.min(my + 66, this.screenH - 10));
  }

  drop() {
    this.held = false;
    this.follow = false; // stay where it was put
    this.targetX = this.x;
    this.targetY = this.y;
    this._enterState('idle');
    this.stateDuration = 6;
    this.drawer.p.landedAt = performance.now();
  }

  update(dt) {
    this.time += dt;
    this.stateTimer += dt;

    // Cooldowns
    if (this.petCooldown > 0) this.petCooldown -= dt;
    if (this.speechTimer > 0) this.speechTimer -= dt;

    // Update blink animation
    this._updateBlink(dt);

    // Update ear twitch
    this._updateEarTwitch(dt);

    // State-specific logic
    if (this.held) this.stateTimer = 0; // being carried
    else if (this._updatePetting(dt)) { /* stays put */ }
    else if (this.follow) this._updateFollow(dt);
    else switch (this.state) {
      case 'idle':     this._updateIdle(dt); break;
      case 'walking':
      case 'running':  this._updateWalking(dt); break;
      case 'sleeping': this._updateSleeping(dt); break;
      case 'playing':  this._updatePlaying(dt); break;
    }

    // Auto-transition when duration expires
    if (this.stateDuration > 0 && this.stateTimer >= this.stateDuration) {
      this._transition();
    }

    // Update particles
    this.particles.update(dt);
  }

  /** Draw the cat + particles + speech bubble */
  draw(ctx) {
    // Draw the cat
    this.drawer.draw(ctx, this.x, this.y);

    // Draw particles
    this.particles.draw(ctx);

    // Draw speech bubble
    if (this.speechTimer > 0 && this.speechText) {
      this._drawSpeechBubble(ctx);
    }
  }

  /** Handle click at screen position */
  onClick(mx, my) {
    if (!this._pet(mx, my)) return false;
    // Each click switches between following the cursor and doing its own thing
    this.follow = !this.follow;
    this._enterState('idle');
    this.drawer.p.expression = 'love';
    this._showSpeech(this.follow ? "I'm coming with you! 🐾" : "Okay, I'll go play~", 2);
    return true;
  }

  _pet(mx, my) {
    if (!this.isPointOverCat(mx, my)) return false;
    if (this.petCooldown > 0) return true;

    //  Pet the cat! 
    this.petCooldown = 1.5;
    this.drawer.wake();

    // Hearts burst upward
    this.particles.emit('hearts', this.x, this.y - 85, 6);

    // Meow sound
    this.sound.play('meow');

    // Love expression
    this.drawer.p.expression = 'love';
    this.drawer.p.blushAlpha = 0.8;

    // Show random affection text
    const texts = [
      "Nyaa~ ❤️", "Purr purr~ 😻", "I love you! 💕",
      "Meow! 🐱", "That feels nice~ ✨", "Hehe~ 😸",
    ];
    this._showSpeech(texts[Math.floor(Math.random() * texts.length)], 2);

    // Reset after delay
    setTimeout(() => {
      if (this.state !== 'sleeping') {
        this.drawer.p.expression = 'happy';
        this.drawer.p.blushAlpha = 0.4;
      }
    }, 2000);

    return true;
  }

  /** Check if a screen point is over the cat (for click detection) */
  isPointOverCat(mx, my) {
    const dx = mx - this.x;
    const dy = my - (this.y - 55); // Approximate center of cat
    return Math.abs(dx) < 65 && Math.abs(dy) < 60;
  }

  /** Get the cat's bounding box (for UI purposes) */
  getBounds() {
    return {
      x: this.x - 55,
      y: this.y - 135,
      width: 110,
      height: 140,
    };
  }


  _enterState(state) {
    this.state = state;
    this.stateTimer = 0;
    this.drawer.p.pace = 1;
    this.stateDuration = this.durations[state]();

    this.drawer.p.pose = { walking: 'walk', running: 'run', sleeping: 'sleep' }[state] || 'sit';

    switch (state) {
      case 'idle':
        this.drawer.p.expression = 'happy';
        this.drawer.p.tongueOut = true;
        this.drawer.p.eyeOpen = 1;
        this.drawer.p.pawPhase = 0;
        break;

      case 'walking':
      case 'running':
        this.speed = state === 'running' ? 110 : 24;
        // Pick random destination
        const margin = 100;
        this.targetX = margin + Math.random() * Math.max(0, this.screenW - margin * 2);
        this.targetY = 150 + Math.random() * Math.max(0, this.screenH - 170);
        this.drawer.p.facing = this.targetX > this.x ? 1 : -1;
        this.drawer.p.expression = 'happy';
        break;

      case 'sleeping':
        this.drawer.p.eyeOpen = 0;
        this.drawer.p.tongueOut = false;
        this.drawer.p.expression = 'sleepy';
        this.sound.play('sleepy');
        this._showSpeech("Zzz... 😴", 3);
        break;

      case 'playing':
        this.drawer.p.expression = 'excited';
        this.drawer.p.tongueOut = true;
        this.sound.play('happy');
        this.particles.emit('sparkles', this.x, this.y - 90, 8);
        break;
    }
  }

  _transition() {
    const choices = this.transitions[this.state];
    if (!choices) { this._enterState('idle'); return; }

    // Weighted random selection
    const total = choices.reduce((sum, c) => sum + c.weight, 0);
    let rand = Math.random() * total;

    for (const choice of choices) {
      rand -= choice.weight;
      if (rand <= 0) {
        this._enterState(choice.state);
        return;
      }
    }

    this._enterState('idle');
  }

  _updateIdle(dt) {
    const t = this.time;
    this.drawer.p.bodyBob     = Math.sin(t * 1.5) * 2;
    this.drawer.p.tailAngle   = Math.sin(t * 0.8) * 15;
    this.drawer.p.breathScale = Math.sin(t * 1.2) * 1;
    this.drawer.p.pawPhase    = 0;
  }

  /** Walking: move toward target, bouncy walk animation */
  _updateWalking(dt) {
    const t = this.time;
    const dx = this.targetX - this.x;

    const dy = this.targetY - this.y;
    const dist = Math.hypot(dx, dy);

    // Reached destination?
    if (dist < 3) {
      this._transition();
      return;
    }

    // Move toward target
    const step = Math.min(this.speed * dt, dist);
    this.x += (dx / dist) * step;
    this.y += (dy / dist) * step;
    if (Math.abs(dx) > 8) this.drawer.p.facing = dx > 0 ? 1 : -1;

    // Walking animation params
    this.drawer.p.bodyBob     = Math.sin(t * 8) * 3;
    this.drawer.p.tailAngle   = Math.sin(t * 4) * 22;
    this.drawer.p.breathScale = Math.sin(t * 8) * 0.5;
    this.drawer.p.pawPhase    = t * 8;
  }

  /** Sleeping: slow breathing, Zzz particles */
  _updateSleeping(dt) {
    const t = this.time;
    this.drawer.p.bodyBob     = Math.sin(t * 0.5) * 1.5;
    this.drawer.p.breathScale = Math.sin(t * 0.5) * 2;
    this.drawer.p.eyeOpen     = 0;
    this.drawer.p.tailAngle   = Math.sin(t * 0.3) * 5;
    this.drawer.p.pawPhase    = 0;

  }

  /** Playing: energetic bouncing, sparkles */
  _updatePlaying(dt) {
    const t = this.time;
    this.drawer.p.bodyBob     = Math.sin(t * 7) * 6;
    this.drawer.p.tailAngle   = Math.sin(t * 5) * 28;
    this.drawer.p.breathScale = Math.sin(t * 6) * 1;
    this.drawer.p.pawPhase    = t * 10;

    // Occasional sparkles
    if (Math.random() < 0.04) {
      this.particles.emit(
        'sparkles',
        this.x + (Math.random() - 0.5) * 60,
        this.y - 80 - Math.random() * 30,
        1
      );
    }
  }

  /** Eye blink system: random blinks every few seconds */
  _updateBlink(dt) {
    // Don't blink when sleeping (eyes already closed)
    if (this.state === 'sleeping') return;
    // Don't override special expressions
    if (this.drawer.p.expression === 'love' || this.drawer.p.expression === 'excited') return;

    this.blinkTimer -= dt;

    if (this.isBlinking) {
      this.blinkDuration -= dt;
      if (this.blinkDuration <= 0) {
        this.isBlinking = false;
        this.drawer.p.eyeOpen = 1;
        this.blinkTimer = 2 + Math.random() * 5;
      }
    } else if (this.blinkTimer <= 0) {
      this.isBlinking = true;
      this.blinkDuration = 0.12;
      this.drawer.p.eyeOpen = 0;
    }
  }

  /** Ear twitch system: random twitches */
  _updateEarTwitch(dt) {
    this.earTimer -= dt;

    if (this.earTwitching) {
      this.earTwitchDur -= dt;
      if (this.earTwitchDur <= 0) {
        this.earTwitching = false;
        this.drawer.p.earTwitchL = 0;
        this.drawer.p.earTwitchR = 0;
        this.earTimer = 3 + Math.random() * 6;
      }
    } else if (this.earTimer <= 0) {
      this.earTwitching = true;
      this.earTwitchDur = 0.2;
      this.earTwitchSide = Math.random() > 0.5 ? 1 : -1;

      if (this.earTwitchSide > 0) {
        this.drawer.p.earTwitchR = 4;
      } else {
        this.drawer.p.earTwitchL = 4;
      }
    }
  }

  _showSpeech(text, duration = 3) {
    this.drawer.say(); // mouth moves while the cat talks
    this.speechText = text;
    this.speechTimer = duration;
  }

  _drawSpeechBubble(ctx) {
    const text = this.speechText;
    let bubbleX = this.x;
    const bubbleY = Math.max(20, this.y - 140);

    ctx.save();

    // Measure text
    ctx.font = 'bold 14px "Segoe UI", Arial, sans-serif';
    const metrics = ctx.measureText(text);
    const textW = metrics.width;
    const padX = 14;
    const padY = 10;
    const bw = textW + padX * 2;
    const bh = 28;
    const br = 12; // border radius

    bubbleX = Math.max(bw / 2 + 4, Math.min(bubbleX, this.screenW - bw / 2 - 4));
    const bx = bubbleX - bw / 2;
    const by = bubbleY - bh / 2;

    // Fade in/out
    const fade = Math.min(1, this.speechTimer, 1);
    ctx.globalAlpha = fade;

    // Bubble background
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, br);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#E0E0E0';
    ctx.stroke();

    // Tail triangle pointing down toward cat
    ctx.beginPath();
    ctx.moveTo(bubbleX - 6, by + bh);
    ctx.lineTo(bubbleX, by + bh + 10);
    ctx.lineTo(bubbleX + 6, by + bh);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.fill();
    // Cover the border where tail meets bubble
    ctx.beginPath();
    ctx.moveTo(bubbleX - 7, by + bh - 1);
    ctx.lineTo(bubbleX + 7, by + bh - 1);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.stroke();

    // Text
    ctx.fillStyle = '#3D3D4D';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bubbleX, bubbleY);

    ctx.restore();
  }
}