// Capture (2026-12-10, rifles and sidearms built from parts): 70 a gallery of 16 rifles and 16 sidearms as the shop rolls them (street
// and pro by turns), and 71 the Shop's rifle and sidearm shelves at 390 and 360 wide, checked for sideways overflow.
// Run: node scripts/capture-gun-parts.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { rollLook } from '../src/core/looks.js';
import { gearArt } from '../src/ui/art.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const s = createNewGame({ seed: 3 });
s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
s.cash = 40000;

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const problems = [];
try {
  const cells = [];
  for (const type of ['rifle', 'pistol']) for (let i = 0; i < 16; i++) {
    const tier = i % 2 ? 'verified' : 'standard';
    const { look, name } = rollLook(s, `${type}${i}`, tier, type);
    const swapped = Object.entries(look.parts).filter(([k, v]) => typeof v === 'string' && k !== 'readout' && v !== 'own').map(([, v]) => v);
    cells.push(`<div style="color:#ccc;font:12px sans-serif;width:300px">${gearArt({ uid: `${type}${i}`, type, tier, look, name }, { width: 300 })}<br><b>${name}</b> · ${look.frame}${swapped.length ? ` · ${swapped.join(', ')}` : ''}${look.parts.dress.length ? ` · ${look.parts.dress.join(', ')}` : ''}</div>`);
  }
  const g = await b.newPage({ viewport: { width: 1250, height: 700 }, deviceScaleFactor: 2 });
  await g.setContent(`<body style="background:#0a0c0f;display:grid;grid-template-columns:repeat(4,300px);gap:8px;margin:8px">${cells.join('')}</body>`);
  await g.screenshot({ path: `${out}/70-gun-parts-gallery.png`, fullPage: true });
  await g.close();
  for (const w of [390, 360]) {
    const p = await b.newPage({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => { console.error('page error', e.message); problems.push(e.message); });
    await p.goto('http://localhost:5198/');
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
    await p.reload(); await p.waitForTimeout(600);
    const tap = (sel) => p.locator(sel).filter({ visible: true }).first().click();
    await tap('[data-action="nav"][data-id="tong"]'); await p.waitForTimeout(300);
    await tap('[data-action="tong-tab"][data-id="armoury"]'); await p.waitForTimeout(400);
    await tap('[data-action="armoury-tab"][data-id="shop"]'); await p.waitForTimeout(400);
    await p.evaluate(() => [...document.querySelectorAll('h3.tx-grp, h3.gear__slot')].find((h) => /rifles/i.test(h.textContent))?.scrollIntoView({ block: 'start' }));
    await p.screenshot({ path: `${out}/71-shop-rifles-${w}.png` });
    await p.evaluate(() => [...document.querySelectorAll('h3.tx-grp, h3.gear__slot')].find((h) => /sidearms/i.test(h.textContent))?.scrollIntoView({ block: 'start' }));
    await p.screenshot({ path: `${out}/72-shop-sidearms-${w}.png` });
    const scroll = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (scroll > 0) problems.push(`${w} overflow ${scroll}`);
    await p.close();
  }
  console.log(problems.length ? `PROBLEMS: ${problems.join('; ')}` : 'no overflow, no page errors');
} finally {
  await b.close();
  process.kill(-srv.pid);
}
