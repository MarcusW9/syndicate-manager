// Cash In as a move, the two fixes (2026-12-13; drafts/PROPOSAL-combo-batch-1.md, after docs/sims/cashin-move-2026-12-13.md found the move fires in
// under 10% of fights with today's appliers). MEASURES ONLY: the variants are registered here and nothing in the game reads them.
//
//   node scripts/sim-rend.mjs [crews=20] [fights a crew a job=30] [date]
//
// The third-best fighter carries one of: nothing; the Cash In move as drafted (fires with two loaded enemies); fix 1 alone (fires with one loaded,
// through the loaded only); fixes 1 and 2 together (fires with one loaded, through the loaded most first and then the nearest, so it always has three
// bodies to go through); the same burst with no setup needed (fires at two enemies up, like Ricochet: does it stand alone?); or Ricochet. The best and
// second-best carry the appliers, as in scripts/sim-cashin-move.mjs (same crews, jobs, mixes and seeds). Stops (exit 2) at a death on cautious or steady.
import { writeFileSync } from 'node:fs';
import { createNewGame } from '../src/core/state.js';
import * as Fight from '../src/core/fight.js';
import { FIGHT_JOBS } from '../src/data/fights.js';
import { MOVES, PAYLOADS } from '../src/data/builds.js';
import { makeRng } from '../src/core/rng.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const CREWS = Number(process.argv[2] ?? 20);
const FIGHTS = Number(process.argv[3] ?? 30);
const DATE = process.argv[4] ?? new Date().toISOString().slice(0, 10);
const OUT = new URL(`../docs/sims/rend-${DATE}.md`, import.meta.url);

PAYLOADS.spotterGroup = { ...PAYLOADS.spotter, id: 'spotterGroup', name: 'Spotter’s Eye (group)', pieces: [...PAYLOADS.spotter.pieces, { when: 'onHit', who: 'group', what: { apply: 'marked' } }, { when: 'onCrack', who: 'group', what: { apply: 'marked' } }] };
const cashPay = MOVES.cashInMove.pieces[1]; // onLand: 10 HP a status, in the burst only
MOVES.fix12 = { ...MOVES.cashInMove, id: 'fix12', name: 'Fixes 1+2', pieces: [{ when: 'onAttack', if: { loaded: 1 }, who: 'loadedFirst', what: 'burst' }, cashPay] };
MOVES.rendPlain = { ...MOVES.rend, id: 'rendPlain', name: 'Rend (plain)', pieces: [MOVES.rend.pieces[0]] };
MOVES.rend3 = { ...MOVES.rend, id: 'rend3', name: 'Rend x3', uses: 3 };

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
const SETUPS = [
  { name: 'Incendiary (one applier)', a: B(null, 'incendiary'), b: B() },
  { name: 'Incendiary + Spotter’s Eye (two)', a: B(null, 'incendiary'), b: B(null, 'spotter') },
  { name: 'Contagion + Incendiary (two)', a: B(null, 'contagion'), b: B(null, 'incendiary') },
  { name: 'Incendiary + Spotter’s Eye, group (two)', a: B(null, 'incendiary'), b: B(null, 'spotterGroup') },
  { name: 'Spotter’s Eye, group (one)', a: B(null, 'spotterGroup'), b: B() },
  { name: 'Carrier also applies (Incendiary on the Rend runner)', a: B(), b: B(), self: true },
];
const THIRD = {
  none: B(),
  Rend: B('rend'),
  'Rend (no bonus)': B('rendPlain'),
  'Rend x3': B('rend3'),
  'Cash In fixes 1+2': B('fix12'),
  Ricochet: B('ricochet'),
};
const given = (crew, su, third) => {
  const [f, s, t] = bestN(crew, 3);
  if (su.self) return crew.map((op, i) => (i === t && (third.move || third.payload) ? { ...op, build: { ...third, payload: 'incendiary' } } : op));
  return crew.map((op, i) => (i === f ? { ...op, build: { ...su.a } } : i === s && (su.b.move || su.b.payload) ? { ...op, build: { ...su.b } } : i === t && (third.move || third.payload) ? { ...op, build: { ...third } } : op));
};

function play(args, mix, seed, tag, tag2) {
  const b = Fight.buildFight({ ...args, watched: true }, makeRng(seed * 7 + tag));
  MIXES[mix](b, makeRng(seed * 13 + tag));
  const rng = makeRng(seed * 31 + tag);
  const n = { strikes: 0, sts: 0, fired: 0, rochet: 0 };
  
  while (!b.end && b.round < 30) {
    for (const l of Fight.playRound(b, rng).lines) {
      if (l.rend || (l.burst && /^cash/.test(l.key))) n.strikes++;
      if (l.burst && /^bounce/.test(l.key)) n.rochet++;
      if (l.cashed) n.sts += l.cashed;
    }
  }
  if (!b.end) Fight.playFight(b, rng);
  const won = b.end?.result === 'won';
  const downs = b.runners.filter((r) => r.down || r.dead).length;
  return { won, clean: won && downs === 0, dead: b.runners.some((r) => r.dead), rounds: b.round, strikes: n.strikes, sts: n.sts, fired: n.strikes > 0 ? 1 : 0, rochet: n.rochet > 0 ? 1 : 0 };
}

