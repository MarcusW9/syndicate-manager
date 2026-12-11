// Police raids with the police variety (2026-12-11; decision log): a raid on a hall fought by whoever is home, before (every raider a
// patrol officer) and after (data/raids.js RAID_FORCE: a riot officer leads from threat 3, and half those raids, by the raid's id, put a
// spotter up in place of an officer; Glass Heights' raids are corporate security).
//   node scripts/sim-raids.mjs [crews=40] [runs=40]
// DECLARED BEFORE THE RUN: police raids at threat 1-5 (heat 7, 8, 9, 10, and 10 with a getaway that led them home), defended by 1, 2
// and 3 residents (combat 8-14, cool 6-12, seeded; no build), with no turret and with the hall's turret; played hands-off on
// the defenders' default orders, on steady (a raid always is). Measures: raiders' HP at the start (plates as 10 HP each), the hall
// kept (won or held at the round cap), someone down, someone dead, rounds. The death rule: dead 0 (steady).
// The gate (declared): at every threat and crew size, the hall kept within 10 points of before across raids (a different force, not a
// harder raid), and nobody dead. Also shown: the riot squad's and the spotter's raids apart, for one defender (each draw is a variant).
import { createNewGame } from '../src/core/state.js';
import * as Fight from '../src/core/fight.js';
import { FIGHT, COUNT_BY_THREAT } from '../src/data/fights.js';
import { TURRET } from '../src/data/hallBuild.js';
import { makeRng } from '../src/core/rng.js';
import { rollTarget } from '../src/core/risk.js';
import { raidKinds } from '../src/core/raids.js';
import { BATTLE } from '../src/core/battle.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const CREWS = Number(process.argv[2] ?? 40);
const RUNS = Number(process.argv[3] ?? 40);
const base = createNewGame({ seed: 1 }).crew;

function crewOf(seed, size) {
  const r = makeRng(seed);
  const span = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  return Array.from({ length: size }, (_, i) => {
    const op = structuredClone(base[i % base.length]);
    op.id = `sim${seed}-${i}`; op.handle = `R${i}`;
    for (const [st, lo, hi] of [['combat', 8, 14], ['cool', 6, 12]]) op.stats[st] = span(lo, hi);
    return op;
  });
}

const kindsFor = (side, district, threat, id) => (side === 'before'
  ? Array(COUNT_BY_THREAT[Math.min(5, threat)]).fill('police')
  : raidKinds({ id, district, by: 'police' }, threat));

const rows = [];
const fails = [];
for (const district of ['docks', 'heights']) for (const threat of [1, 2, 3, 4, 5]) for (const size of [1, 2, 3]) for (const turret of [false, true]) {
  const got = {};
  for (const side of ['before', 'after']) {
    const acc = { n: 0, kept: 0, down: 0, dead: 0, rounds: 0, hp: 0, spot: [0, 0], riot: [0, 0] };
    for (let c = 0; c < CREWS; c++) {
      const crew = crewOf(7000 + c, size);
      for (let i = 0; i < RUNS; i++) {
        const kinds = kindsFor(side, district, threat, `raid-${district}-${c}-${i}`);
        const raid = { kinds, cap: BATTLE.rounds, turret: turret ? { at: [180, 200], aim: TURRET.aim, damage: TURRET.damage, left: TURRET.shots } : null, foe: 'the police', foeOne: 'officer' };
        const b0 = Fight.buildFight({ type: 'holdHall', diff: Fight.fightDiff(Math.round(rollTarget({ threat }))), threat, site: district, job: `raid:${district}`, crew, approach: 'loud', risk: 'steady', raid }, makeRng(0xabc + c * 131 + i));
        const b = Fight.playFight(structuredClone(b0), makeRng(0x5eed + i * 7919));
        acc.n += 1; acc.hp += b0.enemies.reduce((t, e) => t + e.hp + e.absorb * FIGHT.plateHp, 0);
        const kept = ['won', 'held'].includes(b.end?.result);
        if (kept) acc.kept += 1;
        if (kinds.includes('policeDrone')) { acc.spot[0] += 1; acc.spot[1] += kept; } else if (kinds.includes('riotPolice')) { acc.riot[0] += 1; acc.riot[1] += kept; }
        if (b.runners.some((r) => r.down || r.dead)) acc.down += 1;
        if (b.runners.some((r) => r.dead)) acc.dead += 1;
        acc.rounds += b.round;
      }
    }
    got[side] = acc;
  }
  const P = (a, x) => (100 * a[x] / a.n);
  const d = P(got.after, 'kept') - P(got.before, 'kept');
  if (Math.abs(d) > 10 || got.after.dead) fails.push(`${district} threat ${threat}, ${size} home${turret ? ', turret' : ''}: ${d.toFixed(0)} points, ${got.after.dead} dead`);
  if (district === 'heights' && threat < 3) continue; // Heights' low raids: the same count of one-plate bodies, shown once below
  const split = got.after.spot[0] ? ` (riot squad ${(100 * got.after.riot[1] / got.after.riot[0]).toFixed(0)}%, with a spotter ${(100 * got.after.spot[1] / got.after.spot[0]).toFixed(0)}%)` : '';
  const now = district === 'heights' ? 'corporate security' : threat >= 3 ? 'a riot officer leads; half put a spotter up' : 'patrol officers';
  rows.push(`| ${district} | ${threat} | ${size} | ${turret ? 'yes' : 'no'} | ${now} | ${(got.before.hp / got.before.n).toFixed(0)} → ${(got.after.hp / got.after.n).toFixed(0)} | ${P(got.before, 'kept').toFixed(0)}% → ${P(got.after, 'kept').toFixed(0)}%${split} | ${P(got.before, 'down').toFixed(0)}% → ${P(got.after, 'down').toFixed(0)}% | ${got.after.dead} | ${(got.after.rounds / got.after.n).toFixed(1)} |`);
}
console.log('| district | threat | home | turret | raiders now | raiders\' HP at start | hall kept | someone down | dead (after) | rounds |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
console.log(rows.join('\n'));
console.log(fails.length ? `\nGATE FAILS:\n${fails.join('\n')}` : '\nGate: every row within 10 points, nobody dead.');
