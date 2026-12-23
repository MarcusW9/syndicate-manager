// One against one on a roof (drafts/PROPOSAL-rooftops.md slice 2; DESIGN.md 2026-12-23). Every roll is settled here before anything is
// drawn: a list of beats that ui/roofduel.js plays side on. The fight engine (core/fight.js) knows runners against enemies, and its
// enemies only shoot, so here both sides are runners: the engine's own runnerOf reads each of them (health, weapon, hit, armour,
// close extras, a light wound), and a hit chance is its incoming-shot formula with the other runner's skill as the difficulty.
//
// Nobody dies: there is no death, bleeding or wound in here at all. At 0 health a runner is out and it ends.
// Pure logic, seeded by the caller; changes nothing it is given.

import { FEUD } from '../data/feuds.js';
import { FIGHT } from '../data/fights.js';
import { attackStat, landsOn, runnerOf } from './fight.js';
import { weaponItemOf } from './battle.js';
import { cardRating } from './rating.js';
import { hashRng } from './rng.js';

export const CALLS = Object.keys(FEUD.duel.calls);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** What a rival brings: close or not by their better skill, and how good a weapon by their rating. The same every time. */
export function rivalWeapon(state, card, stats) {
  const D = FEUD.duel; const rating = cardRating(card);
  if (rating < D.pro) return null; // bare hands, or the street piece every runner has
  if ((stats.closeCombat ?? 0) > Math.max(stats.combat ?? 0, stats.marksmanship ?? 0)) return 'nunchaku';
  if (rating < D.veteran) return 'pistol';
  return (stats.marksmanship ?? 0) > (stats.combat ?? 0) ? 'assault' : hashRng(state.seed ?? 0, 'roof-kit', card.id)() < 0.5 ? 'shotgun' : 'pistol';
}

/** A rival (core/dossier.js dossierOf) as someone who can fight: healthy, rested, with what they bring. */
export const rivalFighter = (state, card, dossier) => {
  const type = rivalWeapon(state, card, dossier.stats);
  return { ...dossier, condition: { injury: 'healthy', injuryDays: 0, fatigue: 0, morale: 60, neuralLoad: 0, burnout: 0 },
    gear: { armour: null, implants: [], bag: type ? [{ item: { uid: `roof-${card.id}`, type, tier: 'standard' }, x: 0, y: 0 }] : [] } };
};

/** What the picture puts in their hands: a gear type, 'pistol' for the street piece, or 'fists'. */
const heldBy = (op, r) => (r.melee ? (weaponItemOf(op)?.type ?? 'fists') : weaponItemOf(op)?.type && r.weapon !== 'Street piece' ? weaponItemOf(op).type : 'pistol');

/** One side, read once. */
function sideOf(op) {
  const r = runnerOf(op, 'loud');
  const v = (s) => r.stats[s]?.value ?? 0;
  const alone = { hit: (r.lone?.hit ?? 0) + (r.duel?.hit ?? 0), nerve: (r.lone?.nerve ?? 0) + (r.duel?.nerve ?? 0) }; // Lone Wolf and the Duelist: this is their kind of fight
  const dull = (hit) => FIGHT.hit + Math.max(0, hit - FIGHT.hit) * FEUD.duel.dulled;
  return {
    hp: r.hp, max: r.max, hit: dull(r.hit), closeHit: dull(r.closeHit), soak: r.soak, melee: r.melee, held: heldBy(op, r), closeRange: r.closeRange ?? 0,
    attack: v(attackStat(r)) + (r.melee ? r.closeRoll : 0) + r.fuse + r.corner + alone.hit,
    dodge: (FIGHT.dodge.nerve * (v('cool') + alone.nerve) + v('agility')) / (FIGHT.dodge.nerve + 1), // fight.js dodgeOf
    speed: v('speed'),
  };
}

/**
 * The fight: { beats, won, hp, max, held, dealt, landed, near }. rng gives 0-1. A beat is one attack:
 *   { by: 'us'|'them', do: 'shot'|'swing'|'rush'|'counter', far (before it), hit, strong, dose (it knocked them out on its own), hp: [ours, theirs] after it }
 * They start apart. Someone with a gun gets the first shot at someone without one; a close fighter then has to come in ('rush').
 */
