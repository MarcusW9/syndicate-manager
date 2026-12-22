// Before and after (2026-12-15): the machines brought up to the people's finish, their designs unchanged (owner: "Dont change the actual
// design ... just bring the current version in terms of stylistically up to par with the people"). Before is the game's ui/machineart.js;
// after is machineart-finish.js beside this file. Shipped 2026-12-15: the game's file is now the after, so re-running this shows the
// same on both sides; finish.png keeps the comparison as it was shown.
//   node docs/mockups/2026-12-15-police-gun-drone/finish.mjs
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as before from '../../../src/ui/machineart.js';
import * as after from './machineart-finish.js';
import { foePortrait } from '../../../src/ui/foeart.js';
const here = new URL('.', import.meta.url).pathname;
// Both copies number their SVG ids from mp1: give the old copy's its own names, or one page mixes their gradients up.
const old = (svg) => svg.replaceAll('id="mp', 'id="old').replaceAll('#mp', '#old');
// The game's finish for each machine (ui/fightsides.js MACHINE_FINISH).
const FINISH = { gunDrone: { shell: 'gunmetal', light: '#ff3d5f' }, houndDrone: { shell: 'matte black', light: '#3de8d8' }, policeDrone: { shell: 'matte black', light: '#3de8d8' }, drone: { shell: 'corp white', light: '#3de8d8' } };
const NAMES = { gunDrone: 'Gun drone', houndDrone: 'Hound', policeDrone: 'Police spotter', drone: 'Security droid' };
const row = Object.entries(FINISH).map(([kind, f]) => `<figure><div class="pair">
  <div><span>Before</span>${old(before.machinePortrait(`u-${kind}`, kind, { ...f, size: 180 }).svg)}</div>
  <div><span>After</span>${after.machinePortrait(`u-${kind}`, kind, { ...f, size: 180 }).svg}</div>
  <div class="small"><span>Game sizes</span>${[48, 32].map((s) => after.machinePortrait(`u-${kind}`, kind, { ...f, size: s }).svg).join('')}</div>
</div><figcaption>${NAMES[kind]}</figcaption></figure>`).join('');
const people = ['police', 'riotPolice'].map((k) => { const p = foePortrait(`m-${k}`, k, { name: 'x', age: 30, size: 180 }); return `<figure><div class="pair"><div>${typeof p === 'string' ? p : p.svg}</div></div><figcaption>${k === 'police' ? 'Patrol officer' : 'Riot officer'} (the finish to match)</figcaption></figure>`; }).join('');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Machines: the people's finish</title>
<style>body{margin:0;background:#0a0c11;color:#d9dee7;font:15px/1.5 system-ui,sans-serif;padding:16px}h1{font-family:Rajdhani,sans-serif;margin:0 0 6px}p{color:#8a93a3;max-width:70ch}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:12px}figure{margin:0;padding:12px;background:#12161e;border:1px solid #263040;clip-path:polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,0 100%)}
.pair{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}.pair>div{display:flex;flex-direction:column;gap:4px}.small{flex-direction:row!important;align-items:flex-end;gap:6px!important}
span{font:600 12px Rajdhani,sans-serif;color:#8a93a3;letter-spacing:.05em;text-transform:uppercase}.small span{display:none}svg{max-width:100%;height:auto;background:#0d1016}figcaption{margin-top:6px;font:600 16px Rajdhani,sans-serif}</style></head><body>
<h1>Machines: the people's finish</h1><p>Same designs, nothing added. Each machine now takes the people's light (navy shadow on the left, the city light as a rim on the right, a sheen from the top right), its lights get the people's soft halo, and the gun drone's shell and leg armour round their corners, with seams and bolts in the people's fine-line weight.</p>
<div class="grid">${row}${people}</div></body></html>`;
writeFileSync(`${here}finish.html`, html);
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch();
for (const [w, n] of [[1280, 'finish'], [390, 'finish-phone']]) { const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 }); await p.goto(`file://${here}finish.html`); await p.screenshot({ path: `${here}${n}.png`, fullPage: true }); await p.close(); }
await b.close();
