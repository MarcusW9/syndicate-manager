// Suppress, a trial (2026-12-10; FIGHT.suppress in data/fights.js, off in the game). Is pinning a group worth more than shooting to kill?
//   node scripts/sim-suppress.mjs [fights per row=400]
// DECLARED BEFORE THE RUN: engine-2 holdYard fights at the docks (core/fight.js, real code), a crew of three all carrying a Standard
// assault rifle (Marksmanship 12, endurance 12), threat 2 to 5, loud and stealth, each risk level, the same seeds for every line-up.
// The first runner's order is the line-up; the other two keep the crew's default orders. Line-ups:
//   attack         the default orders (shoot to kill): the baseline
//   minus          Suppress every round it can, each shot of the group −0.1 (the −2 penalty first proposed)
//   halve          Suppress every round it can, each shot of the group at half its chance
//   cancel         Suppress every round it can, the group's shots cancelled
//   smart-halve    Suppress (halve) only when one group has 3+ shots at the crew or a shot would put a runner down; else attack
//   smart-cancel   the same with cancel
//   halve-cap2, cancel-cap2   halve or cancel, but at most two shooters of the group (the fight's starting enemies are all one group)
// Round 2 (ROUND2, the default): attack; halve with no limit; halve with two magazines a fight (the owner's pick), every chance or
// only at the moment (smart); halve x1 and x3 either side of it.
// Suppress needs a group of at least two shooters (else the runner attacks: its fallback) and a roll like an attack's without cover.
// Measures per line-up: fights won, rounds, HP lost per runner, runners downed, deaths; Suppress tried and landed.
// Suppress is worth having if some line-up beats attack on HP lost and downs without losing more fights, and attack still wins where
// the groups are small (threat 2). Settings are applied to FIGHT.suppress at run time and put back; nothing in src/ changes.
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { FIGHT } from '../src/data/fights.js';
import { rollTarget } from '../src/core/risk.js';

const N = Number(process.argv[2] ?? 400);
// Round 2 (2026-12-10, the owner: "halve with ammunition, two a fight"): `uses` is how many times a fight the runner may suppress (null:
// no limit, round 1). ROUND=1 puts back round 1's line-ups.
const ROUND1 = { attack: null, minus: { mode: 'minus' }, halve: { mode: 'halve' }, cancel: { mode: 'cancel' }, 'smart-halve': { mode: 'halve', smart: true }, 'smart-cancel': { mode: 'cancel', smart: true }, 'halve-cap2': { mode: 'halve', cap: 2 }, 'cancel-cap2': { mode: 'cancel', cap: 2 } };
const ROUND2 = { attack: null, 'halve, no limit': { mode: 'halve', uses: null }, 'halve x2': { mode: 'halve', uses: 2 }, 'smart halve x2': { mode: 'halve', uses: 2, smart: true }, 'halve x1': { mode: 'halve', uses: 1 }, 'halve x3': { mode: 'halve', uses: 3 } };
// Round 3 (2026-12-10, the owner: "open ground for the suppressor"): two magazines and the suppressor in the open that round (`open`).
const ROUND3 = { attack: null, 'halve x2, in cover': { mode: 'halve', uses: 2, open: false }, 'halve x2, open': { mode: 'halve', uses: 2, open: true }, 'smart halve x2, open': { mode: 'halve', uses: 2, open: true, smart: true }, 'halve no limit, open': { mode: 'halve', uses: null, open: true } };
const LINEUPS = process.env.ROUND === '2' ? ROUND2 : process.env.ROUND === '1' ? Object.fromEntries(Object.entries(ROUND1).map(([k, v]) => [k, v && { uses: null, ...v }])) : ROUND3;
const was = { ...FIGHT.suppress };
const pct = (n, d) => `${d ? Math.round((n / d) * 100) : 0}%`;

function crew(seed) {
  const ops = createNewGame({ seed }).crew.slice(0, 3);
  for (const op of ops) {
    Object.assign(op.stats, { endurance: 12, agility: 10, speed: 10, marksmanship: 12, combat: 10, closeCombat: 7, cool: 10 });
    op.gear = { armour: null, implants: [], bag: [{ item: { uid: `w-${op.id}`, type: 'assault', tier: 'standard' }, x: 0, y: 0 }] };
    op.condition = { injury: null };
  }
  return ops;
}

