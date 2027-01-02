// Three against three on a roof (DESIGN.md 2027-01-02; docs/mockups/2027-01-01-rooftop-3v3-side/, "All six at once"). Every roll is settled
// here before anything is drawn: a list of beats that ui/roofduel.js plays side on. Each runner is read exactly as in the one against one
// (core/roofduel.js sideOf), and a blow lands and hurts by the same sums; what three a side add is who fights whom, two on one, and
// stepping in for a teammate.
//
// Nobody dies: there is no death, bleeding or wound in here at all. At 0 health a runner is out, and a side with nobody left has lost.
// Pure logic, seeded by the caller; changes nothing it is given.

import { FEUD } from '../data/feuds.js';
import { FIGHT } from '../data/fights.js';
import { hitChance, hitSize, sideOf } from './roofduel.js';
import { hashRng } from './rng.js';

/**
 * The fight: { beats, won, hp, max, start, held, dealt, landed, up (how many of each side are still standing) }. Runners are 0-2 (ours) and 3-5
 * (theirs), in the order given; hp, max, start and held are by runner, dealt and landed by side. rng gives 0-1. A beat is one thing done:
 *   { do, by, on, left (health `on` has after it), hit, strong, far (before it), with?, solo? (nothing else should be drawn meanwhile) }
 * do: 'shot' | 'swing' | 'rush' | 'answer' (Counter, `look`) | 'lost' (a turn gone, `why`), with `pin`, `knock`, `ice` as in the one against one (a beat's `cold` lists who is chilled after it: they go last in the next round), and
 *   'together' (`with` hits too, from the other side) | 'step' (`on` took a blow meant for `with`, who it would have put out). Each once a side.
 */
