// Capture (2026-12-22, the backup call): the way-out call-in with Dig in as a sheet: "they handle it" picked, then a runner from the tong
// picked (the key follows the pick), then the fight with that runner on the way; at phone width (390x844), narrow (360x780) and on a phone
// on its side (844x390), 2x.
// Run: node scripts/capture-backup.mjs <out dir> [--job relay_courier] [--seed N] [--crew 3] [--grown] (--grown: every stat +4, files prefixed grown-)
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer } from '../src/core/jobs.js';
import { autoStep } from '../src/core/autorun.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const args = process.argv.slice(2);
const out = args[0];
const arg = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const job = arg('--job', 'relay_courier');
const crewN = Number(arg('--crew', 3));
const grown = args.includes('--grown');
const pre = grown ? 'grown-' : '';
const seeds = args.includes('--seed') ? [Number(arg('--seed'))] : Array.from({ length: 40 }, (_, i) => i + 1);
mkdirSync(out, { recursive: true });

/** The state at the way-out call-in with someone to send, or null. */
function staged(seed) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  if (grown) for (const op of s.crew) for (const k of Object.keys(op.stats)) op.stats[k] = Math.min(20, op.stats[k] + 4);
  s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
  s.jobs = [];
  addOffer(s, job);
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, crewN).map((o) => o.id), 'stealth');
  const target = s.activeMission.queue.findIndex((q) => q.type === 'incident' && q.zone === 'target');
  for (let g = 0; g < 300 && !s.activeMission.done && s.activeMission.step <= target; g++) {
    if (s.activeMission.pending || s.activeMission.battle || s.activeMission.critical) return null;
    s = autoStep(s, { force: true });
  }
  if (s.activeMission.done) return null;
  s.activeMission.pending = { kind: 'alert' };
  s = M.resolvePending(s, 'loud');
  for (let g = 0; g < 60 && !s.activeMission.pending && !s.activeMission.done; g++) s = autoStep(s, { force: true });
  if (s.activeMission.pending?.kind !== 'wayout') return null;
  return M.describePending(s).choices.some((c) => c.id.startsWith('hold:')) ? s : null;
}

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5199', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  for (const seed of seeds) {
    const s = staged(seed);
    if (!s) continue;
    const shots = [['', { width: 390, height: 844 }], ['-360', { width: 360, height: 780 }], ['-landscape', { width: 844, height: 390 }]];
    for (const [tag, viewport] of shots) {
      const p = await b.newPage({ viewport, deviceScaleFactor: 2 });
      p.on('pageerror', (e) => console.error('page error', e.message));
      await p.goto('http://localhost:5199/');
      await p.evaluate((st) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(st)); }, s);
      await p.reload(); await p.waitForTimeout(2500);
      const vis = (sel) => p.locator(sel).filter({ visible: true }).first();
      if (!(await p.locator('.bk').filter({ visible: true }).count())) { console.log(`seed ${seed}${tag}: no backup call on screen`); await p.close(); continue; }
      await p.waitForFunction(() => !document.querySelector('.bk.is-reading')); // the risks come from the worker (ui/backupread.js)
      const card = vis('.bk');
      const snap = async (name) => { // a phone on its side scrolls the call inside its panel: the screen as seen there, the rows in view
        if (tag === '-landscape') { await vis('.bk-me').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${out}/${pre}${name}${tag}.png` }); } else await card.screenshot({ path: `${out}/${pre}${name}${tag}.png` });
      };
      await card.scrollIntoViewIfNeeded();
      await snap('01-handle-it');
      const sends = p.locator('.bk-row[data-id^="hold:"]').filter({ visible: true });
      const n = await sends.count();
      await sends.nth(n > 1 ? 1 : 0).click(); await p.waitForTimeout(400);
      await snap('02-send-a-runner');
      if (!tag) {
        await vis('.bk__go .btn--key').click(); await p.waitForTimeout(2500);
        await p.waitForTimeout(2000); await p.screenshot({ path: `${out}/${pre}03-on-the-way.png` });
      }
      await p.close();
    }
    console.log(`seed ${seed}: captured`);
    break;
  }
} finally {
  await b.close();
  try { process.kill(-srv.pid); } catch { /* gone */ }
}
