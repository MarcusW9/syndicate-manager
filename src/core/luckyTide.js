// The way through the Lucky Tide (2026-12-30, drafts/PLAN-the-lucky-tide.md; rooms in data/luckyTide.js, drawn by ui/luckyTide.js). Pure logic.
//
// One ship to a save: `shipOf(seed)` says where every room and stairwell is, and it never changes. A journey crosses it from the stern to the bow,
// so how far along they are is an x. Three of its nights are spent at a crossing, where the player may say which deck they go on by (`chooseWay`);
// left alone they pick one, leaning towards rooms nobody has seen. What they came past is kept (`state.luckyTide.found`), and so is a turning once
// it is taken (`e.turns`), because later finds would change what they pick by themselves.
//
// Part of the ship is shut until the wreckers' boss has been beaten (2027-01-02; what the rooms give is core/shipRooms.js). Each of the first three wins opens
// a deck of the bow, and the crew walks home through it (`e.bow`); after the first, the boat can also set a crew down at the cabin deck (`e.ladder`, settled when
// they are sent). So every room can be seen. Five rooms are special (`special`), and always where a crew could get to from the start.
//
// Bays are `BAY` wide and decks `DECK` high; deck 0 is the holds, 3 the promenade. y is up when it is less. The ship leans, the sea doesn't.

import { DECK_NAMES, SHIP_MAIL, SHIP_ROOMS } from '../data/luckyTide.js';
import { copyState } from './copy.js';
import { hashRng } from './rng.js';

export const BAY = 440, DECK = 350, COLS = 26, FORE = 21, END = COLS - 1, SUPER = [6, 20], LEAN = Math.tan(3 * Math.PI / 180), MUD = 70;
const START = { low: -560, high: -620 }, REST = 150; // where they set out from, and how far into a bay they stop
/** Which nights are spent at a crossing, by how many days it is to the big fight; the last is always the night before it. */
const NIGHTS = { 6: [1, 3, 5], 8: [2, 5, 7], 10: [3, 6, 9] };

/** Does this journey run through the ship? */
export const aboard = (e) => e?.place === 'luckyTide' && (e.fights?.length ?? 0) > 0;
/** The decks of the bow in the order they open, one for each time the boss is beaten. */
export const BOW = [2, 1, 0];
export const newShip = () => ({ found: {}, asked: null, wins: 0, coat: null }); // found: { 'bay,deck': 'journey|day' }, who saw it first, and when; asked: the day somebody aboard asked for help; wins: how often the boss has been beaten; coat: the day they were thanked for seeing it all
export const foundOf = (state) => state.luckyTide?.found ?? {};
/** Is there a deck here to have a room on? */
export const inShip = (c, s) => (s === 0 ? c >= 1 && c < END : s < 3 ? c >= 0 && c < COLS : s === 3 && c >= SUPER[0] && c <= SUPER[1]);
/** The stairs up to the open deck, the last three bays under it: [bay, the lower deck]. */
const LAST = [[FORE - 2, 0], [FORE - 1, 1], [FORE, 2]];

