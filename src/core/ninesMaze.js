// The way through the Nines (2026-12-29, drafts/PLAN-the-nines.md step 2; rooms in data/ninesMaze.js, drawn by ui/ninesMaze.js). Pure logic.
//
// A journey to the Nines crosses a block three floors high. The way is a pure function of the save's seed, the journey and the turnings taken,
// so it is the same every time it is looked at and nothing of it is saved but `e.turns`. Each day has a stretch of its own and stops at its end;
// the big fight's day stops in the yard, and once that is won they leave over the roofs. Some days start at a crossing: the player may say which
// turning (`chooseTurn`) while they stand there, and otherwise they pick one. A gang or a neighbour may be down the one they would pick (core/ninesMood.js).
//
// Everything is in bays (columns `BAY` wide) and floors (0 the ground, 1 the workshops, 2 the flats, 3 the roof). The yard is always on floor 1.

import { BAYS, DECKS, RARE, TURNS } from '../data/ninesMaze.js';
import { hashRng } from './rng.js';
import { copyState } from './copy.js';

export const BAY = 440;
const LANE = 2; // the bays of the lane in
const roomOf = Object.fromEntries(BAYS.map((b) => [b.id, b]));
/** Does this journey run through the maze? */
export const inMaze = (e) => e?.place === 'nines' && (e.fights?.length ?? 0) > 0;

/** What never changes in a journey's maze: how long it is, where the yard is, and every room. */
function layout(seed, e) {
  const roll = (...k) => hashRng('maze', seed, e.id, ...k)(); // not hash01: keys that differ by their last figure come out nearly the same
  const days = e.fights.at(-1).day; // the big fight's: the last day on the way in
  const span = days <= 6 ? 4 : 3; // bays to a day, so a short journey's maze is not a short one
  const yard = LANE + days * span, end = yard + 4 + Math.floor(roll('r') * 2), cols = end + 6;
  const deep = LANE + Math.ceil(days / 2) * span; // the ground floor is the market as far as here, and cellars from here on
  const deal = (zone) => {
    let deck = [], n = 0;
    return () => {
      if (!deck.length) { deck = DECKS[zone].map((id, i) => [roll(zone, n, i), id]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); n += 1; }
      return deck.shift();
    };
  };
  const next = { market: deal('market'), cellar: deal('cellar'), works: deal('works'), flats: deal('flats') };
  const zone = (s, c) => (s === 0 ? (c < deep ? 'market' : 'cellar') : s === 1 ? 'works' : 'flats');
  const rooms = [];
  for (let s = 0; s < 3; s++) rooms.push(Array.from({ length: cols }, (_, c) => { let id; for (let k = 0; k < 6; k++) { id = next[zone(s, c)](); if (id !== rooms[s - 1]?.[c]) break; } return id; }));
  return { roll, days, span, yard, end, cols, rooms, zone };
}

/** The turnings from a floor, straight on first: [{ id, label }]. */
function turnings(L, s, c) {
  const to = (dir) => { const z = L.zone(s + (dir === 'up' ? 1 : -1), c), t = TURNS[z]; return { id: dir, label: t[dir] ?? t }; };
  return [{ id: 'on', label: TURNS.on }, ...(s < 2 ? [to('up')] : []), ...(s > 0 ? [to('down')] : [])];
}

/**
 * The maze as far as they have got. `day`: the last day whose way is known (today, from 0: standing in the lane); `out`: with the way out after the yard.
 * { days, yard, cols, rooms: [floor][bay], way: { bay: { s, t: 'flat'|'up'|'down'|'lift'|'gate'|'gap', to } }, path: [[x, x, floor or undefined]],
 *   stops: [{ day, from, to, crossing }] (how far along the path each day starts and ends), crossings: [bay, floor], dead: [bay, floor], lift, length }
 */
