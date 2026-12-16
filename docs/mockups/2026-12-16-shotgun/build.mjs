// Builds index.html (static: every drawing inline, no vite needed) from shotguns.js, then captures it at 1440 and 390 wide.
// Run: node docs/mockups/2026-12-16-shotgun/build.mjs
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { FRAMES, shells, spentShell } from './shotguns.js';
import { createNewGame } from '../../../src/core/state.js';
import { rollLook } from '../../../src/core/looks.js';
import { shotgunBuild } from '../../../src/ui/shotgunart.js';

const out = new URL('.', import.meta.url).pathname;
const STASH = { light: '#f2b544', neon: '#3de8d8' }; // the safehouse's sodium lamp; the stash's default chrome
const RUNNER = { light: '#ff4fd8', neon: '#5fe0a5' }; // a runner under magenta light with green chrome (as the bow's page)
let uid = 0;
const ground = (w, h, light) => {
  const id = `g${++uid}`;
  return [`<defs><linearGradient id="${id}" x1="1" x2="0"><stop offset="0" stop-color="${light}" stop-opacity="0.2"/><stop offset="0.35" stop-color="${light}" stop-opacity="0.09"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></linearGradient></defs>`,
    `<rect width="${w}" height="${h}" fill="#0d1016"/><rect width="${w}" height="${h}" fill="url(#${id})"/>`].join('');
};
const wide = (shape, o) => `<svg viewBox="0 0 96 32" aria-hidden="true">${ground(96, 32, o.light)}${shape(o)}</svg>`;
const square = (shape, o) => `<svg viewBox="0 0 64 64" aria-hidden="true">${ground(64, 64, o.light)}${shape(o)}</svg>`;
const tierName = { standard: 'Street · Standard', verified: 'Verified', white: 'Clinic white', black: 'Black' };

const S = createNewGame({ seed: 7, startCrew: 'fresh' });
const ROUNDS = ['gangway', 'twodoors', 'typhoon', 'duckbill', 'pug', 'crane'].map((fr) => {
  const got = [];
  for (let i = 0; got.length < 6 && i < 4000; i++) { const tier = got.length % 2 ? 'verified' : 'standard'; const r = rollLook(S, `r3-${fr}-${i}`, tier, 'shotgun'); if (r.look.frame === fr) got.push({ ...r, tier }); }
  const tiles = got.map((r) => `<figure><svg viewBox="0 0 96 32" aria-hidden="true">${ground(96, 32, STASH.light)}${shotgunBuild({ ...STASH, look: r.look })}</svg><figcaption><b>${r.name}</b> <span>${r.tier}</span></figcaption></figure>`).join('');
  return `<section class="card"><header><h2>${fr === 'twodoors' ? 'Two Doors' : fr[0].toUpperCase() + fr.slice(1)}</h2><span class="kick">${got.length} rolls</span></header><div class="ws">${tiles}</div></section>`;
}).join('');

const frameCard = (f) => {
  const [a, b] = f.tiers;
  return `<section class="card"><header><span class="kick">${f.kind}</span><h2>${f.name}</h2></header>
  <div class="ws">
    <figure class="w">${wide(f.draw, { tier: a, ...STASH })}<figcaption>${tierName[a]} · in the stash</figcaption></figure>
    <figure class="w">${wide(f.draw, { tier: b, ...STASH })}<figcaption>${tierName[b]} · in the stash</figcaption></figure>
    <figure class="w">${wide(f.draw, { tier: b, ...RUNNER })}<figcaption>${tierName[b]} · on a runner</figcaption></figure>
  </div><p>${f.line}</p></section>`;
};

