// Capture (2026-12-09): Today's All news with read and unread rows (half the news marked read), then Unread only on, and with Crew, at a
// desktop (1440x900), a phone (390x844) and a phone on its side (844x390), 2x. Run: node scripts/capture-updates.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { advanceDay, isBlocked } from '../src/core/time.js';
import { sendOff } from '../src/core/autorun.js';
import { availability } from '../src/core/crew.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
const [out] = process.argv.slice(2); mkdirSync(out, { recursive: true });
let state = createNewGame({ seed: 11, startCrew: 'fresh' });
for (let d = 0; d < 14; d++) {
  const free = state.crew.filter((o) => availability(state, o).ok);
  if (state.jobs.length && free.length >= 2) state = sendOff(state, state.jobs[0].id, free.slice(0, 2).map((o) => o.id), 'stealth', 'steady', { callIn: 'never' });
  if (isBlocked(state)) break; state = advanceDay(state); if (isBlocked(state)) break;
}
// read about half the news so both looks show
state.inbox.forEach((m, i) => { if (i % 2) m.read = true; });
const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  for (const [tag, vp] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }], ['landscape', { width: 844, height: 390 }]]) {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
    await p.goto('http://localhost:5198/'); await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, state);
    await p.reload(); await p.waitForTimeout(800);
    await p.click('[data-action="desk-news-all"]'); await p.waitForTimeout(300);
    const list = p.locator('.dsp-list.is-all');
    await list.screenshot({ path: `${out}/${tag}-all.png` });
    await p.locator('[data-action="news-unread"]:visible').click(); await p.waitForTimeout(300);
    await list.screenshot({ path: `${out}/${tag}-unread.png` });
    await p.click('[data-action="news-filter"][data-id="crew"]'); await p.waitForTimeout(300);
    await list.screenshot({ path: `${out}/${tag}-unread-crew.png` });
    await p.close();
  }
} finally { await b.close(); process.kill(-srv.pid); }
