// Save › Look's fight-sound and music settings and Save › Credits (2026-12-11, music 2026-12-24; ui/sound.js, ui/music.js, ui/settings.js), at phone width and in
// phone landscape. Starts a new game in a fresh browser, opens Save, taps Big moments, and pictures the two cards.
//
//   node scripts/capture-sound-settings.mjs <out-dir>
//
// Pictures only; it changes nothing in the repo. Uses the pre-installed Playwright Chromium.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const out = resolve(process.argv[2] ?? 'shots');
mkdirSync(out, { recursive: true });
const repo = resolve(new URL('..', import.meta.url).pathname);
const port = 6100 + Math.floor(Math.random() * 90);
const server = spawn(join(repo, 'node_modules', '.bin', 'vite'), ['--port', String(port), '--strictPort'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok, fail) => { server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }); server.on('exit', (c) => fail(new Error(`vite exited ${c}`))); });
const browser = await chromium.launch();
const errors = [];
try {
  for (const [name, vp] of [['phone', { width: 390, height: 844 }], ['landscape', { width: 844, height: 390 }]]) {
    const page = await browser.newPage({ viewport: vp, deviceScaleFactor: 2 });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`http://localhost:${port}/`);
    await page.waitForSelector('[data-action="nav"][data-id="settings"]', { state: 'attached', timeout: 15000 });
    await page.evaluate(() => document.querySelector('[data-action="nav"][data-id="settings"]').click()); // a new game's ☰ may be folded away at this width
    await page.waitForTimeout(400);
    const big = page.locator('[data-action="sound-mode"][data-id="big"]');
    await big.click();
    await page.waitForTimeout(400);
    const card = page.locator('.riskcard', { has: page.locator('[data-action="sound-mode"]') });
    await card.scrollIntoViewIfNeeded();
    const tall = await page.locator('[data-action="sound-mode"]').first().evaluate((e) => e.getBoundingClientRect().height);
    await page.screenshot({ path: join(out, `70-save-sound-${name}.png`) });
    await page.locator('[data-action="music-mode"][data-id="quiet"]').click();
    await page.locator('.riskcard', { has: page.locator('[data-action="music-mode"]') }).scrollIntoViewIfNeeded();
    await page.screenshot({ path: join(out, `72-save-music-${name}.png`) });
    await page.locator('.credits').scrollIntoViewIfNeeded();
    await page.screenshot({ path: join(out, `71-save-credits-${name}.png`) });
    console.log(name, 'sound button height', Math.round(tall), 'picked:', await card.locator('strong').first().textContent());
    await page.close();
  }
} finally { await browser.close(); server.kill(); }
console.log('errors', JSON.stringify(errors));
