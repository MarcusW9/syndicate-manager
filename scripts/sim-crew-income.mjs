// Does income scale with crew size? (owner's question, 2026-11-21). Holds the crew at a fixed size
// (extra people generated and added free, cash topped up so nobody goes broke), lets a careful
// player run every job the free crew can staff each day, and reports per week: gross pay, wages
// plus rent, net, jobs done, idle crew (free at day's end) and open offers left on the board.
// Weeks 1-4, 5-12 and 13-26 are shown apart, as income depends on reputation gates.
//
//   node scripts/sim-crew-income.mjs [seeds=20] [sizes=3,5,7,10,14] [arrivals, e.g. over=3,per=1.5,routine=0.4]
// The third argument overrides core/jobs.js ARRIVALS for this run (to compare settings); pass '' to keep them.
// A fourth argument 'posts' has idle runners take this week's security posts (core/contracts.js), cheapest
// first, answering a hit post by giving it up; their pay counts in gross. 'expeditions' (or 'posts,expeditions')
// sends whoever is still free, two at a time, on cash journeys to the Docks (core/expeditions.js), leaving every fight to
// them; the sum and the haul brought home count in gross (snags too), and the weeks show runs and their outcomes.
import { createNewGame } from '../src/core/state.js';
import { generateRecruit, recruitToOperative } from '../src/core/recruits.js';
import * as M from '../src/core/mission.js';
import { advanceDay, calendar, weeklyBill } from '../src/core/time.js';
import { templateById, ARRIVALS } from '../src/core/jobs.js';
import { availability } from '../src/core/crew.js';
import { autoFounders, playMission, carefulPolicy } from '../tests/play.js';
import { contractsOf, takeContract } from '../src/core/contracts.js';
import { SLOT_PAY } from '../src/data/contracts.js';
import { resolveDecision } from '../src/core/decisions.js';
import { autoRun } from '../src/core/autorun.js';
import { EXPEDITION } from '../src/data/expeditions.js';
import { sendExpedition } from '../src/core/expeditions.js';
import { setWatch, ninesOf } from '../src/core/nines.js';
import { sellPrice } from '../src/core/gear.js';

const EXTRA = (process.argv[5] ?? '').split(',');
const POSTS = EXTRA.includes('posts');
const EXPEDITIONS = EXTRA.includes('expeditions');
const NINES = EXTRA.includes('nines'); // from week 2, the two free runners with the lowest wages keep order in the Nines (core/nines.js); what they find is counted at its selling price
if (process.env.OUT) EXPEDITION.maxOut = Number(process.env.OUT); // OUT=1: one journey out at a time; CASH=200: the sum a runner a day
if (process.env.CASH) EXPEDITION.cashPerPersonDay = Number(process.env.CASH);
const POST_PAY = Number(process.env.POST_PAY ?? 1); // POST_PAY=0.8 scales every district's slot pay (to compare)
for (const d of Object.keys(SLOT_PAY)) SLOT_PAY[d] = Math.round(SLOT_PAY[d] * POST_PAY / 50) * 50;

const TRAIT = process.env.TRAIT ?? null; // TRAIT=greedy: every founder's born traits are taken off and the first has this one; TRAIT=none for the pair to compare with (2026-12-24)

const SEEDS = Number(process.argv[2] ?? 20);
const SIZES = (process.argv[3] ?? '3,5,7,10,14').split(',').map(Number);
for (const kv of (process.argv[4] ?? '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); ARRIVALS[k] = Number(v); }
console.log(`ARRIVALS ${JSON.stringify(ARRIVALS)}`);
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)] ?? 0;
const WEEKS = 26;

