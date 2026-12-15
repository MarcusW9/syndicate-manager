// The reserve sweep (2026-12-12; after scripts/sim-cashin-levers.mjs found enemy HP makes fights harder, not longer). MEASURES ONLY.
//
//   node scripts/sim-reserve.mjs [crews=20] [fights a crew a job=30] [date]
//
// A reserve is a fixed pool of extra enemies held back and released as the line thins: whenever two or fewer enemies are up at the start of a
// round and the reserve has bodies left, the next batch (two bodies) is queued on `b.arriving`, so it comes in next round as a new group, approaching
// its first round, as any arrival does (core/fight.js startRound). A fight with a pool left cannot be won by clearing the line (`b.arriving` holds it
// open). The pool is the same kinds as the opening line (the mix's own), so a reserve is "the same crew again", not a stronger one. The reserve
// exists in this sweep only: nothing in the game reads it. Reserve 0 is today's fights.
// Crossed with Cash In none / +10 and the four applier setups of sim-cashin-levers.mjs (same crews, jobs, mixes and seeds). It reports the rounds a
// fight, the enemies faced, the clean win, runners down, a death, and what Cash In did, and stops (exit 2) at a death on cautious or steady.
import { writeFileSync } from 'node:fs';
import { createNewGame } from '../src/core/state.js';
import * as Fight from '../src/core/fight.js';
import { FIGHT_JOBS } from '../src/data/fights.js';
import { makeRng } from '../src/core/rng.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const CREWS = Number(process.argv[2] ?? 20);
const FIGHTS = Number(process.argv[3] ?? 30);
const DATE = process.argv[4] ?? new Date().toISOString().slice(0, 10);
const OUT = new URL(`../docs/sims/reserve-${DATE}.md`, import.meta.url);
const THIN = 2; // the line is thin at this many up or fewer
const BATCH = 2; // a batch of this many bodies
const RESERVES = [0, 2, 4];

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
  { name: 'Ricochet + Incendiary, Pinning Shot (two)', a: B('ricochet', 'incendiary'), b: B('pinningShot') },
];
const CASH = { none: null, '+10': 'cashIn' };
const given = (crew, a, b, cash) => {
  const [f, s, t] = bestN(crew, 3);
  return crew.map((op, i) => (i === f ? { ...op, build: { ...a } } : i === s && (b.move || b.payload) ? { ...op, build: { ...b } } : i === t && cash ? { ...op, build: { move: null, payload: cash } } : op));
};

function play(args, mix, seed, tag, reserve) {
  const b = Fight.buildFight({ ...args, watched: true }, makeRng(seed * 7 + tag));
  MIXES[mix](b, makeRng(seed * 13 + tag));
  const rng = makeRng(seed * 31 + tag);
  const kinds = b.enemies.map((e) => e.kind);
  let left = reserve; let released = 0; let hits = 0; let sts = 0;
  while (!b.end && b.round < 30) {
    if (left > 0 && Fight.enemiesUp(b).length <= THIN) {
      const n = Math.min(BATCH, left);
      for (let i = 0; i < n; i++) b.arriving.push(kinds[(reserve - left + i) % kinds.length]);
      left -= n; released++;
    }
    for (const l of Fight.playRound(b, rng).lines) if (l.cashed) { hits++; sts += l.cashed; }
  }
  if (!b.end) Fight.playFight(b, rng);
  const won = b.end?.result === 'won';
  const downs = b.runners.filter((r) => r.down || r.dead).length;
  return { won, clean: won && downs === 0, downs, dead: b.runners.some((r) => r.dead), rounds: b.round, faced: b.enemies.length, killed: b.enemies.filter((e) => e.out).length, released, hits, sts };
}

const acc = {};
const deaths = [];
let played = 0;
sweep: for (const risk of RISKS) for (const mix of Object.keys(MIXES)) for (const su of SETUPS) for (const cash of Object.keys(CASH)) for (const reserve of RESERVES) {
  const t = acc[`${risk}|${mix}|${su.name}|${cash}|${reserve}`] = { n: 0, clean: 0, won: 0, downs: 0, dead: 0, rounds: 0, faced: 0, killed: 0, released: 0, hits: 0, sts: 0 };
  for (const job of JOBS) for (let c = 0; c < CREWS; c++) {
    const crew = given(crewOf(9000 + c, 4 + (c % 3)), su.a, su.b, CASH[cash]);
    for (let i = 0; i < FIGHTS; i++) {
      const r = play({ ...job.args, crew, risk }, mix, c * 1000 + i + 1, JOBS.indexOf(job) + 1, reserve);
      played++;
      for (const k of ['clean', 'won', 'downs', 'dead', 'rounds', 'faced', 'killed', 'released', 'hits', 'sts']) t[k] += +r[k];
      t.n++;
      if (r.dead && risk !== 'committed') { deaths.push({ risk, mix, setup: su.name, cash, reserve, job: job.name, c, i }); break sweep; }
    }
  }
}

