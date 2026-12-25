// CatHeld.js: the cat dangling by its collar. Reuses the head from the sitting cat.
const limb = (id, d, fill) =>
  `<g id="${id}"><path d="${d}" fill="none" stroke-width="40"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="27"/></g>`;

export function heldArt(sitArt) {
  const head = sitArt
    .slice(sitArt.indexOf('<g id="sit-head">'), sitArt.indexOf('<g id="sit-collar">'))
    .replaceAll('sit-', 'held-');
  const collar = 'M134 262Q200 308 266 262';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 520" width="400" height="520">
<g id="held-swing" stroke="#5A3424" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="#FFFCF7">
  ${limb('held-tail', 'M230 420C262 470 320 462 316 414', '#F5A04A')}
  ${limb('held-legL', 'M165 405L156 455', '#FFFCF7')}
  ${limb('held-legR', 'M235 405L244 455', '#FFFCF7')}
  <path d="M156 255C140 320 128 390 150 424Q200 452 250 424C272 390 260 320 244 255Z"/>
  <path d="M250 340C268 385 262 420 240 432C226 400 228 366 250 340Z" fill="#F5A04A" stroke="none"/>
  ${limb('held-armL', 'M166 312Q146 350 162 374', '#FFFCF7')}
  ${limb('held-armR', 'M234 312Q254 350 238 374', '#FFFCF7')}
  ${head}
  <path d="${collar}" fill="none" stroke-width="28"/><path d="${collar}" fill="none" stroke="#48B9B0" stroke-width="16"/>
  <circle cx="200" cy="292" r="17" fill="#FFD24A" stroke-width="6"/>
</g>
</svg>`;
}

export function heldRig(svg) {
  const $ = id => svg.querySelector('#held-' + id);
  const turn = (id, angle, x, y) => $(id).setAttribute('transform', `rotate(${angle} ${x} ${y})`);
  let lastX = null, lastT = 0, angle = 0, speed = 0, pointerX = 0;

  function tick(ms) {
    const t = ms / 1000, dt = Math.min(t - lastT, 0.05) || 0.016;
    lastT = t;
    // Pendulum: trails behind the direction you drag, then settles
    const moved = lastX === null ? 0 : pointerX - lastX;
    lastX = pointerX;
    speed += (-angle * 40 - speed * 4) * dt + Math.max(-60, Math.min(60, moved)) * 4;
    angle = Math.max(-35, Math.min(35, angle + speed * dt));
    turn('swing', angle, 200, 285);

    const kick = Math.sin(t * 6) * 7;
    turn('legL', kick + angle * 0.4, 165, 405);
    turn('legR', -kick + angle * 0.4, 235, 405);
    turn('armL', kick * 0.6, 166, 312);
    turn('armR', -kick * 0.6, 234, 312);
    turn('tail', Math.sin(t * 3) * 10, 230, 420);
    const blink = t % 4 < 0.15;
    svg.querySelectorAll('.eye').forEach(e => e.setAttribute('display', blink ? 'none' : 'inline'));
    svg.querySelectorAll('.lid').forEach(e => e.setAttribute('display', blink ? 'inline' : 'none'));
  }
  return { tick, track: x => { pointerX = x; }, look() {}, say() {}, wake() {} };
}