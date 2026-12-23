export class CatDrawer {

  static C = {
    body:      '#FEFEFE',                  // White body
    outline:   '#3D3D4D',                  // Dark charcoal outline
    eye:       '#2D2D3D',                  // Near-black eyes
    eyeHL:     '#FFFFFF',                  // Eye highlight
    nose:      '#FFB5C0',                  // Pink nose
    earIn:     '#FFB5C0',                  // Pink inner ears
    blue:      '#A8D8EA',                  // Blue patches
    tongue:    '#FF8A9E',                  // Pink tongue
    blush:     '#FFB5C0',                  // Blush marks
    shadow:    'rgba(45, 45, 61, 0.12)',   // Ground shadow
    whisker:   '#888899',                  // Whisker color
  };

  static LW = 2.5;  // Default outline line width

  constructor() {
    this.p = {
      bodyBob:     0,        // Vertical offset (breathing/walking bob)
      tailAngle:   0,        // Tail wag angle in degrees (-30 to 30)
      eyeOpen:     1,        // Eye openness: 0=closed, 0.3=sleepy, 1=open
      mouthOpen:   0,        // Mouth: 0=closed smile, 0.5=open, 1=wide (meow)
      tongueOut:   true,     // Show tongue?
      earTwitchL:  0,        // Left ear angle offset
      earTwitchR:  0,        // Right ear angle offset
      pawPhase:    0,        // Walking paw animation phase (0 to 2π)
      facing:      1,        // Direction: 1=right, -1=left (mirrors entire cat)
      scale:       1,        // Overall scale multiplier
      blushAlpha:  0.4,      // Blush opacity (0 to 1)
      expression:  'happy',  // Preset: 'happy','worried','sleepy','excited','love'
      breathScale: 0,        // Body breathing scale offset
    };
  }

  draw(ctx, x, y) {
    const { p } = this;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(p.facing, 1);        // Mirror for left/right facing
    ctx.scale(p.scale, p.scale);   // Overall scale

    const b = p.bodyBob;

    // Draw in back-to-front order for correct layering
    this._shadow(ctx);
    this._tail(ctx, b);
    this._body(ctx, b);
    this._backPaws(ctx, b);
    this._neckBlend(ctx, b);
    this._head(ctx, b);
    this._ears(ctx, b);
    this._headPatch(ctx, b);
    this._eyes(ctx, b);
    this._nose(ctx, b);
    this._mouth(ctx, b);
    this._whiskers(ctx, b);
    this._blush(ctx, b);
    this._frontPaws(ctx, b);

    ctx.restore();
  }

  _shadow(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 2, 38, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = CatDrawer.C.shadow;
    ctx.fill();
    ctx.restore();
  }

  _tail(ctx, b) {
    const deg = this.p.tailAngle;
    const a = deg * Math.PI / 180;

    ctx.save();

    const sx = -28, sy = -22 + b;
    const cp1x = sx - 15, cp1y = sy - 8 + Math.sin(a) * 8;
    const cp2x = sx - 30, cp2y = sy - 32 + Math.sin(a) * 15;
    const ex   = sx - 22, ey   = sy - 48 + Math.sin(a) * 20;

    // Outline stroke (thick)
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, ex, ey);
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.strokeStyle = CatDrawer.C.outline;
    ctx.stroke();

    // White fill stroke (thinner, on top of outline)
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, ex, ey);
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.strokeStyle = CatDrawer.C.body;
    ctx.stroke();

    // Blue patch at tail tip
    ctx.beginPath();
    ctx.arc(ex, ey, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = CatDrawer.C.blue;
    ctx.fill();

    ctx.restore();
  }

  /** Main body large white ellipse (lower portion of cat) */
  _body(ctx, b) {
    const bs = this.p.breathScale;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, -28 + b, 35 + bs, 30 + bs * 0.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = CatDrawer.C.body;
    ctx.fill();
    ctx.lineWidth = CatDrawer.LW;
    ctx.strokeStyle = CatDrawer.C.outline;
    ctx.stroke();
    ctx.restore();
  }

  /** White ellipse that covers the seam between head and body */
  _neckBlend(ctx, b) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, -50 + b, 30, 14, 0, 0, Math.PI * 2);
    ctx.fillStyle = CatDrawer.C.body;
    ctx.fill();
    ctx.restore();
  }

  /**  large white circle (kawaii = big head!) */
  _head(ctx, b) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, -68 + b, 44, 40, 0, 0, Math.PI * 2);
    ctx.fillStyle = CatDrawer.C.body;
    ctx.fill();
    ctx.lineWidth = CatDrawer.LW;
    ctx.strokeStyle = CatDrawer.C.outline;
    ctx.stroke();
    ctx.restore();
  }

  /** Triangular ears with pink inner fill */
  _ears(ctx, b) {
    const { earTwitchL, earTwitchR } = this.p;
    const baseY = -98 + b;

    ctx.save();

    const drawEar = (side, twitch) => {
      const s = side;  // -1 = left, 1 = right
      const tipX  = s * 28 + twitch * 3;
      const tipY  = baseY - 28 + Math.abs(twitch) * 2;
      const bx1   = s * 13;
      const bx2   = s * 39;

      // Outer ear (white fill + outline)
      ctx.beginPath();
      ctx.moveTo(bx1, baseY);
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(bx2, baseY);
      ctx.closePath();
      ctx.fillStyle = CatDrawer.C.body;
      ctx.fill();
      ctx.lineWidth = CatDrawer.LW;
      ctx.strokeStyle = CatDrawer.C.outline;
      ctx.stroke();

      // Inner ear (pink)
      const inset = 7;
      ctx.beginPath();
      ctx.moveTo(bx1 + s * inset, baseY - 3);
      ctx.lineTo(tipX, tipY + 9);
      ctx.lineTo(bx2 - s * inset, baseY - 3);
      ctx.closePath();
      ctx.fillStyle = CatDrawer.C.earIn;
      ctx.fill();
    };

    drawEar(-1, earTwitchL);
    drawEar(1, earTwitchR);

    ctx.restore();
  }

  /** Blue/teal patch on top of head between the ears */
  _headPatch(ctx, b) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(-4, -99 + b, 14, 10, -0.2, 0, Math.PI * 2);
    ctx.fillStyle = CatDrawer.C.blue;
    ctx.fill();
    ctx.restore();
  }

  /** Eyes large dark circles with highlights, expression-aware */
  _eyes(ctx, b) {
    const eo = this.p.eyeOpen;
    const expr = this.p.expression;
    const eyeY = -72 + b;
    const eyeR = 10;

    ctx.save();

    const drawEye = (cx) => {
      // Closed (blink / sleep) 
      if (eo <= 0.05) {
        ctx.beginPath();
        ctx.moveTo(cx - 8, eyeY);
        ctx.quadraticCurveTo(cx, eyeY + 4, cx + 8, eyeY);
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.strokeStyle = CatDrawer.C.outline;
        ctx.stroke();
        return;
      }

      //  Half-closed (sleepy) 
      if (eo < 0.5) {
        ctx.beginPath();
        ctx.ellipse(cx, eyeY, 9, 5 * eo, 0, 0, Math.PI * 2);
        ctx.fillStyle = CatDrawer.C.eye;
        ctx.fill();
        // Small highlight
        ctx.beginPath();
        ctx.arc(cx + 2, eyeY - 1, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = CatDrawer.C.eyeHL;
        ctx.fill();
        return;
      }

      // ── Special expressions ──
      if (expr === 'love') {
        this._drawHeart(ctx, cx, eyeY, 12, '#FF6B8A');
        return;
      }
      if (expr === 'excited') {
        this._drawStar(ctx, cx, eyeY, 10, '#FFD700');
        return;
      }

      // ── Normal open eye ──
      ctx.beginPath();
      ctx.arc(cx, eyeY, eyeR, 0, Math.PI * 2);
      ctx.fillStyle = CatDrawer.C.eye;
      ctx.fill();

      // Large highlight (upper right)
      ctx.beginPath();
      ctx.arc(cx + 3, eyeY - 3, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = CatDrawer.C.eyeHL;
      ctx.fill();

      // Small highlight (lower left)
      ctx.beginPath();
      ctx.arc(cx - 2, eyeY + 2, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = CatDrawer.C.eyeHL;
      ctx.fill();

      //  Worried expression: angled eyebrows
      if (expr === 'worried') {
        ctx.beginPath();
        ctx.moveTo(cx - 8, eyeY - eyeR - 6);
        ctx.lineTo(cx + 6, eyeY - eyeR - 2);
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.strokeStyle = CatDrawer.C.outline;
        ctx.stroke();
      }
    };

    drawEye(-16);  // Left eye
    drawEye(16);   // Right eye

    ctx.restore();
  }

  /** Small pink triangle nose */
  _nose(ctx, b) {
    const ny = -59 + b;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, ny + 3);      // Bottom point
    ctx.lineTo(-4.5, ny - 2);   // Top left
    ctx.lineTo(4.5, ny - 2);    // Top right
    ctx.closePath();
    ctx.fillStyle = CatDrawer.C.nose;
    ctx.fill();
    ctx.restore();
  }

  /** Mouth — cat-style W curve with optional tongue */
  _mouth(ctx, b) {
    const my = -55 + b;
    const mo = this.p.mouthOpen;

    ctx.save();
    ctx.lineCap = 'round';

    if (mo > 0.3) {
      //  Open mouth (meowing!) 
      ctx.beginPath();
      ctx.ellipse(0, my + 3, 7 * mo, 5 * mo, 0, 0, Math.PI * 2);
      ctx.fillStyle = CatDrawer.C.tongue;
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = CatDrawer.C.outline;
      ctx.stroke();
    } else {
      //  Closed smile W shape (classic cat mouth!) 
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = CatDrawer.C.outline;

      // Left curve of W
      ctx.beginPath();
      ctx.moveTo(0, my);
      ctx.quadraticCurveTo(-5, my + 6, -10, my + 1);
      ctx.stroke();

      // Right curve of W
      ctx.beginPath();
      ctx.moveTo(0, my);
      ctx.quadraticCurveTo(5, my + 6, 10, my + 1);
      ctx.stroke();

      // Tongue small pink oval poking out on one side
      if (this.p.tongueOut) {
        ctx.beginPath();
        ctx.ellipse(5, my + 6, 3.5, 4.5, 0.2, 0, Math.PI * 2);
        ctx.fillStyle = CatDrawer.C.tongue;
        ctx.fill();
      }
    }

    ctx.restore();
  }

  /** Whiskers 3 per side, thin lines */
  _whiskers(ctx, b) {
    const wy = -62 + b;

    ctx.save();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = CatDrawer.C.whisker;
    ctx.lineCap = 'round';

    const line = (x1, y1, x2, y2) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };

    // Right whiskers
    line(22, wy - 2, 44, wy - 7);
    line(22, wy + 1, 45, wy + 1);
    line(22, wy + 4, 44, wy + 9);

    // Left whiskers
    line(-22, wy - 2, -44, wy - 7);
    line(-22, wy + 1, -45, wy + 1);
    line(-22, wy + 4, -44, wy + 9);

    ctx.restore();
  }

  /** Blush marks soft pink ovals on cheeks */
  _blush(ctx, b) {
    const by = -65 + b;
    const alpha = this.p.blushAlpha;
    if (alpha <= 0) return;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Left cheek blush
    ctx.beginPath();
    ctx.ellipse(-27, by, 7, 4, 0.1, 0, Math.PI * 2);
    ctx.fillStyle = CatDrawer.C.blush;
    ctx.fill();

    // Right cheek blush
    ctx.beginPath();
    ctx.ellipse(27, by, 7, 4, -0.1, 0, Math.PI * 2);
    ctx.fillStyle = CatDrawer.C.blush;
    ctx.fill();

    ctx.restore();
  }

  /** Back paws small ovals behind the body */
  _backPaws(ctx, b) {
    const py = -2 + b;
    ctx.save();

    [[-22, py], [22, py]].forEach(([px, ppy]) => {
      ctx.beginPath();
      ctx.ellipse(px, ppy, 11, 6, 0, 0, Math.PI * 2);
      ctx.fillStyle = CatDrawer.C.body;
      ctx.fill();
      ctx.lineWidth = CatDrawer.LW;
      ctx.strokeStyle = CatDrawer.C.outline;
      ctx.stroke();
    });

    ctx.restore();
  }

  /** Front paws animated for walking */
  _frontPaws(ctx, b) {
    const phase = this.p.pawPhase;
    const py = -2 + b;

    ctx.save();

    // Walking animation: alternate paw heights with sine wave
    const leftOff  = Math.sin(phase) * 3;
    const rightOff = Math.sin(phase + Math.PI) * 3;

    [[-12, py + leftOff], [12, py + rightOff]].forEach(([px, ppy]) => {
      ctx.beginPath();
      ctx.ellipse(px, ppy, 10, 6, 0, 0, Math.PI * 2);
      ctx.fillStyle = CatDrawer.C.body;
      ctx.fill();
      ctx.lineWidth = CatDrawer.LW;
      ctx.strokeStyle = CatDrawer.C.outline;
      ctx.stroke();
    });

    ctx.restore();
  }


  // Helper Shapes for Special Expressions 

  /** Draw a filled heart shape */
  _drawHeart(ctx, cx, cy, size, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size / 2;
    ctx.moveTo(cx, cy + s * 0.7);
    ctx.bezierCurveTo(cx - s * 1.1, cy + s * 0.1, cx - s * 1.1, cy - s * 0.9, cx, cy - s * 0.3);
    ctx.bezierCurveTo(cx + s * 1.1, cy - s * 0.9, cx + s * 1.1, cy + s * 0.1, cx, cy + s * 0.7);
    ctx.fill();
    ctx.restore();
  }

  /** Draw a filled 5-pointed star */
  _drawStar(ctx, cx, cy, size, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    const spikes = 5;
    const outerR = size;
    const innerR = size * 0.4;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / spikes - Math.PI / 2;
      if (i === 0) ctx.moveTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
      else ctx.lineTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
