// A compound's buildings as floors of rooms (core/hallfloors.js; owner, 2026-12-10: "rooms as slots on floors in the rules", picks
// "Buy floors, beds as now" and "Rest, then rest + heal"). Rooms go in a building's free rooms; the ground floor first, then the
// dorms (four beds each, as many as the building's share of beds needs), then rooms; Add a floor buys two more rooms at a climbing
// price, up to four floors; a dorm can be fitted out as Capsules, then Pods; the save upgrades every room into a slot.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { syncHalls, hallIn, bedsOf, expandHall } from '../src/core/halls.js';
import { FLOORS, DORM_TIERS, PIECES, ROOM_EFFECT } from '../src/data/hallBuild.js';
import { hallSiteFor, removePiece, builtCells, floorUsed } from '../src/core/hallbuild.js';
import { buildingOf, buildingsIn, canPlaceRoom, placeRoom, canAddFloor, addFloor, floorCost, canUpgradeDorm, upgradeDorm, sleepersIn, dormFitOuts } from '../src/core/hallfloors.js';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { importSave } = await import('../src/save/save.js');

/** A new game: Old Town at level 1 (the Room, eight beds: two dorms), cash to spare, nobody away. */
const fresh = (level = 1) => {
  const s = createNewGame({ seed: 7, startCrew: 'fresh' });
  s.inbox = []; s.cash = 1e6;
  hallIn(s, 'oldTown').level = level;
  for (const o of s.crew) o.hall = 'oldTown';
  syncHalls(s);
  return s;
};
const kinds = (b) => b.rooms.map((r) => (r.kind === 'dorm' ? `dorm${r.dorm}` : r.built?.piece ?? '-'));

test('a building: the ground floor for rooms, its dorms above (four beds each, for its share of beds), then rooms', () => {
  const s = fresh();
  const b = buildingOf(hallIn(s, 'oldTown'), 'room');
  assert.equal(b.beds, 8);
  assert.equal(b.dorms, 2);
  assert.equal(b.base, 2);
  assert.equal(b.floors, 2);
  assert.deepEqual(kinds(b), ['-', '-', 'dorm0', 'dorm1']);
  assert.deepEqual(b.rooms.filter((r) => r.kind === 'dorm').map((r) => r.beds), [4, 4]);
  // a building with fewer beds than its share still has its dorms: the rest bare, filled by Expand
  hallIn(s, 'oldTown').beds = 5; syncHalls(s);
  assert.deepEqual(buildingOf(hallIn(s, 'oldTown'), 'room').rooms.filter((r) => r.kind === 'dorm').map((r) => r.beds), [4, 1]);
  assert.equal(buildingOf(hallIn(s, 'oldTown'), 'flat'), null, 'the Flat is not held at level 1');
  assert.deepEqual(buildingsIn(hallIn(fresh(2), 'oldTown')).map((x) => x.part), ['room', 'flat']);
});

