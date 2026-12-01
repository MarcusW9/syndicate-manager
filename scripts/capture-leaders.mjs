// Leaders on screen (2026-12-01, the stat line's slice 3), at phone width: the squad board's Command strip with a leader inside and the
// chair on a cyberdeck, and a watched fight's round screen with its Leading block (the inside leader's Nerve, the chair's re-orders and what
// it sees coming) and the deck's line. Staging only: the leaders' stats and the deck are set before the job starts; the rest is the game's play.
//   node scripts/capture-leaders.mjs <out dir>
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { autoStep } from '../src/core/autorun.js';

const out = process.argv[2];
if (!out) { console.error('Usage: node scripts/capture-leaders.mjs <out dir>'); process.exit(1); }
mkdirSync(out, { recursive: true });

/** A game whose crew has a leader (Leadership 16) and a hacker with a cyberdeck (Leadership 12, Awareness 15). */
function staged(seed) {
  const s = createNewGame({ seed, startCrew: 'fresh' });
  const [lead, , , chair] = s.crew;
  Object.assign(lead.stats, { leadership: 16 });
  Object.assign(chair.stats, { leadership: 12, awareness: 15, tech: 14 });
  chair.gear = { ...chair.gear, tool: { uid: 'deck-cap', type: 'deck', tier: 'standard' } };
  return { s, lead, chair };
}
/** A watched fight with both leaders, stopped at a round's orders. */
function atFight(seed, templateId) {
  let { s, lead, chair } = staged(seed);
  s.jobs = [];
  addOffer(s, templateId);
  const crew = s.crew.filter((o) => o.id !== chair.id).slice(0, templateById(templateId).crewSize);
  if (!crew.some((o) => o.id === lead.id)) crew[0] = lead;
  s = M.startMission(s, s.jobs[0].id, crew.map((o) => o.id), 'stealth', { callIn: 'every', orders: 'steady', overwatch: { id: chair.id, kit: 'deck' }, leader: lead.id, chair: chair.id });
  for (let g = 0; g < 400 && s.activeMission && !s.activeMission.done; g++) {
    if (s.activeMission.battle?.lead && M.currentStep(s.activeMission)?.type === 'battle') return s;
    const next = autoStep(s, { force: true });
    if (next === s) return null;
    s = next;
  }
  return null;
}
let fight = null;
for (let seed = 1; seed < 60 && !fight; seed++) for (const id of ['data_pull', 'warehouse', 'protection']) { fight = atFight(seed, id); if (fight) break; }
if (!fight) { console.error('no fight found'); process.exit(1); }
const board = staged(3).s;

const root = new URL('..', import.meta.url).pathname;
const port = 5400 + Math.floor(Math.random() * 400);
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: root, stdio: 'pipe' });
await new Promise((ok) => srv.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }));
const b = await chromium.launch();
try {
  const page = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => console.error('page error:', e.stack));
  const load = async (st) => {
    await page.goto(`http://localhost:${port}/`);
    await page.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st);
    await page.reload();
    await page.waitForTimeout(1500);
  };
  const vis = (sel) => page.locator(sel).filter({ visible: true }).first();
  // The board: Joss's picks name the leader; a deck on overwatch puts the chair in.
  await load(board);
  await vis('[data-action="nav"][data-id="jobs"]').click();
  await vis('[data-action="open-job"]').click();
  await page.waitForTimeout(800);
  const strip = page.locator('.cmdstrip').first();
  if (await strip.count()) { await strip.scrollIntoViewIfNeeded(); await page.waitForTimeout(300); await page.screenshot({ path: `${out}/01-command-strip.png` }); }
  else console.error('no command strip on the board');
  const open = vis('[data-action="lead-open"]');
  if (await open.count()) { await open.click(); await page.waitForTimeout(400); await page.locator('.cmdstrip').first().scrollIntoViewIfNeeded(); await page.screenshot({ path: `${out}/02-leader-picker.png` }); }
  // The fight: the Leading block sits under "If nothing changes".
  await load(fight);
  await page.waitForTimeout(2500);
  const block = page.locator('.fs-leading').first();
  if (await block.count()) {
    await page.setViewportSize({ width: 390, height: 2400 });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${out}/03-fight-leading.png` });
    await page.setViewportSize({ width: 390, height: 844 });
    await block.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${out}/04-fight-leading-phone.png` });
  } else console.error('no Leading block on the round screen');
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(500);
  await page.locator('.fs-leading').first().scrollIntoViewIfNeeded().catch(() => {});
  await page.screenshot({ path: `${out}/05-fight-leading-landscape.png` });
  console.log(`fight: ${fight.activeMission.templateId}, round ${fight.activeMission.battle.round}`);
} finally {
  await b.close();
  srv.kill();
}
