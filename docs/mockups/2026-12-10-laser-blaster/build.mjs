// Builds index.html (static: every drawing inline, no vite needed) from lasers.js, then captures it at 1440 and 390 wide.
// Run: node docs/mockups/2026-12-10-laser-blaster/build.mjs
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { FRAMES, cell, beamColour } from './lasers.js';

const out = new URL('.', import.meta.url).pathname;
const STASH = { light: '#f2b544', neon: '#3de8d8' }; // the safehouse's sodium lamp; the stash's default chrome
const RUNNER = { light: '#ff4fd8', neon: '#5fe0a5' }; // a runner under magenta light with green chrome
let uid = 0;
const ground = (w, h, light) => {
  const id = `g${++uid}`;
  return [`<defs><linearGradient id="${id}" x1="1" x2="0"><stop offset="0" stop-color="${light}" stop-opacity="0.2"/><stop offset="0.35" stop-color="${light}" stop-opacity="0.09"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></linearGradient></defs>`,
    `<rect width="${w}" height="${h}" fill="#0d1016"/><rect width="${w}" height="${h}" fill="url(#${id})"/>`].join('');
};
const wide = (shape, o) => `<svg viewBox="0 0 96 32" aria-hidden="true">${ground(96, 32, o.light)}${shape(o)}</svg>`;
const square = (shape, o) => `<svg viewBox="0 0 64 64" aria-hidden="true">${ground(64, 64, o.light)}${shape(o)}</svg>`;
const tierName = { standard: 'Street · Standard', verified: 'Verified', white: 'Clinic white', black: 'Black' };

const frameCard = (f) => {
  const [a, b] = f.tiers;
  return `<section class="card"><header><span class="kick">${f.kind}</span><h2>${f.name}</h2></header>
  <div class="tiles"><div class="ws">
    <figure class="w">${wide(f.shape, { tier: a, ...STASH })}<figcaption>${tierName[a]} · in the stash</figcaption></figure>
    <figure class="w">${wide(f.shape, { tier: b, ...STASH })}<figcaption>${tierName[b]} · in the stash</figcaption></figure>
    <figure class="w">${wide(f.shape, { tier: b, ...RUNNER })}<figcaption>${tierName[b]} · on a runner</figcaption></figure></div>
  </div><p>${f.line}</p></section>`;
};

// --- The beam on the fight map: three ideas, animated with SMIL so the page needs no script. One cycle is 3.2s: the beam reaches out
// (0–0.25s), is held and crawls (to 1.6s), cuts and fades (to 1.9s), then the scorch marks cool. Each leg after a bounce starts when
// the last one lands, thinner and dimmer.
const CYCLE = 3.2;
const kt = (s) => Math.min(1, Math.max(0, s / CYCLE)).toFixed(4);
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const token = ([x, y], kind, hitAt = []) => {
  const c = kind === 'runner' ? '#3de8d8' : '#ff3d5f';
  const flash = hitAt.map((t) => `<animate attributeName="fill" dur="${CYCLE}s" repeatCount="indefinite" values="#12151b;#12151b;#ffe2e8;#12151b;#12151b" keyTimes="0;${kt(t)};${kt(t + 0.05)};${kt(t + 0.3)};1"/>`).join('');
  return `<g><rect x="${x - 7}" y="${y - 7}" width="14" height="14" fill="#12151b" stroke="${c}" stroke-width="1.2">${flash}</rect>`
    + `<path d="M${x + 3} ${y - 7} L${x + 7} ${y - 3}" stroke="#0d1016" stroke-width="2.2"/>`
    + `<circle cx="${x}" cy="${y}" r="2" fill="${c}"/></g>`;
};
/** One leg of the beam from a to b, starting at t0 and drawn out over `reach` seconds, held to `end`. Width w. A crawl of brighter
 * dashes runs along it the whole time it is held: the continuous part of the beam. */
