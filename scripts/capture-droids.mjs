// The droid art in a fight (2026-12-08): Recall Notice's finale, an all-drone extraction (security droids led by a gun drone, a Hound wave
// on round 2 or 3), at phone width, phone landscape and desktop, then a round or two on so the Hound is on the map. Copied from
// scripts/capture-nunchaku-rifle.mjs. Staging: the run skips to the finale (as tests/drones.test.js does), since a fresh crew often loses an earlier fight.
//   node scripts/capture-droids.mjs <out dir>   (2026-12-08: saved as 62-* in docs/screenshots/2026-12-08-droid-art)
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer, templateById } from '../src/core/jobs.js';

const out = process.argv[2];
if (!out) { console.error('Usage: node scripts/capture-droids.mjs <out dir>'); process.exit(1); }
mkdirSync(out, { recursive: true });

/** A watched run of the job, stopped at its first fight's orders (the finale, on these jobs). */
function atFight(seed, templateId) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.jobs = [];
  addOffer(s, templateId);
  const crew = s.crew.slice(0, templateById(templateId).crewSize);
  s = M.startMission(s, s.jobs[0].id, crew.map((o) => o.id), 'stealth', { callIn: 'every', orders: 'steady' });
  s.activeMission.step = s.activeMission.queue.findIndex((q) => q.id === 'finaleFight');
  s = M.runIncident(s);
  return s.activeMission.battle?.recipe && M.currentStep(s.activeMission)?.type === 'battle' ? s : null;
}
let fight = null;
for (let seed = 1; seed < 60 && !fight; seed++) {
  const s = atFight(seed, 'recall_notice');
  if (s) fight = s;
}
if (!fight) { console.error('no drone fight found'); process.exit(1); }

const root = new URL('..', import.meta.url).pathname;
const port = 5400 + Math.floor(Math.random() * 400);
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(port), '--strictPort', '--bypass-lock'], { cwd: root, stdio: 'pipe' });
await new Promise((ok) => srv.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }));
const b = await chromium.launch();
try {
  const page = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const load = async (st) => {
    await page.goto(`http://localhost:${port}/`);
    await page.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st);
    await page.reload();
    await page.waitForTimeout(4000);
  };
  const vis = (sel) => page.locator(sel).filter({ visible: true }).first();
  await load(fight);
  await page.screenshot({ path: `${out}/01-droid-fight-phone.png` });
  // The whole round screen in one picture: the enemy cards with their portraits.
  await page.setViewportSize({ width: 390, height: 2400 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/02-droid-fight-phone-full.png` });
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/03-droid-fight-landscape.png` });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/04-droid-fight-desktop.png` });
  // Play on until the Hound wave comes on (round 2 or 3) and take that moment: it often lands in the round the van comes, so it is caught mid-round.
  await page.setViewportSize({ width: 390, height: 844 });
  let caught = false;
  for (let r = 0; r < 3 && !caught; r++) {
    const next = vis('[data-action="fs-next"]');
    if (!(await next.count())) break;
    await next.click();
    for (let k = 0; k < 120 && !caught; k++) {
      await page.waitForTimeout(100);
      if (await page.getByText(/Hound/).filter({ visible: true }).count()) caught = true;
    }
  }
  if (!caught) console.error('no Hound seen');
  await page.waitForTimeout(700);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${out}/05-droid-fight-hound-phone.png` });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/06-droid-fight-hound-desktop.png` });
  console.log(`fight: ${fight.activeMission.templateId}, enemies ${fight.activeMission.battle.enemies.map((e) => e.kind).join(', ')}`);
  if (errors.length) console.error('page errors:', errors);
} finally {
  await b.close();
  srv.kill();
}
