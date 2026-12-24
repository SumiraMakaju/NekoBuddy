// Generated from the approved previews: SVG art + its animation, one rig per pose

export const sitArt = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420" width="400" height="420" xmlns:c2pa="http://c2pa.org/manifest">
<g stroke="#5A3424" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="#FFFCF7">
  <ellipse cx="200" cy="392" rx="120" ry="14" fill="#5A3424" opacity=".12" stroke="none"/>
  <g id="sit-tail">
  <!-- tail: drawn first so the body covers its root -->
  <path d="M250 352C318 386 364 352 342 292" fill="none" stroke-width="40"/>
  <path d="M250 352C318 386 364 352 342 292" fill="none" stroke="#F5A04A" stroke-width="27"/>
  <path d="M344 308Q346 300 342 292" fill="none" stroke="#FFFCF7" stroke-width="27"/>
  </g>
  <g id="sit-body">
  <!-- body and feet as one shape -->
  <path d="M140 250C114 284 108 322 118 350C98 366 102 390 128 390H156Q178 400 200 388Q222 400 244 390H272C298 390 302 366 282 350C292 322 286 284 260 250Z"/>
  <path d="M266 268C288 296 290 326 278 350C256 334 250 300 266 268Z" fill="#F5A04A" stroke="none"/>
  <!-- front legs and haunches -->
  <path d="M160 316V386M200 324V388M240 316V386" fill="none"/>
  <path d="M118 350Q148 348 156 376M282 350Q252 348 244 376" fill="none" stroke-width="5"/>
  <!-- toes -->
  <path d="M122 380v8M138 380v8M174 383v9M186 383v9M214 383v9M226 383v9M262 380v8M278 380v8" fill="none" stroke-width="4"/>
  </g>
  <g id="sit-head">
  <!-- ears -->
  <path d="M82 138Q62 64 88 40Q126 46 164 86Z" fill="#F5A04A"/>
  <path d="M318 138Q338 64 312 40Q274 46 236 86Z"/>
  <path d="M96 108Q88 70 98 62Q116 68 134 86ZM304 108Q312 70 302 62Q284 68 266 86Z" fill="#FFB3BD" stroke="none"/>
  <!-- head with fluffy cheeks -->
  <path id="sit-headshape" d="M200 68C280 68 336 112 340 180L362 204L334 210L346 232L316 232C292 262 250 276 200 276S108 262 84 232L54 232L66 210L38 204L60 180C64 112 120 68 200 68Z"/>
  <!-- orange mask over one eye -->
  <path d="M77 126C100 92 138 70 180 69C184 100 204 120 188 154C172 192 124 202 61 181C62 160 68 141 77 126Z" fill="#F5A04A" stroke="none"/>
  <use href="#sit-headshape" fill="none"/>
  <g id="sit-face">
    <g class="eye">
    <ellipse cx="134" cy="178" rx="28" ry="33" fill="#fff" stroke-width="6"/>
    <g class="pupil" stroke="none">
      <ellipse cx="134" cy="180" rx="21" ry="26" fill="#3A2016"/>
      <path d="M118 190Q134 212 150 190Q134 200 118 190Z" fill="#C9822F"/>
      <g class="spark" fill="#fff"><circle cx="142" cy="168" r="9"/><circle cx="126" cy="190" r="4"/></g>
    </g>
    </g>
    <path class="lid" d="M108 180Q134 200 160 180" fill="none" display="none"/>
    <g class="eye">
    <ellipse cx="266" cy="178" rx="28" ry="33" fill="#fff" stroke-width="6"/>
    <g class="pupil" stroke="none">
      <ellipse cx="266" cy="180" rx="21" ry="26" fill="#3A2016"/>
      <path d="M250 190Q266 212 282 190Q266 200 250 190Z" fill="#C9822F"/>
      <g class="spark" fill="#fff"><circle cx="274" cy="168" r="9"/><circle cx="258" cy="190" r="4"/></g>
    </g>
    </g>
    <path class="lid" d="M240 180Q266 200 292 180" fill="none" display="none"/>
    <g stroke="none" fill="#FF9DAA" opacity=".55"><ellipse cx="98" cy="221" rx="20" ry="11"/><ellipse cx="302" cy="221" rx="20" ry="11"/></g>
  <g id="sit-meow" display="none">
    <path d="M189 230Q197 231 200 222Q203 231 211 230Q211 249 200 249T189 230Z" fill="#7A2E35" stroke-width="4"/>
    <ellipse cx="200" cy="243" rx="6" ry="4" fill="#FF8A9E" stroke="none"/>
  </g>
  <!-- nose and mouth -->
  <path d="M192 207Q200 204 208 207Q205 217 200 217T192 207Z" fill="#E8748A" stroke-width="3"/>
  <path id="sit-smile" d="M200 219Q192 238 176 227M200 219Q208 238 224 227" fill="none" stroke-width="5"/>
  </g>
  </g>
  <g id="sit-collar">
  <!-- collar and bell -->
  <path d="M134 262Q200 292 266 262L270 280Q200 314 130 280Z" fill="#48B9B0" stroke-width="6"/>
  <g id="sit-bell">
  <circle cx="200" cy="305" r="17" fill="#FFD24A" stroke-width="6"/>
  <path d="M188 304h24M200 310v6" fill="none" stroke-width="4"/>
  </g>
  </g>
  <g id="sit-bubble" display="none">
    <rect x="286" y="6" width="108" height="46" rx="23" stroke-width="5"/>
    <text id="sit-words" x="340" y="37" text-anchor="middle" style="font:bold 22px sans-serif" fill="#5A3424" stroke="none"></text>
  </g>
