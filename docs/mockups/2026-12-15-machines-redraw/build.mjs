// Mockup (2026-12-15): the machines redrawn from scratch in the people's style, beside the game's current drawings.
//   node docs/mockups/2026-12-15-machines-redraw/build.mjs   (writes index.html, sheet.png and sheet-phone.png beside this file)
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as before from '../../../src/ui/machineart.js';
import * as after from './machineart-redraw.js';
import { foePortrait } from '../../../src/ui/foeart.js';
const here = new URL('.', import.meta.url).pathname;
const old = (svg) => svg.replaceAll('id="mp', 'id="old').replaceAll('#mp', '#old');
const FINISH = { gunDrone: { shell: 'gunmetal', light: '#ff3d5f' }, houndDrone: { shell: 'matte black', light: '#3de8d8' }, policeDrone: { shell: 'matte black', light: '#3de8d8' }, drone: { shell: 'corp white', light: '#3de8d8' } };
const NAMES = { gunDrone: 'Gun drone', houndDrone: 'Hound', policeDrone: 'Police spotter', drone: 'Security droid' };
const row = Object.entries(FINISH).map(([kind, f]) => `<figure><div class="pair">
  <div><span>Now</span>${old(before.machinePortrait(`u-${kind}`, kind, { ...f, size: 180 }).svg)}</div>
  <div><span>Redrawn</span>${after.machinePortrait(`u-${kind}`, kind, { ...f, size: 180 }).svg}</div>
  <div class="small">${[48, 32].map((s) => after.machinePortrait(`u-${kind}`, kind, { ...f, size: s }).svg).join('')}</div>
</div><figcaption>${NAMES[kind]}</figcaption></figure>`).join('');
const people = ['police', 'riotPolice'].map((k) => { const p = foePortrait(`m-${k}`, k, { name: 'x', age: 30, size: 180 }); return `<div>${typeof p === 'string' ? p : p.svg}</div>`; }).join('');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Machines redrawn</title>
<style>body{margin:0;background:#0a0c11;color:#d9dee7;font:15px/1.5 system-ui,sans-serif;padding:16px}h1{font-family:Rajdhani,sans-serif;margin:0 0 6px}p{color:#8a93a3;max-width:70ch}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:12px}figure{margin:0;padding:12px;background:#12161e;border:1px solid #263040;clip-path:polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,0 100%)}
.pair{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}.pair>div{display:flex;flex-direction:column;gap:4px}.small{flex-direction:row!important;align-items:flex-end;gap:6px!important}
span{font:600 12px Rajdhani,sans-serif;color:#8a93a3;letter-spacing:.05em;text-transform:uppercase}svg{max-width:100%;height:auto;background:#0d1016}figcaption{margin-top:6px;font:600 16px Rajdhani,sans-serif}</style></head><body>
<h1>Machines redrawn</h1><p>Drawn from scratch the way the people are: every plate one flat colour with a hard navy facet on the left and a city-lit facet on the right, no gradients, lights with the people's halo. Same machines, same parts in the same places.</p>
<div class="grid">${row}<figure><div class="pair">${people}</div><figcaption>The people, for comparison</figcaption></figure></div></body></html>`;
writeFileSync(`${here}index.html`, html);
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch();
for (const [w, n] of [[1280, 'sheet'], [390, 'sheet-phone']]) { const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 }); await p.goto(`file://${here}index.html`); await p.screenshot({ path: `${here}${n}.png`, fullPage: true }); await p.close(); }
await b.close();
