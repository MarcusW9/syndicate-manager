// The moment a runner becomes a veteran (2027-01-02), and the level sheet of a pro and a rookie, at 390x844, 360x780, 844x390 and 1280x800. Fails if a page is
// wider than the screen, or if Continue doesn't close the moment for good.
//   node scripts/capture-veteran.mjs <out dir>
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { playWeeks } from '../tests/play.js';
import { advanceDay } from '../src/core/time.js';
import { xpFor } from '../src/core/runnerLevel.js';

const out = process.argv[2]; if (!out) throw new Error('say where to');
mkdirSync(out, { recursive: true });
let { state: s } = playWeeks(12, 3); for (let i = 0; i < 2; i++) s = advanceDay(s);
for (const m of s.inbox) m.read = true;
const [vet, pro, rookie] = s.crew; s.newVeterans = []; s.sRanks = [];
Object.assign(vet, { tier: 'pro', xp: xpFor(10) + 5, handle: 'Clutch Plate' }); Object.assign(pro, { tier: 'pro', xp: xpFor(7) }); Object.assign(rookie, { tier: 'rookie', xp: xpFor(3) });
const { noteVeterans } = await import('../src/core/development.js'); noteVeterans(s); s.newVeterans = [vet.id];
const srv = spawn('node_modules/.bin/vite', ['--port', '5981', '--strictPort']);
await new Promise((ok) => srv.stdout.on('data', (d) => String(d).includes('Local') && ok()));
const b = await chromium.launch(); let bad = 0;
try {
  await Promise.all([[390, 844, 'phone'], [360, 780, 'small'], [844, 390, 'side'], [1280, 800, 'wide']].map(async ([width, height, tag]) => {
    const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    p.on('pageerror', (e) => { bad++; console.error(tag, e.message); });
    await p.goto('http://localhost:5981/'); await p.evaluate((j) => { localStorage.clear(); localStorage.setItem('syndicate-slot-1', j); localStorage.setItem('syndicate-active-slot', '1'); }, JSON.stringify(s)); await p.reload();
    const snap = async (n) => { if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) { bad++; console.error(tag, n, 'wider than the screen'); } await p.screenshot({ path: `${out}/${n}-${tag}.png` }); };
    const tap = async (q) => { await p.locator(q).filter({ visible: true }).first().click({ timeout: 10000 }); await p.waitForTimeout(350); };
    await p.waitForSelector('.smom--vet', { timeout: 15000 }); await p.waitForTimeout(500); await snap('90-veteran');
    await tap('[data-action="vet-seen"]'); if (await p.locator('.smom').count()) { bad++; console.error(tag, 'the moment came back'); }
    for (const [op, n] of [[pro, '91-level-pro'], [rookie, '92-level-rookie']]) { await tap('[data-action="nav"][data-id="crew"]'); await tap(`[data-action="crew-pick"][data-id="${op.id}"]`); await tap('[data-action="level-why"]'); await snap(n); await tap('button[data-action="level-close"]'); }
    await p.close();
  }));
} finally { await b.close(); srv.kill(); }
if (bad) process.exit(1);
