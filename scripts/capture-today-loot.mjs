// Capture (2026-12-02): Today after the cleanup (a raid warning as one card, the "New loot" line) and the loot reel on a hands-off
// report's first open (mid-spin and landed). Run: node scripts/capture-today-loot.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { advanceDay, isBlocked } from '../src/core/time.js';
import { sendOff } from '../src/core/autorun.js';
import { availability } from '../src/core/crew.js';
import { followHome } from '../src/core/raids.js';
import { makeItem } from '../src/core/gear.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
let state = createNewGame({ seed: 11, startCrew: 'fresh' });
for (let d = 0; d < 14; d++) {
  const free = state.crew.filter((o) => availability(state, o).ok);
  if (state.jobs.length && free.length >= 2) state = sendOff(state, state.jobs[0].id, free.slice(0, 2).map((o) => o.id), 'stealth', 'steady', { callIn: 'never' });
  if (isBlocked(state)) break;
  state = advanceDay(state);
  if (isBlocked(state)) break;
}
const tier = process.env.TIER ?? 'purple';
const tierKey = { grey: 'standard', green: 'verified', blue: 'custom', purple: 'premium', gold: 'apex' }[tier];
const s = structuredClone(state);
const item = makeItem(s, process.env.TYPE ?? 'vest', tierKey); item.unseen = true; item.uid = item.uid ?? 'spoil-1';
s.stash = [...(s.stash ?? []), item];
const report = s.inbox.find((m) => m.type === 'report' && m.timeline?.orders);
if (report) { if (process.env.LIVE) { report.timeline.orders = null; report.timeline.callIn = null; } report.read = false; report.timeline.outcome = [...(report.timeline.outcome ?? []), { tone: 'good', text: 'Gear from the job.', tier: item.tier, uid: item.uid }]; }
const hallDistrict = (s.halls?.[0]?.district) ?? Object.keys(s.halls ?? {})[0];
const raided = structuredClone(s); raided.raidCallSeen = true;
try { followHome(raided, hallDistrict, undefined, 'bad'); } catch (e) { console.log('raid', e.message); }

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const load = async (p, st, reduced) => {
  await p.goto('http://localhost:5198/');
  await p.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st);
  await p.reload(); await p.waitForTimeout(700);
};
try {
  const p = await b.newPage({ viewport: { width: Number(process.env.W ?? 1180), height: Number(process.env.H ?? 820) }, deviceScaleFactor: 1 });
  await load(p, raided, true);
  await p.screenshot({ path: `${out}/01-today-raid.png` });
  await p.close();
  const q0 = 0;
  const q = await b.newPage({ viewport: { width: Number(process.env.W ?? 1180), height: Number(process.env.H ?? 820) }, deviceScaleFactor: 1 });
  q.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 400)));
  await load(q, s, false);
  await q.screenshot({ path: `${out}/02-today-loot.png` });
  const row = q.locator('[data-action="open-message"]', { hasText: /back|report/i }).first();
  if (await row.count()) {
    await row.click();
    const t0 = Date.now();
    for (const ms of (process.env.TIMES ?? '350,650,900,1300,2600').split(',').map(Number)) { await q.waitForTimeout(Math.max(0, ms - (Date.now() - t0))); await q.screenshot({ path: `${out}/03-drop-${tier}-${ms}.png` }); }
  } else console.log('no report row');
} finally { await b.close(); process.kill(-srv.pid); }
