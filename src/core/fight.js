// Engine 2: the fights of the battle rework (drafts/SPEC-battle-orders.md; the numbers are in
// data/fights.js; spec section 30 says what is settled). Pure logic, sitting beside engine 1
// (core/battle.js), which still plays every fight that is not one of the five jobs in FIGHT_JOBS,
// and raids. This file is the RULES: build a fight, show what is coming (telegraph), turn orders
// into actions (resolveOrders), preview a round (previewRound: no RNG), play it (playRound), and
// read the planning odds (fightOdds). core/runfight.js (slice 1c) is the run's side.
//
// It is a port of scripts/sim-step0.mjs (profile `medic`), the tested shape of every rule, with real
// gear and stats and the run's RNG: nothing here draws except telegraph and playRound, and only
// from the rng they are handed. Previews, "if nothing" and dilemma checks never draw.
//
// A fight (am.battle with engine: 2):
//   { engine: 2, type, stage, round, diff, deadline, drawn, end,
//     goal: { work, protect: opId|null, vanRound, vanLeaves }, clock, nextPressure, extras, arriving: [kind],
//     maxExtra (the reactive reinforcements' cap), recipe: { waves: [{ round, kind?, count }] }|null (waves still to come),
//     hiredTotal: { [group]: n } (bodies that can break, per group), nextGroup,
//     enemies: [{ n, kind, hp, max, absorb, cover, out, fled, deck, di, approaching, group, infected: { tick, left|null, by, round, payload }|null }],
//     runners: [{ id, handle, role, seat, hp, max, absorb (plates: fights saved before v80 only), soak (HP off every enemy shot), ap, strong, jammer, healer, medic, cover,
//                 down, withdrawn, dead, aboard, stable, fightOn, downRound, left, stats, build: { moves, payload, passives }|null (save v127), used: { [moveId]: uses spent },
//                 melee (a close weapon: bare hands; save v95), close (the enemy group they are in among, or null), closeRoll, closeHit
//                 (a close attack's roll bonus and base hit: closeBonus), fuse, corner (Short Fuse, Corner Fighter: +1 to the attack roll),
//                 lone: { hit, nerve }|null (Lone Wolf: added while they are the only runner in the fight, aloneIn),
//                 notice: { draw, ability, above, evade }|null (whom enemies aim at: noticeOf, save v143),
//                 born: { packNerve, synthHit, wornHit, freshHit }|null (the born traits after Lone Wolf, 2026-12-10: bornFight; save v121),
//                 duel: { hit, nerve }|null (the Duelist, fighting close: duelIn; save v121),
//                 sapper: { heat, used }|null (the Sapper carrying charges: the charge in round 1; save v127),
//                 fire: { more }|null (the Firestarter: a burn they start lasts `more` rounds longer and carries `fire`; save v127) }],
//     threats: [{ id, kind, enemy, target, shown, hit, shieldedBy, cancelled }]  (this round's draw),
//     orders: { [opId]: ORDER }, risk: { level }, vanHold: bool|null,
//     overwatch, wheels, standby, standbyOut, heat, dilemmasFired }
// ORDER { duty, target, priority, fallback: { duty, target }|null, byStage: { [stage]: ORDER }|null, byHand? } (byHand: the player's own).
// Ids: a runner's id is a string (the operative's), an enemy's n a number. "Lowest id" in a tie is the
// lowest seat (crew order).

import { FIGHT, LINER, CRYO, ENEMIES, ENEMY_HIT, SITE_ENEMIES, COUNT_BY_THREAT, TOUGHNESS_BY_THREAT, TOUGHNESS, OPPOSITION, CLOCKS, FIGHTS, THREATS, FIGHT_RECIPES } from '../data/fights.js';
import { MOVES, PAYLOADS, PASSIVES, buildMoves } from '../data/builds.js';
import { GEAR } from '../data/gear.js';
import { buildOf, immuneTo, offTarget } from './builds.js';
import { specEffect } from './specialisations.js';
import { DILEMMAS } from '../data/dilemmas.js';
import { lineText, kindWord as kindWordOf, enemyName, nameList } from './fighttext.js';
import { effectiveStat, loneWolf, bornFx, grenadier, canStabilise, steadyHands, isPatched, patchedRisk } from './crew.js';
import { earnedOf, titleOn } from './earned.js';
import { weaponOf, armourOf, fightChance } from './battle.js';
import { BATTLE } from '../data/battle.js';
import { patchBonus, seriousGuard, sutureOf, counted, carried as carriedOf } from './gear.js';
import { specialLook, blowLook, bowLook, beamLook, layoutFight, enemyUnit, shotgunCone, paneSpots, paneBroken } from './fightmap.js';
import { d20, makeRng, hash, hashRng } from './rng.js';
import { copier } from './copy.js';
import { JUDGE, byTable } from '../data/jobStats.js';

export { FIGHT };

// The stats a fight reads (the four physical and weapon stats since 2026-12-01, the stat line's slice 2): `combat` is Shooting, `cool` Nerve.
const FIGHT_STATS = ['combat', 'cool', 'medical', 'tech', 'closeCombat', 'strength', 'agility', 'speed', 'judgement', 'marksmanship'];
const COVERS = ['open', 'half', 'full'];
const better = (c) => COVERS[Math.min(2, COVERS.indexOf(c) + 1)];
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const RADIO = (t) => THREATS[t.kind]?.radio === true;

// --- the runners -----------------------------------------------------------------------------------

/** HP in a fight: hpUnit per two points of endurance, at least minHp (spec 10a; HP since 2026-11-18, one old pip = hpUnit). */
export const maxHp = (op) => Math.max(FIGHT.minHp, Math.floor((op.stats?.endurance ?? 0) / FIGHT.endurancePerPip) * FIGHT.hpUnit);
/** Hit variance (2026-11-18): a whole-HP wobble of up to round(size x FIGHT.hitSpreadShare) either way on a hit of this size; one draw, none when that is 0. */
const spread = (rng, size) => {
  const w = Math.round(size * FIGHT.hitSpreadShare);
  return w > 0 ? Math.floor(rng() * (2 * w + 1)) - w : 0;
};
/** What a plain hit from a weapon of this damage takes off (2026-11-18): hit, plus hitPerDamage a point above hitBaseDamage. */
export const hitOf = (damage) => FIGHT.hit + FIGHT.hitPerDamage * Math.max(0, Math.round(damage ?? 0) - FIGHT.hitBaseDamage);
/**
 * A hit that landed on an enemy (mutates e): its size (strong: strongMult times), one plate cracked unless it pierces (plateHp off,
 * the rest through), then the wobble on whatever got through. Returns { dmg, cracked }. Crew attacks, overwatch and the turret.
 */
export function landHit(e, hit, strong, ap, rng) {
  const size = strong ? hit * FIGHT.strongMult : hit;
  const cracked = e.absorb > 0 && !ap;
  let dmg = size;
  if (cracked) { e.absorb -= 1; dmg = Math.max(0, size - FIGHT.plateHp); }
  if (dmg > 0) dmg = Math.max(1, dmg + spread(rng, size));
  e.hp -= dmg;
  return { dmg, cracked };
}
/** Whole hits of hpUnit it takes to cover this much HP (the planning and the old pip-count rules read in these). */
const unitsOf = (hp) => Math.ceil(hp / FIGHT.hpUnit);
/** HP as whole hpUnits, for the screens (health-bar segments, the old pip count); never read by a rule. */
export const hpUnits = (hp) => unitsOf(Math.max(0, hp));
/** HP rounded up to a whole hpUnit (the pull-out points). */
const roundUpHp = (hp) => unitsOf(hp) * FIGHT.hpUnit;

/** The margin a hit is strong on: the same for every weapon since 2026-11-18 (damage sets the hit's size instead, hitOf). */
export const strongMargin = () => FIGHT.strongMargin;

/** Armour as a flat soak (2026-11-19, enemy toughness step 2): soakPerArmour HP off every enemy shot that lands, per armour point. */
export const soakOf = (armourValue) => Math.max(0, Math.round(armourValue ?? 0)) * FIGHT.soakPerArmour;

/**
 * What an enemy shot of this size takes off this runner: the hit less their soak, at least soakMin while they soak anything.
 * A fight saved before v80 has plates instead (`absorb`, soak 0): a plate still stops a whole shot there, in playRound.
 */
export const landsOn = (v, hit) => ((v?.soak ?? 0) > 0 ? Math.max(FIGHT.soakMin, hit - v.soak) : hit);

/**
 * Anyone carrying a jammer may try to jam, with their tech (spec 9). The game has no jammer item yet:
 * for now a cyberdeck counts, and a tech always does (the content question goes to the owner).
 */
export const canJam = (op) => op.role === 'tech' || counted(op).some((i) => i.type === 'deck');

/** HP a physical stat adds to a close hit (2026-12-01): max(0, floor((v - strFrom) / strStep)) x strHp. Strength's on every close attack; Agility's on a counter. */
export const bodyHp = (v) => Math.max(0, Math.floor(((v ?? 0) - FIGHT.close.strFrom) / FIGHT.close.strStep)) * FIGHT.close.strHp;

/**
 * The one place a close attack's extras are gathered (2026-12-01; owner: room for fist weapons and close-combat cyberware, not built
 * yet): { roll, hp, notes }. roll is added to the Close combat roll, hp to the close hit's base (a strong hit doubles it, as weapon
 * damage). Today: Strength's HP (bodyHp). A carried item with `close: { roll, hp }` in data/gear.js adds its own (no item has one yet).
 */
export function closeBonus(op, stats) {
  const notes = [];
  let roll = 0;
  let hp = bodyHp(stats.strength?.value);
  if (hp) notes.push(`Strength +${hp} HP`);
  for (const i of counted(op)) {
    const c = GEAR[i.type]?.close;
    if (!c) continue;
    roll += c.roll ?? 0; hp += c.hp ?? 0;
    notes.push(`${GEAR[i.type].name}${c.roll ? ` +${c.roll} to the roll` : ''}${c.hp ? ` +${c.hp} HP` : ''}`);
  }
  return { roll, hp, notes };
}

/** The move whose look the stage gives a runner's burst lines (Ricochet, Through and Through): the first held move with a burst, else the
 * first held move. Picture only. */
const drawnMove = (build) => { const mvs = buildMoves(build).map((id) => MOVES[id]).filter(Boolean); return mvs.find((m) => m.pieces?.some((p) => p.what === 'burst')) ?? mvs[0] ?? null; };

/** A runner as they enter a fight: their numbers, read once (gear, traits and the approach included). */
/**
 * The weapon a runner fights with (2026-12-01): a close weapon rolls Close combat and adds the close extras to its hit. With no gun, a
 * runner fights bare-handed only when their Close combat beats their Shooting; otherwise they shoot with a street piece, as every runner
 * did before (owner, 2026-12-01, "fists when better", after bare hands for all cost the early game: docs/sims). stats: runnerOf's, or read here.
 */
export function fightWeapon(op, stats = null) {
  const carried = weaponOf(op);
  const cc = stats?.closeCombat?.value ?? effectiveStat(op, 'closeCombat').value, sh = stats?.combat?.value ?? effectiveStat(op, 'combat').value;
  const brawls = !carried.bareHands || cc > sh;
  return brawls ? carried : { ...BATTLE.unarmed, damage: carried.damage, pierce: carried.pierce };
}

/** Does this runner fight close (a close weapon, or bare hands when better)? The Duelist's jobs gate (core/mission.js finish, op.track.close). */
export const fightsClose = (op) => !!fightWeapon(op).close;

/**
 * The born traits a fight reads (2026-12-10; data/traits.js): Pack Animal's Nerve with company (packIn), Machine Hater's hit on machines and
 * Finisher's on a worn or a fresh body (bornHit). The second batch (2026-12-11), each key only when the runner has the trait: Opener's hit by
 * the round (openHit in round 1, lateHit from round lateFrom), Crowd Fighter's by the enemies up (crowdEach past crowdFrom, at most crowdMax;
 * lastHit against the last one), Plate Reader's (softHit on a body that came in with no plate; plateDmg, weapon damage points on one that did:
 * bornDamage). null when the runner has none of them. A fight saved before v123 has only the first four keys, and reads the rest as missing (0).
 */
export function bornFight(op) {
  const pack = bornFx(op, 'pack_animal'), hater = bornFx(op, 'machine_hater'), fin = bornFx(op, 'finisher');
  const open = bornFx(op, 'opener'), crowd = bornFx(op, 'crowd_fighter'), plate = bornFx(op, 'plate_reader');
  if (!pack && !hater && !fin && !open && !crowd && !plate) return null;
  return {
    packNerve: pack?.packNerve ?? 0, synthHit: hater?.synthHit ?? 0, wornHit: fin?.wornHit ?? 0, freshHit: fin?.freshHit ?? 0,
    ...(open ? { openHit: open.openHit, lateHit: open.lateHit, lateFrom: open.lateFrom } : {}),
    ...(crowd ? { crowdEach: crowd.crowdEach, crowdFrom: crowd.crowdFrom, crowdMax: crowd.crowdMax, lastHit: crowd.lastHit } : {}),
    ...(plate ? { plateDmg: plate.plateDmg, softHit: plate.softHit } : {}),
  };
}

/** `crew`: who is in the fight with them (2026-12-23), so a Veteran's or a Synergy partner's Nerve counts here as on the job's other rolls. */
export function runnerOf(op, approach, seat = 0, crew = []) {
  const max = maxHp(op);
  const hurt = op.condition?.injury === 'light' ? FIGHT.lightWoundHp : 0;
  const a = armourOf(op);
  const build = buildOf(op);
  const stats = Object.fromEntries(FIGHT_STATS.map((s) => [s, effectiveStat(op, s, { approach, crew })]));
  const w = fightWeapon(op, stats); // the weapon decides the stat (2026-12-01)
  const melee = !!w.close;
  const cb = closeBonus(op, stats);
  const closeHit = (melee ? hitOf(w.damage) : hitOf(BATTLE.bareHands.damage)) + cb.hp; // a counter from a gun carrier: the butt of it
  return {
    id: op.id, handle: op.handle, role: op.role, seat, hp: Math.max(FIGHT.hpUnit, max - hurt), max,
    absorb: 0, soak: soakOf(a.value), armourName: a.name, weapon: w.name, ap: (w.pierce ?? 0) > 0, strong: strongMargin(), hit: melee ? closeHit : hitOf(w.damage),
    melee, close: null, closeRoll: cb.roll, closeHit,
    bow: !melee && !!w.bow, // a folding bow (2026-12-06): its arrows' own picture and words; its pieces work with any weapon since 2026-12-11 (moveOf, payloadOf)
    arrow: bowLook(op, !melee && !!w.bow), // the stage's bow shot (the string's glow); picture only, null for anything but a bow
    assault: !melee && !!w.assault, // an assault rifle in hand (2026-12-10): Suppress, a player order (FIGHT.suppress)
    // The Liner (the laser blaster, 2026-12-10): `liner` gates Bank and its own moves (moveOf); `bankHit` is a bank's hit (one damage
    // less), `overHit` Overcharge's (two more); `beam` is the stage's look (the beam's colour; picture only).
    shotgun: !melee && !!w.shotgun, // the shotgun (2026-12-16): loud, heat once a fight
    liner: !melee && !!w.liner, beam: beamLook(op, !melee && !!w.liner),
    bankHit: !melee && w.liner ? hitOf(Math.max(1, w.damage - LINER.bankLess)) : null, overHit: !melee && w.liner ? hitOf(w.damage + LINER.overMore) : null,
    stringer: !melee && !!w.bow && !!specEffect(op, 'stringer'), // a Stringer with a bow in hand (2026-12-07): First arrow and Ghost kills read it
    aim: melee ? null : w.aim ?? null, closeRange: melee ? 0 : w.closeRange ?? 0, // a rifle inside (2026-12-02, save v100): Marksmanship, and its penalty at close range (atClose)
    fuse: earnedOf(op, 'short_fuse') ? 1 : 0, corner: earnedOf(op, 'corner_fighter') ? 1 : 0, // +1 to the attack roll, either weapon (owner, 2026-12-01)
    openAim: titleOn([op], 'hammer')?.openAim ?? 0, // The Hammer (2026-12-31): enemies' shots in round 1 (rattled)
    lone: loneWolf(op) ? { hit: loneWolf(op).loneHit, nerve: loneWolf(op).loneNerve } : null, // Lone Wolf (2026-12-09): read by aloneIn
    grenadier: grenadier(op), // Grenadier (a born trait, 2026-12-11): their Frost Grenade goes off twice ('throw' in playRound)
    born: bornFight(op), // Pack Animal, Machine Hater, Finisher (2026-12-10): packIn, bornHit
    notice: noticeOf(op, build), // Loudmouth, Over Here, Quiet Company (2026-12-22): pickTarget. Missing in a fight saved before v143: no effect
    duel: melee && specEffect(op, 'duelist') ? { hit: specEffect(op, 'duelist').duelHit, nerve: specEffect(op, 'duelist').duelNerve } : null, // the Duelist (2026-12-10): duelIn
    sapper: specEffect(op, 'sapper') && carriedOf(op).some((i) => i.type === 'charges') ? { heat: specEffect(op, 'sapper').heat, used: false } : null, // the Sapper (2026-12-11): sapperCharge
    fire: specEffect(op, 'firestarter') ? { more: specEffect(op, 'firestarter').burnMore } : null, // the Firestarter (2026-12-11): `put` and `fall`
    look: (!melee && w.liner && drawnMove(build)?.beamLook) || (drawnMove(build)?.look ?? specialLook(op)), // Ricochet from a Liner: the held beam banking // the stage's special-move look (data/fightLooks.js); picture only, no rule reads it
    blow: blowLook(op, melee), // a close weapon's own blow on the stage (the nunchaku's rods, 2026-12-02, save v100); picture only, null for the plain close blow
    build, used: {}, misses: 0, // { moves, payload, passives } from data/builds.js or null (op.build, save v127); `used`: each move's uses spent this fight, by id
    jammer: canJam(op), healer: canStabilise(op) || patchBonus(op, { perks: false }) > 0, medic: op.role === 'medic', // a kit makes a healer; a suture-strip perk does not
    steady: steadyHands(op), // Steady Hands (2026-12-23, save v147): added to Medical when they patch or stabilise (`mend`). Missing in a fight saved before: nothing added
    medkit: patchBonus(op, { perks: false }) > 0, // a trauma kit carried (2026-12-22): they patch and stabilise without a roll. Undefined in a fight saved before: rolls, and Protect patches any scratch, as it did
    guard: seriousGuard(op), suture: sutureOf(op) * FIGHT.sutureHeal, // perks (2026-12-22): injuryFromHp, and healOf on a healer's patch and the medic's aura; a fight saved before has neither
    cover: FIGHT.startCover, down: false, withdrawn: false, dead: false, aboard: false, stable: false, fightOn: false, downRound: null, left: false,
    stats,
    ...(canStabilise(op) ? { keeps: true } : {}), // can keep a patched-up runner alive if they go down (patchedLoss)
    ...(isPatched(op) ? { patched: true } : {}), // playing hurt (2026-12-25): the odds count what going down can cost them (patchedLoss)
    ...(op.condition?.injury === 'serious' ? { badlyHurt: true } : {}), // came in with a serious wound: going down never makes it a lighter one
  };
}

const sv = (r, s) => r.stats[s]?.value ?? 0;
/** What a runner rolls to patch or stabilise: Medical, and Steady Hands' part. */
const mend = (r) => sv(r, 'medical') + (r.steady ?? 0);
/**
 * Would they treat someone on their own orders? A medic and a trauma kit always do. Someone who can only because of Steady Hands does from
 * FIGHT.steadyTries up (2026-12-23): with poor Medical they spent every turn on it for nothing (docs/sims/trait-fixes-2026-12-23.md). By hand, always.
 */
const wouldMend = (b, r, step, byHand = false) => byHand || r.medic || r.medkit || !r.steady || fightChance(mend(r), b.diff + step) >= FIGHT.steadyTries;
/** The HP a healer's patch or a medic's aura gives this runner: the base, and more with a suture perk (the aura since slice 3 of drafts/PLAN-healing.md, 2026-12-22). */
const healOf = (r, base) => base + (r.suture ?? 0);
/**
 * Lone Wolf (a born trait, 2026-12-09): is this runner the only one in the fight? Then `r.lone` adds to their attack roll and their Nerve
 * against shots. Someone joining (a reinforcement, the standby) ends it; a crewmate going down does not (they are still in it). A fight
 * saved before the trait has no `lone` and reads nothing.
 */
export const aloneIn = (b, r) => !!r.lone && (b?.runners?.length ?? 0) === 1;
/** Pack Animal (a born trait, 2026-12-10): two or more crewmates still standing beside them. Then `r.born.packNerve` adds to Nerve against shots. */
export const packIn = (b, r) => !!r.born?.packNerve && (b?.runners ?? []).filter((x) => x.id !== r.id && present(x)).length >= 2;
/** The plates a body started the fight with (newEnemy): its kind's, and one more from the job's toughness. */
const platesAtStart = (b, e) => (ENEMIES[e.kind]?.absorb ?? 0) + ((b.toughness ?? 0) >= TOUGHNESS.plateAtStep ? 1 : 0);
/** A body already worn down: wounded, or a plate cracked (Finisher, 2026-12-10). */
export const worn = (b, e) => e.hp < e.max || e.absorb < platesAtStart(b, e);
/** A body that came into the fight behind a plate (its kind's, or the job's toughness): Plate Reader's "armoured" (2026-12-11; the 'armoured' foeTag's meaning). */
export const armoured = (b, e) => platesAtStart(b, e) > 0;
/** Crowd Fighter's part (2026-12-11): +crowdEach for each enemy up past crowdFrom, at most crowdMax; lastHit when one is left. */
const crowdHit = (k, up) => (up === 1 ? k.lastHit ?? 0 : Math.min(k.crowdMax ?? 0, Math.max(0, up - (k.crowdFrom ?? up)) * (k.crowdEach ?? 0)));
/**
 * The born traits' part of a runner's attack roll on this body: Machine Hater's and Finisher's (2026-12-10); Opener's by the round, Crowd
 * Fighter's by the enemies up and Plate Reader's on a body with no plate (the second batch, 2026-12-11).
 */
export function bornHit(b, r, e) {
  const k = r.born;
  if (!k) return 0;
  return ((k.synthHit && (ENEMIES[e.kind]?.foeTags ?? []).includes('synthetic')) ? k.synthHit : 0) + (k.wornHit || k.freshHit ? (worn(b, e) ? k.wornHit : k.freshHit) : 0)
    + (k.openHit && b.round === 1 ? k.openHit : 0) + (k.lateHit && b.round >= k.lateFrom ? k.lateHit : 0)
    + (k.crowdEach || k.lastHit ? crowdHit(k, enemiesUp(b).length) : 0) + (k.softHit && !armoured(b, e) ? k.softHit : 0);
}
/** Plate Reader (2026-12-11): HP added to a runner's hit on a body that came in behind a plate, `plateDmg` weapon damage points (hitPerDamage each). */
export const bornDamage = (b, r, e) => (r.born?.plateDmg && armoured(b, e) ? r.born.plateDmg * FIGHT.hitPerDamage : 0);
/**
 * The Duelist (2026-12-10): fighting close and one on one: the only enemy left up in the fight, or the only one left up in the group they
 * are fighting close (`r.close`). Then `r.duel` adds to their close attack and to their Nerve against shots.
 */
export function duelIn(b, r) {
  if (!r.duel || !r.melee) return false;
  const up = enemiesUp(b);
  return up.length === 1 || (r.close != null && up.filter((e) => (e.group ?? 0) === r.close).length === 1);
}
/** A Lookout on overwatch (2026-12-10), still watching: overwatch that can see this fight and has not been knocked off its perch. */
export const lookoutWatching = (b) => !!b?.overwatch?.lookout && !b.overwatch.down;
const bySeat = (a, b) => a.seat - b.seat;
/** The stat a runner attacks with: Close combat for a close weapon, Shooting (`combat`) for a gun. */
export const attackStat = (r) => (r.melee ? 'closeCombat' : r.aim ?? 'combat');
/**
 * A rifle at close range (owner, 2026-12-02): what comes off the roll when this runner shoots this enemy. Close range is a closed zone (the
 * target room, `b.closed`, from data/incidents.js ZONES `open: false`) or an enemy whose group the shooter is in among (inReach). 0 for any
 * other weapon, and for a rifle anywhere else.
 */
export const atClose = (b, r, e) => (r.closeRange && (b.closed || inReach(r, e)) ? r.closeRange : 0);
/** Speed first, then the lowest seat (2026-12-01): who acts first in a round, and who reaches a downed teammate or the van door. */
const fastFirst = (a, b) => sv(b, 'speed') - sv(a, 'speed') || bySeat(a, b);
/** Is this runner in close with this enemy (in among its group)? A fight saved before v95 has nobody close. */
export const inReach = (r, e) => r.close != null && (e.group ?? 0) === r.close;
/** The crew starts close to the first group (a stealth approach, or the jump on them: an ambush). */
export function startClose(b) { for (const r of b.runners) r.close = 0; }
/**
 * The first of `list` by `cmp`: what `[...list].sort(cmp)[0]` gives (the sort is stable: of equal ones, the earliest), without
 * sorting (2026-11-18, the speed pass). For the consistent comparators used here (numbers, no NaN). undefined for an empty list.
 */
function firstBy(list, cmp) {
  let best;
  for (let i = 0; i < list.length; i++) if (i === 0 || cmp(list[i], best) < 0) best = list[i];
  return best;
}
const lowestHp = (list) => firstBy(list, (a, b) => a.hp - b.hp || bySeat(a, b));

// --- building a fight -------------------------------------------------------------------------------

const shuffle = (a, rng) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Who the clocks send: the job's force's grunt when it has an opposition, else the district's first kind. */
const reinforceKind = (b) => OPPOSITION[b.opposition]?.grunt ?? SITE_ENEMIES[b.site]?.[0] ?? 'hired';
/**
 * The kinds a fight can bring, for the plan's "likely enemies" (2026-12-06): who it opens with (the district's kinds, or the force's
 * leader and grunts) and who its waves send, as this offer drew them. Read off a built fight; never draws.
 */
export function likelyKinds(b) {
  const site = SITE_ENEMIES[b.site] ?? SITE_ENEMIES.docks;
  const force = OPPOSITION[b.opposition];
  const opening = force ? [...(force.leader ? [force.leader] : site), force.grunt] : site;
  const waves = (b.recipe?.waves ?? []).map((w) => w.kind ?? reinforceKind(b));
  return [...new Set([...opening, ...waves])];
}

/** Does this kind break and run when too few of its sort are left? (hired guns and the standard force; `hiredTotal` counts them per group, the name kept for saved fights.) */
export const breaks = (kind) => ENEMIES[kind]?.fleeBelow != null;
/** A machine (a drone, the gun drones): it never breaks and runs, even when a raid's boss is down. */
const isSynthetic = (kind) => (ENEMIES[kind]?.foeTags ?? []).includes('synthetic');

/**
 * A new enemy. arriving: it came in during the fight (a backup call, the alarm or pressure clock, a wave) and spends
 * its first round approaching (3a): it can be attacked at its cover, but its aim and flank cards are spent unplayed,
 * and it cannot flee that round. group: who it breaks with (3c): 0 for the starting enemies, a new number for each
 * round's batch of arrivals, each pressure arrival and each wave (b.nextGroup).
 */
export function newEnemy(b, kind, rng, { arriving = false, group = 0, body = null } = {}) {
  const def = ENEMIES[kind];
  const step = b.toughness ?? 0; // the job's threat made them tougher (2026-11-18): arrivals too
  // body: { hp, absorb } a raid in waves sets from the tong's division (raidBody), in place of the kind's own and the threat's step.
  const hp = body?.hp ?? def.hp + step * TOUGHNESS.hpStep;
  const e = { n: b.enemies.length + 1, kind, hp, max: hp, absorb: body?.absorb ?? (def.absorb ?? 0) + (step >= TOUGHNESS.plateAtStep ? 1 : 0), ...(body?.hit != null ? { hit: body.hit } : {}), ...(def.foeTags?.includes('boss') ? { boss: true } : {}), cover: def.cover, out: false, fled: false, deck: shuffle([...def.deck], rng), di: 0, approaching: arriving, group, infected: null, burning: null, marked: null, exposed: null, shaken: null, pinned: null, chilled: null, frozen: null };
  b.enemies.push(e);
  if (breaks(kind)) b.hiredTotal[group] = (b.hiredTotal[group] ?? 0) + 1;
  return e;
}
const newGroup = (b) => { b.nextGroup = (b.nextGroup ?? 1) + 1; return b.nextGroup - 1; };

/**
 * A big raid's waves (2026-12-15; data/raids.js RAID_WAVES, built by core/raids.js raidWaves). b.waves: { left: [{ kinds }], every, next,
 * capAfter, body: { hp, absorb, hit, boss } }. `hit`: what a raider's shot takes at most (never more than its kind's own). A raider's body comes from the tong's division: the boss its own (plus its kind's `bossExtra`),
 * a kind behind more plates than a plain officer (the riot officer) one plate more than the rest. Spawns one wave as a new group.
 */