const out = [];
const L = (s = '') => out.push(s);
const P = (x) => `${Math.round(x * 100)}%`;
L(`# The reserve: more enemies as the line thins (${DATE})`);
L();
L(`\`node scripts/sim-reserve.mjs ${CREWS} ${FIGHTS} ${DATE}\`. Real fight code, hands-off. Measurement only: the reserve exists in this sweep only. ${played} fights. Why: the last sweep (\`docs/sims/cashin-levers-2026-12-12.md\`) found enemy HP makes fights harder, not longer.`);
L();
L(`- **The rule:** at the start of a round with ${THIN} or fewer enemies up and bodies left in the reserve, the next batch of ${BATCH} is queued and comes in the next round as a new group, approaching its first round. Reserve 0 is today's fights; 2 is one batch; 4 is two. The bodies are the opening line's own kinds, so it is "the same crew again", not a stronger one.`);
L(`- **Crews:** ${CREWS}, ${FIGHTS} fights a crew a job, ${JOBS.length} jobs, ${Object.keys(MIXES).length} mixes. Cash In is +10 on the third-best fighter.`);
L();
if (deaths.length) {
  L('## STOPPED: a death on cautious or steady'); L();
  for (const d of deaths) L(`- ${d.risk}, ${d.mix}, ${d.setup}, Cash In ${d.cash}, reserve ${d.reserve}, ${d.job}, crew ${d.c}, fight ${d.i}`);
  writeFileSync(OUT, out.join('\n') + '\n'); console.log(out.join('\n')); process.exit(2);
}
const sum = (risk, filter) => Object.entries(acc).filter(([k]) => { const [r, mix, su, cash, res] = k.split('|'); return r === risk && filter({ mix, su, cash, res: +res }); }).reduce((s, [, t]) => { for (const k of Object.keys(t)) s[k] = (s[k] ?? 0) + t[k]; return s; }, {});
L('## What a reserve does to fights (every setup and mix, no Cash In)');
L();
L('| Risk | Reserve | Rounds a fight | Enemies faced | Clean win | Win | Runners down a fight | A death in a fight |');
L('| --- | --- | --- | --- | --- | --- | --- | --- |');
for (const risk of RISKS) for (const res of RESERVES) {
  const s = sum(risk, (x) => x.cash === 'none' && x.res === res);
  L(`| ${risk} | ${res} | ${(s.rounds / s.n).toFixed(1)} | ${(s.faced / s.n).toFixed(1)} | ${P(s.clean / s.n)} | ${P(s.won / s.n)} | ${(s.downs / s.n).toFixed(2)} | ${P(s.dead / s.n)} |`);
}
L();
L('## By enemy mix (steady and committed, no Cash In): clean win, rounds a fight');
L();
L(`| Risk | Mix | ${RESERVES.map((r) => `Reserve ${r}`).join(' | ')} |`);
L(`| --- | --- | ${RESERVES.map(() => '---').join(' | ')} |`);
for (const risk of SHOWN) for (const mix of Object.keys(MIXES)) {
  L(`| ${risk} | ${mix} | ${RESERVES.map((res) => { const s = sum(risk, (x) => x.cash === 'none' && x.res === res && x.mix === mix); return `${P(s.clean / s.n)}, ${(s.rounds / s.n).toFixed(1)} rounds`; }).join(' | ')} |`);
}
L();
L('## Cash In under a reserve (steady and committed)');
L();
L(`| Risk | Appliers | ${RESERVES.map((r) => `Reserve ${r}: clean, none → +10`).join(' | ')} | ${RESERVES.map((r) => `Reserve ${r}: Cash In hits a fight`).join(' | ')} |`);
L(`| --- | --- | ${RESERVES.map(() => '---').join(' | ')} | ${RESERVES.map(() => '---').join(' | ')} |`);
for (const risk of SHOWN) for (const su of SETUPS) {
  const cl = RESERVES.map((res) => { const a = sum(risk, (x) => x.su === su.name && x.cash === 'none' && x.res === res); const c = sum(risk, (x) => x.su === su.name && x.cash === '+10' && x.res === res); return `${P(a.clean / a.n)} → ${P(c.clean / c.n)}`; });
  const hi = RESERVES.map((res) => { const c = sum(risk, (x) => x.su === su.name && x.cash === '+10' && x.res === res); return `${(c.hits / c.n).toFixed(2)} (${c.hits ? (c.sts / c.hits).toFixed(2) : '-'} a hit)`; });
  L(`| ${risk} | ${su.name} | ${cl.join(' | ')} | ${hi.join(' | ')} |`);
}
L();
L('Deaths on cautious or steady: **none**.');
writeFileSync(OUT, out.join('\n') + '\n');
console.log(out.join('\n'));
