// Combo batch 1's sweep (2026-12-12; drafts/PROPOSAL-combo-batch-1.md). MEASURES ONLY: no rule, number or word is changed here.
//
//   node scripts/sim-payoffs.mjs [crews=10] [fights a crew a job=20] [date]
//
// The full pair sweep (scripts/sim-combos.mjs) would be millions of fights with the new pieces, so this plays only the pairs that matter:
// each payoff beside the appliers it reads, against a control, the same crew with the payoff taken off (nothing in its place). The best
// combat runner gets build A, the next best build B, as in sim-combos (its crews, jobs and enemy mixes, copied). Same seeds for every row.
// It says how often each payoff fired, its clean-win change against its control, and stops (exit 2) at a death on cautious or steady.
import { writeFileSync } from 'node:fs';
import { createNewGame } from '../src/core/state.js';
import * as Fight from '../src/core/fight.js';
import { FIGHT_JOBS } from '../src/data/fights.js';
import { MOVES, PAYLOADS } from '../src/data/builds.js';
import { makeRng } from '../src/core/rng.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const CREWS = Number(process.argv[2] ?? 10);
const FIGHTS = Number(process.argv[3] ?? 20);
const DATE = process.argv[4] ?? new Date().toISOString().slice(0, 10);
const OUT = new URL(`../docs/sims/payoffs-${DATE}.md`, import.meta.url);
const FAR = 0.15; // a clean-win gain this large over its control is flagged for the owner (sim-combos' "far stronger")
const WORSE = 0.03; // a clean-win loss this large is flagged "worse than without it"

