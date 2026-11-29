// A great hall on a tong's page (2026-11-29): runs the other tongs forward until a City or Harbour house stands,
// loads the save and opens City › Tongs › that house at a phone, a phone in landscape and a desktop.
// node scripts/capture-great-hall.mjs [folder under docs/screenshots] [seed]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createNewGame } from '../src/core/state.js';
import { weeklyRivals, rivalView } from '../src/core/rivals.js';
import { GREAT_HALL } from '../src/data/rivals.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const repo = new URL('..', import.meta.url).pathname;
const out = join(repo, 'docs/screenshots', process.argv[2] ?? '2026-11-29-great-hall');
mkdirSync(out, { recursive: true });
const s = createNewGame({ seed: Number(process.argv[3] ?? 4), startCrew: 'fresh' });
let house = null;
for (let w = 0; w < 80 && !house; w++) {
  s.day = 7 * (w + 1); weeklyRivals(s);
  const great = rivalView(s).tiers.filter((t) => GREAT_HALL.tiers.includes(t.tier));
  house = great.find((t) => t.tier === 'harbour')?.tongs[0] ?? (w > 40 ? great.flatMap((t) => t.tongs)[0] : null) ?? null;
}
if (!house) throw new Error('no City or Harbour tong in these weeks: try another seed');
console.log('house', house.name, house.style);

const port = 5966;
const server = spawn(join(repo, 'node_modules/.bin/vite'), ['--port', String(port), '--strictPort'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok) => server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }));
const browser = await chromium.launch();
try {
  for (const [w, h, name] of [[390, 844, '49-great-hall-phone'], [844, 390, '50-great-hall-landscape'], [1440, 900, '51-great-hall-desktop']]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    page.on('pageerror', (e) => console.error('page error', e.message));
    await page.goto(`http://localhost:${port}/`);
    await page.evaluate((json) => { localStorage.clear(); localStorage.setItem('syndicate-slot-1', json); localStorage.setItem('syndicate-active-slot', '1'); }, JSON.stringify(s));
    await page.reload();
    await page.waitForSelector('#app *');
    await page.locator('[data-action="nav"][data-id="city"]').filter({ visible: true }).first().click();
    await page.locator('[data-action="city-tab"][data-id="tongs"]').filter({ visible: true }).first().click();
    await page.locator(`[data-action="tong-page"][data-id="${house.id}"]`).filter({ visible: true }).first().click();
    await page.waitForSelector('.greathall svg', { timeout: 10000 });
    await page.evaluate(() => { document.querySelector('.tongs')?.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); });
    await page.waitForTimeout(400);
    await page.screenshot({ path: join(out, `${name}.png`), fullPage: false });
    console.log('saved', name);
    await page.close();
  }
} finally {
  await browser.close();
  server.kill();
}
