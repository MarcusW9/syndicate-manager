// Capture (2026-12-15, more fights on loud runs and trouble on tech and con): the plan's What they'll meet on the same job for loud (the
// way in is a guard), tech (Response team) and con (Cover blown), and the Response team's box. On a phone (390) and in landscape (844x390).
// Run: node scripts/capture-fight-trouble.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { addOffer } from '../src/core/jobs.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const [out] = process.argv.slice(2);
if (!out) throw new Error('usage: node scripts/capture-fight-trouble.mjs <out dir>');
mkdirSync(out, { recursive: true });
const game = createNewGame({ seed: 21, startCrew: 'fresh' });
game.jobs = [];
addOffer(game, 'exit_interview'); // threat 3+: two inside incidents, so the trouble can show inside and on the way in

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5193', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  for (const [tag, viewport] of [['390', { width: 390, height: 844 }], ['844x390', { width: 844, height: 390 }]]) {
    const p = await b.newPage({ viewport, deviceScaleFactor: 2 });
    const errors = [];
    p.on('pageerror', (e) => errors.push(String(e)));
    await p.goto('http://localhost:5193/');
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, game);
    await p.reload(); await p.waitForTimeout(600);
    await p.locator('[data-action="nav"][data-id="jobs"]').filter({ visible: true }).first().click();
    await p.locator('[data-action="open-job"]').filter({ visible: true }).first().click();
    await p.locator('[data-action="plan-step"][data-id="setup"]:not([disabled])').first().waitFor({ timeout: 15000 });
    await p.locator('[data-action="plan-step"][data-id="setup"]').first().click();
    await p.waitForTimeout(400);
    for (const ap of ['loud', 'tech', 'con']) {
      await p.locator(`[data-action="approach"][data-id="${ap}"]`).first().click();
      await p.waitForTimeout(500);
      const meet = p.locator('.psec--meet').first();
      await meet.scrollIntoViewIfNeeded();
      await meet.screenshot({ path: `${out}/${tag}-${ap}-meet.png` });
    }
    // The Response team's box (tech).
    await p.locator('[data-action="approach"][data-id="tech"]').first().click();
    await p.waitForTimeout(400);
    const row = p.locator('[data-action="meet-pop"]').filter({ hasText: 'Response team' }).first();
    if (await row.count()) { await row.click(); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/${tag}-tech-response-box.png` }); }
    if (errors.length) console.log(tag, 'page errors:', errors);
    await p.close();
  }
} finally {
  await b.close();
  process.kill(-srv.pid);
}