export function fightTeam(us, them, call, rng) {
  const T = FEUD.team, N = us.length;
  const P = [...us, ...them].map((x, i) => ({ ...x, i, s: i < N ? 0 : 1, misses: 0, used: {}, lose: null, slow: 0, foe: null, near: null }));
  const start = P.map((p) => p.hp), beats = [], dealt = [0, 0], landed = [0, 0], once = [{}, {}]; let round = 1;
  const up = (s) => P.filter((p) => p.s === s && p.hp > 0), over = () => !up(0).length || !up(1).length;
  const note = (b) => { const cold = P.filter((p) => p.hp > 0 && p.slow >= round).map((p) => p.i); beats.push(cold.length ? { ...b, cold } : b); };
  const onIt = (v, but) => up(1 - v.s).filter((p) => p !== but && p.foe === v.i).length; // how many are fighting this one
  const mates = (p) => up(p.s).filter((q) => q !== p);

  function foeOf(a) {
    const foes = up(1 - a.s); const now = foes.find((v) => v.i === a.foe); if (now) return now;
    if (a.s === 0 && call === 'gang' && foes.length > 1 && up(0).length > 2) { const first = foes.find((v) => onIt(v, a) === 1); if (first && !foes.some((v) => onIt(v, a) > 1)) return first; }
    const own = foes.find((v) => v.i % N === a.i % N); if (own && !onIt(own, a)) return own;
    return [...foes].sort((x, y) => onIt(x, a) - onIt(y, a) || x.hp - y.hp || x.i - y.i)[0];
  }
  const close = (a, v) => a.near === v.i || v.near === a.i;
  const apart = (v) => { for (const p of P) if (p.near === v.i) p.near = null; v.near = null; };
  /** It lands: their health, the count, and whether they are out. */
  const take = (a, v, b) => { v.hp -= b.hit; b.left = v.hp; dealt[a.s] += b.hit; landed[a.s] += 1; if (!v.hp) { apart(v); b.solo = true; } };

  function marks(a, v, b) { // as in the one against one: one lost turn at a time
    const ready = (id) => a.can.includes(id) && !a.used[id];
    if (ready('knockedBack') && !b.far && a.held === 'shotgun') { a.used.knockedBack = true; b.knock = true; v.lose = 'knock'; apart(v); }
    if (ready('iceRounds')) { if (v.slow >= round && !v.lose) { a.used.iceRounds = true; v.slow = 0; v.lose = 'ice'; b.ice = 'freeze'; } else { v.slow = round + 1; b.ice = 'chill'; } }
    if (!v.lose && ready('pinningShot')) { a.used.pinningShot = true; v.lose = 'pin'; b.pin = true; }
  }

  function turn(a) {
    const v = foeOf(a); a.foe = v.i;
    if (a.lose) { note({ do: 'lost', by: a.i, on: v.i, why: a.lose, hit: 0, left: v.hp }); a.lose = null; return; }
    const g = !once[a.s].together && mates(a).find((p) => p.foe === v.i && !p.lose);
    if (g) {
      once[a.s].together = true; const b = { do: 'together', by: a.i, on: v.i, with: g.i, strong: true, solo: true };
      b.hit = hitSize(v, Math.max(a.hit, g.hit) * T.togetherHit, rng); take(a, v, b); note(b);
      if (v.hp) for (const p of [a, g]) if (p.melee) p.near = v.i;
      return;
    }
    const far = !close(a, v), b = { do: a.melee ? (far ? 'rush' : 'swing') : 'shot', by: a.i, on: v.i, hit: 0, strong: false, far };
    const p = hitChance(a, v, { short: far ? 0 : a.closeRange, add: (onIt(a) ? 0 : T.open) - (onIt(v, a) ? T.crowd : 0) }), roll = rng();
    if (a.melee) a.near = v.i;
    if (roll >= p) {
      a.misses += 1; b.left = v.hp; note(b);
      if (v.can.includes('counter') && !v.used.counter && !v.lose) {
        v.used.counter = true; const c = { do: 'answer', by: v.i, on: a.i, strong: true, far, look: v.look, solo: true, hit: hitSize(a, v.closeHit * FIGHT.strongMult, rng) };
        take(v, a, c); note(c); if (v.melee && a.hp) v.near = a.i;
      }
      return;
    }
    a.misses = 0; b.strong = roll < p - FIGHT.strongMargin / 20; b.hit = hitSize(v, a.hit * (b.strong ? FIGHT.strongMult : 1), rng);
    if (b.hit >= v.hp && !once[v.s].step) { // it would put them out: a teammate who can stand it takes it for them
      const h = mates(v).filter((q) => !q.lose && q.hp > b.hit).sort((x, y) => y.hp - x.hp || x.i - y.i)[0];
      if (h) { once[v.s].step = true; const c = { ...b, do: 'step', on: h.i, with: v.i, solo: true }; take(a, h, c); h.foe = a.i; note(c); return; }
    }
    take(a, v, b); if (v.hp) marks(a, v, b); note(b);
    if (a.melee && !v.melee && b.strong && v.hp) apart(v); // knocked across the roof, and there is room to shoot again
  }

  for (round = 1; round <= T.rounds && !over(); round++) {
    const order = P.filter((p) => p.hp > 0).map((p) => [0.04 * p.speed + rng() - (p.slow >= round ? 100 : 0), p]).sort((x, y) => y[0] - x[0]);
    for (const [, p] of order) if (p.hp > 0 && !over()) turn(p);
  }
  const left = (s) => P.filter((p) => p.s === s).reduce((k, p) => k + p.hp / p.max, 0);
  return { beats, won: !up(1).length || (up(0).length > 0 && left(0) >= left(1)), hp: P.map((p) => p.hp), max: P.map((p) => p.max), start, held: P.map((p) => p.held), dealt, landed, up: [up(0).length, up(1).length] };
}

/** How much of a fight someone is, in one number: to put runners in order and find a fair match, never shown. */
export function fightWorth(op) { const r = sideOf(op, { team: true }); return Math.sqrt(r.hp * r.hit) * (1 + 0.05 * (r.attack + r.dodge)); }

const read = (list) => list.map((op) => sideOf(op, { team: true }));
/** One fight, ours against rivals made ready (core/roofduel.js rivalFighter), settled from `key`. */
export const playTeam = (ours, rivals, call, seed, ...key) => fightTeam(read(ours), read(rivals), call, hashRng(seed ?? 0, 'roof-team', ...key));
/** Our chance, 0-1: the same fight played ahead many times (never the one that will be played). */
export function teamOdds(ours, rivals, call, seed, ...key) { return oddsOver(FEUD.team.odds, ours, rivals, call, seed, ...key); }
/** The same over fewer fights, for a quick look at a match. */
export function oddsOver(times, ours, rivals, call, seed, ...key) {
  const us = read(ours), them = read(rivals), rng = hashRng(seed ?? 0, 'roof-team-odds', call, ...key); let won = 0;
  for (let i = 0; i < times; i++) if (fightTeam(us, them, call, rng).won) won += 1;
  return won / times;
}
