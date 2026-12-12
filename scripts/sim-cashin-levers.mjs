// Cash In's levers (2026-12-12; drafts/PROPOSAL-combo-batch-1.md, after the uptime pass found aiming moved nothing). MEASURES ONLY.
//
//   node scripts/sim-cashin-levers.mjs [crews=20] [fights a crew a job=30] [date]
//
// Three levers, crossed on the same crews and seeds (scripts/sim-payoffs.mjs' crews, jobs and mixes):
//   1. the bonus: no Cash In, today's +10 HP a status, and +20 (registered here only, `cashIn20`; never in the game's data);
//   2. the appliers: one beside Cash In, or two (a third runner carries Cash In);
//   3. the enemies' toughness: today's (data/fights.js TOUGHNESS_BY_THREAT: +5 HP at threats 4 and 5) and a tougher one (+5 from threat 3, +10
//      from threat 4: set here for the sweep only, so fights run a little longer and statuses have time to stack).
// The runners: the best combat runner gets build A, the next B, the third C. It reports the clean win, the rounds a fight (how long fights run),
// and what Cash In did (hits cashed a fight and the statuses a hit cashed). It stops (exit 2) at a death on cautious or steady.
import { writeFileSync } from 'node:fs';
import { createNewGame } from '../src/core/state.js';
import * as Fight from '../src/core/fight.js';
import { FIGHT_JOBS, TOUGHNESS_BY_THREAT } from '../src/data/fights.js';
import { MOVES, PAYLOADS } from '../src/data/builds.js';
import { makeRng } from '../src/core/rng.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const CREWS = Number(process.argv[2] ?? 20);
const FIGHTS = Number(process.argv[3] ?? 30);
const DATE = process.argv[4] ?? new Date().toISOString().slice(0, 10);
const OUT = new URL(`../docs/sims/cashin-levers-${DATE}.md`, import.meta.url);

// Cash In at +20 a status: the same piece with its bonus changed, here only.
PAYLOADS.cashIn20 = { ...PAYLOADS.cashIn, id: 'cashIn20', name: 'Cash In +20', pieces: PAYLOADS.cashIn.pieces.map((p) => (p.what?.more ? { ...p, what: { more: { ...p.what.more, hp: 20 } } } : p)) };

const TOUGH = {
  today: [0, 0, 0, 0, 1, 1],
  tougher: [0, 0, 0, 1, 2, 2],
};
const setTough = (name) => TOUGH[name].forEach((v, i) => { TOUGHNESS_BY_THREAT[i] = v; });
const TODAY = [...TOUGHNESS_BY_THREAT];

