// Commands.js: right-click the cat to type a command.
// Everything is matched here on your computer. Nothing is sent anywhere.
const ALARMS = 'mimi.alarms';

export function parse(text, now = new Date()) {
  const t = text.trim().toLowerCase();
  let m;
  if (/^(cancel|stop|clear).*(alarm|timer|reminder)/.test(t)) return { do: 'cancel' };
  if ((m = t.match(/(?:alarm|timer|remind).*?\bin (\d+)\s*(sec|min|hour|hr)/)) ||
      (m = t.match(/timer\D*?(\d+)\s*(sec|min|hour|hr)/))) {
    const unit = { sec: 1e3, min: 6e4, hour: 36e5, hr: 36e5 }[m[2]];
    return { do: 'alarm', at: now.getTime() + Number(m[1]) * unit };
  }
  if ((m = t.match(/(?:alarm|wake me|remind me)\D*?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/))) {
    let hour = Number(m[1]);
    const minute = Number(m[2] || 0);
    if (hour > 23 || minute > 59 || (m[3] && (hour < 1 || hour > 12))) return { do: 'unknown' };
    if (m[3]) hour = (hour % 12) + (m[3] === 'pm' ? 12 : 0);
    const at = new Date(now);
    at.setHours(hour, minute, 0, 0);
    if (at <= now) at.setDate(at.getDate() + 1);
    return { do: 'alarm', at: at.getTime() };
  }
  if (/(arrange|organi[sz]e|clean|sort|tidy).*desktop/.test(t)) return { do: 'plan' };
  if (/^undo/.test(t)) return { do: 'undo' };
  if (/^(yes|y|ok|do it)$/.test(t)) return { do: 'confirm' };
  if (/sleep|nap/.test(t)) return { do: 'sleep' };
  if (/wake|sit/.test(t)) return { do: 'sit' };
  if (/follow|come/.test(t)) return { do: 'follow' };
  if (/stop|stay|go play/.test(t)) return { do: 'free' };
  return { do: 'unknown' };
}

export class Commands {
  constructor(app) {
    this.app = app;
    this.isOpen = false;
    this.pending = false; // waiting for "yes" after a desktop preview
    this.input = document.createElement('input');
    this.input.placeholder = 'Tell Mimi...';
    this.input.maxLength = 80;
    this.input.style.cssText = 'position:fixed;display:none;z-index:2;width:200px;padding:6px 10px;border:2px solid #5A3424;border-radius:14px';
    document.body.appendChild(this.input);

    window.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (app.fsm.isPointOverCat(e.clientX, e.clientY)) this.open();
    });
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.run(this.input.value);
      if (e.key === 'Enter' || e.key === 'Escape') this.close();
    });
    this.input.addEventListener('blur', () => this.close());
    setInterval(() => this.ring(), 1000);
  }

  open() {
    const { x, y } = this.app.fsm;
    this.isOpen = true;
    Object.assign(this.input.style, {
      display: 'block', top: `${Math.min(y + 6, window.innerHeight - 40)}px`,
      left: `${Math.max(4, Math.min(x - 112, window.innerWidth - 232))}px`,
    });
    this.input.value = '';
    this.input.focus();
  }

  close() {
    this.isOpen = false;
    this.input.style.display = 'none';
  }

  alarms() {
    try { return JSON.parse(localStorage.getItem(ALARMS)) || []; } catch { return []; }
  }

  ring() {
    const list = this.alarms(), now = Date.now();
    const later = list.filter(at => at > now);
    if (later.length === list.length) return;
    localStorage.setItem(ALARMS, JSON.stringify(later));
    this.app.fsm._enterState('idle');
    this.say('Wake up! Alarm time! ⏰', 20);
    for (let i = 0; i < 4; i++) setTimeout(() => this.app.sound.play('alert'), i * 900);
  }

  say(text, seconds = 4) { this.app.fsm._showSpeech(text, seconds); }

  async run(text) {
    const cmd = parse(text), fsm = this.app.fsm;
    const invoke = window.__TAURI__?.core?.invoke;
    const pending = this.pending;
    this.pending = false;
    try {
      if (cmd.do === 'alarm') {
        localStorage.setItem(ALARMS, JSON.stringify([...this.alarms(), cmd.at]));
        this.say(`Alarm set for ${new Date(cmd.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
      } else if (cmd.do === 'cancel') {
        localStorage.removeItem(ALARMS);
        this.say('Alarms cleared');
      } else if (cmd.do === 'sleep') {
        fsm.follow = false;
        fsm._enterState('sleeping');
        fsm.stateDuration = 600;
        this.say('Night night...');
      } else if (cmd.do === 'sit' || cmd.do === 'free' || cmd.do === 'follow') {
        fsm.follow = cmd.do === 'follow';
        fsm._enterState('idle');
        this.say('Okay!');
      } else if (cmd.do === 'plan') {
        const count = await invoke('desktop_plan');
        this.pending = count > 0;
        this.say(count ? `Sort ${count} files? Type yes` : 'Desktop is already tidy', 8);
      } else if (cmd.do === 'confirm' && pending) {
        this.say(`Moved ${await invoke('desktop_apply')} files. Type undo to revert`, 6);
      } else if (cmd.do === 'undo') {
        this.say(`Put back ${await invoke('desktop_undo')} files`);
      } else {
        this.say('Try: sleep, alarm 7:30, tidy desktop', 6);
      }
    } catch (err) {
      console.error(err);
      this.say('Sorry, I could not do that');
    }
  }
}