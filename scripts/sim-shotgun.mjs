// The shotgun's cone, measured (2026-12-16; FIGHT.shotgun in data/fights.js, docs/BATTLES.md "The shotgun's cone").
//   node scripts/sim-shotgun.mjs [fights per row=200]
// DECLARED BEFORE THE RUN: engine-2 holdYard fights on the Docks warehouse map (core/fight.js and core/fightmap.js, real code; the spots a
// run stands on, stageSpots), a crew of three (Marksmanship 12, endurance 12), threat 2 to 5, loud and stealth, each risk level, the same
// seeds for every line-up. The first runner carries the line-up's weapon (Standard); the other two carry sidearms. Line-ups:
//   sidearm           the first runner with a sidearm too: the baseline
//   assault           an assault rifle (shooting only; Suppress off)
//   shotgun, cover    the shotgun, told to fire from cover every round (setStepCall 'cover')
//   shotgun           the shotgun on the runner's own call, a round moving up before the shot (the rule as first confirmed; moveAndFire off)
//   + Slug, + Knocked Back, + Both Barrels, + all three   the game's shotgun (move and fire) with its pieces (2026-12-17)
//   plated: shotgun, plated: + Slug   the same, every enemy starting the fight given a plate (Slug fires only at one)
// Measures per line-up: fights won, rounds, HP lost per runner, runners downed, deaths per 100 fights, the first runner's damage dealt per
// fight, bodies a blast takes, and the share of their shotgun rounds spent stepping out or fired from the stand.
// The cone is about right if a shotgun beats a sidearm and the assault rifle on damage up close without making deaths rarer than the
// rifle's by much at threat 2 (a weak group), and stepping out costs HP lost on steady and committed but never a death on cautious or steady.
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { FIGHT } from '../src/data/fights.js';
import { rollTarget } from '../src/core/risk.js';
import { stageSpots, stageNeed } from '../src/core/fightmap.js';
import { pickSite } from '../src/data/sites.js';

const N = Number(process.argv[2] ?? 200);
const LINEUPS = { sidearm: { weapon: 'pistol' }, assault: { weapon: 'assault' }, 'shotgun, cover': { weapon: 'shotgun', call: 'cover' }, shotgun: { weapon: 'shotgun', set: { moveAndFire: false } },
  // The two switches (FIGHT.shotgun), each alone and together: committed wants a group of three too; moving up and firing in one round.
  'shotgun, group 3': { weapon: 'shotgun', set: { committedGroup: 3, moveAndFire: false } }, 'shotgun, move+fire (the game)': { weapon: 'shotgun', set: { moveAndFire: true } },
  'shotgun, both': { weapon: 'shotgun', set: { committedGroup: 3, moveAndFire: true } },
  // The pieces (2026-12-17; data/builds.js): the game's shotgun with each piece, and all three (the first runner's build).
  '+ Slug': { weapon: 'shotgun', moves: ['slug'] }, '+ Knocked Back': { weapon: 'shotgun', moves: ['knockedBack'] }, '+ Both Barrels': { weapon: 'shotgun', moves: ['bothBarrels'] },
  '+ all three': { weapon: 'shotgun', moves: ['slug', 'knockedBack', 'bothBarrels'] },
  // Slug wants plates: every enemy that starts the fight given one (this map's guards have none at these threats).
  'plated: shotgun': { weapon: 'shotgun', plate: true }, 'plated: + Slug': { weapon: 'shotgun', plate: true, moves: ['slug'] } };
// argv[3]: only these line-ups (names split by |), e.g. "shotgun, move+fire (the game)|+ all three".
const ONLY = process.argv[3] ? new Set(process.argv[3].split('|').map((x) => x.trim())) : null;
const sgWas = { ...FIGHT.shotgun };
const was = { ...FIGHT.suppress };
const pct = (n, d) => `${d ? Math.round((n / d) * 100) : 0}%`;

function crew(seed, weapon) {
  const ops = createNewGame({ seed }).crew.slice(0, 3);
  ops.forEach((op, k) => {
    Object.assign(op.stats, { endurance: 12, agility: 10, speed: 10, marksmanship: 12, combat: 10, closeCombat: 7, cool: 10 });
    op.gear = { armour: null, implants: [], bag: [{ item: { uid: `w-${op.id}`, type: k === 0 ? weapon : 'pistol', tier: 'standard' }, x: 0, y: 0 }] };
    op.condition = { injury: null };
  });
  return ops;
}