</g>
</svg>`;
export function sitRig(svg) {
const $ = id => svg.querySelector('#sit-' + id);


const head = $('head'), face = $('face');
const pupils = svg.querySelectorAll('.pupil'), sparks = svg.querySelectorAll('.spark');
let tx = 0, ty = 0, x = 0, y = 0; // where to look, from -1 to 1
const clamp = v => Math.max(-1, Math.min(1, v));
const move = (el, dx, dy) => el.setAttribute('transform', `translate(${dx} ${dy})`);

// Call this with window coordinates (also works with a polled cursor position)
function lookAt(mx, my) {
  const r = svg.getBoundingClientRect();
  tx = clamp((mx - (r.left + r.width / 2)) / 300);
  ty = clamp((my - (r.top + r.height * 0.43)) / 300);
}



const eyes = svg.querySelectorAll('.eye'), lids = svg.querySelectorAll('.lid');
const set = (el, v) => el.setAttribute('transform', v);
const show = (el, on) => el.setAttribute('display', on ? 'inline' : 'none');

let nextBlink = 2, nextMeow = 4, sayStart = -9, sayFor = 0.9;
let now = 0;
// The mouth only moves while the cat is saying something
function speak(text = 'meow!') {
  $('words').textContent = text;
  sayStart = now;
  sayFor = Math.min(2.5, 0.5 + text.length * 0.08);
}


function tick(ms) {
  now = ms / 1000;
  x += (tx - x) * 0.12;
  y += (ty - y) * 0.12;

  // Breathing: body swells from the floor, neck rides on top of it
  const b = Math.sin(now * 2.2);
  const lift = -b * 2.4;
  set($('body'), `translate(200 390) scale(${1 + b * 0.008} ${1 + b * 0.018}) translate(-200 -390)`);
  set($('tail'), `rotate(${Math.sin(now * 1.7) * 7} 262 356)`);

  // Head follows the cursor; collar follows the head partway
  set($('head'), `translate(${x * 8} ${y * 5 + lift}) rotate(${x * 6} 200 262)`);
  set($('collar'), `translate(${x * 6} ${y * 3 + lift}) rotate(${x * 4} 200 262)`);
  set($('bell'), `rotate(${Math.sin(now * 3) * 4 - x * 8} 200 288)`); // bell swings
  set(face, `translate(${x * 6} ${y * 5})`);
  pupils.forEach(p => move(p, x * 6, y * 6));
  sparks.forEach(p => move(p, x * 2, y * 2));

  // Blink: eyelids squash shut and reopen in 0.18s
  if (now > nextBlink + 0.18) nextBlink = now + 2 + Math.random() * 4;
  const t = (now - nextBlink) / 0.18;
  const open = t > 0 && t < 1 ? Math.abs(1 - 2 * t) : 1;
  eyes.forEach(e => {
    set(e, `translate(0 178) scale(1 ${open}) translate(0 -178)`);
    show(e, open > 0.15);
  });
  lids.forEach(l => show(l, open <= 0.15));

  // Speaking: short "me" then a rounder "ow", repeated for longer lines
  if (now > nextMeow) { speak(); nextMeow = now + 8 + Math.random() * 8; }
  const t2 = now - sayStart;
  const talking = t2 >= 0 && t2 < sayFor;
  const beat = (t2 % 0.9) / 0.9;
  const gape = !talking ? 0 : beat < 0.3 ? Math.sin(Math.PI * beat / 0.3) * 0.55
                            : Math.sin(Math.PI * (beat - 0.3) / 0.7);
  show($('meow'), gape > 0.05);
  set($('meow'), `translate(200 228) scale(1 ${gape}) translate(-200 -228)`);
  show($('bubble'), talking);

}

return { tick, look(a,b){tx=a;ty=b}, say(){speak()}, wake(){} };
}

export const walkArt = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 420" width="900" height="420">
<g id="walk-cat" stroke="#5A3424" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="#FFFCF7">
  <ellipse cx="235" cy="392" rx="135" ry="11" fill="#5A3424" opacity=".12" stroke="none"/>
  <g transform="translate(240 390) scale(.76) translate(-240 -390)">
  <path class="tail" d="M140 278C92 272 80 225 98 184" fill="none" stroke-width="40"/>
  <path class="tail" d="M140 278C92 272 80 225 98 184" fill="none" stroke="#F5A04A" stroke-width="27"/>
  <path class="far" d="M182 320L194 364C196 384 214 382 226 380C240 376 236 364 224 362L218 325ZM308 320L332 362C340 382 356 376 366 372C378 364 370 354 358 356L342 312Z" fill="#E9DFD6"/>
  <path class="body" d="M255 232C190 218 122 235 116 288C112 325 134 340 132 372C128 394 150 392 166 391C186 390 188 374 174 368L180 346C208 356 240 356 266 348L274 372C274 394 296 392 312 391C332 390 332 374 316 367L318 338C350 318 356 260 325 232Z"/>
  <clipPath id="walk-b"><path class="body" d="M255 232C190 218 122 235 116 288C112 325 134 340 132 372C128 394 150 392 166 391C186 390 188 374 174 368L180 346C208 356 240 356 266 348L274 372C274 394 296 392 312 391C332 390 332 374 316 367L318 338C350 318 356 260 325 232Z"/></clipPath>
  <ellipse cx="160" cy="246" rx="68" ry="46" fill="#F5A04A" stroke="none" clip-path="url(#walk-b)"/>
  <g clip-path="url(#walk-b)" fill="none"><g id="walk-neckband"><path d="M262 222C270 248 288 255 310 255C332 255 352 249 372 232" stroke-width="34"/><path d="M262 222C270 248 288 255 310 255C332 255 352 249 372 232" stroke="#48B9B0" stroke-width="21"/></g></g>
  <path class="body" d="M255 232C190 218 122 235 116 288C112 325 134 340 132 372C128 394 150 392 166 391C186 390 188 374 174 368L180 346C208 356 240 356 266 348L274 372C274 394 296 392 312 391C332 390 332 374 316 367L318 338C350 318 356 260 325 232Z" fill="none"/>
  <g id="walk-bell"><circle cx="330" cy="268" r="14" fill="#FFD24A" stroke-width="7"/><path d="M321 267h18M330 272v6" fill="none" stroke-width="4"/></g>
  </g>
  <g id="walk-top"><g transform="translate(290 210) scale(.68) translate(-200 -172)"><g id="walk-head">
  <!-- ears -->
  <g class="ear"><path d="M82 138Q62 64 88 40Q126 46 164 86Z" fill="#F5A04A"/><path d="M96 108Q88 70 98 62Q116 68 134 86Z" fill="#FFB3BD" stroke="none"/></g>
  <g class="ear"><path d="M318 138Q338 64 312 40Q274 46 236 86Z"/><path d="M304 108Q312 70 302 62Q284 68 266 86Z" fill="#FFB3BD" stroke="none"/></g>
  
  <!-- head with fluffy cheeks -->
  <path id="walk-headshape" d="M200 68C280 68 336 112 340 180L362 204L334 210L346 232L316 232C292 262 250 276 200 276S108 262 84 232L54 232L66 210L38 204L60 180C64 112 120 68 200 68Z"/>
  <!-- orange mask over one eye -->
  <path d="M77 126C100 92 138 70 180 69C184 100 204 120 188 154C172 192 124 202 61 181C62 160 68 141 77 126Z" fill="#F5A04A" stroke="none"/>
  <use href="#walk-headshape" fill="none"/>
  <g id="walk-face">
    <g class="eye">
    <ellipse cx="134" cy="178" rx="28" ry="33" fill="#fff" stroke-width="6"/>
    <g class="pupil" stroke="none">
      <ellipse cx="134" cy="180" rx="21" ry="26" fill="#3A2016"/>
      <path d="M118 190Q134 212 150 190Q134 200 118 190Z" fill="#C9822F"/>
      <g class="spark" fill="#fff"><circle cx="142" cy="168" r="9"/><circle cx="126" cy="190" r="4"/></g>
    </g>
    </g>
    <path class="lid" d="M108 180Q134 200 160 180" fill="none" display="none"/>
    <g class="eye">
    <ellipse cx="266" cy="178" rx="28" ry="33" fill="#fff" stroke-width="6"/>
    <g class="pupil" stroke="none">
      <ellipse cx="266" cy="180" rx="21" ry="26" fill="#3A2016"/>
      <path d="M250 190Q266 212 282 190Q266 200 250 190Z" fill="#C9822F"/>
      <g class="spark" fill="#fff"><circle cx="274" cy="168" r="9"/><circle cx="258" cy="190" r="4"/></g>
    </g>
    </g>
    <path class="lid" d="M240 180Q266 200 292 180" fill="none" display="none"/>
    <g stroke="none" fill="#FF9DAA" opacity=".55"><ellipse cx="98" cy="221" rx="20" ry="11"/><ellipse cx="302" cy="221" rx="20" ry="11"/></g>
  <g id="walk-meow" display="none">
    <path d="M189 230Q197 231 200 222Q203 231 211 230Q211 249 200 249T189 230Z" fill="#7A2E35" stroke-width="4"/>
    <ellipse cx="200" cy="243" rx="6" ry="4" fill="#FF8A9E" stroke="none"/>
  </g>
  <!-- nose and mouth -->
  <path d="M192 207Q200 204 208 207Q205 217 200 217T192 207Z" fill="#E8748A" stroke-width="3"/>
  <path id="walk-smile" d="M200 219Q192 238 176 227M200 219Q208 238 224 227" fill="none" stroke-width="5"/>
  </g>
  </g>
  </g>
</g></g>
</svg>`;
export function walkRig(svg) {
const $ = id => svg.querySelector('#walk-' + id);


const q = s => [...svg.querySelectorAll(s)];
const set = (el, v) => el.setAttribute('transform', v);
const show = (el, on) => el.setAttribute('display', on ? 'inline' : 'none');
const rand = (a, b) => a + Math.random() * (b - a);
const bodies = q('.body'), fars = q('.far'), tails = q('.tail');
const ears = q('.ear'), eyes = q('.eye'), lids = q('.lid'), pupils = q('.pupil');

const STRIDE = 34, DUTY = 0.5, LIFT = 14, CYCLE = 1.1;
const SPEED = STRIDE * 0.76 / DUTY / CYCLE; // matches the planted paws

// Paw offset for one leg at a point in the step cycle
function step(t) {
  const a = (t % 1) * Math.PI * 2;
  return [STRIDE / 2 * Math.cos(a), -LIFT * Math.max(0, -Math.sin(a))];
}

let hx = 0, hy = 0, gx = 0, gy = 0, pos = 100, dir = 1, last = 0, nextBlink = 2;
// Tail drifts to random spots; ears flick at random moments
let tail = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, next: 0 };
const flick = ears.map(() => ({ at: rand(1, 4), double: false }));
let mouse = null;