const base = createNewGame({ seed: 1 }).crew;
function crewOf(seed, size) {
  const r = makeRng(seed);
  const span = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  return Array.from({ length: size }, (_, i) => {
    const op = structuredClone(base[i % base.length]);
    op.id = `sim${seed}-${i}`; op.handle = `R${i}`;
    op.role = i === 0 ? 'tech' : i === 1 ? 'medic' : 'fighter';
    for (const [st, lo, hi] of [['combat', 11, 16], ['cool', 6, 14], ['tech', i === 0 ? 11 : 8, 14], ['medical', i === 1 ? 11 : 6, 14]]) op.stats[st] = span(lo, hi);
    return op;
  });
}
const bestN = (crew, n) => crew.map((op, i) => ({ i, c: op.stats.combat })).sort((a, b) => b.c - a.c || a.i - b.i).slice(0, n).map((x) => x.i);
const JOBS = [
  { name: 'warehouse (docks, threat 4)', args: { type: FIGHT_JOBS.warehouse, diff: 12, threat: 4, site: 'docks', approach: 'loud' } },
  { name: 'data_pull (heights, threat 3)', args: { type: FIGHT_JOBS.data_pull, diff: 12, threat: 3, site: 'heights', approach: 'loud' } },
];
const swap = (kinds) => (b, rng) => { b.enemies.length = 0; b.hiredTotal = {}; for (const k of kinds) Fight.newEnemy(b, k, rng); };
const MIXES = {
  "the job's own": () => {},
  armoured: swap(['police', 'police', 'secforce', 'secforce', 'drone', 'drone']),
  swarm: swap(['hired', 'hired', 'hired', 'hired', 'hired', 'hired']),
  synthetic: swap(['drone', 'drone', 'drone', 'drone', 'drone']),
  mixed: (b, rng) => { for (const k of ['drone', 'drone', 'corp', 'corp']) Fight.newEnemy(b, k, rng); },
};
const RISKS = ['cautious', 'steady', 'committed'];
const SHOWN = ['steady', 'committed'];
const B = (move = null, payload = null) => ({ move, payload });
const CASH = { none: null, '+10': 'cashIn', '+20': 'cashIn20' };
// Crews of appliers: [A, B] and where Cash In goes (C, the third runner). One applier: [A, -, C]. Two: [A, B, C].
const SETUPS = [
  { name: 'Incendiary (one applier)', a: B(null, 'incendiary'), b: B() },
  { name: 'Incendiary + Spotter’s Eye (two)', a: B(null, 'incendiary'), b: B(null, 'spotter') },
  { name: 'Contagion + Incendiary (two)', a: B(null, 'contagion'), b: B(null, 'incendiary') },
  { name: 'Ricochet + Incendiary, Pinning Shot (two)', a: B('ricochet', 'incendiary'), b: B('pinningShot') },
];
const given = (crew, a, b, cash) => {
  const [f, s, t] = bestN(crew, 3);
  return crew.map((op, i) => (i === f ? { ...op, build: { ...a } } : i === s && (b.move || b.payload) ? { ...op, build: { ...b } } : i === t && cash ? { ...op, build: { move: null, payload: cash } } : op));
};

function play(args, mix, seed, tag) {
  const b = Fight.buildFight({ ...args, watched: true }, makeRng(seed * 7 + tag));
  MIXES[mix](b, makeRng(seed * 13 + tag));
  const rng = makeRng(seed * 31 + tag);
  let hits = 0; let sts = 0;
  while (!b.end && b.round < 30) for (const l of Fight.playRound(b, rng).lines) if (l.cashed) { hits++; sts += l.cashed; }
  if (!b.end) Fight.playFight(b, rng);
  const won = b.end?.result === 'won';
  const downs = b.runners.filter((r) => r.down || r.dead).length;
  return { won, clean: won && downs === 0, dead: b.runners.some((r) => r.dead), rounds: b.round, hits, sts };
}

const acc = {};
const deaths = [];
let played = 0;
sweep: for (const tough of Object.keys(TOUGH)) {
  setTough(tough);
  for (const risk of RISKS) for (const mix of Object.keys(MIXES)) for (const su of SETUPS) for (const cash of Object.keys(CASH)) {
    const t = acc[`${tough}|${risk}|${mix}|${su.name}|${cash}`] = { n: 0, clean: 0, won: 0, dead: 0, rounds: 0, hits: 0, sts: 0 };
    for (const job of JOBS) for (let c = 0; c < CREWS; c++) {
      const crew = given(crewOf(9000 + c, 4 + (c % 3)), su.a, su.b, CASH[cash]);
      for (let i = 0; i < FIGHTS; i++) {
        const r = play({ ...job.args, crew, risk }, mix, c * 1000 + i + 1, JOBS.indexOf(job) + 1);
        played++;
        t.n++; t.clean += r.clean; t.won += r.won; t.dead += r.dead; t.rounds += r.rounds; t.hits += r.hits; t.sts += r.sts;
        if (r.dead && risk !== 'committed') { deaths.push({ tough, risk, mix, setup: su.name, cash, job: job.name, c, i }); break sweep; }
      }
    }
  }
}
TOUGHNESS_BY_THREAT.forEach((_, i) => { TOUGHNESS_BY_THREAT[i] = TODAY[i]; });

