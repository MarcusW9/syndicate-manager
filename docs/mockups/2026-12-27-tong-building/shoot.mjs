// Draws the pictures for the mockup: each district's building in its own shell, and today's. Run: node docs/mockups/2026-12-27-tong-building/shoot.mjs
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const here = new URL('.', import.meta.url).pathname, root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5312', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 3000));
const b = await chromium.launch(); const out = {};
try {
  const p = await b.newPage({ viewport: { width: 1560, height: 1700 }, reducedMotion: 'reduce' });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('http://localhost:5312/docs/mockups/2026-12-27-tong-building/stage.html'); await p.waitForFunction(() => window.ready, null, { timeout: 20000 });
  const shot = async (d, now) => { const who = await p.evaluate(([x, n]) => window.stage(x, n), [d, now]); await p.waitForTimeout(250); await p.locator('.sv-scene').screenshot({ path: `${here}${now ? 'now' : d}.jpg`, type: 'jpeg', quality: 80 }); return who; };
  for (const d of ['oldTown', 'nightMarket', 'docks', 'basin', 'heights']) { const who = await shot(d); out[d] = { who, boxes: await p.evaluate(() => window.boxes), size: await p.evaluate(() => window.size) }; }
  await shot('oldTown', true);
} finally { await b.close(); process.kill(-srv.pid); }
writeFileSync(`${here}scenes.json`, JSON.stringify(out)); console.log(JSON.stringify(out, null, 0));
