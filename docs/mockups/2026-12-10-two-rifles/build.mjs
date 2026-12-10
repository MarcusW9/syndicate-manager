// Mockup (2026-12-10): the two rifle items, the long rifle for the perch and the assault rifle inside (owner, 2026-12-09, answer 1:
// "two items"; "now do the two rifle items"). Draws today's rifle frames with the game's own art (src/ui/art.js gearArt), split into
// the two items, with the rules proposal. Writes a static index.html, then phone.png (390) and desktop.png (1440).
// Run: node docs/mockups/2026-12-10-two-rifles/build.mjs
import { writeFileSync } from 'node:fs';
import { gearArt } from '../../../src/ui/art.js';

const out = new URL('.', import.meta.url).pathname;
const RUNNER = { id: 'mock', name: 'Mock', handle: 'Mock' };
const art = (frame, finish, tier, extra = {}) => gearArt({ type: 'rifle', tier, look: { frame, finish, ...extra } }, { width: 288 });
const LONG = [
  ['marksman', 'Marksman frame', 'Heron, Long Eye, Watchman, Crane, Lighthouse'],
  ['heavy', 'Heavy frame', 'Typhoon, Temple Bell, Breaker, Ox, Pile Driver'],
  ['heritage', 'Heritage frame', 'Heirloom, Old Ferry, Elder, Grandfather, Ancestor'],
];
const ASSAULT = [
  ['carbine', 'Carbine', 'Sparrow, Hornet, Kite, Swallow, Firecracker'],
  ['bullpup', 'Bullpup', 'Mantis, Junk, Tram, Scorpion, Abacus'],
];
const frames = (list) => list.map(([id, name, nouns]) => `<div class="frame"><h3>${name}</h3><div class="row">
  <figure>${art(id, 'street', 'standard')}<figcaption>Standard · gunmetal and old wood</figcaption></figure>
  <figure>${art(id, 'cinnabar', 'verified', { charm: 'tassel' })}<figcaption>Verified · cinnabar lacquer, red tassel</figcaption></figure>
  <figure>${art(id, 'carbon', 'verified', { engraving: 'circuit', glow: 'cyan' })}<figcaption>Verified · carbon, neon circuit</figcaption></figure>
</div><p class="names">Names: "${{ marksman: 'Jade Heron', heavy: 'Temple Ox', heritage: 'Rosewood Elder', carbine: 'Candy Hornet', bullpup: 'Midnight Mantis' }[id]}"; frame nouns ${nouns}.</p></div>`).join('');