export function fightDuel(us, them, call, rng) {
  const D = FEUD.duel; const C = D.calls[call] ?? D.calls.read;
  const side = { us: { ...us, misses: 0 }, them: { ...them, misses: 0 } };
  const other = { us: 'them', them: 'us' };
  const beats = []; const dealt = { us: 0, them: 0 }; const landed = { us: 0, them: 0 };
  let far = true;
  const chance = (who, { counter = false } = {}) => {
    const a = side[who]; const v = side[other[who]];
    const short = !far && !counter ? a.closeRange : 0;
    const p = (11 + FIGHT.aimStep) / 20 + D.perPoint * (clamp(a.attack - v.dodge - short, -D.gap, D.gap) + Math.min(FIGHT.missBonusCap, a.misses * FIGHT.missBonus)) + (who === 'us' ? C.hit : C.open);
    return clamp(p, FIGHT.aimFloor, FIGHT.aimCeil);
  };
  const over = () => side.us.hp <= 0 || side.them.hp <= 0;
  const strike = (who, what) => {
    const a = side[who]; const v = side[other[who]]; const counter = what === 'counter';
    const p = chance(who, { counter }); const roll = rng(); const lands = roll < p;
    const strong = lands && !counter && roll < p - FIGHT.strongMargin / 20;
    let hit = 0; let dose = false;
    if (lands) {
      const base = (counter ? a.closeHit : a.hit) * (strong ? FIGHT.strongMult : 1);
      const spread = 1 + (rng() * 2 - 1) * FIGHT.hitSpreadShare;
      dose = rng() < D.dose;
      hit = dose ? v.hp : Math.min(v.hp, Math.max(1, Math.round(landsOn(v, base * spread))));
      v.hp -= hit; dealt[who] += hit; landed[who] += 1; a.misses = 0;
    } else a.misses += 1;
    beats.push({ by: who, do: what, far, hit, strong, dose, hp: [side.us.hp, side.them.hp] });
    if (what === 'rush') far = false;
    return lands;
  };
  const turn = (who) => {
    const a = side[who]; const v = side[other[who]];
    const lands = strike(who, a.melee ? (far ? 'rush' : 'swing') : 'shot');
    // A miss up close leaves an opening, whatever the other one holds.
    if (!lands && !far && !over() && rng() < (who === 'us' ? D.theirCounter : C.counter)) strike(other[who], 'counter');
    if (a.melee && !v.melee && lands && beats.at(-1).strong && !over()) far = true; // knocked across the roof, and there is room to shoot again
  };
  for (let n = 1; n <= D.rounds && !over(); n++) {
    const quick = clamp(0.5 + 0.04 * (side.us.speed - side.them.speed), 0.2, 0.8);
    const first = far && side.us.melee !== side.them.melee ? (side.us.melee ? 'them' : 'us') : rng() < quick ? 'us' : 'them';
    turn(first);
    if (!over()) turn(other[first]);
  }
  const share = (s) => side[s].hp / side[s].max;
  const won = side.them.hp <= 0 || (side.us.hp > 0 && share('us') >= share('them'));
  return { beats, won, near: share(won ? 'us' : 'them') < D.close, hp: [side.us.hp, side.them.hp], max: [us.max, them.max], start: [us.hp, them.hp], held: [us.held, them.held], dealt: [dealt.us, dealt.them], landed: [landed.us, landed.them] };
}

/** One fight between our runner and a rival made ready (rivalFighter), settled from `key`. */
export const playDuel = (op, rival, call, seed, ...key) => fightDuel(sideOf(op), sideOf(rival), call, hashRng(seed ?? 0, 'roof-duel', ...key));

/** Our chance, 0-1: the same fight played ahead many times, as a job's fight is (never the one that will be played). */
export function duelOdds(op, rival, call, seed, ...key) {
  const us = sideOf(op); const them = sideOf(rival); const rng = hashRng(seed ?? 0, 'roof-odds', call, ...key);
  let won = 0;
  for (let i = 0; i < FEUD.duel.odds; i++) if (fightDuel(us, them, call, rng).won) won += 1;
  return won / FEUD.duel.odds;
}
