// The way through the Nines (core/ninesMaze.js, 2026-12-29): the same every time it is looked at, its own for each journey, and always one that
// can be walked. The picture is a browser's (scripts/capture-nines-maze.mjs looks at it).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition, expeditionById } from '../src/core/expeditions.js';
import { GOALS, GOAL_ORDER } from '../src/data/expeditions.js';
import { BAYS, DECKS, RARE, MAZE_PLACES } from '../src/data/ninesMaze.js';
import { meetingAhead } from '../src/core/ninesMood.js';
import { BAY, inMaze, mazeOf, crossingAhead, chooseTurn, spotOn, placeAt } from '../src/core/ninesMaze.js';

const trip = (id, goal, turns) => ({ id, goal, place: 'nines', fights: GOALS[goal].fights.map((day, i, a) => ({ day, last: i === a.length - 1 })), ...(turns ? { turns } : {}) });
const every = function* () { for (let seed = 1; seed <= 60; seed++) for (const goal of GOAL_ORDER) yield [seed, trip(`x${seed}`, goal), GOALS[goal].fights.at(-1)]; };
test('only a journey to the Nines runs through it', () => {
  assert.ok(inMaze(trip('x1', 'cash')));
  assert.ok(!inMaze({ ...trip('x1', 'cash'), place: undefined }));
});

test('the same journey has the same maze every time, and another has its own', () => {
  const seen = new Set();
  for (const [seed, e, days] of every()) {
    const a = JSON.stringify(mazeOf(seed, e, days, { out: true }));
    assert.equal(JSON.stringify(mazeOf(seed, e, days, { out: true })), a);
    seen.add(a);
  }
  assert.equal(seen.size, 180);
});

test('every way can be walked: bay by bay, a floor at a time, from the lane to the yard and out over the roofs', () => {
  for (const [seed, e, days] of every()) {
    const m = mazeOf(seed, e, days, { out: true }), where = `${seed} ${e.goal}`;
    let floor = 0;
    for (let c = 0; c < m.cols; c++) {
      const w = m.way[c];
      assert.ok(w, `${where}: bay ${c} is on the way`);
      assert.equal(w.s, floor, `${where}: bay ${c} starts on the floor the last one ended on`);
      if (w.t === 'up') assert.equal(w.to, w.s + 1); else if (w.t === 'down') assert.equal(w.to, w.s - 1); else if (w.t !== 'lift') assert.equal(w.to, w.s);
      floor = w.to;
      if (c === m.yard) assert.equal(w.s, 1, `${where}: the yard is on the workshops' floor`);
    }
    assert.equal(floor, 3, `${where}: out on the roof`);
    assert.equal(m.stops.length, days + 2);
    m.stops.reduce((was, s) => { assert.equal(s.from, was); assert.ok(s.to >= s.from); return s.to; }, 0);
    assert.equal(spotOn(m, m.stops[days].to).x, m.yard * BAY + 120);
    for (let q = 0; q <= m.length; q += 110) assert.ok(MAZE_PLACES[placeAt(m, q)] || RARE.some((r) => BAYS.find((b) => b.id === r).name === placeAt(m, q)), `${where}: ${placeAt(m, q)}`);
  }
});

test('the way behind them never moves as the days go on', () => {
  for (const [seed, e, days] of every()) {
    const all = mazeOf(seed, e, days, { out: true });
    for (let d = 1; d < days; d++) {
      const m = mazeOf(seed, e, d);
      assert.deepEqual(m.path, all.path.slice(0, m.path.length)); assert.deepEqual(m.stops, all.stops.slice(0, d + 1)); assert.deepEqual(m.rooms, all.rooms);
      for (const c in m.way) assert.equal(m.way[c].s, all.way[c].s);
    }
  }
});

test('the mazes are different ways: floors, stairs down, dead ends, lifts and rare rooms all turn up', () => {
  const kinds = new Set(); let dead = 0, rare = 0, lifts = 0;
  for (const [seed, e, days] of every()) {
    const m = mazeOf(seed, e, days, { out: true });
    for (let c = 0; c < m.yard; c++) kinds.add(`${m.way[c].t}${m.way[c].s}`);
    dead += m.dead.length; lifts += m.lift ? 1 : 0; rare += m.rooms.flat().some((r) => RARE.includes(r)) ? 1 : 0;
  }
  for (const k of ['flat0', 'flat1', 'flat2', 'up0', 'up1', 'down1', 'down2']) assert.ok(kinds.has(k), k);
  assert.ok(dead > 10 && lifts > 30 && rare > 30 && rare < 100, `${dead} ${lifts} ${rare}`);
});

test('every room named is one there is', () => {
  const ids = new Set(BAYS.map((b) => b.id));
  for (const id of [...Object.values(DECKS).flat(), ...RARE]) assert.ok(ids.has(id), id);
});

const away = (seed) => {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  return sendExpedition(s, { goal: 'cash', district: 'oldTown', place: 'nines', crewIds: s.crew.slice(0, 3).map((o) => o.id) });
};

test('at a crossing the player may say which way; it takes them there, and changes nothing else when nobody is waiting', () => {
  let tried = 0;
  for (let seed = 1; seed <= 40; seed++) {
    let s = away(seed); const id = s.expeditions.active[0].id;
    while (expeditionById(s, id) && !crossingAhead(s, expeditionById(s, id)) && !expeditionById(s, id).waiting) s = advanceDay(s);
    const e = expeditionById(s, id), at = e && crossingAhead(s, e);
    if (!at || meetingAhead(s, e)) continue; // a gang or a neighbour down one of them: tests/ninesmood.test.js
    tried += 1;
    assert.equal(at.chosen, null);
    for (const o of at.options) {
      const told = chooseTurn(s, id, o.id), e2 = expeditionById(told, id);
      assert.equal(crossingAhead(told, e2).chosen, o.id);
      assert.deepEqual(chooseTurn(told, id, o.id), { ...s, expeditions: { ...s.expeditions, active: s.expeditions.active.map((x) => ({ ...x, turns: {} })) } }, 'said twice, it is left to them again');
      const c0 = Math.floor(spotOn(mazeOf(s.seed, e2, at.day - 1), mazeOf(s.seed, e2, at.day - 1).length).x / BAY), w = mazeOf(s.seed, e2, at.day).way[c0 + 2];
      const blocked = o.id === 'on' && mazeOf(s.seed, e2, at.day).dead.some(([c]) => c === c0 + 3);
      assert.equal(w.t, blocked ? 'up' : o.id === 'on' ? 'flat' : o.id);
      const [a, b] = [advanceDay(s), advanceDay(told)];
      const plain = (x) => JSON.stringify({ ...x, expeditions: { ...x.expeditions, active: x.expeditions.active.map(({ turns, ...rest }) => rest) } });
      assert.equal(plain(a), plain(b), 'the day itself is the same');
    }
    assert.equal(chooseTurn(s, id, 'sideways'), s);
  }
  assert.ok(tried >= 8, `${tried} crossings`);
});
