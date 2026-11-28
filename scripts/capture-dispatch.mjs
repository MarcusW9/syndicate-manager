// Capture (2026-11-28): Today as the dispatcher (ui/dispatch.js), the default since then, on the same busy day as
// scripts/capture-desk.mjs: a fresh game played two weeks with pairs sent out hands-off, the last set to call in, so
// reports, a crew out and a call fill it. Sizes: an iPad on its side (1180x820), the owner's tablet (1000x690), a phone
// (390x844), a phone on its side (844x390) and a desktop (1440x900), 1x; then an item open, each feed slide and a quiet day.
// Run: node scripts/capture-dispatch.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { advanceDay, isBlocked } from '../src/core/time.js';
import { sendOff } from '../src/core/autorun.js';
import { availability } from '../src/core/crew.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
let state = createNewGame({ seed: 11, startCrew: 'fresh' });
for (let d = 0; d < 14; d++) {
  const free = state.crew.filter((o) => availability(state, o).ok);
  if (state.jobs.length && free.length >= 2) state = sendOff(state, state.jobs[0].id, free.slice(0, 2).map((o) => o.id), 'stealth', 'steady', { callIn: d === 12 ? 'crisis' : 'never' });
  if (isBlocked(state)) break;
  state = advanceDay(state);
  if (isBlocked(state)) break;
}
const quiet = advanceDay(createNewGame({ seed: 7, startCrew: 'fresh' }));

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5197', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const load = async (p, st) => {
  await p.goto('http://localhost:5197/');
  await p.emulateMedia({ reducedMotion: 'reduce' }); // the feed holds still for the captures
  await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st);
  await p.reload(); await p.waitForTimeout(600);
};
const sizes = [['ipad', { width: 1180, height: 820 }], ['tablet', { width: 1000, height: 690 }], ['phone', { width: 390, height: 844 }], ['landscape', { width: 844, height: 390 }], ['desktop', { width: 1440, height: 900 }]];
try {
  let n = 70;
  const shot = (p, name, full = false) => p.screenshot({ path: `${out}/${String(n++).padStart(2, '0')}-${name}.png`, fullPage: full });
  for (const [tag, vp] of sizes) {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 1 });
    await load(p, state);
    await shot(p, `${tag}-dispatch`, tag === 'phone');
    if (tag === 'ipad') {
      const dots = p.locator('.dfeed__dot');
      for (let i = 1; i < await dots.count(); i++) { await dots.nth(i).click(); await p.waitForTimeout(250); await shot(p, `${tag}-dispatch-feed-${i + 1}`); }
      const row = p.locator('.dsp-needs [data-action="open-message"]').first();
      if (await row.count()) { await row.click(); await p.waitForTimeout(300); await shot(p, `${tag}-dispatch-open`); }
    }
    await p.close();
  }
  const p = await b.newPage({ viewport: sizes[0][1], deviceScaleFactor: 1 });
  await load(p, quiet);
  await shot(p, 'ipad-dispatch-quiet');
  await p.close();
  console.log('day', state.day, 'inbox', state.inbox.length, 'jobs', state.jobs.length, 'away', (state.awayJobs ?? []).length);
} finally {
  await b.close();
  process.kill(-srv.pid);
}