test('rooms go in free rooms: never a dorm, one of each a hall, the level they need, paid for; off the squares and out of a raid', () => {
  let s = fresh(2);
  assert.match(canPlaceRoom(s, 'oldTown', 'stash', 'room', 2).reason, /dorm/);
  assert.match(canPlaceRoom(s, 'oldTown', 'stash', 'room', 9).reason, /No such room/);
  assert.match(canPlaceRoom(s, 'oldTown', 'barricade', 'room', 0).reason, /No such hall or room/);
  s = placeRoom(s, 'oldTown', 'clinic', 'room', 0);
  assert.equal(s.cash, 1e6 - PIECES.clinic.cost);
  assert.match(canPlaceRoom(s, 'oldTown', 'stash', 'room', 0).reason, /Clinic is there/);
  assert.match(canPlaceRoom(s, 'oldTown', 'clinic', 'flat', 0).reason, /already has a clinic/);
  assert.match(canPlaceRoom(fresh(1), 'oldTown', 'clinic', 'room', 0).reason, /level 2/);
  const poor = fresh(2); poor.cash = 100;
  assert.match(canPlaceRoom(poor, 'oldTown', 'stash', 'room', 0).reason, /Needs/);
  const shut = fresh(2); hallIn(shut, 'oldTown').shutUntil = shut.day + 3;
  assert.match(canPlaceRoom(shut, 'oldTown', 'stash', 'room', 0).reason, /shut/);
  const room = hallIn(s, 'oldTown').build.find((b) => b.piece === 'clinic');
  assert.deepEqual([room.part, room.bay, room.x, room.y], ['room', 0, undefined, undefined]);
  assert.equal(builtCells(hallIn(s, 'oldTown')).size, 0, 'no squares taken');
  assert.equal(floorUsed(hallIn(s, 'oldTown')), 0);
  assert.deepEqual(hallSiteFor(s, 'oldTown').shapes, hallSiteFor(fresh(2), 'oldTown').shapes, 'a raid is fought round the buildings, as before');
  // the bunk room: two more beds, and its sleepers are in it
  s = placeRoom(s, 'oldTown', 'bunks', 'flat', 0);
  assert.equal(bedsOf(hallIn(s, 'oldTown')), hallIn(s, 'oldTown').beds + ROOM_EFFECT.bunkBeds);
  // removing gives half back, as on the squares
  const cash = s.cash;
  s = removePiece(s, 'oldTown', room.id);
  assert.equal(s.cash, cash + Math.round(PIECES.clinic.cost / 2));
  assert.equal(buildingOf(hallIn(s, 'oldTown'), 'room').rooms[0].built, null);
});

test('Add a floor: two more rooms, the price climbing with every floor the hall buys, never past four floors', () => {
  let s = fresh(2);
  assert.equal(floorCost(hallIn(s, 'oldTown')), FLOORS.costs[0]);
  s = addFloor(s, 'oldTown', 'room');
  assert.equal(s.cash, 1e6 - FLOORS.costs[0]);
  const b = buildingOf(hallIn(s, 'oldTown'), 'room');
  assert.equal(b.floors, 3);
  assert.deepEqual(kinds(b), ['-', '-', 'dorm0', 'dorm1', '-', '-']);
  assert.equal(canPlaceRoom(s, 'oldTown', 'stash', 'room', 5).ok, true);
  assert.equal(canAddFloor(s, 'oldTown', 'flat').cost, FLOORS.costs[1], 'the hall\'s second floor costs more, in any building');
  s = addFloor(s, 'oldTown', 'flat');
  s = addFloor(s, 'oldTown', 'room');
  assert.equal(s.cash, 1e6 - FLOORS.costs[0] - FLOORS.costs[1] - FLOORS.costs[2]);
  assert.equal(buildingOf(hallIn(s, 'oldTown'), 'room').floors, FLOORS.max);
  assert.match(canAddFloor(s, 'oldTown', 'room').reason, /as tall as it goes/);
  assert.equal(addFloor(s, 'oldTown', 'room'), s);
  assert.equal(canAddFloor(s, 'oldTown', 'flat').cost, FLOORS.costs.at(-1), 'and the top price from then on');
  const poor = fresh(); poor.cash = 10;
  assert.match(canAddFloor(poor, 'oldTown', 'room').reason, /Needs/);
});