function tick(ms) {
  const now = ms / 1000, dt = Math.min(now - last, 0.05);
  last = now;
  const u = now / CYCLE;
  if (mouse) {
    const r = $('top').getBoundingClientRect();
    gx = Math.max(-1, Math.min(1, (mouse[0] - r.left - r.width / 2) / 250));
    gy = Math.max(-1, Math.min(1, (mouse[1] - r.top - r.height / 2) / 250));
  }

  // Same outline as the still pose; only the paw points move
  // Diagonal pairs step together, so the near legs alternate evenly
  const [ax, ay] = step(u), [bx, by] = step(u + 0.5);       // near: back, front
  const [dx, dy] = step(u + 0.5), [cx, cy] = step(u); // far: back, front
  // Hips and shoulders rise and fall a beat apart, so the back rolls
  const h = Math.sin(u * Math.PI * 4) * 4.5, f = Math.sin(u * Math.PI * 4 - 1.8) * 4.5;
  // Paw point: follows the step and curls around the ankle while lifted
  const paw = (kx, ky, ox, oy) => (x, y) => {
    const c = -oy / LIFT * 0.6, rx = x - kx, ry = y - ky;
    return `${kx + rx * Math.cos(c) - ry * Math.sin(c) + ox} ${ky + rx * Math.sin(c) + ry * Math.cos(c) + oy}`;
  };
  const P = (x, y, ox, oy) => `${x + ox} ${y + oy}`;
  const A = paw(140, 372, ax, ay), B = paw(282, 372, bx, by);
  const d = `M255 ${232 + (h + f) / 2}C190 ${218 + h} 122 ${235 + h} 116 ${288 + h}`
    + `C112 ${325 + h} ${134 + ax * 0.6} ${340 + ay * 0.3} ${A(132, 372)}C${A(128, 394)} ${A(150, 392)} ${A(166, 391)}`
    + `C${A(186, 390)} ${A(188, 374)} ${A(174, 368)}L${180 + ax * 0.4} ${346 + h * 0.5}`
    + `C208 ${356 + h} 240 ${356 + f} ${266 + bx * 0.35} ${348 + f * 0.5}L${B(274, 372)}`
    + `C${B(274, 394)} ${B(296, 392)} ${B(312, 391)}C${B(332, 390)} ${B(332, 374)} ${B(316, 367)}`
    + `L${318 + bx * 0.4} ${338 + f * 0.5}C350 ${318 + f} 356 ${260 + f} 325 ${232 + f}Z`;
  bodies.forEach(p => p.setAttribute('d', d));
  const back = `M182 320L${P(194, 364, dx, dy)}C${P(196, 384, dx, dy)} ${P(214, 382, dx, dy)} ${P(226, 380, dx, dy)}`
    + `C${P(240, 376, dx, dy)} ${P(236, 364, dx, dy)} ${P(224, 362, dx, dy)}L218 325Z`
    + `M308 320L${P(332, 362, cx, cy)}C${P(340, 382, cx, cy)} ${P(356, 376, cx, cy)} ${P(366, 372, cx, cy)}`
    + `C${P(378, 364, cx, cy)} ${P(370, 354, cx, cy)} ${P(358, 356, cx, cy)}L342 312Z`;
  fars.forEach(p => p.setAttribute('d', back));

  // Tail: springy movement towards a new random target
  if (now > tail.next) {
    tail.tx = rand(-30, 40);
    tail.ty = rand(-18, 30);
    tail.next = now + rand(0.25, 1.4);
  }
  for (const k of ['x', 'y']) {
    tail['v' + k] += ((tail['t' + k] - tail[k]) * 60 - tail['v' + k] * 8) * dt;
    tail[k] += tail['v' + k] * dt;
  }
  const t = `M140 ${278 + h}C${92 - tail.x * 0.3} ${272 + tail.y * 0.2} ${80 + tail.x * 0.4} ${225 - tail.y * 0.4} ${98 + tail.x} ${184 + tail.y}`;
  tails.forEach(p => p.setAttribute('d', t));

  // Ears: a quick flick, sometimes twice
  ears.forEach((ear, i) => {
    const f = flick[i];
    const k = (now - f.at) / (f.double ? 0.44 : 0.22);
    if (k > 1) { f.at = now + rand(1.2, 5); f.double = Math.random() < 0.4; }
    const amount = k > 0 && k < 1 ? Math.abs(Math.sin(k * Math.PI * (f.double ? 2 : 1))) : 0;
    set(ear, `rotate(${amount * (i ? 14 : -14)} ${i ? 278 : 122} 112)`);
  });

  if (now > nextBlink + 0.18) nextBlink = now + rand(2, 6);
  const b = (now - nextBlink) / 0.18;
  const open = b > 0 && b < 1 ? Math.abs(1 - 2 * b) : 1;
  eyes.forEach(e => { set(e, `translate(0 178) scale(1 ${open}) translate(0 -178)`); show(e, open > 0.15); });
  lids.forEach(l => show(l, open <= 0.15));

  pupils.forEach(p => set(p, `translate(${gx * 6 * dir} ${gy * 6})`));
}