const KEYS = ['clean', 'won', 'dead', 'rounds', 'strikes', 'sts', 'fired', 'rochet'];
const acc = {};
const deaths = [];
let played = 0;
sweep: for (const risk of RISKS) for (const mix of Object.keys(MIXES)) for (const su of SETUPS) for (const third of Object.keys(THIRD)) {
  const t = acc[`${risk}|${mix}|${su.name}|${third}`] = { n: 0, ...Object.fromEntries(KEYS.map((k) => [k, 0])) };
  for (const job of JOBS) for (let c = 0; c < CREWS; c++) {
    const crew = given(crewOf(9000 + c, 4 + (c % 3)), su, THIRD[third]);
    for (let i = 0; i < FIGHTS; i++) {
      const r = play({ ...job.args, crew, risk }, mix, c * 1000 + i + 1, JOBS.indexOf(job) + 1, third);
      played++; t.n++;
      for (const k of KEYS) t[k] += +r[k];
      if (r.dead && risk !== 'committed') { deaths.push({ risk, mix, setup: su.name, third, job: job.name, c, i }); break sweep; }
    }
  }
}

const out = [];
const L = (s = '') => out.push(s);
const P = (x) => `${Math.round(x * 100)}%`;
L(`# Rend: a free hit when a status lands (${DATE})`);
L();
L(`\`node scripts/sim-rend.mjs ${CREWS} ${FIGHTS} ${DATE}\`. Real fight code, hands-off. Measurement only. ${played} fights. Why: the user's idea, a free extra hit that waits for a status to land (design log 2026-12-13).`);
L();
L('- **Rend**: twice a fight, when anyone on the crew puts a status on an enemy, the carrier takes a free shot at it (once a round, a close fighter only if in reach), hitting 10 HP more per status on it (cap 30). **No bonus** drops the bonus; **x3** gives three uses. **Cash In fixes 1+2** is the burst version from sim-cashin-fixes. The last setup puts Incendiary on the Rend carrier itself.');
L(`- **The third piece**, on the third-best fighter: ${Object.keys(THIRD).join(', ')}. ${CREWS} crews, ${FIGHTS} fights a crew a job, ${JOBS.length} jobs, ${Object.keys(MIXES).length} mixes. Group-marking Spotter's Eye is also registered here only.`);
L();
if (deaths.length) {
  L('## STOPPED: a death on cautious or steady'); L();
  for (const d of deaths) L(`- ${d.risk}, ${d.mix}, ${d.setup}, third ${d.third}, ${d.job}, crew ${d.c}, fight ${d.i}`);
  writeFileSync(OUT, out.join('\n') + '\n'); console.log(out.join('\n')); process.exit(2);
}
const sum = (risk, su, third, mixes = Object.keys(MIXES)) => mixes.reduce((s, mix) => { const t = acc[`${risk}|${mix}|${su.name}|${third}`]; for (const k of Object.keys(t)) s[k] = (s[k] ?? 0) + t[k]; return s; }, {});
for (const risk of SHOWN) {
  L(`## ${risk}: clean wins by mix (${Object.keys(THIRD).join(' → ')})`);
  L();
  L(`| Crew | ${Object.keys(MIXES).join(' | ')} |`);
  L(`| --- | ${Object.keys(MIXES).map(() => '---').join(' | ')} |`);
  for (const su of SETUPS) L(`| ${su.name} | ${Object.keys(MIXES).map((mix) => Object.keys(THIRD).map((th) => { const t = acc[`${risk}|${mix}|${su.name}|${th}`]; return Math.round((t.clean / t.n) * 100); }).join(' → ')).join(' | ')} |`);
  L();
}
L('## How often the move fires, and what it does (every mix)');
L();
L('| Risk | Crew | Third piece | Clean win | Fights where it fired | Strikes a fight | Statuses cashed a fight | A death in a fight |');
L('| --- | --- | --- | --- | --- | --- | --- | --- |');
for (const risk of SHOWN) for (const su of SETUPS) for (const th of Object.keys(THIRD)) {
  const s = sum(risk, su, th);
  const fired = !['none', 'Ricochet'].includes(th) ? P(s.fired / s.n) : th === 'Ricochet' ? `${P(s.rochet / s.n)} (Ricochet)` : '-';
  L(`| ${risk} | ${su.name} | ${th} | ${P(s.clean / s.n)} | ${fired} | ${!['none', 'Ricochet'].includes(th) ? (s.strikes / s.n).toFixed(2) : '-'} | ${th === 'none' || th === 'Ricochet' ? '-' : (s.sts / s.n).toFixed(2)} | ${P(s.dead / s.n)} |`);
}
L();
L('Deaths on cautious or steady: **none**.');
writeFileSync(OUT, out.join('\n') + '\n');
console.log(out.join('\n'));