const raidBody = (w, kind) => {
  const def = ENEMIES[kind];
  if (def.foeTags?.includes('boss')) return { hp: w.body.boss.hp + (def.bossExtra?.hp ?? 0), absorb: w.body.boss.absorb + (def.bossExtra?.absorb ?? 0) };
  return { hp: w.body.hp, absorb: w.body.absorb + ((def.absorb ?? 0) >= 2 ? 1 : 0), ...(w.body.hit != null ? { hit: Math.min(w.body.hit, ENEMY_HIT[kind]) } : {}) };
};
function raidWave(b, rng, arriving, say = silent, kindWord = (k) => k) {
  const w = b.waves;
  const { kinds } = w.left.shift();
  const group = arriving ? newGroup(b) : 0;
  for (const kind of kinds) {
    const e = newEnemy(b, kind, rng, { arriving, group, body: raidBody(w, kind) });
    if (arriving) say('arrive', e.boss ? 'raidBoss' : 'wave', { kind: kindWord(e.kind), n: e.n, enemy: enemyName(e.kind, e.n, b.inside) }, e.boss ? { enemy: e.n } : {});
  }
  w.wave = (w.wave ?? 0) + 1;
  w.next = b.round + w.every;
  if (!w.left.length) b.cap = b.round + w.capAfter; // the last wave is in: they back off this many rounds later if the door holds
}
/** The White Paper Fan's rally: the extra HP a shot from this kind hits for while a raider with `rally` for it stands (ENEMIES.whiteFan). */
const rallyHit = (b, e) => b.enemies.reduce((n, x) => n + (!x.out && !x.fled && ENEMIES[x.kind]?.rally?.kinds.includes(e.kind) ? ENEMIES[x.kind].rally.hit : 0), 0);

/**
 * A recipe's waves as one fight meets them (wave ranges, 2026-12-03). In data/fights.js FIGHT_RECIPES a wave's `count` and `round` may be
 * a range [min, max] and its `kind` a list of kinds; each is drawn once, here, from a hash of the job and `waveKey` (the offer's id, which
 * the planning read and the run share), so the read shows the waves the run meets and no other roll moves. The fight keeps plain numbers
 * (b.recipe), so the save shape is unchanged. waveKey 'most' and 'least' take a range's hard and easy ends (the sims): 'most' the most
 * enemies at the earliest round, 'least' the fewest at the latest, each the first kind listed.
 */
export function resolveWaves(waves, job = null, waveKey = null) {
  const rng = hashRng('waves', job ?? '', waveKey ?? '');
  const end = waveKey === 'most' || waveKey === 'least' ? waveKey : null;
  const span = (v, hard) => {
    if (!Array.isArray(v)) return v;
    const [lo, hi] = v;
    if (end) return (end === 'most') === hard ? hi : lo;
    return lo + Math.floor(rng() * (hi - lo + 1));
  };
  const kindOf = (k) => (!Array.isArray(k) ? k : end ? k[0] : k[Math.floor(rng() * k.length)]);
  return waves.flatMap((w) => {
    const out = { round: span(w.round, false), count: span(w.count, true) };
    const kind = kindOf(w.kind);
    // A squad (2026-12-11, riot squads at Kidnap and Low Water): a kind that is a force with a leader (data/fights.js OPPOSITION, e.g. `riot`)
    // arrives as its leader and the rest of the count in its grunts, the same round: two plain waves, so every reader stays as it was.
    const squad = kind && !ENEMIES[kind] && OPPOSITION[kind]?.leader ? OPPOSITION[kind] : null;
    // A squad with its own size (`waveCount`: the riot squad is three strong, owner 2026-12-11) comes at that size, whatever the wave's count.
    const n = squad?.waveCount ?? out.count;
    if (squad) return [{ round: out.round, count: 1, kind: squad.leader }, ...(n > 1 ? [{ round: out.round, count: n - 1, kind: squad.grunt }] : [])];
    if (kind) out.kind = kind;
    return [out];
  }).sort((a, b) => a.round - b.round);
}
/**
 * A job's force as one offer meets it (drone variety, 2026-12-06): `opposition` is a force id, null, or a list of ids (data/fights.js
 * OPPOSITION) of which each offer draws one, once, from a hash of the job and `waveKey` (the offer's id), like a wave's kind; so the
 * planning read and the run meet the same force and no other roll moves. waveKey 'most' and 'least' (the sims) take the list's first.
 */
export function resolveOpposition(opposition, job = null, waveKey = null) {
  if (!Array.isArray(opposition)) return opposition ?? null;
  if (!opposition.length) return null;
  if (waveKey === 'most' || waveKey === 'least') return opposition[0];
  return opposition[Math.floor(hashRng('opposition', job ?? '', waveKey ?? '')() * opposition.length)];
}
/** Whether a recipe varies from offer to offer (any range or kind list). */
export const wavesVary = (waves = []) => waves.some((w) => Array.isArray(w.count) || Array.isArray(w.round) || Array.isArray(w.kind));

/**
 * Build a fight. type: 'holdHack' | 'holdExtract' | 'holdYard'. diff: the fight's base difficulty (the job's typical
 * roll). threat: the job's threat 1-5 (how many enemies start). site: a district id (who they are).
 * crew: the inside team (operatives, still standing). overwatch: an overwatchOf() read from core/battle.js
 * or null; wheels: { id, handle, value } for the driver in the van; standbyOp: the standby, who rides with
 * the van. waveKey: the offer's id, which draws the job's wave ranges (resolveWaves). rng: the run's stream (the enemies' decks are shuffled from it). Orders start as the crew's
 * defaults, visible and editable.
 */
export function buildFight({ type, diff, threat = 3, site = 'docks', opposition: forces = null, job = null, waveKey = null, crew, approach, overwatch = null, wheels = null, standbyOp = null, risk = 'steady', watched = false, raid = null, reinforce = null, help = null, lead = null, closed = false, ride = null, spots = null, run = false, helpShot = false, foes = null, nobodyDies = false }, rng) {
  const def = FIGHTS[type];
  const opposition = resolveOpposition(forces, job, waveKey); // a job may list several forces; this offer meets one
  const b = {
    engine: 2, type, stage: 0, round: 0, diff, closed: !!closed, // closed: the fight is in a closed zone (a rifle's close range, 2026-12-02)
    // ride: what the crew boards on a holdExtract, as a word (a job's `pickup`, e.g. Last Tether's launch); null reads as the van (core/fighttext.js).
    ride: ride ?? null,
    deadline: type === 'holdHack' ? FIGHT.deadline.holdHack : null, drawn: false, end: null,
    goal: { work: 0, protect: null, vanRound: FIGHT.vanRound, vanLeaves: null },
    clock: CLOCKS.alarm.startsAt, nextPressure: CLOCKS.pressure.firstRound, extras: 0, arriving: [], hiredTotal: {}, nextGroup: 1,
    enemies: [], runners: crew.map((op, i) => runnerOf(op, approach, i, crew)), threats: [],
    orders: {}, risk: { level: risk }, vanHold: null, enemyReinforce: def.enemyReinforce, friendlyReinforce: def.friendlyReinforce,
    overwatch: overwatch ? { ...overwatch, vanShots: 0 } : null, wheels, standby: null, standbyOut: false, vanUsed: false,
    heat: 0, hpLost: 0, left: [], dilemmasFired: {}, watched, site, opposition: OPPOSITION[opposition] ? opposition : null,
    // Ghost kills (the Stringer, 2026-12-07): `quiet` stays true while no gun has been fired on the crew's side (a runner's gun, a shot from
    // overwatch, a hall's turret); `bowDrops` counts enemies a bow put down. core/runfight.js endFight reads both. A fight saved before
    // v109 has neither, and is never quiet.
    quiet: true, bowDrops: 0,
    ...(nobodyDies ? { nobodyDies: true } : {}), // Story difficulty (2026-12-25): a runner can go down or be left behind, never die (mayDie)
    panes: [], // glass (2026-12-21): the panes shot out, by their spot [x, y] (core/fightmap.js paneSpots)
    // The leaders (slice 3 of the stat line, save v96; core/lead.js, numbers in data/leadership.js): `inside` (a runner's id) lends the rest of
    // the crew `nerve` while they stand (dodgeOf); `chair` { id, handle, left, peek } re-orders a runner to cover an open shot, `left` times a
    // fight (chairDirects), unless the link is cut (`cut`: the round after an enemy radio call got through). null: nobody leads.
    lead: lead ? { inside: lead.inside ?? null, nerve: lead.nerve ?? 0, chair: lead.chair ? { ...lead.chair } : null, cut: null } : null,
  };
  // A raid on a hall (holdHall): who comes and how many, the hall's turret, and the round the door holds at. raid: { kinds (or kind × count), cap, turret, foe, foeOne }.
  if (type === 'holdHall' && raid) {
    b.cap = raid.cap ?? null; b.foe = raid.foe ?? null; b.foeOne = raid.foeOne ?? null;
    b.turret = raid.turret ? { ...raid.turret } : null;
  }
  // 3d: the job's recipe (data/fights.js FIGHT_RECIPES): its authored waves (their own budget) and the cap on reactive reinforcements.
  const recipe = FIGHT_RECIPES[job] ?? null;
  b.maxExtra = recipe?.maxExtraEnemies ?? def.maxExtraEnemies ?? FIGHT.maxExtraEnemies;
  b.recipe = recipe?.waves?.length ? { waves: resolveWaves(recipe.waves, job, waveKey) } : null; // ranges drawn once (resolveWaves)
  if (approach === 'stealth') startClose(b); // a quiet way in lets the close fighters start in among them (2026-12-01)
  // First arrow (the Stringer, 2026-12-07): on a stealth approach the first Stringer with a bow looses one free shot before round 1's actions.
  b.firstArrow = approach === 'stealth' ? b.runners.find((r) => r.stringer)?.id ?? null : null;
  if (standbyOp) b.standby = runnerOf(standbyOp, approach, b.runners.length, [...crew, standbyOp]);
  // Help sent to a hit post (core/contracts.js, 2026-11-21): each joins at the start of their round.
  if (reinforce?.length) b.reinforce = reinforce.map(({ op, round }, i) => ({ runner: runnerOf(op, approach, b.runners.length + i, [...crew, op]), round }));
  // Help a big raid can send for (2026-12-15): who could come from another hall, and how many rounds after the call (sendForHelp).
  if (help?.length) b.help = { offer: help.map(({ op, delay }, i) => ({ runner: runnerOf(op, approach, b.runners.length + (b.reinforce?.length ?? 0) + i, [...crew, op]), delay })), sent: null };
  // The way out after going loud (2026-12-19, the owner's picks in docs/mockups/2026-12-19-run-and-gun): `run`, Run and gun, a van fight
  // played without orders, the van in at FIGHT.run.vanRound, half the crew in the open each round while it bounds, the downed carried and nobody
  // left behind (core/runfight.js carries them; leave below); `helpShot`, Dig in, help's first shot as it arrives (helpArrives).
  if (run) { b.run = true; b.goal.vanRound = FIGHT.run.vanRound; }
  if (helpShot) b.helpShot = true;
  if (type === 'holdHack') {
    const tech = [...b.runners].sort((x, y) => (y.role === 'tech') - (x.role === 'tech') || sv(y, 'tech') - sv(x, 'tech') || bySeat(x, y))[0];
    b.goal.protect = tech?.id ?? null;
  }
  if (type === 'holdHall' && raid) {
    if (raid.waves) {
      // A big raid comes in waves (2026-12-15): the first is at the door, the rest follow (startRound); the door holds only after the last.
      b.waves = { left: raid.waves.left.map((x) => ({ kinds: [...x.kinds] })), every: raid.waves.every, capAfter: raid.waves.capAfter, body: raid.waves.body, next: 0, wave: 0 };
      b.cap = null;
      raidWave(b, rng, false);
    } else for (const kind of raid.kinds ?? Array(raid.count).fill(raid.kind)) newEnemy(b, kind, rng); // kinds (2026-12-11, core/raids.js raidKinds); kind × count before
    b.orders = defaultOrders(b);
    b.showcaseSeed = Math.floor(rng() * 2 ** 32);
    if (spots) b.spots = spots;
    return b;
  }
  // A journey's fight (2026-12-24, core/expeditions.js): a yard fight against its own people, `foes` { left: [{ kinds }], every, capAfter, body },
  // in waves as a big raid's (raidWave). Nobody else is called in, and it is won when the last wave is down or gone.
  if (type === 'holdYard' && foes) {
    b.waves = { left: foes.left.map((x) => ({ kinds: [...x.kinds] })), every: foes.every, capAfter: foes.capAfter, body: foes.body, next: 0, wave: 0 };
    b.maxExtra = 0;
    raidWave(b, rng, false);
    b.orders = defaultOrders(b);
    b.showcaseSeed = Math.floor(rng() * 2 ** 32);
    if (spots) b.spots = spots;
    return b;
  }
  const kinds = SITE_ENEMIES[site] ?? SITE_ENEMIES.docks;
  const count = COUNT_BY_THREAT[clamp(Math.round(threat), 1, 5)];
  b.toughness = TOUGHNESS_BY_THREAT[clamp(Math.round(threat), 1, 5)];
  const force = OPPOSITION[opposition];
  if (force) {
    // The leader is the district's own kind (or the force's own leader, a drone force's gun platform); everyone else is the force's grunt.
    const leader = kinds[Math.floor(rng() * kinds.length)]; // drawn either way, so the force's grunts draw as before
    newEnemy(b, force.leader ?? leader, rng);
    for (let i = 1; i < count + force.extra; i++) newEnemy(b, force.grunt, rng);
  } else for (let i = 0; i < count; i++) newEnemy(b, kinds[Math.floor(rng() * kinds.length)], rng);
  // The way out (2026-11-17): when the hack is done the alarm brings the opening force's like again, and the fight is won only when they are beaten. A fight saved before this has no `wayOut` and still ends with the hack.
  if (type === 'holdHack') b.wayOut = b.enemies.map((e) => e.kind).slice(0, Math.max(1, Math.ceil(b.enemies.length * FIGHT.wayOutShare)));
  b.orders = defaultOrders(b);
  // The showcase seed (0b): the build's last draw, so it moves no other roll. Showcase rolls are a pure hash of it.
  b.showcaseSeed = Math.floor(rng() * 2 ** 32);
  if (spots) b.spots = spots; // the planning read's map, for the shotgun's cone (core/squad.js; a run sets its own, runfight.js startFight)
  return b;
}

// --- orders ----------------------------------------------------------------------------------------

const PRIORITY = ['protected', 'radio', 'low'];
const order = (duty, target = null, fallback = null, priority = PRIORITY) => ({ duty, target, fallback, priority, byStage: null });
const fb = (duty, target = null) => ({ duty, target });
const capableSupport = (r) => r.medic || (r.jammer && sv(r, 'tech') >= sv(r, attackStat(r)));
// Someone with a move still to use is left to attack when the crew's defaults pick protectors (2026-11-17): a protector shields instead of
// attacking, so a Ricochet carrier on a protect order would never fire. They protect only when nobody else can.
// Only a move that fires on an attack (Ricochet, and the bow's: Through and Through on a kill, Pinning Shot on a hit): a Counter fires
// when they are shot at, so its carrier may protect.
// A move that works on every hit or kill (Pinning Shot, Stare Down) is never used up, so it holds its carrier off Protect all fight. That suits a
// fighter; a medic or a hacker who can use what they carry protects as they would without it (2026-12-24; docs/sims/protect-orders-2026-12-24.md).
const ATTACK_WHEN = ['onAttack', 'onHit', 'onKill'];
const hasMove = (r) => movesOf(r).some((mv) => !spent(r, mv) && (mv.uses || !capableSupport(r)) && mv.pieces?.some((p) => ATTACK_WHEN.includes(p.when)));
// Armour counts as HP: a plate (fights saved before v80) as plateHp, a soak as what it takes off FIGHT.soakShots shots.
const guard = (r) => r.max + r.absorb * FIGHT.plateHp + (r.soak ?? 0) * FIGHT.soakShots;
const toughest = (b, list) => [...list].sort((x, y) => hasMove(x) - hasMove(y) || guard(y) - guard(x) || bySeat(x, y));

/** The runner best placed to cover others (most HP plus armour, ties lowest seat), not the specialist. */
export const bestProtector = (b) => toughest(b, b.runners.filter((r) => r.id !== b.goal.protect))[0] ?? null;

/**
 * The crew's own orders for one runner (spec section 12, settled 2026-11-11), built from the fight as it
 * is. holdHack: the technician works; the two toughest others protect the technician (fallback attack);
 * everyone else supports if a medic or a jammer with tech at least their combat, else attacks (fallback
 * protect the technician). holdExtract: hold stage, the best protector covers the lowest-HP runner
 * (fallback attack) and the rest attack, the lowest-HP runner's attackers first; board stage, the
 * protector covers (fallback board) and the rest board (fallback hold).
 */
export function defaultOrderFor(b, r) {
  if (b.type === 'holdHack') {
    // Stage 0 the hack, stage 1 the way out (everyone attacks: the work is done and nobody has anyone to cover).
    const hack = (() => {
      if (r.id === b.goal.protect) return order('push', null, fb('hold'));
      const guards = toughest(b, b.runners.filter((x) => x.id !== b.goal.protect)).slice(0, 2).map((x) => x.id);
      if (guards.includes(r.id)) return order('protect', 'protected', fb('attack'));
      return capableSupport(r) ? order('support', null, fb('protect', 'protected')) : order('attack', null, fb('protect', 'protected'));
    })();
    hack.byStage = { 0: { ...hack, byStage: null }, 1: order('attack', null, fb('hold'), ['low', 'radio']) };
    return hack;
  }
  const prot = bestProtector(b)?.id === r.id;
  const o = order('attack', null, fb('hold'), ['low', 'radio']);
  o.byStage = {
    0: prot ? order('protect', null, fb('attack')) : order('attack', null, fb('hold'), ['low', 'radio']),
    1: prot ? order('protect', null, fb('push')) : order('push', null, fb('hold')),
  };
  return o;
}

/** The crew's orders for everyone in the fight now. */
export const defaultOrders = (b) => Object.fromEntries(b.runners.map((r) => [r.id, defaultOrderFor(b, r)]));

/** What a runner is ordered this stage (the order's own stage entry, if it has one). */
export function orderOf(b, r) {
  const o = b.orders[r.id] ?? defaultOrderFor(b, r);
  return o.byStage?.[b.stage] ?? o;
}

// --- the state of a fight --------------------------------------------------------------------------

const present = (r) => !r.down && !r.withdrawn && !r.dead && !r.aboard;
export const standing = (b) => b.runners.filter(present);
// A drone the cyberdeck has taken over (e.hacked, slice 3) is not an enemy while it lasts: it neither shoots the crew nor is shot.
export const enemiesUp = (b) => b.enemies.filter((e) => !e.out && !e.fled && !e.hacked);
const runner = (b, id) => b.runners.find((r) => r.id === id) ?? null;
const outsideDown = (b) => b.runners.filter((r) => r.down && !r.aboard && !r.dead && !r.withdrawn);
const boardingStage = (b) => b.type === 'holdExtract' && b.stage === 1;
const committed = (b) => b.risk.level === 'committed';
const doorSlots = (b) => FIGHT.doorSlots + (b.standby && !b.standbyOut ? 1 : 0);

/** HP at or under which this runner pulls out at round start (cautious half, steady a third and at least minHp, each rounded up to a whole hpUnit; committed never). */
export function riskThreshold(b, r) {
  const level = r.guest && b.risk.level === 'committed' ? 'steady' : b.risk.level; // a runner nobody sent for never fights to the end (2026-12-25)
  return level === 'cautious' ? roundUpHp(r.max / 2) : level === 'steady' ? Math.max(FIGHT.risk.steady.minHp, roundUpHp(r.max / FIGHT.risk.steady.pullDiv)) : FIGHT.risk.committed.pullAt;
}
/** A runner the player chose to keep in at their pull-out point stays in until they lose more HP (r.stayHp, set by keepIn). */
const keptIn = (r) => r.stayHp != null && r.hp >= r.stayHp;
/** Is this runner at the point where their risk level pulls them out, and not kept in? */
export const atPullOut = (b, r) => r.hp <= riskThreshold(b, r) && !keptIn(r);
/** The runners standing at their pull-out point (not while the van is there: pulling out then means boarding). */
export const pullOutSubjects = (b) => (boardingStage(b) ? [] : standing(b).filter((r) => !r.guest && atPullOut(b, r))); // a runner nobody sent for decides for themself
/** The player's answer "keep them in": these runners fight on until they lose more HP. */
export function keepIn(b, ids) { for (const r of b.runners) if (ids.includes(r.id)) r.stayHp = r.hp; }

// --- the incoming-shot formula ---------------------------------------------------------------------

/**
 * How hard a runner is to hit (2026-12-01, owner): (2 x Nerve + Agility) / 3 (FIGHT.dodge), where the shot read cool before. Agility
 * equal to Nerve changes nothing; a fight saved before v95 has no Agility on its runners and reads Nerve alone, as it did.
 */
export const dodgeOf = (r, b = null) => {
  const nerve = sv(r, 'cool') + leaderNerve(b, r) + (aloneIn(b, r) ? r.lone.nerve : 0) + (packIn(b, r) ? r.born.packNerve : 0) + (duelIn(b, r) ? r.duel.nerve : 0);
  const agi = r.stats.agility?.value;
  return agi == null ? nerve : (FIGHT.dodge.nerve * nerve + agi) / (FIGHT.dodge.nerve + 1);
};
/** The Nerve an inside leader lends this runner (slice 3): the rest of the crew, while the leader stands in the fight. */
export const leaderNerve = (b, r) => {
  const id = b?.lead?.inside;
  if (!id || id === r.id || !b.lead.nerve) return 0;
  const l = b.runners.find((x) => x.id === id);
  return l && present(l) ? b.lead.nerve : 0;
};

/** The Hammer (an earned trait, 2026-12-31): how much less every enemy shot has in the first round, off the chance as it stands, so it counts at the ceiling too. The best one in the fight, never two together. */
const rattled = (b) => (b.round === 1 ? Math.max(0, ...b.runners.map((r) => (present(r) ? r.openAim ?? 0 : 0))) : 0);

/**
 * The chance a shot hits a runner: clamp((11 + aimStep - (dodge - base) - cover - hunkerStep) / 20), dodge from dodgeOf. The
 * one function previews and the round both use (shown = used). open: they are making for the van, in the
 * open this round; hunker also raises cover a step.
 */
export function aimChance(b, r, { hunker = false, open = false } = {}) {
  let cover = open ? 'open' : r.cover;
  if (hunker) cover = better(cover);
  const cool = dodgeOf(r, b) - b.diff;
  return Math.max(FIGHT.aimFloor, clamp((11 + FIGHT.aimStep - cool - FIGHT.cover[cover] - (hunker ? FIGHT.hunkerStep : 0)) / 20, FIGHT.aimFloor, FIGHT.aimCeil) - rattled(b) / 20);
}

/**
 * A fight's difficulty from the job's (the incident's) difficulty: FIGHT.ease lower, because a job's roll is taken by
 * the crew's best with their bonuses and a fight tests every runner on their own stats. The run (runfight.js) and the
 * planning read (squad.js) both come through here, so shown is used.
 */
export const fightDiff = (jobDiff) => jobDiff - FIGHT.ease;
/** The difficulty a crew attack rolls against (before its step and the cover): the fight's, with its climb above attackClimbFrom scaled by attackClimbShare. */
export const attackDiff = (diff) => (FIGHT.attackClimbShare !== 1 && diff > FIGHT.attackClimbFrom ? Math.round(FIGHT.attackClimbFrom + FIGHT.attackClimbShare * (diff - FIGHT.attackClimbFrom)) : diff);

// --- the telegraph ---------------------------------------------------------------------------------

function draw(b, e, rng) {
  for (let tries = 0; tries < 8; tries++) {
    if (e.di >= e.deck.length) { shuffle(e.deck, rng); e.di = 0; }
    const kind = e.deck[e.di++];
    // A fight that never takes reinforcements (a raid, holdHall): a backup call goes nowhere, so it is played as an alarm, a radio call with
    // nothing to feed, as a police raider's alarm already is (2026-12-11: corporate security raiding a Glass Heights hall shot every round
    // with it skipped, a third more than the police; scripts/sim-raids.mjs). Elsewhere, with the backup used up, it is skipped as before.
    if (kind === 'backup' && !b.enemyReinforce) return 'alarm';
    if (kind === 'backup' && b.extras >= b.maxExtra) continue; // nothing left to send
    return kind;
  }
  return 'aim';
}

/**
 * What a runner does to whom enemies aim at (2026-12-22, save v143): { draw, ability, above, evade }, or null for nearly everyone. `draw` is
 * Loudmouth's (born), `ability` and `above` Over Here's (a passive, data/builds.js), `evade` Quiet Company's (born). Read by pickTarget.
 */
export function noticeOf(op, build = buildOf(op)) {
  const draw = bornFx(op, 'loudmouth')?.draw ?? 0;
  const evade = bornFx(op, 'quiet_company')?.evade ?? 0;
  const n = (build?.passives ?? []).map((id) => PASSIVES[id]?.notice).find(Boolean);
  return draw || evade || n ? { draw, ability: n?.ability ?? 0, above: n?.above ?? 0, evade } : null;
}
/** The chance this runner draws a shot meant for a crewmate, now: the born part, and the ability's on top while over `above` of their HP. */
export const drawOf = (r) => Math.min(1, (r.notice?.draw ?? 0) + (r.notice?.ability && r.hp > r.max * r.notice.above ? r.notice.ability : 0));

/**
 * Whom an enemy's shot or flank goes for. First the protected runner (protectFocus), else the lowest HP (targetFocus), else anyone standing.
 * Then, only when someone standing has a `notice`, one more roll each way: `evade`, the chance a pick on them goes to someone else instead
 * (never the technician at a hack: everyone can see who that is); and `drawOf`, the chance a pick on somebody else comes to them. However many
 * draw, it is one roll at the strongest's chance, shared between them by their chances, so two never add up. With no `notice` it draws
 * from rng exactly as it did before v143. targetShares below is the same rule worked out: change both together.
 */
function pickTarget(b, rng) {
  const up = standing(b);
  if (!up.length) return null;
  const prot = b.goal.protect && up.find((r) => r.id === b.goal.protect);
  let t;
  if (prot && rng() < FIGHT.protectFocus) t = prot;
  else if (rng() < FIGHT.targetFocus) t = lowestHp(up);
  else t = up[Math.floor(rng() * up.length)];
  if (t !== prot && t.notice?.evade && up.length > 1 && rng() < t.notice.evade) { const rest = up.filter((r) => r !== t); t = rest[Math.floor(rng() * rest.length)]; }
  const loud = up.filter((r) => drawOf(r) > 0);
  if (loud.length && !loud.includes(t) && rng() < Math.max(...loud.map(drawOf))) {
    let at = rng() * loud.reduce((n, r) => n + drawOf(r), 0);
    t = loud.find((r) => (at -= drawOf(r)) < 0) ?? loud.at(-1);
  }
  return t.id;
}
/**
 * The chance each standing runner is the one an enemy goes for, right now: [{ id, share }], adding up to 1. pickTarget's rule worked out
 * instead of rolled, so the planning read can say who will be shot at (tests/drawfire.test.js holds the two together). Never draws.
 */
export function targetShares(b) {
  const up = standing(b);
  if (!up.length) return [];
  const n = up.length;
  const prot = b.goal.protect && up.find((r) => r.id === b.goal.protect);
  const free = prot ? 1 - FIGHT.protectFocus : 1;
  const low = lowestHp(up);
  let p = up.map((r) => (r === prot ? FIGHT.protectFocus : 0) + free * ((r === low ? FIGHT.targetFocus : 0) + (1 - FIGHT.targetFocus) / n));
  if (n > 1) {
    const lost = p.map((x, i) => x * (up[i] === prot ? 0 : up[i].notice?.evade ?? 0));
    const sum = lost.reduce((a, x) => a + x, 0);
    p = p.map((x, i) => x - lost[i] + (sum - lost[i]) / (n - 1));
  }
  const draws = up.map(drawOf);
  const c = Math.max(...draws);
  if (c > 0) {
    const sum = draws.reduce((a, x) => a + x, 0);
    const others = p.reduce((a, x, i) => a + (draws[i] ? 0 : x), 0);
    p = p.map((x, i) => (draws[i] ? x + (c * others * draws[i]) / sum : x * (1 - c)));
  }
  return up.map((r, i) => ({ id: r.id, share: p[i] }));
}

/**
 * Draw and reveal each enemy's threat for the round, with its target and shown chance. Draws from rng
 * (the one place a round's threats are drawn); the previews and orders then read b.threats.
 */
