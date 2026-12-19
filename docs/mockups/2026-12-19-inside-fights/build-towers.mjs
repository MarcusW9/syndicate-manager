// Round 2: builds towers.html, the two buildings (towers.mjs) with two fight floors each as annotated plans (build.mjs's
// plan: the real site plan, the staged fight's layout, the real portraits), and six more floors of each as small plans,
// to show that every floor differs while the core stays put. Captures each building at 390 wide and at 844x390.
// Run from the repository root (needs `npm ci` once): node docs/mockups/2026-12-19-inside-fights/build-towers.mjs
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { sitePlanSvg } from '../../../src/ui/siteplan.js';
import { plan, css } from './build.mjs';
import { towerFloor, SHELLS } from './towers.mjs';

const dir = new URL('.', import.meta.url).pathname;
/** The floors the fights are on (chosen from the generator's passes: the server room on different walls). */
export const FIGHT_FLOORS = { core: [24, 34], slab: [10, 15] };
const MORE = { core: [30, 31, 32, 33, 35, 36], slab: [11, 12, 13, 14, 16, 18] };

const floor = (id, n) => {
  const f = towerFloor(id, n);
  f.ground.inWord = 'ENEMIES · SERVICE LIFT';
  f.ground.helpWord = f.ground.helpWay === 'lift' ? 'RUNNER · LIFTS' : 'RUNNER · STAIRS';
  return f;
};

const BUILDINGS = [
  { id: 'core', t: 'Tower 1', sub: 'A square tower round a central core',
    fixed: 'The core in the middle: two passenger lifts facing north, the service lift facing south, a stair on each side. Four pillars, the glass all round. The same on every floor of this tower.',
    varies: 'Rooms along the glass on any side (a run at a time: a room, or a stretch left open), which one is the server room and where its door is, the desks on the open floor, which way they face.' },
  { id: 'slab', t: 'Tower 2', sub: 'A long, thin slab',
    fixed: 'The lifts in the middle of the north wall, a stair in each end (the west one opening south, the east one west), the service lift in the north-east corner, a row of pillars down the middle.',
    varies: 'The same rules on a different shell: rooms along the north and south walls between the lifts and the stairs, the server room on either, the desks between. A slab is shallow, so the fight takes in its whole depth.' },
];

const thumb = (f) => `<figure class="tw-th"><div class="tw-thmap">${sitePlanSvg({ site: f.site, clean: true, mood: 'night', district: 'heights' })}</div><figcaption>Floor ${f.floor}</figcaption></figure>`;

const card = (B) => {
  const [a, b] = FIGHT_FLOORS[B.id].map((n) => floor(B.id, n));
  return `
<section class="jx-panel lk tw" id="tower-${B.id}">
  <div class="jx-ph"><h3 class="jx-ph__t"><span class="jx-ph__pre">${B.t} // </span>${SHELLS[B.id].name.split(': ')[1]}</h3><span class="jx-ph__r">Two fights</span></div>
  <p class="lk-sub">${B.sub}</p>
  <div class="tw-pair">
    <div><h4 class="tw-h">Floor ${a.floor}</h4>${plan(a)}</div>
    <div><h4 class="tw-h">Floor ${b.floor}</h4>${plan(b)}</div>
  </div>
  <div class="lk-text tw-text">
    <h4>Drawn once, for the whole tower</h4><p>${B.fixed}</p>
    <h4>New on every floor</h4><p>${B.varies}</p>
  </div>
  <h4 class="tw-h tw-more">Six more floors of the same tower</h4>
  <div class="tw-grid">${MORE[B.id].map((n) => thumb(floor(B.id, n))).join('')}</div>
</section>`;
};

const more = `
.tw .lk-map { margin: 0 10px; } .tw-h { margin: 4px 10px 5px; font: 700 12px Rajdhani, sans-serif; letter-spacing: .14em; text-transform: uppercase; color: #cfd4dd; }
.tw-pair { display: grid; gap: 10px; } .tw-text { margin-top: 2px; }
.tw-more { margin-top: 16px; } .tw-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 0 10px; }
.tw-th { margin: 0; } .tw-thmap { position: relative; aspect-ratio: 3 / 2; border: 1px solid #2a303b; background: #0b0d11; }
.tw-thmap > svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.tw-th figcaption { font: 600 10px Rajdhani, sans-serif; letter-spacing: .12em; text-transform: uppercase; color: var(--muted); margin-top: 2px; }
body.land .tw { width: 820px; } body.land .tw-pair { grid-template-columns: 1fr 1fr; } body.land .tw-grid { grid-template-columns: repeat(6, 1fr); }
body.land .tw .lk-map { margin: 0 10px; }
`;

const page = (cls) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Mockup: two Glass Heights towers, a floor generated each time</title>
<!-- Built by build-towers.mjs; do not edit by hand. Mockup only. -->
<link rel="stylesheet" href="../../../src/ui/styles.css"><style>${css}${more}</style></head>
<body class="${cls}"><div class="jx">${BUILDINGS.map(card).join('')}</div></body></html>`;

if (process.argv[1]?.endsWith('build-towers.mjs')) {
  writeFileSync(`${dir}towers.html`, page(''));
  writeFileSync(`${dir}towers-land.html`, page('land'));
  const br = await chromium.launch();
  try {
    for (const [file, vp, suffix, at] of [['towers.html', { width: 390, height: 844 }, '', 29], ['towers-land.html', { width: 844, height: 390 }, '-land', 31]]) {
      const p = await br.newPage({ viewport: vp, deviceScaleFactor: 2 });
      p.on('pageerror', (e) => console.error(e.message));
      await p.goto(`file://${dir}${file}`); await p.waitForTimeout(600);
      for (const [i, B] of BUILDINGS.entries()) await p.locator(`#tower-${B.id}`).screenshot({ path: `${dir}${at + i}-tower-${i + 1}${suffix}.png` });
      await p.close();
    }
  } finally { await br.close(); }
  console.log('wrote towers.html, towers-land.html, 29-32');
}
