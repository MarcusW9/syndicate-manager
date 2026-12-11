// Police variety (2026-12-10; decision log): each job that can draw a riot squad, fought against its patrol offer and its riot
// offer, with no build, Ricochet with the Cytotoxic Vector (which can't touch the spotters) and Ricochet with Surge Rounds.
//   node scripts/sim-police.mjs [crews=30] [runs=40]
// DECLARED BEFORE THE RUN: every job whose opposition lists 'riot', at its own threat and difficulty; crews of 4, 5 and 6
// with combat 11-16, cool 6-14, tech 8-14, medical 6-14 (seeded), first runner a tech, second a medic (as sim-standard-force.mjs);
// each run its own offer (the waves drawn per offer), played hands-off on the crew's default orders at each risk level.
// Measures: enemy HP at the start (plates as 10 HP each), win, someone down, someone dead, rounds. The death rule: dead 0 on cautious and steady.
// The gate (declared): the riot offer within 10 points of the patrol's win rate on steady with no build (a variant, not a harder job).
import { createNewGame } from '../src/core/state.js';
import * as Fight from '../src/core/fight.js';
import { templateById } from '../src/core/jobs.js';
import { withBuild } from '../src/core/builds.js';
import { FIGHT_JOBS, FIGHT } from '../src/data/fights.js';
import { makeRng } from '../src/core/rng.js';
import { rollTarget } from '../src/core/risk.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const CREWS = Number(process.argv[2] ?? 30);
const RUNS = Number(process.argv[3] ?? 40);
const JOBS = Object.keys(FIGHT_JOBS).filter((id) => [templateById(id)?.opposition].flat().includes('riot')); // every job that can draw a riot squad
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

const rows = [];
for (const job of JOBS) {
  const tpl = templateById(job);
  for (const force of ['police', 'riot']) for (const build of [null, { move: 'ricochet', payload: 'cytotoxic' }, { move: 'ricochet', payload: 'shortcircuit' }]) for (const risk of ['cautious', 'steady', 'committed']) {
    const acc = { n: 0, win: 0, down: 0, dead: 0, rounds: 0, hp: 0 };
    for (let c = 0; c < CREWS; c++) {
      let crew = crewOf(9000 + c, 4 + (c % 3));
      if (build) crew = withBuild(crew, build);
      for (let i = 0; i < RUNS; i++) {
        const args = { type: FIGHT_JOBS[job], diff: Fight.fightDiff(Math.round(rollTarget(tpl))), threat: tpl.threat, site: tpl.district, opposition: force, job, waveKey: `offer-${c}-${i}`, crew, approach: 'loud', risk };
        const b0 = Fight.buildFight(args, makeRng(0xabc + c * 131 + i));
        const b = Fight.playFight(structuredClone(b0), makeRng(0x5eed + i * 7919));
        acc.n += 1; acc.hp += b0.enemies.reduce((t, e) => t + e.hp + e.absorb * FIGHT.plateHp, 0);
        if (b.end?.result === 'won') acc.win += 1;
        if (b.runners.some((r) => r.down || r.dead)) acc.down += 1;
        if (b.runners.some((r) => r.dead)) acc.dead += 1;
        acc.rounds += b.round;
      }
    }
    const P = (x) => `${(100 * x / acc.n).toFixed(0)}%`;
    rows.push(`| ${job} | ${force} | ${build ? `Ricochet + ${build.payload === 'cytotoxic' ? 'Cytotoxic' : 'Surge Rounds'}` : 'none'} | ${risk} | ${(acc.hp / acc.n).toFixed(0)} | ${P(acc.win)} | ${P(acc.down)} | ${P(acc.dead)} | ${(acc.rounds / acc.n).toFixed(1)} |`);
  }
}
console.log('| job | force | build | risk | enemy HP at start | win | someone down | someone dead | rounds |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
console.log(rows.join('\n'));
