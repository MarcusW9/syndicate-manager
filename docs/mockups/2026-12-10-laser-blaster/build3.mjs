// Round 3 (2026-12-10): every Liner variety the game rolls today, and a proposal to build them from parts (kit.js), with the owner's
// beam-rifle picture as a sixth frame, the Spine. Writes round3.html (static, every drawing inline) and captures it at 1440 and 390.
// Run: node docs/mockups/2026-12-10-laser-blaster/build3.mjs
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { rollKit, drawKit, kitText, FAMILIES, PART_NAMES, SCHEMES } from './kit.js';
import { createNewGame } from '../../../src/core/state.js';
import { rollLook, lookText } from '../../../src/core/looks.js';
import { linerBuild } from '../../../src/ui/linerart.js';
import { LINER_LOOKS } from '../../../src/data/gearLooks.js';

const out = new URL('.', import.meta.url).pathname;
const LIGHT = '#f2b544'; // the stash's sodium lamp
let uid = 0;
const ground = (light) => {
  const id = `g${++uid}`;
  return `<defs><linearGradient id="${id}" x1="1" x2="0"><stop offset="0" stop-color="${light}" stop-opacity="0.18"/><stop offset="0.4" stop-color="${light}" stop-opacity="0.07"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></linearGradient></defs><rect width="96" height="32" fill="#0d1016"/><rect width="96" height="32" fill="url(#${id})"/>`;
};
const svg = (inner, light = LIGHT) => `<svg viewBox="0 0 96 32" aria-hidden="true">${ground(light)}${inner}</svg>`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// 1. Today's rolls, from the game's own code.
const state = createNewGame({ seed: 7, startCrew: 'fresh' });
const today = [];
for (let i = 0; today.length < 12; i++) {
  const tier = i % 2 ? 'verified' : 'standard';
  const { look, name } = rollLook(state, `gallery-${i}`, tier, 'liner');
  if (today.some((t) => t.look.frame === look.frame && t.look.finish === look.finish)) continue;
  today.push({ look, name, tier, text: lookText({ type: 'liner', look }) });
}
const todayCard = (t) => `<figure class="roll">${svg(linerBuild({ light: LIGHT, neon: '#3de8d8', look: t.look }))}<figcaption><b>${esc(t.name)}</b> <span class="tier tier--${t.tier}">${t.tier === 'verified' ? 'Pro' : 'Street'}</span><br>${esc(t.text)}</figcaption></figure>`;
const comb = (() => {
  const L = LINER_LOOKS; const fr = Object.keys(L.frames).length; const fi = Object.keys(L.finishes).length;
  return `${fr} frames × ${fi} finishes × ${Object.keys(L.mods).length + 1} mods × ${Object.keys(L.charms).length + 1} charms × the glow`;
})();

// 2. The Spine, from the owner's picture.
const hero = rollKit(11, { family: 'spine', pin: { scheme: 'spine', stock: 'skeletal', body: 'spine', cell: 'canister', barrel: 'triple', emitter: 'crystal', top: 'handle', dress: ['hanzi', 'readout'], hanzi: ['龍', 'dragon'], name: 'Venom Spine' } });
hero.nums = { ...hero.nums, body: 32, barrel: 17, stock: 14, rings: 4, plates: 6, bh: 9 };
const heroStreet = rollKit(12, { family: 'spine', tier: 'street', pin: { scheme: 'surplus', cell: 'canister', barrel: 'triple', emitter: 'crystal', dress: ['tape', 'barcode', 'chevrons'], name: 'Army Centipede' } });

