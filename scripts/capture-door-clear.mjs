// Capture (2026-12-15): death's door on a fight-2 fight with its three choices, pull back, get them clear and fight on,
// keep fighting with them down. Builds a loud warehouse run on steady orders that calls in, steps it to the first door,
// loads it into the page and shots the call-in card at phone, phone sideways and desktop.
//
//   node scripts/capture-door-clear.mjs [folder under docs/screenshots]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import * as M from '../src/core/mission.js';
import { begin, until } from '../tests/runfight-helpers.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { chromium } = createRequire(import.meta.url)('playwright');
const repo = new URL('..', import.meta.url).pathname;
const out = join(repo, 'docs/screenshots', process.argv[2] ?? '2026-12-15-door-clear');
mkdirSync(out, { recursive: true });

function atDoor() {
  for (let seed = 1; seed <= 400; seed++) {
    let s = begin(seed, 'warehouse', 'loud', { opts: { callIn: 'every', orders: 'steady' } });
    s.activeMission.orders = 'steady';
    s = until(s, (x) => x.activeMission.pending?.kind === 'door');
    if (s.activeMission.pending?.kind === 'door' && M.describePending(s).choices.some((c) => c.id === 'clear')) return s;
  }
  throw new Error('no door');
}

const state = atDoor();
const port = 5961;
const server = spawn(join(repo, 'node_modules/.bin/vite'), ['--port', String(port), '--strictPort'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok) => server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }));
const browser = await chromium.launch();
let n = 0;
try {
  for (const [w, h, tag] of [[390, 844, 'phone'], [844, 390, 'landscape'], [1440, 900, 'desktop']]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    page.on('pageerror', (e) => console.error('page error', e.message));
    await page.goto(`http://localhost:${port}/`);
    await page.evaluate((json) => { localStorage.clear(); localStorage.setItem('syndicate-slot-1', json); localStorage.setItem('syndicate-active-slot', '1'); }, JSON.stringify(state));
    await page.reload();
    await page.waitForSelector('#app *');
    await page.locator('[data-action="continue"]').filter({ visible: true }).first().click().catch(() => {});
    await page.waitForSelector('.fs--call', { timeout: 20000 });
    await page.evaluate(() => document.querySelector('.fs--call')?.scrollIntoView({ block: 'start' }));
    await page.waitForTimeout(300);
    await page.screenshot({ path: join(out, `door-${String(++n).padStart(2, '0')}-death-door-${tag}.png`) });
    await page.evaluate(() => document.querySelector('.fs--call .choices')?.scrollIntoView({ block: 'end' }));
    await page.waitForTimeout(300);
    await page.screenshot({ path: join(out, `door-${String(++n).padStart(2, '0')}-death-door-choices-${tag}.png`) });
    await page.close();
  }
} finally { await browser.close(); server.kill(); }
console.log('done', n, 'in', out);
