// Capture (2026-12-04, trips and posts say who grew): a weapon hunt's report with its Improved line, and Sunday's
// summary with the posts' pay and who grew on a post. Builds the states with the game's own core and loads them
// into the page. Run: node scripts/capture-trip-growth.mjs <out dir> [prefix]
import { createNewGame } from '../src/core/state.js';
import { advanceDay, calendar } from '../src/core/time.js';
import { sendExpedition, expeditionsOut } from '../src/core/expeditions.js';
import { takeContract, contractsOf } from '../src/core/contracts.js';
import { resolveDecision } from '../src/core/decisions.js';
import { availability } from '../src/core/crew.js';
import { GOALS } from '../src/data/expeditions.js';
import { CONTRACT_KINDS } from '../src/data/contracts.js';
import { pointCost } from '../src/core/development.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out, prefix = ''] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const fresh = (seed) => createNewGame({ seed, startCrew: 'fresh' });
const open = (s) => s.inbox.find((m) => (m.kind === 'expedition' || m.kind === 'contract') && !m.resolved);
const answer = (s) => { for (let m = open(s); m; m = open(s)) s = resolveDecision(s, m.id, 'give'); return s; };
// Points banked just short of the next point in these stats, so a day out lifts each by one (as it would late in a long stretch).
const ripe = (op, stats) => { for (const st of stats) { op.potential[st] = Math.max(op.potential[st] ?? 0, op.stats[st] + 4); op.progress[st] = pointCost(op.stats[st], op.potential[st]) - 0.5; } };

// A weapon hunt home with the piece.
let trip = null;
for (let seed = 1; seed < 80 && !trip; seed++) {
  let s = fresh(seed);
  const crew = s.crew.slice(0, 2);
  for (const op of crew) ripe(op, GOALS.weapon.stats);
  s = sendExpedition(s, { goal: 'weapon', district: 'docks', crewIds: crew.map((o) => o.id) });
  for (let i = 0; i < GOALS.weapon.days + 2 && expeditionsOut(s).length && !open(s); i++) s = advanceDay(s);
  const r = s.inbox.find((m) => m.timeline?.expedition?.outcome === 'met' && m.timeline.outcome.some((o) => o.text.startsWith('Improved')));
  if (r) trip = { state: s, id: r.id };
}
// A watch post into its first Sunday.
let s = fresh(3);
const offer = contractsOf(s).offers.find((o) => o.kind === 'watch');
const crew = s.crew.filter((o) => availability(s, o).ok).slice(0, offer.slots);
for (const op of crew) ripe(op, CONTRACT_KINDS.watch.stats);
s = takeContract(s, offer.id, crew.map((o) => o.id));
for (let i = 0; i < 8; i++) { const sunday = calendar(s.day + 1).isSunday; s = answer(advanceDay(s)); if (sunday) break; }
const week = { state: s, id: s.inbox.find((m) => m.kind === 'week').id };

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5195', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const load = async (p, st) => { await p.goto('http://localhost:5195/'); await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st); await p.reload(); await p.waitForTimeout(400); };
const vis = (p, sel) => p.locator(sel).filter({ visible: true }).first();
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await load(p, trip.state);
  await vis(p, `[data-action="open-message"][data-id="${trip.id}"]`).click();
  await p.waitForTimeout(3500);
  await p.screenshot({ path: `${out}/${prefix}trip-report-grew.png`, fullPage: true });
  await load(p, week.state);
  await vis(p, `[data-action="open-message"][data-id="${week.id}"]`).click();
  await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/${prefix}week-posts-grew.png`, fullPage: true });
  await p.close();
} finally {
  await b.close();
  try { process.kill(-srv.pid); } catch { /* already gone */ }
}