function leg(a, b, t0, end, colour, w, reach = 0.12) {
  const L = dist(a, b).toFixed(1);
  const d = `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`;
  const vis = `values="0;0;1;1;0;0" keyTimes="0;${kt(t0)};${kt(t0 + 0.01)};${kt(end)};${kt(end + 0.3)};1"`;
  const draw = `<animate attributeName="stroke-dashoffset" dur="${CYCLE}s" repeatCount="indefinite" values="${L};${L};0;0" keyTimes="0;${kt(t0)};${kt(t0 + reach)};1"/>`;
  return `<g><path d="${d}" stroke="${colour}" stroke-width="${w * 4}" opacity="0" stroke-dasharray="${L}" stroke-linecap="round" fill="none">${draw}<animate attributeName="opacity" dur="${CYCLE}s" repeatCount="indefinite" ${vis.replace(/1;1/, '0.22;0.22')}/></path>`
    + `<path d="${d}" stroke="${colour}" stroke-width="${w}" opacity="0" stroke-dasharray="${L}" stroke-linecap="round" fill="none">${draw}<animate attributeName="opacity" dur="${CYCLE}s" repeatCount="indefinite" ${vis}/><animate attributeName="stroke-width" dur="0.14s" repeatCount="indefinite" values="${w};${w * 1.6};${w * 0.8};${w * 1.3};${w}"/></path>`
    + `<path d="${d}" stroke="#ffffff" stroke-width="${(w * 0.45).toFixed(2)}" opacity="0" stroke-dasharray="3 7" fill="none"><animate attributeName="stroke-dashoffset" dur="0.4s" repeatCount="indefinite" values="10;0"/><animate attributeName="opacity" dur="${CYCLE}s" repeatCount="indefinite" values="0;0;0.8;0.8;0;0" keyTimes="0;${kt(t0 + reach)};${kt(t0 + reach + 0.01)};${kt(end)};${kt(end + 0.1)};1"/></path></g>`;
}
/** Where the beam lands: a spark while it is held, then a scorch that cools from orange to nothing. */
function spot([x, y], t0, end, colour) {
  return `<circle cx="${x}" cy="${y}" r="2.6" fill="${colour}" opacity="0"><animate attributeName="opacity" dur="${CYCLE}s" repeatCount="indefinite" values="0;0;0.9;0.5;0.9;0;0" keyTimes="0;${kt(t0)};${kt(t0 + 0.02)};${kt((t0 + end) / 2)};${kt(end)};${kt(end + 0.1)};1"/><animate attributeName="r" dur="0.1s" repeatCount="indefinite" values="2;3.2;2.4"/></circle>`
    + `<circle cx="${x}" cy="${y}" r="1.3" fill="#ff7a3d" opacity="0"><animate attributeName="opacity" dur="${CYCLE}s" repeatCount="indefinite" values="0;0;0.9;0" keyTimes="0;${kt(end)};${kt(end + 0.05)};1"/></circle>`;
}
const room = (extra = '') => `<rect width="200" height="100" fill="#0d1016"/>`
  + `<rect x="0" y="0" width="200" height="6" fill="#1d2630"/><path d="M0 6 H200" stroke="#3de8d8" stroke-width="0.4" opacity="0.5"/>`
  + Array.from({ length: 10 }, (_, i) => `<rect x="${4 + i * 20}" y="1.4" width="14" height="3" fill="#2a3a48" opacity="0.8"/>`).join('')
  + `<text x="196" y="12" text-anchor="end" font-size="4.2" fill="#8a93a6" font-family="Rajdhani, sans-serif" letter-spacing="0.6">GLASS · HARD</text>`
  + extra;
const scene = (body) => `<svg viewBox="0 0 200 100" aria-hidden="true">${body}</svg>`;