return { tick, look(a,b,d){gx=a;gy=b;dir=d}, say(){}, wake(){} };
}

export const runArt = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 420" width="900" height="420" xmlns:c2pa="http://c2pa.org/manifest">
<g id="run-cat" stroke="#5A3424" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="#FFFCF7">
  <ellipse cx="235" cy="392" rx="135" ry="11" fill="#5A3424" opacity=".12" stroke="none"/><g id="run-hop">
  <g transform="translate(240 390) scale(.76) translate(-240 -390)">
  <path class="tail" d="M140 278C92 272 80 225 98 184" fill="none" stroke-width="40"/>
  <path class="tail" d="M140 278C92 272 80 225 98 184" fill="none" stroke="#F5A04A" stroke-width="27"/>
  <path class="far" d="M182 320L194 364C196 384 214 382 226 380C240 376 236 364 224 362L218 325ZM308 320L332 362C340 382 356 376 366 372C378 364 370 354 358 356L342 312Z" fill="#E9DFD6"/>
  <path class="body" d="M255 232C190 218 122 235 116 288C112 325 134 340 132 372C128 394 150 392 166 391C186 390 188 374 174 368L180 346C208 356 240 356 266 348L274 372C274 394 296 392 312 391C332 390 332 374 316 367L318 338C350 318 356 260 325 232Z"/>
  <clipPath id="run-b"><path class="body" d="M255 232C190 218 122 235 116 288C112 325 134 340 132 372C128 394 150 392 166 391C186 390 188 374 174 368L180 346C208 356 240 356 266 348L274 372C274 394 296 392 312 391C332 390 332 374 316 367L318 338C350 318 356 260 325 232Z"/></clipPath>
  <ellipse cx="160" cy="246" rx="68" ry="46" fill="#F5A04A" stroke="none" clip-path="url(#run-b)"/>
  <g clip-path="url(#run-b)" fill="none"><g id="run-neckband"><path d="M262 222C270 248 288 255 310 255C332 255 352 249 372 232" stroke-width="34"/><path d="M262 222C270 248 288 255 310 255C332 255 352 249 372 232" stroke="#48B9B0" stroke-width="21"/></g></g>
  <path class="body" d="M255 232C190 218 122 235 116 288C112 325 134 340 132 372C128 394 150 392 166 391C186 390 188 374 174 368L180 346C208 356 240 356 266 348L274 372C274 394 296 392 312 391C332 390 332 374 316 367L318 338C350 318 356 260 325 232Z" fill="none"/>
  <g id="run-bell"><circle cx="330" cy="268" r="14" fill="#FFD24A" stroke-width="7"/><path d="M321 267h18M330 272v6" fill="none" stroke-width="4"/></g>
  </g>
  <g id="run-top"><g transform="translate(290 210) scale(.68) translate(-200 -172)"><g id="run-head">
  <!-- ears -->
  <g class="ear"><path d="M82 138Q62 64 88 40Q126 46 164 86Z" fill="#F5A04A"/><path d="M96 108Q88 70 98 62Q116 68 134 86Z" fill="#FFB3BD" stroke="none"/></g>
  <g class="ear"><path d="M318 138Q338 64 312 40Q274 46 236 86Z"/><path d="M304 108Q312 70 302 62Q284 68 266 86Z" fill="#FFB3BD" stroke="none"/></g>
  
  <!-- head with fluffy cheeks -->
  <path id="run-headshape" d="M200 68C280 68 336 112 340 180L362 204L334 210L346 232L316 232C292 262 250 276 200 276S108 262 84 232L54 232L66 210L38 204L60 180C64 112 120 68 200 68Z"/>
  <!-- orange mask over one eye -->
  <path d="M77 126C100 92 138 70 180 69C184 100 204 120 188 154C172 192 124 202 61 181C62 160 68 141 77 126Z" fill="#F5A04A" stroke="none"/>
  <use href="#run-headshape" fill="none"/>
  <g id="run-face">
    <g class="eye">
    <ellipse cx="134" cy="178" rx="28" ry="33" fill="#fff" stroke-width="6"/>
    <g class="pupil" stroke="none">
      <ellipse cx="134" cy="180" rx="21" ry="26" fill="#3A2016"/>
      <path d="M118 190Q134 212 150 190Q134 200 118 190Z" fill="#C9822F"/>
      <g class="spark" fill="#fff"><circle cx="142" cy="168" r="9"/><circle cx="126" cy="190" r="4"/></g>
    </g>
    </g>
    <path class="lid" d="M108 180Q134 200 160 180" fill="none" display="none"/>
    <g class="eye">
    <ellipse cx="266" cy="178" rx="28" ry="33" fill="#fff" stroke-width="6"/>
    <g class="pupil" stroke="none">
      <ellipse cx="266" cy="180" rx="21" ry="26" fill="#3A2016"/>
      <path d="M250 190Q266 212 282 190Q266 200 250 190Z" fill="#C9822F"/>
      <g class="spark" fill="#fff"><circle cx="274" cy="168" r="9"/><circle cx="258" cy="190" r="4"/></g>
    </g>
    </g>
    <path class="lid" d="M240 180Q266 200 292 180" fill="none" display="none"/>
    <g stroke="none" fill="#FF9DAA" opacity=".55"><ellipse cx="98" cy="221" rx="20" ry="11"/><ellipse cx="302" cy="221" rx="20" ry="11"/></g>
  <g id="run-meow" display="none">
    <path d="M189 230Q197 231 200 222Q203 231 211 230Q211 249 200 249T189 230Z" fill="#7A2E35" stroke-width="4"/>
    <ellipse cx="200" cy="243" rx="6" ry="4" fill="#FF8A9E" stroke="none"/>
  </g>
  <!-- nose and mouth -->
  <path d="M192 207Q200 204 208 207Q205 217 200 217T192 207Z" fill="#E8748A" stroke-width="3"/>
  <path id="run-smile" d="M200 219Q192 238 176 227M200 219Q208 238 224 227" fill="none" stroke-width="5"/>
  </g>
  </g>
  </g>
