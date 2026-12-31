// The Lucky Tide (core/luckyTide.js, 2026-12-30): one ship to a save that never changes, ways that can always be walked, and rooms that stay found.
// The picture is a browser's (scripts/capture-lucky-tide.mjs looks at it).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './nav-harness.js';
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition, expeditionById, canSend, placeOpen } from '../src/core/expeditions.js';
import { DISTRICT_LINES } from '../src/core/advlog.js';
import { GOALS, GOAL_ORDER } from '../src/data/expeditions.js';
import { SHIP_ROOMS } from '../src/data/luckyTide.js';
import { BAY, COLS, DECK, FORE, aboard, chooseWay, foundOf, heightAt, inShip, newShip, pastOn, sail, shipCrossing, shipOf, shipSeen, tideOf, waterAt, wayOf } from '../src/core/luckyTide.js';

const trip = (id, goal, tide) => ({ id, goal, place: 'luckyTide', tide, startDay: 0, fights: GOALS[goal].fights.map((day, i, a) => ({ day, last: i === a.length - 1 })) });
const every = function* (n = 60) { for (let seed = 1; seed <= n; seed++) for (const goal of GOAL_ORDER) for (const tide of ['low', 'high']) yield [seed, trip(`x${seed}`, goal, tide), GOALS[goal].fights.at(-1)]; };
const fresh = (seed, open = true) => { const s = createNewGame({ seed, startCrew: 'fresh' }); if (open) s.siltProgress = 'open'; return s; };
const send = (s, more = {}) => sendExpedition(s, { goal: 'cash', district: 'silt', place: 'luckyTide', crewIds: s.crew.slice(0, 3).map((o) => o.id), ...more });

test('a journey goes there once the Silt’s story is done, and not before', () => {
  const ids = (s) => s.crew.slice(0, 3).map((o) => o.id), shut = fresh(1, false), open = fresh(1);
  assert.ok(!placeOpen(shut, 'luckyTide') && placeOpen(open, 'luckyTide') && placeOpen(shut, 'nines'));
  assert.equal(canSend(shut, 'cash', 'silt', ids(shut), 'luckyTide').ok, false);
  assert.equal(canSend(open, 'cash', 'silt', ids(open), 'luckyTide').ok, true);
  assert.equal(canSend(open, 'cash', 'silt', ids(open)).ok, false, 'the Silt itself has no streets to go down');
  assert.equal(canSend(open, 'cash', 'docks', ids(open), 'luckyTide').ok, false);
  assert.ok(aboard(send(open).expeditions.active[0]));
});

test('every save has a ship of its own, with each room known and one engine room and one ballroom', () => {
  const known = new Set(Object.values(SHIP_ROOMS).flat().map((r) => r.id)), seen = new Set(); let rare = 0;
  for (let seed = 1; seed <= 150; seed++) {
    const { rooms, count, well, cell } = shipOf(seed), all = Object.values(rooms);
    assert.ok(all.every((id) => known.has(id)));
    for (const id of ['engine', 'ball']) assert.equal(all.filter((x) => x === id).length, 1);
    for (let s = 0; s < 4; s++) for (let c = 0; c < COLS; c++) if (inShip(c, s)) assert.equal(!!rooms[cell(c, s)], !well(c, s), `${seed}: bay ${c} on deck ${s} is a room or a stairwell`);
    assert.ok(count >= 70 && count <= 76, `${count}`);
    rare += all.some((id) => SHIP_ROOMS.rare.some((r) => r.id === id)) ? 1 : 0; seen.add(JSON.stringify(rooms));
  }
  assert.equal(seen.size, 150); assert.ok(rare > 90 && rare < 135, `${rare} with a rare room`);
});

test('every way can be walked: always towards the bow, a deck at a time, only by the ship’s own stairs, and up to the open deck', () => {
  const turns = new Set();
  for (const [seed, e, days] of every()) {
    const st = { seed, luckyTide: newShip() }, { well } = shipOf(seed), where = `${seed} ${e.goal} ${e.tide}`;
    for (let d = 1; d <= days; d++) sail(st, e, d);
    const w = wayOf(seed, e, days, st.luckyTide.found, { out: true });
    assert.equal(w.stops.length, days + 2);
    w.stops.reduce((was, s) => { assert.equal(s.from, was); assert.ok(s.day === 0 || s.to > s.from, where); return s.to; }, w.stops[0].from);
    for (const c in w.stairs) assert.ok(well(Number(c), w.stairs[c].lo), `${where}: stairs only where the ship has them`);
    for (const s of w.stops.slice(1, days)) { const y = heightAt(w.points, s.to); assert.ok(Number.isInteger(y / DECK)); assert.ok(!well(Math.floor(s.to / BAY), -y / DECK), `${where}: nobody sleeps on the stairs`); }
    assert.equal(heightAt(w.points, (FORE + 1) * BAY + 130), -3 * DECK);
    assert.equal(w.stops.filter((s) => s.crossing).length, 3);
    for (const s of w.stops) if (s.crossing) turns.add(s.crossing.taken);
  }
  assert.deepEqual([...turns].sort(), ['down', 'on', 'up']);
});

test('the way behind them never moves, though what they have found would change their mind', () => {
  for (const [seed, e, days] of every(40)) {
    const st = { seed, luckyTide: newShip() }; let was = [[wayOf(seed, e, 0).stops[0].to, undefined]];
    for (let d = 1; d <= days; d++) {
      const ahead = wayOf(seed, e, d, st.luckyTide.found).stops[d];
      sail(st, e, d);
      const { stops } = wayOf(seed, e, d, st.luckyTide.found);
      assert.deepEqual([stops[d].from, stops[d].to, stops[d].crossing?.taken], [ahead.from, ahead.to, ahead.crossing?.taken]);
      assert.deepEqual(stops.map((s) => [s.to, s.crossing?.taken]).slice(0, d), was); was = stops.map((s) => [s.to, s.crossing?.taken]);
    }
  }
});

