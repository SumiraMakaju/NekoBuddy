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
  if ((m = t.match(/(?:alarm|wake me|remind me)\D*?(\d{1,2})(?:\s*[:. ]?\s*(\d{2}))?(?!\d)\s*([ap]\.?\s?m\b)?/))) {
    const half = m[3] && (m[3][0] === 'p' ? 'pm' : 'am'); // also reads "p.m." and "p m"
    let hour = Number(m[1]);
    const minute = Number(m[2] || 0);
    if (hour > 23 || minute > 59 || (half && (hour < 1 || hour > 12))) return { do: 'unknown' };
    if (half) hour = (hour % 12) + (half === 'pm' ? 12 : 0);
    const at = new Date(now);
    at.setHours(hour, minute, 0, 0);
    if (at <= now) at.setDate(at.getDate() + 1);
    return { do: 'alarm', at: at.getTime() };
  }
  if ((m = t.match(/^(?:open|launch|start)\s+(.+)$/))) return { do: 'open', app: m[1] };
  if (/(arrange|organi[sz]e|clean|sort|tidy).*desktop/.test(t)) return { do: 'plan', right: /right/.test(t) };
  if (/^(yes|y|ok)$/.test(t)) return { do: 'yes' };
  if (/^(no|n)$/.test(t)) return { do: 'no' };
  if (t === 'home') return { do: 'home' };
  if (/^(quit|exit)$/.test(t)) return { do: 'quit' };
  if (/^undo/.test(t)) return { do: 'undo' };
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
    // Permission is asked every time and only lasts for the next thing you type
    const asked = this.clockTime;
    this.clockTime = null;
    try {
      if (cmd.do === 'alarm') {
        localStorage.setItem(ALARMS, JSON.stringify([...this.alarms(), cmd.at]));
        this.clockTime = new Date(cmd.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        this.say(`Set for ${this.clockTime}. Open Clock too? (yes/no)`, 10);
      } else if (cmd.do === 'yes' && asked) {
        await invoke('open_app', { name: 'clock' });
        this.say(`Add ${asked} in Clock and save it`, 12);
      } else if (cmd.do === 'no' && asked) {
        this.say('Okay, I will ring it myself');
      } else if (cmd.do === 'home' || cmd.do === 'quit') {
        await invoke(cmd.do === 'home' ? 'show_home' : 'quit_app');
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
      } else if (cmd.do === 'open') {
        await invoke('open_app', { name: cmd.app });
        this.say(`Opening ${cmd.app}`);
      } else if (cmd.do === 'plan') {
        await invoke('desktop_plan', { right: cmd.right });
        this.say(`Lined up ${await invoke('desktop_apply')} icons. Type undo to revert`, 6);
      } else if (cmd.do === 'undo') {
        this.say(`Put back ${await invoke('desktop_undo')} icons`);
      } else {
        this.say('Try: sleep, alarm 7:30, tidy desktop', 6);
      }
    } catch (err) {
      console.error(err);
      this.say(typeof err === 'string' ? err : 'Sorry, I could not do that', 6);
    }
  }
}