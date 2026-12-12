// Ice Rounds, a measure (2026-12-11; PAYLOADS.iceRounds in data/builds.js, CRYO in data/fights.js). Does the cryo payload earn its slot
// beside Incendiary Rounds and Surge Rounds, without running away with fights?
//   node scripts/sim-cryo.mjs [fights per row=300]      TOUGH=2 node scripts/sim-cryo.mjs 300   (enemies at twice their HP)
// DECLARED BEFORE THE RUN: engine-2 holdYard fights at the docks (core/fight.js, real code), a crew of three each carrying a Standard
// assault rifle (Marksmanship 12, endurance 12, combat 12), threat 2 to 5, loud and stealth, each risk level, the same seeds for every
// line-up. The first runner whose opening order is to attack carries the payload (or all three, the "x3" line-ups); everyone keeps the crew's default orders.
// Line-ups: none (no payload), incendiary, shortcircuit (Surge Rounds), iceRounds; and incendiary x3, iceRounds x3.
// Measures per line-up: fights won, rounds, HP lost per runner, runners downed, deaths; for Ice Rounds, chills, freezes and shatters a fight,
// and enemy shots held (shots that came late or never fired).
// Ice Rounds is fair if it sits with the other payloads on HP lost and downs (better than none, not far past Incendiary), and x3 does not
// lock fights (freezes chained on every body, nobody ever hurt). Nothing in src/ changes.
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { rollTarget } from '../src/core/risk.js';

const N = Number(process.argv[2] ?? 300);
const LINEUPS0 = { none: [null, 1], incendiary: ['incendiary', 1], 'surge rounds': ['shortcircuit', 1], 'ice rounds': ['iceRounds', 1], 'incendiary x3': ['incendiary', 3], 'ice rounds x3': ['iceRounds', 3] };
// GRENADE=1 (2026-12-11): the Frost Grenade (a move) on the first carrier, alone and with Ice Rounds, beside the baselines; a third value
// is the move the first carrier holds (the Frost or the Frag Grenade, 2026-12-11); a fourth (2026-12-11, Grenadier) makes that carrier a Grenadier (the born trait: the grenade goes off twice).
// JUMP=1 (2026-12-12): Jump Start (a move) on the first carrier beside none and Ricochet; read deaths and downs on committed.
// SLOTS=1 (2026-12-12, five shared slots): the first carrier holds one, two or four moves (a list as the third value), and a full five
// with Ice Rounds, beside none (moves fire in the order learned, so both orders of Ricochet and the Frag are run); read whether a runner with several moves runs away with fights, and deaths on cautious and steady.
const LINEUPS = process.env.SLOTS ? { none: [null, 1], ricochet: [null, 1, 'ricochet'], frag: [null, 1, 'fragGrenade'], 'ricochet + frag': [null, 1, ['ricochet', 'fragGrenade']], 'frag + ricochet': [null, 1, ['fragGrenade', 'ricochet']],
  'four moves': [null, 1, ['ricochet', 'fragGrenade', 'counter', 'jumpStart']], 'four moves + ice rounds (five slots)': ['iceRounds', 1, ['ricochet', 'fragGrenade', 'counter', 'jumpStart']] }
  : process.env.JUMP ? { none: [null, 1], ricochet: [null, 1, 'ricochet'], 'jump start': [null, 1, 'jumpStart'] } : process.env.GRENADE ? { none: [null, 1], 'ricochet': [null, 1, 'ricochet'], 'ricochet + ice rounds': ['iceRounds', 1, 'ricochet'], 'ice rounds': ['iceRounds', 1], 'frost grenade': [null, 1, 'frostGrenade'], 'grenade + ice rounds': ['iceRounds', 1, 'frostGrenade'], 'grenade + incendiary': ['incendiary', 1, 'frostGrenade'], 'grenade + ice rounds x3': ['iceRounds', 3, 'frostGrenade'], 'grenadier': [null, 1, 'frostGrenade', true], 'grenadier + ice rounds': ['iceRounds', 1, 'frostGrenade', true], 'grenadier + incendiary': ['incendiary', 1, 'frostGrenade', true] , 'frag grenade': [null, 1, 'fragGrenade'], 'frag + ice rounds': ['iceRounds', 1, 'fragGrenade'], 'frag, grenadier': [null, 1, 'fragGrenade', true] } : LINEUPS0;
const pct = (n, d) => `${d ? Math.round((n / d) * 100) : 0}%`;

function crew(seed) {
  const ops = createNewGame({ seed }).crew.slice(0, 3);
  ops.forEach((op) => {
    Object.assign(op.stats, { endurance: 12, agility: 10, speed: 10, marksmanship: 12, combat: 12, closeCombat: 7, cool: 10, tech: 10 });
    op.gear = { armour: null, implants: [], bag: [{ item: { uid: `w-${op.id}`, type: 'assault', tier: 'standard' }, x: 0, y: 0 }] };
    op.condition = { injury: null };
  });
  return ops;
}

