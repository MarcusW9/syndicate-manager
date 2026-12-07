// Capture (2026-12-07, the Stringer and the bow's looks): a stealth run with two archers, one of them a Stringer, at phone width. The
// fight's first round played on the map: the First arrow, the bow's shot ("Draw, loose, lint": the lit string, the arrow, the lint),
// Through and Through ("Straight through") and a pin going on ("Pinned to the spot", or Short Circuit's "Spark crawl and blackout" on a
// machine). Then the Stringer on a runner's skills list with its Bow jobs gate. Frames are taken as each look shows, so a round that
// draws no machine simply has no shorted frame.
// Staging only: the two archers' bows, stats, builds and the Stringer are set before the job starts; everything after is the game's own play.
//   node scripts/capture-stringer.mjs <out dir>
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { createNewGame } from '../src/core/state.js';
import { makeItem } from '../src/core/gear.js';
import * as M from '../src/core/mission.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { autoStep } from '../src/core/autorun.js';

const out = process.argv[2];
if (!out) { console.error('Usage: node scripts/capture-stringer.mjs <out dir>'); process.exit(1); }
mkdirSync(out, { recursive: true });

/** Two archers: the first a Stringer with Through and Through and Short Circuit, the second with Pinning Shot. */
function arm(s, crew) {
  const [a, b] = crew;
  for (const [op, tier] of [[a, 'verified'], [b, 'standard']]) {
    op.gear = { ...op.gear, bag: [{ item: makeItem(s, 'bow', tier), x: 0, y: 0 }] };
    Object.assign(op.stats, { marksmanship: 16, combat: 6, closeCombat: 4, cool: 10 });
  }
  a.spec = { id: 'stringer', day: 1 };
  a.build = { move: 'throughAndThrough', payload: 'shortCircuit' };
  b.build = { move: 'pinningShot', payload: null };
}
/** A watched fight on a stealth run, stopped at its first round's orders. */
function atFight(seed, templateId) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.jobs = [];
  addOffer(s, templateId);
  const crew = s.crew.slice(0, Math.max(2, templateById(templateId).crewSize));
  arm(s, crew);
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
for (let seed = 1; seed < 80 && !fight; seed++) for (const id of ['warehouse', 'data_pull', 'protection']) { fight = fight ?? atFight(seed, id); if (fight) break; }
if (!fight) { console.error('no fight found'); process.exit(1); }

// The skills list: a runner with the Marksmanship for the Stringer and one bow job behind them.
const sk = createNewGame({ seed: 23, startCrew: 'fresh' });
sk.inbox = sk.inbox.filter((m) => m.id !== 'welcome');
Object.assign(sk.crew[0].stats, { marksmanship: 12 });
sk.crew[0].gear = { ...sk.crew[0].gear, bag: [{ item: makeItem(sk, 'bow', 'verified'), x: 0, y: 0 }] };
sk.crew[0].track = { bow: 1 };

const root = new URL('..', import.meta.url).pathname;
const port = 5400 + Math.floor(Math.random() * 400);
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: root, stdio: 'pipe' });
await new Promise((ok) => srv.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }));
const b = await chromium.launch();
const problems = [];
try {
  const page = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => { console.error('page error', e.message); problems.push(e.message); });
  const load = async (st) => {
    await page.goto(`http://localhost:${port}/`);
    await page.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st);
    await page.reload();
    await page.waitForTimeout(1500);
  };
  const vis = (sel) => page.locator(sel).filter({ visible: true }).first();
  // The first round plays as the page opens (the orders were already given), so watching starts at once.
  const looks = [['first', '.fs-float.is-first'], ['draw', '.fs-bow'], ['arrow', '.fs-arrow'], ['lint', '.fs-lint'], ['through', '.fs-through'], ['pinned', '.fs-st--pinned'], ['shorted', '.fs-st--shorted'], ['pinword', '.fs-float.is-pinned']];
  const seen = new Set();
  let n = 1;
  const watch = async (polls) => {
    for (let k = 0; k < polls && seen.size < looks.length; k++) {
      await page.waitForTimeout(25);
      for (const [name, sel] of looks) {
        if (seen.has(name) || !(await page.locator(sel).count())) continue;
        seen.add(name);
        await page.screenshot({ path: `${out}/${String(n++).padStart(2, '0')}-stringer-${name}.png` });
      }
    }
  };
  await page.goto(`http://localhost:${port}/`);
  await page.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, fight);
  await page.reload();
  await watch(240);
  for (let round = 0; round < 5 && seen.size < looks.length; round++) {
    const next = vis('[data-action="fs-next"]');
    if (!(await next.count())) break;
    await next.click().catch(() => {});
    await watch(200);
  }
  console.log('looks seen:', [...seen].join(', ') || 'none');
  await load(sk);
  await vis('[data-action="nav"][data-id="crew"]').click(); await page.waitForTimeout(300);
  await vis('[data-action="open-op"]').click(); await page.waitForTimeout(400);
  await page.locator('[data-id="skills"]').filter({ visible: true }).first().click().catch(() => problems.push('no Skills tab')); await page.waitForTimeout(400);
  const row = page.locator('[data-action="skill-open"]').filter({ hasText: 'Stringer' }).first();
  if (await row.count()) {
    await row.click(); await page.waitForTimeout(300);
    const box = await page.locator('[data-action="skill-open"]').filter({ hasText: 'Stringer' }).first().boundingBox();
    await page.evaluate((y) => window.scrollBy(0, y - 200), box.y);
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${out}/${String(n++).padStart(2, '0')}-stringer-skills.png` });
  } else { problems.push('no Stringer row'); await page.screenshot({ path: `${out}/${String(n++).padStart(2, '0')}-no-row.png`, fullPage: true }); }
  const scroll = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (scroll > 0) problems.push(`skills page overflow ${scroll}px`);
} finally {
  await b.close();
  srv.kill();
}
if (problems.length) { console.error('problems:', problems.join('; ')); process.exitCode = 1; }
