// Glass Heights' picture on its district page (2026-11-29, the atmosphere pass): a new game, City › Districts ›
// Glass Heights, at a phone, a phone on its side and a desktop.
// node scripts/capture-heights.mjs [folder under docs/screenshots]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createNewGame } from '../src/core/state.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const repo = new URL('..', import.meta.url).pathname;
const out = join(repo, 'docs/screenshots', process.argv[2] ?? '2026-11-29-scene-atmosphere');
mkdirSync(out, { recursive: true });
const s = createNewGame({ seed: 4, startCrew: 'fresh' });
const port = 5967;
const server = spawn(join(repo, 'node_modules/.bin/vite'), ['--port', String(port), '--strictPort'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok) => server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }));
const browser = await chromium.launch();
try {
  for (const [w, h, name] of [[390, 844, '52-glass-heights-phone'], [844, 390, '53-glass-heights-landscape'], [1440, 900, '54-glass-heights-desktop']]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    page.on('pageerror', (e) => console.error('page error', e.message));
    await page.goto(`http://localhost:${port}/`);
    await page.evaluate((json) => { localStorage.clear(); localStorage.setItem('syndicate-slot-1', json); localStorage.setItem('syndicate-active-slot', '1'); }, JSON.stringify(s));
    await page.reload();
    await page.waitForSelector('#app *');
    await page.locator('[data-action="nav"][data-id="city"]').filter({ visible: true }).first().click();
    await page.locator('[data-action="city-tab"][data-id="districts"]').filter({ visible: true }).first().click();
    await page.locator('[data-action="district-open"][data-id="heights"]').filter({ visible: true }).first().click();
    await page.waitForSelector('.citylore__art svg', { timeout: 10000 });
    await page.evaluate(() => { document.querySelector('.citylore__art')?.scrollIntoView({ block: 'center' }); });
    await page.waitForTimeout(600);
    await page.screenshot({ path: join(out, `${name}.png`), fullPage: false });
    console.log('saved', name);
    await page.close();
  }
} finally {
  await browser.close();
  server.kill();
}
