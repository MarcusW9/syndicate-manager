// Times what the map shows after Take the call on a long job you asked to watch, on its way to its second stop (2026-12-22, Salt in the Seals):
// ms from the tap to each change of the black travel card, and how long the old stop's map stood uncovered.
// Run: node scripts/time-take-call.mjs [app root to serve, default this repo] [screenshot path]
import { createNewGame } from '../src/core/state.js';
import { addOffer } from '../src/core/jobs.js';
import { watchOff, needsPlayer, autoStep } from '../src/core/autorun.js';
import { takeCall, letThemRun, canLetRun } from '../src/core/away.js';
import { advanceDay } from '../src/core/time.js';
import { currentStep, crisisOdds, chooseOption } from '../src/core/mission.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';

const [root = new URL('..', import.meta.url).pathname, shot] = process.argv.slice(2);
/** A crew waiting on a call at its second stop, its first stop played. */
function waiting() {
  for (let seed = 1; seed < 40; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' });
    s.jobs = [];
    addOffer(s, 'salt_in_the_seals', { rng: () => 0.99 });
    s = watchOff(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth', 'steady', { callIn: 'risky' });
    for (let d = 0; d < 8 && (s.awayJobs.length || s.activeMission); d++) {
      for (let g = 0; g < 80 && s.activeMission && !s.activeMission.done; g++) {
        if (canLetRun(s)) { s = letThemRun(s); break; }
        if (!needsPlayer(s)) { s = autoStep(s); continue; }
        if (currentStep(s.activeMission)?.type !== 'crisis') break;
        s = chooseOption(s, crisisOdds(s).filter((o) => !o.exit).sort((a, b) => b.chance - a.chance)[0].choice.id);
      }
      if (s.activeMission) break;
      const j = s.awayJobs.find((x) => x.waiting);
      if (j && j.mission.maps.at && currentStep(j.mission)?.type === 'stop') return { s, id: j.mission.jobId };
      s = j ? takeCall(s, j.mission.jobId) : advanceDay(s);
    }
  }
  throw new Error('no crew called from its second stop');
}
const { s, id } = waiting();
const port = String(5300 + Math.floor(Math.random() * 500));
const srv = spawn(`${root}/node_modules/.bin/vite`, ['--port', port, '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
const b = await chromium.launch();
try {
  const url = `http://localhost:${port}/`;
  for (let i = 0; i < 60; i++) { if (await fetch(url).then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 250)); }
  const p = await b.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await p.goto(url);
  await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
  await p.reload();
  await p.locator('[data-action="take-call"]').first().waitFor({ state: 'attached' });
  await p.evaluate((jobId) => {
    const t0 = performance.now();
    window.seen = []; window.bare = 0;
    let last = null; let was = t0; let arrived = false;
    const look = () => {
      const now = performance.now();
      const c = [...document.querySelectorAll('.watch__travel')].at(-1);
      const k = c ? `${c.className.replace('watch__travel', 'card').trim()} "${c.textContent}"` : document.querySelector('.watch') ? 'map' : 'no watch';
      if (k.startsWith('card "')) arrived = true;
      if (k === 'map' && !arrived) window.bare += now - was;
      was = now;
      if (k !== last) { window.seen.push([Math.round(now - t0), k]); last = k; }
      requestAnimationFrame(look);
    };
    const btn = [...document.querySelectorAll('[data-action="take-call"]')].find((x) => x.dataset.id === String(jobId));
    btn.click();
    look();
  }, id);
  if (shot) { await p.waitForTimeout(400); await p.screenshot({ path: shot }); }
  await p.waitForTimeout(11000);
  const r = await p.evaluate(() => ({ seen: window.seen, bare: Math.round(window.bare) }));
  for (const [t, k] of r.seen) console.log(String(t).padStart(6), k);
  console.log('old map uncovered for', r.bare, 'ms');
} finally {
  await b.close();
  process.kill(-srv.pid);
}