// Would a smart player suppress this round? One group with 3+ shots at the crew, or a shot that would put its target down.
function worthIt(b) {
  const by = new Map();
  for (const t of b.threats) {
    if (t.kind !== 'aim' || t.cancelled) continue;
    const e = b.enemies.find((x) => x.n === t.enemy);
    if (!e || e.out || e.fled) continue;
    by.set(e.group ?? 0, (by.get(e.group ?? 0) ?? 0) + 1);
    const v = b.runners.find((r) => r.id === t.target);
    if (v && !v.down && v.hp <= t.hit) return true;
  }
  return [...by.values()].some((n) => n >= 3);
}

function fight(i, { threat, approach, risk }, lineup) {
  const L = LINEUPS[lineup];
  Object.assign(FIGHT.suppress, was, L ? { on: true, mode: L.mode, cap: L.cap ?? was.cap, uses: L.uses ?? null, open: L.open ?? false } : { on: false });
  // The fight's difficulty as a real job's (round 3 on; core/incidents.js incidentDifficulty, fight.js fightDiff): rounds 1 and 2 used
  // 10 + 2 x threat, 2 to 3 higher, which put every enemy shot at the aim ceiling, so cover (and the open-ground cost) changed nothing.
  const diff = process.env.ROUND === '1' || process.env.ROUND === '2' ? 10 + threat * 2 : F.fightDiff(Math.round(rollTarget({ threat })));
  const b = F.buildFight({ type: 'holdYard', diff, threat, site: 'docks', crew: crew(i), approach, risk }, makeRng(1000 + i));
  const rng = makeRng(5000 + i);
  const me = b.runners[0].id;
  const t = { tried: 0, landed: 0 };
  while (!b.end && b.round < 30) {
    if (!b.drawn) F.startRound(b, rng);
    if (b.end) break;
    if (L) {
      const go = !L.smart || worthIt(b);
      F.setOrder(b, me, go ? { duty: 'suppress', target: null, fallback: { duty: 'attack', target: null } } : { duty: 'attack', target: null });
    }
    const r = F.playRound(b, rng);
    for (const l of r.lines ?? []) if (l.kind === 'suppress') { t.tried++; if (l.success) t.landed++; }
  }
  if (!b.end) F.playFight(b, rng);
  return { b, ...t };
}

const rows = [];
for (const threat of [2, 3, 4, 5]) for (const risk of ['cautious', 'steady', 'committed']) {
  for (const lineup of Object.keys(LINEUPS)) {
    const t = { fights: 0, won: 0, rounds: 0, hpLost: 0, down: 0, dead: 0, tried: 0, landed: 0 };
    for (const approach of ['loud', 'stealth']) for (let i = 1; i <= N; i++) {
      const { b, tried, landed } = fight(i, { threat, approach, risk }, lineup);
      t.fights++; t.won += b.end?.result === 'won'; t.rounds += b.round; t.tried += tried; t.landed += landed;
      for (const r of b.runners) { t.hpLost += Math.max(0, r.max - Math.max(0, r.hp)); if (r.down || r.dead || r.downRound != null) t.down++; if (r.dead) t.dead++; }
    }
    rows.push({ threat, risk, lineup, ...t });
  }
}
Object.assign(FIGHT.suppress, was);

console.log(`\nSuppress, a trial: ${N * 2} holdYard fights per row (loud and stealth), a crew of three with Standard assault rifles; the first runner's order is the line-up.\n`);
console.log('| threat | risk | line-up | won | rounds | HP lost / runner | runners downed | deaths / 100 fights | Suppress tried / fight | landed |');
console.log('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const r of rows) {
  const R = r.fights * 3;
  console.log(`| ${r.threat} | ${r.risk} | ${r.lineup} | ${pct(r.won, r.fights)} | ${(r.rounds / r.fights).toFixed(1)} | ${(r.hpLost / R).toFixed(1)} | ${pct(r.down, R)} | ${((100 * r.dead) / r.fights).toFixed(1)} | ${(r.tried / r.fights).toFixed(2)} | ${pct(r.landed, r.tried)} |`);
}