const base = createNewGame({ seed: 1 }).crew;
function crewOf(seed, size) { // sim-combos' crews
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
const bestTwo = (crew) => crew.map((op, i) => ({ i, c: op.stats.combat })).sort((a, b) => b.c - a.c || a.i - b.i).slice(0, 2).map((x) => x.i);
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

// The uptime pass (same day): Cash In now points a runner with no named target at the enemy carrying the most statuses (its onAim piece).
// `cashInPlain` is Cash In without it, registered here only (never in the game's data), so the two are measured on the same seeds.
PAYLOADS.cashInPlain = { ...PAYLOADS.cashIn, id: 'cashInPlain', name: 'Cash In (no aim)', pieces: PAYLOADS.cashIn.pieces.filter((p) => p.when !== 'onAim') };

// The rows: [payoff, A, B]. The control is the same row with the payoff's own slot emptied where it sits.
const B = (move = null, payload = null) => ({ move, payload });
const ROWS = [
  ['cashIn', B(null, 'cashIn'), B()],
  ['cashIn', B(null, 'incendiary'), B(null, 'cashIn')],
  ['cashIn', B(null, 'contagion'), B(null, 'cashIn')],
  ['cashIn', B(null, 'spotter'), B(null, 'cashIn')],
  ['cashIn', B('pinningShot'), B(null, 'cashIn')],
  ['cashIn', B('ricochet', 'incendiary'), B('pinningShot', 'cashIn')],
  ['cashInPlain', B(null, 'incendiary'), B(null, 'cashInPlain')],
  ['cashInPlain', B(null, 'contagion'), B(null, 'cashInPlain')],
  ['cashInPlain', B(null, 'spotter'), B(null, 'cashInPlain')],
  ['cashInPlain', B('pinningShot'), B(null, 'cashInPlain')],
  ['cashInPlain', B('ricochet', 'incendiary'), B('pinningShot', 'cashInPlain')],
  ['corrosive', B(null, 'corrosive'), B()],
  ['corrosive', B(null, 'incendiary'), B(null, 'corrosive')],
  ['corrosive', B(null, 'contagion'), B(null, 'corrosive')],
  ['corrosive', B(null, 'cytotoxic'), B(null, 'corrosive')],
  ['secondWind', B('ricochet', 'secondWind'), B()],
  ['secondWind', B('ricochet', 'secondWind'), B(null, 'incendiary')],
  ['secondWind', B('ricochet', 'secondWind'), B(null, 'spotter')],
  ['secondWind', B('throughAndThrough', 'secondWind'), B(null, 'contagion')],
  ['chainReaction', B('chainReaction'), B()],
  ['chainReaction', B('chainReaction', 'incendiary'), B()],
  ['chainReaction', B('chainReaction', 'contagion'), B()],
  ['chainReaction', B('chainReaction'), B(null, 'incendiary')],
  ['chainReaction', B('chainReaction', 'contagion'), B(null, 'incendiary')],
];
const isMove = (id) => !!MOVES[id];
const drop = (bd, id) => (bd.move === id ? { ...bd, move: null } : bd.payload === id ? { ...bd, payload: null } : bd);
const nameOf = (bd) => [bd.move && MOVES[bd.move].name, bd.payload && PAYLOADS[bd.payload].name].filter(Boolean).join(' + ') || 'nothing';
const label = (a, b) => `${nameOf(a)} / ${nameOf(b)}`;
const given = (crew, a, b) => { const [f, s] = bestTwo(crew); return crew.map((op, i) => (i === f ? { ...op, build: { ...a } } : i === s ? { ...op, build: { ...b } } : op)); };

/** One fight hands-off; counts the payoffs' own lines. */
function play(args, mix, seed, tag) {
  const b = Fight.buildFight({ ...args, watched: true }, makeRng(seed * 7 + tag));
  MIXES[mix](b, makeRng(seed * 13 + tag));
  const rng = makeRng(seed * 31 + tag);
  const n = { cashHits: 0, cashIn: 0, corrosive: 0, secondWind: 0, chainReaction: 0, blastHits: 0, blastKills: 0 };
  while (!b.end && b.round < 30) {
    for (const l of Fight.playRound(b, rng).lines) {
      if (l.cashed) { n.cashIn += l.cashed; n.cashHits++; }
      else if (l.status === 'exposed' && l.payload === 'corrosive') n.corrosive++;
      else if (l.key === 'refresh') n.secondWind++;
      else if (l.key === 'blast') n.chainReaction++;
      else if (l.key === 'blastHit' || l.key === 'blastCrack') n.blastHits++;
      else if (l.key === 'blastOut') { n.blastHits++; n.blastKills++; }
    }
  }
  if (!b.end) Fight.playFight(b, rng);
  const won = b.end?.result === 'won';
  const downs = b.runners.filter((r) => r.down || r.dead).length;
  return { won, clean: won && downs === 0, downs, dead: b.runners.filter((r) => r.dead).map((r) => r.handle), rounds: b.round, ...n };
}

const acc = {};
const deaths = [];
let played = 0;
const pairs = ROWS.flatMap(([id, a, b]) => [{ id, a, b, key: label(a, b) }, { id, a: drop(a, id), b: drop(b, id), key: label(drop(a, id), drop(b, id)) }]);
const seen = new Set();
sweep: for (const risk of RISKS) for (const mix of Object.keys(MIXES)) for (const p of pairs) {
  const k = `${risk}|${mix}|${p.key}`;
  if (seen.has(k)) continue;
  seen.add(k);
  const t = acc[k] = { n: 0, won: 0, clean: 0, downs: 0, dead: 0, rounds: 0, cashIn: 0, corrosive: 0, secondWind: 0, chainReaction: 0, blastHits: 0, blastKills: 0, cashHits: 0 };
  for (const job of JOBS) for (let c = 0; c < CREWS; c++) {
    const crew = given(crewOf(9000 + c, 4 + (c % 3)), p.a, p.b);
    for (let i = 0; i < FIGHTS; i++) {
      const r = play({ ...job.args, crew, risk }, mix, c * 1000 + i + 1, JOBS.indexOf(job) + 1);
      played++;
      t.n++; t.won += r.won; t.clean += r.clean; t.downs += r.downs; t.dead += r.dead.length > 0; t.rounds += r.rounds;
      for (const x of ['cashHits', 'cashIn', 'corrosive', 'secondWind', 'chainReaction', 'blastHits', 'blastKills']) t[x] += r[x];
      if (r.dead.length && risk !== 'committed') { deaths.push({ risk, mix, build: p.key, job: job.name, c, i, dead: r.dead }); break sweep; }
    }
  }
}

const out = [];
const L = (s = '') => out.push(s);
const P = (x) => `${Math.round(x * 100)}%`;
const D = (x) => `${x >= 0 ? '+' : ''}${Math.round(x * 100)}`;
L(`# Combo batch 1: the payoffs beside what they read (${DATE})`);
L();
L(`\`node scripts/sim-payoffs.mjs ${CREWS} ${FIGHTS} ${DATE}\`. Real fight code, hands-off. Measurement only. Pieces: \`drafts/PROPOSAL-combo-batch-1.md\`.`);
L();
L(`- Each row is build A on the best combat runner and build B on the next best; its control is the same crew with the payoff taken off. Crews, jobs and mixes as \`scripts/sim-combos.mjs\`: ${CREWS} crews, ${FIGHTS} fights a crew a job, ${JOBS.length} jobs, ${Object.keys(MIXES).length} mixes, cautious, steady and committed. ${played} fights.`);
L(`- **Fires** is the payoff's own count a fight: Cash In, statuses cashed; Corrosive, bodies exposed; Second Wind, moves given back; Chain Reaction, bursts (then the bodies the burst reached and dropped).`);
L(`- Flags: a clean-win gain over the control above ${Math.round(FAR * 100)} points, or a loss beyond ${Math.round(WORSE * 100)}.`);
L();
if (deaths.length) {
  L('## STOPPED: a death on cautious or steady');
  L();
  for (const d of deaths) L(`- ${d.risk}, ${d.mix}, **${d.build}**, ${d.job}, crew ${d.c}, fight ${d.i}: ${d.dead.join(', ')}`);
  writeFileSync(OUT, out.join('\n') + '\n'); console.log(out.join('\n')); process.exit(2);
}
const flags = [];
const fires = (t, id) => (id === 'cashIn' || id === 'cashInPlain' ? `${(t.cashHits / t.n).toFixed(2)} hits, ${(t.cashIn / t.n).toFixed(2)} statuses` : id === 'chainReaction' ? `${(t.chainReaction / t.n).toFixed(2)} (${(t.blastHits / t.n).toFixed(2)} reached, ${(t.blastKills / t.n).toFixed(2)} dropped)` : (t[id] / t.n).toFixed(2));
for (const risk of SHOWN) {
  L(`## ${risk}`);
  L();
  L(`| Payoff | Row (A / B) | ${Object.keys(MIXES).map((m) => `${m}: clean (vs control)`).join(' | ')} | Fires a fight (all mixes) |`);
  L(`| --- | --- | ${Object.keys(MIXES).map(() => '---').join(' | ')} | --- |`);
  for (const [id, a, b] of ROWS) {
    const key = label(a, b); const ctl = label(drop(a, id), drop(b, id));
    const cells = Object.keys(MIXES).map((mix) => {
      const t = acc[`${risk}|${mix}|${key}`]; const c = acc[`${risk}|${mix}|${ctl}`];
      const d = t.clean / t.n - c.clean / c.n;
      if (d > FAR) flags.push(`FAR STRONGER: **${key}** on ${mix}, ${risk}: ${P(t.clean / t.n)} against ${P(c.clean / c.n)} without ${(MOVES[id] ?? PAYLOADS[id]).name}.`);
      if (d < -WORSE) flags.push(`WORSE: **${key}** on ${mix}, ${risk}: ${P(t.clean / t.n)} against ${P(c.clean / c.n)} without ${(MOVES[id] ?? PAYLOADS[id]).name}.`);
      return `${P(t.clean / t.n)} (${D(d)})`;
    });
    const all = Object.keys(MIXES).map((mix) => acc[`${risk}|${mix}|${key}`]);
    const sum = all.reduce((s, t) => { for (const x of Object.keys(t)) s[x] = (s[x] ?? 0) + t[x]; return s; }, {});
    L(`| ${(MOVES[id] ?? PAYLOADS[id]).name} | ${key} | ${cells.join(' | ')} | ${fires(sum, id)} |`);
  }
  L();
  const deadRows = Object.entries(acc).filter(([k, t]) => k.startsWith(`${risk}|`) && t.dead).map(([k, t]) => `${k.split('|').slice(1).join(', ')}: ${P(t.dead / t.n)}`);
  if (risk === 'committed') L(`Committed fights with a death: ${deadRows.length ? deadRows.length + ' rows with any; the highest ' + deadRows.sort((x, y) => parseFloat(y.split(': ')[1]) - parseFloat(x.split(': ')[1]))[0] : 'none'}.`);
  L();
}
L('## Flags');
L();
if (!flags.length) L('None.');
else for (const f of flags) L(`- ${f}`);
L();
L('Deaths on cautious or steady: **none**.');
writeFileSync(OUT, out.join('\n') + '\n');
console.log(out.join('\n'));