// 3. The parts, one slot at a time on a fixed base.
const base = { family: 'strobe', scheme: 'jade', stock: 'solid', body: 'slab', cell: 'canister', barrel: 'single', emitter: 'lens', top: 'none', dress: [], hanzi: ['光', 'light'], readout: '42', nums: { body: 30, barrel: 14, stock: 12, rings: 3, plates: 5, fins: 6, bh: 8.4, veins: 4, salvage: 'barrel' }, name: '' };
const partRow = (slot) => `<div class="part"><h4>${slot}</h4><div class="opts">${Object.keys(PART_NAMES[slot]).map((id) => `<figure>${svg(drawKit({ ...base, [slot]: id, ...(slot === 'cell' && id === 'box' ? {} : {}) }))}<figcaption>${esc(PART_NAMES[slot][id])}</figcaption></figure>`).join('')}</div></div>`;
const dressRow = `<div class="part"><h4>dress</h4><div class="opts">${[['hanzi', 'a hanzi decal (光 線 龍 雷 鬼 福 夜 電)'], ['readout', 'an LED readout'], ['cable', 'a neon cable'], ['chevrons', 'chevrons'], ['barcode', 'a barcode'], ['tape', 'tape (street)']].map(([d, label]) => `<figure>${svg(drawKit({ ...base, dress: [d] }))}<figcaption>${label}</figcaption></figure>`).join('')}</div></div>`;
const schemeRow = `<div class="part"><h4>colour scheme</h4><div class="opts">${Object.keys(SCHEMES).map((s) => `<figure>${svg(drawKit({ ...base, scheme: s, dress: SCHEMES[s].street ? ['tape'] : [] }))}<figcaption>${esc(SCHEMES[s].name)}${SCHEMES[s].street ? ' · street' : ' · pro'}</figcaption></figure>`).join('')}</div></div>`;
const numsRow = `<div class="part"><h4>the numbers (same parts, new seed)</h4><div class="opts">${[1, 2, 3, 4].map((s) => { const k = rollKit(900 + s, { family: 'spine', pin: { scheme: 'spine', stock: 'skeletal', body: 'spine', cell: 'canister', barrel: 'triple', emitter: 'crystal', top: 'handle', dress: [] } }); return `<figure>${svg(drawKit(k))}<figcaption>${k.nums.plates} plates, ${k.nums.rings} rings, barrel ${Math.round(k.nums.barrel)}</figcaption></figure>`; }).join('')}</div></div>`;