export function telegraph(b, rng) {
  b.threats = [];
  for (const e of enemiesUp(b)) {
    // Chilled (2026-12-11): a shot held from an earlier round comes now, late, instead of a new card (no draw): at the same runner while they
    // stand, else the lowest; a perch shot only while the sniper is still up there. It is the enemy's threat this round, shown and rolled as any.
    if (e.chilled?.held && e.chilled.heldRound < b.round) {
      const h = e.chilled.held; e.chilled.held = null; e.chilled.late = b.round;
      const late = { id: `${b.round}.${e.n}`, kind: h.kind, enemy: e.n, target: null, shieldedBy: null, cancelled: false, shown: null, hit: h.hit, late: true };
      if (THREATS[h.kind].target === 'runner') {
        const up = standing(b);
        late.target = up.some((r) => r.id === h.target) ? h.target : up.length ? lowestHp(up).id : null;
        if (!late.target) continue;
      }
      if (h.kind === 'aim') late.shown = aimChance(b, runner(b, late.target));
      if (h.kind === 'perch') { if (!b.overwatch || b.overwatch.down) continue; late.shown = FIGHT.sniper.aim; }
      b.threats.push(late);
      continue;
    }
    const kind = draw(b, e, rng);
    // 3a: an enemy in its approach round draws as normal (its deck moves on), but a drawn aim or flank is spent unplayed:
    // no threat, and no target roll either (the target roll is never drawn for an approaching enemy, whatever the card).
    // Radio cards (backup, alarm) are played as normal.
    if (e.approaching && THREATS[kind].target === 'runner') continue;
    // Faltered (2026-12-15): help came through the door this round, and this raider's card is spent unplayed.
    if (e.faltered === b.round) continue;
    // Pinned (2026-12-06) with no action lost yet: the card is spent unplayed, whatever it is, and the pin is used up.
    if (e.pinned && !e.pinned.spent) { e.pinned.spent = b.round; continue; }
    // Frozen (2026-12-11) with no action lost yet: the same, the card spent unplayed.
    if (e.frozen && e.frozen.spent == null) { e.frozen.spent = b.round; continue; }
    let target = null;
    if (THREATS[kind].target === 'runner') {
      target = pickTarget(b, rng);
    }
    if (THREATS[kind].target === 'runner' && !target) continue;
    const t = { id: `${b.round}.${e.n}`, kind, enemy: e.n, target, shieldedBy: null, cancelled: false, shown: null, hit: 0 };
    if (kind === 'aim') { t.shown = aimChance(b, runner(b, target)); t.hit = (e.hit ?? ENEMY_HIT[e.kind]) + spread(rng, e.hit ?? ENEMY_HIT[e.kind]) + rallyHit(b, e); } // e.hit: a big raid's raider (raidBody)
    // Chilled before its card came up: the card is held at the draw and comes next round, late. It is never this round's threat, so nothing
    // shows it as incoming (what was shown is what is rolled); the round's line `chillHeld` and the enemy's card say it is held.
    if (e.chilled && !e.chilled.held && e.chilled.late == null) { e.chilled.held = { kind, target, hit: t.hit }; e.chilled.heldRound = b.round; e.chilled.heldAtDraw = true; continue; }
    b.threats.push(t);
  }
  // The perch spotted (FIGHT.sniper): the first aim may turn on the sniper. Only a spotted perch draws this roll, so a fight without one draws as before.
  if (perchSpotted(b)) {
    const t = b.threats.find((x) => x.kind === 'aim');
    if (t && rng() < FIGHT.sniper.turn) { t.kind = 'perch'; t.target = null; t.shown = FIGHT.sniper.aim; }
  }
  return b.threats;
}

// --- resolving orders into actions -----------------------------------------------------------------

/**
 * Planned damage that already covers an enemy's HP (and armour) means later attackers skip it. Each plan is a plain hit
 * { ap, hit }: a piercing one counts whole; the others crack the plates first, one each (plateHp off), the rest counts.
 */
function covered(e, res) {
  let plates = e.absorb; let total = 0;
  for (const p of res.damage[e.n] ?? []) {
    if (p.ap || plates === 0) total += p.hit;
    else { plates -= 1; total += Math.max(0, p.hit - FIGHT.plateHp); }
  }
  return total >= e.hp;
}

const shotValue = (t, b) => (t && t.kind === 'aim' ? t.shown * landsOn(runner(b, t.target), t.hit) : 0); // what it would take off its target, after their soak

/** Enemies in the order an attacker takes them: by the priority words in turn, then lowest n. */
function enemyOrder(b, list, priority) {
  const lowest = lowestHp(standing(b));
  const key = (e) => {
    const t = b.threats.find((x) => x.enemy === e.n);
    return priority.map((p) => (p === 'protected' ? (t && b.goal.protect && t.target === b.goal.protect ? 0 : 1)
      : p === 'radio' ? (t && RADIO(t) ? 0 : 1)
        : p === 'low' ? (t && lowest && t.target === lowest.id ? 0 : 1)
          : p === 'exposed' ? -shotValue(t, b)
            : p === 'approaching' ? (e.approaching ? 0 : 1) : 1));
  };
  const keys = new Map(list.map((e) => [e, key(e)])); // each enemy's key once (the same keys the comparisons read)
  return [...list].sort((x, y) => {
    const kx = keys.get(x); const ky = keys.get(y);
    for (let i = 0; i < kx.length; i++) if (kx[i] !== ky[i]) return kx[i] - ky[i];
    return x.n - y.n;
  });
}

// --- the build vocabulary: the generic trigger step (2026-11-19, drafts/PROPOSAL-build-vocabulary.md) -----------------------------
// A piece (data/builds.js `pieces`) is { when, if?, who, what } in the words below and never names another piece; when a trigger fires,
// every piece listening for it runs, in a fixed order (the move's, then the payload's). Adding a piece made of these words is data only.
export const VOCAB = {
  when: ['onAttack', 'onHit', 'onCrack', 'onKill', 'onMissed', 'onDowned', 'onLand', 'onFall', 'onAim', 'onApplied', 'onMateHit', 'onShield', 'onPlate'], // onMateHit: an enemy's shot hurt another runner (Payback); onShield: the runner took a shot for another (I've Got You); onPlate: a hit broke a plate and left the target up, whether or not it hurt them (Breacher) (all 2026-12-24)
  // onDowned: a crewmate went down (Jump Start, 2026-12-12) // onMissed: an enemy shot at the runner missed (the Counter, 2026-12-01)
  // Combo batch 1 (2026-12-12, drafts/PROPOSAL-combo-batch-1.md): onLand, a runner's attack got past the plate, before the kill check (the one
  // trigger that changes the hit itself: `more`); onFall, an enemy the runner dropped or put a status on goes down to anything, a tick included.
  // Cash In as a move (2026-12-13): `loaded` n, at least n enemies carry a status; `inMove`, the hit is one of the move's own (its burst, or Rend's free hit): a payoff meant for the showcase only. `onApplied` (Rend, 2026-12-13): a status was just put on a body; `attack` is one plain attack on the who.
  if: ['enemiesUp', 'targetHas', 'targetTag', 'loaded', 'inMove', 'groupUp'], // groupUp n: at least n enemies up in the target's group (Both Barrels, 2026-12-17) // targetTag: the target's kind carries the tag (data/fights.js foeTags; Surge Rounds, 2026-12-06)
  // targetHas: a status, or a family of them (HAS_GROUPS: 'dot', infected or burning; 'any', any status; 2026-12-12)
  // onAim (2026-12-12, the uptime pass): the runner has no named target and is choosing one; `loaded` is the enemy carrying the most statuses (none: no say).
  who: ['target', 'nextInGroup', 'nearest', 'shooter', 'group', 'downed', 'self', 'loaded', 'loadedFirst', 'covered'], // covered: the runner a shield was for (I've Got You)
  // downed: the crewmate who just went down (Jump Start) // shooter: the enemy whose shot missed; group: every other enemy up in the target's group (the Frost Grenade: those without the status); self: the runner
  what: ['burst', 'apply', 'spread', 'strike', 'shock', 'charge', 'throw', 'blast', 'revive', 'more', 'splash', 'refresh', 'aim', 'attack', 'heavy', 'knock', 'barrels'], // heavy (Slug), knock, barrels: the shotgun's pieces (2026-12-17; data/builds.js) // revive (Jump Start, 2026-12-12): { revive: HP }, the downed crewmate back on their feet with that HP, no roll; // blast (the Frag Grenade, 2026-12-11): in place of the attack, no roll, { blast: HP } on each of the who, a plate taking its share as from a shot; // throw (the Frost Grenade, 2026-12-11): in place of the attack, no roll and no damage, { throw: status } on each of the who; // charge (Overcharge, the Liner's, 2026-12-10): one shot at LINER.overMore more damage, then it vents a round; strike: one close attack on the who, Agility added to its hit (the Counter); shock: HP straight off the body, past any plate (Surge Rounds)
  status: ['infected', 'burning', 'marked', 'exposed', 'shaken', 'pinned', 'chilled', 'frozen'],
};
// The statuses (part B, 2026-11-19, the owner's first set; drafts/HANDOFF-build-vocab-next.md). Each sits on an enemy as a field of its
// name (e.infected, e.burning, ...) or null. What each does by itself, all here and in playRound:
//   infected  loses the payload's dot.tick HP at each round's end (from the round after), for dot.rounds or until it falls
//   burning   the same tick, its own payload's numbers; never spreads by itself (owner, 2026-11-19: a plain burn)
//   marked    nothing: a mark other pieces read (`if: { targetHas: 'marked' }`)
//   exposed   the next hit it takes from the crew or the overwatch ignores its plate; that hit uses it up
//   shaken    counts as gone for its group's flee check (only bodies that break run; on the others it does nothing)
//   pinned    loses its next action (2026-12-06, the bow's Pinning Shot and Surge Arrow): put on before the threats resolve, it cancels
//             the body's threat this round; on a body with none left this round, the card it draws next round is spent unplayed (telegraph).
//             Used up then (`spent`), and cleared at that round's end, so a body loses at most one action a round to it.
//   chilled   (2026-12-11, Ice Rounds; docs/BATTLES.md "Cryo: chilled and frozen") its shot is held a round: a shot still to come this round
//             is held as the threats resolve (cancelled, `held`); a body chilled before its card is drawn has that card held at the draw.
//             Next round the held shot comes instead of a new card (`late`), and the status is gone at that round's end. Falling while a
//             held or late shot is still to come says so (`neverFired`).
//   frozen    a second chill on a chilled body (never on a kind tagged CRYO.noFreeze): it loses its next action as `pinned` does, a held
//             shot included, and is brittle while frozen: the next landed hit from the crew or the overwatch ignores its plate, lands
//             double and shatters it (the status goes); a shatter that drops it throws CRYO.shard HP into the next of its group. It thaws
//             at the end of the round after the one it lost its action in.
// The guardrails are the engine's: a status never stacks or renews, an immune body shrugs it (once a body) and never passes it on.
export const DOTS = ['infected', 'burning'];
export const STATUSES = VOCAB.status;
// The families `targetHas` reads as well as a single status (combo batch 1, 2026-12-12): a payoff reads a family, so a new DoT or status joins
// every payoff that reads it with no change to the payoff. `more`: Cash In's extra HP a hit, per status the target carries (statusCount).
export const HAS_GROUPS = { dot: DOTS, any: STATUSES };
/** Does the body carry the status, or any status of the family? */
export const carries = (e, st) => !!e && (HAS_GROUPS[st] ? HAS_GROUPS[st].some((x) => e[x]) : !!e[st]);
/** How many statuses the body carries. */
export const statusCount = (e) => STATUSES.reduce((n, st) => n + (e?.[st] ? 1 : 0), 0);

/** The pieces a runner carries that listen for `when`, in the fixed order (move, then payload): [{ piece, from }] (`from`: the move or payload). */
// Each move's or payload's listeners for a trigger, read once (the data never changes in play; the planning odds replay many fights).
const listening = new WeakMap();
const listenersOf = (from, when) => {
  let byWhen = listening.get(from);
  if (!byWhen) listening.set(from, (byWhen = new Map()));
  let list = byWhen.get(when);
  if (!list) byWhen.set(when, (list = (from.pieces ?? []).filter((p) => p.when === when).map((piece) => ({ piece, from }))));
  return list;
};
const NONE = Object.freeze([]);
/** onAim (the uptime pass, 2026-12-12): with no target named, a runner whose pieces say `aim` at the `loaded` goes for the enemy carrying the most statuses
 * (the first in the rules' order on a tie), if any carries one and the piece's `if` holds on it. null: no say, the rules' order stands. */
const aimedAt = (b, r, list) => {
  for (const { piece } of piecesOn(r, 'onAim')) {
    if (piece.what !== 'aim' || piece.who !== 'loaded') continue;
    let best = null; let most = 0;
    for (const e of list) { const n = statusCount(e); if (n > most && pieceHolds(b, piece.if, e)) { best = e; most = n; } }
    if (best) return best;
  }
  return null;
};
export const piecesOn = (r, when) => {
  const mvs = movesOf(r); const pay = payloadOf(r);
  if (!mvs.length && !pay) return NONE;
  if (mvs.length === 1 && !pay) return listenersOf(mvs[0], when);
  if (!mvs.length) return listenersOf(pay, when);
  const out = [];
  for (const mv of mvs) out.push(...listenersOf(mv, when));
  if (pay) out.push(...listenersOf(pay, when));
  return out;
};

/** An enemy's cover as a shot at it faces it: a step worse in the round it is knocked back (Knocked Back, the shotgun's, 2026-12-17). */
export const coverOf = (b, e) => (e.knocked === b.round ? COVERS[Math.max(0, COVERS.indexOf(e.cover) - 1)] : e.cover);
/** Does a piece's `if` hold now? (No condition always holds.) */
export const pieceHolds = (b, cond, e = null) => !cond || !((cond.enemiesUp != null && enemiesUp(b).length < cond.enemiesUp) || (cond.loaded != null && enemiesUp(b).filter((x) => statusCount(x) > 0).length < cond.loaded) || (cond.targetHas != null && !carries(e, cond.targetHas))
  || (cond.targetTag != null && !(ENEMIES[e?.kind]?.foeTags ?? []).includes(cond.targetTag))
  || (cond.groupUp != null && enemiesUp(b).filter((x) => (x.group ?? 0) === (e?.group ?? 0)).length < cond.groupUp));

/** A status as it sits on a body, made from the payload that carries it: `infected` takes the payload's `dot` (the first infection stands). */
const dot = (pay, by, round) => ({ tick: pay.dot.tick, left: pay.dot.rounds, by, round, payload: pay.id });
const mark = (pay, by, round) => ({ by, round, payload: pay.id });
const chill = (pay, by, round) => ({ by, round, payload: pay.id, held: null, heldRound: null, late: null, fired: false });
const STATUS = { infected: dot, burning: dot, marked: mark, exposed: mark, shaken: mark, pinned: mark, chilled: chill, frozen: mark };
/** Whether a status would do anything on this body, so `nextInGroup` passes over one it would be wasted on (part B): an exposed body needs a
 * plate left to skip; a shaken one must be a kind that breaks and runs. The others always act. */
const canAct = (e, st) => (st === 'exposed' ? e.absorb > 0 : st === 'shaken' ? breaks(e.kind) : true);
/** Each status's log line key (data/fightText.js). */
const STATUS_LINE = { infected: 'infect', burning: 'burn', marked: 'mark', exposed: 'expose', shaken: 'shake', pinned: 'pin', chilled: 'chill', frozen: 'freeze' };

/** Can the runner play this move with what is in their hand: a gun move needs a gun (owner, 2026-12-01), a Liner move a Liner
 * (2026-12-10); the bow's pieces work with any weapon once learned (2026-12-11)? */
const playable = (r, mv) => !!mv && !(mv.gun && r.melee) && !(mv.liner && !r.liner) && !(mv.shotgun && !r.shotgun); // the shotgun's pieces: a shotgun in hand (2026-12-17)
/** The runner's moves as the fight plays them (five shared slots, save v127, 2026-12-12): the held moves their hand can play, in the
 * order learned. Several may be held; each keeps its own uses (`spent`), and one action fires at most one of them. */
export const movesOf = (r) => { const ids = buildMoves(r.build); if (!ids.length) return NONE; const out = ids.map((id) => MOVES[id]).filter((mv) => playable(r, mv)); return out.length ? out : NONE; };
/** The runner's first playable move, or null (the planning advice and the stage name one). */
export const moveOf = (r) => movesOf(r)[0] ?? null;
/** Has the runner spent this move's uses this fight (`uses`, one when unset)? */
export const spent = (r, mv) => (r.used?.[mv.id] ?? 0) >= (mv.uses ?? 1);
/** Spend one use of the move. */
const spend = (r, mv) => { r.used = { ...(r.used ?? {}), [mv.id]: (r.used?.[mv.id] ?? 0) + 1 }; };
/** The runner's payload as the fight plays it, or null: a bow payload (Surge Arrow) needs a bow. */
export const payloadOf = (r) => PAYLOADS[r.build?.payload] ?? null; // any weapon carries any payload, Surge Arrow included (2026-12-11)
/** Is the body outside what the payload can touch: immune to it (said), or not of the kind it works on (`only`, said nothing)? */
const untouched = (kind, id) => immuneTo(kind, id) || offTarget(kind, id);

/** How many enemies must be up for a move to fire by itself (its onAttack piece's `if`; 1 with no condition). The planning advice reads it. */
export const moveNeedsUp = (mv) => (mv?.pieces ?? []).find((p) => p.when === 'onAttack')?.if?.enemiesUp ?? 1;

/** The runner's move if it is ready to fire by itself now: they have one, a use left, and its onAttack piece's `if` holds. Else null. */
export function moveReady(b, r, list = movesOf(r)) {
  for (const mv of list) { // Ricochet needs a gun (owner, 2026-12-01)
    if (spent(r, mv)) continue;
    const on = listenersOf(mv, 'onAttack').find((x) => x.piece.what === 'burst');
    if (on && pieceHolds(b, on.piece.if)) return mv;
  }
  return null;
}

/** Will the runner's Overcharge fire on this attack: they carry it, unspent, with a Liner, and a plain hit would not drop the target. */
/** Can this enemy freeze? Every kind but one tagged CRYO.noFreeze (a boss chills but never freezes). */
/** Does this move throw a status (the Frost Grenade) rather than a blast (the Frag Grenade)? */
const throwsStatus = (id) => !!MOVES[id]?.pieces?.some((p) => p.what?.throw);
export const canFreeze = (e) => !!e && !(ENEMIES[e.kind]?.foeTags ?? []).some((g) => CRYO.noFreeze.includes(g));
/**
 * The enemies a thrown status would land on (the who word 'group', the Frost Grenade, 2026-12-11): every enemy up in e's group that has
 * neither the status nor a stronger one (a frozen body for a chill) and is not out of the piece's reach.
 */
export const groupFor = (b, e, st, from) => enemiesUp(b).filter((x) => (x.group ?? 0) === (e.group ?? 0) && (!st || !x[st]) && !(st === 'chilled' && x.frozen) && !untouched(x.kind, from.id) && canAct(x, st));
/** The runner's throw if it is ready on this attack's target (a move whose onAttack piece throws; a use left; its `if` holds; at least
 * CRYO.grenadeMin of the group to land on), as { mv, st, at }; else null. */
export function throwReady(b, r, e, list = movesOf(r)) {
  if (!e) return null;
  for (const mv of list) { // a runner holding both grenades throws the first learned that is ready (one action, one move)
    if (spent(r, mv)) continue;
    const on = listenersOf(mv, 'onAttack').find((x) => x.piece.what?.throw || x.piece.what?.blast);
    if (!on || !pieceHolds(b, on.piece.if, e)) continue;
    const st = on.piece.what.throw ?? null; const at = groupFor(b, e, st, mv); // a blast (the Frag Grenade) lands on every one of the group up
    if (at.length >= CRYO.grenadeMin) return { mv, st, at };
  }
  return null;
}

/** The runner's Overcharge if it fires on this attack (they carry it, unspent, with a Liner, and a plain hit would not drop the target), else null. */
const overchargeReady = (r, e, list = movesOf(r)) => (r.overHit && e.hp > (r.hit ?? FIGHT.hit) && list.find((mv) => !spent(r, mv) && mv.pieces?.some((p) => p.when === 'onAttack' && p.what === 'charge'))) || null;

function tryDuty(b, r, duty, target, priority, res, byHand = false) {
  switch (duty) {
    case 'withdraw': return { kind: 'withdraw' };
    case 'push': {
      if (b.type === 'holdHack') return r.id === b.goal.protect && b.goal.work < FIGHT.workNeeded ? { kind: 'work' } : null;
      if (b.stage !== 1) return null;
      if (res.doors >= doorSlots(b)) return null;
      res.doors += 1;
      // The crew's own call: the boarder with the best cool goes back for a downed teammate.
      const hurt = [...res.carriers].find(([id, by]) => by === r.id && !res.carried.has(id));
      if (hurt) { res.carried.add(hurt[0]); return { kind: 'carry', target: hurt[0] }; }
      return { kind: 'board' };
    }
    case 'attack': {
      const list = enemyOrder(b, enemiesUp(b).filter((e) => !covered(e, res)), priority);
      // A close fighter takes who is within reach first, unless told who to go for (2026-12-01).
      const e = (typeof target === 'number' && list.find((x) => x.n === target)) || (r.melee && list.find((x) => inReach(r, x))) || aimedAt(b, r, list) || list[0];
      if (!e) return null;
      // Out of reach: the round goes on closing in on that enemy's group (no roll, no damage planned).
      // On a run (2026-12-19) nobody stops to wade in: out of reach, a bare-handed runner keeps their head down and moves with the crew.
      if (r.melee && !inReach(r, e)) return b.run ? { kind: 'hunker' } : { kind: 'closeIn', enemy: e.n };
      // Slice 3-ii-a: a move that is ready fires by itself (2.2): one attack on each of the first `reach` enemies up, in the rules' order, the
      // chosen one first. Ricochet is agnostic (owner, 2026-11-17): it knows nothing of what a teammate has planned, so a bounce may land
      // on an enemy another runner is already shooting. Its own bounces are planned damage, so the attackers after it still skip what it covers.
      // Overcharge (the Liner's, 2026-12-10): on the first attack whose target a plain hit would leave standing, once a fight.
      // Several moves (five shared slots, save v127): they are tried in the order learned, and the first ready fires; one action, one move.
      for (const m of movesOf(r)) {
        if (spent(r, m)) continue;
        const one = [m];
        // The shotgun's (2026-12-17): Slug, on the first attack from cover at a plated enemy, one shot past the plate in place of the spread; Both
        // Barrels, the first attack at a group of three or more up, the spread twice (shotgunAct keeps `barrels`).
        const sh = r.shotgun ? listenersOf(m, 'onAttack')[0]?.piece : null;
        if (sh?.what === 'heavy' && e.absorb > 0 && !(r.stepOut != null || stepCall(b, r, e).out)) {
          (res.damage[e.n] ??= []).push({ ap: true, hit: r.hit ?? FIGHT.hit });
          return { kind: 'slug', move: m.id, enemy: e.n };
        }
        if (sh?.what === 'barrels' && pieceHolds(b, sh.if, e)) {
          for (let i = 0; i < 2; i++) (res.damage[e.n] ??= []).push({ ap: r.ap, hit: r.hit ?? FIGHT.hit });
          return { kind: 'attack', enemy: e.n, barrels: m.id };
        }
        if (overchargeReady(r, e, one)) {
          (res.damage[e.n] ??= []).push({ ap: r.ap, hit: r.overHit });
          return { kind: 'overcharge', move: m.id, enemy: e.n };
        }
        // A thrown move (the Frost Grenade, 2026-12-11) goes in place of the shot, at the chosen target's group: no roll, no damage planned.
        const th = throwReady(b, r, e, one);
        if (th) return { kind: 'throw', move: th.mv.id, enemy: e.n, enemies: th.at.map((x) => x.n), ...(r.grenadier ? { pop: true } : {}) };
        const mv = moveReady(b, r, one);
        if (mv) {
          const up = enemyOrder(b, enemiesUp(b), priority);
          // A burst's targets: the nearest in the rules' order (Ricochet), or, for a piece that says `loaded`, the enemies carrying statuses, most first
          // (Cash In as a move, 2026-12-13); the rules' order breaks a tie.
          // `loadedFirst` (2026-12-13): the loaded most first, then the rest in the rules' order, so the burst always has `reach` bodies to go through.
          const rule = piecesOn(r, 'onAttack').find((x) => x.from === mv && x.piece.what === 'burst')?.piece.who;
          const byLoad = (x, y) => statusCount(y) - statusCount(x);
          const line = rule === 'loaded' ? up.filter((x) => statusCount(x) > 0).sort(byLoad)
            : rule === 'loadedFirst' ? [...up.filter((x) => statusCount(x) > 0).sort(byLoad), ...up.filter((x) => !statusCount(x))] : up;
          const first = rule === 'loaded' || rule === 'loadedFirst' ? line[0] : up.find((x) => x === e) ?? up[0];
          const hit = [first, ...line.filter((x) => x !== first)].slice(0, mv.reach);
          for (const x of hit) (res.damage[x.n] ??= []).push({ ap: r.ap, hit: r.hit ?? FIGHT.hit });
          return { kind: 'burst', move: mv.id, enemy: first.n, enemies: hit.map((x) => x.n) };
        }
      }
      (res.damage[e.n] ??= []).push({ ap: r.ap, hit: r.hit ?? FIGHT.hit });
      return { kind: 'attack', enemy: e.n };
    }
    case 'protect': {
      // An order to protect a teammate who is down at the van means carrying them (spec 8).
      const downMate = typeof target === 'string' && target !== 'protected' && outsideDown(b).find((x) => x.id === target);
      if (downMate) {
        if (!boardingStage(b) || res.doors >= doorSlots(b) || res.carried.has(downMate.id)) return null;
        res.doors += 1; res.carried.add(downMate.id); return { kind: 'carry', target: downMate.id };
      }
      const T = target === 'protected' ? b.goal.protect : target ?? (b.goal.protect && b.goal.protect !== r.id ? b.goal.protect : lowestHp(standing(b).filter((x) => x.id !== r.id))?.id);
      if (!T || T === r.id || !standing(b).some((x) => x.id === T)) return null;
      // Shield the worst shot on them (shown chance x HP) that no one has taken yet.
      const shot = firstBy(b.threats.filter((t) => t.kind === 'aim' && t.target === T && !res.shields.has(t.id)), (x, y) => shotValue(y, b) - shotValue(x, b) || x.enemy - y.enemy);
      if (shot) { res.shields.add(shot.id); return { kind: 'shield', threat: shot.id, for: T }; }
      const mate = runner(b, T);
      // On the crew's own orders a patch waits until they are below half HP, so a turn isn't spent on a scratch; ordered by hand, any wound (2026-12-22).
      const worth = byHand || r.medkit === undefined ? mate.hp < mate.max : mate.hp < mate.max * FIGHT.patchBelow;
      if (r.healer && worth && !res.patches.has(T) && wouldMend(b, r, FIGHT.patchStep, byHand)) { res.patches.add(T); return { kind: 'patch', target: T }; }
      return null;
    }
    case 'support': {
      if (r.healer) {
        const bleeding = b.runners.find((x) => x.down && !x.stable && !x.aboard && !x.dead && !x.withdrawn && !res.patches.has(x.id));
        if (bleeding && wouldMend(b, r, FIGHT.stabiliseStep, byHand)) { res.patches.add(bleeding.id); return { kind: 'stabilise', target: bleeding.id }; }
        const hurt = firstBy(standing(b).filter((x) => x.hp < x.max && !res.patches.has(x.id)), (x, y) => x.hp / x.max - y.hp / y.max || bySeat(x, y));
        if (hurt && wouldMend(b, r, FIGHT.patchStep, byHand)) { res.patches.add(hurt.id); return { kind: 'patch', target: hurt.id }; }
      }
      if (r.jammer && !res.jam && b.threats.some(RADIO)) { res.jam = true; return { kind: 'jam' }; }
      const shot = firstBy(b.threats.filter((t) => t.kind === 'aim' && t.target !== r.id && !res.shields.has(t.id)), (x, y) => shotValue(y, b) - shotValue(x, b) || x.enemy - y.enemy);
      if (shot) { res.shields.add(shot.id); return { kind: 'shield', threat: shot.id, for: shot.target }; }
      return null;
    }
    case 'suppress': {
      // Suppress (2026-12-10, FIGHT.suppress): pin the group whose aimed shots threaten most (or the group given as target).
      const S = FIGHT.suppress;
      if (!S.on || r.melee || (S.onlyAssault && !r.assault) || (S.uses != null && (r.suppressUsed ?? 0) >= S.uses)) return null; // out of magazines: attack (fallback)
      const done = (res.suppress ??= new Set());
      const groups = new Map();
      for (const t of b.threats) {
        const e = t.kind === 'aim' && !t.cancelled ? b.enemies.find((x) => x.n === t.enemy) : null;
        if (!e || e.out || e.fled || done.has(e.group ?? 0)) continue;
        if (!groups.has(e.group ?? 0)) groups.set(e.group ?? 0, []);
        groups.get(e.group ?? 0).push(t);
      }
      const worth = (ts) => [...ts].sort((x, y) => shotValue(y, b) - shotValue(x, b)).slice(0, S.cap).reduce((n, t) => n + shotValue(t, b), 0);
      const best = [...groups].filter(([g, ts]) => ts.length >= S.minGroup && (typeof target !== 'number' || g === target)).sort((x, y) => worth(y[1]) - worth(x[1]) || x[0] - y[0])[0];
      if (!best) return null;
      done.add(best[0]);
      return { kind: 'suppress', group: best[0], enemies: [...best[1]].sort((x, y) => shotValue(y, b) - shotValue(x, b)).slice(0, S.cap).map((t) => t.enemy) };
    }
    case 'hold': {
      if (b.threats.some((t) => t.kind === 'aim' && t.target === r.id && !res.shields.has(t.id))) return { kind: 'hunker' };
      if (r.cover === 'open') return { kind: 'move' };
      return null;
    }
    default: return null;
  }
}

// --- the shotgun (2026-12-16; docs/BATTLES.md "The shotgun's cone") ----------------------------------------------------------------

/** The round's layout the rules read, what the live view draws this round (layoutFight, bound): the shotgun's cone, and who stands at a
 *  pane (glass, below). null without spots, or with neither a shotgun nor a pane to read it for. Pure. */
