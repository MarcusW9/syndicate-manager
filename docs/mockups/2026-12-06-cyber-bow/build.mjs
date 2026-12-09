// Builds index.html (static: every drawing inline, no vite needed) from bows.js, then captures it at 1440 and 390 wide.
// Run: node docs/mockups/2026-12-06-cyber-bow/build.mjs
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { FRAMES, ARROWS, arrowShapes, spentArrow } from './bows.js';

const out = new URL('.', import.meta.url).pathname;
const STASH = { light: '#f2b544', neon: '#3de8d8' }; // the safehouse's sodium lamp; the stash's default chrome
const RUNNER = { light: '#ff4fd8', neon: '#5fe0a5' }; // a runner under magenta light with green chrome (the reference's colours)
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
    <figure class="w">${wide(f.open, { tier: a, ...STASH })}<figcaption>${tierName[a]} · in the stash</figcaption></figure>
    <figure class="w">${wide(f.open, { tier: b, ...STASH })}<figcaption>${tierName[b]} · in the stash</figcaption></figure>
    <figure class="w">${wide(f.open, { tier: b, ...RUNNER })}<figcaption>${tierName[b]} · on a runner</figcaption></figure></div><div class="ss">
    <figure class="s">${square(f.folded, { tier: b, ...RUNNER })}<figcaption>Folded · 1 bag cell</figcaption></figure>
    <figure class="s">${square(f.folded, { tier: a, ...STASH })}<figcaption>Folded · ${tierName[a].split(' · ')[0]}</figcaption></figure>
  </div></div><p>${f.line}</p></section>`;
};
const arrowCard = (a) => `<figure class="arrow">${wide(arrowShapes(a.id), { tier: 'verified', ...RUNNER })}<figcaption><b>${a.name}</b><span>${a.for}</span>${a.line}</figcaption></figure>`;

const html = `<!doctype html>
<!-- Mockup (2026-12-06): the folding bow, a new weapon archetype. Built by build.mjs from bows.js; not in the game. -->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Folding bow: frames, arrowheads, rules</title>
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
</style></head><body><main>
<div><h1><small>Mockup · 2026-12-06 · not in the game</small>The folding bow</h1>
<p class="lede">A new weapon archetype: long range, deadly, quiet, and it folds small enough for a stealth run or a hit. Five frames drawn like the game's guns (flat planes, hard light from the right, no outlines; the 96×32 gear frame open, the 64×64 square folded), each shown street and pro, in the stash under sodium light and on a runner under magenta. Then an arrowhead for each payload, names, and how it could fight.</p></div>
<h3>Why a bow, in Lantern Bay</h3>
<div class="cols">
<section class="card"><header><h2>The reason</h2><span class="kick">proposed lore, not canon yet</span></header><ul>
  <li>The city's own rule (WORLD.md, Weapons and drones): <i>"Owning one isn't the crime; being noticed using one is. Shots fired bring the Harbour Police and the cameras."</i></li>
  <li>A bow gives the city nothing to notice: <b>no bang</b> for the cameras' microphones, <b>no flash</b>, <b>no casing</b>, <b>no metal</b> for a door scanner (carbon, horn and printed ceramic heads), and <b>nothing left behind</b>: a minute after the hit the arrow is lint and shards.</li>
  <li>And it <b>folds into a bag</b> that walks past a guard. Night Market workshops build them, as they wire the nunchaku; Old Town still remembers the shape.</li>
</ul></section>
<section class="card"><header><h2>What's in one</h2><span class="kick">every frame</span></header><ul>
  <li><b>Draw-lit string</b>: vat-grown silk round a light core. The draw itself lights it, no battery, brighter the further back: the tell on the fight screen that someone is about to loose.</li>
  <li><b>Hush dampers</b>: magnetic pucks that catch the string dead the moment it is loosed. No twang. On the Old Moon they replace the bone bridges.</li>
  <li><b>Bend thread</b> (pro): a sensor thread down each limb reads the bend and draws a range line in the runner's optic: they see where it will land.</li>
  <li><b>Mayfly fibre</b> arrows: a spun nanofibre that holds its shape only while its lacquer skin is whole. The hit cracks the skin and the shaft unravels into grey lint in about a minute; the ceramic head shatters. No arrow to find, no print, no rifling: nothing for forensics. Street arrows come from the same vats, just cheaper (some fall apart in the quiver).</li>