function run(size, seed) {
  let s = createNewGame({ seed, startCrew: 'pick' });
  if (s.founding) s = autoFounders(s);
  s.rosterCap = 99;
  while (s.crew.length < size) {
    const r = generateRecruit(s, { quality: 'pro' });
    s.crew.push(recruitToOperative(r, { condition: structuredClone(s.crew[0].condition), history: [] }));
  }
  if (TRAIT) s.crew.forEach((o, i) => { o.traits = i === 0 && TRAIT !== 'none' ? [TRAIT] : []; });
  s.cash = 1e6;
  const weeks = Array.from({ length: WEEKS }, () => ({ gross: 0, jobs: 0, idle: 0, open: 0, bill: 0, trips: 0, met: 0 }));
  for (let day = 0; day < WEEKS * 7; day++) {
    const w = weeks[Math.floor(day / 7)];
    for (let guard = 0; guard < 10 && calendar(s.day).weekday !== 'Sun'; guard++) {
      const free = s.crew.filter((op) => availability(s, op).ok);
      const job = [...s.jobs].sort((a, b) => templateById(b.templateId).pay - templateById(a.templateId).pay)
        .find((j) => templateById(j.templateId).crewSize <= free.length);
      if (!job) break;
      const tpl = templateById(job.templateId);
      const crew = [...free].sort((a, b) => (a.role === 'medic' ? -1 : 0) - (b.role === 'medic' ? -1 : 0)).slice(0, tpl.crewSize);
      const before = s.cash;
      s = M.startMission(s, job.id, crew.map((o) => o.id), 'stealth');
      const r = playMission(s, carefulPolicy);
      s = M.closeMission(r.state);
      w.gross += s.cash - before;
      w.jobs++;
    }
    if (POSTS) {
      for (const o of [...contractsOf(s).offers]) {
        const free = s.crew.filter((op) => availability(s, op).ok).sort((a, b) => a.wage - b.wage);
        if (!free.length) break;
        s = takeContract(s, o.id, free.slice(0, Math.min(o.slots, 2)).map((op) => op.id));
      }
    }
    if (NINES && ninesOf(s).crewIds.length < 2) s = setWatch(s, [...ninesOf(s).crewIds, ...s.crew.filter((op) => availability(s, op).ok).sort((a, b) => a.wage - b.wage).map((op) => op.id)].slice(0, 2));
    if (EXPEDITIONS) {
      for (let free = s.crew.filter((op) => availability(s, op).ok); free.length >= 2; free = s.crew.filter((op) => availability(s, op).ok)) {
        const next = sendExpedition(s, { goal: 'cash', district: 'docks', crewIds: free.slice(0, 2).map((op) => op.id) });
        if (next === s) break;
        s = next;
      }
    }
    w.idle += s.crew.filter((op) => availability(s, op).ok).length;
    w.open += s.jobs.length;
    if (calendar(s.day).weekday === 'Sun') w.bill = weeklyBill(s).total;
    const cashBefore = s.cash;
    const billToday = calendar(s.day + 1).weekday === 'Sun';
    s = advanceDay(s);
    if (s.activeMission?.raid && !s.activeMission.done) s = M.closeMission(autoRun(s, 'steady')); // a raid that knocked: the crew holds the hall on its own
    for (const it of s.stash ?? []) if (it.from === 'the Nines' && !it.counted) { it.counted = true; w.gross += sellPrice(it); }
    // A journey's fight calls stay unanswered: they fight it on their own the next day.
    if (EXPEDITIONS) {
      for (const r of s.inbox.filter((m) => m.timeline?.expedition && m.day === s.day)) { w.trips++; if (r.timeline.expedition.outcome === 'met') w.met++; }
      if (!billToday) w.gross += s.cash - cashBefore; // the sums, finds and snags of the day (no bills on other days)
    }
    for (let m = s.inbox.find((x) => x.kind === 'contract' && !x.resolved); m; m = s.inbox.find((x) => x.kind === 'contract' && !x.resolved)) s = resolveDecision(s, m.id, 'give');
    if (calendar(s.day).weekday === 'Sun' && day + 1 < WEEKS * 7) weeks[Math.floor((day + 1) / 7)].gross += s.inbox.find((m) => m.kind === 'week')?.payload?.posts?.total ?? 0;
    s.cash = Math.max(s.cash, 1e6 - 1e5); // keep everyone solvent; income is read from mission pay only
    if (s.cash > 1e6) s.cash = 1e6;
  }
  return { weeks, crew: s.crew.length, rep: s.reputation };
}

for (const size of SIZES) {
  const runs = Array.from({ length: SEEDS }, (_, i) => run(size, i + 1));
  const band = (a, b) => {
    const ws = runs.flatMap((r) => r.weeks.slice(a, b));
    const m = (k) => Math.round(median(ws.map((w) => w[k])));
    const gross = m('gross'), bill = m('bill');
    const mean = (k) => ws.reduce((n, w) => n + w[k], 0) / ws.length; // a journey pays in a lump, so the middle week can miss it: read the average too
    return `avg net ¥${Math.round(mean('gross') - mean('bill'))} · margin ${Math.round(((gross - bill) / bill) * 100)}% · gross ¥${gross} · bill ¥${bill} · net ¥${gross - bill} · jobs ${m('jobs')} · idle/day ${(median(ws.map((w) => w.idle)) / 7).toFixed(1)} · open ${(median(ws.map((w) => w.open)) / 7).toFixed(1)}${EXPEDITIONS ? ` · trips ${(ws.reduce((n, w) => n + w.trips, 0) / runs.length / (b - a)).toFixed(1)}/wk (met ${Math.round((100 * ws.reduce((n, w) => n + w.met, 0)) / Math.max(1, ws.reduce((n, w) => n + w.trips, 0)))}%)` : ''}`;
  };
  console.log(`crew ${size} (rep wk26 ${median(runs.map((r) => r.rep))})`);
  console.log(`  wk1-4   ${band(0, 4)}`);
  console.log(`  wk5-12  ${band(4, 12)}`);
  console.log(`  wk13-26 ${band(12, 26)}`);
}