function fight(i, { threat, approach, risk }, L) {
  Object.assign(FIGHT.shotgun, sgWas, L.set ?? {});
  const diff = F.fightDiff(Math.round(rollTarget({ threat })));
  const spots = stageSpots(pickSite('docks', `sim-${i}`, 'warehouse'), 'inside', stageNeed(3));
  const b = F.buildFight({ type: 'holdYard', diff, threat, site: 'docks', crew: crew(i, L.weapon), approach, risk, spots }, makeRng(1000 + i));
  const rng = makeRng(5000 + i);
  const me = b.runners[0].id;
  if (L.moves) b.runners[0].build = { moves: L.moves };
  if (L.plate) for (const e of b.enemies) e.absorb = Math.max(1, e.absorb);
  if (L.call) F.setStepCall(b, me, L.call);
  const t = { dealt: 0, blasts: 0, bodies: 0, out: 0, rounds: 0 };
  while (!b.end && b.round < 30) {
    if (!b.drawn) F.startRound(b, rng);
    if (b.end) break;
    const r = F.playRound(b, rng);
    const mine = r.actions.find((a) => a.opId === me);
    if (mine && b.runners[0].shotgun && ['attack', 'stepOut'].includes(mine.action)) { t.rounds++; if (mine.out) t.out++; }
    for (const l of r.lines ?? []) {
      if (l.actor === me && l.kind === 'attack' && l.success) t.dealt += l.damage ?? 0;
      if (l.actor === me && l.kind === 'cone') { t.blasts++; t.bodies += l.targets.length; }
      if (l.actor === me && l.slug) t.slugs = (t.slugs ?? 0) + 1;
      if (l.actor === me && l.kind === 'knock' && l.key === 'knockedBack') t.knocks = (t.knocks ?? 0) + 1;
      if (l.actor === me && l.kind === 'barrels') t.barrels = (t.barrels ?? 0) + 1;
    }
  }
  if (!b.end) F.playFight(b, rng);
  return { b, ...t };
}

Object.assign(FIGHT.suppress, { on: false });
const rows = [];
for (const threat of [2, 3, 4, 5]) for (const risk of ['cautious', 'steady', 'committed']) {
  for (const [name, L] of Object.entries(LINEUPS).filter(([n]) => !ONLY || ONLY.has(n))) {
    const t = { fights: 0, won: 0, rounds: 0, hpLost: 0, down: 0, dead: 0, dealt: 0, blasts: 0, bodies: 0, out: 0, sgRounds: 0, slugs: 0, knocks: 0, barrels: 0 };
    for (const approach of ['loud', 'stealth']) for (let i = 1; i <= N; i++) {
      const f = fight(i, { threat, approach, risk }, L);
      t.fights++; t.won += f.b.end?.result === 'won'; t.rounds += f.b.round; t.dealt += f.dealt; t.blasts += f.blasts; t.bodies += f.bodies; t.out += f.out; t.sgRounds += f.rounds; t.slugs += f.slugs ?? 0; t.knocks += f.knocks ?? 0; t.barrels += f.barrels ?? 0;
      for (const r of f.b.runners) { t.hpLost += Math.max(0, r.max - Math.max(0, r.hp)); if (r.down || r.dead || r.downRound != null) t.down++; if (r.dead) t.dead++; }
    }
    rows.push({ threat, risk, name, ...t });
  }
}
Object.assign(FIGHT.suppress, was); Object.assign(FIGHT.shotgun, sgWas);

console.log(`\nThe shotgun's cone: ${N * 2} holdYard fights per row (loud and stealth) on the Docks warehouse map, a crew of three; the first runner carries the line-up's weapon, the others sidearms.\n`);
console.log('| threat | risk | line-up | won | rounds | HP lost / runner | runners downed | deaths / 100 fights | first runner\'s damage / fight | bodies a blast | rounds out | slugs / knocks / both barrels per 100 fights |');
console.log('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const r of rows) {
  const R = r.fights * 3;
  console.log(`| ${r.threat} | ${r.risk} | ${r.name} | ${pct(r.won, r.fights)} | ${(r.rounds / r.fights).toFixed(1)} | ${(r.hpLost / R).toFixed(1)} | ${pct(r.down, R)} | ${((100 * r.dead) / r.fights).toFixed(1)} | ${(r.dealt / r.fights).toFixed(0)} | ${r.blasts ? (r.bodies / r.blasts).toFixed(1) : '-'} | ${r.sgRounds ? pct(r.out, r.sgRounds) : '-'} | ${Math.round((100 * r.slugs) / r.fights)} / ${Math.round((100 * r.knocks) / r.fights)} / ${Math.round((100 * r.barrels) / r.fights)} |`);
}
