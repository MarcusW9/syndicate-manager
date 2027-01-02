// The Lucky Tide's rooms worth finding (core/shipRooms.js, 2027-01-02): each special room gives its thing once, the bow opens as the boss is beaten, and every
// room of every ship can be seen in the end.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './nav-harness.js';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { copyState } from '../src/core/copy.js';
import { EXPEDITION_RESOLVER, closeExpedition, expeditionById, pullOutExpedition, sendExpedition } from '../src/core/expeditions.js';
import { BAY, BOW, DECK, foundOf, hasPlan, heightAt, newShip, openBow, sail, shipCrossing, shipOf, shipSeen, specialSeen, wayOf } from '../src/core/luckyTide.js';
import { findRoom, shipHome } from '../src/core/shipRooms.js';
import { GEAR } from '../src/data/gear.js';
import { BOW_TALK, SAFE_CASH, SPECIAL_ROOMS } from '../src/data/shipRooms.js';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const { importSave } = await import('../src/save/save.js');

const IDS = Object.keys(SPECIAL_ROOMS), LAST = [6, 8, 10];
const game = (seed = 1) => { const s = createNewGame({ seed, startCrew: 'fresh' }); s.siltProgress = 'open'; return s; };
const send = (s, more = {}) => sendExpedition(s, { goal: 'cash', district: 'silt', place: 'luckyTide', crewIds: s.crew.slice(0, 3).map((o) => o.id), ...more });
const trip = (s) => expeditionById(s, 'x1'), crewOf = (s) => trip(s).crewIds.map((id) => s.crew.find((o) => o.id === id));
const report = (s) => s.inbox.find((m) => m.timeline?.expedition);
/** A journey's days, without the rest of the game. */
const walk = (st, n) => { const last = LAST[(n + st.seed) % 3], e = { id: `x${n}`, place: 'luckyTide', fights: [{ day: last }], ...(st.luckyTide.wins ? { ladder: true } : {}) }, got = []; for (let d = 1; d <= last; d++) got.push(...sail(st, e, d)); return { e, got, last }; };

test('left to themselves and winning, a tong sees every room of every ship, and comes across each special room once', () => {
  const took = [], first = [];
  for (let seed = 1; seed <= 120; seed++) {
    const st = { seed, luckyTide: newShip() }, all = []; let n = 0;
    while (shipSeen(st).found < shipSeen(st).of && n < 40) { const { e, got } = walk(st, ++n); if (n === 1) first.push(got.length > 0); all.push(...got); openBow(st, e); }
    assert.equal(shipSeen(st).found, shipSeen(st).of, `ship ${seed}`);
    assert.deepEqual([...all].sort(), [...IDS].sort()); assert.ok(hasPlan(st)); took.push(n);
  }
  took.sort((a, b) => a - b); const share = first.filter(Boolean).length / first.length;
  assert.ok(took[60] >= 5 && took[60] <= 10, `half have seen it all in ${took[60]} journeys`); assert.ok(share > 0.4 && share < 0.75, `${share} find one on the first`);
});

test('without beating the boss the bow stays shut, and the five rooms can be found all the same', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const st = { seed, luckyTide: newShip() }; for (let n = 1; n <= 40; n++) walk(st, n);
    assert.equal(specialSeen(st).found, 5, `ship ${seed}`);
    for (const k of Object.keys(foundOf(st))) { const [c, d] = k.split(',').map(Number); assert.ok(!shipOf(seed).rooms[k] || c < 20 + d, `${k} is in the bow`); }
  }
});

test('each of the first three wins opens a deck of the bow and they go home along it; later ones go by the crane', () => {
  const st = { seed: 4, luckyTide: newShip() };
  for (let n = 1; n <= 4; n++) {
    const { e, last } = walk(st, n), was = shipSeen(st).found, deck = openBow(st, e), way = wayOf(4, e, last + 1, foundOf(st), { out: true }), stop = way.stops.at(-1);
    assert.equal(deck, BOW[n - 1] ?? null); assert.equal(way.stops.length, last + 2); assert.ok(stop.to > stop.from);
    if (deck == null) { assert.equal(way.bow, undefined); assert.equal(shipSeen(st).found, was); continue; }
    assert.ok(shipSeen(st).found >= was + 4);
    for (let x = stop.from; x <= stop.to; x += BAY / 2) { assert.ok(heightAt(way.points, x) === -deck * DECK); assert.ok(foundOf(st)[`${Math.floor(x / BAY)},${deck}`]); }
  }
  for (const t of Object.values(BOW_TALK)) assert.ok(t.length <= 90, t);
});

test('after the first win the boat can go a deck higher, at high water, and a journey already out is left as it was', () => {
  const s = game(2), before = send(s, { tide: 'high' }); assert.equal(shipCrossing(before, trip(before)), null);
  before.luckyTide.wins = 1; assert.equal(shipCrossing(before, trip(before)), null);
  s.luckyTide.wins = 1;
  const high = send(s, { tide: 'high' }), at = shipCrossing(high, trip(high));
  assert.equal(at.day, 1); assert.deepEqual(at.options.map((o) => o.id), ['on', 'up']);
  assert.equal(shipCrossing(send(s, { tide: 'low' }), trip(send(s, { tide: 'low' }))), null);
  const e = { ...trip(high), turns: { 1: 'up' } }, way = wayOf(2, e, 1); assert.equal(heightAt(way.points, way.stops[1].to), -2 * DECK);
});

