// The district page with its title under the picture (mockup, 2026-12-27): the running game with only this CSS added.
// Run: npm run bake, then node docs/mockups/2026-12-27-district-page-title/capture.mjs <out dir>
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createNewGame } from '../../../src/core/state.js';
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const root = new URL('../../..', import.meta.url).pathname;
const base = `
.citycard .cx-hero:has(.cx-hero__art) { min-height: 0; padding: 0; display: block; }
.citycard .cx-hero__art { position: relative; inset: auto; opacity: 1; display: block; overflow: hidden; aspect-ratio: 2 / 1; max-height: 220px; width: 100%; }
.citycard .cx-hero__art .scene, .citycard .cx-hero__art img, .citycard .cx-hero__art svg { position: absolute; left: 0; bottom: 0; width: 100%; height: auto; filter: brightness(1.15); }
.citycard .cx-hero__art::after { background: repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.12) 0 1px, transparent 1px 3px), linear-gradient(180deg, transparent 92%, #18171b); }
.citycard .cx-hero__art ~ h2.nomargin { margin: 10px 16px 0; }
.citycard .cx-hero__art ~ .cx-hero__side { margin: 2px 16px 12px; }
@media (max-height: 500px) { .citycard .cx-hero__art { max-height: 136px; } .citycard .cx-hero__art .scene, .citycard .cx-hero__art img, .citycard .cx-hero__art svg { bottom: -26px; } .citycard .cx-hero__art ~ h2.nomargin { margin-top: 6px; } .citycard .cx-hero__art ~ .cx-hero__side { margin-bottom: 8px; } } /* a phone on its side: a strip of the street */`;
export const LOOKS = { now: '', a: base, b: `${base}
.citycard .cx-hero__art .scene, .citycard .cx-hero__art img, .citycard .cx-hero__art svg { width: 165%; max-width: none; left: var(--street-x, -32.5%); }` };
const STREET_X = { oldTown: '-22%', docks: '-36%', heights: '-30%', nightMarket: '-24%', basin: '0%' }; // which part of the street B shows
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5196', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((ok, no) => { srv.stdout.on('data', (d) => String(d).includes('Local') && ok()); srv.on('exit', no); });
const b = await chromium.launch(); const state = createNewGame({ seed: 21, startCrew: 'fresh' });
const heights = {};
const run = async (look, land) => {
  const p = await b.newPage({ viewport: land ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await p.goto('http://localhost:5196/'); await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, state); await p.reload(); await p.waitForSelector('[data-action="nav"]', { state: 'attached' });
  if (LOOKS[look]) await p.addStyleTag({ content: LOOKS[look] });
  for (const d of ['docks', 'oldTown', 'nightMarket', 'heights', 'basin']) {
    const tap = async (s) => { const e = p.locator(s).filter({ visible: true }).first(); await e.waitFor({ timeout: 8000 }); await e.click(); await p.waitForTimeout(150); };
    await tap('[data-action="nav"][data-id="ops"], [data-action="nav"][data-id="city"]'); await tap('[data-action="city-tab"][data-id="districts"]'); await tap(`[data-action="district-open"][data-id="${d}"]`);
    await p.evaluate(async (x) => { const a = document.querySelector('.cx-hero__art'); a.style.setProperty('--street-x', x); for (const i of a.querySelectorAll('img')) { i.sizes = '1600px'; await i.decode().catch(() => {}); } scrollTo(0, 0); }, STREET_X[d]);
    await p.waitForTimeout(350); heights[`${look}${land ? ' land' : ''} ${d}`] = await p.evaluate(() => Math.round(document.querySelector('.cx-hero').getBoundingClientRect().height));
    await p.screenshot({ path: `${out}/${d}-${look}${land ? '-landscape' : ''}.png` });
  }
  await p.close();
};
try { await Promise.all([run('now'), run('a'), run('b'), run('now', true), run('a', true)]); console.log(heights); } finally { await b.close(); srv.kill(); }
