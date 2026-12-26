/**
 * renderer.js: Main Renderer Entry Point for Mimi
 * 
 * Initializes all components, sets up the game loop,
 * handles mouse events for click-through, and ties everything together.
 */
import { Commands } from './Commands.js';
import { CatDrawer } from './CatDrawer.js';
import { CatFSM } from './CatFSM.js';
import { ParticleSystem } from './ParticleSystem.js';
import { SoundEngine } from './SoundEngine.js';


class MimiApp {

  constructor() {
    // The cat stays invisible until Launch is pressed on the home screen
    if (window.__TAURI__ && !sessionStorage.getItem('mimi.out')) {
      document.body.style.visibility = 'hidden';
    }
    // Let clicks through before anything else, so a later error can't lock the screen
    window.__TAURI__?.core?.invoke('set_ignore_cursor_events', { ignore: true })
      .catch(err => console.error('Click-through failed:', err));

    // Canvas Setup
    this.canvas = document.getElementById('petCanvas');
    this.ctx = this.canvas.getContext('2d');
    // No scrollbars; canvas (bubble, hearts) sits above the SVG cat
    for (const el of [document.documentElement, document.body]) {
      Object.assign(el.style, { margin: '0', overflow: 'hidden', background: 'transparent' });
    }
    Object.assign(this.canvas.style, { display: 'block', position: 'fixed', left: '0', top: '0', zIndex: '1' });
    this.resize();
    window.addEventListener('resize', () => this.resize());

    // Create Components
    this.drawer    = new CatDrawer();
    this.particles = new ParticleSystem();
    this.sound     = new SoundEngine();
    this.fsm       = new CatFSM(
      this.drawer,
      this.particles,
      this.sound,
      this.canvas.width,
      this.canvas.height
    );

    // Mouse Tracking for Click-Through
    this.isOverCat = false;
    this._setupMouse();

    // Click Handler
    this.canvas.addEventListener('click', (e) => {
      if (e.detail < 2 && !this.dragged) this.fsm.onClick(e.clientX, e.clientY); // ignore the 2nd half of a double-click
    });

    // Double-click to make cat walk to cursor
    this.canvas.addEventListener('dblclick', (e) => {
      if (this.fsm.isPointOverCat(e.clientX, e.clientY)) {
        // Double-click on cat → play animation
        this.fsm.drawer.p.expression = 'excited';
        this.particles.emit('sparkles', e.clientX, e.clientY - 20, 10);
        this.sound.play('happy');
        setTimeout(() => {
          this.fsm.drawer.p.expression = 'happy';
        }, 2000);
      }
    });

    // Start the Animation Loop
    this.lastTime = performance.now();
    this._animate();

    console.log('🐱 Mimi is alive! Meow~');
  }


  /** Resize canvas to match window dimensions */
  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;

    // Update FSM screen bounds if it exists
    if (this.fsm) {
      this.fsm.screenW = this.canvas.width;
      this.fsm.screenH = this.canvas.height;
      // Keep cat within bounds
      this.fsm.x = Math.max(100, Math.min(this.fsm.x, this.canvas.width - 100));
      this.fsm.y = Math.max(150, Math.min(this.fsm.y, this.canvas.height - 20));
      this.fsm.targetX = this.fsm.x;
      this.fsm.targetY = this.fsm.y;
    }
  }


  /**
   * Mouse event setup for click-through behavior.
   * 
   * How it works:
   * 1. Window starts with setIgnoreMouseEvents(true, { forward: true })
   *    → Clicks pass through to apps below, but mousemove is forwarded
   * 2. When mouse enters cat area → setIgnoreMouseEvents(false)
   *    → Cat becomes clickable
   * 3. When mouse leaves cat area → setIgnoreMouseEvents(true, { forward: true })
   *    → Clicks pass through again
   */
   _setupDrag() {
    let start = null;
    window.addEventListener('pointerdown', (e) => {
      this.dragged = false;
      if (e.button === 0 && this.fsm.isPointOverCat(e.clientX, e.clientY)) {
        start = { x: e.clientX, y: e.clientY };
        this.canvas.setPointerCapture?.(e.pointerId);
      }
    });
    window.addEventListener('pointermove', (e) => {
      if (!start) return;
      // A few pixels of slack keeps a normal click from picking the cat up
      if (!this.dragged && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) {
        this.dragged = true;
        this.fsm.grab(e.clientX, e.clientY);
        this.canvas.style.cursor = 'grabbing';
      }
      if (this.dragged) {
        this.fsm.drag(e.clientX, e.clientY);
        this.drawer.look(e.clientX, e.clientY);
      }
    });
    const release = () => {
      if (start && this.dragged) {
        this.fsm.drop();
        this.canvas.style.cursor = 'pointer';
      }
      start = null;
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
  }

  _setupMouse() {
    this._setupDrag();
    this.commands = new Commands(this);
    const invoke = window.__TAURI__?.core?.invoke;
    if (!invoke) return;

    // Start click-through enabled
    invoke('set_ignore_cursor_events', { ignore: true });

    // Poll global cursor position so we know when mouse hovers over the cat
    setInterval(async () => {
      try {
        const [screenX, screenY] = await invoke('get_cursor_pos');
        // Convert screen coords to window coords (accounting for DPI scaling)
        const dpr = window.devicePixelRatio || 1;
        const mx = (screenX / dpr) - window.screenX;
        const my = (screenY / dpr) - window.screenY;

        if (this.fsm.held || this.commands.isOpen || document.body.style.visibility === 'hidden') return; // keep catching the mouse while carrying
        this.drawer.look(mx, my);
        const overCat = this.fsm.isPointOverCat(mx, my);

        if (overCat && !this.isOverCat) {
          this.isOverCat = true;
          this.canvas.style.cursor = 'pointer';
          invoke('set_ignore_cursor_events', { ignore: false });
        } else if (!overCat && this.isOverCat) {
          this.isOverCat = false;
          this.canvas.style.cursor = 'default';
          invoke('set_ignore_cursor_events', { ignore: true });
        }
      } catch (_) {}
    }, 50);
  }


  /** Main animation loop */
  _animate() {
    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.1); // Cap at 100ms
    this.lastTime = now;

    // Clear entire canvas (transparent)
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Update logic
    this.fsm.update(dt);

    // Draw everything
    this.fsm.draw(this.ctx);

    // Next frame
    requestAnimationFrame(() => this._animate());
  }
}


// Bootstrap
window.addEventListener('DOMContentLoaded', () => {
  new MimiApp();
});