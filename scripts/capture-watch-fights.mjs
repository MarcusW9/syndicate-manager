// Capture (2026-12-14, "Call me to watch fights"): the plan's Fights choice, Today with a crew calling about a fight (Watch the fight /
// Let them fight it), and the fight on screen once watched. On a phone (390) and a phone in landscape (844x390). Builds the states with
// the game's own core and loads them into the page.
// Run: node scripts/capture-watch-fights.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { addOffer } from '../src/core/jobs.js';
import { sendOff } from '../src/core/autorun.js';
import { takeCall } from '../src/core/away.js';
import { advanceDay } from '../src/core/time.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const [out] = process.argv.slice(2);
if (!out) throw new Error('usage: node scripts/capture-watch-fights.mjs <out dir>');
mkdirSync(out, { recursive: true });

const fresh = (seed) => { const s = createNewGame({ seed, startCrew: 'fresh' }); s.jobs = []; addOffer(s, 'warehouse'); addOffer(s, 'clinic'); return s; };
let calling = null;
for (let seed = 1; seed < 100 && !calling; seed++) {
  const s0 = fresh(seed);
  let s = sendOff(s0, s0.jobs.find((j) => j.templateId === 'warehouse').id, s0.crew.slice(0, 4).map((o) => o.id), 'loud', 'steady', { callIn: 'risky', watchFights: true });
  for (let d = 0; d < 6 && !s.inbox.some((m) => m.kind === 'callin' && !m.resolved) && s.awayJobs.length; d++) s = advanceDay(s);
  if (s.inbox.some((m) => m.payload?.fight && !m.resolved)) calling = s;
}
if (!calling) throw new Error('no crew called about a fight');
const watching = takeCall(calling, calling.awayJobs[0].mission.jobId);

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5191', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const load = async (p, st) => { await p.goto('http://localhost:5191/'); await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st); await p.reload(); await p.waitForTimeout(600); };
try {
  for (const [tag, viewport] of [['390', { width: 390, height: 844 }], ['844x390', { width: 844, height: 390 }]]) {
    const p = await b.newPage({ viewport, deviceScaleFactor: 2 });
    const errors = [];
    p.on('pageerror', (e) => errors.push(String(e)));
    // 01: the plan's orders, opened: the Fights choice.
    await load(p, fresh(21));
    await p.locator('[data-action="nav"][data-id="jobs"]').filter({ visible: true }).first().click();
    await p.locator('[data-action="open-job"]').filter({ visible: true }).first().click();
    // The plan opens on Joss's briefing; "Set it up yourself" waits for his read, then opens the setup with the orders.
    await p.locator('[data-action="plan-step"][data-id="setup"]:not([disabled])').first().waitFor({ timeout: 15000 });
    await p.locator('[data-action="plan-step"][data-id="setup"]').first().click();
    await p.waitForTimeout(300);
    if (await p.locator('[data-action="toggle-orders"][aria-expanded="false"]').count()) await p.locator('[data-action="toggle-orders"]').first().click();
    await p.locator('[data-action="watchfights"]').first().scrollIntoViewIfNeeded();
    await p.screenshot({ path: `${out}/${tag}-01-plan-fights.png` });
    // 02: Today with the crew calling about a fight.
    await load(p, calling);
    await p.screenshot({ path: `${out}/${tag}-02-today-fight-call.png` });
    await p.locator('.dsp-urgent, .dsig').first().screenshot({ path: `${out}/${tag}-02b-the-call-card.png` }); // the whole card, however tall
    // 03: the fight on screen, watched.
    await load(p, watching); await p.waitForTimeout(1500);
    await p.screenshot({ path: `${out}/${tag}-03-watching.png` });
    if (errors.length) console.log(tag, 'page errors:', errors);
    await p.close();
  }
} finally {
  await b.close();
  process.kill(-srv.pid);
}
