// One against one on a roof (drafts/PROPOSAL-rooftops.md slice 2; DESIGN.md 2026-12-23). Every roll is settled here before anything is
// drawn: a list of beats that ui/roofduel.js plays side on. The fight engine (core/fight.js) knows runners against enemies, and its
// enemies only shoot, so here both sides are runners: the engine's own runnerOf reads each of them (health, weapon, hit, armour,
// close extras, a light wound), and a hit chance is its incoming-shot formula with the other runner's skill as the difficulty.
//
// Nobody dies: there is no death, bleeding or wound in here at all. At 0 health a runner is out and it ends.
// Pure logic, seeded by the caller; changes nothing it is given.

import { FEUD } from '../data/feuds.js';
import { FIGHT } from '../data/fights.js';
import { buildOf, buildWith } from './builds.js';
import { attackStat, landsOn, runnerOf } from './fight.js';
import { weaponItemOf } from './battle.js';
import { cardRating } from './rating.js';
import { MOVES, PAYLOADS } from '../data/builds.js';
import { counterLook } from './fightmap.js';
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

/** Which of a runner's abilities work on a roof (FEUD.duel.abilities), in that order: ids. Knocked Back only with a shotgun in hand. */
export const roofAbilities = (op) => { const b = buildOf(op); return b ? FEUD.duel.abilities.filter((id) => (b.moves.includes(id) || b.payload === id) && (id !== 'knockedBack' || weaponItemOf(op)?.type === 'shotgun')) : []; };

/**
 * The one ability a rival brings, or null (2026-12-31): from the ratings where they bring a real weapon, some have one, and from the higher
 * one everyone does who has the stats for it. What they have shown on a roof (state.feuds.shown) is what they have from then on.
 */
export function rivalAbility(state, card, stats) {
  const D = FEUD.duel; const who = card.runnerId ?? card.id; const had = state.feuds?.shown?.[who]; if (had) return had;
  const rating = cardRating(card); const roll = (k) => hashRng(state.seed ?? 0, 'roof-ability', k, who)();
  if (rating < D.pro || (rating < D.veteran && roll('any') >= D.someKnow)) return null;
  const type = rivalWeapon(state, card, stats); const gun = type && type !== 'nunchaku';
  const can = D.abilities.filter((id) => Object.entries((MOVES[id] ?? PAYLOADS[id]).needs ?? {}).every(([s, n]) => (stats[s] ?? 0) >= n) && (id !== 'knockedBack' || type === 'shotgun') && (id !== 'iceRounds' || gun));
  return can.sort((a, b) => roll(b) - roll(a))[0] ?? null;
}

/** A rival (core/dossier.js dossierOf) as someone who can fight: healthy, rested, with what they bring. */
export const rivalFighter = (state, card, dossier) => {
  const type = rivalWeapon(state, card, dossier.stats); const knows = rivalAbility(state, card, dossier.stats);
  return { ...dossier, ...(knows ? { build: buildWith(knows) } : {}), condition: { injury: 'healthy', injuryDays: 0, fatigue: 0, morale: 60, neuralLoad: 0, burnout: 0 },
    gear: { armour: null, implants: [], bag: type ? [{ item: { uid: `roof-${card.id}`, type, tier: 'standard' }, x: 0, y: 0 }] : [] } };
};

/** What the picture puts in their hands: a gear type, 'pistol' for the street piece, or 'fists'. */
const heldBy = (op, r) => (r.melee ? (weaponItemOf(op)?.type ?? 'fists') : weaponItemOf(op)?.type && r.weapon !== 'Street piece' ? weaponItemOf(op).type : 'pistol');

/** One side, read once. `team`: with two others beside them (core/roofteam.js), so what Lone Wolf and the Duelist add alone doesn't count. */
export function sideOf(op, { team = false } = {}) {
  const r = runnerOf(op, 'loud');
  const v = (s) => r.stats[s]?.value ?? 0;
  const alone = team ? { hit: 0, nerve: 0 } : { hit: (r.lone?.hit ?? 0) + (r.duel?.hit ?? 0), nerve: (r.lone?.nerve ?? 0) + (r.duel?.nerve ?? 0) }; // Lone Wolf and the Duelist: this is their kind of fight
  const dull = (hit) => FIGHT.hit + Math.max(0, hit - FIGHT.hit) * FEUD.duel.dulled;
  return {
    hp: r.hp, max: r.max, hit: dull(r.hit), closeHit: dull(r.closeHit), soak: r.soak, melee: r.melee, held: heldBy(op, r), closeRange: r.closeRange ?? 0,
    attack: v(attackStat(r)) + (r.melee ? r.closeRoll : 0) + r.fuse + r.corner + alone.hit,
    dodge: (FIGHT.dodge.nerve * (v('cool') + alone.nerve) + v('agility')) / (FIGHT.dodge.nerve + 1), // fight.js dodgeOf
    speed: v('speed'), can: roofAbilities(op), look: counterLook(op),
  };
}

/** The chance one blow lands, 0-1: `short` off their aim (a long weapon up close), `add` on the chance (how they were told to fight). */
export function hitChance(a, v, { short = 0, add = 0 } = {}) {
  const D = FEUD.duel;
  const p = (11 + FIGHT.aimStep) / 20 + D.perPoint * (clamp(a.attack - v.dodge - short, -D.gap, D.gap) + Math.min(FIGHT.missBonusCap, a.misses * FIGHT.missBonus)) + add;
  return clamp(p, FIGHT.aimFloor, FIGHT.aimCeil);
}
/** What a blow that lands takes off them, from its size before armour. */
export const hitSize = (v, base, rng) => Math.min(v.hp, Math.max(1, Math.round(landsOn(v, base * (1 + (rng() * 2 - 1) * FIGHT.hitSpreadShare)))));