test('a room is never lost: one a dorm grows into moves up to the next free room', () => {
  let s = fresh(2);
  hallIn(s, 'oldTown').beds = 12; syncHalls(s);
  s = addFloor(s, 'oldTown', 'room');
  s = placeRoom(s, 'oldTown', 'stash', 'room', 4); // the Room: ground floor, dorms 0 and 1, then the stash
  assert.deepEqual(kinds(buildingOf(hallIn(s, 'oldTown'), 'room')), ['-', '-', 'dorm0', 'dorm1', 'stash', '-']);
  s = placeRoom(placeRoom(placeRoom(s, 'oldTown', 'workboard', 'room', 0), 'oldTown', 'lookout', 'room', 1), 'oldTown', 'canteen', 'room', 5);
  // an old save with beds past the parts' shares: they go in the Room, and a third dorm takes the stash's room. The dorm's floor
  // comes with its beds (the floors a building starts with grow with its dorms), and the stash moves to the first free room
  hallIn(s, 'oldTown').beds = 14; syncHalls(s);
  const room = buildingOf(hallIn(s, 'oldTown'), 'room');
  assert.equal(room.beds, 10);
  assert.equal(room.floors, 4);
  assert.deepEqual(kinds(room), ['workboard', 'lookout', 'dorm0', 'dorm1', 'dorm2', 'canteen', 'stash', '-']);
});

test('dorm fit-outs: Bunks, then Capsules, then Pods (a level 3 hall), each paid for, one dorm at a time', () => {
  let s = fresh(2);
  const [, caps, pods] = DORM_TIERS;
  assert.equal(canUpgradeDorm(s, 'oldTown', 'room', 0).next.name, 'Capsules');
  s = upgradeDorm(s, 'oldTown', 'room', 0);
  assert.equal(s.cash, 1e6 - caps.cost);
  assert.deepEqual(hallIn(s, 'oldTown').dorms, { room: [2] });
  assert.equal(buildingOf(hallIn(s, 'oldTown'), 'room').rooms[3].tier, 1, 'the other dorm is still Bunks');
  assert.match(canUpgradeDorm(s, 'oldTown', 'room', 0).reason, /level 3/);
  hallIn(s, 'oldTown').level = 3;
  s = upgradeDorm(s, 'oldTown', 'room', 0);
  assert.equal(s.cash, 1e6 - caps.cost - pods.cost);
  assert.match(canUpgradeDorm(s, 'oldTown', 'room', 0).reason, /Already Pods/);
  assert.match(canUpgradeDorm(s, 'oldTown', 'room', 7).reason, /No such dorm/);
  assert.equal(buildingOf(hallIn(s, 'oldTown'), 'room').rooms[2].beds, FLOORS.dormBeds, 'a dorm still sleeps four');
});

test('who sleeps where: the residents take the beds in order, four a dorm; past the hall\'s own beds, the Bunk room', () => {
  let s = fresh(2);
  hallIn(s, 'oldTown').beds = 5; syncHalls(s);
  s = placeRoom(s, 'oldTown', 'bunks', 'flat', 0);
  for (let i = 0; i < 2; i++) { const op = structuredClone(s.crew[0]); op.id = `b${i}`; s.crew.push(op); }
  const n = s.crew.length;
  const sleep = sleepersIn(s, 'oldTown');
  const where = s.crew.map((o) => sleep[o.id]);
  assert.deepEqual(where.slice(0, 4).map((x) => [x.part, x.dorm, x.berth]), [['room', 0, 0], ['room', 0, 1], ['room', 0, 2], ['room', 0, 3]]);
  assert.deepEqual([where[4].part, where[4].dorm, where[4].berth], ['room', 1, 0]);
  if (n > 5) assert.equal(where[5].bunks, true);
});