// A. Bank shot: hits the first, banks off the glass wall, lands on a second.
function sceneBank(colour) {
  const m = [27, 62]; const e1 = [104, 46]; const w = [124, 6]; const e2 = [168, 84]; const e3 = [174, 32];
  const t1 = 0.12; const t2 = t1 + 0.1; const t3 = t2 + 0.12; const end = 1.6;
  return scene(room() + token([20, 62], 'runner') + token(e1, 'enemy', [t1]) + token(e2, 'enemy', [t3]) + token(e3, 'enemy')
    + leg(m, e1, 0, end, colour, 0.9) + leg(e1, w, t1, end, colour, 0.65) + leg(w, e2, t2, end, colour, 0.5)
    + spot(e1, t1, end, colour) + spot(w, t2, end, colour) + spot(e2, t3, end, colour));
}
// B. Chain: the beam refracts off each target's armour into the next, thinner each time (no wall needed).
function sceneChain(colour) {
  const m = [27, 62]; const e1 = [96, 40]; const e2 = [140, 74]; const e3 = [178, 30];
  const t1 = 0.12; const t2 = 0.3; const t3 = 0.5; const end = 1.6;
  return scene(room() + token([20, 62], 'runner') + token(e1, 'enemy', [t1]) + token(e2, 'enemy', [t2]) + token(e3, 'enemy', [t3])
    + leg(m, e1, 0, end, colour, 0.95) + leg(e1, e2, t1 + 0.06, end, colour, 0.65) + leg(e2, e3, t2 + 0.06, end, colour, 0.4)
    + spot(e1, t1, end, colour) + spot(e2, t2, end, colour) + spot(e3, t3, end, colour));
}
// C. Sweep: the beam is held on a puddle and walked; its reflection sweeps across the group and touches each one in turn.
function sceneSweep(colour) {
  const e1 = [132, 30]; const e2 = [158, 46]; const e3 = [178, 64];
  const puddle = '<ellipse cx="92" cy="88" rx="26" ry="4" fill="#1d2630"/><ellipse cx="92" cy="87.4" rx="22" ry="2.4" fill="#2a3a48" opacity="0.8"/><text x="92" y="98" text-anchor="middle" font-size="4.2" fill="#8a93a6" font-family="Rajdhani, sans-serif" letter-spacing="0.6">PUDDLE</text>';
  // The reflected leg's far end walks from e1 to e3 while the bounce point walks across the puddle.
  const ds = [[78, e1], [90, e2], [102, e3]].map(([px, e]) => `M27 62 L${px} 87 L${e[0]} ${e[1]}`);
  const vis = `values="0;1;1;0;0" keyTimes="0;${kt(0.01)};${kt(1.6)};${kt(1.9)};1"`;
  const walk = `<animate attributeName="d" dur="${CYCLE}s" repeatCount="indefinite" values="${ds[0]};${ds[0]};${ds[1]};${ds[2]};${ds[2]}" keyTimes="0;${kt(0.2)};${kt(0.9)};${kt(1.6)};1"/>`;
  return scene(room(puddle) + token([20, 62], 'runner') + token(e1, 'enemy', [0.3]) + token(e2, 'enemy', [0.9]) + token(e3, 'enemy', [1.5])
    + `<path d="${ds[0]}" stroke="${colour}" stroke-width="3.2" opacity="0" fill="none" stroke-linejoin="round">${walk}<animate attributeName="opacity" dur="${CYCLE}s" repeatCount="indefinite" ${vis.replace('1;1', '0.2;0.2')}/></path>`
    + `<path d="${ds[0]}" stroke="${colour}" stroke-width="0.8" opacity="0" fill="none" stroke-linejoin="round">${walk}<animate attributeName="opacity" dur="${CYCLE}s" repeatCount="indefinite" ${vis}/><animate attributeName="stroke-width" dur="0.14s" repeatCount="indefinite" values="0.8;1.3;0.7;1.1;0.8"/></path>`
    + `<path d="${ds[0]}" stroke="#ffffff" stroke-width="0.35" opacity="0" fill="none" stroke-dasharray="3 7">${walk}<animate attributeName="stroke-dashoffset" dur="0.4s" repeatCount="indefinite" values="10;0"/><animate attributeName="opacity" dur="${CYCLE}s" repeatCount="indefinite" values="0;0.8;0.8;0;0" keyTimes="0;${kt(0.02)};${kt(1.6)};${kt(1.7)};1"/></path>`
    + spot(e1, 0.3, 0.6, colour) + spot(e2, 0.9, 1.2, colour) + spot(e3, 1.5, 1.6, colour));
}
const beamCard = (tag, title, svgs, text) => `<section class="card"><header><span class="kick">${tag}</span><h2>${title}</h2></header>
  <div class="beams">${svgs.map(([s, cap]) => `<figure class="b">${s}<figcaption>${cap}</figcaption></figure>`).join('')}</div><p>${text}</p></section>`;
const street = beamColour('standard'); const proBeam = beamColour('verified', RUNNER.neon);

