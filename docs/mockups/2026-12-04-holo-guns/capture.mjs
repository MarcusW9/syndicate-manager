// Captures index.html at 1440 wide and 390 wide (full page). Run: node docs/mockups/2026-12-04-holo-guns/capture.mjs
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
const out = new URL('.', import.meta.url).pathname;
const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5199', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
try {
  for (const [name, w] of [['desktop', 1440], ['phone', 390]]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => console.log('pageerror', e.message));
    await p.goto('http://localhost:5199/docs/mockups/2026-12-04-holo-guns/');
    await p.waitForSelector('body[data-ready="1"]', { timeout: 15000 });
    await p.waitForTimeout(500);
    await p.screenshot({ path: `${out}${name}.png`, fullPage: true });
    await p.close();
  }
} finally { await b.close(); process.kill(-srv.pid); }