export const roundLayout = (b, actions = []) => {
  const panes = b.spots ? paneSpots(b.spots).length > 0 : false;
  if (!b.spots || (!panes && !b.runners.some((r) => r.shotgun))) return null;
  const step = new Map(actions.filter((a) => a.stepping != null).map((a) => [a.r.id, a.stepping])); // moveAndFire: where they will stand when they fire
  const moving = new Set(panes ? actions.filter((a) => a.kind === 'move').map((a) => a.r.id) : []); // getting back into cover: placed as in cover
  if (!step.size && !moving.size) return layoutFight(b, b.spots, { bound: true });
  return layoutFight({ ...b, runners: b.runners.map((x) => (step.has(x.id) || moving.has(x.id) ? { ...x, ...(step.has(x.id) ? { stepOut: step.get(x.id) } : {}), ...(moving.has(x.id) ? { cover: 'half', glass: null } : {}) } : x)) }, b.spots, { bound: true });
};
/** The player's word on a runner's shotgun stance (the round screen): 'cover', 'out', or null for the runner's own call. In b.stepCall. */
export function setStepCall(b, id, call) {
  b.stepCall = { ...(b.stepCall ?? {}) };
  if (call === 'cover' || call === 'out') b.stepCall[id] = call; else delete b.stepCall[id];
}
/**
 * Whether runner r, firing their shotgun at enemy e, steps out to fire close (the owner's rule, 2026-12-16): { out, why }. The player's word
 * first (why 'ordered'); with no map there is nowhere to step to ('nomap'); else the runner's call by the risk level and their HP: never on
 * cautious ('cautious'); on steady above FIGHT.shotgun.steady of their HP with steadyGroup or more of e's group up ('hurt', 'few'); on committed
 * above `committed` of their HP ('hurt'). why 'call' when they go. Pure: the preview and the round read the same answer.
 */
export function stepCall(b, r, e) {
  const said = b.stepCall?.[r.id];
  if (said) return { out: said === 'out', why: 'ordered' };
  if (!b.spots) return { out: false, why: 'nomap' };
  const S = FIGHT.shotgun; const level = b.risk?.level ?? 'steady';
  if (level === 'cautious') return { out: false, why: 'cautious' };
  if (level === 'steady') {
    if (!(r.hp > r.max * S.steady)) return { out: false, why: 'hurt' };
    if (enemiesUp(b).filter((x) => (x.group ?? 0) === (e.group ?? 0) && !x.approaching).length < S.steadyGroup) return { out: false, why: 'few' };
    return { out: true, why: 'call' };
  }
  if (!(r.hp > r.max * S.committed)) return { out: false, why: 'hurt' };
  if (S.committedGroup && enemiesUp(b).filter((x) => (x.group ?? 0) === (e.group ?? 0) && !x.approaching).length < S.committedGroup) return { out: false, why: 'few' };
  return { out: true, why: 'call' };
}
/** The bodies of the group a runner stepped out to that are still up and in the fight. */
const outGroup = (b, r) => enemiesUp(b).filter((x) => (x.group ?? 0) === r.stepOut && !x.approaching);
/** Whether a runner who stepped out is still out there this round: their group has someone up and their call (or the player's word) still
 * holds for it. Out there they stand in the open whatever they do (shielding, patching), until the call turns. Pure. */
export function stillOut(b, r) {
  if (!r.shotgun || r.stepOut == null || r.down || r.dead) return false;
  const g = outGroup(b, r);
  return g.length > 0 && stepCall(b, r, g[0]).out;
}
/** A shotgun's attack as the call makes it: stepping out to the target's group and firing from the stand in the same round (`stepping`; with
 * FIGHT.shotgun.moveAndFire off, a round stepping out, 'stepOut', no shot), or the attack, from the stand
 * (`out`) or from cover. Out there with no target given, they fire into the group they stepped out to (the first in the rules' order).
 * `call` carries the why for the round screen. A step-out round's planned damage is given back. */
function shotgunAct(b, r, act, res, ord) {
  let e = b.enemies.find((x) => x.n === act.enemy);
  const told = typeof ord?.target === 'number';
  if (stillOut(b, r) && (e.group ?? 0) !== r.stepOut && !told) {
    const near = enemyOrder(b, outGroup(b, r), ord?.priority)[0];
    if (near) { res.damage[e.n]?.pop(); (res.damage[near.n] ??= []).push({ ap: r.ap, hit: r.hit ?? FIGHT.hit }); e = near; act = { ...act, enemy: near.n }; }
  }
  const call = stepCall(b, r, e);
  const g = e.group ?? 0;
  if (call.out && r.stepOut !== g && !e.approaching) {
    if (FIGHT.shotgun.moveAndFire) return { ...act, out: true, stepping: g, call: call.why }; // up and firing in the one round (owner, 2026-12-17)
    res.damage[e.n]?.pop();
    return { kind: 'stepOut', enemy: e.n, group: g, call: call.why };
  }
  return { ...act, out: call.out && r.stepOut === g, call: call.why };
}
/** In the open this round: making for the van, suppressing in the open, a shotgun stepping out, or anyone still out at the stand. */
const openBy = (b, a) => !!a && (a.kind === 'board' || a.kind === 'carry' || (a.kind === 'suppress' && FIGHT.suppress.open) || a.kind === 'stepOut' || (a.kind === 'attack' && a.out) || stillOut(b, a.r));

/**
 * Turn the orders into this round's actions, one per standing runner, in the fixed order (spec 13-14).
 * Pure: it reads the fight (threats drawn) and returns { actions, res } without changing it or drawing.
 * Per runner: down or out -> none; the withdraw duty or the risk threshold -> withdraw (with the van
 * there, making for it first); a medic stabilises a bleeding teammate before anything else; then the
 * duty if it is useful, then the fallback, then hunker. res holds the reservations (planned damage,
 * shields, patches, the jam, door slots, carriers): a response one runner committed is not repeated.
 */
export function resolveOrders(b) {
  const res = { damage: {}, shields: new Set(), patches: new Set(), jam: false, doors: 0, carried: new Set(), carriers: new Map() };
  const orders = new Map(standing(b).map((r) => [r.id, orderOf(b, r)]));
  const boarding = boardingStage(b);
  // Who goes back for each downed runner at the van: the fastest boarder (ties: lowest seat; best cool before 2026-12-01).
  if (boarding) {
    const boarders = standing(b).filter((r) => orders.get(r.id).duty === 'push').sort(fastFirst);
    for (const d of outsideDown(b)) { const by = boarders.shift(); if (by) res.carriers.set(d.id, by.id); }
  }
  // Protect duties first; while boarding, then boarders (the most hurt get the door slots), then the rest; within each, the fastest first (2026-12-01: Speed decides who acts first).
  const safety = (r) => atPullOut(b, r);
  const group = (r) => (boarding && safety(r) ? -1 : orders.get(r.id).duty === 'protect' ? 0 : boarding && orders.get(r.id).duty === 'push' ? 1 : 2);
  const queue = [...standing(b)].sort((x, y) => group(x) - group(y) || (group(x) === 1 ? x.hp - y.hp : 0) || fastFirst(x, y));
  const actions = [];
  for (const r of queue) {
    const ord = orders.get(r.id);
    let act = null; let from = null;
    if (ord.duty === 'withdraw' || safety(r)) {
      // While the van is there, pulling out means making for it (a door slot first); else on foot.
      act = boarding ? tryDuty(b, r, 'push', null, ord.priority, res) : null;
      if (!act) act = { kind: 'withdraw' };
      from = ord.duty === 'withdraw' ? 'duty' : 'safety';
    }
    // A medic stabilises a bleeding teammate before anything else, whatever their duty.
    if (!act && r.healer && wouldMend(b, r, FIGHT.stabiliseStep)) {
      const bleeding = b.runners.find((x) => x.down && !x.stable && !x.aboard && !x.dead && !x.withdrawn && !res.patches.has(x.id));
      if (bleeding) { res.patches.add(bleeding.id); act = { kind: 'stabilise', target: bleeding.id }; from = 'safety'; }
    }
    if (!act) { act = tryDuty(b, r, ord.duty, ord.target, ord.priority, res, !!ord.byHand); from = 'duty'; }
    if (!act && ord.fallback) { act = tryDuty(b, r, ord.fallback.duty, ord.fallback.target, ord.priority, res); from = 'fallback'; }
    if (!act) { act = { kind: 'hunker' }; from = 'last'; }
    if (act.kind === 'attack' && r.shotgun) act = shotgunAct(b, r, act, res, ord);
    actions.push({ r, ...act, from, order: ord });
  }
  return { actions, res };
}

/**
 * What each shot will face, given the actions: a runner making for the van is in the open, one who
 * hunkers is better covered, and a shielded shot is taken by its protector (against their own cover).
 * [{ id, enemy, target, shieldedBy, chance, hit, lands }] (lands: what it takes off whoever faces it, after their soak). Pure; the round and previewRound both read it.
 */
export function exposures(b, actions) {
  const actOf = new Map(actions.map((a) => [a.r.id, a]));
  return b.threats.filter((t) => t.kind === 'aim' && !t.cancelled).map((t) => {
    const shield = actions.find((a) => a.kind === 'shield' && a.threat === t.id);
    const v = shield ? shield.r : runner(b, t.target);
    const k = actOf.get(v?.id)?.kind;
    const chance = v ? aimChance(b, v, { hunker: !shield && k === 'hunker', open: !shield && openBy(b, actOf.get(v?.id)) }) : 0;
    // A Frost Grenade thrown this round holds this shot (the crew acts first): it still shows, said held, and comes next round (2026-12-11).
    // A Grenadier's goes off twice (2026-12-11): the second burst freezes the body, and the shot is lost (`frozenBy`), unless it never freezes.
    const held = !t.late ? actions.find((a) => a.kind === 'throw' && throwsStatus(a.move) && (a.enemies ?? []).includes(t.enemy)) : null; // a Frag's holds nothing
    const lost = held?.pop && canFreeze(b.enemies.find((x) => x.n === t.enemy));
    return { id: t.id, enemy: t.enemy, target: v?.id ?? null, shieldedBy: shield?.r.id ?? null, chance, hit: t.hit, lands: landsOn(v, t.hit), ...(held ? (lost ? { frozenBy: held.r.id } : { heldBy: held.r.id }) : {}) };
  });
}

/** The sniper's target by their order: the enemy picked (if up), the worst shot at the runner they cover, else overwatchTarget. */
function sniperTarget(b, actions, res) {
  const o = sniperOrder(b);
  const up = enemiesUp(b);
  if (o.duty === 'pickOff' && o.target != null) { const e = up.find((x) => x.n === o.target); if (e) return e; }
  if (o.duty === 'cover' && o.target) {
    const shots = b.threats.filter((t) => t.kind === 'aim' && !t.cancelled && t.target === o.target && up.some((e) => e.n === t.enemy));
    const t = firstBy(shots, (x, y) => shotValue(y, b) - shotValue(x, b) || x.enemy - y.enemy);
    if (t) return up.find((e) => e.n === t.enemy);
  }
  return overwatchTarget(b, actions, res);
}
/** Whom overwatch fires at this round: the sniper by their order, anyone else as before. */
const owTarget = (b, actions, res) => (everyRound(b.overwatch) ? sniperTarget(b, actions, res) : overwatchTarget(b, actions, res));

/** The enemy overwatch will fire at: whoever threatens a runner in the open worst (the boarders, carriers, the flanked), else the specialist's attacker, else the lowest n. */
function overwatchTarget(b, actions, res) {
  const kindOf = new Map(actions.map((a) => [a.r.id, a.kind]));
  const up = enemiesUp(b).filter((e) => !covered(e, res));
  const threatOf = (e) => b.threats.find((t) => t.enemy === e.n && t.kind === 'aim');
  const exposed = (e) => {
    const t = threatOf(e); const v = t && runner(b, t.target);
    return t && v && (['board', 'carry'].includes(kindOf.get(v.id)) || v.cover === 'open') ? shotValue(t, b) : 0;
  };
  const onProt = (e) => { const t = threatOf(e); return t && b.goal.protect && t.target === b.goal.protect ? 1 : 0; };
  return firstBy(up, (x, y) => exposed(y) - exposed(x) || onProt(y) - onProt(x) || x.n - y.n) ?? null;
}

/**
 * What the cyberdeck on overwatch will do this round (slice 3; FIGHT.deck), given the crew's actions: { act: 'drone', enemy } (disable or take
 * over a drone), { act: 'jam', threat } (cancel a radio call nobody is jamming), { act: 'blind', threat } (the worst open shot), or null. Pure:
 * the round and the preview read the same plan.
 */
function deckPlan(b, actions, res) {
  const drone = enemiesUp(b).find((e) => ENEMIES[e.kind]?.jamTakesOut && !e.hacked);
  if (drone) return { act: 'drone', enemy: drone.n };
  const call = !res.jam && b.threats.find((t) => RADIO(t) && !t.cancelled && !b.enemies.find((e) => e.n === t.enemy)?.hacked);
  if (call) return { act: 'jam', threat: call.id, enemy: call.enemy };
  const shot = exposures(b, actions).filter((x) => !x.shieldedBy && x.target).sort((x, y) => y.chance * y.lands - x.chance * x.lands || x.enemy - y.enemy)[0];
  return shot ? { act: 'blind', threat: shot.id, enemy: shot.enemy } : null;
}

/** The sniper (owner, 2026-12-09; drafts/PROPOSAL-weapon-types.md 3): a rifle on overwatch whose kit fires every round spends no uses in a fight
 * (its uses are left for the crises' saves) and makes heat once a fight, on its first shot. The drone and the deck keep their uses. */
export const everyRound = (ow) => !!ow && !!GEAR[ow.kit]?.overwatch?.everyRound;
/** The sniper's order (2026-12-09, drafts/PROPOSAL-weapon-types.md 3): { duty, target }. pickOff (the default; target: an enemy, or null for
 * whoever threatens a runner in the open worst), cover (target: a runner; shoot whoever aims at them), holdFire (no shot, no heat, the perch
 * is not found while they hold), relocate (move this round: no shot, any shot at the perch wasted, hidden again; then back to pickOff). */
/** Magazines left for Suppress this fight (FIGHT.suppress.uses), or 0 if this runner cannot suppress (no assault rifle in hand, or it is off). */
export const suppressLeft = (r) => { const S = FIGHT.suppress; if (!S.on || !r || r.melee || (S.onlyAssault && !r.assault)) return 0; return S.uses == null ? Infinity : Math.max(0, S.uses - (r.suppressUsed ?? 0)); };

export const SNIPER_DUTIES = ['pickOff', 'cover', 'holdFire', 'relocate'];
export const sniperOrder = (b) => b.overwatch?.order ?? { duty: 'pickOff', target: null };
/** Set the sniper's order (a round boundary, like setOrder). An unknown duty is ignored. */
export function setSniperOrder(b, o) {
  if (!everyRound(b.overwatch) || !SNIPER_DUTIES.includes(o?.duty)) return;
  b.overwatch.order = { duty: o.duty, target: o.target ?? null };
}
/** The sniper's perch is spotted: a sniper still up, not holding fire, who has fired FIGHT.sniper.spotAfter times since they last moved. */
export const perchSpotted = (b) => everyRound(b.overwatch) && !b.overwatch.down && sniperOrder(b).duty !== 'holdFire' && (b.overwatch.shots ?? 0) >= FIGHT.sniper.spotAfter;
/** The live shot at the perch this round, if any. */
export const perchThreat = (b) => b.threats.find((t) => t.kind === 'perch' && !t.cancelled) ?? null;
/** Whether the sniper moves off the perch this round instead of shooting (FIGHT.sniper): only when it is threatened; always on cautious,
 * once hurt on steady, never on their own on committed. Pure: the preview and the round read the same answer. */
export function sniperMoves(b) {
  const ow = b.overwatch;
  if (!everyRound(ow) || ow.down) return false;
  if (sniperOrder(b).duty === 'relocate') return true; // the player's call: moves whether or not the perch is threatened
  if (!perchThreat(b)) return false;
  if (b.risk.level === 'cautious') return true;
  if (b.risk.level === 'steady') return (ow.hp ?? 1) < (ow.max ?? 1);
  return false;
}
/** Whether overwatch may fire this round (a use left, or a sniper; at the van, only overwatchUsesAtVan shots). */
const overwatchReady = (b) => b.overwatch && !b.overwatch.down && !sniperMoves(b) && !(everyRound(b.overwatch) && sniperOrder(b).duty === 'holdFire') && (everyRound(b.overwatch) || b.overwatch.left > 0) && (!boardingStage(b) || b.overwatch.vanShots < FIGHT.overwatchUsesAtVan);

// --- infection (slice 3-ii-a) ----------------------------------------------------------------------

/** The ticks due at the end of this round, [{ e, st }]: each enemy up with a damage-over-time status (infected, then burning) put on in an earlier
 * round (the first tick is the round after the hit). The preview and the round read the same list. */
export const ticksDue = (b) => enemiesUp(b).flatMap((e) => DOTS.filter((st) => e[st] && b.round > e[st].round).map((st) => ({ e, st })));

// --- the preview -----------------------------------------------------------------------------------

/**
 * What the next round looks like with the orders as they stand, for the plan, the round screen and the
 * call-ins. Never draws and changes nothing: the threats must already be drawn (startRound/telegraph);
 * before that it returns null. Each action names its order (duty, and whether it came from the duty, the
 * fallback, the safety rule or nothing useful). ifNothing is generated, never authored: the shots and calls
 * the orders leave unanswered (an attack on a source is not counted as an answer: it can miss).
 */
export function previewRound(b) {
  if (!b.drawn) return null;
  const { actions, res } = resolveOrders(b);
  const exp = exposures(b, actions);
  const deck = overwatchReady(b) && b.overwatch.kit === 'deck' ? deckPlan(b, actions, res) : null;
  const ow = overwatchReady(b) && !deck && b.overwatch.kit !== 'deck' ? owTarget(b, actions, res) : null;
  const shielded = exp.filter((x) => x.shieldedBy).length;
  const openShots = exp.filter((x) => !x.shieldedBy).length;
  const radio = b.threats.filter((t) => RADIO(t) && !t.cancelled).length - (res.jam ? b.threats.filter(RADIO).length : 0);
  const parts = [];
  if (shielded) parts.push({ key: 'ifNothing.shielded', n: shielded });
  if (radio > 0) parts.push({ key: 'ifNothing.radio', n: radio });
  if (openShots) parts.push({ key: 'ifNothing.shots', n: openShots });
  if (!parts.length) parts.push({ key: 'ifNothing.clear', n: 0 });
  // The shotgun (2026-12-16): who its cone takes, as the round will read it (shown = used), and the runner's call on stepping out.
  const lay = roundLayout(b, actions);
  const coneOf = (a) => {
    if (!a.r.shotgun || !['attack', 'stepOut'].includes(a.kind)) return {};
    const c = a.kind === 'attack' ? shotgunCone(b, lay, a.stepping != null ? { ...a.r, stepOut: a.stepping } : a.r, a.enemy) : null;
    return { call: a.call, ...(a.kind === 'attack' ? { out: !!a.out, ...(a.stepping != null ? { stepping: true } : {}) } : {}), ...(c ? { cone: { targets: c.bodies.map((x) => x.n), shares: c.bodies.map((x) => x.share), from: c.from, aim: c.aim, half: c.half, reach: c.reach } } : {}) };
  };
  return {
    round: b.round, stage: b.stage,
    threats: b.threats.map((t) => ({ ...t, chance: exp.find((x) => x.id === t.id)?.chance ?? t.shown })),
    exposure: exp,
    actions: actions.map((a) => ({ who: a.r.id, kind: a.kind, target: a.target ?? a.for ?? a.enemy ?? null, ...(a.enemies ? { targets: a.enemies } : {}), ...(a.kind === 'throw' ? { move: a.move } : {}), ...(a.pop ? { pop: true } : {}), ...(a.barrels ? { barrels: true } : {}), ...(a.kind === 'slug' ? { move: a.move } : {}), ...(['attack', 'burst', 'overcharge', 'slug'].includes(a.kind) && payloadOf(a.r) ? { carries: a.r.build.payload } : {}), from: a.from, duty: a.order.duty, fallback: a.order.fallback?.duty ?? null, ...coneOf(a) })),
    ticks: ticksDue(b).map(({ e, st }) => ({ enemy: e.n, status: st, word: PAYLOADS[e[st].payload]?.word ?? 'Vector', hp: e[st].tick, left: e.hp, rounds: e[st].left })),
    overwatch: ow ? { enemy: ow.n } : deck ? { enemy: deck.enemy, act: deck.act } : null,
    ifNothing: parts.map((p) => ({ ...p, text: lineText(p.key, { n: p.n }) })),
    thresholds: Object.fromEntries(b.runners.map((r) => [r.id, riskThreshold(b, r)])),
    doors: { used: res.doors, slots: doorSlots(b) },
  };
}

// --- dilemmas --------------------------------------------------------------------------------------

function holds(b, cond) {
  const prot = b.goal.protect ? runner(b, b.goal.protect) : null;
  for (const [k, v] of Object.entries(cond)) {
    if (k === 'of') continue;
    if (k === 'any') { if (!v.some((c) => holds(b, { of: cond.of, ...c }))) return false; continue; }
    if (k === 'stage') { if (b.stage !== v) return false; continue; }
    if (k === 'vanLastRound') { if ((b.round === b.goal.vanLeaves && boardingStage(b) && !b.vanHeld) !== v) return false; continue; }
    if (k === 'outsideAtLeast') { if (standing(b).length + outsideDown(b).length < v) return false; continue; }
    if (k === 'atPullOut') { if ((pullOutSubjects(b).length > 0) !== v) return false; continue; }
    if (k === 'riskNot') { if (b.risk.level === v) return false; continue; } // not at this risk level (a cautious crew's pull-out is not asked)
    if (k === 'radioShown') { if (b.threats.some((t) => RADIO(t) && !t.cancelled) !== v) return false; continue; }
    if (k === 'protectedCanJam') { if (!!(prot && present(prot) && prot.jammer) !== v) return false; continue; }
    if (!prot || !present(prot)) return false; // the rest are about the specialist
    if (k === 'hpAtMost' && !(prot.hp <= v)) return false;
    if (k === 'hpAtMostShare' && !(prot.hp <= prot.max * v)) return false;
    if (k === 'shotsOnAtLeast' && !(b.threats.filter((t) => t.kind === 'aim' && t.target === prot.id).length >= v)) return false;
  }
  return true;
}

/** Whether one authored dilemma's conditions hold right now (for revalidating an answer, and clearing a fired key once the situation has passed). Never draws. */
export const dilemmaHolds = (b, id) => !!b.drawn && !b.end && !!DILEMMAS[id] && DILEMMAS[id].fight.includes(b.type) && holds(b, DILEMMAS[id].when);

/**
 * The authored dilemmas that hold right now, in the order they are written: [{ id, key, subjects }].
 * Checks never draw. A dilemma fires at most once per unresolved situation: its key (id + subjects) is
 * in dilemmasFired once the run has raised it (core/runfight.js); the run clears it when the situation clears.
 */
export function dueDilemmas(b) {
  if (!b.drawn || b.end) return [];
  const out = [];
  for (const [id, d] of Object.entries(DILEMMAS)) {
    if (!d.fight.includes(b.type) || !holds(b, d.when)) continue;
    const subjects = id === 'vanCantWait' ? [...standing(b), ...outsideDown(b)].map((r) => r.id).sort() : id === 'pullOutPoint' ? pullOutSubjects(b).map((r) => r.id).sort() : [b.goal.protect];
    // The pull-out call comes up again each time someone at their point loses more HP, so its key carries their HP.
    const key = `${id}:${subjects.join(',')}${id === 'pullOutPoint' ? `:${subjects.map((s) => runner(b, s).hp).join(',')}` : ''}`;
    if (!b.dilemmasFired[key]) out.push({ id, key, subjects });
  }
  return out;
}

/** Is this dilemma option offered right now? An option with `requires` needs those conditions to hold. Never draws. */
export const optionAvailable = (b, opt) => !opt?.requires || holds(b, { of: 'protected', ...opt.requires });

/** The enemy a radio call comes from: the lowest-numbered backup, else alarm. */
const backupSource = (b) => (b.threats.filter((t) => t.kind === 'backup' && !t.cancelled)[0] ?? b.threats.filter((t) => t.kind === 'alarm' && !t.cancelled)[0])?.enemy ?? null;

/**
 * Apply a dilemma option's ordersPatch to the orders (selectors: all, others, protected, exposed, bestAttacker, bestProtector, backupSource).
 * Returns the ids changed. The change lasts one resolved round: the orders it replaces are kept in b.override and
 * playRound puts them back at the round's end (expireOverride), unless the player has since set that runner's order.
 */
export function applyPatch(b, patch) {
  if (!patch) return [];
  const prot = b.goal.protect ? runner(b, b.goal.protect) : null;
  const up = standing(b);
  const notProt = up.filter((r) => r.id !== prot?.id);
  const exp = b.drawn ? exposures(b, resolveOrders(b).actions).sort((x, y) => y.chance * y.lands - x.chance * x.lands || x.enemy - y.enemy) : [];
  const pick = {
    all: () => notProt,
    protected: () => (prot && present(prot) ? [prot] : []),
    exposed: () => { const v = exp[0] && runner(b, exp[0].target); return v ? [v] : []; },
    bestAttacker: () => [[...notProt].sort((x, y) => sv(y, attackStat(y)) - sv(x, attackStat(x)) || bySeat(x, y))[0]].filter(Boolean),
    bestProtector: () => [toughest(b, notProt)[0]].filter(Boolean),
  };
  const chosen = new Set();
  const changed = [];
  const apply = (r, p) => {
    const target = p.target === 'backupSource' ? backupSource(b) : p.target === 'exposed' ? exp[0]?.target ?? null : p.target;
    const old = orderOf(b, r);
    b.override ??= { prev: {} };
    if (!(r.id in b.override.prev)) b.override.prev[r.id] = structuredClone(b.orders[r.id] ?? null); // the raw order (null: the crew's default)
    const next = { ...old, duty: p.duty, target, byStage: null, byHand: false };
    if (b.orders[r.id]?.byStage) b.orders[r.id] = { ...b.orders[r.id], byStage: { ...b.orders[r.id].byStage, [b.stage]: next } };
    else b.orders[r.id] = next;
    changed.push(r.id); chosen.add(r.id);
  };
  for (const [sel, p] of Object.entries(patch)) if (sel !== 'others') for (const r of (pick[sel]?.() ?? [])) apply(r, p);
  if (patch.others) for (const r of notProt.filter((x) => !chosen.has(x.id))) apply(r, patch.others);
  return changed;
}

/** Set the crew-wide risk level and the orders of one runner by hand (Take Command; orders are validated by the screen). */
export function setRisk(b, level) { b.risk = { level }; }
export function setOrder(b, id, ord) {
  b.orders[id] = { priority: PRIORITY, fallback: null, byStage: null, ...(ord.byStage ? {} : { byHand: true }), ...ord }; // byHand: the player's own order (with stages, editOrder marks the one they changed)
  if (b.override) delete b.override.prev[id]; // an order the player sets stands: the call-in's change no longer undoes it
}

/**
 * The order a runner would have if the player changed their duty and target now, for setOrder: it edits the order for
 * the stage the fight is in and keeps everything else (the crew's stage plan, priority, fallback), so changing a
 * holdExtract runner's duty in the holding stage does not lose the switch to boarding. Pure; changes nothing.
 */
export function editOrder(b, id, { duty, target = null, byHand = true }) {
  const r = runner(b, id);
  const cur = b.orders[id] ?? defaultOrderFor(b, r);
  const here = orderOf(b, r);
  const next = { ...here, duty, target, byStage: null, byHand, fallback: duty === here.duty ? here.fallback : duty === 'suppress' ? { duty: 'attack', target: null } : null }; // a new duty drops the old duty's fallback; Suppress attacks when it can't (no group of two, no magazines)
  return cur.byStage ? { ...cur, byStage: { ...cur.byStage, [b.stage]: next } } : next;
}

/** A call-in's order change is over once its round is resolved: put back the orders it replaced (nothing to restore in a fight that has ended). */
function expireOverride(b) {
  if (!b.override) return;
  if (!b.end) for (const [id, was] of Object.entries(b.override.prev)) { if (was) b.orders[id] = was; else delete b.orders[id]; }
  delete b.override;
}

// --- one round -------------------------------------------------------------------------------------

// A round's lines are for the feed. playFight keeps none of its rounds' lines (it returns the fight alone), so while it
// plays they are not written at all (2026-11-18, the speed pass): `say` and the names made only for a line's slots do
// nothing. The fight plays the same either way: wording never draws, no say's value is used and nothing in a round reads
// its lines. b.end's text (finish) is always written.
let wordless = false;
const silent = () => {};
const wordOf = (key, slots) => (wordless ? '' : lineText(key, slots));
/** A line's slots with the fight's pickup word, only where it isn't the van (so the van's lines, and their variant picks, stay as they were). */
const withRide = (b, slots) => (b.ride ? { ...slots, ride: b.ride } : slots);

/** Can this fight still send for help? (a big raid's offer, not yet sent, the fight not over) */
export const canSendHelp = (b) => !!b?.help?.offer?.length && b.help.sent == null && !b.end;

/**
 * Send for help (2026-12-15; the owner: "you can send reinforcements, from another hall"): everyone in the raid's offer sets out now
 * and comes in at the start of the round `delay` rounds on (startRound, through b.reinforce). Once a fight. Returns the lines to show.
 */