const ships = new Map();
/** The ship: { cross: [bay, bay, bay], rooms: { 'bay,deck': room id }, special: { room id: 'bay,deck' }, wide: { engine: bay, ball: bay }, well(c, s), cell(c, s), count }. */
export function shipOf(seed) {
  if (ships.has(seed)) return ships.get(seed);
  const roll = (...k) => hashRng('lucky-tide', seed, ...k)(), one = (n, ...k) => Math.floor(roll(...k) * n);
  const cross = [3 + one(3, 'c1'), 10 + one(3, 'c2'), 16 + one(2, 'c3')];
  const well = (c, s) => inShip(c, s) && (cross.includes(c - 1) || LAST.some(([b, lo]) => c === b && (s === lo || s === lo + 1)));
  const pair = (s, ...k) => { const at = Array.from({ length: COLS }, (_, c) => c).filter((c) => c > cross[0] + 1 && [c, c + 1].every((b) => inShip(b, s) && !well(b, s))); return at[one(at.length, ...k)]; };
  const wide = { engine: pair(0, 'engine'), ball: pair(3, 'ball') };
  const cell = (c, s) => `${s === 0 && c === wide.engine + 1 ? wide.engine : s === 3 && c === wide.ball + 1 ? wide.ball : c},${s}`;
  const parts = [SHIP_ROOMS.hold, SHIP_ROOMS.homes, [...SHIP_ROOMS.cabins, ...SHIP_ROOMS.homes], [...SHIP_ROOMS.cabins, ...SHIP_ROOMS.homes.slice(0, 5)]];
  const rooms = {};
  parts.forEach((all, s) => {
    let deck = [], was = null;
    for (let c = 0, n = 0; c < COLS; c++) {
      if (!inShip(c, s) || well(c, s) || cell(c, s) in rooms) continue;
      if (c === wide.engine && s === 0) { rooms[cell(c, s)] = 'engine'; continue; }
      if (c === wide.ball && s === 3) { rooms[cell(c, s)] = 'ball'; continue; }
      if (!deck.length) { deck = all.map((r, i) => [roll('deal', s, n, i), r.id]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); if (deck[0] === was) deck.push(deck.shift()); n += 1; }
      rooms[`${c},${s}`] = was = deck.shift();
    }
  });
  // The five worth finding, each in place of an ordinary room: the captain's cabin early on, because it shows where the others are.
  const special = {}, put = (id, s, from, to) => {
    const free = Object.keys(rooms).filter((k) => { const [c, d] = k.split(',').map(Number); return d === s && c >= from && c <= to && !SHIP_ROOMS.wide.some((r) => r.id === rooms[k]) && !Object.values(special).includes(k); });
    const apart = (n) => free.filter((k) => Object.values(special).every((q) => q.split(',')[1] !== String(s) || Math.abs(parseInt(q, 10) - parseInt(k, 10)) >= n)), list = [4, 2, 1].map(apart).find((l) => l.length);
    special[id] = list[one(list.length, 'special', id)];
  };
  put('captain', 2, cross[0] + 2, cross[1]);
  for (const id of ['gold', 'purser']) put(id, 0, cross[0] + 2, FORE - 3);
  for (const id of ['arcade', 'birds']) put(id, 3, cross[1] + 2, SUPER[1]);
  const spare = SHIP_ROOMS.cabins.map((r) => r.id).filter((id) => id !== 'captain');
  for (const k in rooms) if (rooms[k] === 'captain') { const [c, s] = k.split(',').map(Number), near = [rooms[`${c - 1},${s}`], rooms[`${c + 1},${s}`]], list = spare.filter((id) => !near.includes(id)); rooms[k] = list[one(list.length, 'mate', k)]; } // one ship, one captain
  for (const id in special) rooms[special[id]] = id;
  const ship = { cross, rooms, special, wide, well, cell, count: Object.keys(rooms).length };
  if (ships.size > 20) ships.clear();
  ships.set(seed, ship);
  return ship;
}
/** How much of the ship has been seen: { found, of }. */
export function shipSeen(state) { const { rooms, count } = shipOf(state.seed), found = foundOf(state); return { found: Object.keys(rooms).filter((k) => found[k]).length, of: count }; }

/** How many of the five special rooms have been found: { found, of }. */
export function specialSeen(state) { const at = Object.values(shipOf(state.seed).special), found = foundOf(state); return { found: at.filter((k) => found[k]).length, of: at.length }; }
/** Has the tong got the captain's plan, which shows the special rooms still to be found? */
export const hasPlan = (state) => !!foundOf(state)[shipOf(state.seed).special.captain];

/** Low or high water: as it was said when they were sent, or as they found it. */
export const tideOf = (seed, e) => e.tide ?? (hashRng('lucky-tide', seed, e.id, 'tide')() < 0.5 ? 'low' : 'high');
/** Where the water stands (as the ship's own y at x = 0) when they have got as far as x. `rise`: held back by a neighbour (-1) or gained on them (1), core/shipPeople.js. */
export function waterAt(tide, x, rise = 0) {
  if (tide === 'high') return -376;
  if (x < BAY) return 75 + (BAY - x) * 0.4;
  if (x < 950) return 75 - 135 * (x - BAY) / 510;
  const far = Math.min(x, 19 * BAY), near = Math.min(1, (x - 950) / 1000);
  return -(10 + 78 * (far - 950) / (19 * BAY - 950)) - far * LEAN + near * (rise < 0 ? 44 : rise > 0 ? -18 : 0);
}

