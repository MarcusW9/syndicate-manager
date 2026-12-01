// Close combat on screen (2026-12-01, the stat line's slice 2), at phone width: a fight's round screen with the brawlers tagged "in close" (a muscle
// whose Close combat beats their Shooting, on a stealth run, so the crew starts close); the map with them standing beside the guards and a close
// blow landing with its knuckle burst (the Ability Lab's "Step in and swing"); and a Cloud Stair monk among the leads.
// Staging only: the brawler's two stats are set before the job starts; everything after is the game's own play.
//   node scripts/capture-close-combat.mjs <out dir>
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { autoStep } from '../src/core/autorun.js';
import { generateRecruit } from '../src/core/recruits.js';

const out = process.argv[2];
if (!out) { console.error('Usage: node scripts/capture-close-combat.mjs <out dir>'); process.exit(1); }
mkdirSync(out, { recursive: true });

/** A watched fight on a stealth run, the brawler set up, stopped at its first round's orders. */
function atFight(seed, templateId) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.jobs = [];
  addOffer(s, templateId);
  const crew = s.crew.slice(0, templateById(templateId).crewSize);
  const muscle = crew.find((o) => o.role === 'muscle') ?? crew[0];
  Object.assign(muscle.stats, { closeCombat: 14, combat: 8, strength: 15 });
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

// A monk lead: the first generated recruit with the Cloud Stair background.
const leads = createNewGame({ seed: 7, startCrew: 'fresh' });
let monk = null;
for (let i = 0; i < 400 && !monk; i++) { const r = generateRecruit(leads); if (r.background === 'monk') monk = r; }
leads.recruits = [monk];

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
  await page.screenshot({ path: `${out}/01-fight-in-close.png` });
  const tag = page.locator('.fs-runner .fs-tag', { hasText: /in close|bare hands/i }).first();
  if (await tag.count()) {
    // The round's panel scrolls under the map: a tall phone-width page shows the whole runner list in one picture.
    await page.setViewportSize({ width: 390, height: 2400 });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${out}/02-fight-runner-cards.png` });
    await page.setViewportSize({ width: 390, height: 844 });
  } else console.error('no close-combat tag on the round screen');
  // The round played on the map: the brawlers already stand beside the guards (they came in quietly); Next round, then frames as they lunge.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/05-map-in-close.png` });
  const next = vis('[data-action="fs-next"]');
  if (await next.count()) {
    await next.click();
    await page.evaluate(() => window.scrollTo(0, 0));
    // A blow lasts about a quarter second: watch for its knuckle burst and take the frame it shows in (two at most).
    let shot = 0;
    for (let k = 0; k < 300 && shot < 2; k++) {
      await page.waitForTimeout(30);
      if (await page.locator('.fs-knuckle').count()) { shot += 1; await page.screenshot({ path: `${out}/0${5 + shot}-close-blow.png` }); await page.waitForTimeout(400); }
    }
    if (!shot) console.error('no close blow drawn this round');
  }
  await load(leads);
  await vis('[data-action="nav"][data-id="crew"]').click();
  await vis('[data-action="crew-tab"][data-id="leads"]').click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/03-monk-lead.png` });
  const open = vis('[data-action="open-recruit"], [data-action="open-op"]');
  if (await open.count()) { await open.click(); await page.waitForTimeout(500); await page.screenshot({ path: `${out}/04-monk-lead-page.png` }); }
  console.log(`fight: ${fight.activeMission.templateId}; monk: ${monk.handle} (${monk.role}), "${monk.origin}"`);
} finally {
  await b.close();
  srv.kill();
}