export function sendForHelp(b) {
  if (!canSendHelp(b)) return [];
  b.help.sent = b.round;
  b.reinforce = [...(b.reinforce ?? []), ...b.help.offer.map((o) => ({ runner: o.runner, round: b.round + o.delay, help: true }))];
  const byDelay = new Map();
  for (const o of b.help.offer) byDelay.set(o.delay, [...(byDelay.get(o.delay) ?? []), o.runner.handle]);
  return [...byDelay].sort((x, y) => x[0] - y[0]).map(([n, who], i) => {
    const slots = { who: nameList(who), n, ...(b.inside ? { floor: b.inside.floor } : {}) };
    const key = (n === 1 ? 'helpCalledOne' : 'helpCalled') + (i ? 'Also' : ''); // "Help is on the way" said once
    return { kind: 'standby', key, slots, help: true, text: wordless ? '' : lineText(b.inside ? `inside.${key}` : key, slots) }; // on a floor: "coming up
  });
}

/**
 * An arrival's line on a tower floor (inside floors slice 4, 2026-12-19): by the service lift or through the stairwell door, the way
 * core/fightmap.js draws them coming in (`ways[(e.n - 1) % 2]`, the floor's `site.fight.entrances`: the service lift, then a stair).
 * Off a floor, the line it would have had.
 */
const arriveKey = (b, e, key) => (b.inside ? ((e.n - 1) % 2 ? 'inside.arriveStairs' : 'inside.arriveLift') : key);

/** Whoever comes in drags anyone down and not yet safe clear: stable, no bleeding. */
function clearsDowned(b, by, say) {
  for (const t of b.runners.filter((x) => x.down && !x.stable && !x.dead && !x.withdrawn)) {
    t.stable = true;
    say('standby', 'helpClears', { who: by.handle, target: t.handle }, { actor: by.id, target: t.id, help: true });
  }
}

/** A runner nobody sent for joins as a round ends (2026-12-25; core/runfight.js turnUp says who): they drag the downed clear and are in it from the next. Returns the lines. */
export function joinUncalled(b, runner, { how, partner = null }) {
  const lines = [];
  const say = (kind, key, slots, extra = {}, textKey = key) => lines.push({ kind, key, slots, ...extra, text: lineText(textKey, slots) });
  b.runners.push(runner);
  say('standby', 'uncalledIn', { who: runner.handle, ...(partner ? { partner } : {}), ...(b.inside ? { floor: b.inside.floor } : {}) }, { actor: runner.id, success: true }, `uncalled.${partner ? 'partner' : b.inside ? 'inside' : how}`);
  clearsDowned(b, runner, say);
  return lines;
}

/**
 * Help comes through the door (2026-12-15): the first in drags anyone down and not yet safe clear (stable: no bleeding), and the
 * biggest group of raiders who are people (not a boss, not a machine) falters: their cards this round are spent unplayed (telegraph).
 */
function helpArrives(b, came, say) {
  // Dig in's arrival (2026-12-19): the first one in fires before anyone sees them. The shot goes to whoever put a runner down, if they are
  // still up (the shot from the dark), else the toughest of theirs who is a person; it puts a person down outright, a boss takes a hit.
  if (b.helpShot && !b.helpShotDone) {
    b.helpShotDone = true;
    const up = enemiesUp(b).filter((e) => !e.approaching);
    const downed = b.runners.find((r) => r.down && !r.dead && !r.withdrawn && r.downBy != null && up.some((e) => e.n === r.downBy));
    const e = downed ? up.find((x) => x.n === downed.downBy) : [...up].filter((x) => !x.boss).sort((x, y) => y.hp - x.hp || x.n - y.n)[0] ?? up[0];
    if (e) {
      const dmg = e.boss ? Math.min(e.hp, FIGHT.run.helpShotBoss) : e.hp;
      e.hp -= dmg; b.quiet = false;
      if (e.hp <= 0) { e.hp = 0; e.out = true; for (const t of b.threats) if (t.enemy === e.n) t.cancelled = true; }
      const key = `${downed ? 'helpShotSaves' : 'helpShot'}${e.out ? '' : 'Hit'}`;
      say('standby', key, { who: came[0].handle, enemy: enemyName(e.kind, e.n, b.inside), target: downed?.handle ?? '' },
        { actor: came[0].id, guard: e.n, enemy: e.n, help: true, helpShot: true, damage: dmg, dropped: !!e.out, ...(downed ? { saved: downed.id } : {}) }, insideKey(b, key));
    }
  }
  clearsDowned(b, came[0], say);
  const groups = new Map();
  for (const e of enemiesUp(b)) if (!e.boss && !(ENEMIES[e.kind]?.foeTags ?? []).includes('synthetic')) groups.set(e.group ?? 0, [...(groups.get(e.group ?? 0) ?? []), e]);
  const pick = [...groups].sort((x, y) => y[1].length - x[1].length || y[0] - x[0])[0]?.[1];
  if (!pick) return;
  for (const e of pick) e.faltered = b.round;
  say('standby', 'helpFalter', { enemies: nameList(pick.map((e) => enemyName(e.kind, e.n, b.inside))), who: came[0].handle }, { enemies: pick.map((e) => e.n), help: true },
    b.inside?.way === 'stair' ? null : insideKey(b, 'helpFalter')); // through the stairwell door the outdoor line reads right
}

/** A help line's text on a tower floor (2026-12-20): the key's inside wording for the way the help came in (`inside.helpShot.lift`,
 *  `inside.helpShotSaves.stairs` …), else none. The line keeps its own key (ui/fightstage.js finds the shot and the falter by it). */
const insideKey = (b, key) => (b.inside ? `inside.${key}.${b.inside.way === 'stair' ? 'stairs' : 'lift'}` : null);
/** The van's line on a tower floor, where the ride is the passenger lift (2026-12-20, the inside-next mockup's part b): `inside.vanIn`,
 *  `inside.runHeld`, `inside.end.runOut`, `inside.vanEarly`; the line keeps its key, so the stage still finds it. Null off a floor. */
const liftKey = (b, key) => (b.inside && b.ride === 'lift' ? `inside.${key}` : null);
/** A sniper through the glass (2026-12-20): on a job's floor (lay 3, the pane on b.spots.glass) the long rifle fires from the next tower, and its
 *  covering shot says so (`inside.overwatchHit` and the rest); a drone, and a floor saved before, keep the street's words. */
const glassKey = (b, ow, key) => (b.inside && b.spots?.glass && ow.kit === 'rifle' ? `inside.${key}` : null);

/**
 * Begin the next round: arrivals, the standby going out, someone climbing back out of the van, the van
 * special, then the telegraph (draws from rng). After this the previews and the call-in checks work.
 * Returns the round's start lines. playRound calls it for you if it has not been called.
 */
export function startRound(b, rng) {
  const lines = [];
  // textKey: a line whose words come from another key (a help line on a tower floor, helpArrives) keeps its own key.
  const say = wordless ? silent : (kind, key, slots = {}, extra = {}, textKey = null) => { slots = withRide(b, slots); lines.push({ kind, key, slots, ...extra, text: lineText(textKey ?? key, slots) }); };
  const kindWord = wordless ? silent : (k) => kindWordOf(k, b.inside);
  b.round += 1;
  for (const r of b.runners) if (r.stayHp != null && r.hp > riskThreshold(b, r)) r.stayHp = null; // healed past their point: asked afresh next time
  // Arrivals come in approaching (3a); this round's batch of called-in arrivals is one group, a pressure arrival another, each wave another (3c).
  const batch = b.arriving.splice(0);
  if (batch.length) { const group = newGroup(b); for (const kind of batch) { const e = newEnemy(b, kind, rng, { arriving: true, group }); say('arrive', arriveKey(b, e, 'arrive'), { kind: kindWord(e.kind), n: e.n }); } }
  if ((b.type === 'holdExtract' || b.type === 'holdYard') && b.round >= b.nextPressure && b.extras < b.maxExtra) {
    b.extras += 1; b.nextPressure += CLOCKS.pressure.every;
    const e = newEnemy(b, reinforceKind(b), rng, { arriving: true, group: newGroup(b) });
    say('arrive', arriveKey(b, e, 'pressure'), { kind: kindWord(e.kind), n: e.n });
  }
  // 3d: the recipe's waves due this round (their own budget: they never count towards b.extras). A wave with no kind sends who the clocks send.
  if (b.recipe) {
    for (const w of b.recipe.waves.filter((x) => x.round <= b.round)) {
      const group = newGroup(b);
      for (let i = 0; i < w.count; i++) { const e = newEnemy(b, w.kind ?? reinforceKind(b), rng, { arriving: true, group }); say('arrive', arriveKey(b, e, 'wave'), { kind: kindWord(e.kind), n: e.n }); }
    }
    b.recipe.waves = b.recipe.waves.filter((x) => x.round > b.round);
    if (!b.recipe.waves.length) b.recipe = null;
  }
  // A big raid's next wave: when it is due, or at once when every raider already in is down or gone.
  if (b.waves?.left.length && (b.round >= b.waves.next || !enemiesUp(b).length)) raidWave(b, rng, true, say, kindWord);
  for (const e of b.enemies) if (e.approaching && !e.out && !e.fled) say('approach', 'approach', { enemy: enemyName(e.kind, e.n, b.inside) }, { enemy: e.n });
  const helpIn = [];
  for (const h of (b.reinforce ?? []).filter((x) => x.round <= b.round && !x.in)) {
    h.in = true; b.runners.push(h.runner);
    if (h.help) helpIn.push(h.runner);
    if (!(h.help && b.inside)) say('standby', h.help ? 'helpIn' : 'reinforceIn', { who: h.runner.handle }, h.help ? { actor: h.runner.id, help: true } : {});
  }
  // On a tower floor (slice 4) everyone sent for who comes in this round is one line: one lift, or one stairwell door. The line keeps the
  // key helpIn (ui/fightstage.js brings in its `actors`).
  if (helpIn.length && b.inside) {
    const key = `inside.helpIn.${b.inside.way === 'stair' ? 'stairs' : 'lift'}${helpIn.length > 1 ? 'Many' : ''}`;
    const slots = withRide(b, { who: nameList(helpIn.map((r) => r.handle)), floor: b.inside.floor });
    if (!wordless) lines.push({ kind: 'standby', key: 'helpIn', slots, actor: helpIn[0].id, actors: helpIn.map((r) => r.id), help: true, text: lineText(key, slots) });
  }
  if (helpIn.length) helpArrives(b, helpIn, say);
  if (b.standby && !b.standbyOut && boardingStage(b) && outsideDown(b).length) {
    b.standbyOut = true; b.runners.push(b.standby);
    say('standby', 'standbyOut', { who: b.standby.handle });
  }
  // Nobody is left outside to carry a downed runner: the fastest runner in the van climbs back out (best cool before 2026-12-01)
  // (spec 8: someone goes back for them). Only while the van is still there.
  if (boardingStage(b) && !standing(b).length && b.round <= b.goal.vanLeaves) {
    const inVan = b.runners.filter((r) => r.aboard && !r.down && !r.dead).sort(fastFirst);
    for (const d of outsideDown(b)) { const back = inVan.shift(); if (back) { back.aboard = false; say('climb', 'climbBack', { who: back.handle, target: d.handle }); } }
  }
  for (const r of b.runners) { r.hunker = false; r.boarding = false; r.suppressing = false; r.inOpen = false; }
  // Run and gun (2026-12-19): until the van is in, the crew bounds, half of them running in the open while the other half covers, the halves
  // taking turns round by round (FIGHT.run). That is where the extra wounds come from.
  if (b.run) for (const r of b.runners) r.close = null; // a run moves on each round: whoever was in close (a counter) comes away with the crew
  if (b.run && b.stage === 0) {
    const live = b.runners.filter((r) => !r.aboard && !r.withdrawn && !r.dead);
    // Each leg is run from the place last reached (runAt becomes runFrom), so nobody runs back the way they came (fightmap.js runLayout).
    for (const r of live) if (r.runAt) { r.runFrom = r.runAt; r.runWas = r.runSteps ?? 0; delete r.runAt; }
    standing(b).forEach((r, i) => { if ((i + b.round) % 2 === 0) { r.inOpen = true; r.runSteps = (r.runSteps ?? 0) + 1; } }); // runSteps: the legs they have run (the map's bounding, fightmap.js)
    const lay = b.spots?.van ? layoutFight(b, b.spots, { bound: true }).units : {}; for (const r of live) if (lay[r.id]) r.runAt = lay[r.id].from ?? lay[r.id].at;
  }
  telegraph(b, rng);
  b.drawn = true;
  for (const e of b.enemies) if (e.knocked === b.round && !e.out && !e.fled && e.cover !== 'open') say('knock', 'knockedRound', { enemy: enemyName(e.kind, e.n, b.inside) }, { enemy: e.n, knocked: true }); // Knocked Back: its cover is a step worse this round
  for (const e of b.enemies) if (e.pinned?.spent === b.round && !e.out && !e.fled) say('pin', 'pinnedRound', { enemy: enemyName(e.kind, e.n, b.inside) }, { enemy: e.n, status: 'pinned' }); // a pin from last round costs this one
  for (const e of b.enemies) if (e.frozen?.spent === b.round && !e.out && !e.fled) say('freeze', 'frozenRound', { enemy: enemyName(e.kind, e.n, b.inside) }, { enemy: e.n, status: 'frozen' });
  for (const e of b.enemies) if (e.chilled?.heldAtDraw && e.chilled.heldRound === b.round && !e.out && !e.fled) say('chill', 'chillHeld', { enemy: enemyName(e.kind, e.n, b.inside) }, { enemy: e.n, status: 'chilled', atDraw: true });
  chairDirects(b, say);
  // The van special: the driver brings the van a round early when someone is nearly down or two or more of them are up. +1 heat.
  if (b.type === 'holdExtract' && b.stage === 0 && b.wheels && !b.vanUsed && (standing(b).some((r) => r.hp <= FIGHT.hpUnit) || (b.round >= 2 && enemiesUp(b).length >= 2))) {
    b.vanUsed = true; b.heat += FIGHT.vanEarlyHeat; b.goal.vanRound = Math.max(b.round, b.goal.vanRound - 1);
    say('special', 'vanEarly', { round: b.goal.vanRound }, { heat: FIGHT.vanEarlyHeat }, liftKey(b, 'vanEarly'));
  }
  return lines;
}

/**
 * The chair directs (slice 3; owner, 2026-12-01): after the round's threats are drawn, when the orders leave an enemy shot unanswered (nobody
 * shields it), the chair moves one runner to cover it, `b.lead.chair.left` times a fight. The runner is the best placed of those whose action
 * would be an attack or taking cover (never the protected tech, whoever is pulling out, or the one shot at), and the change lasts the round
 * (b.override, as a call-in's: the player's own order for that runner replaces it). Not while the link is cut (the round after a radio call
 * got through). No roll; the preview shows it, so the plan's odds include it. Returns nothing; says a line.
 */
export function chairDirects(b, say = () => {}) {
  const ch = b.lead?.chair;
  if (!ch || ch.left <= 0 || b.lead.cut === b.round || boardingStage(b)) return;
  const { actions } = resolveOrders(b);
  const open = exposures(b, actions).filter((x) => !x.shieldedBy && x.target).sort((x, y) => y.chance * y.lands - x.chance * x.lands || x.enemy - y.enemy)[0];
  if (!open) return;
  const free = actions.filter((a) => ['attack', 'burst', 'overcharge', 'throw', 'closeIn', 'hunker', 'move'].includes(a.kind) && a.from !== 'safety' && a.r.id !== open.target && a.r.id !== b.goal.protect);
  const mover = toughest(b, free.map((a) => a.r))[0];
  if (!mover) return;
  b.override ??= { prev: {} };
  if (!(mover.id in b.override.prev)) b.override.prev[mover.id] = structuredClone(b.orders[mover.id] ?? null);
  b.orders[mover.id] = editOrder(b, mover.id, { duty: 'protect', target: open.target, byHand: false });
  ch.left -= 1;
  const target = runner(b, open.target);
  b.lead.directed = { round: b.round, who: mover.id, for: open.target };
  say('chair', 'chairDirects', { who: ch.handle, mover: mover.handle, target: target?.handle ?? '' }, { actor: ch.id, mover: mover.id, target: open.target });
}

/** The van's last round with someone outside: held two more rounds for +1 heat if the answer (or the hands-off rule) says so. Mutates b; returns a line or null. */
function vanDecision(b) {
  if (!(boardingStage(b) && b.round === b.goal.vanLeaves && (standing(b).length || outsideDown(b).length))) return null;
  const outside = standing(b).length + outsideDown(b).length;
  // Hands-off the risk level answers: cautious and steady hold the van for a downed teammate; committed lets it go on time.
  const auto = !committed(b) && outsideDown(b).length > 0;
  const hold = b.vanHold ?? auto;
  if (hold && !b.vanHeld) {
    b.vanHeld = true; b.goal.vanLeaves += FIGHT.holdRounds; b.heat += FIGHT.holdHeat;
    return { kind: 'van', key: 'vanHeld', heat: FIGHT.holdHeat, text: wordOf('vanHeld', withRide(b, { rounds: FIGHT.holdRounds, outside })) };
  }
  // A run never leaves anyone (checkEnd's `leave` hauls everyone aboard): it says nothing here. Its "can't wait" line put LEFT BEHIND on the
  // van's ring at the end of every run with someone still running (2026-12-20, seen in the inside-next mockup's frames; outdoors too).
  if (b.run) return null;
  return { kind: 'van', key: 'vanCantWait', text: wordOf('vanCantWait', withRide(b, { outside })) };
}

/**
 * Play one round, mutating the fight: arrivals and the telegraph (unless startRound has already run),
 * then the van's decision, overwatch, every runner's action in the fixed order, the threats, breaking,
 * the medic's aura, bleeding, objective progress, clocks, and the end checks (b.end is set when the fight
 * is over). Everything draws from rng. Returns the round result (spec 19):
 * { lines, actions, unanswered, defeated, goalDelta, down, fled, withdrawn, heat, neural, ended }. Each action
 * line names its order.
 */
