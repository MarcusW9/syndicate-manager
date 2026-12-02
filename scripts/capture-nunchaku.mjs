// Capture (2026-12-02): the nunchaku in the Armoury's shop and in a runner's bag (Standard and Verified), at phone width.
// Run: node scripts/capture-nunchaku.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const stage = () => {
  const s = createNewGame({ seed: 21, startCrew: 'fresh' });
  s.inbox = []; s.cash = 20000;
  s.stash = [{ uid: 'nv1', type: 'nunchaku', tier: 'verified' }, { uid: 'ns1', type: 'nunchaku', tier: 'standard' }];
  return s;
};
const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5197', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  const p = await b.newPage({ viewport: { width: 390, height: 1400 }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => console.error('page error', e.message));
  await p.goto('http://localhost:5197/');
  await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, stage());
  await p.reload(); await p.waitForTimeout(600);
  await p.locator('[data-action="nav"][data-id="tong"]').filter({ visible: true }).first().click(); await p.waitForTimeout(300);
  await p.locator('[data-action="tong-tab"][data-id="armoury"]').filter({ visible: true }).first().click(); await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}/73-nunchaku-stash.png` });
  await p.locator('[data-action="armoury-tab"][data-id="shop"], [data-id="shop"]').filter({ visible: true }).first().click(); await p.waitForTimeout(300);
  await p.locator('text=Nunchaku').first().scrollIntoViewIfNeeded();
  await p.screenshot({ path: `${out}/74-nunchaku-shop.png` });
} finally {
  await b.close();
  process.kill(-srv.pid);
}