const out = [];
const L = (s = '') => out.push(s);
const P = (x) => `${Math.round(x * 100)}%`;
L(`# Cash In's levers: the bonus, the appliers and the enemies' toughness (${DATE})`);
L();
L(`\`node scripts/sim-cashin-levers.mjs ${CREWS} ${FIGHTS} ${DATE}\`. Real fight code, hands-off. Measurement only. ${played} fights. Why: \`drafts/PROPOSAL-combo-batch-1.md\`, the uptime pass (\`docs/sims/payoffs-2026-12-12-uptime.md\`).`);
L();
L(`- **Cash In:** none, today's +10 HP a status, and +20 (a variant registered in the sweep only). It sits on the crew's third-best fighter; the best and second-best carry the appliers.`);
L(`- **Toughness:** *today* is \`TOUGHNESS_BY_THREAT\` [${TOUGH.today.join(', ')}] (+5 HP a step; threats 4 and 5 are step 1); *tougher* is [${TOUGH.tougher.join(', ')}] (threat 3 +5 HP, threats 4 and 5 +10 HP; the sweep's jobs are threats 3 and 4). Set in the sweep only.`);
L(`- **Crews:** ${CREWS} (4 to 6 runners), ${FIGHTS} fights a crew a job, ${JOBS.length} jobs, ${Object.keys(MIXES).length} mixes. Each cell reads **none → +10 → +20**, clean wins.`);
L();
if (deaths.length) {
  L('## STOPPED: a death on cautious or steady'); L();
  for (const d of deaths) L(`- ${d.tough}, ${d.risk}, ${d.mix}, ${d.setup}, Cash In ${d.cash}, ${d.job}, crew ${d.c}, fight ${d.i}`);
  writeFileSync(OUT, out.join('\n') + '\n'); console.log(out.join('\n')); process.exit(2);
}
const sum = (tough, risk, setup, cash) => Object.keys(MIXES).reduce((s, mix) => { const t = acc[`${tough}|${risk}|${mix}|${setup}|${cash}`]; for (const k of Object.keys(t)) s[k] = (s[k] ?? 0) + t[k]; return s; }, {});
for (const tough of Object.keys(TOUGH)) for (const risk of SHOWN) {
  L(`## ${tough} toughness, ${risk}`);
  L();
  L(`| Appliers | ${Object.keys(MIXES).join(' | ')} | Rounds a fight (none) | Cash In +10: hits a fight (statuses a hit) | Cash In +20: hits a fight (statuses a hit) |`);
  L(`| --- | ${Object.keys(MIXES).map(() => '---').join(' | ')} | --- | --- | --- |`);
  for (const su of SETUPS) {
    const cells = Object.keys(MIXES).map((mix) => Object.keys(CASH).map((c) => { const t = acc[`${tough}|${risk}|${mix}|${su.name}|${c}`]; return P(t.clean / t.n); }).join(' → '));
    const none = sum(tough, risk, su.name, 'none'); const c10 = sum(tough, risk, su.name, '+10'); const c20 = sum(tough, risk, su.name, '+20');
    const f = (t) => `${(t.hits / t.n).toFixed(2)} (${t.hits ? (t.sts / t.hits).toFixed(2) : '-'})`;
    L(`| ${su.name} | ${cells.join(' | ')} | ${(none.rounds / none.n).toFixed(1)} | ${f(c10)} | ${f(c20)} |`);
  }
  L();
}
L('## What the toughness does to the crew with no Cash In (committed deaths, left alone on steady)');
L();
L('| Toughness | Risk | Clean win, all setups, none | Rounds a fight | A death in a fight |');
L('| --- | --- | --- | --- | --- |');
for (const tough of Object.keys(TOUGH)) for (const risk of RISKS) {
  const s = SETUPS.reduce((o, su) => { const t = sum(tough, risk, su.name, 'none'); for (const k of Object.keys(t)) o[k] = (o[k] ?? 0) + t[k]; return o; }, {});
  L(`| ${tough} | ${risk} | ${P(s.clean / s.n)} | ${(s.rounds / s.n).toFixed(1)} | ${P(s.dead / s.n)} |`);
}
L();
L('Deaths on cautious or steady: **none**.');
writeFileSync(OUT, out.join('\n') + '\n');
console.log(out.join('\n'));
