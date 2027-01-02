// The four stops of Salt in the Seals and Signed for the Shift in the real game, each in its own room (2027-01-02, data/places.js):
// a cargo lighter, a receiving bay, a workers' canteen and a freight-yard office, at 390x844 (-phone), 844x390 (-side) and 1280x800 (-wide).
// Run: node scripts/capture-stop-rooms.mjs <dir>
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createNewGame } from '../src/core/state.js';
import { addOffer } from '../src/core/jobs.js';
import { startMission, followStops, currentStep, crisisOdds, chooseOption } from '../src/core/mission.js';
import { autoStep } from '../src/core/autorun.js';
import { runSite } from '../src/core/multimap.js';
import { MISSIONS } from '../src/data/missions.js';

const dir = process.argv[2];
if (!dir) throw new Error('say where: node scripts/capture-stop-rooms.mjs <dir>');
mkdirSync(dir, { recursive: true });

/** A run waiting on the call at this stop, reached by playing the stops before it. */
function at(jobId, stop) {
  for (let seed = 1; seed < 40; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' });
    s.jobs = [];
    addOffer(s, jobId);
    s = followStops(startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth'));
    for (let g = 0; g < 60 && s.activeMission && !s.activeMission.done; g++) {
      const crisis = currentStep(s.activeMission)?.type === 'crisis';
      if (crisis && s.activeMission.maps.at === stop) return s;
      if (s.activeMission.maps.at === 'finale') break;
      if (!crisis) { s = autoStep(s); continue; }
      const best = crisisOdds(s).filter((o) => !o.exit).sort((a, b) => b.chance - a.chance)[0];
      s = followStops(chooseOption(s, best.choice.id));
    }
  }
  throw new Error(`no run reached ${jobId}/${stop}`);
}

const port = String(5300 + Math.floor(Math.random() * 500));
const srv = spawn(new URL('../node_modules/.bin/vite', import.meta.url).pathname, ['--port', port, '--strictPort'], { stdio: 'ignore', detached: true });
const browser = await chromium.launch();
try {
  const url = `http://localhost:${port}/`;
  for (let i = 0; i < 60; i++) { if (await fetch(url).then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 250)); }
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  page.on('pageerror', (e) => { throw e; });
  await page.goto(url);
  for (const [n, name, jobId, stop] of [
    [80, 'lighter', 'salt_in_the_seals', 'lighter'], [81, 'receiving-bay', 'salt_in_the_seals', 'warehouse'],
    [82, 'canteen', 'signed_for_the_shift', 'workers'], [83, 'yard-office', 'signed_for_the_shift', 'steward'],
  ]) {
    const s = at(jobId, stop);
    const { aria } = runSite(s.activeMission, MISSIONS.find((m) => m.id === jobId));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
    await page.reload();
    const map = page.getByRole('img', { name: aria }).first();
    await map.waitFor({ state: 'visible' });
    for (const [suffix, width, height] of [['phone', 390, 844], ['side', 844, 390], ['wide', 1280, 800]]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${dir}/${n}-${name}-${suffix}.png` });
    }
    console.log(`${name}: ${aria}`);
  }
} finally {
  await browser.close();
  process.kill(-srv.pid);
}
