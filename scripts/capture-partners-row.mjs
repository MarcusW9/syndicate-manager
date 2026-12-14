// The runner Overview's partners row (2026-12-14): a runner with ten partners, the row collapsed to two faces and a +N chip,
// then opened, at a large desktop window and at phone width. Run: node scripts/capture-partners-row.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const s = createNewGame({ seed: 21, startCrew: 'fresh' });
const a = s.crew[0];
a.traits = ['curious'];
a.earned = [{ id: 'steady_under_fire', day: 2 }, { id: 'corner_fighter', day: 3 }, { id: 'riding_high', day: 4 }];
['Siphon', 'Dim Sum', 'Cortex', 'Vector', 'Crow', 'Plug', 'Sensor', 'Fog', 'Raster', 'Pylon'].forEach((n, i) => {
  const m = JSON.parse(JSON.stringify(s.crew[1 + (i % (s.crew.length - 1))]));
  m.id = `x${i}`; m.handle = n; s.crew.push(m);
  a.earned.push({ id: 'crew_anchor', day: 5 + i, partner: m.id });
});
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const br = await chromium.launch();
try {
  for (const [w, h, tag] of [[2000, 1070, 'desktop'], [390, 844, 'phone']]) {
    const p = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: tag === 'phone' ? 2 : 1 });
    await p.goto('http://localhost:5198/');
    await p.evaluate((st) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(st)); }, s);
    await p.reload();
    await p.locator('[data-action="nav"][data-id="crew"]').filter({ visible: true }).first().click();
    const pick = p.locator('[data-action="crew-pick"]').first();
    await pick.click(); await p.waitForTimeout(300);
    if (!(await p.locator('.oppair').count())) { await pick.click(); await p.waitForTimeout(300); }
    const shot = async (name) => { await p.evaluate(() => document.querySelector('.oppair')?.scrollIntoView({ block: 'center' })); await p.waitForTimeout(250); await p.screenshot({ path: `${out}/${name}-${tag}.png` }); };
    if (tag === 'desktop') await p.screenshot({ path: `${out}/01-collapsed-${tag}.png` }); else await shot('01-collapsed');
    await p.locator('.synergy--more').click(); await p.waitForTimeout(200);
    if (tag === 'desktop') await p.screenshot({ path: `${out}/02-open-${tag}.png` }); else await shot('02-open');
  }
} finally { await br.close(); process.kill(-srv.pid); }