/** The turnings from a crossing, staying on the deck first. Nobody goes down into deep water. */
function turnings(tide, c, s) {
  const x = c * BAY + REST, deep = -(s - 1) * DECK - (waterAt(tide, x) + x * LEAN) > 70;
  return [
    { id: 'on', label: `${s === 0 ? 'Carry on through' : 'Stay on'} ${DECK_NAMES[s]}` },
    ...(s < 3 ? [{ id: 'up', label: `Go up to ${DECK_NAMES[s + 1]}` }] : []),
    ...(s > 0 && !deep ? [{ id: 'down', label: `Go down to ${DECK_NAMES[s - 1]}` }] : []),
  ];
}
/** Once the boat can go higher: which deck they start on. */
const landings = () => [{ id: 'on', label: `Start on ${DECK_NAMES[1]}` }, { id: 'up', label: `Start on ${DECK_NAMES[2]}` }];
const after = (s, turn) => s + (turn === 'up' ? 1 : turn === 'down' ? -1 : 0);
/** The turning they take by themselves: the one with the most rooms before the next stairs that nobody has seen (written on each option as `fresh`; `special`: how many of those are special). k: -1 before the first. */
function own(seed, e, k, s, options, found) {
  const { cross, rooms, cell, special } = shipOf(seed), from = k < 0 ? 0 : cross[k] + 2, roll = hashRng('lucky-tide', seed, e.id, 'own', k);
  const fresh = ({ id }) => { const seen = new Set(); for (let c = from; c <= (cross[k + 1] ?? FORE - 3); c++) { const q = cell(c, after(s, id)); if (rooms[q] && !found[q]) seen.add(q); } return seen; }; // a wide room is one room
  for (const o of options) { const seen = fresh(o); o.fresh = seen.size; o.special = Object.values(special).filter((q) => seen.has(q)).length; }
  return options.map((o) => [o.fresh + roll() * 0.9, o.id]).sort((a, b) => b[0] - a[0])[0][1];
}

/**
 * The way as far as they have got. `day`: the last day whose way is known (0: they are about to go in); `out`: with the way off after the big fight: the crane, or home through
 * a deck of the bow that has just opened (`e.bow`), and then `points` is that deck and nothing else.
 * { tide, points: [[x, y]], stairs: { bay: { lo, down } }, stops: [{ day, from, to, crossing }], length, bow }
 *   crossing: what the day starts with, { options, own, taken, chosen }, or null.
 */
export function wayOf(seed, e, day, found = {}, { out = false } = {}) {
  const { cross } = shipOf(seed), tide = tideOf(seed, e), days = e.fights.at(-1).day, nights = NIGHTS[days] ?? [days - 5, days - 3, days - 1], points = [], stairs = {}, stops = [];
  let s = tide === 'low' ? 0 : 1, at = START[tide];
  const choose = (d, k, options) => { const said = e.turns?.[d], chosen = options.some((o) => o.id === said), mine = own(seed, e, k, s, options, found); return { options, own: mine, taken: chosen ? said : mine, chosen }; };
  const landing = s && e.ladder && day >= 1 ? choose(1, -1, landings()) : null; if (landing) s = after(s, landing.taken);
  if (s) points.push([-900, 0], [-30, 0], [-30, -s * DECK]); else points.push([-900, MUD - 900 * LEAN - 10], [-60, MUD - 60 * LEAN - 6], [BAY, 0]);
  const climb = (c, to) => { stairs[c] = { lo: Math.min(s, to), down: to < s }; points.push([c * BAY, -s * DECK], [(c + 1) * BAY, -to * DECK]); s = to; };
  stops.push({ day: 0, from: at, to: at, crossing: null });
  /** Where a night is spent: at its crossing, or shared out over the bays between two of them. */
  const nightAt = (d) => {
    const k = nights.findIndex((n) => n >= d);
    if (nights[k] === d) return cross[k];
    const lo = k ? cross[k - 1] + 2 : 1, hi = cross[k] - 1, a = k ? nights[k - 1] : 0, n = nights[k] - a - 1;
    return lo + Math.floor(((d - a - 0.5) / n) * (hi - lo + 1));
  };
  for (let d = 1; d <= Math.min(day, days); d++) {
    const k = nights.indexOf(d - 1); let crossing = d === 1 ? landing : null;
    if (k >= 0) {
      crossing = choose(d, k, turnings(tide, cross[k], s));
      const to = after(s, crossing.taken); if (to !== s) climb(cross[k] + 1, to);
    }
    if (d === days) for (let c = FORE - 2 + s; c <= FORE; c++) climb(c, s + 1);
    const to = d === days ? (FORE + 1) * BAY + 130 : nightAt(d) * BAY + REST;
    stops.push({ day: d, from: at, to, crossing }); at = to;
  }
  if (out && day >= days && e.bow != null) {
    const from = (FORE + 1 - (2 - e.bow)) * BAY + 160, y = -e.bow * DECK; at = (e.bow ? END : END - 1) * BAY + REST;
    stops.push({ day: days + 1, from, to: at, crossing: null });
    return { tide, points: [[-900, y], [99 * BAY, y]], stairs, stops, length: at, bow: e.bow };
  }
  if (out && day >= days) { stops.push({ day: days + 1, from: at, to: END * BAY + 110, crossing: null }); at = stops.at(-1).to; }
  points.push([99 * BAY, -s * DECK]);
  return { tide, points, stairs, stops, length: at };
}
/** How high the way is at x. */
export function heightAt(points, x) {
  for (let i = 1; i < points.length; i++) if (x <= points[i][0]) { const [a, b] = points[i - 1], [c, d] = points[i]; return c === a ? d : b + (d - b) * Math.max(0, Math.min(1, (x - a) / (c - a))); }
  return points.at(-1)[1];
}
/** What they come past on a day: the cells from one stop to the next, and the bay ahead of where they stand. */
export function pastOn(seed, way, day) {
  const { cell } = shipOf(seed), stop = way.stops[day], out = new Set();
  if (!stop || !day) return [];
  for (let c = Math.max(0, Math.floor(stop.from / BAY)); c <= Math.floor(stop.to / BAY) + 1; c++) {
    const st = way.stairs[c], ahead = c > Math.floor(stop.to / BAY);
    for (const s of st && !ahead ? [st.lo, st.lo + 1] : [Math.round(-heightAt(way.points, Math.min(c * BAY + 220, ahead ? stop.to + 10 : Infinity)) / DECK)]) if (inShip(c, s)) out.add(cell(c, s));
  }
  return [...out];
}