// 4. Rolled by frame, then free.
const famRow = (fam) => {
  const F = FAMILIES[fam];
  const tiers = F.pro ? ['pro', 'pro', 'pro', 'pro'] : ['street', 'street', 'pro', 'pro'];
  const rolls = tiers.map((tier, i) => rollKit(4000 + i * 37 + fam.length * 101, { family: fam, tier }));
  return `<section class="card fam"><header><h2>${F.name}</h2><span class="kick">${F.kind}${F.pro ? ' · pro only' : ''}${fam === 'spine' ? ' · new, from your picture' : ''}</span></header>
    <div class="grid">${rolls.map((k) => `<figure class="roll">${svg(drawKit(k))}<figcaption><b>${esc(k.name)}</b> <span class="tier tier--${SCHEMES[k.scheme].street ? 'standard' : 'verified'}">${SCHEMES[k.scheme].street ? 'Street' : 'Pro'}</span><br>${esc(kitText(k))}</figcaption></figure>`).join('')}</div></section>`;
};
const free = Array.from({ length: 12 }, (_, i) => rollKit(7700 + i * 13, { tier: i % 3 ? 'pro' : 'street' }));

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Liner varieties and parts (round 3)</title>
<meta name="claude:search" content="Liner laser blaster weapon varieties procedural parts kit Spine beam rifle mockup">
<!-- Mockup (2026-12-10, round 3): the Liners the game rolls today, and a proposal to build them from parts. Built by build3.mjs from kit.js; not in the game. -->
<style>
  :root { --bg: #0a0c0f; --panel: #12151b; --panel-2: #161a21; --line: #2a303b; --text: #e9ecf1; --muted: #8a93a6; --teal: #3de8d8; --red: #ff3d5f; --warn: #f2d541;
    --display: Rajdhani, 'Barlow Condensed', 'Arial Narrow', sans-serif; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 24px 16px 48px; color: var(--text); font: 15px/1.45 system-ui, sans-serif;
    background: linear-gradient(rgba(61,232,216,0.025) 1px, transparent 1px) 0 0 / 32px 32px, linear-gradient(90deg, rgba(61,232,216,0.025) 1px, transparent 1px) 0 0 / 32px 32px, var(--bg); }
  main { max-width: 1320px; margin: 0 auto; display: grid; gap: 18px; }
  h1, h2, h3, h4, .kick, .tier, .tag { font-family: var(--display); text-transform: uppercase; letter-spacing: 0.1em; }
  h1 { margin: 0; font-size: 1.6rem; font-weight: 700; } h1 small { display: block; color: var(--teal); font-size: 0.72rem; letter-spacing: 0.18em; margin-bottom: 4px; }
  .lede { color: var(--muted); max-width: 75ch; margin: 6px 0 0; }
  h3 { margin: 14px 0 0; font-size: 0.85rem; color: var(--teal); border-bottom: 1px solid var(--line); padding-bottom: 6px; }
  h4 { margin: 0 0 6px; font-size: 0.72rem; color: var(--muted); }
  .card { position: relative; background: linear-gradient(var(--panel-2), var(--panel)); border: 1px solid var(--line); padding: 14px;
    clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%); }
  .card::before { content: ''; position: absolute; top: 0; left: 14px; width: 36px; height: 2px; background: var(--teal); }
  .card header { display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: baseline; margin-bottom: 10px; }
  .card h2 { margin: 0; font-size: 1.3rem; font-weight: 700; } .kick { font-size: 0.7rem; color: var(--muted); }
  .card p, li { color: #c4cad6; font-size: 0.92rem; } li { margin: 5px 0; } li b, p b { color: var(--text); }
  ul { margin: 8px 0 0; padding-left: 18px; }
  figure { margin: 0; } svg { display: block; width: 100%; height: auto; background: #0d1016; }
  figcaption { font-size: 0.8rem; color: var(--muted); margin-top: 4px; line-height: 1.35; } figcaption b { color: var(--text); font-family: var(--display); font-size: 0.95rem; letter-spacing: 0.04em; text-transform: uppercase; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 14px; }
  .tier { font-size: 0.6rem; padding: 1px 5px; border: 1px solid var(--line); color: var(--muted); vertical-align: 1px; }
  .tier--verified { color: #5fe0a5; border-color: #2f6b52; }
  .hero { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; align-items: center; }
  .hero figure svg { border: 1px solid var(--line); }
  .ref { font-size: 0.8rem; color: var(--muted); }
  .part { margin-top: 12px; } .opts { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 10px; }
  .real { display: flex; gap: 14px; flex-wrap: wrap; align-items: flex-end; } .real figure svg { width: 120px; } .real figure.big svg { width: 260px; }
  .tag { display: inline-block; font-size: 0.62rem; padding: 1px 6px; margin-right: 4px; color: #0a0c0f; background: var(--teal); vertical-align: 1px; }
  .tag--q { background: var(--warn); }
  @media (max-width: 720px) { .hero { grid-template-columns: 1fr; } .grid { grid-template-columns: 1fr; } .opts { grid-template-columns: 1fr 1fr; } }
</style></head><body><main>
<header><h1><small>Liner · mockup round 3 · 2026-12-10</small>Varieties, and Liners built from parts</h1>
<p class="lede">What the game rolls today, then a proposal: build each Liner from parts with numbers of their own, so no two are alike, and
add your beam rifle as a sixth frame, the <b>Spine</b>, with more of the city on it (hanzi decals, LED readouts, neon cable, chevrons).
Drawings are SVG in the game's 96×32 gear frame and hand: flat colour, light from the right, no outlines.</p></header>

<h3>1 · What the game rolls today</h3>
<section class="card"><header><h2>Twelve rolls from the game's own code</h2><span class="kick">${comb} · names from the finish, mod, charm and glow</span></header>
<div class="grid">${today.map(todayCard).join('')}</div>
<p>Variety today comes from five hand-drawn frames, re-coloured, with one mod and one charm. A frame always has the same shape: every Torch is the same Torch.</p></section>

<h3>2 · Your picture, as a Spine</h3>
<section class="card"><div class="hero">
  <figure>${svg(drawKit(hero))}<figcaption><b>${esc(hero.name)}</b> <span class="tier tier--verified">Pro</span><br>${esc(kitText(hero))}, a 龍 decal and an LED readout</figcaption></figure>
  <div><ul>
    <li>From the beam rifle: <b>three barrels bound</b> with bone rings, a <b>crystal tip</b>, <b>dorsal plates</b> rising to the rear like scales, bone bands round a dark body, a <b>skeleton stock</b>, a <b>glowing canister</b> with veins under the grip, a small box on top.</li>
    <li>The cyberpunk layer: a <b>hanzi decal</b> (龍, dragon) and an <b>LED readout</b>; other rolls get a neon cable, chevrons or a barcode.</li>
    <li>Proposed stall name <b>Spine</b> (nouns: Spine, Dragon Bone, Centipede, Backbone, Eel). Its lore would go through the add-lore step once you pick it.</li>
  </ul></div>
</div>
<div class="hero" style="margin-top:14px">
  <figure>${svg(drawKit(heroStreet))}<figcaption><b>${esc(heroStreet.name)}</b> <span class="tier">Street</span><br>${esc(kitText(heroStreet))}, tape, a barcode and chevrons · one salvaged part in another colour</figcaption></figure>
  <div class="real"><figure>${svg(drawKit(hero))}<figcaption>120px: a shop row</figcaption></figure><figure class="big">${svg(drawKit(hero))}<figcaption>260px: the sheet</figcaption></figure></div>
</div></section>

<h3>3 · The parts</h3>
<section class="card"><header><h2>Six slots, a colour scheme and dress</h2><span class="kick">one slot changed at a time, on a jade-and-gold Strobe</span></header>
${['stock', 'body', 'barrel', 'emitter', 'cell', 'top'].map(partRow).join('')}${dressRow}${schemeRow}${numsRow}
<p>Each part also has numbers drawn from the item's seed: body and barrel length, how many rings, plates or fins, the body's depth, the veins in a canister, which part a street Liner salvaged. A street Liner fires red, dims its lights, wears tape and has one part in another colour.</p></section>

<h3>4 · Rolled by frame</h3>
<p class="lede">A frame is a family: odds over the parts. A Torch leans to slab bodies, coils and canisters; a Longline to braces, finned jackets and long barrels; a Lighthouse keeps its cell behind the grip. So the stall name still says what it is.</p>
${Object.keys(FAMILIES).map(famRow).join('')}

<h3>5 · Free rolls (any frame)</h3>
<section class="card"><div class="grid">${free.map((k) => `<figure class="roll">${svg(drawKit(k))}<figcaption><b>${esc(k.name)}</b> <span class="tier tier--${SCHEMES[k.scheme].street ? 'standard' : 'verified'}">${SCHEMES[k.scheme].street ? 'Street' : 'Pro'}</span><br>${FAMILIES[k.family].name}: ${esc(kitText(k))}</figcaption></figure>`).join('')}</div></section>

<h3>6 · How it would work in the game</h3>
<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
<section class="card"><header><h2>The look</h2></header><ul>
  <li>A Liner's look gains its <b>parts</b> (stock, body, barrel, emitter, cell, top, dress) and keeps a <b>seed</b> for the numbers, so a save grows by a few words an item.</li>
  <li>Frames stay as families and keep their nouns; the name can come from a part that stands out (<i>Crystal Prism, Triple Centipede, Coil Torch</i>).</li>
  <li>The sheet's line names the parts: "Beam rifle in violet and bone: spined body, three barrels bound, a crystal tip…".</li>
  <li>Liners already owned get parts drawn from their frame and finish when the save loads (a save bump), so nothing changes colour.</li>
</ul></section>
<section class="card"><header><h2>Rules</h2></header><ul>
  <li><b>Looks only</b> to start: parts don't change damage or Bank. That keeps the numbers you picked, and the shop stays readable.</li>
  <li>Later, if wanted: a part could carry a small perk the way sidearm quirks do (a crystal tip: +1 on the bank; a canister: Overcharge twice), rolled with the look.</li>
</ul></section>
<section class="card"><header><h2>Your calls</h2></header><ul>
  <li><span class="tag tag--q">1</span>Build Liners from parts like this, or keep the five drawn frames?</li>
  <li><span class="tag tag--q">2</span>Add the <b>Spine</b> as a sixth frame (street and pro, or pro only)?</li>
  <li><span class="tag tag--q">3</span>The cyberpunk dress: all five (hanzi, readout, cable, chevrons, barcode), or fewer?</li>
  <li><span class="tag tag--q">4</span>Looks only, or parts with small perks?</li>
  <li><span class="tag tag--q">5</span>Later: the same parts idea for rifles and sidearms?</li>
</ul></section>
</div>
</main></body></html>`;

writeFileSync(`${out}round3.html`, html);

const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch();
try {
  for (const [name, w] of [['round3-desktop', 1440], ['round3-phone', 390]]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 }); // 1x: a full page at 2x is 7 MB
    await p.goto(`file://${out}round3.html`);
    await p.waitForTimeout(400);
    await p.screenshot({ path: `${out}${name}.png`, fullPage: true });
    await p.close();
  }
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await p.goto(`file://${out}round3.html`);
  await p.screenshot({ path: '/tmp/claude-0/s/495703132444/scratchpad/r3-check.png', fullPage: true });
  await p.close();
} finally { await b.close(); }
