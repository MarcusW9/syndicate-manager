// The nunchaku's blow and a rifle inside (2026-12-02), at phone width: a stealth fight with a brawler carrying a Verified nunchaku (spin and
// flurry, the rods lit green) and a runner carrying a rifle, tagged "rifle −2 close" (the crew starts in among the guards). Copied from
// scripts/capture-close-combat.mjs. Staging only: the two runners' stats and gear are set before the job starts; the rest is the game's own play.
//   node scripts/capture-nunchaku-rifle.mjs <out dir>
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { autoStep } from '../src/core/autorun.js';

const out = process.argv[2];
if (!out) { console.error('Usage: node scripts/capture-nunchaku-rifle.mjs <out dir>'); process.exit(1); }
mkdirSync(out, { recursive: true });

/** A watched fight on a stealth run, the brawler set up, stopped at its first round's orders. */
function atFight(seed, templateId) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.jobs = [];
  addOffer(s, templateId);
  const crew = s.crew.slice(0, templateById(templateId).crewSize);
  const muscle = crew.find((o) => o.role === 'muscle') ?? crew[0];
  Object.assign(muscle.stats, { closeCombat: 14, combat: 8, strength: 15 });
  muscle.gear = { ...muscle.gear, weapon: { uid: 'cap-nun', type: 'nunchaku', tier: 'verified' } };
  const shooter = crew.find((o) => o !== muscle);
  Object.assign(shooter.stats, { marksmanship: 14, combat: 10, closeCombat: 4 });
  shooter.gear = { ...shooter.gear, weapon: { uid: 'cap-rifle', type: 'rifle', tier: 'standard' } };
  s = M.startMission(s, s.jobs[0].id, crew.map((o) => o.id), 'stealth', { callIn: 'every', orders: 'steady' });
  for (let g = 0; g < 400 && !s.activeMission.done; g++) {
    if (s.activeMission.battle && M.currentStep(s.activeMission)?.type === 'battle') return s;
    const next = autoStep(s, { force: true });
    if (next === s) return null;
    s = next;
  }
  return null;
}
let fight = null;
for (let seed = 1; seed < 60 && !fight; seed++) for (const id of ['protection', 'warehouse', 'data_pull']) { fight = fight ?? atFight(seed, id); if (fight) break; }
if (!fight) { console.error('no fight found'); process.exit(1); }


const root = new URL('..', import.meta.url).pathname;
const port = 5400 + Math.floor(Math.random() * 400);
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: root, stdio: 'pipe' });
await new Promise((ok) => srv.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }));
const b = await chromium.launch();
try {
  const page = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const load = async (st) => {
    await page.goto(`http://localhost:${port}/`);
    await page.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st);
    await page.reload();
    await page.waitForTimeout(1500);
  };
  const vis = (sel) => page.locator(sel).filter({ visible: true }).first();
  await load(fight);
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/01-fight-rifle-nunchaku.png` });
  const tag = page.locator('.fs-runner .fs-tag', { hasText: /rifle/i }).first();
  if (await tag.count()) {
    // The round's panel scrolls under the map: a tall phone-width page shows the whole runner list in one picture.
    await page.setViewportSize({ width: 390, height: 2400 });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${out}/02-fight-runner-cards.png` });
    await page.setViewportSize({ width: 390, height: 844 });
  } else console.error('no rifle tag on the round screen');
  // The round played on the map: the brawlers already stand beside the guards (they came in quietly); Next round, then frames as they lunge.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/05-map-in-close.png` });
  const next = vis('[data-action="fs-next"]');
  if (await next.count()) {
    await next.click();
    await page.evaluate(() => window.scrollTo(0, 0));
    // The flurry lasts about half a second: take a frame of the lit rods' whirl and one of the cracks.
    let shot = 0;
    for (let k = 0; k < 400 && shot < 2; k++) {
      await page.waitForTimeout(25);
      const sel = shot === 0 ? '.fs-rod.is-lit' : '.fs-crack';
      if (await page.locator(sel).count()) { shot += 1; await page.screenshot({ path: `${out}/0${5 + shot}-${shot === 1 ? 'nunchaku-whirl' : 'nunchaku-crack'}.png` }); await page.waitForTimeout(80); }
    }
    if (!shot) console.error('no nunchaku blow drawn this round');
  }
  console.log(`fight: ${fight.activeMission.templateId}`);
} finally {
  await b.close();
  srv.kill();
}
