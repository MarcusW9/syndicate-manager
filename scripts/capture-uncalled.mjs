// Capture (2026-12-25, a runner nobody sent for): a real main job stepped to just before the round someone turns up in, loaded into the page and
// played with Next round; frames of the banner, the run in and the report line. Phone width by default (390x844, 2x).
// Run: node scripts/capture-uncalled.mjs <out dir> [--land] [--new-look] [--job id,id] [--port 5197]
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { autoStep } from '../src/core/autorun.js';
import { FIGHT_JOBS, UNCALLED } from '../src/data/fights.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const args = process.argv.slice(2); const out = args[0];
const land = args.includes('--land');
const newLook = args.includes('--new-look');
const jobs = args.includes('--job') ? args[args.indexOf('--job') + 1].split(',') : Object.keys(FIGHT_JOBS);
const port = args.includes('--port') ? args[args.indexOf('--port') + 1] : '5197';
mkdirSync(out, { recursive: true });

/** { before, after }: the state a step before they turn up (at the game's own chance, so the page draws the same), and the finished job. */
function staged() {
  for (const id of jobs) for (let seed = 1; seed <= 40; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' });
    s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
    const size = templateById(id).crewSize;
    if (s.crew.length <= size) continue;
    s.jobs = []; addOffer(s, id);
    s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, size).map((o) => o.id), 'loud', { callIn: 'never', orders: 'steady' });
    for (let g = 0; g < 200 && s.activeMission && !s.activeMission.done; g++) {
      const n = autoStep(s, { force: true });
      if (n === s) break;
      if (n.activeMission.uncalled && s.activeMission.battle) {
        let end = n;
        for (let k = 0; k < 200 && !end.activeMission.done; k++) { const x = autoStep(end, { force: true }); if (x === end) break; end = x; }
        return { id, seed, before: s, after: end };
      }
      s = n;
    }
  }
  return null;
}

const found = staged();
if (!found) throw new Error(`nobody turned up (chance ${UNCALLED.chance})`);
console.log(found.id, found.seed);
const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', port, '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
for (let i = 0; i < 60; i++) { // until the page server answers
  await new Promise((r) => setTimeout(r, 500));
  if (await fetch(`http://localhost:${port}/`).then((r) => r.ok, () => false)) break;
}
const b = await chromium.launch();
try {
  const p = await b.newPage({ viewport: land ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => console.error('page error', e.message));
  const load = async (st) => {
    await p.goto(`http://localhost:${port}/`);
    await p.evaluate(([x, look]) => { localStorage.clear(); localStorage.setItem('syndicate-pref-fight-look', look ? '1' : '0'); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, [st, newLook]);
    await p.reload(); await p.waitForTimeout(2500);
  };
  const has = async (sel) => (await p.locator(sel).filter({ visible: true }).count()) > 0;
  await load(found.before);
  if (await has('[data-action="fs-next"]')) await p.locator('[data-action="fs-next"]').filter({ visible: true }).first().click();
  let up = false;
  for (let i = 0; i < 160 && !up; i++) { up = await has('.watch__uncalled'); if (!up) await p.waitForTimeout(200); }
  await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}/01-banner.png` });
  console.log('banner', up);
  await p.waitForTimeout(3600);
  await p.screenshot({ path: `${out}/02-in-the-fight.png` });
  await load(found.after);
  await p.screenshot({ path: `${out}/03-report.png`, fullPage: true });
} finally {
  await b.close();
  try { process.kill(-srv.pid); } catch { /* gone */ }
}