const html = `<!doctype html>
<!-- Mockup (2026-12-16): the shotgun, a new weapon archetype. Built by build.mjs from shotguns.js; not in the game. -->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Shotgun: frames, shells, rules</title>
<meta name="claude:search" content="A mockup page for a text-first crew game: four drawn shotgun frames (a pump gun, a sawn-off double, a drum-fed auto and a clinic fan gun), each street and pro, with a box of shells, the in-world reason for the weapon, names and a rules proposal to pick from. Dark street-terminal look with flat gear drawings.">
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
  .tiles { display: grid; gap: 8px; margin-top: 10px; } .ws, .ss { display: grid; gap: 8px; align-content: start; } .ss { grid-template-columns: 1fr 1fr; }
  .tiles svg { display: block; width: 100%; height: auto; }
  figure { margin: 0; } figcaption { font-size: 0.68rem; color: var(--muted); margin-top: 3px; }
  .frames, .arrows { display: grid; gap: 16px; grid-template-columns: 1fr; }
  .arrow { background: var(--panel); border: 1px solid var(--line); padding: 8px; clip-path: polygon(0 0, 100% 0, 100% calc(100% - 7px), calc(100% - 7px) 100%, 0 100%); }
  .arrow svg { display: block; width: 100%; height: auto; }
  .arrow figcaption { text-transform: none; letter-spacing: 0; font-family: system-ui, sans-serif; font-size: 0.82rem; color: #c4cad6; }
  .arrow figcaption b, .arrow figcaption span { display: block; font-family: var(--display); text-transform: uppercase; letter-spacing: 0.1em; }
  .arrow figcaption b { color: var(--text); font-size: 0.95rem; } .arrow figcaption span { color: var(--teal); font-size: 0.68rem; }
  .cols { display: grid; gap: 16px; grid-template-columns: 1fr; }
  ul { margin: 8px 0 0; padding-left: 18px; } li { margin: 5px 0; color: #c4cad6; } li b { color: var(--text); }
  .tag { display: inline-block; font-size: 0.62rem; padding: 1px 6px; margin-right: 4px; color: #0a0c0f; background: var(--teal); vertical-align: 1px; }
  .tag--new { background: var(--warn); } .tag--rec { background: var(--red); color: #fff; }
  @media (min-width: 720px) { .tiles { grid-template-columns: 1fr 24%; } .ss { grid-template-columns: 1fr; } .arrows { grid-template-columns: 1fr 1fr; } .cols { grid-template-columns: 1fr 1fr; } }
  @media (min-width: 1100px) { .frames { grid-template-columns: 1fr 1fr; } .arrows { grid-template-columns: repeat(4, 1fr); } }
</style>
<style>.ws { display: grid; gap: 8px; margin-top: 10px; } .ws svg { display: block; width: 100%; height: auto; } .ss { display: grid; grid-template-columns: 1fr 1fr 2fr; gap: 8px; margin-top: 10px; } .ss svg { display: block; width: 100%; height: auto; } @media (min-width: 720px) { .ws { grid-template-columns: 1fr 1fr 1fr; } }</style>
</head><body><main>
<div><h1><small>Mockup · 2026-12-16 · round 3: built in the game</small>The shotgun</h1>
<p class="lede">A new weapon archetype for close rooms and crowds: a real cone of shot, everyone in it hit, the nearest hardest. Four frames drawn like the game's guns (flat planes, hard light from the right, no outlines; the 96×32 gear frame, muzzle right), each street and pro, in the stash under sodium light and on a runner under magenta. Then the shells, why a shotgun in Lantern Bay, names, and the item's rules for you to pick from.</p></div>

<h3>Round 3: built from parts (the game's own drawings)</h3>
<p class="lede">The owner's pictures asked for combinations, so every shotgun is now rolled from parts on a frame: stock, action, barrel, magazine, shroud, muzzle, sight and side panel. Two frames came from the pictures: the <b>Pug</b> (the stubby twin-bore pistol) and the <b>Crane</b> (the long slug gun with the looping rail and skeleton stock). The glowing ring muzzle and the lattice panel are parts any frame can roll. The pump frame is now the <b>Gangway</b> (the Ferryman is a canon client). Every gun below is drawn by <code>src/ui/shotgunart.js</code> from a roll by <code>core/looks.js</code>, street and verified by turns.</p>
${ROUNDS}
<h3>Rounds 1 and 2 (kept as they were)</h3>
<h3>Already decided</h3>
<div class="cols">
<section class="card"><header><h2>The cone</h2><span class="kick">owner, 2026-12-13 and 12-16</span></header><ul>
  <li>The shot is a <b>cone worked out on the fight map</b>: every enemy inside is hit, the nearest take the most.</li>
  <li><b>From cover by default:</b> 25° either side of the line to the target, reach 160 of the map's 360, full damage within 60, a quarter at the edge.</li>
  <li>The round screen shows the cone and who is in it before Go (tap, not hover). No friendly fire.</li>
</ul></section>
<section class="card"><header><h2>Stepping out</h2><span class="kick">the runner's call</span></header><ul>
  <li><b>Cautious:</b> never on their own. <b>Steady:</b> above half their HP, with three or more of one group up. <b>Committed:</b> above a quarter of their HP.</li>
  <li>A round moving up in the open, then the shot from about 50 short of the group's middle, aimed at it, 30° either side; in the open while there.</li>
  <li>You can overrule it each round: <b>Fire from cover</b> or <b>Step out</b>. The look: the pump's recoil and a brass shell on every blast (the Ability Lab pick, 2026-12-09).</li>
</ul></section>
</div>

<h3>Four frames</h3>
<div class="frames">${FRAMES.map(frameCard).join('')}</div>

<h3>Shells</h3>
<section class="card"><header><h2>Shells</h2><span class="kick">no extra item; drawn for the shop and the bag</span></header>
<div class="ss">
  <figure>${square(shells, { tier: 'standard', ...STASH })}<figcaption>Street: brass reloads</figcaption></figure>
  <figure>${square(shells, { tier: 'verified', ...RUNNER })}<figcaption>Verified: lit-band shells</figcaption></figure>
  <figure>${wide(spentShell, { tier: 'standard', ...STASH })}<figcaption>A spent shell where it fell</figcaption></figure>
</div><p>The shells come with the gun, as a rifle's rounds do: no ammunition to buy or count. Street shells are red hulls on brass reloaded by hand in the Night Market; a pro shell has a lit band, the readout's way of counting it. The spent shell is the one the lab's blast kicks out.</p></section>

<h3>Why a shotgun, in Lantern Bay</h3>
<div class="cols">
<section class="card"><header><h2>The reason</h2><span class="kick">proposed lore, not canon yet</span></header><ul>
  <li>The city's rule (WORLD.md, Weapons and drones): <i>"Owning one isn't the crime; being noticed using one is."</i> A shotgun is the loudest thing in a crew's bag, so it is the gun for <b>when being noticed has already happened</b>: the stairwell, the container corridor, the back room of a noodle shop, where a rifle is too long and a sidearm too little.</li>
  <li><b>Nothing to match:</b> a smooth barrel leaves no rifling on its shot, so forensics can tie a bullet to a gun but not a handful of pellets. The Harbour Police know the sound; they rarely get the gun.</li>
  <li><b>Boarding guns:</b> the ferries and lighters out of the Docks kept a pump gun by the gangway for anyone who came aboard uninvited. The Gangway is the one they kept.</li>
</ul></section>
<section class="card"><header><h2>What's in one</h2><span class="kick">pro frames</span></header><ul>
  <li><b>Choke ring:</b> a magnetic collar at the muzzle that shapes the spread, and draws the cone in the shooter's optic. That is why the round screen can show the cone before Go: the gun shows its shooter the same thing.</li>
  <li><b>Shell readout:</b> a row of pips on the receiver, lit for the shells left.</li>
  <li><b>Street guns</b> have none of it: a fixed muzzle, sometimes sawn by hand, and the spread goes where it goes (the same cone in the rules; only the pro shows it in the optic).</li>
</ul></section>
</div>

<div class="cols">
<section class="card"><header><h2>Names</h2></header><ul>
  <li><span class="tag tag--rec">Pick</span><b>Shotgun</b> for the item, plain like Sidearm and Rifle, with <b>sweeper</b> as the street word in lines ("bring the sweeper"): it clears a room.</li>
  <li><b>Scattergun</b>: older, a little cowboy.</li>
  <li><b>Sweeper</b> as the item name itself, as the Liner was.</li>
  <li>Each gun also gets a two-word name like the rifles and bows: finish word + frame noun. <i>Harbour Gangway, Rust Two Doors, Hazard Typhoon, Ice Duckbill.</i></li>
</ul></section>
<section class="card"><header><h2>The item</h2></header><ul>
  <li><b>¥1,200</b> for a Standard one, weapon slot: between a sidearm (¥600) and the assault rifle (¥1,800). The rarity multiplies it, as for every item (<code>data/gear.js TIERS</code>): Verified ¥3,000 (the shelf's better one, +1 damage), and from jobs only, Custom ¥4,200, Premium ¥6,000, Apex ¥9,600. From the weekly shelf like the bow and the Liner; not in the loot pools, so no drop odds move.</li>
  <li>Rolled on <b>Shooting</b>, not Marksmanship: it is pointed, not aimed. <b>No close-range penalty</b>: close is where it is best (a rifle is −3, the assault rifle −1).</li>
  <li><b>Damage 5</b> for a full hit, falling with distance as decided (about 1 at the cone's edge): a starting number for the sims against a paper swarm and ordinary groups, which set the real one. Armour plates take their share of every pellet hit, as now.</li>
  <li><span class="tag">Decided</span><b>Frames are looks only</b> for now: one cone and one damage for every shotgun (owner, 2026-12-16). Frame numbers may come once the sims have set the base gun.</li>
  <li><b>Two bag cells</b>, as a sidearm or the assault rifle.</li>
  <li><b>Loud:</b> a fight where one fires adds <b>1 heat</b>, as a Liner's beam does.</li>
  <li><b>Which one fights:</b> carried with a sidearm, the <b>shotgun</b> fights (today a sidearm comes first; a shotgun behind it would never fire). Behind it, the rest as now.</li>
</ul></section>
<section class="card"><header><h2>Shotgun-only pieces (options)</h2></header><ul>
  <li>Gated like Ricochet (<code>gun: true</code>) or the bow's moves (<code>bow: true</code>); once learned they could work with other weapons where they make sense (the owner's 2026-12-11 rule).</li>
  <li><span class="tag tag--rec">Pick</span><span class="tag">Move</span><b>Slug</b>: once a fight, one heavy shot instead of the cone, full damage at any range and through a plate. The answer to a brute or a gun drone.</li>
  <li><span class="tag tag--rec">Pick</span><span class="tag tag--new">Move · new status</span><b>Knocked Back</b>: a point-blank hit throws the target out of their cover: one step worse cover next round (full to half, half to open).</li>
  <li><span class="tag">Move</span><b>Both Barrels</b>: once a fight, fire twice in one round (the Two Doors' trick, for any frame).</li>
  <li><span class="tag tag--new">Later</span><b>Door Breaker</b>: a crisis choice for a crew with a shotgun carrier, through a locked door, loud. Job rules, not fight rules.</li>
</ul></section>
<section class="card"><header><h2>Built from parts</h2><span class="kick">as the rifles, sidearms and Liners</span></header><ul>
  <li>Built in round 3 (above): each frame stays recognisable and the parts vary round it, looks only, owned guns keep their look.</li>
  <li><b>Stock</b>: full, folding, sawn to a grip, skeleton. <b>Magazine</b>: tube, box, drum, shell carrier on the stock. <b>Muzzle</b>: plain, choke ring, duckbill, brake, hacksawed. <b>Top</b>: bead, red dot, readout, heat shield.</li>
  <li>The dress is the Liners': a decal, a readout, tape on street ones.</li>
</ul></section>
</div></main></body></html>`;

writeFileSync(`${out}index.html`, html);

const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch();
try {
  for (const [name, w] of [['desktop', 1440], ['phone', 390]]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 });
    await p.goto(`file://${out}index.html`);
    await p.screenshot({ path: `${out}${name}.png`, fullPage: true });
    await p.close();
  }
} finally { await b.close(); }
