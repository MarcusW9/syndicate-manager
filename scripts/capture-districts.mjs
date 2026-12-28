// Each open district's page (City › Districts), at 390x844, 844x390, 360x740 and 1280x800.
// Run: npm run bake, then node scripts/capture-districts.mjs <out dir> [silt]   (a district named: only that one, opened)
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createNewGame } from '../src/core/state.js';

const out = process.argv[2];
if (!out) throw new Error('Say where the pictures go: node scripts/capture-districts.mjs <out dir>');
mkdirSync(out, { recursive: true });
const root = new URL('..', import.meta.url).pathname;
const URL_ = 'http://localhost:5196/';
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5196', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((ok, no) => { srv.stdout.on('data', (d) => String(d).includes('Local') && ok()); srv.on('exit', no); });
const state = createNewGame({ seed: 21, startCrew: 'fresh' });
const just = process.argv[3] ? [process.argv[3]] : null; if (just?.[0] === 'silt') state.siltProgress = 'filters';
const b = await chromium.launch();

async function run(name, width, height, only = ['docks', 'oldTown', 'nightMarket', 'heights', 'basin']) {
  const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => { console.error(`page error: ${e.message}`); process.exitCode = 1; });
  await p.goto(URL_);
  await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, state);
  await p.reload();
  const tap = async (s) => { const e = p.locator(s).filter({ visible: true }).first(); await e.waitFor({ timeout: 8000 }); await e.click(); await p.waitForTimeout(150); };
  for (const d of just ?? only) {
    await tap('[data-action="nav"][data-id="ops"], [data-action="nav"][data-id="city"]');
    await tap('[data-action="city-tab"][data-id="districts"]');
    await tap(`[data-action="district-open"][data-id="${d}"]`);
    await p.evaluate(async () => { for (const i of document.querySelectorAll('.cx-hero__art img')) await i.decode().catch(() => {}); scrollTo(0, 0); });
    await p.waitForTimeout(350);
    const size = await p.evaluate(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(); return { art: Math.round(r('.cx-hero__art').height), hero: Math.round(r('.cx-hero').height), sideways: document.documentElement.scrollWidth > innerWidth }; });
    console.log(name, d, JSON.stringify(size));
    await p.screenshot({ path: `${out}/80-${name}-${d}.png` });
  }
  await p.close();
}
try { await Promise.all([run('phone', 390, 844), run('landscape', 844, 390), run('small', 360, 740, ['basin']), run('desktop', 1280, 800, ['docks', 'heights'])]); } finally { await b.close(); srv.kill(); }