test('Capsules: 3 more fatigue shed a day at home; Pods: 6 more, and an injury heals a day more every other day', () => {
  let s = fresh(3);
  s = upgradeDorm(upgradeDorm(s, 'oldTown', 'room', 0), 'oldTown', 'room', 0); // dorm 0: Pods
  s = upgradeDorm(s, 'oldTown', 'room', 1); // dorm 1: Capsules
  const sleep = sleepersIn(s, 'oldTown');
  const inPods = s.crew.find((o) => sleep[o.id]?.dorm === 0);
  const inCaps = s.crew.find((o) => sleep[o.id]?.dorm === 1);
  assert.ok(inPods && inCaps, 'someone in each');
  assert.deepEqual(Object.keys(dormFitOuts(s)).sort(), s.crew.filter((o) => sleep[o.id]?.dorm != null).map((o) => o.id).sort());
  assert.deepEqual(dormFitOuts(fresh(3)), {}, 'all Bunks: nothing');
  for (const o of [inPods, inCaps]) { o.condition.fatigue = 50; o.condition.injury = 'wounded'; o.condition.injuryDays = 10; }
  let healed = 0;
  for (let d = 0; d < 4; d++) {
    const before = s.crew.find((o) => o.id === inPods.id).condition.injuryDays;
    s = advanceDay(s);
    healed += before - s.crew.find((o) => o.id === inPods.id).condition.injuryDays;
    if (d === 0) {
      assert.equal(s.crew.find((o) => o.id === inPods.id).condition.fatigue, 50 - 8 - DORM_TIERS[2].rest);
      assert.equal(s.crew.find((o) => o.id === inCaps.id).condition.fatigue, 50 - 8 - DORM_TIERS[1].rest);
    }
  }
  assert.equal(healed, 4 + 2, 'four days: a day each, and two more from the Pods');
  assert.equal(s.crew.find((o) => o.id === inCaps.id).condition.injuryDays, 6, 'Capsules don\'t heal');
  // away: no help
  const t = fresh(3);
  const u = upgradeDorm(t, 'oldTown', 'room', 0);
  const op = u.crew.find((o) => sleepersIn(u, 'oldTown')[o.id]?.dorm === 0);
  op.condition.fatigue = 50; op.condition.awayUntil = u.day + 5;
  assert.equal(advanceDay(u).crew.find((o) => o.id === op.id).condition.fatigue, 42, 'out on a job: the usual');
});

test('save v113: every room built keeps going, in a room of the building it stood in, with the floors it needs free', async () => {
  const s = fresh(2);
  const h = hallIn(s, 'oldTown');
  // as a v112 save had them: rooms on squares in the Room (x 1-4, y 3-6) and the Flat (x 7-10)
  h.build = [
    { id: 'oldTown-1', piece: 'den', x: 1, y: 3, rot: 0, day: 3 },
    { id: 'oldTown-2', piece: 'clinic', x: 3, y: 5, rot: 0, day: 4 },
    { id: 'oldTown-3', piece: 'stash', x: 1, y: 5, rot: 0, day: 5 },
    { id: 'oldTown-4', piece: 'canteen', x: 7, y: 3, rot: 1, day: 6 },
    { id: 'oldTown-5', piece: 'barricade', x: 4, y: 8, rot: 0, day: 7 },
  ];
  delete h.floors; delete h.dorms;
  s.version = 112;
  const loaded = await importSave({ text: async () => JSON.stringify(s) });
  assert.equal(loaded.version, SAVE_VERSION);
  const L = hallIn(loaded, 'oldTown');
  const room = buildingOf(L, 'room');
  assert.deepEqual(kinds(room), ['clinic', 'stash', 'dorm0', 'dorm1', 'den', '-'], 'the clinic and stash on the ground floor, the den up a floor');
  assert.deepEqual(L.floors, { room: 1 }, 'one floor given for it');
  assert.deepEqual(kinds(buildingOf(L, 'flat')), ['canteen', '-', 'dorm0', '-']);
  const bar = L.build.find((b) => b.piece === 'barricade');
  assert.deepEqual([bar.x, bar.y, bar.bay], [4, 8, undefined], 'a defence stays on its square');
  assert.deepEqual(L.dorms, {});
  assert.equal(loaded.cash, s.cash, 'nothing paid or charged');
});

test('a new game\'s hall carries its floors and dorms; Expand keeps them', () => {
  let s = fresh(1);
  assert.deepEqual([hallIn(s, 'oldTown').floors, hallIn(s, 'oldTown').dorms], [{}, {}]);
  s = expandHall(s, 'oldTown');
  assert.equal(buildingsIn(hallIn(s, 'oldTown')).length, 2);
});
