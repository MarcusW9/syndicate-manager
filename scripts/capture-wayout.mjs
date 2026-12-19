// Capture (2026-12-19, the way out after going loud): a job stepped past its target, gone loud, and stopped at the way-out call-in; then
// either Run and gun (frames of the run as it plays itself: the bounding, the carry, the van) or Dig in (rounds played with Next round until
// help comes: frames of the arrival, the camera on one of theirs, the shot from out of frame, the reveal). Phone width (390x844, 2x).
// Run: node scripts/capture-wayout.mjs <out dir> [--hold] [--job relay_courier] [--seed N]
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
const hold = args.includes('--hold');
const fromAlert = args.includes('--from-alert'); // load the save at the go-loud call and let the page play on to the way out (as in play)
const alertAt = new Map();
const job = args.includes('--job') ? args[args.indexOf('--job') + 1] : 'relay_courier';
const seeds = args.includes('--seed') ? [Number(args[args.indexOf('--seed') + 1])] : Array.from({ length: 30 }, (_, i) => i + 1);
mkdirSync(out, { recursive: true });

/** The state at the way-out call-in, or null. */
function staged(seed) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
  s.jobs = [];
  addOffer(s, job);
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth');
  const target = s.activeMission.queue.findIndex((q) => q.type === 'incident' && q.zone === 'target');
  for (let g = 0; g < 300 && !s.activeMission.done && s.activeMission.step <= target; g++) {
    if (s.activeMission.pending || s.activeMission.battle || s.activeMission.critical) return null;
    s = autoStep(s, { force: true });
  }
  if (s.activeMission.done) return null;
  s.activeMission.pending = { kind: 'alert' };
  const before = structuredClone(s);
  s = M.resolvePending(s, 'loud');
  for (let g = 0; g < 60 && !s.activeMission.pending && !s.activeMission.done; g++) s = autoStep(s, { force: true });
  if (s.activeMission.pending?.kind !== 'wayout') return null;
  if (hold && !M.describePending(s).choices.some((c) => c.id === 'hold')) return null;
  if (fromAlert) { alertAt.set(seed, before); }
  // Hold: a run whose help comes in while a runner is still up (most), so the arrival plays on the map.
  return s;
}

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  for (const seed of seeds) {
    let s = staged(seed);
    if (!s) continue;
    if (fromAlert) s = alertAt.get(seed);
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => console.error('page error', e.message));
    await p.goto('http://localhost:5198/');
    await p.evaluate((st) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(st)); }, s);
    await p.reload(); await p.waitForTimeout(2500);
    const vis = (sel) => p.locator(sel).filter({ visible: true }).first();
    const has = async (sel) => (await p.locator(sel).filter({ visible: true }).count()) > 0;
    if (fromAlert && (await has('[data-action="pending"][data-id="loud"]'))) {
      await vis('[data-action="pending"][data-id="loud"]').click();
      for (let i = 0; i < 60 && !(await has('[data-action="pending"][data-id="run"]')); i++) await p.waitForTimeout(500);
    }
    if (!(await has('[data-action="pending"][data-id="run"]'))) { console.log(`seed ${seed}: no call-in on screen`); await p.close(); continue; }
    const card = p.locator('.crisis').filter({ visible: true }).first();
    await card.scrollIntoViewIfNeeded();
    await card.screenshot({ path: `${out}/01-the-way-out.png` });
    const map = () => p.locator('.watch__map').filter({ visible: true }).first();
    let n = 2;
    const shoot = async (name) => { await map().screenshot({ path: `${out}/${String(n++).padStart(2, '0')}-${name}.png` }).catch(() => {}); };
    if (!hold) {
      await vis('[data-action="pending"][data-id="run"]').click();
      await p.waitForTimeout(1500);
      await p.locator('.fs').filter({ visible: true }).first().screenshot({ path: `${out}/${String(n++).padStart(2, '0')}-run-card.png` }).catch(() => {});
      // The run, until the job asks or ends; then a few seconds more, since the picture plays behind the rules (the last round and the van).
      for (let i = 0; i < 30 && !(await has('[data-action="close-mission"]')) && !(await has('[data-action="pending"]')); i++) { await shoot('run'); await p.waitForTimeout(1000); }
      for (let i = 0; i < 10; i++) { await shoot('run-end'); await p.waitForTimeout(1000); }
    } else {
      await vis('[data-action="pending"][data-id="hold"]').click();
      await p.waitForTimeout(2000);
      if (await has('[data-action="fs-pace"][data-id="watch"]')) { await vis('[data-action="fs-pace"][data-id="watch"]').click(); await p.waitForTimeout(800); } // one round per Next round
      await p.locator('.fs').filter({ visible: true }).first().screenshot({ path: `${out}/${String(n++).padStart(2, '0')}-hold-round.png` }).catch(() => {});
      // Rounds on Next round until the help comes in (the round screen says "Help is coming" until then).
      const answer = async () => { // a crew call between rounds (someone at their pull-out point): keep them in, so the rounds play
        for (let k = 0; k < 4 && (await has('[data-action="pending"]')); k++) { const keep = p.locator('[data-action="pending"]').filter({ visible: true, hasText: 'Keep' }).first(); await ((await keep.count()) ? keep : vis('[data-action="pending"]')).click(); await p.waitForTimeout(1500); }
      };
      let arrived = false;
      for (let r = 0; r < 7; r++) {
        await answer();
        if (!(await has('[data-action="fs-next"]'))) break;
        await vis('[data-action="fs-next"]').click();
        // Frames while the round plays, until Next round or a call is back (or the fight is over).
        for (let i = 0; i < 28; i++) {
          await p.waitForTimeout(450); await shoot(`hold-r${r + 1}`);
          if (i > 2 && ((await has('[data-action="pending"]')) || (await has('[data-action="close-mission"]')))) break;
        }
        await answer();
        if (arrived) break;
        arrived = !(await has('.fs-helpline')); // help came in this round: one more round's frames, then stop
      }
    }
    console.log(`seed ${seed}: ${n - 1} pictures`);
    break;
  }
} finally {
  await b.close();
  try { process.kill(-srv.pid); } catch { /* gone */ }
}
