// CatDrawer.js: shows the SVG cat that matches the current pose, underneath the canvas
import * as Art from './CatArt.js';
import { paint, savedStyle } from './styles-cats.js';
import { heldArt, heldRig } from './CatHeld.js';

// cx/ground: paws' centre in the artwork. k: makes the head the same size in every pose
const POSES = {
  held:  { w: 480, h: 520, cx: 158, ground: 470, k: 0.68, rate: 1 },
  sit:   { w: 400, h: 420, cx: 200, ground: 390, k: 0.68, rate: 1 },
  walk:  { w: 520, h: 420, cx: 240, ground: 390, k: 1,    rate: 1.3 },
  run:   { w: 520, h: 420, cx: 240, ground: 390, k: 1,    rate: 1.2 },
  sleep: { w: 520, h: 440, cx: 262, ground: 405, k: 0.85,   rate: 1 },
};

export class CatDrawer {
  constructor() {
    this.p = {
      pose: 'sit', pace: 1, facing: 1, expression: 'happy',
      scale: 0.3, // ← overall cat size
      bodyBob: 0, tailAngle: 0, eyeOpen: 1, mouthOpen: 0, tongueOut: false,
      earTwitchL: 0, earTwitchR: 0, pawPhase: 0, blushAlpha: 0.4, breathScale: 0,
    };
    this.center = { x: 0, y: 0 };
    this.cursor = null;
    this.last = performance.now();

    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:0';
    document.body.prepend(host);
    for (const [name, pose] of Object.entries(POSES)) {
      const box = document.createElement('div');
      box.innerHTML = paint(name === 'held' ? heldArt(Art.sitArt) : Art[name + 'Art'], savedStyle());
      const svg = box.firstElementChild;
      // walk/run previews used a wider stage: crop it to the size we position by
      svg.setAttribute('viewBox', `0 0 ${pose.w} ${pose.h}`);
      svg.style.cssText = 'position:absolute;overflow:visible;display:none';
      host.appendChild(svg);
      pose.svg = svg;
      pose.rig = name === 'held' ? heldRig(svg) : Art[name + 'Rig'](svg);
      pose.time = 0;
    }
    // the app draws its own speech bubble on the canvas
    POSES.sit.svg.querySelector('#sit-bubble').style.display = 'none';
  }

  look(x, y) { this.cursor = { x, y }; }
  say() { POSES[this.p.pose].rig.say(); }
  wake() { POSES[this.p.pose].rig.wake(); }

  // Being petted: smiling eyes, wide smile, head nuzzle and a wagging tail
  _petted(svg, t) {
    const on = !!this.p.petting;
    const all = s => svg.querySelectorAll(s), one = id => svg.querySelector('#sit-' + id);
    all('.lid').forEach((lid, i) => {
      const x = i ? 266 : 134;
      lid.dataset.rest ||= lid.getAttribute('d');
      lid.setAttribute('d', on ? `M${x - 26} 188Q${x} 158 ${x + 26} 188` : lid.dataset.rest);
    });
    const smile = one('smile');
    smile.dataset.rest ||= smile.getAttribute('d');
    smile.setAttribute('d', on ? 'M200 219Q188 250 166 224M200 219Q212 250 234 224' : smile.dataset.rest);
    if (!on) return;
    all('.eye').forEach(e => e.setAttribute('display', 'none'));
    all('.lid').forEach(e => e.setAttribute('display', 'inline'));
    one('meow').setAttribute('display', 'none');
    smile.setAttribute('display', 'inline');
    const shake = Math.sin(t * 7);
    one('head').setAttribute('transform', `translate(${shake * 4} 0) rotate(${shake * 7} 200 262)`);
    one('collar').setAttribute('transform', `translate(${shake * 2} 0) rotate(${shake * 4} 200 262)`);
    one('tail').setAttribute('transform', `rotate(${Math.sin(t * 10) * 18} 262 356)`);
  }

  draw(ctx, x, y) {
    const now = performance.now(), dt = Math.min(now - this.last, 100);
    this.last = now;
    const pose = POSES[this.p.pose], s = this.p.scale * pose.k, dir = this.p.facing;
    for (const other of Object.values(POSES)) other.svg.style.display = other === pose ? 'block' : 'none';

    Object.assign(pose.svg.style, {
      left: `${x - pose.cx * s}px`, top: `${y - pose.ground * s}px`,
      width: `${pose.w * s}px`, height: `${pose.h * s}px`,
      transformOrigin: `${pose.cx * s}px 50%`,
      transform: `scaleX(${dir})`,
    });

    const clamp = v => Math.max(-1, Math.min(1, v));
    const c = this.cursor;
    pose.rig.look(c ? clamp((c.x - x) * dir / 250) : 0, c ? clamp((c.y - (y - 60)) / 250) : 0, 1);
    pose.rig.track?.(x); // lets the dangling cat swing as it is carried
    pose.time += dt * pose.rate * this.p.pace;
    pose.rig.tick(pose.time);
    // A little squash when it is put down
    const since = now - (this.p.landedAt ?? -1000);
    if (since < 320) {
      const squash = Math.sin(since / 320 * Math.PI) * 0.14;
      pose.svg.style.transformOrigin = `${pose.cx * s}px ${pose.ground * s}px`;
      pose.svg.style.transform = `scale(${dir * (1 + squash)}, ${1 - squash})`;
    }
    if (this.p.pose === 'sit') this._petted(pose.svg, now / 1000);

    if (this.p.pose === 'sit' && this.p.expression === 'love') { // happy closed eyes
      pose.svg.querySelectorAll('.eye').forEach(e => e.setAttribute('display', 'none'));
      pose.svg.querySelectorAll('.lid').forEach(e => e.setAttribute('display', 'inline'));
    }
  }
}