</g></g></g>
</svg>`;
export function runRig(svg) {
const $ = id => svg.querySelector('#run-' + id);


const q = s => [...svg.querySelectorAll(s)];
const set = (el, v) => el.setAttribute('transform', v);
const show = (el, on) => el.setAttribute('display', on ? 'inline' : 'none');
const rand = (a, b) => a + Math.random() * (b - a);
const bodies = q('.body'), fars = q('.far'), tails = q('.tail');
const ears = q('.ear'), eyes = q('.eye'), lids = q('.lid'), pupils = q('.pupil');

const STRIDE = 84, DUTY = 0.5, LIFT = 28, CYCLE = 0.52;
const SPEED = 200; // matches the planted paws

// Paw offset for one leg at a point in the step cycle
function step(t) {
  const a = (t % 1) * Math.PI * 2;
  return [STRIDE / 2 * Math.cos(a), -LIFT * Math.max(0, -Math.sin(a))];
}

let hx = 0, hy = 0, gx = 0, gy = 0, pos = 100, dir = 1, last = 0, nextBlink = 2;
// Tail drifts to random spots; ears flick at random moments
let tail = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, next: 0 };
const flick = ears.map(() => ({ at: rand(1, 4), double: false }));
let mouse = null;

function tick(ms) {
  const now = ms / 1000, dt = Math.min(now - last, 0.05);
  last = now;
  const u = now / CYCLE;
  if (mouse) {
    const r = $('top').getBoundingClientRect();
    gx = Math.max(-1, Math.min(1, (mouse[0] - r.left - r.width / 2) / 250));
    gy = Math.max(-1, Math.min(1, (mouse[1] - r.top - r.height / 2) / 250));
  }

  // Same outline as the still pose; only the paw points move
  // Diagonal pairs step together, so the near legs alternate evenly
  const [ax, ay] = step(u), [bx, by] = step(u + 0.5);       // near: back, front
  const [dx, dy] = step(u + 0.04); let [cx, cy] = step(u + 0.54); // far: back, front
  // Hips and shoulders rise and fall a beat apart, so the back rolls
  const h = Math.sin(u * Math.PI * 2) * 7, f = Math.sin(u * Math.PI * 2 - 2.5) * 7;
  // Paw point: follows the step and curls around the ankle while lifted
  const paw = (kx, ky, ox, oy) => (x, y) => {
    const c = -oy / LIFT * 0.6, rx = x - kx, ry = y - ky;
    return `${kx + rx * Math.cos(c) - ry * Math.sin(c) + ox} ${ky + rx * Math.sin(c) + ry * Math.cos(c) + oy}`;
  };
  const P = (x, y, ox, oy) => `${x + ox} ${y + oy}`;
  const A = paw(140, 372, ax, ay), B = paw(282, 372, bx, by);
  const d = `M255 ${232 + (h + f) / 2}C190 ${218 + h} 122 ${235 + h} 116 ${288 + h}`
    + `C112 ${325 + h} ${134 + ax * 0.6} ${340 + ay * 0.3} ${A(132, 372)}C${A(128, 394)} ${A(150, 392)} ${A(166, 391)}`
    + `C${A(186, 390)} ${A(188, 374)} ${A(174, 368)}L${180 + ax * 0.4} ${346 + h * 0.5}`
    + `C208 ${356 + h} 240 ${356 + f} ${266 + bx * 0.35} ${348 + f * 0.5}L${B(274, 372)}`
    + `C${B(274, 394)} ${B(296, 392)} ${B(312, 391)}C${B(332, 390)} ${B(332, 374)} ${B(316, 367)}`
    + `L${318 + bx * 0.4} ${338 + f * 0.5}C350 ${318 + f} 356 ${260 + f} 325 ${232 + f}Z`;
  bodies.forEach(p => p.setAttribute('d', d));
  cx = cx * 0.7 - 4; cy *= 1.1;
  const back = `M182 320L${P(194, 364, dx, dy)}C${P(196, 384, dx, dy)} ${P(214, 382, dx, dy)} ${P(226, 380, dx, dy)}`
    + `C${P(240, 376, dx, dy)} ${P(236, 364, dx, dy)} ${P(224, 362, dx, dy)}L218 325Z`
    + `M308 320L${P(332, 362, cx, cy)}C${P(340, 382, cx, cy)} ${P(356, 376, cx, cy)} ${P(366, 372, cx, cy)}`
    + `C${P(378, 364, cx, cy)} ${P(370, 354, cx, cy)} ${P(358, 356, cx, cy)}L342 312Z`;
  const farLegs = back.replace('M308 320', 'M284 300').replace('L342 312Z', 'L336 296Z');
  fars.forEach(p => p.setAttribute('d', farLegs));

  // Tail: springy movement towards a new random target
  if (now > tail.next) {
    tail.tx = rand(-30, 40);
    tail.ty = rand(-18, 30);
    tail.next = now + rand(0.25, 1.4);
  }
  for (const k of ['x', 'y']) {
    tail['v' + k] += ((tail['t' + k] - tail[k]) * 60 - tail['v' + k] * 8) * dt;
    tail[k] += tail['v' + k] * dt;
  }
  // Tail streams out behind, rippling with the stride
  const wave = Math.sin(u * Math.PI * 2 - 1.5) * 16;
  const t = `M140 ${280 + h}C${105} ${282 + h - wave * 0.4} ${80 + tail.x * 0.3} ${250 + wave} ${36 + tail.x * 0.5} ${252 + tail.y * 0.5 - wave}`;
  tails.forEach(p => p.setAttribute('d', t));

  // Ears: a quick flick, sometimes twice
  ears.forEach((ear, i) => {
    const f = flick[i];
    const k = (now - f.at) / (f.double ? 0.44 : 0.22);
    if (k > 1) { f.at = now + rand(1.2, 5); f.double = Math.random() < 0.4; }
    const amount = k > 0 && k < 1 ? Math.abs(Math.sin(k * Math.PI * (f.double ? 2 : 1))) : 0;
    set(ear, `rotate(${-12 + amount * (i ? 10 : -10)} ${i ? 278 : 122} 112)`);
  });

  if (now > nextBlink + 0.18) nextBlink = now + rand(2, 6);
  const b = (now - nextBlink) / 0.18;
  const open = b > 0 && b < 1 ? Math.abs(1 - 2 * b) : 1;
  eyes.forEach(e => { set(e, `translate(0 178) scale(1 ${open}) translate(0 -178)`); show(e, open > 0.15); });
  lids.forEach(l => show(l, open <= 0.15));

  // The whole cat leaps and pitches; the shadow stays on the floor
  const hop = Math.max(0, -Math.cos(u * Math.PI * 2)) * 20;
  set($('hop'), `translate(0 ${-hop}) rotate(${-Math.sin(u * Math.PI * 2) * 5} 240 340)`);
  pupils.forEach(p => set(p, `translate(${gx * 6 * dir} ${gy * 6})`));
}

return { tick, look(a,b,d){gx=a;gy=b;dir=d}, say(){}, wake(){} };
}

export const sleepArt = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 440" width="520" height="440">
<g stroke="#5A3424" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="#FFFCF7">
  <ellipse cx="262" cy="405" rx="215" ry="14" fill="#5A3424" opacity=".12" stroke="none"/>
  <ellipse cx="262" cy="328" rx="218" ry="74" fill="#C98B4E"/>
  <ellipse cx="262" cy="330" rx="188" ry="52" fill="#F7B6C2"/>
  <g transform="translate(262 364) scale(.6) translate(-236 -364)"><g id="sleep-tail" fill="none"><path d="M370 326C452 318 474 372 408 374C372 376 330 378 282 366" stroke-width="44"/><path d="M370 326C452 318 474 372 408 374C372 376 330 378 282 366" stroke="#F5A04A" stroke-width="30"/><path d="M298 370L282 366" stroke="#FFFCF7" stroke-width="30"/></g></g>
  <g transform="translate(262 364) scale(.6) translate(-236 -364)"><g id="sleep-breath">
    <path d="M128 318C118 236 196 180 290 184C382 190 434 246 418 310C408 350 350 364 270 364C190 364 134 352 128 318Z"/>
    <clipPath id="sleep-bc"><path d="M128 318C118 236 196 180 290 184C382 190 434 246 418 310C408 350 350 364 270 364C190 364 134 352 128 318Z"/></clipPath>
    <ellipse cx="366" cy="214" rx="96" ry="70" fill="#F5A04A" stroke="none" clip-path="url(#sleep-bc)"/>
    <path d="M128 318C118 236 196 180 290 184C382 190 434 246 418 310C408 350 350 364 270 364C190 364 134 352 128 318Z" fill="none"/>
    <path d="M336 358Q322 296 378 278" fill="none" stroke-width="6"/>
  </g>
  </g>
  <g id="sleep-headmove"><g transform="translate(204 272) rotate(-12) scale(.66) translate(-200 -172)">
    <path d="M128 250Q200 312 272 250" fill="none" stroke-width="32"/><path d="M128 250Q200 312 272 250" fill="none" stroke="#48B9B0" stroke-width="19"/>
    <g id="sleep-head">
  <!-- ears -->
  <path d="M82 138Q62 64 88 40Q126 46 164 86Z" fill="#F5A04A"/>
  <path d="M318 138Q338 64 312 40Q274 46 236 86Z"/>
  <path d="M96 108Q88 70 98 62Q116 68 134 86ZM304 108Q312 70 302 62Q284 68 266 86Z" fill="#FFB3BD" stroke="none"/>
  <!-- head with fluffy cheeks -->
  <path id="sleep-headshape" d="M200 68C280 68 336 112 340 180L362 204L334 210L346 232L316 232C292 262 250 276 200 276S108 262 84 232L54 232L66 210L38 204L60 180C64 112 120 68 200 68Z"/>
  <!-- orange mask over one eye -->
  <path d="M77 126C100 92 138 70 180 69C184 100 204 120 188 154C172 192 124 202 61 181C62 160 68 141 77 126Z" fill="#F5A04A" stroke="none"/>
  <use href="#sleep-headshape" fill="none"/>
  <g id="sleep-face">
    <g class="eye" display="none">
    <ellipse cx="134" cy="178" rx="28" ry="33" fill="#fff" stroke-width="6"/>
    <g class="pupil" stroke="none">
      <ellipse cx="134" cy="180" rx="21" ry="26" fill="#3A2016"/>
      <path d="M118 190Q134 212 150 190Q134 200 118 190Z" fill="#C9822F"/>
      <g class="spark" fill="#fff"><circle cx="142" cy="168" r="9"/><circle cx="126" cy="190" r="4"/></g>
    </g>
    </g>
    <path class="lid" d="M108 180Q134 200 160 180" fill="none" display="inline"/>
    <g class="eye" display="none">
    <ellipse cx="266" cy="178" rx="28" ry="33" fill="#fff" stroke-width="6"/>
    <g class="pupil" stroke="none">
      <ellipse cx="266" cy="180" rx="21" ry="26" fill="#3A2016"/>
      <path d="M250 190Q266 212 282 190Q266 200 250 190Z" fill="#C9822F"/>
      <g class="spark" fill="#fff"><circle cx="274" cy="168" r="9"/><circle cx="258" cy="190" r="4"/></g>
    </g>
    </g>
    <path class="lid" d="M240 180Q266 200 292 180" fill="none" display="inline"/>
    <g stroke="none" fill="#FF9DAA" opacity=".55"><ellipse cx="98" cy="221" rx="20" ry="11"/><ellipse cx="302" cy="221" rx="20" ry="11"/></g>
  <g id="sleep-meow" display="none">
    <path d="M189 230Q197 231 200 222Q203 231 211 230Q211 249 200 249T189 230Z" fill="#7A2E35" stroke-width="4"/>
    <ellipse cx="200" cy="243" rx="6" ry="4" fill="#FF8A9E" stroke="none"/>
  </g>
  <!-- nose and mouth -->
  <path d="M192 207Q200 204 208 207Q205 217 200 217T192 207Z" fill="#E8748A" stroke-width="3"/>
  <path id="sleep-smile" d="M200 219Q192 238 176 227M200 219Q208 238 224 227" fill="none" stroke-width="5"/>
  </g>
  </g>
  
  </g></g>
  <g id="sleep-paws"><ellipse cx="206" cy="350" rx="31" ry="19"/><ellipse cx="262" cy="355" rx="31" ry="19"/>
    <path d="M194 357v9M208 359v9M250 362v9M264 364v9" fill="none" stroke-width="4"/></g>
  <path d="M44 328A218 74 0 0 0 480 328L450 330A188 52 0 0 1 74 330Z" fill="#E3A866"/>
  <g id="sleep-zs" stroke="none" fill="#5A3424" style="font:bold 34px sans-serif"><text class="z">z</text><text class="z">z</text><text class="z">Z</text></g>
</g>
</svg>`;
export function sleepRig(svg) {
const $ = id => svg.querySelector('#sleep-' + id);


const set = (el, v) => el.setAttribute('transform', v);
const ears = [...svg.querySelectorAll('.ear')], zs = [...svg.querySelectorAll('.z')];
let now = 0, which = 0, peekUntil = 0, nextTwitch = 2, twitchStart = -9;
// Click the cat: it opens its eyes for a moment, then dozes off again
svg.addEventListener('pointerdown', () => { peekUntil = now + 1.8; });

function tick(ms) {
  now = ms / 1000;
  const b = Math.sin(now * 1.5); // slow sleeping breath
  set($('breath'), `translate(270 364) scale(${1 + b * 0.012} ${1 + b * 0.035}) translate(-270 -364)`);
  set($('headmove'), `translate(0 ${-b * 2.5})`);

  // Now and then twitch an ear, the tail or the paws
  const since = now - twitchStart;
  if (now > nextTwitch) { twitchStart = now; which = Math.floor(Math.random() * 3); nextTwitch = now + 2 + Math.random() * 4; }
  const a = since >= 0 && since < 0.5 ? Math.abs(Math.sin(since * Math.PI * 4)) : 0;
  ears.forEach((e, i) => set(e, `rotate(${which === 0 ? a * (i ? 12 : -12) : 0} ${i ? 278 : 122} 112)`));
  set($('tail'), `rotate(${which === 1 ? a * 4 : 0} 390 340)`);
  set($('paws'), `translate(0 ${which === 2 ? -a * 4 : 0})`);

  const awake = now < peekUntil;
  svg.querySelectorAll('.eye').forEach(e => e.setAttribute('display', awake ? 'inline' : 'none'));
  svg.querySelectorAll('.lid').forEach(e => e.setAttribute('display', awake ? 'none' : 'inline'));

  // Three Z's drift up, one after another
  zs.forEach((z, i) => {
    const p = (now / 3.6 + i / 3) % 1;
    z.setAttribute('x', 316 + p * 70 + Math.sin(p * 9) * 8);
    z.setAttribute('y', 190 - p * 130);
    z.setAttribute('opacity', awake ? 0 : Math.sin(p * Math.PI));
  });
}

return { tick, look(){}, say(){}, wake(){peekUntil=now+1.8} };
}