test('nobody is sent under water: at low water it stays below the chest, and high water shuts the holds until the bow', () => {
  let shut = 0;
  for (const [seed, e, days] of every()) {
    const st = { seed, luckyTide: newShip() }; for (let d = 1; d <= days; d++) sail(st, e, d);
    const { points, stops } = wayOf(seed, e, days, st.luckyTide.found);
    for (const s of stops.slice(1)) for (let x = Math.max(BAY, s.from); x <= s.to; x += 55) { const deep = heightAt(points, x) - (waterAt(e.tide, x) + x * Math.tan(3 * Math.PI / 180)); assert.ok(deep < 95, `${seed} ${e.goal} ${e.tide}: ${deep} deep at ${x}`); }
    if (e.tide === 'high' && !stops[stops.findIndex((s) => s.crossing)].crossing.options.some((o) => o.id === 'down')) shut += 1;
  }
  assert.equal(shut, 180);
});

test('rooms they come past stay found, the next journey adds to them, and crews left alone go where the tong has not been', () => {
  let more = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const st = { seed, luckyTide: newShip() }; const runs = [1, 2, 3, 4].map((n) => { const e = trip(`x${n}`, 'cash', n % 2 ? 'low' : 'high'); for (let d = 1; d <= 6; d++) sail(st, e, d); return shipSeen(st).found; });
    assert.ok(runs[0] >= 10 && runs[0] <= 24, `${runs}`); for (let i = 1; i < 4; i++) assert.ok(runs[i] >= runs[i - 1]);
    if (runs[3] >= 2 * runs[0]) more += 1;
    assert.match(Object.values(foundOf(st))[0], /^x1\|1$/, 'and it is kept who saw it first');
  }
  assert.ok(more >= 34, `${more} of 40 had seen twice as much after four journeys`);
});

test('at the stairs the player may say which way; said twice, it is left to them again', () => {
  let tried = 0;
  for (let seed = 1; seed <= 12; seed++) {
    let s = send(fresh(seed), { tide: 'low' }); const id = s.expeditions.active[0].id;
    while (expeditionById(s, id) && !shipCrossing(s, expeditionById(s, id))) s = advanceDay(s);
    const at = shipCrossing(s, expeditionById(s, id)); tried += 1;
    assert.equal(at.chosen, null);
    for (const o of at.options) {
      const told = chooseWay(s, id, o.id), again = chooseWay(told, id, o.id);
      assert.equal(shipCrossing(told, expeditionById(told, id)).chosen, o.id);
      assert.equal(shipCrossing(again, expeditionById(again, id)).chosen, null);
      const next = advanceDay(told), e = expeditionById(next, id);
      if (e) { assert.equal(e.turns[at.day], o.id); for (const q of pastOn(seed, wayOf(seed, e, at.day, foundOf(next)), at.day)) assert.ok(foundOf(next)[q]); }
    }
    assert.equal(chooseWay(s, id, 'sideways'), s);
  }
  assert.equal(tried, 12);
});

test('the tide is what was said, or as they find it, and changes nothing else about the journey', () => {
  const s = fresh(3), e = (x) => x.expeditions.active[0];
  assert.equal(tideOf(3, e(send(s, { tide: 'high' }))), 'high');
  assert.equal(e(send(s, { tide: 'soup' })).tide, undefined);
  const found = new Set(); for (let seed = 1; seed <= 20; seed++) found.add(tideOf(seed, { id: 'x1' })); assert.equal(found.size, 2);
  const [a, b] = ['low', 'high'].map((tide) => { const { tide: _, ...rest } = e(send(s, { tide })); return JSON.stringify(rest); }); assert.equal(a, b);
});

test('its log is about the people aboard, and their lines stay on the ship', () => {
  const names = DISTRICT_LINES.luckyTide.contacts.map((c) => c.name);
  for (let seed = 1; seed <= 10; seed++) assert.ok(names.includes(send(fresh(seed)).expeditions.active[0].facts.contact));
  assert.equal(DISTRICT_LINES.silt, undefined);
});

test('the plan offers it with its tides, and the journey’s page has the ship, the rooms seen and the choice', async () => {
  const app = await boot({ state: fresh(5) });
  app.click('nav', 'jobs').click('jobs-tab', 'expeditions').click('exp-open', 'cash').click('exp-district', 'luckyTide');
  assert.match(app.html(), /Nobody in your tong has been aboard yet/); assert.ok(!app.html().includes('wants a toll'));
  app.click('exp-tide', 'high'); assert.match(app.html(), /a boat takes your crew/);
  const s = advanceDay(send(fresh(5), { tide: 'high' })), id = s.expeditions.active[0].id, page = await boot({ state: s });
  page.click('nav', 'jobs').click('jobs-tab', 'expeditions').click('journey-open', id);
  assert.match(page.html(), /jny is-maze/); assert.match(page.html(), /went in at <b>high water/); assert.match(page.html(), /Which way should they go tomorrow/);
  page.click('journey-turn', `${id}|up`); assert.match(page.html(), /data-id="x1\|up" aria-pressed="true"/);
  const shut = await boot({ state: fresh(5, false) }); shut.click('nav', 'jobs').click('jobs-tab', 'expeditions').click('exp-open', 'cash'); assert.ok(!shut.html().includes('Lucky Tide'));
});