/** Once, when the ship can be reached (`open`: core/expeditions.js placeOpen): somebody aboard asks for help. A save that was already past the Silt's story gets it too. Mutates. */
export function shipAsks(state, open) {
  const ship = (state.luckyTide ??= newShip());
  if (!open || ship.asked) return;
  ship.asked = state.day;
  if (Object.keys(ship.found).length) return; // they have been aboard already
  state.inbox.unshift({ id: `ship-ask-${state.day}`, type: 'job', kind: 'ship', day: state.day, subject: SHIP_MAIL.subject, body: SHIP_MAIL.body, blocking: false, read: false });
}

/** The crossing they stand at tonight, for tomorrow: { day, options, chosen: id or null }, or null. */
export function shipCrossing(state, e) {
  if (!aboard(e) || e.waiting) return null;
  const day = state.day - e.startDay + 1;
  if (day < 1 || day > e.fights.at(-1).day) return null;
  const crossing = wayOf(state.seed, e, day, foundOf(state)).stops[day]?.crossing;
  return crossing ? { day, options: crossing.options, chosen: crossing.chosen ? crossing.taken : null } : null;
}
/** Say which way they go tomorrow; the same one again leaves it to them. Returns a new state. */
export function chooseWay(prev, id, turn) {
  const at = (s) => s.expeditions?.active.find((e) => e.id === id), now = at(prev) && shipCrossing(prev, at(prev));
  if (!now?.options.some((o) => o.id === turn)) return prev;
  const state = copyState(prev), e = at(state);
  e.turns = { ...(e.turns ?? {}) };
  if (now.chosen === turn) delete e.turns[now.day]; else e.turns[now.day] = turn;
  return state;
}
/** A day aboard (core/expeditions.js playDay): the turning they took is settled, and whatever they came past is found. Returns the special rooms among it. Mutates. */
export function sail(state, e, day) {
  if (!aboard(e) || day < 1 || day > e.fights.at(-1).day) return [];
  const ship = (state.luckyTide ??= newShip()), way = wayOf(state.seed, e, day, ship.found), crossing = way.stops[day].crossing;
  if (crossing) e.turns = { ...(e.turns ?? {}), [day]: crossing.taken };
  const { special } = shipOf(state.seed), past = pastOn(state.seed, way, day), rooms = Object.keys(special).filter((id) => past.includes(special[id]) && !ship.found[special[id]]);
  for (const q of past) ship.found[q] ??= `${e.id}|${day}`;
  return rooms;
}
/** The boss is beaten (core/expeditions.js wonFight): the next deck of the bow opens, if any is still shut, and they go home through it. Returns that deck, or null. Mutates. */
export function openBow(state, e) {
  if (!aboard(e)) return null;
  const ship = (state.luckyTide ??= newShip()), deck = BOW[ship.wins] ?? null;
  ship.wins += 1;
  if (deck == null) return null;
  e.bow = deck;
  for (let c = FORE + 1 - (2 - deck); c < COLS; c++) if (inShip(c, deck)) ship.found[`${c},${deck}`] ??= `${e.id}|${e.fights.at(-1).day + 1}`;
  return deck;
}
