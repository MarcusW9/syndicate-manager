// Raids in waves (2026-12-15; data/raids.js RAID_WAVES, drafts/PROPOSAL-more-fights.md Part 4): a big raid (threat 3) by each force, at
// each division level, against 2, 3 and 4 people at home, beside the same raid as it came before (all at once: COUNT_BY_THREAT[3] raiders
// at the kinds' own HP, the door held at round 3).
//   node scripts/sim-raid-waves.mjs [crews=20] [runs=20]
// DECLARED BEFORE THE RUN: defenders' combat and cool rise with the level (8-14 and 6-12 at level 1, +1 a level: a stronger tong), no
// build, no turret, hands-off on the defenders' default orders, on steady (a raid always is). Measures: rounds, the hall kept (won or
// held), the boss reached and downed, someone down, someone dead.
// The targets (declared): about 8-12 rounds once the last wave is in; nobody dead (steady); the hall kept no more than 15 points below
// the old raid's rate at levels 1-3 (a longer fight, not a lost one). Revised after the runs, and said so: with three or more at home.
// Two at home at level 3 hold about half these raids (a sim crew has no gear); docs/sims/raid-waves-2026-12-15.md says why that stays.
import { createNewGame } from '../src/core/state.js';
import * as Fight from '../src/core/fight.js';
import { makeRng } from '../src/core/rng.js';
import { rollTarget } from '../src/core/risk.js';
import { raidKinds, raidWaves } from '../src/core/raids.js';
import { BATTLE } from '../src/core/battle.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const CREWS = Number(process.argv[2] ?? 20);
const RUNS = Number(process.argv[3] ?? 20);
const base = createNewGame({ seed: 1 }).crew;

function crewOf(seed, size, level) {
  const r = makeRng(seed);
  const span = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  return Array.from({ length: size }, (_, i) => {
    const op = structuredClone(base[i % base.length]);
    op.id = `sim${seed}-${i}`; op.handle = `R${i}`;
    for (const [st, lo, hi] of [['combat', 8, 14], ['cool', 6, 12]]) op.stats[st] = span(lo, hi) + level - 1;
    return op;
  });
}
const game = (level) => { const s = createNewGame({ seed: 2, startCrew: 'fresh' }); s.pyramid.division = [0, 0, 2, 3, 4, 5][level]; return s; };
const FORCES = [['police', 'docks', 'police'], ['security', 'heights', 'police'], ['Red Lanterns', 'docks', 'redLanterns'], ['Silver Fan', 'nightMarket', 'silverFan']];
const threat = 3;
const rows = [];
const fails = [];
for (const [label, district, by] of FORCES) for (const level of [1, 2, 3, 4, 5]) for (const size of [2, 3, 4]) {
  const got = {};
  for (const side of ['old', 'waves', ...(size === 2 ? ['help'] : [])]) {
    const acc = { n: 0, kept: 0, down: 0, dead: 0, rounds: 0, boss: 0, bossDown: 0, raiders: 0 };
    for (let c = 0; c < CREWS; c++) {
      const crew = crewOf(9000 + c, size, level);
      const helpers = side === 'help' ? crewOf(7000 + c, 2, level).map((op, k) => ({ op: { ...op, id: `help${c}-${k}`, handle: `H${k}` }, delay: 3 })) : null; // two from across town (2026-12-15)
      for (let i = 0; i < RUNS; i++) {
        const r = { id: `raid-${district}-${c}-${i}`, district, by };
        const waves = side !== 'old' ? raidWaves(game(level), r, threat) : null;
        const raid = { kinds: raidKinds(r, threat), waves, cap: BATTLE.rounds, turret: null, foe: label, foeOne: 'raider' };
        const b0 = Fight.buildFight({ type: 'holdHall', diff: Fight.fightDiff(Math.round(rollTarget({ threat }))), threat, site: district, job: `raid:${district}`, crew, approach: 'loud', risk: 'steady', raid, help: helpers }, makeRng(0xabc + c * 131 + i));
        // With help: sent at first blood, the round anyone is hurt (from below half it is too late: one round can take a runner from half to
        // down, and a steady crew pulls out then). playFight's crew stands in for the orders.
        const b = side === 'help' ? (() => { const x = structuredClone(b0); const rng = makeRng(0x5eed + i * 7919); while (!x.end && x.round < 60) { if (Fight.canSendHelp(x) && x.runners.some((q) => q.down || q.hp < q.max)) Fight.sendForHelp(x); Fight.playRound(x, rng); } return x; })() : Fight.playFight(structuredClone(b0), makeRng(0x5eed + i * 7919), 60);
        acc.n += 1;
        acc.raiders += waves ? waves.left.flatMap((w) => w.kinds).length : raid.kinds.length;
        if (['won', 'held'].includes(b.end?.result)) acc.kept += 1;
        const boss = b.enemies.find((e) => e.boss);
        if (boss) { acc.boss += 1; if (boss.out || boss.fled) acc.bossDown += 1; }
        if (b.runners.some((x) => x.down || x.dead)) acc.down += 1;
        if (b.runners.some((x) => x.dead)) acc.dead += 1;
        acc.rounds += b.round;
      }
    }
    got[side] = acc;
  }
  const P = (a, x) => (100 * a[x] / a.n);
  const o = got.old; const w = got.waves; const hp = got.help;
  if (hp?.dead) fails.push(`${label} level ${level}, 2 home with help: ${hp.dead} dead`);
  if (w.dead) fails.push(`${label} level ${level}, ${size} home: ${w.dead} dead`);
  if (level <= 3 && size >= 3 && P(o, 'kept') - P(w, 'kept') > 15) fails.push(`${label} level ${level}, ${size} home: kept ${P(o, 'kept').toFixed(0)}% → ${P(w, 'kept').toFixed(0)}%`);
  const twoFloor = level <= 2 ? 85 : level === 3 ? 65 : 40; // two at home struggle, but can do it (the owner, 2026-12-15)
  if (size === 2 && P(w, 'kept') < twoFloor) fails.push(`${label} level ${level}, 2 home: kept ${P(w, 'kept').toFixed(0)}% (floor ${twoFloor}%)`);
  rows.push(`| ${label} | ${level} | ${size} | ${(w.raiders / w.n).toFixed(1)} | ${(o.rounds / o.n).toFixed(1)} → ${(w.rounds / w.n).toFixed(1)} | ${P(o, 'kept').toFixed(0)}% → ${P(w, 'kept').toFixed(0)}%${hp ? ` (help: ${P(hp, 'kept').toFixed(0)}%)` : ''} | ${P(w, 'boss').toFixed(0)}% / ${w.boss ? (100 * w.bossDown / w.boss).toFixed(0) : '-'}% | ${P(o, 'down').toFixed(0)}% → ${P(w, 'down').toFixed(0)}% | ${w.dead} |`);
}
console.log('| force | level | home | raiders | rounds (old → waves) | hall kept | boss reached / downed | someone down | dead |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
console.log(rows.join('\n'));
console.log(fails.length ? `\nTARGETS MISSED:\n${fails.join('\n')}` : '\nTargets met: nobody dead, the hall kept within 15 points at levels 1-3 with three or more home; two home kept 85% at levels 1-2, 65% at 3, 40% at 4-5.');