const rules = [
  ['Who it is for', 'The sniper on the perch', 'A runner inside'],
  ['Frames (today\'s art)', 'Marksman, heavy, heritage', 'Carbine, bullpup'],
  ['Price', '2,500 (as today)', '1,800'],
  ['Bag', '3 cells (as today)', '2 cells (shorter)'],
  ['On the perch', 'As now: every round, heat once a fight, the perch, the orders; the Marksman specialisation; crisis saves', 'Cannot take the perch (no overwatch)'],
  ['Inside a fight', 'Damage 5 on Marksmanship, <b>−3</b> to hit up close (today −2): a long gun in a corridor', 'Damage 4 on Marksmanship, <b>−1</b> up close: built for rooms'],
  ['Weapon order inside', 'After the assault rifle', 'A sidearm first (as today), then the assault rifle, then the long rifle, the bow, a close weapon'],
  ['Perks', 'As today (spare magazine, suppressor, the rest)', 'Today\'s non-overwatch rifle perks (muffled, spare chip); not the magazine or suppressor, which are perch perks'],
  ['Where it comes from', 'The weekly shelf and drops, as today', 'The weekly shelf ("This week\'s rifles" shows both) and drops: today\'s rifle weight split 5 long : 3 assault'],
  ['Later', 'Pierce, sniper pieces (Spotter\'s mark, Patient shot)', 'Suppress, its own order (step 4)'],
];
const html = `<!doctype html>
<!-- Mockup (2026-12-10): the two rifle items. Built by build.mjs; not in the game. -->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Two rifles: the long rifle and the assault rifle</title>
<style>
  :root { --bg: #0a0c0f; --panel: #12151b; --panel-2: #161a21; --line: #2a303b; --text: #e9ecf1; --muted: #8a93a6; --teal: #3de8d8; --warn: #f2d541;
    --display: Rajdhani, 'Barlow Condensed', 'Arial Narrow', sans-serif; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 24px 16px 48px; color: var(--text); font: 15px/1.45 system-ui, sans-serif; background: var(--bg); }
  main { max-width: 1320px; margin: 0 auto; display: grid; gap: 22px; }
  h1, h2, h3, figcaption, th { font-family: var(--display); text-transform: uppercase; letter-spacing: 0.1em; }
  h1 { margin: 0; font-size: 1.6rem; } h1 small { display: block; color: var(--teal); font-size: 0.72rem; letter-spacing: 0.18em; margin-bottom: 4px; }
  .lede { color: var(--muted); max-width: 72ch; margin: 6px 0 0; }
  .cols { display: grid; gap: 22px; grid-template-columns: 1fr; } @media (min-width: 980px) { .cols { grid-template-columns: 3fr 2fr; } }
  .card { position: relative; background: linear-gradient(var(--panel-2), var(--panel)); border: 1px solid var(--line); padding: 14px;
    clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%); }
  .card::before { content: ''; position: absolute; top: 0; left: 14px; width: 36px; height: 2px; background: var(--teal); }
  .card h2 { margin: 0 0 4px; font-size: 1.35rem; } .card > p { margin: 4px 0 10px; color: #c4cad6; font-size: 0.9rem; }
  h3 { margin: 12px 0 6px; font-size: 0.85rem; color: var(--teal); border-bottom: 1px solid var(--line); padding-bottom: 4px; }
  .row { display: grid; gap: 8px; grid-template-columns: 1fr; } @media (min-width: 640px) { .row { grid-template-columns: repeat(3, 1fr); } }
  .row svg { display: block; width: 100%; height: auto; } figure { margin: 0; } figcaption { font-size: 0.68rem; color: var(--muted); margin-top: 3px; }
  .names { margin: 6px 0 0; color: var(--muted); font-size: 0.8rem; }
  table { width: 100%; border-collapse: collapse; font-size: 0.88rem; } th, td { text-align: left; vertical-align: top; padding: 8px; border-bottom: 1px solid var(--line); }
  th { font-size: 0.75rem; color: var(--teal); } td:first-child { color: var(--muted); width: 22%; }
  .table { overflow-x: auto; } ol { margin: 6px 0 0; padding-left: 20px; } li { margin: 6px 0; color: #c4cad6; } b { color: var(--text); }
</style></head><body><main>
<header><h1><small>Mockup · 2026-12-10 · weapons as combat types, step 2</small>Two rifles: the long rifle and the assault rifle</h1>
<p class="lede">The owner's answer (2026-12-09): two items, a long rifle for the perch and an assault rifle inside. Today's rifle already rolls five frames; the proposal splits them, so both items are drawn by the art the game already has. Nothing here is built.</p></header>
<div class="cols">
<section class="card"><h2>Long rifle</h2><p>The sniper's gun: every round from the perch. Heavy, long, slow to bring round in a corridor.</p>${frames(LONG)}</section>
<section class="card"><h2>Assault rifle</h2><p>The inside gun: short, quick to point, steady fire. Suppress (step 4) will be its order.</p>${frames(ASSAULT)}</section>
</div>
<section class="card"><h2>Rules proposal</h2><div class="table"><table><tr><th></th><th>Long rifle</th><th>Assault rifle</th></tr>
${rules.map(([k, a, b]) => `<tr><td>${k}</td><td>${a}</td><td>${b}</td></tr>`).join('')}</table></div></section>
<section class="card"><h2>Questions for the owner</h2><ol>
<li><b>The long rifle inside:</b> −3 up close (proposed), perch only (it cannot be fired inside at all), or −2 as today.</li>
<li><b>The assault rifle's numbers:</b> damage 4, −1 up close, 1,800, 2 bag cells (proposed); or damage 5 like today's rifle, −1 up close.</li>
<li><b>Rifles already owned:</b> the frame decides (carbines and bullpups become assault rifles, the rest long rifles; a carbine on a standing perch stays a long rifle until the job ends) (proposed); or every rifle owned becomes a long rifle.</li>
<li><b>The frames:</b> split as above (proposed), or draw the assault rifle a new frame of its own first (a drum magazine, a folding stock).</li>
</ol></section>
</main></body></html>`;
writeFileSync(`${out}index.html`, html);
const { chromium } = await import('playwright');
const browser = await chromium.launch();
for (const [w, name] of [[390, 'phone'], [1440, 'desktop']]) {
  const p = await browser.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 });
  await p.goto(`file://${out}index.html`); await p.screenshot({ path: `${out}${name}.png`, fullPage: true }); await p.close();
}
await browser.close();
console.log('wrote', out);
