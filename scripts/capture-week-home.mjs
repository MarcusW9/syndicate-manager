// Capture (2026-12-23, #402): the week row on Today with runners coming home, two on one job and one on another.
// Run: node scripts/capture-week-home.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { addOffer } from '../src/core/jobs.js';
import { sendOff } from '../src/core/autorun.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
let state = createNewGame({ seed: 11, startCrew: 'fresh' });
state.jobs = [];
addOffer(state, 'clinic');
addOffer(state, 'container409');
const ids = state.crew.map((o) => o.id);
state = sendOff(state, state.jobs.find((j) => j.templateId === 'clinic').id, ids.slice(0, 2), 'stealth', 'steady', { callIn: 'never' });
state = sendOff(state, state.jobs.find((j) => j.templateId === 'container409').id, ids.slice(2, 3), 'tech', 'steady', { callIn: 'never' });

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  let n = 70;
  for (const [tag, viewport] of [['phone', { width: 390, height: 844 }], ['360', { width: 360, height: 740 }], ['landscape', { width: 844, height: 390 }], ['desktop', { width: 1440, height: 900 }]]) {
    const p = await b.newPage({ viewport, deviceScaleFactor: 2 });
    await p.goto('http://localhost:5198/');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, state);
    await p.reload();
    await p.waitForSelector('.dsp-days');
    await p.waitForTimeout(500);
    await p.screenshot({ path: `${out}/${n++}-week-home-${tag}.png` });
    console.log(tag, JSON.stringify(await p.locator('.dsp-day.is-home').evaluateAll((els) => els.map((e) => { const w = e.querySelector('.dsp-day__w'); return [e.innerText, w.scrollWidth > w.clientWidth, w.clientHeight]; }))));
    await p.close();
  }
} finally {
  await b.close();
  process.kill(-srv.pid);
}