test('what each room gives', () => {
  const base = send(game(3)), at = (id, prep = () => {}) => { const s = copyState(base); prep(s); const entry = findRoom(s, trip(s), 2, crewOf(s), id); assert.doesNotMatch(entry.text, /[{}]|undefined/); return s; };
  assert.ok(crewOf(at('birds', (s) => { for (const o of crewOf(s)) o.condition.fatigue = 70; })).every((o) => o.condition.fatigue === 0));
  const pil = (s) => crewOf(s).map((o) => o.stats.piloting), was = pil(base), now = pil(at('arcade')), best = was.indexOf(Math.max(...was));
  assert.deepEqual(now, was.map((v, i) => v + (i === best ? 1 : 0)));
  assert.deepEqual(pil(at('arcade', (s) => { for (const o of crewOf(s)) o.stats.piloting = 20; })), [20, 20, 20]);
  // Cash and gear come home even when they are driven off.
  for (const beaten of [false, true]) {
    const s = at('purser'), cash = s.cash, stash = s.stash.length; findRoom(s, trip(s), 2, crewOf(s), 'gold'); assert.equal(s.cash, cash, 'not until they are home');
    closeExpedition(s, trip(s), 'failed', { text: 'Home.', beaten });
    assert.equal(s.cash, cash + SAFE_CASH); assert.equal(s.stash.length, stash + 1);
    const it = s.stash.at(-1); assert.equal(it.tier, 'premium'); assert.notEqual(GEAR[it.type].slot, 'weapon'); assert.equal(it.perks.length, 2);
    assert.deepEqual(report(s).timeline.expedition.ship.rooms.map((r) => r.id), ['purser', 'gold']); assert.doesNotMatch(report(s).body, /[{}]|undefined/);
  }
});

test('every room seen earns the coat, once', () => {
  const s = send(game(5)), { rooms } = shipOf(s.seed), coats = (x) => x.stash.filter((i) => i.apex === 'tidecoat').length;
  const keys = Object.keys(rooms); for (const k of keys.slice(1)) s.luckyTide.found[k] = 'x0|1';
  shipHome(s, trip(s)); assert.equal(coats(s), 0, 'one room short');
  s.luckyTide.found[keys[0]] = 'x0|1'; shipHome(s, trip(s)); shipHome(s, trip(s)); assert.equal(coats(s), 1); assert.equal(s.luckyTide.coat, s.day);
});

test('in a whole game: a find is in the log that day, a win opens the bow, and the report shows the rooms and how much is left', async () => {
  let finds = 0, wins = 0, done = null;
  for (let seed = 1; seed <= 40 && !(finds > 5 && wins > 3 && done); seed++) {
    let s = game(seed); for (const o of s.crew) for (const k of Object.keys(o.stats)) o.stats[k] = Math.min(18, o.stats[k] + 4);
    s = send(s);
    while (trip(s) && !trip(s).waiting) { for (const m of s.inbox) m.blocking = false; s = advanceDay(s); }
    if (!trip(s)) continue;
    const e = trip(s), met = e.rooms ?? []; finds += met.length;
    for (const r of met) assert.equal(e.log.filter((l) => l.word === SPECIAL_ROOMS[r.id].name).length, 1);
    EXPEDITION_RESOLVER(s, s.inbox.find((m) => m.kind === 'expedition' && !m.resolved), 'auto');
    if (!trip(s)) { assert.equal(s.luckyTide.wins, 0); continue; }
    wins += 1; assert.equal(s.luckyTide.wins, 1); assert.equal(trip(s).bow, 2); assert.equal(trip(s).log.at(-1).word, 'New rooms');
    s = pullOutExpedition(s, 'x1'); const { ship } = report(s).timeline.expedition; assert.deepEqual([ship.found, ship.of], Object.values(shipSeen(s))); if (met.length) done = s;
  }
  assert.ok(finds > 5 && wins > 3 && done);
  const app = await boot({ state: done }); app.click('open-message', report(done).id);
  assert.match(app.html(), /shiprep__room/); assert.match(app.html(), /The ship so far/);
});

test('a save from before: a special room already walked past is there to find again, and nothing else is lost', async () => {
  const old = game(6), { rooms, special } = shipOf(6); old.version = 163; old.luckyTide = { found: Object.fromEntries(Object.keys(rooms).slice(0, 30).concat(special.captain).map((k) => [k, 'x1|2'])), asked: 3 };
  const had = Object.keys(old.luckyTide.found), s = await importSave({ text: async () => JSON.stringify(old) });
  assert.equal(s.version, SAVE_VERSION); assert.equal(s.luckyTide.wins, 0); assert.equal(s.luckyTide.asked, 3);
  assert.deepEqual(Object.keys(foundOf(s)).sort(), had.filter((k) => !Object.values(special).includes(k)).sort());
});