export function playRound(b, rng) {
  const lines = [];
  const defeated = []; const down = []; const fled = []; const withdrawn = [];
  const result = { lines, actions: [], unanswered: [], defeated, goalDelta: 0, down, fled, withdrawn, heat: 0, neural: 0, ended: null };
  if (!b.drawn) lines.push(...startRound(b, rng));
  const say = wordless ? silent : (kind, key, slots = {}, extra = {}, textKey = null) => { slots = withRide(b, slots); const l = { kind, key, slots, ...extra, text: lineText(textKey ?? key, slots) }; lines.push(l); return l; };
  // The trigger step's target rules (`who`): the bodies a piece acts on. `st`: the status the piece carries, `from`: its payload.
  // nextInGroup is Contagion's rule (slice 3-iii, 2026-11-17): the first other enemy of the group that is up, without the status and not immune.
  const whoOf = (rule, e, st, from) => {
    if (rule === 'target') return [e];
    if (rule === 'nextInGroup') return enemiesUp(b).filter((x) => x.n !== e.n && (x.group ?? 0) === (e.group ?? 0) && (!st || (!x[st] && !untouched(x.kind, from.id) && canAct(x, st)))).slice(0, 1);
    if (rule === 'group') return enemiesUp(b).filter((x) => x.n !== e.n && (x.group ?? 0) === (e.group ?? 0)); // every other body up in its group (Chain Reaction)
    return [];
  };
  // onKill: an enemy went down (to `killer`'s attack or bounce, or to anything for a status it carried: the overwatch, a tick, another runner). The
  // listeners are the killer's own onKill pieces first, then those its statuses bring with them (the payload that put them on). A fall spreads
  // a status at most once, and an immune body never passes one on: so a Contagion carrier's killing hit makes the infection jump at once, even from
  // a body that never lived to be infected (2026-11-17), and otherwise the host's own infection jumps. A spread is not a hit: a plate does not stop it,
  // and the new status starts in full (ticking from the next round).
  // `lost`: the status a tick just took off the body as it fell (it is in `carried`, first), so the onFall pieces still see it.
  const fall = (e, killer, carried = STATUSES.map((st) => e[st]), lost = null) => {
    // Chilled (2026-12-11): it went down with its held or late shot still to come.
    if (e.chilled && !e.chilled.fired && (e.chilled.held || e.chilled.late === b.round)) say('chill', 'neverFired', { enemy: E(e.n) }, { enemy: e.n, status: 'chilled' });
    const sources = [];
    if (killer) for (const { piece, from } of piecesOn(killer, 'onKill')) sources.push({ piece, from, by: killer.id });
    for (const inf of carried) {
      const from = inf && PAYLOADS[inf.payload];
      // A carried status brings only its payload's onKill spread pieces (the Contagion jump), never its other onKill pieces: those are the killer's.
      if (from && !sources.some((x) => x.from === from && x.carried)) for (const piece of (from.pieces ?? []).filter((p) => p.when === 'onKill' && p.what?.spread)) sources.push({ piece, from, by: inf.by, carried: true });
    }
    const spread = new Set();
    for (const { piece, from, by } of sources) {
      if (offTarget(e.kind, from.id)) continue; // not its kind of body (Surge Arrow: a person going down shocks no machine)
      if (!pieceHolds(b, piece.if, e)) continue;
      if (piece.what === 'refresh') { refresh(killer, from, e); continue; } // Second Wind: the killer's spent move comes back
      const st = piece.what?.spread;
      if (st) {
        if (spread.has(st) || immuneTo(e.kind, from.id)) continue;
        spread.add(st);
        for (const t of whoOf(piece.who, e, st, from)) {
          t[st] = STATUS[st](from, by, b.round);
          say('spread', 'spread', { enemy: E(e.n), to: E(t.n), word: from.word }, { enemy: t.n, from: e.n, jumpFrom: e.n, payload: from.id });
        }
        continue;
      }
      // An onKill 'burst' (a killer's move: the bow's Through and Through): the arrow carries on, one attack on each of the who, rolled as
      // any other and drawn as the move. Once a fight (the move's uses); its own kill carries no further.
      if (piece.what === 'burst') {
        if (!killer || !present(killer) || spent(killer, from)) continue;
        const next = whoOf(piece.who, e, null, from);
        if (!next.length) continue;
        spend(killer, from);
        for (const t of next) strike(killer, t.n, { actor: killer.id, order: 'move', from: 'move', jumpFrom: e.n }, 'through');
        continue;
      }
      // An onKill `apply` (a killer's piece: Rout's fear on the next of the group). Not a hit: a plate does not stop it.
      const ap = piece.what?.apply;
      if (ap) for (const t of whoOf(piece.who, e, ap, from)) put(t, ap, from, by, killer?.handle, { actor: by, from: e.n, nextTo: e.n });
    }
    // The Firestarter (2026-12-11): a body burning from their fire goes down, and the rest of its group still up are shaken (those of a kind that
    // breaks and runs: on the others it would do nothing). Not a hit: nothing stops it. Once a fall.
    const fire = carried.find((x) => x?.fire);
    if (fire) {
      const near = enemiesUp(b).filter((x) => x.n !== e.n && (x.group ?? 0) === (e.group ?? 0) && !x.shaken && canAct(x, 'shaken'));
      for (const t of near) t.shaken = { by: fire.by, round: b.round, payload: 'firestarter' };
      if (near.length) say('shake', 'fireShake', { enemy: E(e.n), them: nameList(near.map((x) => E(x.n))) }, { actor: fire.by, enemy: e.n, enemies: near.map((x) => x.n), status: 'shaken' });
    }
    // onFall (combo batch 1, 2026-12-12): every runner who dropped the body or put a status on it hears its fall, a tick's included (no killer
    // then). The pieces see the body as it went down, the status a tick took off it included. The killer first, then by the statuses' order.
    const view = lost ? { ...e, [lost]: carried[0] } : e;
    const heard = [...new Set([killer?.id, ...carried.filter(Boolean).map((x) => x.by)].filter(Boolean))];
    for (const id of heard) {
      const r = b.runners.find((x) => x.id === id);
      if (!r || !present(r)) continue;
      for (const { piece, from } of piecesOn(r, 'onFall')) if (piece.what?.splash && pieceHolds(b, piece.if, view)) blast(r, e, piece, from);
    }
  };
  // Second Wind (combo batch 1): the runner's spent move gets its use back. Once a fight (`r.refreshed`); nothing is used up on a move not yet spent.
  const refresh = (r, from, e) => {
    if (!r || !present(r) || r.refreshed) return;
    const mv = movesOf(r).find((m) => spent(r, m)); // the first spent, in the order learned (several moves, save v127)
    if (!mv) return;
    r.used = { ...r.used, [mv.id]: r.used[mv.id] - 1 }; r.refreshed = true;
    say('refresh', 'refresh', { who: r.handle, move: mv.name, enemy: E(e.n) }, { actor: r.id, enemy: e.n, payload: from.id });
  };
  // Chain Reaction (combo batch 1): the fallen body bursts, the carrier's hit times `splash` on each of the who, no roll; a plate takes its share
  // as from any hit (landHit). Once a fight (the move's uses). A body it drops is the carrier's kill, so their onKill pieces and the body's
  // carried spreads fire from it; it cannot set itself off again (spent before the first splash lands).
  const blast = (r, e, piece, from) => {
    if (spent(r, from)) return;
    const near = whoOf(piece.who, e, null, from);
    if (!near.length) return;
    spend(r, from);
    const size = Math.max(1, Math.round((r.hit ?? FIGHT.hit) * piece.what.splash));
    say('blast', 'blast', { who: r.handle, enemy: E(e.n) }, { actor: r.id, enemy: e.n, order: 'move', from: 'move', targets: near.map((t) => t.n) });
    for (const t of near) {
      if (t.out || t.fled) continue;
      const { dmg, cracked } = landHit(t, size, false, r.ap, rng);
      const meta = { actor: r.id, enemy: t.n, success: true, damage: dmg, cracked, max: t.max };
      if (t.hp <= 0) { t.out = true; defeated.push({ by: r.id, enemy: t.n, how: 'blast' }); say('blast', 'blastOut', { who: r.handle, enemy: E(t.n) }, { ...meta, dropped: true, left: 0 }); fall(t, r); }
      else say('blast', dmg === 0 ? 'blastCrack' : 'blastHit', { who: r.handle, enemy: E(t.n) }, { ...meta, left: t.hp });
    }
  };
  // Put a status on a body: never on one that has it (no stacking, no renewing) or is immune to the payload; said with the status's own line.
  // Three switched-off dot hooks (2026-11-20, the Cytotoxic sweep, scripts/sim-cytotoxic.mjs): no payload in the game sets them, so play is as
  // before. `dot.stack` (n): a fresh hit from the same payload on a body it already ticks adds its base tick again, up to n times in all.
  // `dot.scale` ({ stat, from, step, per, cap }): the tick grows `per` HP for each `step` points of the carrier's stat above `from`, to `cap`.
  // `dot.grow` ({ per, cap }): the tick grows `per` HP after each tick, to `cap`. Measurement only until the owner picks one.
  const put = (t, st, from, by, who, extra) => {
    if (untouched(t.kind, from.id)) return;
    // A chill on a chilled body freezes it (2026-12-11); a frozen one, or a kind that never freezes, takes nothing more.
    if (st === 'chilled' && (t.chilled || t.frozen)) {
      if (t.frozen || !canFreeze(t)) return;
      t.chilled = null;
      t.frozen = STATUS.frozen(from, by, b.round);
      say('freeze', from.lines?.frozen ?? 'freeze', { who, enemy: E(t.n), word: from.word }, { ...extra, enemy: t.n, payload: from.id, status: 'frozen' });
      const lost = b.threats.filter((q) => q.enemy === t.n && !q.cancelled); // its shot this round, a late one included, is lost now
      if (lost.length) { for (const q of lost) q.cancelled = true; t.frozen.spent = b.round; }
      rendOn(t, by); // Spike: a freeze is a status put on it too
      return;
    }
    // A piece may say it its own way (`lines`), and differently on a body it reached past the one struck (`linesNext`, Corrosive Rounds).
    const key = (extra?.nextTo != null && from.linesNext?.[st]) || from.lines?.[st] || STATUS_LINE[st];
    if (t[st]) {
      const cur = t[st]; const n = from.dot?.stack;
      if (!n || cur.payload !== from.id || (cur.stacks ?? 1) >= n) return;
      cur.stacks = (cur.stacks ?? 1) + 1; cur.tick += from.dot.tick;
      say(STATUS_LINE[st], key, { who, enemy: E(t.n), word: from.word }, { ...extra, enemy: t.n, payload: from.id, status: st, stacked: cur.stacks });
      return;
    }
    t[st] = STATUS[st](from, by, b.round);
    // The Firestarter (2026-12-11): a burn they start lasts `fire.more` rounds longer, and carries `fire` (a fall from it shakes the group: `fall`).
    const firer = st === 'burning' ? b.runners.find((x) => x.id === by && x.fire) : null;
    if (firer) { t.burning.left += firer.fire.more; t.burning.fire = true; }
    const sc = from.dot?.scale;
    if (sc) { const r = b.runners.find((x) => x.id === by); const v = r ? sv(r, sc.stat) : 0; t[st].tick = Math.min(sc.cap, from.dot.tick + Math.max(0, Math.floor((v - sc.from) / sc.step)) * sc.per); }
    say(STATUS_LINE[st], key, { who, enemy: E(t.n), word: from.word }, { ...extra, enemy: t.n, payload: from.id, status: st });
    // Pinned: the body's threat this round, if it is still to come, is lost now (the threats resolve after the crew), and the pin is used.
    if (st === 'pinned') {
      const lost = b.threats.filter((q) => q.enemy === t.n && !q.cancelled);
      if (lost.length) { for (const q of lost) q.cancelled = true; t.pinned.spent = b.round; }
    }
    rendOn(t, by); // Rend: someone on the crew just laid a status on it
  };

  const E = wordless ? silent : (n) => enemyName(b.enemies.find((x) => x.n === n).kind, n, b.inside); // a name for a line's slots only
  // `exposed` (part B): the next landed hit on the body ignores its plate and deals the payload's `expose.extra` HP more (owner, 2026-11-19),
  // and uses the status up. `line` flags the hit's line when a plate was actually skipped (the stage and the log say so).
  // A frozen body is brittle (2026-12-11): the same plate skip, and the hit lands double (`double`) and shatters it (the status goes).
  const pierce = (e, ap) => {
    if (!e.exposed && !e.frozen) return { used: false, extra: 0, line: {} };
    const skipped = e.absorb > 0 && !ap;
    const extra = e.exposed ? PAYLOADS[e.exposed.payload]?.expose?.extra ?? 0 : 0;
    const double = !!e.frozen;
    e.exposed = null; e.frozen = null;
    return { used: true, extra, double, line: { ...(skipped ? { pierced: true } : {}), ...(double ? { shatter: true } : {}) } };
  };
  /** The exposed hit's extra HP, on a hit that landed (after the plate rule and the wobble, so it is never wobbled away); a brittle hit doubles. */
  const extraOf = (e, pz, dmg) => {
    if (!pz.used || dmg <= 0) return dmg;
    let d = dmg;
    if (pz.extra) { e.hp -= pz.extra; d += pz.extra; }
    if (pz.double) { e.hp -= dmg; d += dmg; }
    return d;
  };
  // The shatter (2026-12-11): said after the brittle hit's own line; one that dropped the body throws CRYO.shard HP into the next of its group,
  // past any plate. A shard kill is the shatterer's (onKill pieces, the report's tally); it never shatters again.
  const shatter = (e, actor, handle, killer) => {
    say('shatter', e.out ? 'shatterOut' : 'shatter', { who: handle, enemy: E(e.n) }, { actor, enemy: e.n, status: 'frozen' });
    if (!e.out) return;
    const t = enemiesUp(b).find((x) => x.n !== e.n && (x.group ?? 0) === (e.group ?? 0));
    if (!t) return;
    t.hp = Math.max(0, t.hp - CRYO.shard);
    const meta = { actor, enemy: t.n, jumpFrom: e.n, success: true, damage: CRYO.shard, max: t.max };
    if (t.hp <= 0) { t.out = true; defeated.push({ by: actor, enemy: t.n, how: 'shatter' }); say('shatter', 'shardOut', { who: handle, enemy: E(t.n) }, { ...meta, dropped: true, left: 0 }); fall(t, killer); }
    else say('shatter', 'shardHit', { who: handle, enemy: E(t.n) }, { ...meta, left: t.hp });
  };
  // onLand `more` (Cash In, combo batch 1): HP more on a hit that got past the plate, `hp` a status the target carried as the shot was rolled
  // (`had`), at most `cap`; or `hp` once with no `per`. Before the kill check, so it can drop the body.
  const moreOf = (r, e, had, dmg, mode = null) => {
    let cashed = 0;
    for (const { piece } of piecesOn(r, 'onLand')) {
      const m = piece.what?.more;
      if (!m || !pieceHolds(b, piece.if, e)) continue;
      if (piece.if?.inMove && mode !== 'bounce' && mode !== 'rend') continue; // only the move's own hits (its burst, or Rend's free one)
      const n = m.per === 'status' ? Math.min(m.cap ?? had, had) : 1;
      if (n <= 0) continue;
      e.hp -= m.hp * n; dmg += m.hp * n; cashed += n;
    }
    return { dmg, cashed };
  };

  const vl = vanDecision(b);
  if (vl) lines.push(vl);

  const { actions, res } = resolveOrders(b);
  result.actions = actions.map((a) => ({ opId: a.r.id, action: a.kind, target: a.target ?? a.for ?? a.enemy ?? null, from: a.from, ...(a.kind === 'stepOut' || a.out ? { out: true } : {}) }));
  const lay = roundLayout(b, actions); // the round's places, for the shotgun's cone and the panes, fixed before anyone acts (the preview reads the same)
  const panes = b.spots ? paneSpots(b.spots) : [];
  if (panes.length) b.places = { round: b.round, units: Object.fromEntries(Object.entries(lay.units).filter(([, u]) => u.spot != null).map(([id, u]) => [id, [u.side, u.spot, u.cover]])) };
  // Glass (2026-12-21, step 3 of glass as cover; design log "Glass as cover, step 3"): a landed shot on a fighter in half cover at a whole
  // pane, on the round's places (`lay`), shoots the pane out. They are in the open from then on, standing where the glass was (`glass`),
  // until they take cover again (a runner's move; an enemy has none); the pane gives nobody cover again. A miss leaves it whole, and so does
  // a blow from close in. The line waits for the action to finish (`sayGlass`), so it never splits a move's run of shots.
  const shards = [];
  const paneOf = (f, id) => {
    const u = lay?.units?.[id];
    if (!u?.at || f.cover !== 'half' || f.inOpen || f.boarding || f.suppressing) return null;
    return panes.find((p) => p[0] === u.at[0] && p[1] === u.at[1] && !paneBroken(b, p)) ?? null;
  };
  const shatterGlass = (f, at, line) => {
    if (!at || paneBroken(b, at)) return;
    (b.panes ??= []).push([...at]);
    f.cover = 'open'; f.glass = [...at];
    shards.push({ ...line, meta: { ...line.meta, at: [...at] } });
  };
  const sayGlass = () => { for (const x of shards.splice(0)) say('glass', x.key(), x.slots, x.meta); };
  const crewShot = (e, pane) => shatterGlass(e, pane, { key: () => (e.out ? 'glass.enemyDown' : 'glass.enemy'), slots: { enemy: E(e.n) }, meta: { enemy: e.n } });

  // The round's stances: who runs for the van, who hunkers, who pulls out.
  for (const a of actions) {
    if (a.kind === 'board' || a.kind === 'carry') a.r.boarding = true;
    if (a.kind === 'hunker') a.r.hunker = true;
    if (a.kind === 'move') { a.r.cover = 'half'; delete a.r.glass; }
    if (a.kind === 'withdraw') { a.r.leaving = true; a.r.ordered = a.from === 'duty'; } // a hand-ordered withdrawal can cost a life
    if (a.kind === 'stepOut' || (a.kind === 'attack' && a.out) || stillOut(b, a.r)) a.r.inOpen = true; // a shotgun stepping out, or out at the stand: in the open
  }
  // What was shown is what is rolled: refresh each shot's shown chance with the round's stances (previewRound reads the same).
  for (const x of exposures(b, actions)) { const t = b.threats.find((y) => y.id === x.id); if (t) t.shown = x.chance; }

  const roll = (value, diff, margin = 99) => { const die = d20(rng); const need = 10 + diff; return { die, need, value, ok: die + value >= need, strong: die + value >= need + margin }; };
  const rollOf = (r) => ({ die: r.die, need: r.need, value: r.value, success: r.ok });

  // The cyberdeck on overwatch (slice 3): one action a round, before the crew: a drone disabled or taken over, a radio call jammed, or a shot blinded.
  if (overwatchReady(b) && b.overwatch.kit === 'deck') {
    const plan = deckPlan(b, actions, res);
    if (plan) {
      const ow = b.overwatch;
      ow.left -= 1; if (boardingStage(b)) ow.vanShots += 1;
      result.neural += ow.neural ?? 0;
      const owx = { owLeft: ow.left, owUses: GEAR.deck.overwatch.uses, kit: 'deck', actor: ow.id };
      const x = roll(ow.value, attackDiff(b.diff) + FIGHT.attackStep + FIGHT.overwatchStep, strongMargin());
      const e = b.enemies.find((q) => q.n === plan.enemy);
      if (!x.ok) say('overwatch', 'deckFail', { who: ow.handle, enemy: E(e.n) }, { ...owx, enemy: e.n, success: false, roll: rollOf(x) });
      else if (plan.act === 'drone' && x.strong) { e.hacked = { left: FIGHT.deck.takeOver, by: ow.id }; for (const t of b.threats) if (t.enemy === e.n) t.cancelled = true; say('overwatch', 'deckTakeOver', { who: ow.handle, enemy: E(e.n) }, { ...owx, enemy: e.n, success: true, roll: rollOf(x) }); }
      else if (plan.act === 'drone') { e.out = true; defeated.push({ by: ow.id, enemy: e.n, how: 'hack' }); for (const t of b.threats) if (t.enemy === e.n) t.cancelled = true; say('overwatch', 'deckDisable', { who: ow.handle, enemy: E(e.n) }, { ...owx, enemy: e.n, success: true, dropped: true, roll: rollOf(x) }); fall(e, null); }
      else if (plan.act === 'jam') { const t = b.threats.find((q) => q.id === plan.threat); if (t) t.cancelled = true; say('overwatch', 'deckJam', { who: ow.handle, enemy: E(e.n) }, { ...owx, enemy: e.n, success: true, roll: rollOf(x) }); }
      else { const t = b.threats.find((q) => q.id === plan.threat); if (t) t.blind = FIGHT.deck.blind; say('overwatch', 'deckBlind', { who: ow.handle, enemy: E(e.n) }, { ...owx, enemy: e.n, success: true, roll: rollOf(x) }); }
    }
  }
  // The sniper moves off a threatened perch (FIGHT.sniper): no shot this round, the shot at the perch is wasted, and the perch is hidden again.
  const moved = sniperMoves(b);
  if (moved) {
    const ow = b.overwatch; const t = perchThreat(b);
    if (t) t.cancelled = true;
    ow.shots = 0;
    if (sniperOrder(b).duty === 'relocate') ow.order = null; // a one-round order: back to picking off
    if (t) say('overwatch', 'sniperMoves', { who: ow.handle, enemy: E(t.enemy) }, { actor: ow.id, enemy: t.enemy, kit: ow.kit, sniper: true, moved: true });
    else say('overwatch', 'sniperRelocates', { who: ow.handle }, { actor: ow.id, kit: ow.kit, sniper: true, moved: true });
  }
  // Overwatch: one attack a round (at the van, overwatchUsesAtVan), before the crew.
  if (!moved && overwatchReady(b) && b.overwatch.kit !== 'deck') {
    const e = owTarget(b, actions, res);
    if (e) {
      const ow = b.overwatch;
      const sniper = everyRound(ow);
      if (!sniper) ow.left -= 1; if (boardingStage(b)) ow.vanShots += 1;
      const owx = sniper ? { owLeft: null, owUses: null, sniper: true } : { owLeft: ow.left, owUses: GEAR[ow.kit]?.overwatch?.uses ?? null }; // for the stage's perch pips (picture only; a sniper has none)
      if (!sniper || !ow.loud) b.heat += ow.heat ?? 0; // a sniper's heat comes once a fight, on the first shot
      if (sniper) ow.shots = (ow.shots ?? 0) + 1; // toward the perch being spotted (FIGHT.sniper.spotAfter)
      ow.loud = true; result.neural += ow.neural ?? 0; b.quiet = false; // a gun from overwatch (rifle or drone): not a ghost fight
      const x = roll(ow.value, attackDiff(b.diff) + FIGHT.attackStep + FIGHT.overwatchStep + FIGHT.cover[coverOf(b, e)], strongMargin());
      if (!x.ok) say('overwatch', 'overwatchMiss', { who: ow.handle, enemy: E(e.n) }, { actor: ow.id, enemy: e.n, kit: ow.kit, ...owx, success: false, damage: 0, roll: rollOf(x) }, glassKey(b, ow, 'overwatchMiss'));
      else {
        const pane = paneOf(e, enemyUnit(e.n));
        const pz = pierce(e, false);
        const landedHit = landHit(e, hitOf(ow.damage), x.strong, pz.used, rng);
        const { cracked } = landedHit; const dmg = extraOf(e, pz, landedHit.dmg);
        if (e.hp <= 0) { e.out = true; defeated.push({ by: ow.id, enemy: e.n, how: 'overwatch' }); say('overwatch', 'overwatchOut', { who: ow.handle, enemy: E(e.n) }, { actor: ow.id, enemy: e.n, kit: ow.kit, ...owx, ...(x.strong ? { strong: true } : {}), ...pz.line, success: true, damage: dmg, dropped: true, roll: rollOf(x), cracked }, glassKey(b, ow, 'overwatchOut')); crewShot(e, pane); fall(e, null); }
        else say('overwatch', dmg === 0 ? 'overwatchCrack' : 'overwatchHit', { who: ow.handle, enemy: E(e.n) }, { actor: ow.id, enemy: e.n, kit: ow.kit, ...owx, ...(x.strong ? { strong: true } : {}), ...pz.line, success: true, damage: dmg, roll: rollOf(x), left: e.hp, cracked }, glassKey(b, ow, dmg === 0 ? 'overwatchCrack' : 'overwatchHit'));
        crewShot(e, pane); sayGlass();
        if (pz.double) shatter(e, ow.id, ow.handle, null);
      }
    }
  }

  // The shock (Surge Rounds, 2026-12-06; docs/BATTLES.md): `hp` off the body, past any plate, said as its own line after the hit's (the stage
  // draws it as the Ability Lab's Crackle and flicker). It can drop the target: then it is that runner's kill (onKill pieces, the report's tally).
  const shock = (r, e, hp, from, named, flag) => {
    e.hp = Math.max(0, e.hp - hp);
    const meta = { ...named, ...(flag.burst ? { burst: true } : {}), enemy: e.n, success: true, damage: hp, payload: from.id };
    if (e.hp <= 0) { e.out = true; defeated.push({ by: r.id, enemy: e.n, how: 'shock' }); say('shock', 'shockOut', { who: r.handle, enemy: E(e.n) }, { ...meta, dropped: true, left: 0, max: e.max }); fall(e, r); }
    else say('shock', 'shockHit', { who: r.handle, enemy: E(e.n) }, { ...meta, left: e.hp, max: e.max });
  };

  // onHit: a runner's hit landed and left the target up. Every status the hit carries (the runner's onHit `apply` pieces) meets the target's
  // tags first: an immune body shrugs it off, said once a body, on any landed hit, plate or not, so a drone's shrug is seen. Then, past the plate
  // only (a hit that only cracks one carries nothing in; owner, 2026-11-17), the status goes on, unless the body has it already.
  // onCrack (part B, 2026-11-19): the same, for an attack that only cracked a plate (no damage): its pieces go on whatever the plate.
  const landed = (r, e, dmg, named, flag, when = 'onHit') => {
    for (const { piece, from } of piecesOn(r, when)) {
      // A shock (Surge Rounds, 2026-12-06): on any landed hit that left the target up, plate or not, HP straight off the body.
      if (piece.what?.shock) { if (pieceHolds(b, piece.if, e) && !e.out && !e.fled) shock(r, e, piece.what.shock, from, named, flag); continue; }
      const st = piece.what?.apply;
      if (!st || !pieceHolds(b, piece.if, e)) continue;
      if (offTarget(e.kind, from.id)) continue; // not its kind of body (a payload's `only` tags): nothing to say
      if (immuneTo(e.kind, from.id)) { if (!e.shrugged) { e.shrugged = true; say('immune', 'immune', { who: r.handle, enemy: E(e.n), word: from.word }, { ...named, ...flag, enemy: e.n }); } continue; }
      if (when === 'onHit' && dmg <= 0) continue;
      for (const t of whoOf(piece.who, e, st, from)) put(t, st, from, r.id, r.handle, { ...named, ...flag, ...(t !== e ? { nextTo: e.n } : {}) });
    }
  };

  // A someone-on-the-crew-is-hurt check for Corner Fighter (+1 once anyone is hurt, as its job roll; owner, 2026-12-01: either weapon).
  const crewHurt = () => b.runners.some((x) => x.hp < x.max || x.down || x.dead);
  // A runner's attack on an enemy: the roll, the damage, and the triggers it fires (onKill, onHit). `mode`: 'bounce', one bounce of a move (its own lines,
  // flagged `burst` so the stage draws the run of them as the move's look; a bounce on someone already gone is skipped: the overwatch may have got there), or
  // 'counter' (the Counter move: a close strike on the shooter, flagged `counter`; the stage's own look, 2026-12-01, the Ability Lab's "Step in and swing"). A close attack (a close weapon, or a counter) rolls Close combat with the close
  // extras (closeBonus), ignores the target's cover, and hits with its close hit (2026-12-01).
  // The other enemy a runner re-aims at (Judgement): the easiest shot left (least cover, then the most hurt, then the lowest number); a close
  // fighter only within the group they are among. null when there is none.
  const reaimTarget = (r, e, close) => [...enemiesUp(b)].filter((q) => q.n !== e.n && (!close || (q.group ?? 0) === (e.group ?? 0)))
    .sort((p, q) => (close ? 0 : COVERS.indexOf(p.cover) - COVERS.indexOf(q.cover)) || p.hp - q.hp || p.n - q.n)[0] ?? null;
  // The Liner (2026-12-10): 'bank', the beam banking off a body it landed on into one more (from `named.bankFrom`, one less damage, never
  // banking again); 'overcharge', the Overcharge shot (LINER.overMore more). A Ricochet bounce from a Liner says it as a beam ('beam' lines).
  // Bank: where a Liner's own shot (plain, First arrow's free one, or Overcharge) landed, the beam goes on to the nearest other enemy up,
  // the same group first, then the lowest number. Never one still coming in, never the crew.
  const bank = (r, e, named) => {
    const next = enemiesUp(b).filter((x) => x.n !== e.n && !x.approaching)
      .sort((p, q) => ((p.group ?? 0) !== (e.group ?? 0)) - ((q.group ?? 0) !== (e.group ?? 0)) || p.n - q.n)[0];
    if (next) strike(r, next.n, { ...named, bankFrom: e.n }, 'bank');
  };
  // The Frag Grenade (2026-12-11; docs/BATTLES.md "The Frag Grenade"): spent for the fight; no roll, the blast's HP on each of the group still
  // up, a plate taking its share as from a shot (a plated body has it cracked, and usually takes nothing more). Exposed or frozen, it lands as
  // any crew hit does (past the plate; doubled and shattered). Not the runner's gun: no payload rides it. A Grenadier's goes off twice.
  const fragBlast = (r, a, mv, named) => {
    const hp = mv.pieces.find((p) => p.what?.blast).what.blast;
    const up = () => a.enemies.map((n) => b.enemies.find((x) => x.n === n)).filter((x) => x && !x.out && !x.fled);
    const blast = (key, at, pop) => {
      say('throw', key, { who: r.handle, enemies: nameList(at.map((x) => E(x.n))) }, { ...named, enemy: a.enemy, targets: at.map((x) => x.n), move: mv.id, ...(pop ? { pop: true } : {}) });
      for (const e of at) {
        const pane = paneOf(e, enemyUnit(e.n));
        const pz = pierce(e, false);
        const lh = landHit(e, hp, false, pz.used, rng);
        const dmg = extraOf(e, pz, lh.dmg);
        const meta = { ...named, enemy: e.n, damage: dmg, max: e.max, cracked: lh.cracked, ...pz.line, move: mv.id, ...(pop ? { pop: true } : {}) };
        if (e.hp <= 0) { e.out = true; defeated.push({ by: r.id, enemy: e.n, how: 'blast' }); say('blast', 'fragOut', { who: r.handle, enemy: E(e.n) }, { ...meta, dropped: true, left: 0 }); }
        else say('blast', dmg === 0 ? 'fragCrack' : 'fragHit', { who: r.handle, enemy: E(e.n) }, { ...meta, left: e.hp });
        crewShot(e, pane);
        if (e.out) fall(e, r);
        if (pz.double) shatter(e, r.id, r.handle, r);
      }
    };
    blast('fragGrenade', up(), false);
    if (a.pop) { const again = up(); if (again.length) blast('fragAgain', again, true); }
  };
  // The shotgun's cone (2026-12-16; docs/BATTLES.md "The shotgun's cone"): one blast, a roll for each body in it, nearest first. The aimed body is a
  // plain attack (Judgement may re-aim it; its payload rides it); the rest are 'cone' shots, no re-aim and no payload. Each takes its share of the
  // hit by distance (core/fightmap.js coneShare), at least 1. With no map the shot is a plain attack.
  const cone = (r, n, named) => {
    const c = shotgunCone(b, lay, r, n);
    if (!c?.bodies.length) { strike(r, n, named); return; } // no map, or dropped before the blast with nobody else in the spread: strike says so (2026-12-25, "fires the shotgun at .")
    say('cone', c.out ? 'coneBlastOut' : 'coneBlast', { who: r.handle, enemies: nameList(c.bodies.map((x) => E(x.n))) }, { ...named, enemy: n, targets: c.bodies.map((x) => x.n), origin: c.from, aim: c.aim, half: c.half, reach: c.reach, out: c.out });
    for (const x of c.bodies) strike(r, x.n, { ...named, share: x.share, coneOf: n, ...(c.out ? { coneOut: true } : {}) }, x.aimed ? null : 'cone');
  };
  const strike = (r, n, named, mode = null, word = null) => { // `word`: a move's own line words (data/builds.js `said`: Cash In's 'cash')
    const e = b.enemies.find((x) => x.n === n);
    const close = mode === 'counter' || (!!r.melee && mode !== 'bounce' && mode !== 'first'); // Through and Through from a close weapon: a blow (2026-12-11)
    // Through and Through says it in the weapon's words (2026-12-11, any weapon): an arrow, a round, a beam, or a blow that carries on.
    const said = word ?? (mode === 'bounce' && r.liner ? 'beam' : mode === 'through' && !r.bow ? (close ? 'throughBlow' : r.liner ? 'throughBeam' : 'throughRound') : mode);
    const k = (key) => (said ? key.replace('attack', said) : close ? key.replace('attack', 'close') : key);
    const banks = !close && r.liner && (mode == null || mode === 'first' || mode === 'overcharge');
    const flag = { ...(mode === 'bounce' || mode === 'through' ? { burst: true } : {}), ...(r.liner && !close ? { beam: true } : {}), ...(mode === 'bank' ? { bank: true, bankFrom: named.bankFrom } : {}), ...(mode === 'overcharge' ? { overcharge: true } : {}), ...(mode === 'slug' ? { slug: true } : {}), ...(mode === 'counter' ? { counter: true } : {}), ...(mode === 'rend' ? { rend: true } : {}), ...(mode === 'first' ? { first: true } : {}), ...(named.coneOf != null ? { cone: named.coneOf, share: named.share } : {}), ...(close ? { close: true } : {}), stat: close ? 'closeCombat' : r.aim ?? 'combat', ...(!close && atClose(b, r, e) ? { closeRange: atClose(b, r, e) } : {}) };
    if (e.out || e.fled) { if (!mode) say('attack', 'attackGone', { who: r.handle }, { ...named, enemy: e.n, success: false, damage: 0 }); return; }
    if (!close && !r.bow) b.quiet = false; // a gun went off (Ghost kills: a bow, a blade or fists are quiet)
    if (!close && r.shotgun && !b.shotgunHeard) { b.shotgunHeard = true; b.heat += GEAR.shotgun.heat ?? 0; } // the blast is heard: once a fight (2026-12-16)
    if (!close && r.liner && !b.linerSeen) { b.linerSeen = true; b.heat += GEAR.liner.heat ?? 0; } // the beam is seen: once a fight (2026-12-10)
    const value = sv(r, close ? 'closeCombat' : r.aim ?? 'combat') + (close ? r.closeRoll ?? 0 : -atClose(b, r, e)) + (r.fuse ?? 0) + (r.corner && crewHurt() ? r.corner : 0) + (aloneIn(b, r) ? r.lone.hit : 0)
      + bornHit(b, r, e) + (close && duelIn(b, r) ? r.duel.hit : 0); // the born traits after Lone Wolf and the Duelist (2026-12-10)
    const x = roll(value + Math.min(FIGHT.missBonusCap, (r.misses ?? 0) * FIGHT.missBonus), attackDiff(b.diff) + FIGHT.attackStep + (close ? 0 : FIGHT.cover[coverOf(b, e)]), r.strong);
    if (mode !== 'cone') r.misses = x.ok ? 0 : (r.misses ?? 0) + 1; // the cone's other bodies are not the aimed shot
    if (!x.ok && !mode && !named.reaimed) {
      // Judgement (2026-12-02): a plain attack that would miss may be read in time; the runner turns to another enemy and rolls at that one,
      // at its own odds (data/jobStats.js JUDGE.reaim). The new shot is the attack: the miss never happens.
      const alt = reaimTarget(r, e, close);
      const chance = alt ? byTable(JUDGE.reaim, sv(r, 'judgement')) : 0;
      if (chance > 0 && rng() < chance) {
        say('attack', 'attackReaim', { who: r.handle, enemy: E(e.n), other: E(alt.n) }, { ...named, ...flag, enemy: e.n, success: null, damage: 0, reaim: { to: alt.n, chance }, stat: 'judgement' });
        return strike(r, alt.n, { ...named, reaimed: true }, null);
      }
    }
    if (!x.ok) { say('attack', k('attackMiss'), { who: r.handle, enemy: E(e.n) }, { ...named, ...flag, enemy: e.n, success: false, damage: 0, roll: rollOf(x) }); return; }
    const pane = close ? null : paneOf(e, enemyUnit(e.n));
    const had = statusCount(e); // Cash In counts the statuses as the shot is rolled (an exposed the hit uses up still counts)
    const pz = pierce(e, r.ap);
    const slugPlate = mode === 'slug' && e.absorb > 0; // the slug goes through the plate, cracking it (Slug, 2026-12-17)
    const base = mode === 'counter' ? (r.closeHit ?? FIGHT.hit) + bodyHp(sv(r, 'agility')) : mode === 'bank' ? r.bankHit ?? r.hit ?? FIGHT.hit : mode === 'overcharge' ? r.overHit ?? r.hit ?? FIGHT.hit : r.hit ?? FIGHT.hit;
    const landedHit = landHit(e, named.share != null ? Math.max(1, Math.round((base + bornDamage(b, r, e)) * named.share)) : base + bornDamage(b, r, e), x.strong, r.ap || pz.used || mode === 'slug', rng); // share: the shotgun's falloff // a plate takes plateHp off the hit: a base plain hit only cracks it (Plate Reader: bornDamage)
    if (slugPlate) { e.absorb -= 1; landedHit.cracked = true; }
    const { cracked } = landedHit; const ex = extraOf(e, pz, landedHit.dmg);
    const { dmg, cashed } = ex > 0 ? moreOf(r, e, had, ex, mode) : { dmg: ex, cashed: 0 }; // onLand (combo batch 1): Cash In
    if (e.hp <= 0) { e.out = true; if (!close && r.bow) b.bowDrops = (b.bowDrops ?? 0) + 1; defeated.push({ by: r.id, enemy: e.n, how: mode === 'bounce' || mode === 'through' ? 'burst' : mode ?? 'attack' }); say('attack', k('attackOut'), { who: r.handle, enemy: E(e.n) }, { ...named, ...flag, ...pz.line, enemy: e.n, success: true, damage: dmg, dropped: true, roll: rollOf(x), strong: x.strong, cracked, ...(cashed ? { cashed } : {}) }); crewShot(e, pane); fall(e, r); if (pz.double) shatter(e, r.id, r.handle, r); if (banks) bank(r, e, named); return; }
    say('attack', dmg === 0 ? k('attackCrack') : k('attackHit'), { who: r.handle, enemy: E(e.n) }, { ...named, ...flag, ...pz.line, enemy: e.n, success: true, damage: dmg, roll: rollOf(x), left: e.hp, cracked, strong: x.strong, ...(cashed ? { cashed } : {}) }); // strong: the stage shows a critical hit's number bigger (2026-11-19)
    crewShot(e, pane);
    if (pz.double) shatter(e, r.id, r.handle, r);
    knockBack(r, e, dmg, named, flag);
    if (mode === 'cone') return; // the cone's other bodies: no payload rides them
    landed(r, e, dmg, named, flag);
    if (cracked && dmg === 0) landed(r, e, dmg, named, flag, 'onCrack');
    if (cracked) landed(r, e, dmg, named, flag, 'onPlate'); // any plate broken (Breacher)
    if (banks) bank(r, e, named);
  };
  // Knocked Back (the shotgun's, 2026-12-17; piece `knock`): every body a blast fired up close (stepped out of cover, as the round screen says
  // it: `coneOut`) hits past the plate and leaves standing is knocked back: next round its cover is a step worse (coverOf). A second one
  // restarts it. From cover, with no map (no cone), or on a body already in the open (nothing to lose), nothing. First built on the aimed body at the cone's full share; the sim (docs/sims/
  // shotgun-2026-12-16.md) had it 2-10 times in 100 fights, as an aimed body up close is mostly dropped or missed.
  const knockBack = (r, e, dmg, named, flag) => {
    if (!named.coneOut || dmg <= 0 || e.out || e.fled || e.cover === 'open' || !piecesOn(r, 'onHit').some((x) => x.piece.what === 'knock')) return;
    e.knocked = b.round + 1;
    say('knock', 'knockedBack', { who: r.handle, enemy: E(e.n) }, { ...named, ...flag, enemy: e.n, knocked: true });
  };
  // onApplied (Rend, 2026-12-13): a status was just put on `t` by someone on the crew. Every runner standing whose move listens takes one free attack on
  // it (a plain attack, rolled as any, with the move's own bonus), at most `perRound` (1) a round and `uses` times a fight, so a free hit that applies
  // a status cannot answer itself. A close fighter needs the body within reach. Not a hit of the spread (a jump is not an application).
  const rendOn = (t, by) => {
    if (!by || t.out || t.fled || t.hacked) return;
    for (const r of b.runners) {
      if (!present(r)) continue;
      const on = piecesOn(r, 'onApplied').find((x) => movesOf(r).includes(x.from) && x.piece.what === 'attack' && !spent(r, x.from));
      if (!on || !pieceHolds(b, on.piece.if, t)) continue;
      if (r.rendRound === b.round || (r.melee && !inReach(r, t))) continue;
      spend(r, on.from); r.rendRound = b.round; // its uses are the move's own (several moves, save v127)
      strike(r, t.n, { actor: r.id, order: 'move', from: 'move' }, 'rend');
      if (t.out || t.fled) return;
    }
  };
  // onDowned (Jump Start, 2026-12-12; docs/BATTLES.md "Jump Start"): a crewmate just went down. The first other runner standing in the fight
  // (not making for the van or pulling out) with the move unspent jolts them back up with the piece's HP: no roll, not their action (they still
  // act this round), once a fight. Not on themselves. Their down is undone: no bleeding, nothing to stabilise. True when it fired.
  const jumpStart = (v) => {
    if (!v.down || v.dead) return false;
    const jolt = (r) => movesOf(r).find((mv) => !spent(r, mv) && mv.pieces?.some((p) => p.when === 'onDowned' && p.what?.revive));
    const by = b.runners.find((r) => r !== v && present(r) && !r.boarding && !r.leaving && jolt(r));
    if (!by) return false;
    const mv = jolt(by); const hp = Math.min(v.max, mv.pieces.find((p) => p.what?.revive).what.revive);
    spend(by, mv); v.down = false; v.downRound = null; v.hp = hp;
    say('revive', 'jumpStart', { who: by.handle, target: v.handle }, { actor: by.id, order: 'jumpStart', from: 'move', target: v.id, targetId: v.id, success: true, heal: hp, left: hp, max: v.max, move: mv.id });
    return true;
  };
  // onMissed (the Counter, 2026-12-01): an enemy shot at `v` missed. A runner with the move unspent, standing their ground (not making for
  // the van or pulling out), closes on the shooter and strikes. Spent for the fight; they are close to the shooter's group after it.
  const counter = (v, e) => {
    if (!present(v) || v.boarding || v.leaving || e.out || e.fled) return;
    const mv = buildMoves(v.build).map((id) => MOVES[id]).find((m) => m && !spent(v, m) && m.pieces?.some((p) => p.when === 'onMissed' && p.what === 'strike')); // any weapon: no hand gate
    if (!mv) return;
    spend(v, mv); v.close = e.group ?? 0;
    strike(v, e.n, { actor: v.id, order: 'counter', from: 'move' }, 'counter');
  };

  // The two answering moves (2026-12-24; drafts/PROPOSAL-moves-batch-2.md): one free attack on the shooter, rolled as any, the attacker's own payload
  // riding it. Each at most once a round for its carrier; a close fighter needs the shooter within reach. Neither answers an answer: only an
  // enemy's shot sets them off.
  const answers = (r, e) => !!r && present(r) && !r.boarding && !r.leaving && !e.out && !e.fled && !(r.melee && !inReach(r, e));
  const answerOf = (r, when) => piecesOn(r, when).find((x) => x.piece.what === 'attack' && !spent(r, x.from))?.from;
  // onMateHit (Payback): an enemy's shot hurt `v`, or dropped them. The first other runner with the move unspent takes the shot.
  const payback = (v, e) => {
    const r = b.runners.find((x) => x !== v && x.answered !== b.round && answers(x, e) && answerOf(x, 'onMateHit'));
    if (!r) return;
    const mv = answerOf(r, 'onMateHit');
    spend(r, mv); r.answered = b.round;
    strike(r, e.n, { actor: r.id, order: 'move', from: 'move', answer: mv.id }, 'answer', mv.id);
  };
  // onShield (I've Got You): `v` took the shot `t` for another runner, hit or missed, and is still up. The runner covered takes the shot.
  const coverShot = (t, v, e) => {
    const mv = t.shieldedBy === v.id && t.covering && present(v) && v.covered !== b.round && answerOf(v, 'onShield'); const r = mv && runner(b, t.covering);
    if (!mv || !answers(r, e)) return;
    spend(v, mv); v.covered = b.round;
    strike(r, e.n, { actor: r.id, order: 'move', from: 'move', answer: mv.id, answerBy: v.id }, 'answer', mv.id);
  };
  // First arrow (the Stringer, 2026-12-07; owner's pick 1): on a stealth approach, before anyone on the crew acts in round 1, the Stringer looses
  // one free bow shot at the enemy most likely to land its shot this round (then the lowest number). A plain attack in every other way: rolled,
  // armour and the bow's own pieces (Pinning Shot, Surge Arrow) as any arrow. Spent whether it lands or not; their own action still comes.
  // The Lookout (2026-12-10): at the start of round 1, overwatch watching marks the enemy most likely to land its shot (then the lowest
  // number), as First arrow picks. A mark does nothing alone: Breacher and Rout read it. Once a fight (`b.lookoutDone`).
  if (b.round === 1 && !b.lookoutDone && lookoutWatching(b)) {
    b.lookoutDone = true;
    const aims = (e) => Math.max(0, ...b.threats.filter((t) => t.enemy === e.n && t.kind === 'aim' && !t.cancelled).map((t) => t.shown ?? 0));
    const e = [...enemiesUp(b)].filter((x) => !x.marked).sort((p, q) => aims(q) - aims(p) || p.n - q.n)[0];
    if (e) { e.marked = { by: b.overwatch.id, round: b.round, payload: 'lookout' }; say('lookout', 'lookoutMark', { who: b.overwatch.handle, enemy: E(e.n) }, { actor: b.overwatch.id, enemy: e.n, status: 'marked' }); }
  }
  // The Sapper (2026-12-11): at the start of round 1, each Sapper standing who carries charges throws one into the enemy group with the most
  // bodies up (then the lowest group): a plate cracks on every body in it that has one (no hit: nothing a hit sets off), and the bodies of a kind
  // that breaks and runs are shaken. A charge is loud (`b.quiet`) and the fight draws `heat` more. Once a fight each (`r.sapper.used`).
  for (const r of b.runners.filter((x) => b.round === 1 && x.sapper && !x.sapper.used && present(x))) {
    r.sapper.used = true;
    const up = enemiesUp(b);
    const sizes = new Map(); for (const e of up) sizes.set(e.group ?? 0, (sizes.get(e.group ?? 0) ?? 0) + 1);
    const g = [...sizes.keys()].sort((p, q) => sizes.get(q) - sizes.get(p) || p - q)[0];
    if (g == null) continue;
    const blast = up.filter((e) => (e.group ?? 0) === g);
    const cracked = blast.filter((e) => e.absorb > 0); for (const e of cracked) e.absorb -= 1;
    const shaken = blast.filter((e) => !e.shaken && canAct(e, 'shaken')); for (const e of shaken) e.shaken = { by: r.id, round: b.round, payload: 'sapper' };
    b.quiet = false; b.heat += r.sapper.heat;
    say('sapper', cracked.length ? 'sapperCharge' : 'sapperChargeBare', { who: r.handle, them: nameList(blast.map((e) => E(e.n))) }, { actor: r.id, enemies: blast.map((e) => e.n), cracked: cracked.map((e) => e.n), shaken: shaken.map((e) => e.n), status: shaken.length ? 'shaken' : null, heat: r.sapper.heat });
  }
  if (b.firstArrow != null && b.round === 1) {
    const r = runner(b, b.firstArrow);
    b.firstArrow = null;
    const aims = (e) => Math.max(0, ...b.threats.filter((t) => t.enemy === e.n && t.kind === 'aim' && !t.cancelled).map((t) => t.shown ?? 0));
    const e = r && present(r) && r.bow ? [...enemiesUp(b)].sort((p, q) => aims(q) - aims(p) || p.n - q.n)[0] : null;
    if (e) strike(r, e.n, { actor: r.id, order: 'first', from: 'spec' }, 'first');
    sayGlass();
  }

  // A hall's own turret (a raid): fires on its own at the nearest raider, until it is dry.
  const tu = b.turret;
  if (tu && tu.left > 0 && enemiesUp(b).length) {
    const lay = b.spots ? layoutFight(b) : null;
    const pos = (e) => lay?.units?.[enemyUnit(e.n)]?.at ?? null;
    const near = (e) => (tu.at && pos(e) ? Math.hypot(pos(e)[0] - tu.at[0], pos(e)[1] - tu.at[1]) : 0);
    const e = [...enemiesUp(b)].sort((p, q) => near(p) - near(q) || p.n - q.n)[0];
    tu.left -= 1; b.quiet = false;
    const x = roll(tu.aim, attackDiff(b.diff) + FIGHT.attackStep + FIGHT.cover[coverOf(b, e)], strongMargin());
    const meta = { actor: null, at: tu.at ?? null, enemy: e.n, left: tu.left };
    if (!x.ok) say('turret', 'turretMiss', { enemy: E(e.n) }, { ...meta, success: false, damage: 0, roll: rollOf(x) });
    else {
      const { dmg, cracked } = landHit(e, hitOf(tu.damage), x.strong, false, rng);
      if (e.hp <= 0) { e.out = true; defeated.push({ by: null, enemy: e.n, how: 'turret' }); say('turret', 'turretOut', { enemy: E(e.n) }, { ...meta, success: true, damage: dmg, dropped: true, roll: rollOf(x), cracked }); }
      else say('turret', dmg === 0 ? 'turretCrack' : 'turretHit', { enemy: E(e.n) }, { ...meta, success: true, damage: dmg, roll: rollOf(x), enemy: e.n, cracked });
    }
    if (tu.left === 0) say('turret', 'turretDry', {}, { ...meta, success: null });
  }

  const boards = []; const carries = []; let workBy = null;
  for (const a of actions) {
    const r = a.r; const named = { actor: r.id, order: a.order.duty, from: a.from };
    switch (a.kind) {
      case 'attack': if (r.shotgun) {
        if (a.barrels) { spend(r, MOVES[a.barrels]); say('barrels', 'bothBarrels', { who: r.handle, enemy: E(a.enemy) }, { ...named, enemy: a.enemy, barrels: true }); }
        if (a.stepping != null) { r.stepOut = a.stepping; say('stepOut', 'stepOut', { who: r.handle, enemy: E(a.enemy) }, { ...named, enemy: a.enemy, group: a.stepping }); } // up and firing, one round
        else if (!a.out) r.stepOut = null;
        cone(r, a.enemy, named);
        if (a.barrels) { // the second barrel: the same target, or the next of its group up if the first blast dropped it
          const t = b.enemies.find((x) => x.n === a.enemy);
          const next = t.out || t.fled ? enemiesUp(b).find((x) => (x.group ?? 0) === (t.group ?? 0)) : t;
          if (next) cone(r, next.n, { ...named, second: true });
        }
      } else strike(r, a.enemy, named); break;
      case 'stepOut': {
        // The shotgun's step out (2026-12-16, the owner's rule): the round goes on moving up in the open to the group; the shot comes next round.
        const e = b.enemies.find((x) => x.n === a.enemy);
        r.stepOut = a.group;
        say('stepOut', 'stepOut', { who: r.handle, enemy: E(e.n) }, { ...named, enemy: e.n, group: a.group });
        break;
      }
      case 'slug': spend(r, MOVES[a.move]); strike(r, a.enemy, named, 'slug'); break; // the shotgun's Slug: one shot, past the plate, no spread
      case 'overcharge': spend(r, MOVES[a.move]); strike(r, a.enemy, named, 'overcharge'); break; // the Liner's Overcharge (it vented a round after until 2026-12-24)
      case 'throw': {
        const mv = MOVES[a.move];
        spend(r, mv);
        if (!throwsStatus(a.move)) { fragBlast(r, a, mv, named); break; }
        // The Frost Grenade (2026-12-11; docs/BATTLES.md "The Frost Grenade"): spent for the fight; the status goes on each of the group
        // still up and without it, each said with the move's own line (its `lines`). No roll, no damage: a plate does not stop it.
        const st = mv.pieces.find((p) => p.what?.throw).what.throw;
        const at = a.enemies.map((n) => b.enemies.find((x) => x.n === n)).filter((x) => x && !x.out && !x.fled && !x[st] && !(st === 'chilled' && x.frozen));
        say('throw', 'frostGrenade', { who: r.handle, enemies: nameList(at.map((x) => E(x.n))) }, { ...named, enemy: a.enemy, targets: at.map((x) => x.n), move: mv.id });
        for (const t of at) put(t, st, mv, r.id, r.handle, { ...named, thrown: true });
        // A Grenadier's goes off twice (a born trait, 2026-12-11; docs/BATTLES.md "Grenadier"): the canister pops again inside the cloud, and
        // the status goes on a second time on each still up; a second chill freezes (put), so the shot it held is lost. A boss stays chilled.
        if (a.pop) {
          const again = at.filter((x) => !x.out && !x.fled && x[st] && (st !== 'chilled' || canFreeze(x)));
          if (again.length) {
            say('throw', 'grenadierPop', { who: r.handle, enemies: nameList(again.map((x) => E(x.n))) }, { ...named, enemy: a.enemy, targets: again.map((x) => x.n), move: mv.id, pop: true });
            for (const t of again) put(t, st, mv, r.id, r.handle, { ...named, thrown: true, pop: true });
          }
        }
        break;
      }
      case 'closeIn': {
        // Closing in (2026-12-01): the round is spent getting in among the enemy's group; from next round they can strike it.
        const e = b.enemies.find((x) => x.n === a.enemy);
        r.close = e.group ?? 0;
        say('close', 'closeIn', { who: r.handle, enemy: E(e.n) }, { ...named, enemy: e.n, stat: 'speed' });
        break;
      }
      case 'burst': {
        // The runner's move (Ricochet): one attack on each target in the rules' order, each from where the last landed. Spent for the fight.
        // Sequential retargeting: a planned target that has fallen since the plan (a teammate shot first) hands its bounce to the next enemy up.
        spend(r, MOVES[a.move]);
        const struck = new Set();
        for (const n of a.enemies) {
          const gone = (x) => x.out || x.fled;
          const next = gone(b.enemies.find((x) => x.n === n)) ? enemiesUp(b).find((x) => !struck.has(x.n) && !a.enemies.includes(x.n))?.n : n;
          if (next == null) continue;
          struck.add(next); strike(r, next, named, 'bounce', MOVES[a.move]?.said);
        }
        break;
      }
      case 'jam': {
        const x = roll(sv(r, 'tech'), b.diff + FIGHT.jamStep);
        if (!x.ok) { say('jam', 'jamFail', { who: r.handle }, { ...named, roll: rollOf(x) }); break; }
        for (const t of b.threats) if (RADIO(t)) t.cancelled = true;
        const drone = enemiesUp(b).find((e) => ENEMIES[e.kind].jamTakesOut);
        if (drone) { drone.out = true; defeated.push({ by: r.id, enemy: drone.n, how: 'jam' }); }
        say('jam', 'jamOk', { who: r.handle }, { ...named, roll: rollOf(x), droppedEnemy: drone?.n ?? null, callers: b.threats.filter((t) => RADIO(t)).map((t) => t.enemy) });
        break;
      }
      case 'stabilise': {
        // A trauma kit needs no roll (2026-12-22, owner): the line says `sure` and carries no roll.
        const x = r.medkit ? null : roll(mend(r), b.diff + FIGHT.stabiliseStep); const t = runner(b, a.target); const how = x ? { roll: rollOf(x) } : { sure: true };
        if ((!x || x.ok) && t.down && !t.dead) { t.stable = true; say('stabilise', 'stabilise', { who: r.handle, target: t.handle }, { ...named, ...how, target: t.id, targetId: t.id, success: true }); }
        else say('stabilise', 'stabiliseFail', { who: r.handle, target: t.handle }, { ...named, ...how, target: t.id, targetId: t.id, success: false });
        break;
      }
      case 'patch': {
        const x = r.medkit ? null : roll(mend(r), b.diff + FIGHT.patchStep); const t = runner(b, a.target); const how = x ? { roll: rollOf(x) } : { sure: true };
        if ((!x || x.ok) && !t.down) { const heal = healOf(t, FIGHT.patchHeal); t.hp = Math.min(t.max, t.hp + heal); say('patch', 'patch', { who: r.handle, target: t.handle }, { ...named, ...how, target: t.id, targetId: t.id, success: true, heal }); }
        else say('patch', 'patchFail', { who: r.handle, target: t.handle }, { ...named, ...how, target: t.id, targetId: t.id, success: false });
        break;
      }
      // Reaching the van needs no roll (2026-11-13): the cost is the round spent in the open, and the door slots.
      case 'board': {
        boards.push(r);
        say('board', 'board', { who: r.handle }, named);
        break;
      }
      case 'carry': {
        const t = runner(b, a.target);
        boards.push(r); carries.push({ by: r, t });
        say('carry', 'carry', { who: r.handle, target: t.handle }, { ...named, target: t.id });
        break;
      }
      case 'work': workBy = r; break;
      case 'suppress': {
        // Suppress (FIGHT.suppress): the attack stat against an attack's difficulty, no cover; a success cuts the group's aimed shots this round.
        const S = FIGHT.suppress;
        b.quiet = false;
        r.suppressUsed = (r.suppressUsed ?? 0) + 1; // a magazine spent, landed or not (FIGHT.suppress.uses)
        if (S.open) r.suppressing = true; // in the open this round to lay the fire (FIGHT.suppress.open)
        const x = roll(sv(r, attackStat(r)), attackDiff(b.diff) + FIGHT.attackStep, r.strong);
        const shots = b.threats.filter((t) => t.kind === 'aim' && !t.cancelled && (b.enemies.find((e) => e.n === t.enemy)?.group ?? 0) === a.group)
          .sort((p, q) => shotValue(q, b) - shotValue(p, b)).slice(0, S.cap);
        if (!x.ok) { say('suppress', 'suppressMiss', { who: r.handle }, { ...named, roll: rollOf(x), success: false, targets: shots.map((t) => t.enemy) }); break; }
        for (const t of shots) { if (S.mode === 'cancel') t.cancelled = true; else t.suppressed = S.mode; }
        say('suppress', 'suppressOk', { who: r.handle }, { ...named, roll: rollOf(x), success: true, targets: shots.map((t) => t.enemy) });
        break;
      }
      case 'shield': { const t = b.threats.find((y) => y.id === a.threat); t.covering = t.target; t.target = r.id; t.shieldedBy = r.id; break; } // covering: whose shot it was (the report's people block, 2026-11-29)
      default: break; // hunker, move and withdraw were set above
    }
    sayGlass();
  }

  // The threats resolve, against everyone's cover and armour as they now stand.
  let alarms = 0;
  for (const t of b.threats) {
    const e = b.enemies.find((x) => x.n === t.enemy);
    if (e.out || e.fled || t.cancelled) continue;
    if (b.ambush && b.round === 1 && t.kind === 'aim') continue; // the crew had the jump on them: no shot in round 1 (b.ambush is set by runfight.js startFight)
    // Chilled this round (2026-12-11): its shot is held for next round, not fired. A late shot is never held again.
    if (t.late && e.chilled) e.chilled.fired = true;
    if (e.chilled && !t.late && !e.chilled.held && e.chilled.late == null) {
      e.chilled.held = { kind: t.kind, target: t.covering ?? t.target, hit: t.hit }; e.chilled.heldRound = b.round; e.chilled.heldAtDraw = false;
      t.cancelled = true; t.held = true;
      say('chill', 'chillHeld', { enemy: E(e.n) }, { enemy: e.n, status: 'chilled' });
      continue;
    }
    if (t.kind === 'aim') {
      const v = runner(b, t.target);
      if (!v || v.down || v.dead || v.withdrawn || v.aboard) continue;
      // Switched off (2026-11-20, the Cytotoxic sweep): a payload's `dot.weaken` ({ aim, hitShare }) takes `aim` off an infected shooter's chance
      // and scales its hit. No payload in the game sets it; if one ever does, the telegraph and the preview must show it too (shown risk = used risk).
      const wk = e.infected && PAYLOADS[e.infected.payload]?.dot?.weaken;
      const c0 = Math.max(0, aimChance(b, v, { hunker: v.hunker, open: v.boarding || v.suppressing || v.inOpen }) - (wk?.aim ?? 0) - (t.blind ?? 0)); // t.blind: the cyberdeck blinded the shooter (slice 3)
      const c = t.suppressed === 'halve' ? c0 / 2 : t.suppressed === 'minus' ? Math.max(0, c0 - FIGHT.suppress.minus) : c0; // a landed Suppress (FIGHT.suppress)
      const hit = rng() < c;
      const slots = { enemy: E(e.n), who: v.handle };
      const named = { actor: null, target: v.id, enemy: e.n, chance: c, shieldedBy: t.shieldedBy, ...(t.covering ? { covering: { id: t.covering, handle: runner(b, t.covering)?.handle ?? '' } } : {}) };
      if (!hit) { say('shot', 'shotMiss', slots, { ...named, targetId: v.id, success: false, damage: 0 }); counter(v, e); coverShot(t, v, e); continue; }
      const pane = paneOf(v, v.id);
      const throughPane = () => { shatterGlass(v, pane, { key: () => (v.down || v.dead ? 'glass.runnerDown' : 'glass.runner'), slots: { enemy: E(e.n), target: v.handle }, meta: { enemy: e.n, target: v.id, targetId: v.id } }); sayGlass(); };
      if (v.absorb > 0) { v.absorb -= 1; say('shot', 'shotAbsorbed', slots, { ...named, targetId: v.id, success: false, damage: 0 }); throughPane(); continue; } // plates: fights saved before v80 only
      const tHit = wk?.hitShare != null ? Math.round(t.hit * wk.hitShare) : t.hit;
      const lands = landsOn(v, tHit); const soaked = tHit - lands; if (soaked > 0) named.soaked = soaked;
      const dmg = Math.min(v.hp, lands); v.hp -= dmg; b.hpLost += dmg;
      if (v.hp <= 0) {
        // A runner pulling out alone dies only when the player ordered that withdrawal by hand; otherwise death's door like anyone else.
        // A runner nobody sent for (r.guest) breaks off instead: never down, never dead, a light wound at worst (outcomeOf).
        if (v.guest) { v.withdrawn = true; withdrawn.push(v.id); say('shot', 'shotGuest', slots, { ...named, targetId: v.id, success: true, damage: dmg, left: 0 }); }
        else if (v.leaving && v.ordered && mayDie(b)) { v.dead = true; down.push(v.id); say('shot', 'shotDead', slots, { ...named, targetId: v.id, success: true, damage: dmg, dead: true }); }
        else { v.down = true; v.downRound = b.round; v.downBy = e.n; down.push(v.id); say('shot', 'shotDown', slots, { ...named, targetId: v.id, success: true, damage: dmg, down: true }); if (jumpStart(v)) down.pop(); }
      } else { say('shot', 'shotHit', slots, { ...named, targetId: v.id, success: true, damage: dmg, left: v.hp }); coverShot(t, v, e); }
      if (dmg > 0) payback(v, e); // hurt or dropped
      throughPane();
    } else if (t.kind === 'perch') {
      // A shot at the sniper's perch (FIGHT.sniper): at the shown chance, for the drawn hit. At 0 HP they are knocked off the perch, never killed.
      const ow = b.overwatch;
      if (!ow || ow.down) continue;
      const slots = { enemy: E(e.n), who: ow.handle };
      const named = { actor: null, enemy: e.n, targetId: 'perch', perch: true, chance: t.shown };
      if (rng() >= t.shown) { say('shot', 'perchMiss', slots, { ...named, success: false, damage: 0 }); continue; }
      const dmg = Math.min(ow.hp, t.hit); ow.hp -= dmg;
      if (ow.hp <= 0) { ow.down = true; say('shot', 'perchDown', slots, { ...named, success: true, damage: dmg, down: true }); }
      else say('shot', 'perchHit', slots, { ...named, success: true, damage: dmg, left: ow.hp, max: ow.max });
    } else if (t.kind === 'flank') {
      const v = runner(b, t.target);
      if (v && present(v) && lookoutWatching(b)) say('lookout', 'flankCalled', { enemy: E(e.n), who: v.handle, lookout: b.overwatch.handle }, { target: v.id, enemy: e.n }); // a Lookout calls it in time (2026-12-10)
      else if (v && present(v)) { v.cover = 'open'; say('shot', 'flanked', { enemy: E(e.n), who: v.handle }, { target: v.id, enemy: e.n }); }
    } else if (t.kind === 'backup') {
      if (b.lead?.chair) b.lead.cut = b.round + 1; // a radio call got through: the chair's link is down next round (slice 3)
      if (b.extras < b.maxExtra) { b.extras += 1; b.arriving.push(e.kind); say('radio', 'backupCalled', { enemy: E(e.n) }, { enemy: e.n }); }
    } else if (t.kind === 'alarm') {
      alarms += 1; if (b.lead?.chair) b.lead.cut = b.round + 1;
      // A raider who calls more in (the White Paper Fan, who comes with the last wave): one more of its kind is on the way.
      const calls = ENEMIES[e.kind]?.callsIn;
      if (calls && b.extras < b.maxExtra) { b.extras += 1; b.arriving.push(calls); say('radio', 'callsOne', { enemy: E(e.n), kind: wordless ? null : kindWordOf(calls, b.inside) }, { enemy: e.n }); }
    }
  }
  for (const e of b.enemies) if (e.pinned?.spent != null) e.pinned = null; // a pin that cost its action this round is gone
  for (const e of b.enemies) if (e.knocked != null && e.knocked <= b.round) e.knocked = null; // Knocked Back: its round is over
  for (const e of b.enemies) {
    if (e.chilled?.late === b.round) e.chilled = null; // its late shot was this round's: the chill is spent
    if (e.frozen?.spent != null && b.round > e.frozen.spent) e.frozen = null; // thawed, a round after it lost its action
  }
  for (const r of b.runners) if (r.until && r.until <= b.round && present(r)) { r.withdrawn = true; say('withdraw', 'neighbourLeft', { who: `The ${r.handle.toLowerCase()}` }, { actor: r.id }); } // a neighbour in the Nines, who helps for the first rounds only (core/ninesMood.js)
  for (const r of b.runners) if (r.leaving && !r.dead && !r.down) { r.withdrawn = true; withdrawn.push(r.id); say('withdraw', 'withdrew', { who: r.handle }, { actor: r.id }); }
  for (const r of b.runners) { r.leaving = false; r.ordered = false; if (!stillOut(b, r)) r.stepOut = null; } // back in cover once the call turns or their group is gone
  // Slice 3-ii-a: the vector's tick, at the round's end and before the groups' flee checks, so a tick is a loss like any other. An enemy
  // infected this round starts losing HP next round (ticksDue). Past the payload's last round the infection ends.
  // Part B: `burning` ticks the same way after the infection (its own line keys); a body the first tick dropped takes no second.
  const TICK_LINE = { infected: ['tick', 'tickOut', 'vector'], burning: ['burnTick', 'burnOut', 'burn'] };
  for (const { e, st } of ticksDue(b)) {
    if (e.out) continue;
    const inf = e[st];
    const [onKey, outKey, how] = TICK_LINE[st];
    e.hp -= inf.tick;
    if (inf.left != null && (inf.left -= 1) <= 0) e[st] = null;
    const word = PAYLOADS[inf.payload]?.word ?? 'Vector';
    if (e.hp <= 0) { e.out = true; e[st] = null; defeated.push({ by: inf.by, enemy: e.n, how }); say('tick', outKey, { enemy: E(e.n), word }, { enemy: e.n, damage: inf.tick, dropped: true, left: 0, max: e.max, status: st }); fall(e, null, [inf, ...STATUSES.map((x) => e[x])], st); }
    else say('tick', onKey, { enemy: E(e.n), word }, { enemy: e.n, damage: inf.tick, left: e.hp, max: e.max, status: st });
    const gr = PAYLOADS[inf.payload]?.dot?.grow; if (gr) inf.tick = Math.min(gr.cap, inf.tick + gr.per); // switched off: see `put`
  }
  // A taken-over drone (slice 3): it fires at the first enemy up each round end while the take-over lasts, then drops for good.
  for (const d of b.enemies.filter((x) => x.hacked && !x.out)) {
    const t = enemiesUp(b)[0];
    if (t) {
      const pane = paneOf(t, enemyUnit(t.n));
      const { dmg } = landHit(t, hitOf(GEAR.drone.overwatch.damage), false, false, rng); // it hits as our own drone does
      if (t.hp <= 0) { t.out = true; defeated.push({ by: d.hacked.by, enemy: t.n, how: 'hack' }); say('overwatch', 'deckDroneOut', { enemy: E(d.n), target: E(t.n) }, { actor: d.hacked.by, enemy: t.n, from: d.n, success: true, damage: dmg, dropped: true }); fall(t, null); }
      else say('overwatch', 'deckDroneHit', { enemy: E(d.n), target: E(t.n) }, { actor: d.hacked.by, enemy: t.n, from: d.n, success: true, damage: dmg, left: t.hp });
      crewShot(t, pane); sayGlass();
    }
    d.hacked.left -= 1;
    if (d.hacked.left <= 0) { d.out = true; d.hacked = null; defeated.push({ by: null, enemy: d.n, how: 'hack' }); say('overwatch', 'deckDroneDone', { enemy: E(d.n) }, { enemy: d.n, dropped: true }); }
  }
  // 3c: the hired and the standard force break and run per group, when too few of that group are left (hired's threshold).
  // An enemy in its approach round never runs (this check comes before `approaching` is cleared below). A lone arrival never runs.
  // A big raid's boss is down (2026-12-15): every raider who is a person runs, whatever their group or nerve (a Red Lantern enforcer
  // too); a machine fights on, and the line says so.
  if (b.waves && !b.waves.broke && b.enemies.some((e) => e.boss && (e.out || e.fled))) {
    b.waves.broke = true;
    const going = enemiesUp(b).filter((e) => !isSynthetic(e.kind));
    for (const e of going) { e.fled = true; fled.push(e.n); }
    const key = !going.length ? 'bossDown' : enemiesUp(b).length ? 'bossDownFledDrones' : 'bossDownFled';
    say('flee', key, { enemy: E(b.enemies.find((e) => e.boss).n) });
  }
  for (const [g, total] of Object.entries(b.hiredTotal)) {
    const up = enemiesUp(b).filter((e) => breaks(e.kind) && (e.group ?? 0) === Number(g));
    const going = up.filter((e) => !e.approaching);
    const holding = up.filter((e) => !e.shaken); // part B: a shaken body counts as gone for its group's nerve
    if (going.length && total > 0 && holding.length / total < ENEMIES.hired.fleeBelow) { for (const e of going) { e.fled = true; fled.push(e.n); } say('flee', 'enemyFled'); }
  }

  // The medic's aura: while a medic stands in the fight, the most hurt standing runner regains medicAura.heal HP a
  // round (more with a suture perk, never past their most; the line says what was given) and downed teammates don't bleed. Always on, whatever the medic does; no action.
  const aura = b.runners.some((r) => r.medic && present(r));
  if (aura) {
    const hurt = firstBy(standing(b).filter((r) => r.hp < r.max), (x, y) => x.hp / x.max - y.hp / y.max || bySeat(x, y));
    const medic = b.runners.find((r) => r.medic && present(r));
    if (hurt) { const heal = Math.min(healOf(hurt, FIGHT.medicAura.heal), hurt.max - hurt.hp); hurt.hp += heal; say('aura', 'aura', { who: medic.handle, target: hurt.handle }, { actor: medic.id, target: hurt.id, targetId: hurt.id, left: hurt.hp, max: hurt.max, heal }); } // targetId, left and max are what the stage draws (the medic's glow, the orb, the pip filling)
  }
  // Bleeding out: only on committed (or a runner pushed on by hand); from the second round after going down.
  if (!aura) {
    for (const r of b.runners) {
      // A hack's way out bleeds at its own rate (FIGHT.wayOutBleed, 2026-12-01).
      const bleed = b.type === 'holdHack' && b.stage === 1 && FIGHT.wayOutBleed ? FIGHT.wayOutBleed : { grace: FIGHT.bleedGrace, chance: FIGHT.bleedChance };
      if (!r.down || r.stable || r.aboard || r.dead || r.withdrawn || b.round - r.downRound < bleed.grace) continue;
      if (!(committed(b) || r.fightOn)) continue;
      if (rng() < bleed.chance && mayDie(b)) { r.dead = true; say('death', 'bleedOut', { who: r.handle }, { target: r.id, dead: true }); }
    }
  }

  // Progress, then the van, then the clocks.
  if (workBy && present(workBy)) { b.goal.work += 1; result.goalDelta = 1; }
  // The hack is done: the alarm brings the opening force's like in again (they arrive together next round), and the way out begins. The work is finished, so the tech stops being the one to cover.
  if (b.type === 'holdHack' && b.wayOut && b.stage === 0 && b.goal.work >= FIGHT.workNeeded) {
    b.stage = 1; b.arriving.push(...b.wayOut);
    say('wayOut', 'wayOut', { n: b.wayOut.length });
  }
  for (const r of boards) if (!r.down && !r.dead) { r.aboard = true; say('van', 'inVan', { who: r.handle }, { actor: r.id }); result.goalDelta += 1; }
  for (const c of carries) if (c.by.aboard) { c.t.aboard = true; say('van', 'carriedInVan', { target: c.t.handle }, { target: c.t.id }); }
  if (b.type === 'holdHack') {
    b.clock -= CLOCKS.alarm.tickPerRound + alarms;
    if (b.clock <= 0) { if (b.extras < b.maxExtra) { b.extras += 1; b.arriving.push(reinforceKind(b)); say('clock', 'alarmClock'); } b.clock = CLOCKS.alarm.resetTo; }
  } else {
    b.nextPressure -= alarms * CLOCKS.pressure.alarmBringsForward;
    if (b.type === 'holdExtract' && b.stage === 0 && b.round >= b.goal.vanRound) { b.stage = 1; b.goal.vanLeaves = b.round + (b.run ? 1 : FIGHT.vanWait); /* a run piles in and goes */ say('van', 'vanIn', { leaves: b.goal.vanLeaves }, {}, liftKey(b, 'vanIn')); }
  }

  // Unanswered threats (for the report): shots not shielded, radio calls not jammed.
  result.unanswered = b.threats.filter((t) => !t.cancelled && !t.shieldedBy && (t.kind === 'aim' || RADIO(t))).map((t) => ({ threat: t.id, target: t.target }));
  b.drawn = false;
  checkEnd(b, rng, say);
  for (const e of b.enemies) e.approaching = false; // 3a: the approach round is over (after the flee check, which skips them)
  expireOverride(b);
  result.ended = b.end;
  // The heat since the last round was reported, including the early van, which startRound adds before playRound (core/runfight.js calls it first).
  result.heat = b.heat - (b.heatReported ?? 0);
  b.heatReported = b.heat;
  return result;
}