const html = `<!doctype html>
<!-- Mockup (2026-12-10): the laser blaster, a new weapon archetype. Built by build.mjs from lasers.js; not in the game. -->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Laser blaster: frames, the beam, rules</title>
<meta name="claude:search" content="A game design mockup for a laser blaster weapon in a cyberpunk crew game. Shows four gun drawings in flat vector style, three animated sketches of a held laser beam bouncing between targets on a fight map, proposed lore, item rules and weapon-only moves to choose from.">
<style>
  :root { --bg: #0a0c0f; --panel: #12151b; --panel-2: #161a21; --line: #2a303b; --text: #e9ecf1; --muted: #8a93a6; --teal: #3de8d8; --red: #ff3d5f; --warn: #f2d541;
    --display: Rajdhani, 'Barlow Condensed', 'Arial Narrow', sans-serif; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 24px 16px 48px; color: var(--text); font: 15px/1.45 system-ui, sans-serif;
    background: linear-gradient(rgba(61,232,216,0.025) 1px, transparent 1px) 0 0 / 32px 32px, linear-gradient(90deg, rgba(61,232,216,0.025) 1px, transparent 1px) 0 0 / 32px 32px, var(--bg); }
  main { max-width: 1320px; margin: 0 auto; display: grid; gap: 22px; }
  h1, h2, h3, .kick, figcaption, .tag { font-family: var(--display); text-transform: uppercase; letter-spacing: 0.1em; }
  h1 { margin: 0; font-size: 1.6rem; font-weight: 700; } h1 small { display: block; color: var(--teal); font-size: 0.72rem; letter-spacing: 0.18em; margin-bottom: 4px; }
  .lede { color: var(--muted); max-width: 70ch; margin: 6px 0 0; }
  h3 { margin: 10px 0 0; font-size: 0.85rem; color: var(--teal); border-bottom: 1px solid var(--line); padding-bottom: 6px; }
  .card { position: relative; background: linear-gradient(var(--panel-2), var(--panel)); border: 1px solid var(--line); padding: 14px 14px 12px;
    clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%); }
  .card::before { content: ''; position: absolute; top: 0; left: 14px; width: 36px; height: 2px; background: var(--teal); }
  .card header { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; }
  .card h2 { margin: 0; font-size: 1.35rem; font-weight: 700; } .kick { font-size: 0.7rem; color: var(--muted); order: 2; }
  .card p { margin: 10px 0 0; color: #c4cad6; font-size: 0.9rem; }
  .tiles, .ws, .beams { display: grid; gap: 8px; margin-top: 10px; }
  svg { display: block; width: 100%; height: auto; }
  figure { margin: 0; } figcaption { font-size: 0.68rem; color: var(--muted); margin-top: 3px; }
  .frames, .cols { display: grid; gap: 16px; grid-template-columns: 1fr; }
  .cells { display: grid; gap: 8px; grid-template-columns: 1fr 1fr; margin-top: 10px; max-width: 320px; }
  ul { margin: 8px 0 0; padding-left: 18px; } li { margin: 5px 0; color: #c4cad6; } li b { color: var(--text); }
  .tag { display: inline-block; font-size: 0.62rem; padding: 1px 6px; margin-right: 4px; color: #0a0c0f; background: var(--teal); vertical-align: 1px; }
  .tag--new { background: var(--warn); } .tag--rec { background: var(--red); color: #fff; }
  @media (min-width: 720px) { .cols { grid-template-columns: 1fr 1fr; } .beams { grid-template-columns: 1fr 1fr; } }
  @media (min-width: 1100px) { .frames { grid-template-columns: 1fr 1fr; } }
</style></head><body><main>
<div><h1><small>Mockup · 2026-12-10 · not in the game</small>The laser blaster</h1>
<p class="lede">A new weapon archetype: a thin beam, not a bolt. The trigger is held, the beam stays lit for the whole shot and crawls with light, and because it is light it bounces: off glass, chrome, wet ground and armour, into someone else. Four frames drawn like the game's guns (flat planes, hard light from the right, no outlines; the 96×32 gear frame), street and pro, in the stash under sodium light and on a runner under magenta. Then the beam on the fight map (moving), names, and how it could fight.</p></div>

<h3>The beam on the fight map: three ideas (they move)</h3>
<div class="cols">
${beamCard('A · recommended', 'Bank shot', [[sceneBank(street), 'Street diode · red'], [sceneBank(proBeam), 'Pro · the carrier\'s chrome colour']], 'The beam reaches out in a blink, then is <b>held</b>: it shimmers in width and a crawl of brighter light runs down it the whole time the trigger is down. It hits the first target, banks off the glass wall and lands on a second. Each leg after a bounce is thinner and dimmer. When it cuts, every place it touched leaves a scorch that cools from orange to nothing.')}
${beamCard('B', 'Chain', [[sceneChain(street), 'Street'], [sceneChain(proBeam), 'Pro']], 'No wall needed: the beam refracts off each target\'s armour into the next, up to three, thinner each time. Reads as one line drawn through the group. Closest to the game\'s Ricochet, so the two would look alike.')}
${beamCard('C', 'Sweep', [[sceneSweep(street), 'Street'], [sceneSweep(proBeam), 'Pro']], 'The beam is held on a puddle and walked: its reflection sweeps across the group and touches each in turn. The most "continuous" of the three, but the slowest to read, and it needs a puddle or glass on the map.')}
<section class="card"><header><h2>Beam, not bolt</h2></header><ul>
  <li><b>A bolt</b> (the film blaster) is a short streak that flies. <b>This is a beam</b>: it is there at once, end to end, for the whole firing period, and the shot is how long it is held.</li>
  <li><b>Held, it moves:</b> a width shimmer (about 7 a second) and a crawl of brighter dashes running from the emitter out, so it reads as power flowing, not a still line.</li>
  <li><b>Thin</b>: under a pixel on the phone map at its core, with a faint glow three times as wide. The Torch's is the fattest, the Prism's the thinnest.</li>
  <li><b>Colour</b>: a street diode is red, the cheap colour; a pro beam runs in the carrier's chrome colour, as a pro bow's string does.</li>
  <li>The final look is picked in the Ability Lab (<code>/mockup-ability</code>), card by card; these are first sketches so the rules below have a picture. All three stop for reduced motion (a still beam drawn for half a second).</li>
</ul></section>
</div>

<h3>Why a laser, in Lantern Bay</h3>
<div class="cols">
<section class="card"><header><h2>The reason</h2><span class="kick">proposed lore, not canon yet</span></header><ul>
  <li>The city's own rule (WORLD.md, Weapons and drones): <i>"Owning one isn't the crime; being noticed using one is. Shots fired bring the Harbour Police and the cameras."</i></li>
  <li>A laser is <b>quiet to the ear and loud to the eye</b>: no bang, no casing, no bullet for forensics to match, only a hum and a scorch. But in Lantern Bay's rain and harbour haze the beam <b>shows</b>, a coloured line every camera on the street can see. The bow's opposite: nothing to hear, something to see.</li>
  <li>And the city is <b>glass, chrome and wet ground</b>: a beam that misses doesn't stop, it banks. Pros learned to use that; amateurs hit their own windows.</li>
  <li>They come out of the <b>breaker yards</b> at the Docks (cutting lasers off scrapped ships, the Torch) and the <b>Night Market</b> (printed slabs round salvaged diodes, the Strobe); the Prism is clinic work, sold under the counter.</li>
</ul></section>
<section class="card"><header><h2>What's in one</h2><span class="kick">every frame</span></header><ul>
  <li><b>A cell</b>: the magazine. Street cells are salvaged delivery-drone batteries in hazard yellow and tape; pro cells clip in and show their charge.</li>
  <li><b>A lens stack</b>: the crystals the beam is tuned through. Cheap stacks give a fat, wandering beam; a good stack gives one thin enough to bank clean.</li>
  <li><b>Heat fins</b>: a held beam heats the stack; the fins' tips glow after a long shot (the fight screen's tell that someone has been firing).</li>
  <li><b>Bank sight</b> (Longline, and any pro): a small mirror head that reads the room's hard surfaces and draws the bounce in the runner's optic, the way the bow's bend thread draws its range line.</li></ul>
  <div class="cells">
    <figure>${square(cell, { tier: 'standard', ...STASH })}<figcaption>Street cell · 1 bag cell</figcaption></figure>
    <figure>${square(cell, { tier: 'verified', ...RUNNER })}<figcaption>Pro cell · charge window</figcaption></figure>
  </div></section>
</div>

<h3>Four frames</h3>
<div class="frames">${FRAMES.map(frameCard).join('')}</div>

<div class="cols">
<section class="card"><header><h2>Names</h2></header><ul>
  <li><span class="tag tag--rec">Pick</span><b>Laser</b> for the item, plain like Sidearm, Rifle and Folding bow, with <b>liner</b> as the street word ("she put a line through him"; "we need a liner").</li>
  <li><b>Laser blaster</b> as the item name: says the kind, but "blaster" leans film, not street.</li>
  <li><b>Beamer</b> or <b>Burner</b>: street, a little jokey.</li>
  <li>Each laser gets a two-word name like the rifles and bows: finish word + frame noun. <i>Yard Torch, Hazard Strobe, Ice Prism, Survey Longline, Vermilion Strobe.</i></li>
</ul></section>
<section class="card"><header><h2>The item</h2></header><ul>
  <li><b>¥1,800</b>, weapon slot, between a bow (¥1,400) and a rifle (¥2,500). In the shop only to start, like the bow, so no loot odds move. Looks rolled like the bows' (four frames, street and pro).</li>
  <li><b>Damage 3</b>, rolled on <b>Marksmanship</b>, <b>pierce 1</b> (it burns through a point of armour). No penalty up close: there's no recoil and no draw.</li>
  <li><b>Bank</b> (its own rule, every shot) <span class="tag tag--rec">Pick</span>: a hit goes on to <b>one more enemy</b> for <b>1 less damage</b>. The reason the laser exists in the fight. Never hits our own: the beam cuts when it would cross a teammate.</li>
  <li><b>Seen, not heard:</b> heat +1 on a job where it is fired (as a rifle shot), but <b>Stealth is not spoiled</b>: the hum doesn't carry. A bow is the quiet weapon; the laser is the bright one.</li>
  <li><b>3 bag cells</b>, like a sidearm (the Longline and Torch are long; one size keeps it simple).</li>
  <li><b>Which one fights:</b> a sidearm, then a rifle, then a laser, then a bow, then a close weapon (the order in <code>core/battle.js weaponOf</code>).</li>
</ul></section>
<section class="card"><header><h2>Laser-only moves</h2></header><ul>
  <li>Gated like Ricochet is to guns and the bow's moves to bows: a <code>laser: true</code> move fires only with a laser in hand.</li>
  <li><span class="tag">Move</span><b>Mirror Line</b>: once a fight, the held beam banks through <b>every</b> enemy standing (up to four), 1 less each bounce. The laser's Ricochet, built from words the engine has.</li>
  <li><span class="tag tag--new">Move · new status</span><b>Dazzle</b>: once a fight, the beam goes across the eyes: the target's next attack is at −2.</li>
  <li><span class="tag tag--new">Move</span><b>Overcharge</b>: once a fight, one shot at +2 damage and a fatter beam; then the stack vents and the laser sits out the next round.</li>
  <li><span class="tag tag--new">Rule, option</span><b>A miss still lands</b>: a missed shot banks to the next enemy at −1 (instead of Bank on a hit). Feels the most like light; weaker than Bank.</li>
  <li>Ricochet stays a gun move (the owner's 2026-12-01 call); a laser isn't a gun for it, since it bounces anyway.</li>
</ul></section>
<section class="card"><header><h2>In a fight, on screen</h2></header><ul>
  <li>The shot: one of A, B, C above, picked and refined in the Ability Lab.</li>
  <li>The heat fins' glow on the runner's token after a long shot, and the scorch marks cooling on the map.</li>
  <li>The Ricochet badge's sibling in the skills list for each laser-only move.</li>
  <li>On the portrait: a laser at the hip, if wanted (only the rifle shows today).</li>
</ul></section>
</div></main></body></html>`;

writeFileSync(`${out}index.html`, html);

const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch();
try {
  for (const [name, w] of [['desktop', 1440], ['phone', 390]]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 });
    await p.goto(`file://${out}index.html`);
    await p.waitForTimeout(700); // mid-beam, so the still shows the beam held
    await p.screenshot({ path: `${out}${name}.png`, fullPage: true });
    await p.close();
  }
} finally { await b.close(); }
