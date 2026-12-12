// The first passives, a viability check (2026-12-12; drafts/PROPOSAL-passives.md). Nothing in src/ changes: each passive is played by the
// sim around the real engine (core/fight.js), so this measures whether a passive would matter before any is built.
//   node scripts/sim-passives.mjs [fights per cell=150]
// DECLARED BEFORE THE RUN: engine-2 fights, holdYard and holdExtract at the docks, the real starting crew (the first four of a new game,
// their own stats and kit, a new game per seed), threat 2 to 5, loud and stealth, each risk level, the crew's DEFAULT orders (nobody
// re-ordered, except the one line-up that says so), the same seeds for every line-up.
// The owner's question first: how often does a runner shield a crewmate, and who does it? So before any passive, the activity each one
// hangs on is counted: shields, patches, stabilises, shots in round 1, misses in a row.
// How each passive is played (the proposal's rule, applied after each round from the round's own lines):
//   Dug In        the holder starts in full cover (r.cover = 'full' before round 1).
//   Shoulder In   each shot the holder took while shielding: 10 HP back (never past the hit); a shield shot that downed them is undone if
//                 10 less would have left them up.
//   Field Medic   each of the holder's landed patches heals 10 more; a crewmate they stabilise gets up with 10 HP.
//   Deep Pockets  the holder's move has two uses (the move's `uses` set to 2 for that line-up only).
//   Slow Burn     the payload's status lasts a round longer (Incendiary's `dot.rounds` 2 -> 3 for that line-up only).
//   Patient Shot  the holder's miss streak counts double toward the bad-luck softener (r.misses doubled, the same cap).
// A passive is viable if the activity it hangs on happens in most fights and it moves HP lost or downs by something a player would
// notice (about 0.5 HP per runner or more), without deaths on cautious or steady.
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { rollTarget } from '../src/core/risk.js';
import { FIGHT } from '../src/data/fights.js';
import { MOVES, PAYLOADS } from '../src/data/builds.js';

const N = Number(process.argv[2] ?? 150);
const BACK = 10; // the proposal's numbers
const cap = FIGHT.missBonusCap / FIGHT.missBonus;

/** Who holds the passive: the default protector, the medic, or the first runner whose opening order is to attack. */
const opening = (b, r) => b.orders[r.id]?.byStage?.[0] ?? b.orders[r.id];
const pick = {
  protector: (b) => b.runners.find((r) => opening(b, r)?.duty === 'protect') ?? null,
  medic: (b) => b.runners.find((r) => r.medic) ?? null,
  shooter: (b) => b.runners.find((r) => opening(b, r)?.duty === 'attack' && !r.medic) ?? b.runners[0],
};
const LINEUPS = {
  none: {},
  'dug in (protector)': { who: 'protector', dug: true },
  'shoulder in (protector)': { who: 'protector', shoulder: true },
  'dug in + shoulder in (protector)': { who: 'protector', dug: true, shoulder: true },
  'shooter ordered to protect': { who: 'shooter', order: 'protect' },
  'shoulder in, ordered to protect (shooter)': { who: 'shooter', shoulder: true, order: 'protect' },
  'dug in (shooter)': { who: 'shooter', dug: true },
  'medic ordered to support': { who: 'medic', order: 'support' },
  'field medic (medic)': { who: 'medic', medic: true },
  'field medic, medic ordered to support': { who: 'medic', medic: true, order: 'support' },
  'ricochet (shooter)': { who: 'shooter', moves: ['ricochet'] },
  'deep pockets + ricochet (shooter)': { who: 'shooter', moves: ['ricochet'], uses: 2 },
  'frag + grenadier (shooter)': { who: 'shooter', moves: ['fragGrenade'], gren: true },
  'deep pockets + frag + grenadier (shooter)': { who: 'shooter', moves: ['fragGrenade'], gren: true, uses: 2 },
  'incendiary (shooter)': { who: 'shooter', payload: 'incendiary' },
  'slow burn + incendiary (shooter)': { who: 'shooter', payload: 'incendiary', burn: 3 },
  'patient shot (shooter)': { who: 'shooter', patient: true },
};

function crew(seed) {
  const ops = createNewGame({ seed }).crew.slice(0, 4);
  for (const op of ops) op.condition = { injury: null };
  return ops;
}

