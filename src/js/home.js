// Home screen: pick a cat, then launch it
import { sitArt } from './CatArt.js';
import { STYLES, STYLE_KEY, paint, savedStyle } from './styles-cats.js';

const list = document.getElementById('cats');
for (const [key, style] of Object.entries(STYLES)) {
  const card = document.createElement('button');
  card.className = 'card';
  card.innerHTML = paint(sitArt, style) + `<span>${style.name}</span>`;
  card.querySelector('[id="sit-bubble"]')?.remove();
  card.setAttribute('aria-pressed', style === savedStyle());
  card.addEventListener('click', () => {
    localStorage.setItem(STYLE_KEY, key);
    list.querySelectorAll('.card').forEach(c => c.setAttribute('aria-pressed', c === card));
  });
  list.appendChild(card);
}

// Show the reason on screen if launching fails
const launch = document.getElementById('launch');
const status = document.createElement('p');
status.style.color = '#C0392B';
launch.after(status);

launch.addEventListener('click', async () => {
  status.textContent = 'Launching...';
  try {
    const invoke = window.__TAURI__?.core?.invoke;
    if (!invoke) throw 'Tauri API is off: set "withGlobalTauri": true in tauri.conf.json';
    await invoke('launch_pet');
    status.textContent = '';
  } catch (err) {
    console.error(err);
    status.textContent = `Could not launch: ${err}`;
  }
});