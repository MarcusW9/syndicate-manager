// The picture of the Nines once runners are in there (ui/ninesRun.js; from outside: make-nines-outside.mjs): the maze's own block (ui/ninesMaze.js), stepped back and with nobody in it.
// Needs Pillow for the webp. Run: node scripts/make-nines-picture.mjs [out png] [seed], then look at it; it writes src/ui/art/block/look-nines-inside.webp.
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition } from '../src/core/expeditions.js';
import { chromium } from 'playwright';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [png = '/tmp/look-nines.png', seed = 5] = process.argv.slice(2), root = new URL('..', import.meta.url).pathname;
let s = createNewGame({ seed: Number(seed), startCrew: 'fresh' });
s = sendExpedition(s, { goal: 'recruit', district: 'oldTown', place: 'nines', crewIds: s.crew.slice(0, 3).map((o) => o.id) });
s = advanceDay(advanceDay(advanceDay(s)));
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5197', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true }), b = await chromium.launch();
try {
  for (let i = 0; i < 40; i++) { if (await fetch('http://localhost:5197/').then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 250)); }
  const p = await (await b.newContext({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 2, reducedMotion: 'reduce' })).newPage();
  await p.goto('http://localhost:5197/');
  await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
  await p.reload(); await p.waitForTimeout(700);
  await p.addStyleTag({ content: '.nz{position:fixed!important;inset:0;width:1320px!important;height:760px!important;max-width:none!important;z-index:9999;border:0!important;clip-path:none!important} .nz>:not(.nz__world,.nz__sky),.nz__at,.nz__shade{visibility:hidden!important} .panel{clip-path:none!important;overflow:visible!important}' });
  for (const sel of ['[data-action="nav"][data-id="jobs"]', '[data-action="jobs-tab"][data-id="expeditions"]', '[data-action="journey-open"]']) { await p.evaluate((q) => document.querySelector(q).click(), sel); await p.waitForTimeout(300); }
  await p.waitForSelector('.nz.is-in', { timeout: 60000 });
  await p.evaluate(() => { document.body.append(document.querySelector('.nz')); document.querySelector('.nz__far').click(); });
  await p.waitForTimeout(2500);
  await p.screenshot({ path: png, clip: { x: 0, y: 40, width: 1320, height: 620 } });
} finally { await b.close(); try { process.kill(-srv.pid); } catch { /* already gone */ } }
mkdirSync(`${root}src/ui/art/block`, { recursive: true });
execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],quality=72,method=6)', png, `${root}src/ui/art/block/look-nines-inside.webp`]);