function fight(i, { type, threat, approach, risk }, L) {
  const diff = F.fightDiff(Math.round(rollTarget({ threat })));
  const b = F.buildFight({ type, diff, threat, site: 'docks', crew: crew(i), approach, risk }, makeRng(1000 + i));
  const h = L.who ? pick[L.who](b) : null;
  if (h) {
    if (L.moves || L.payload) h.build = { moves: L.moves ?? [], payload: L.payload ?? null, passives: [] };
    if (L.gren) h.grenadier = true;
    if (L.dug) { h.cover = 'full'; for (const t of b.threats ?? []) if (t.kind === 'aim' && t.target === h.id) t.shown = F.aimChance(b, h); } // round 1's shots are drawn at the build
    // A player's order for the opening stage only (the van stage keeps its push or protect).
    if (L.order) { const o = b.orders[h.id]; b.orders[h.id] = { ...o, duty: L.order, target: null, byStage: o.byStage && { ...o.byStage, 0: { ...o.byStage[0], duty: L.order, target: null } } }; }
  }
  const t = { shields: 0, shieldHits: 0, shieldHp: 0, held: 0, patches: 0, stabs: 0, r1shots: 0, saved: 0, extraHeal: 0, ups: 0, streak: 0 };
  let streak = 0; let set = 0;
  const rng = makeRng(5000 + i);
  while (!b.end && b.round < 30) {
    const before = h ? h.hp : 0;
    const res = F.playRound(b, rng);
    const lines = res.lines ?? [];
    if (h) {
      let cur = before;
      for (const l of lines) {
        if (l.kind === 'shot' && l.targetId === h.id && l.shieldedBy === h.id) t.shields++;
        if (l.kind === 'shot' && l.targetId === h.id && b.round === 1) t.r1shots++;
        if (l.kind === 'shot' && l.targetId === h.id && l.damage > 0) {
          const shielded = l.shieldedBy === h.id;
          if (shielded) { t.shieldHits++; t.shieldHp += l.damage; }
          if (L.shoulder && shielded) {
            const back = Math.min(BACK, l.damage);
            if (l.key === 'shotDown' && cur > l.damage - back && h.down && !h.dead) { h.down = false; h.downRound = null; h.hp = cur - (l.damage - back); t.saved++; }
            else if (l.key === 'shotHit') { h.hp = Math.min(h.max, h.hp + back); t.held += back; }
          }
          cur = l.left ?? 0;
        }
        if (l.actor === h.id && l.key === 'patch') { t.patches++; if (L.medic) { const m = b.runners.find((x) => x.id === l.targetId); if (m && !m.down && !m.dead) { const add = Math.min(BACK, m.max - m.hp); m.hp += add; t.extraHeal += add; } } }
        if (l.actor === h.id && l.key === 'stabilise') { t.stabs++; if (L.medic) { const m = b.runners.find((x) => x.id === l.targetId); if (m && m.down && !m.dead) { m.down = false; m.downRound = null; m.stable = false; m.hp = BACK; t.ups++; } } }
      }
      if (L.patient) { // double the streak's pull: the engine counts one a miss, this holder two
        if (h.misses === 0) { streak = 0; set = 0; } else { streak += Math.max(0, h.misses - set); h.misses = Math.min(cap, streak * 2); set = h.misses; }
      }
      if (h.misses > 0) t.streak++;
    }
  }
  if (!b.end) F.playFight(b, rng);
  return { b, h, ...t };
}

const rows = [];
const KEEP = { ricochet: MOVES.ricochet.uses, frag: MOVES.fragGrenade.uses, burn: PAYLOADS.incendiary.dot.rounds };
for (const [name, L] of Object.entries(LINEUPS)) {
  MOVES.ricochet.uses = L.uses && L.moves?.includes('ricochet') ? L.uses : KEEP.ricochet;
  MOVES.fragGrenade.uses = L.uses && L.moves?.includes('fragGrenade') ? L.uses : KEEP.frag;
  PAYLOADS.incendiary.dot.rounds = L.burn ?? KEEP.burn;
  for (const risk of ['cautious', 'steady', 'committed']) {
    const t = { name, risk, fights: 0, won: 0, hpLost: 0, runners: 0, down: 0, dead: 0, held: 0, withH: 0, shieldFights: 0, shields: 0, shieldHits: 0, shieldHp: 0, saved: 0, patches: 0, stabs: 0, extraHeal: 0, ups: 0, r1shots: 0, streak: 0 };
    for (const type of ['holdYard', 'holdExtract']) for (const threat of [2, 3, 4, 5]) for (const approach of ['loud', 'stealth']) for (let i = 1; i <= N; i++) {
      const f = fight(i, { type, threat, approach, risk }, L);
      t.fights++; t.won += f.b.end?.result === 'won';
      for (const r of f.b.runners) { t.runners++; t.hpLost += Math.max(0, r.max - Math.max(0, r.hp)); if (r.down || r.dead || r.downRound != null) t.down++; if (r.dead) t.dead++; }
      if (f.h) { t.withH++; t.shieldFights += f.shields > 0; for (const k of ['shields', 'shieldHits', 'shieldHp', 'saved', 'patches', 'stabs', 'extraHeal', 'ups', 'r1shots', 'held', 'streak']) t[k] += f[k]; }
    }
    rows.push(t);
  }
}
Object.assign(MOVES.ricochet, { uses: KEEP.ricochet }); MOVES.fragGrenade.uses = KEEP.frag; PAYLOADS.incendiary.dot.rounds = KEEP.burn;

const per = (n, d, k = 2) => (d ? (n / d).toFixed(k) : '-');
const pct = (n, d) => (d ? `${Math.round((n / d) * 100)}%` : '-');
console.log(`\nThe first passives, a viability check: ${rows[0].fights} fights per row (holdYard and holdExtract, threat 2-5, loud and stealth), the starting crew of four on default orders.\n`);
console.log('| line-up | risk | won | HP lost / runner | runners downed | deaths / 100 | holder in the fight | fights the holder shields | shields / fight | shield shots that hit / fight | HP taken shielding / fight | shots at holder, round 1 / fight | patches / fight | stabilises / fight | passive: HP back / fight | passive: downs undone / 100 |');
console.log('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const r of rows) {
  const back = r.held + r.extraHeal;
  console.log(`| ${r.name} | ${r.risk} | ${pct(r.won, r.fights)} | ${per(r.hpLost, r.runners, 1)} | ${pct(r.down, r.runners)} | ${per(r.dead * 100, r.fights, 1)} | ${pct(r.withH, r.fights)} | ${pct(r.shieldFights, r.withH)} | ${per(r.shields, r.withH)} | ${per(r.shieldHits, r.withH)} | ${per(r.shieldHp, r.withH, 1)} | ${per(r.r1shots, r.withH)} | ${per(r.patches, r.withH)} | ${per(r.stabs, r.withH)} | ${per(back, r.withH, 1)} | ${per((r.saved + r.ups) * 100, r.withH, 1)} |`);
}