</ul>
<figure class="arrow" style="margin-top:10px">${wide(spentArrow, { tier: 'verified', ...STASH })}<figcaption><b>A spent arrow</b><span>a minute after the hit</span>The shaft gone to lint, the vanes to wisps, the head in shards.</figcaption></figure></section>
</div>
<h3>Five frames</h3>
<div class="frames">${FRAMES.map(frameCard).join('')}</div>
<h3>Arrowheads: how a bow shows its runner's payload</h3>
<div class="arrows">${ARROWS.map(arrowCard).join('')}</div>
<div class="cols">
<section class="card"><header><h2>Names</h2></header><ul>
  <li><span class="tag tag--rec">Pick</span><b>Folding bow</b> for the item, plain like Sidearm and Rifle, with <b>snapbow</b> as the street word in lines ("she snapped the bow open").</li>
  <li><b>Snapbow</b> as the item name itself: shorter, more street, still says it folds.</li>
  <li><b>Whisper bow</b> or <b>Hush bow</b>: says quiet, not folding.</li>
  <li><b>Stringer</b>: slang for whoever carries one ("we need a stringer on the roof").</li>
  <li>Each bow also gets a two-word name like the rifles: finish word + frame noun. <i>Scrapyard Jackknife, Vermilion Kingfisher, Hazard Cricket, Ice Railwire, Abbot's Old Moon.</i></li>
</ul></section>
<section class="card"><header><h2>The item</h2></header><ul>
  <li><b>¥1,400</b>, weapon slot, between a sidearm (¥600) and a rifle (¥2,500). In the shop only to start, like the nunchaku, so no loot odds move.</li>
  <li><b>Damage 4</b>, rolled on <b>Marksmanship</b> (as a rifle carried inside), −1 in among an enemy group (a rifle is −2). <b>Stealth +1</b> on job rolls.</li>
  <li><b>Folds to one bag cell</b> (a rifle or sidearm takes 3, the nunchaku 2): a bow, a sidearm and charges fit one bag.</li>
  <li><b>Overwatch with no heat:</b> Marksmanship, 2 shots, damage 4, open ground only. A rifle's shot is damage 5 and heat +1. The quiet sniper.</li>
  <li><b>Which one fights:</b> with a bow and a sidearm in the bag, the bow fights on a stealth approach and the sidearm on a loud one.</li>
  <li><b>First arrow</b> (its quiet rule): on a stealth approach a bow carrier takes one shot before round 1, before anyone knows the crew is there.</li>
</ul></section>
<section class="card"><header><h2>Bow-only moves</h2></header><ul>
  <li>Gated like Ricochet is to guns (<code>gun: true</code> in <code>data/builds.js</code>): a <code>bow: true</code> move fires only with a bow in hand.</li>
  <li><span class="tag">Move</span><b>Through and Through</b>: once a fight, a killing arrow carries on into the next enemy of the group. The bow's Ricochet, built from words the engine already has (on a kill, the next in group, an attack).</li>
  <li><span class="tag tag--new">Move · new status</span><b>Pinning Shot</b>: once a fight, a hit pins the target to the wall: it loses its next action.</li>
  <li><span class="tag tag--new">Payload · new</span><b>Short Circuit</b> (shock head): a hit stuns a machine for a round. Today only the deck can touch a drone, and the Vectors shrug off machines.</li>
  <li><span class="tag tag--new">Later</span><b>Zip Line</b> (line head): a rooftop way out, a crisis choice for a crew with a line-head carrier. Job rules, not fight rules.</li>
  <li>Ricochet stays a gun move (the owner's 2026-12-01 call); a bouncing arrow could be a bow version if wanted.</li>
</ul></section>
<section class="card"><header><h2>In a fight, on screen</h2></header><ul>
  <li>Every payload a runner carries shows as its arrowhead on the arrow in flight (picture only).</li>
  <li>The shot's look is the next mockup, in the Ability Lab (<code>/mockup-ability</code>): a drawn string, a near-silent flight with a thin light trail from a pro nock, the arrow standing in the target, then falling to lint.</li>
  <li>On the portrait: a folded bow at the hip or a bow quiver on the back, if wanted (only the rifle shows today).</li>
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
