// CatHeld.js: side view, held by the scruff, grumpy and squirming.
// The head is reused from the sitting cat.
const limb = (id, d, fill) =>
  `<g id="held-${id}"><path d="${d}" fill="none" stroke-width="40"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="27"/></g>`;

const attached = (id, d, x, y) =>
  limb(id, d, '#FFFCF7').replace('</g>', `<circle cx="${x}" cy="${y}" r="21" fill="#FFFCF7" stroke="none"/></g>`);

export function heldArt(sitArt) {
  const head = sitArt
    .slice(sitArt.indexOf('<g id="sit-head">'), sitArt.indexOf('<g id="sit-collar">'))
    .replaceAll('sit-', 'held-');
  // Heavy lids slanting toward the nose make the glare
  const glare = `<path d="M101 140H169V182L101 160Z" fill="#F5A04A" stroke="none"/>
    <path d="M299 140H231V182L299 160Z" fill="#FFFCF7" stroke="none"/>
    <path d="M102 160L168 182M298 160L232 182" fill="none" stroke-width="10"/>
    <path d="M182 241Q200 222 218 241" fill="none" stroke-width="6"/>`;
  const body = 'M144 158C156 140 176 146 190 166C214 188 232 224 240 258C270 300 266 372 228 402C190 432 134 420 122 372C110 318 122 240 134 196C136 180 138 168 144 158Z';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 520" width="480" height="520">
<g id="held-swing" stroke="#5A3424" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="#FFFCF7">
  ${limb('tail', 'M142 392C100 430 104 492 164 480', '#F5A04A')}
  ${limb('farBack', 'M196 385Q232 420 236 456', '#E9DFD6')}
  ${limb('farFront', 'M226 300Q288 318 292 366', '#E9DFD6')}
  <g id="held-body">
    <path d="${body}"/>
    <path d="M142 176C186 196 190 262 172 292C150 310 130 296 124 276C126 240 134 200 142 176Z" fill="#F5A04A" stroke="none"/>
    <path d="${body}" fill="none"/>
  </g>
  ${attached('nearBack', 'M162 376Q192 418 188 466', 162, 376)}
  ${attached('nearFront', 'M200 328Q254 352 250 406', 200, 328)}
  <g id="held-neck"><g transform="translate(306 226) rotate(8) scale(.96) translate(-200 -172)">
    ${head}${glare}
  </g></g>
  <path id="held-vein" transform="translate(48 -62)" d="M366 108q14 4 16 18M398 108q-14 4-16 18M366 144q14-4 16-18M398 144q-14-4-16-18" fill="none" stroke="#E5484D"/>
</g>
</svg>`;
}

export function heldRig(svg) {
  const $ = id => svg.querySelector('#held-' + id);
  const set = (id, value) => $(id).setAttribute('transform', value);
  let lastX = null, lastT = 0, angle = 0, speed = 0, pointerX = 0;

  function tick(ms) {
    const t = ms / 1000, dt = Math.min(t - lastT, 0.05) || 0.016;
    lastT = t;
    // Pendulum: trails behind the drag, then settles
    const moved = lastX === null ? 0 : pointerX - lastX;
    lastX = pointerX;
    speed += (-angle * 40 - speed * 4) * dt + Math.max(-60, Math.min(60, moved)) * 4;
    angle = Math.max(-35, Math.min(35, angle + speed * dt));

    // Every couple of seconds it has a proper wriggle
    const fight = t % 2.4 < 0.9 ? 1 : 0.25;
    const wriggle = Math.sin(t * 16) * fight;
    set('swing', `rotate(${angle + wriggle * 3} 158 148)`);

    const kick = Math.sin(t * 13) * 20 * fight;
    set('nearBack', `rotate(${kick} 162 376)`);
    set('farBack', `rotate(${-kick} 196 385)`);
    set('nearFront', `rotate(${-kick * 0.8} 200 328)`);
    set('farFront', `rotate(${kick * 0.8} 226 300)`);
    set('tail', `rotate(${Math.sin(t * 8) * 16} 142 392)`);
    set('neck', `rotate(${wriggle * 4} 230 240)`);
    $('vein').setAttribute('opacity', fight === 1 ? 1 : 0);

    // Flattened ears and a sideways glare
    svg.querySelectorAll('.ear').forEach((ear, i) => ear.setAttribute('transform', `rotate(${i ? 30 : -30} ${i ? 278 : 122} 112)`));
    svg.querySelectorAll('.pupil').forEach(p => p.setAttribute('transform', 'translate(-6 6)'));
    svg.querySelectorAll('.eye').forEach(e => e.setAttribute('display', 'inline'));
    svg.querySelectorAll('.lid, #held-smile').forEach(e => e.setAttribute('display', 'none'));
  }
  return { tick, track: x => { pointerX = x; }, look() {}, say() {}, wake() {} };
}