export function mazeOf(seed, e, day, { out = false } = {}) {
  const L = layout(seed, e), { roll, days, span, yard, end, cols } = L;
  const way = {}, path = [], stops = [], crossings = [], dead = [];
  let x = 150, s = 0, D = 0, lift = null;
  const go = (to, on) => { path.push(on == null ? [x, to] : [x, to, on]); D += Math.abs(to - x); x = to; };
  const set = (c, t = 'flat', to = s) => { way[c] = { s, t, to }; };
  const stairs = (c, dir) => { set(c, dir, s + (dir === 'up' ? 1 : -1)); s = way[c].to; };
  for (let c = 0; c < LANE; c++) set(c);
  stops.push({ day: 0, from: 0, to: 0, crossing: null });
  for (let d = 1; d <= Math.min(day, days); d++) {
    const c0 = LANE + (d - 1) * span, from = D, crossing = crossingAt(L, e, d, s, c0);
    set(c0); set(c0 + 1);
    let turn = d === days ? (s === 1 ? 'on' : s === 0 ? 'up' : 'down') : crossing ? crossing.taken : d === 1 ? 'on' : own(L, d, s, c0);
    if (crossing) crossings.push([c0, s]);
    if (crossing?.dead && turn === 'on') { // bricked up: in, and back out to the stairs
      go((c0 + 3) * BAY + 70, s); go(c0 * BAY + 200, s); dead.push([c0 + 3, s]); turn = 'up';
    }
    if (turn === 'on') set(c0 + 2); else stairs(c0 + 2, turn);
    for (let c = c0 + 3; c < c0 + span; c++) set(c);
    go(d === days ? yard * BAY + 120 : (c0 + span) * BAY + 150);
    stops.push({ day: d, from, to: D, crossing });
  }
  if (day < days) set(LANE + day * span); // the bay they stand in
  else { set(yard); set(yard + 1); }
  if (out && day >= days) {
    const from = D;
    stairs(yard + 2, 'up');
    for (let c = yard + 3; c < end; c++) set(c);
    if (roll('end') < 0.6) stairs(end, 'up');
    else { set(end, 'lift', 3); go(end * BAY + 220); lift = { at: D, bay: end, s }; s = 3; }
    for (let c = end + 1; c < cols; c++) set(c);
    if (roll('gap') < 0.6) set(end + 2, 'gap');
    go((cols - 2) * BAY + 430);
    stops.push({ day: days + 1, from, to: D, crossing: null });
  }
  if (roll('rare') < 0.35) { // a room most people never see, on the first days' way
    const c = LANE + 1; L.rooms[0][c] = RARE[Math.floor(roll('which') * RARE.length)];
  }
  return { days, yard, cols, rooms: L.rooms, zone: L.zone, way, path, stops, crossings, dead, lift, length: D };
}

/** The turning they take by themselves. */
function own(L, d, s, c0) { const all = turnings(L, s, c0); return all[Math.floor(L.roll('own', d) * all.length)].id; }
/** What a day starts with: a crossing ({ options, own: the one they pick by themselves, taken, dead, chosen }), or null where there is only one way. */
function crossingAt(L, e, d, s, c0) {
  if (d < 2 || d >= L.days || L.roll('cross', d) >= 0.7) return null;
  const options = turnings(L, s, c0), said = e.turns?.[d];
  const chosen = options.some((o) => o.id === said);
  const mine = own(L, d, s, c0);
  return { options, own: mine, taken: chosen ? said : mine, chosen, dead: s < 2 && L.roll('dead', d) < 0.3 };
}

/** The crossing a day starts at, or null. */
export const crossingOn = (seed, e, day) => mazeOf(seed, e, day).stops.find((x) => x.day === day)?.crossing ?? null;

/** The crossing they stand at tonight, for tomorrow: { day, options, chosen: id or null }, or null. */
export function crossingAhead(state, e) {
  if (!inMaze(e) || e.waiting) return null;
  const d = state.day - e.startDay + 1;
  const crossing = crossingOn(state.seed, e, d);
  return crossing ? { day: d, options: crossing.options, chosen: crossing.chosen ? crossing.taken : null } : null;
}

/** Say which turning they take tomorrow; the same one again leaves it to them. Returns a new state. */
export function chooseTurn(prev, id, turn) {
  const at = (s) => s.expeditions?.active.find((e) => e.id === id);
  const now = at(prev) && crossingAhead(prev, at(prev));
  if (!now?.options.some((o) => o.id === turn)) return prev;
  const state = copyState(prev), e = at(state);
  e.turns = { ...(e.turns ?? {}) };
  if (now.chosen === turn) delete e.turns[now.day]; else e.turns[now.day] = turn;
  return state;
}

/** How far along the way, as a place: { x, face, on }. */
export function spotOn(maze, along) {
  let q = along;
  for (const [a, b, on] of maze.path) {
    const l = Math.abs(b - a);
    if (q <= l) return { x: a + Math.sign(b - a) * q, face: Math.sign(b - a) || 1, on };
    q -= l;
  }
  const last = maze.path.at(-1);
  if (!last) return { x: 150 + q, face: 1 };
  return { x: last[1] + q * (Math.sign(last[1] - last[0]) || 1), face: Math.sign(last[1] - last[0]) || 1 };
}

/** What stands at a place on the way: a key of data/ninesMaze.js MAZE_PLACES, or the name of a rare room. */
export function placeAt(maze, along) {
  const { x, on } = spotOn(maze, along), c = Math.floor(x / BAY), w = maze.way[c];
  if (on != null && maze.dead.some(([col, s]) => s === on && Math.abs(col - c) < 1)) return 'dead';
  if (on != null) return maze.zone(on, c);
  if (!w || w.s === 3 || w.t === 'gap') return 'roof';
  if (c < LANE && w.s === 0) return 'lane';
  if (c === maze.yard || c === maze.yard + 1) return 'yard';
  if (w.t !== 'flat') return w.t;
  const id = maze.rooms[w.s][c];
  return RARE.includes(id) ? roomOf[id].name : maze.zone(w.s, c);
}