function fight(i, { threat, approach, risk }, [payload, carriers, move = null, gren = false]) {
  const diff = F.fightDiff(Math.round(rollTarget({ threat })));
  const b = F.buildFight({ type: 'holdYard', diff, threat, site: 'docks', crew: crew(i), approach, risk }, makeRng(1000 + i));
  if (gren) for (const r of b.runners) r.grenadier = true; // only the grenade's holder throws, so only theirs reads it
  // The carriers: runners whose opening order is to attack first (a protector's payload would rarely fly), then the rest.
  const opens = (r) => (b.orders[r.id]?.byStage?.[0] ?? b.orders[r.id])?.duty === 'attack';
  const by = [...b.runners.filter(opens), ...b.runners.filter((r) => !opens(r))];
  for (const r of b.runners) r.build = { moves: move && by.indexOf(r) === 0 ? [move].flat() : [], payload: payload && by.indexOf(r) < carriers ? payload : null, passives: [] }; // a list: several moves (SLOTS=1)
  // TOUGH=n (a second run): every enemy's HP times n, to see the freeze and the shatter where bodies last (heavier sites, later content).
  const tough = Number(process.env.TOUGH ?? 1);
  if (tough !== 1) for (const e of [...b.enemies, ...(b.arriving ?? [])]) { e.hp = Math.round(e.hp * tough); e.max = Math.round(e.max * tough); }
  const rng = makeRng(5000 + i);
  const t = { chill: 0, freeze: 0, shatter: 0, held: 0, never: 0 };
  while (!b.end && b.round < 30) {
    const r = F.playRound(b, rng);
    for (const l of r.lines ?? []) {
      if (l.kind === 'chill' && (l.key === 'chill' || l.key === 'chillCloud')) t.chill++;
      if (l.kind === 'chill' && l.key === 'chillHeld') t.held++;
      if (l.kind === 'chill' && l.key === 'neverFired') t.never++;
      if (l.kind === 'freeze' && (l.key === 'freeze' || l.key === 'freezeCloud')) t.freeze++;
      if (l.kind === 'shatter' && (l.key === 'shatter' || l.key === 'shatterOut')) t.shatter++;
    }
  }
  if (!b.end) F.playFight(b, rng);
  return { b, ...t };
}

const rows = [];
for (const threat of [2, 3, 4, 5]) for (const risk of ['cautious', 'steady', 'committed']) {
  for (const [name, L] of Object.entries(LINEUPS)) {
    const t = { fights: 0, won: 0, rounds: 0, hpLost: 0, down: 0, dead: 0, chill: 0, freeze: 0, shatter: 0, held: 0, never: 0 };
    for (const approach of ['loud', 'stealth']) for (let i = 1; i <= N; i++) {
      const f = fight(i, { threat, approach, risk }, L);
      t.fights++; t.won += f.b.end?.result === 'won'; t.rounds += f.b.round;
      for (const k of ['chill', 'freeze', 'shatter', 'held', 'never']) t[k] += f[k];
      for (const r of f.b.runners) { t.hpLost += Math.max(0, r.max - Math.max(0, r.hp)); if (r.down || r.dead || r.downRound != null) t.down++; if (r.dead) t.dead++; }
    }
    rows.push({ threat, risk, name, ...t });
  }
}

console.log(`\nIce Rounds, a measure${process.env.TOUGH ? ` (enemies at ${process.env.TOUGH} times their HP)` : ''}: ${N * 2} holdYard fights per row (loud and stealth), a crew of three with Standard assault rifles.\n`);
console.log('| threat | risk | line-up | won | rounds | HP lost / runner | runners downed | deaths / 100 fights | chills / fight | freezes | shatters | shots held | never fired |');
console.log('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const r of rows) {
  const R = r.fights * 3; const f = (k) => (r[k] / r.fights).toFixed(2);
  console.log(`| ${r.threat} | ${r.risk} | ${r.name} | ${pct(r.won, r.fights)} | ${(r.rounds / r.fights).toFixed(1)} | ${(r.hpLost / R).toFixed(1)} | ${pct(r.down, R)} | ${((100 * r.dead) / r.fights).toFixed(1)} | ${f('chill')} | ${f('freeze')} | ${f('shatter')} | ${f('held')} | ${f('never')} |`);
}
// Every line-up over all rows, for the summary.
console.log('\n| line-up | won | HP lost / runner | runners downed | deaths / 100 fights | rounds |');
console.log('| --- | --- | --- | --- | --- | --- |');
for (const name of Object.keys(LINEUPS)) {
  const rs = rows.filter((r) => r.name === name); const s = (k) => rs.reduce((a, r) => a + r[k], 0); const fights = s('fights');
  console.log(`| ${name} | ${pct(s('won'), fights)} | ${(s('hpLost') / (fights * 3)).toFixed(1)} | ${pct(s('down'), fights * 3)} | ${((100 * s('dead')) / fights).toFixed(1)} | ${(s('rounds') / fights).toFixed(1)} |`);
}