// --- the end ---------------------------------------------------------------------------------------

/** The fight's objective is done: won, or (a hack) broken off on the way out, with the work already finished. The planning odds' `win` and the run's pay read the same thing. */
export const objectiveDone = (b) => b.end?.result === 'won' || (b.end?.result === 'extracted' && b.type === 'holdHack' && b.stage === 1);

function finish(b, result, key, slots = {}, textKey = null) { slots = withRide(b, slots); b.end = { result, key, text: lineText(textKey ?? key, slots), slots }; return b.end; }

/** The end checks of a round (spec 15), in the sim's order; sets b.end. Draws only for a runner left behind down on committed. */
function checkEnd(b, rng, say) {
  const prot = b.goal.protect ? runner(b, b.goal.protect) : null;
  // The medic's hands on the way out (2026-11-17): before the crew leaves a hack's way out, a healer still standing gets one stabilise roll for each runner who is down, so
  // a runner a medic reaches does not come home with the serious injury. Without a healer standing nothing changes. The roll is the stabilise action's own;
  // a trauma kit needs none, so its carrier goes first (2026-12-22).
  const treatWayOut = () => {
    const healer = b.runners.filter((x) => x.healer && present(x)).sort((x, y) => !!y.medkit - !!x.medkit || mend(y) - mend(x) || bySeat(x, y))[0];
    const hurt = healer ? standing(b).filter((x) => x.hp < x.max) : [];
    for (const x of hurt) x.hp = Math.min(x.max, x.hp + healOf(x, FIGHT.wayOutTreatHeal));
    if (hurt.length) say('patch', 'wayOutPatch', { who: healer.handle, n: hurt.length }, { actor: healer.id, targets: hurt.map((x) => x.id), heal: FIGHT.wayOutTreatHeal, ...(hurt.some((x) => x.suture) ? { heals: Object.fromEntries(hurt.map((x) => [x.id, healOf(x, FIGHT.wayOutTreatHeal)])) } : {}) });
    for (const t of b.runners.filter((x) => x.down && !x.stable && !x.dead && !x.withdrawn)) {
      // A healer first; with none standing, anyone still on their feet steadies the downed on their own medical stat (2026-11-19).
      const medic = healer ?? b.runners.filter((x) => present(x) && !x.down).sort((x, y) => mend(y) - mend(x) || bySeat(x, y))[0];
      if (!medic) return;
      if (medic.medkit) { t.stable = true; say('stabilise', 'stabiliseWayOut', { who: medic.handle, target: t.handle }, { actor: medic.id, target: t.id, targetId: t.id, success: true, sure: true }); continue; }
      const value = mend(medic); const die = d20(rng); const need = 10 + b.diff + FIGHT.wayOutTreatStep; const ok = die + value >= need;
      if (ok) t.stable = true;
      say('stabilise', ok ? 'stabiliseWayOut' : 'stabiliseFail', { who: medic.handle, target: t.handle }, { actor: medic.id, target: t.id, targetId: t.id, success: ok, roll: { die, need, value, success: ok } });
    }
  };
  if (b.type === 'holdHack' && b.goal.work >= FIGHT.workNeeded && !b.wayOut) return finish(b, 'won', 'end.won');
  // The way out: won by rout, every enemy out or fled and none on the way (as the yard is).
  if (b.type === 'holdHack' && b.stage === 1 && !enemiesUp(b).length && !b.arriving.length) { treatWayOut(); return finish(b, 'won', 'end.wayOutWon'); }
  // The yard: won by rout, every enemy out or fled and none on the way (the pressure clock may still bring more before then).
  if (b.type === 'holdYard' && !enemiesUp(b).length && !b.waves?.left.length && !b.arriving.length) return finish(b, 'won', 'end.routed');
  // The hall: won by rout, or held when the raiders back off at the round cap with the door still ours.
  if (b.type === 'holdHall' && !enemiesUp(b).length && !b.waves?.left.length && !b.arriving.length) return finish(b, 'won', 'end.hallRouted');
  if (b.type === 'holdHall' && b.cap && b.round >= b.cap && standing(b).length) return finish(b, 'held', 'end.held');
  // A runner nobody sent for (r.guest) goes their own way once none of the crew is left in the fight; they are never the one it was lost over.
  const guests = b.runners.filter((r) => r.guest && present(r));
  const guestsGo = () => { for (const r of guests) r.withdrawn = true; };
  if (guests.length && standing(b).length === guests.length && !(boardingStage(b) && outsideDown(b).length)) guestsGo(); // at the van they stay to carry whoever is down
  const allAway = () => {
    const lost = b.runners.filter((r) => !r.guest && (r.dead || r.withdrawn));
    return lost.length ? finish(b, 'lostRunner', 'end.lostRunner', { who: nameList(lost.map((r) => r.handle)) }) : finish(b, 'won', 'end.won');
  };
  if (boardingStage(b) && !standing(b).length && !outsideDown(b).length) return allAway();
  const techMatters = !(b.type === 'holdHack' && b.stage === 1); // on the way out the work is done: the tech is one of the crew
  if (prot && techMatters && (prot.down || prot.dead)) return finish(b, 'lost', 'end.lost', { who: prot.handle });
  if (prot && techMatters && prot.withdrawn) return finish(b, 'abandoned', 'end.abandoned', { who: prot.handle });
  const outside = outsideDown(b);
  // Someone down whom nobody has chosen to fight on for pulls the crew back (a watched crew is asked first, runfight.js); a runner already pushed on for does not.
  if (!boardingStage(b) && !committed(b) && b.runners.some((r) => r.down && !r.dead && !r.fightOn)) {
    if (b.type === 'holdHack' && b.stage === 1) { treatWayOut(); return finish(b, 'extracted', 'end.wayOutPulled'); }
    return finish(b, 'extracted', 'end.extracted');
  }
  const leave = (who) => {
    // Run and gun: nobody is left behind. Whoever is still outside is hauled aboard as the van goes, the downed carried (2026-12-19).
    if (b.run) { for (const r of who) r.aboard = true; return finish(b, 'won', 'end.runOut', {}, liftKey(b, 'end.runOut')); }
    // Left behind: standing or down, they are missing (spec 8). On committed a runner left down may not make it.
    if (guests.length) { guestsGo(); who = who.filter((r) => !r.guest); if (!who.length) return allAway(); } // never left behind: they get home on their own
    for (const r of who) { r.left = true; b.left.push(r.id); }
    if (committed(b)) for (const r of who) if (r.down && !r.dead && rng() < FIGHT.leftDownDeath && mayDie(b)) { r.dead = true; say('death', 'leftDead', { who: r.handle }, { target: r.id, dead: true }); }
    return finish(b, 'leftBehind', 'end.leftBehind', { who: nameList(who.map((r) => r.handle)) });
  };
  // Nobody standing outside with someone down, and nobody in the van able to climb back out: they are left.
  if (boardingStage(b) && !standing(b).length && outside.length && !b.runners.some((r) => r.aboard && !r.down && !r.dead)) return leave(outside);
  const someoneCanGoBack = boardingStage(b) && outside.length && b.runners.some((r) => r.aboard && !r.down && !r.dead);
  if (!standing(b).length && !someoneCanGoBack) return finish(b, 'gone', 'end.gone');
  // Run and gun: someone who fell this round, with nobody yet over their shoulder, is got aboard first; the van waits the one round it takes
  // (runfight.js carryDowned picks them up after this round), so the carry is seen, not a body sliding into the van.
  if (b.run && boardingStage(b) && b.round >= b.goal.vanLeaves && outside.some((r) => !r.fightOn) && standing(b).length) {
    b.goal.vanLeaves = b.round + 1;
    say('van', 'runHeld', { rounds: 1, outside: nameList(outside.filter((r) => !r.fightOn).map((r) => r.handle)) }, { run: true }, liftKey(b, 'runHeld'));
    return null;
  }
  if (boardingStage(b) && b.round >= b.goal.vanLeaves) return leave([...standing(b), ...outside]);
  if (b.deadline && b.round >= b.deadline && b.type === 'holdHack' && b.stage === 0) return finish(b, 'deadline', 'end.deadline');
  return null;
}

