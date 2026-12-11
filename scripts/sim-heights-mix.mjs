// Glass Heights' own mix with the drone variety (2026-12-11; decision log): every Heights fight job (with no `opposition` it opens with the
// district's kinds, data/fights.js SITE_ENEMIES.heights; a corporate force draws its leader from them; a drone force brings its own), fought with the old mix (corporate guards and scout drones)
// and the new one (now and then a hound or a gun platform among them).
//   node scripts/sim-heights-mix.mjs [crews=20] [runs=20] [mix, e.g. corp,drone,houndDrone]
// DECLARED BEFORE THE RUN: each such job at its own threat, difficulty, fight type and recipe; crews of 4, 5 and 6 with combat 11-16,
// cool 6-14, tech 8-14, medical 6-14 (seeded), first runner a tech, second a medic (as sim-police.mjs); each run its own offer, played
// hands-off on the crew's default orders, at cautious, steady and committed. Measures: enemy HP at the start (plates as 10 HP each), win,
// someone down, someone dead. The death rule: dead 0 on cautious and steady.
// The gate (declared): on steady, every job's win rate within 10 points of the old mix, and across the jobs within 5; nobody dead on
// cautious or steady.
import { createNewGame } from '../src/core/state.js';
import * as Fight from '../src/core/fight.js';
import { templateById } from '../src/core/jobs.js';
import { FIGHT_JOBS, FIGHT, SITE_ENEMIES } from '../src/data/fights.js';
import { makeRng } from '../src/core/rng.js';
import { rollTarget } from '../src/core/risk.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const CREWS = Number(process.argv[2] ?? 20);
const RUNS = Number(process.argv[3] ?? 20);
const OLD = ['corp', 'drone'];
const NEW = process.argv[4] ? process.argv[4].split(',') : [...SITE_ENEMIES.heights]; // a candidate mix to try, else the one in data/fights.js
const JOBS = Object.keys(FIGHT_JOBS).filter((id) => templateById(id)?.district === 'heights');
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
const fails = [];
const sum = { old: [0, 0], new: [0, 0] };
for (const job of JOBS) {
  const tpl = templateById(job);
  for (const risk of ['cautious', 'steady', 'committed']) {
    const got = {};
    for (const [side, mix] of [['old', OLD], ['new', NEW]]) {
      SITE_ENEMIES.heights = mix;
      const acc = { n: 0, win: 0, down: 0, dead: 0, hp: 0 };
      for (let c = 0; c < CREWS; c++) {
        const crew = crewOf(9000 + c, 4 + (c % 3));
        for (let i = 0; i < RUNS; i++) {
          const args = { type: FIGHT_JOBS[job], diff: Fight.fightDiff(Math.round(rollTarget(tpl))), threat: tpl.threat, site: 'heights', opposition: tpl.opposition ?? null, job, waveKey: `offer-${c}-${i}`, crew, approach: 'loud', risk };
          const b0 = Fight.buildFight(args, makeRng(0xabc + c * 131 + i));
          const b = Fight.playFight(structuredClone(b0), makeRng(0x5eed + i * 7919));
          acc.n += 1; acc.hp += b0.enemies.reduce((t, e) => t + e.hp + e.absorb * FIGHT.plateHp, 0);
          if (b.end?.result === 'won') acc.win += 1;
          if (b.runners.some((r) => r.down || r.dead)) acc.down += 1;
          if (b.runners.some((r) => r.dead)) acc.dead += 1;
        }
      }
      got[side] = acc;
      if (risk === 'steady') { sum[side][0] += acc.win; sum[side][1] += acc.n; }
    }
    SITE_ENEMIES.heights = NEW;
    const P = (a, x) => 100 * a[x] / a.n;
    const d = P(got.new, 'win') - P(got.old, 'win');
    if (risk === 'steady' && Math.abs(d) > 10) fails.push(`${job}: ${d.toFixed(0)} points on steady`);
    if (risk !== 'committed' && got.new.dead) fails.push(`${job}: ${got.new.dead} dead on ${risk}`);
    rows.push(`| ${job} | ${tpl.threat} | ${FIGHT_JOBS[job]} | ${risk} | ${(got.old.hp / got.old.n).toFixed(0)} → ${(got.new.hp / got.new.n).toFixed(0)} | ${P(got.old, 'win').toFixed(0)}% → ${P(got.new, 'win').toFixed(0)}% | ${P(got.old, 'down').toFixed(0)}% → ${P(got.new, 'down').toFixed(0)}% | ${P(got.old, 'dead').toFixed(1)}% → ${P(got.new, 'dead').toFixed(1)}% |`);
  }
}
const all = (s) => 100 * sum[s][0] / sum[s][1];
if (Math.abs(all('new') - all('old')) > 5) fails.push(`across the jobs: ${(all('new') - all('old')).toFixed(1)} points on steady`);
console.log(`Old mix: ${OLD.join(', ')}. New mix: ${NEW.join(', ')}. ${JOBS.length} jobs.\n`);
console.log('| job | threat | fight | risk | enemy HP at start | win | someone down | someone dead |\n| --- | --- | --- | --- | --- | --- | --- | --- |');
console.log(rows.join('\n'));
console.log(`\nAcross the jobs on steady: ${all('old').toFixed(1)}% → ${all('new').toFixed(1)}%.`);
console.log(fails.length ? `\nGATE FAILS:\n${fails.join('\n')}` : '\nGate: every job within 10 points on steady, the jobs together within 5, nobody dead on cautious or steady.');