/**
 * The fight: { beats, won, hp, max, held, dealt, landed, near }. rng gives 0-1. A beat is one attack:
 *   { by: 'us'|'them', do: 'shot'|'swing'|'rush'|'counter' (hits back up close), far (before it), hit, strong, dose (it knocked them out on its own), hp: [ours, theirs] after it }
 * Abilities (2026-12-31), each once a fight: do 'answer' (Counter: `look`, how it is drawn), and on a hit `pin`, `knock`, `ice` ('chill'|'freeze').
 * do 'lost' is a turn gone (`why`: 'pin'|'ice'|'knock'), always the very next beat. `cold: [ours, theirs]` is there while anyone is chilled.
 * They start apart. Someone with a gun gets the first shot at someone without one; a close fighter then has to come in ('rush').
 */
export function fightDuel(us, them, call, rng) {
  const D = FEUD.duel; const C = D.calls[call] ?? D.calls.read;
  const side = { us: { ...us, misses: 0, used: {}, slow: 0, lose: null }, them: { ...them, misses: 0, used: {}, slow: 0, lose: null } };
  const other = { us: 'them', them: 'us' };
  const beats = []; const dealt = { us: 0, them: 0 }; const landed = { us: 0, them: 0 };
  let far = true; let round = 0;
  const ready = (who, id) => !!side[who].can?.includes(id) && !side[who].used[id];
  const spend = (who, id) => { side[who].used[id] = true; };
  const note = (b) => { const cold = ['us', 'them'].map((s) => side[s].slow >= round && side[s].hp > 0); beats.push(cold.some(Boolean) ? { ...b, cold } : b); };
  const chance = (who, { counter = false } = {}) => {
    const a = side[who];
    return hitChance(a, side[other[who]], { short: !far && !counter ? a.closeRange : 0, add: who === 'us' ? C.hit : C.open });
  };
  const over = () => side.us.hp <= 0 || side.them.hp <= 0;
  const strike = (who, what) => {
    const a = side[who]; const v = side[other[who]]; const counter = what === 'counter';
    const p = chance(who, { counter }); const roll = rng(); const lands = roll < p;
    const strong = lands && !counter && roll < p - FIGHT.strongMargin / 20;
    let hit = 0; let dose = false;
    if (lands) {
      const base = (counter ? a.closeHit : a.hit) * (strong ? FIGHT.strongMult : 1);
      const size = hitSize(v, base, rng);
      dose = rng() < D.dose;
      hit = dose ? v.hp : size;
      v.hp -= hit; dealt[who] += hit; landed[who] += 1; a.misses = 0;
    } else a.misses += 1;
    const extra = lands && !counter && v.hp > 0 ? marks(who, v) : {};
    note({ by: who, do: what, far, hit, strong, dose, hp: [side.us.hp, side.them.hp], ...extra });
    if (what === 'rush') far = false;
    if (extra.knock) far = true;
    return lands;
  };
  /** What a hit that leaves them standing does besides, by the abilities of whoever landed it. One lost turn at a time: the other waits for its next hit. */
  const marks = (who, v) => {
    const out = {};
    if (ready(who, 'knockedBack') && !far && side[who].held === 'shotgun') { spend(who, 'knockedBack'); out.knock = true; v.lose = 'knock'; } // their next turn goes on finding their feet, so the next shot comes before they can come in again
    if (ready(who, 'iceRounds')) {
      if (v.slow >= round && !v.lose) { spend(who, 'iceRounds'); v.slow = 0; v.lose = 'ice'; out.ice = 'freeze'; } else { v.slow = round + 1; out.ice = 'chill'; }
    }
    if (!v.lose && ready(who, 'pinningShot')) { spend(who, 'pinningShot'); v.lose = 'pin'; out.pin = true; }
    return out;
  };
  /** Counter: the first miss is answered at once with a hard blow, from wherever they stand. Two shooters spring apart again after it. */
  const answer = (who) => {
    const a = side[who]; const v = side[other[who]]; spend(who, 'counter');
    const hit = hitSize(v, a.closeHit * FIGHT.strongMult, rng);
    v.hp -= hit; dealt[who] += hit; landed[who] += 1;
    note({ by: who, do: 'answer', far, hit, strong: true, dose: false, hp: [side.us.hp, side.them.hp], look: a.look });
    if (a.melee || v.melee) far = false;
  };
  const turn = (who) => {
    const a = side[who]; const v = side[other[who]];
    if (a.lose) { note({ by: who, do: 'lost', why: a.lose, far, hit: 0, strong: false, dose: false, hp: [side.us.hp, side.them.hp] }); a.lose = null; return; }
    const lands = strike(who, a.melee ? (far ? 'rush' : 'swing') : 'shot');
    // A miss up close leaves an opening, whatever the other one holds.
    if (!lands && ready(other[who], 'counter')) answer(other[who]);
    else if (!lands && !far && !over() && rng() < (who === 'us' ? D.theirCounter : C.counter)) strike(other[who], 'counter');
    if (a.melee && !v.melee && lands && beats.at(-1).strong && !over()) far = true; // knocked across the roof, and there is room to shoot again
  };
  for (let n = 1; n <= D.rounds && !over(); n++) {
    round = n;
    const quick = clamp(0.5 + 0.04 * (side.us.speed - side.them.speed), 0.2, 0.8);
    const held = ['us', 'them'].find((s) => side[s].lose) ?? ['us', 'them'].find((s) => side[other[s]].slow === n && side[s].slow !== n); // a lost turn comes at once, and a chilled runner goes second
    const first = held ?? (far && side.us.melee !== side.them.melee ? (side.us.melee ? 'them' : 'us') : rng() < quick ? 'us' : 'them');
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