/** Pulling back by hand, at any decision point: the crew leaves the objective (spec 2). Parting shots are the run's side. */
export function pullBack(b) {
  if (!b.end) finish(b, 'pulledBack', 'end.pulledBack');
  return b.end;
}

/** The injury HP left mean (none, light, serious) for someone still standing: light below half, serious below a quarter (less with Shock padding or Last Word, `r.guard`). */
export function injuryFromHp(r) {
  const share = r.hp / r.max;
  return share < FIGHT.seriousBelow - (r.guard ?? 0) ? 'serious' : share < FIGHT.lightBelow ? 'light' : 'none';
}

/**
 * What the fight did to each runner, for the run to write back: { id, hp, max, injury, dead, missing,
 * down }. A downed runner is critical (death's door, as in engine 1); a runner left behind is missing
 * (slice 4 builds the 7 days); a dead runner stays dead. Reads the fight; changes nothing.
 */
export function outcomeOf(b) {
  return b.runners.map((r) => ({
    id: r.id, hp: r.hp, max: r.max, dead: r.dead, missing: r.left && !r.dead, down: r.down && !r.dead,
    injury: r.dead ? 'dead' : r.down ? 'critical' : r.guest && injuryFromHp(r) !== 'none' ? 'light' : injuryFromHp(r), // nobody sent them: a light wound at worst
  }));
}

// --- hands-off play and the planning read -----------------------------------------------------------

/**
 * The planning read's odds for a fight not yet built (the run draws the enemies' line-up and decks when it starts): the
 * same read averaged over several line-ups on fixed seeds, `builds` of them with `runs` fights each (buildFight's own
 * arguments). { win, down, dead, left }. Hands-off on the orders given (the crew's defaults), at the risk level given.
 */
export function fightOddsFor(args, { builds = 6, runs = 20 } = {}) {
  const tallies = fightTallies(args, { builds, runs });
  if (!tallies) return { win: 0, down: 1, dead: 0, left: 0, lost: 0 };
  for (const t of tallies) finishTally(t);
  return oddsOfBuilds(tallies.map((t) => t.out));
}

/** fightOddsFor's sum over the line-ups' odds (in order, so a bound made from it holds to the last bit). */
function oddsOfBuilds(outs) {
  const acc = { win: 0, down: 0, dead: 0, left: 0, lost: 0 };
  for (const r of outs) for (const k of Object.keys(acc)) acc[k] += r[k] / outs.length;
  return acc;
}

/**
 * fightOddsFor a few fights at a time (2026-11-14, the board's search: core/squad.js plays a fight only as far as its
 * answer matters). The line-ups' tallies (fightTally), or null with nobody to send. winRange(tallies) bounds the win share
 * from the fights played so far; once every tally is finished, fightOddsFor's answer is oddsOfBuilds of their outs.
 */
export function fightTallies(args, { builds = 6, runs = 20 } = {}) {
  if (!args.crew.length) return null;
  const out = [];
  for (let i = 0; i < builds; i++) out.push(fightTally(buildFight(args, makeRng(0xf1647 + i * 104729)), runs));
  return out;
}

/** The win share fightOddsFor would give, at least and at most, from the fights its tallies have played so far: [lo, hi]. */
export function winRange(tallies) {
  if (!tallies) return [0, 0];
  const lo = oddsOfBuilds(tallies.map((t) => ({ win: t.out ? t.out.win : t.n.win / t.runs, down: 0, dead: 0, left: 0, lost: 0 }))).win;
  const hi = oddsOfBuilds(tallies.map((t) => ({ win: t.out ? t.out.win : (t.n.win + t.runs - t.done) / t.runs, down: 0, dead: 0, left: 0, lost: 0 }))).win;
  return [lo, hi];
}

/** Play up to `k` more fights in each unfinished tally. Returns false once all are finished. */
export function stepTallies(tallies, k) {
  if (!tallies) return false;
  let more = false;
  for (const t of tallies) if (!t.out) { stepTally(t, k); more ||= !t.out; }
  return more;
}

/**
 * A copy of a fight for a play that throws it away (the odds' and the van read's fights; 2026-11-17, the speed pass): what
 * structuredClone(b) gives (core/copy.js copier), only quicker. The parts no round ever writes into are kept, not copied
 * (KEPT): each order (b.orders' entries: an order that changes is replaced whole) and each runner's stats and build. A copy
 * shares them with `b`, so a fight played on it plays exactly as on structuredClone's; tests/copyfight.test.js freezes them
 * and plays fights to keep that true.
 */
export const copyFight = (b) => copierFor(b)();

/**
 * copyFight for many copies of one fight that does not change between them (a tally's b0, the van read's fight): the kept
 * parts are found once. Returns a function that makes a copy of `b` as it was.
 */
export const copierFor = (b) => copier(b, KEPT(b));

/** The parts of a fight that no round writes into (see copyFight). */
export const KEPT = (b) => [
  ...(b.orders && typeof b.orders === 'object' ? Object.values(b.orders) : []),
  ...(Array.isArray(b.runners) ? b.runners.flatMap((r) => (r && typeof r === 'object' ? [r.stats, r.build] : [])) : []),
  ...(b.spots && typeof b.spots === 'object' ? [b.spots] : []), // the map: no round writes into it
];

/** Play a whole fight on its orders, round by round, until it ends (hands-off: the risk level answers the van). */
export function playFight(b, rng, maxRounds = 30) {
  const was = wordless;
  wordless = true; // its rounds' lines are thrown away: no wording (see wordOf)
  try { while (!b.end && b.round < maxRounds) playRound(b, rng); } finally { wordless = was; }
  if (!b.end) finish(b, 'deadline', 'end.deadline');
  return b;
}

/**
 * The van call-in's read (leave on time or hold): how often someone who is outside now ends up left behind, each way, played
 * with the same round function on fixed seeds from the fight as it stands (orders, risk and the drawn threats as they are).
 * { outside: [ids], leaveOnTime, hold } as shares. Not cached (the fight's state changes round to round); never touches the run's stream.
 */
export function vanOdds(b0, runs = FIGHT.oddsRuns) {
  const outside = [...standing(b0), ...outsideDown(b0)].map((r) => r.id);
  const copy = copierFor(b0);
  const read = (hold) => {
    let left = 0;
    for (let i = 0; i < runs; i++) {
      const b = copy();
      b.showcaseSeed = hash('van', hold, i); // reseeded, never drawn: the odds streams do not move
      b.vanHold = hold;
      playFight(b, makeRng(0x7a11 + i * 7919));
      if (outside.some((id) => b.left.includes(id))) left += 1;
    }
    return left / runs;
  };
  return { outside, leaveOnTime: read(false), hold: read(true) };
}

/**
 * What the odds depend on (the cache key). Everything the round function reads that planning can change: the fight's type, risk and goal,
 * each enemy (including the approach stage and its group, which the flee rule reads), each runner (including Overdrive), the orders,
 * overwatch, and the rules a recipe adds (waves still to come, the reinforcement cap, showcase eligibility). showcaseSeed is not in it:
 * every run reseeds it.
 */
export function oddsKey(b0, runs = FIGHT.oddsRuns) {
  return JSON.stringify([b0.type, b0.diff, b0.closed ?? false, b0.risk, b0.goal,
    b0.enemies.map((e) => [e.kind, e.hp, e.max, e.absorb, e.cover, e.deck, e.approaching ?? false, e.group ?? 0, ...STATUSES.map((st) => e[st] ?? null), e.hacked ?? null]),
    b0.runners.map((r) => [r.id, r.hp, r.max, r.absorb, r.soak ?? 0, r.ap, r.strong, r.hit ?? null, r.jammer, r.healer, r.steady ?? 0, r.medkit ?? null, r.suture ?? 0, Object.values(r.stats).map((s) => s.value), r.overdrive ?? null, r.build ?? null, r.used ?? null, r.refreshed ?? false, r.rendRound ?? 0, r.misses ?? 0,
      r.melee ?? false, r.close ?? null, r.closeRoll ?? 0, r.closeHit ?? null, r.fuse ?? 0, r.corner ?? 0, r.lone ?? null, r.grenadier ?? false, r.born ?? null, r.duel ?? null, r.sapper ?? null, r.fire ?? null, r.aim ?? null, r.closeRange ?? 0, r.bow ?? false, r.stringer ?? false, r.liner ?? false, r.bankHit ?? null, r.overHit ?? null, r.assault ?? false, r.suppressUsed ?? 0, r.shotgun ?? false, r.stepOut ?? null, r.notice ?? null]),
    b0.orders, b0.overwatch && [b0.overwatch.kit, b0.overwatch.lookout ?? false, b0.overwatch.value, b0.overwatch.damage, b0.overwatch.left, b0.overwatch.vanShots ?? 0,
      b0.overwatch.hp ?? null, b0.overwatch.max ?? null, b0.overwatch.shots ?? 0, b0.overwatch.down ?? false, b0.overwatch.loud ?? false, b0.overwatch.order ?? null], !!b0.wheels, !!b0.standby,
    b0.toughness ?? 0, b0.showcaseEligible ?? null, b0.maxExtra ?? null, b0.recipe ?? null, b0.hiredTotal ?? null, b0.lead ?? null, b0.override ?? null, b0.firstArrow ?? null, b0.stepCall ?? null, b0.runners.some((r) => r.shotgun) ? b0.spots ?? null : null,
    // who is on the way and when (the backup call's read, 2026-12-22: the same fight with a different helper must not share an answer)
    (b0.reinforce ?? []).map((h) => [h.runner.id, h.round, h.help ?? false, h.in ?? false, h.runner.hp, h.runner.max, h.runner.absorb, h.runner.healer, h.runner.steady ?? 0, h.runner.medkit ?? null, h.runner.suture ?? 0, Object.values(h.runner.stats).map((x) => x.value), h.runner.build ?? null]),
    ...(b0.runners.some((r) => r.guest) ? [b0.runners.map((r) => (r.until ? [r.until] : r.guest ?? false))] : []), // who breaks off instead of going down, and a neighbour's last round
    b0.helpShot ?? false, b0.run ?? false, b0.ride ?? null, runs,
    ...(b0.runners.some((r) => r.patched) || b0.overwatch?.patched ? [b0.runners.map((r) => [r.patched ?? false, r.keeps ?? false]), b0.overwatch?.patched ?? false, keptFromOutside(b0)] : []),
    ...(b0.nobodyDies ? ['nobodyDies'] : [])]); // the shotgun's cone reads the map (2026-12-16)
}

const oddsCache = new Map();
// Odds worked out here since they were last taken, while a journal is kept (2026-12-09): the board's worker (ui/boardWorker.js)
// sends them back with each read, and the page adds them to its own cache, so the plan's read finds the fights the worker
// already played instead of playing them again on the page. The same fights on the same seeds give the same answer, so a
// read is the same whichever side played it.
let journal = null;
/** Start keeping a journal of new odds (the worker does; the page never does). */
export function journalFightOdds() { journal ??= []; }
/** The odds worked out since the last call, as [key, odds] pairs (empty with no journal). */
export const freshFightOdds = () => (journal ? journal.splice(0) : []);
/** Add odds worked out elsewhere (the worker's), keeping any already here. */
export function addFightOdds(entries) {
  for (const [key, odds] of entries ?? []) {
    if (oddsCache.has(key)) continue;
    if (oddsCache.size > 2000) oddsCache.clear();
    oddsCache.set(key, odds);
  }
}
// Fights played so far for odds not yet finished (stepTally), by the same key. Never read as odds: only a finished tally's
// answer goes into oddsCache. Kept so a read that stopped early can carry on later without playing the same fights again.
const partial = new Map();

/**
 * How a fight goes on its orders with this team, played FIGHT.oddsRuns times with the same round function on
 * fixed seeds: { win, down, dead, left } as shares (down: someone hit 0 HP; dead: someone died; left:
 * someone was left behind). The planning read shows these; shown = used.
 */
export function fightOdds(b0, runs = FIGHT.oddsRuns) {
  return finishTally(fightTally(b0, runs)).out;
}

/**
 * fightOdds as a tally that can be played a few fights at a time (2026-11-14): { b0, key, runs, done, n, out }. `out` is
 * fightOdds' answer once all `runs` fights are played (from the cache if they were before), else null. Each fight is the
 * same fight, on the same seed, as fightOdds plays, so the order they are played in changes nothing.
 */
export function fightTally(b0, runs = FIGHT.oddsRuns) {
  if (!b0.runners.length) return { b0, key: null, runs, done: runs, n: null, out: { win: 0, down: 1, dead: 0, left: 0, lost: 0, harm: 1 } };
  const key = oddsKey(b0, runs);
  if (oddsCache.has(key)) return { b0, key, runs, done: runs, n: null, out: oddsCache.get(key) };
  const t = partial.get(key) ?? { b0, key, runs, done: 0, n: { win: 0, down: 0, dead: 0, left: 0, lost: 0, harm: 0 }, out: null };
  if (partial.size > 2000) partial.clear();
  partial.set(key, t);
  return t;
}

/** Whether this fight can kill a runner: never on Story (b.nobodyDies). The dice are still rolled, so nothing else in the fight moves. */
const mayDie = (b) => !b.nobodyDies;

/** Someone outside the fight, on overwatch or in the van, who can keep a downed runner alive. */
const keptFromOutside = (b) => !!(b.wheels?.keeps || (b.overwatch?.keeps && !b.overwatch.down));
/** The chance, after this fight, that a patched-up runner who went down in it dies of the old wound (core/crew.js HURT; core/mission.js finish rolls it). */
function patchedLoss(b) {
  if (!mayDie(b)) return 0;
  let safe = 1;
  for (const r of b.runners) if (r.patched && r.down && !r.dead && !r.left) safe *= 1 - patchedRisk(keptFromOutside(b) || b.runners.some((x) => x.id !== r.id && x.keeps && !x.down && !x.dead));
  if (b.overwatch?.patched && b.overwatch.down) safe *= 1 - patchedRisk(!!b.wheels?.keeps || b.runners.some((x) => x.keeps && !x.down && !x.dead));
  return 1 - safe;
}

/** Play up to `k` more of a tally's fights; when the last is played, its answer goes into the cache. Returns the tally. */
export function stepTally(t, k = Infinity) {
  if (t.out) return t;
  const { b0, n, runs } = t;
  for (const end = Math.min(runs, t.done + k); t.done < end; t.done++) {
    const i = t.done;
    const b = (t.copy ??= copierFor(b0))(); // b0 is the tally's own and never changes (fightTallies builds it; fightOdds plays it out at once)
    b.showcaseSeed = hash('odds', i); // reseeded, never drawn, and so not in the cache key
    playFight(b, makeRng(0x5eed + i * 7919));
    if (objectiveDone(b)) n.win += 1;
    if (b.runners.some((r) => r.down || r.dead)) n.down += 1;
    const died = b.runners.some((r) => r.dead); const old = died && b.left.length ? 0 : patchedLoss(b);
    n.dead += died ? 1 : old;
    if (b.left.length) n.left += 1;
    n.lost += died || b.left.length ? 1 : old; // someone died or was left behind (the plan's "chance of losing someone")
    if (b.runners.some((r) => r.down || r.dead) || b.left.length) n.harm += 1; // someone went down, died or was left behind (the backup call's risk, 2026-12-22)
  }
  if (t.done < runs) return t;
  t.out = { win: n.win / runs, down: n.down / runs, dead: n.dead / runs, left: n.left / runs, lost: n.lost / runs, harm: n.harm / runs };
  partial.delete(t.key);
  if (oddsCache.size > 2000) oddsCache.clear();
  oddsCache.set(t.key, t.out);
  journal?.push([t.key, t.out]);
  return t;
}
const finishTally = (t) => stepTally(t, Infinity);
