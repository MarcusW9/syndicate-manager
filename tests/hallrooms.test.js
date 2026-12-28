// Building up a hall, slice 2a (DESIGN.md 2026-11-06): rooms, and what each does for whoever lives
// there: the clinic, the bunk room, the canteen, the stash and the lookout. Since save v117 (2026-12-09) rooms are slots
// on a building's floors and beds are dorms (core/hallrooms.js).

import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { advanceDay, podDays } from '../src/core/time.js';
import { syncHalls, hallIn, bedsOf, freeBeds, expandHall, sleepersOf } from '../src/core/halls.js';
import { PIECES, ROOM_EFFECT, ROOMS, DORM_TIERS } from '../src/data/hallBuild.js';
import { canBuildRoom, buildRoom, removeRoom, canRemoveRoom, canAddFloor, addFloor, canAddBeds, addBeds, hallSiteFor, canPlace, canUpgradeDorm, upgradeDorm } from '../src/core/hallbuild.js';
import { layBeds, buildingParts, freeSlots, slotCount, floorsOf, roomsFromFloor, dormsOf } from '../src/core/hallrooms.js';
import { withdrawCost, checkRaids } from '../src/core/raids.js';
import { RAID } from '../src/data/raids.js';
import { fightSpots } from '../src/core/fightspots.js';
import { setHeat } from '../src/core/heat.js';

const tong = (level = 3) => {
  const s = createNewGame({ seed: 5, startCrew: 'fresh' });
  s.inbox = [];
  const hall = { district: 'basin', rent: 1200, level, opened: 1, build: [], rooms: [], floors: {} };
  layBeds(hall, 2);
  s.halls.push(hall);
  syncHalls(s);
  s.cash = 1e6;
  return s;
};
/** The first empty slot in the Basin hall's buildings: [part, slot]. */
const firstSlot = (s) => { const h = hallIn(s, 'basin'); for (const p of buildingParts(h)) { const f = freeSlots(h, p.id); if (f.length) return [p.id, f[0]]; } return null; };
const build = (s, id) => { const at = firstSlot(s); assert.ok(at, `${id} has a slot`); const next = buildRoom(s, 'basin', id, ...at); assert.notEqual(next, s, `${id}: ${canBuildRoom(s, 'basin', id, ...at).reason}`); return next; };

test('rooms are slots on a building\'s floors (save v117): any room fills one, one of each a hall, some need a level', () => {
  let s = tong(1);
  const h = hallIn(s, 'basin');
  assert.deepEqual(buildingParts(h).map((p) => p.id), ['room'], 'level 1: the first building');
  assert.equal(slotCount(h, 'room'), ROOMS.floors.room[0] * ROOMS.perFloor);
  assert.deepEqual(dormsOf(h).map((r) => [r.part, r.slot, r.beds]), [['room', 0, 2]], 'its two beds are a small dorm on the ground floor');
  s = build(s, 'stash');
  assert.equal(s.cash, 1e6 - PIECES.stash.cost);
  assert.match(canBuildRoom(s, 'basin', 'stash', ...firstSlot(s)).reason, /already has a stash/);
  assert.match(canBuildRoom(s, 'basin', 'clinic', ...firstSlot(s)).reason, /Needs a level 2 hall/);
  assert.match(canBuildRoom(s, 'basin', 'lookout', 'room', 0).reason, /already there/);
  assert.match(canBuildRoom(s, 'basin', 'lookout', 'flat', 0).reason, /Not one of our buildings/);
  assert.match(canPlace(s, 'basin', 'lookout', 1, 4).reason, /Rooms go in a building/, 'never on the plan\'s squares');
  const id = hallIn(s, 'basin').rooms.find((r) => r.kind === 'stash').id;
  s = removeRoom(s, 'basin', id);
  assert.equal(s.cash, 1e6 - PIECES.stash.cost + Math.round(PIECES.stash.cost / 2), 'half back');
  assert.match(canRemoveRoom(s, 'basin', dormsOf(hallIn(s, 'basin'))[0].id).reason, /dorm stays/);
});

test('a building takes floors up to its most: two more rooms each, no rent', () => {
  let s = tong(1);
  const n = floorsOf(hallIn(s, 'basin'), 'room');
  const rent = s.rent;
  s = addFloor(s, 'basin', 'room');
  assert.equal(floorsOf(hallIn(s, 'basin'), 'room'), n + 1);
  assert.equal(s.cash, 1e6 - ROOMS.floorCost);
  assert.equal(s.rent, rent);
  while (canAddFloor(s, 'basin', 'room').ok) s = addFloor(s, 'basin', 'room');
  assert.equal(floorsOf(hallIn(s, 'basin'), 'room'), ROOMS.floors.room[1]);
  assert.match(canAddFloor(s, 'basin', 'room').reason, /high as it goes/);
});

test('a room isn\'t cover: a raid\'s fight spots are the same with one', () => {
  const s0 = tong();
  const s = build(s0, 'canteen');
  const bare = fightSpots(hallSiteFor(s0, 'basin'), 'inside', { crew: 6, guards: 4 });
  const built = fightSpots(hallSiteFor(s, 'basin'), 'inside', { crew: 6, guards: 4 });
  assert.deepEqual(built.crew.map((x) => x.cover), bare.crew.map((x) => x.cover));
  assert.deepEqual(built.guards.map((x) => x.cover), bare.guards.map((x) => x.cover));
});

test('beds are dorms: each Expand brings two (a dorm in the building taken, or a small one made up to four); the bunks two more, once', () => {
  let s = createNewGame({ seed: 5, startCrew: 'fresh' });
  s.cash = 1e6;
  const ot = () => hallIn(s, 'oldTown');
  assert.deepEqual(dormsOf(ot()).map((r) => [r.part, r.beds]), [['room', 4], ['room', 4]], 'Old Town\'s eight: two dorms');
  s = expandHall(s, 'oldTown');
  assert.deepEqual(dormsOf(ot()).map((r) => [r.part, r.beds]), [['room', 4], ['room', 4], ['flat', 2]], 'the flat comes with a dorm');
  s = expandHall(s, 'oldTown');
  assert.deepEqual(dormsOf(ot()).map((r) => [r.part, r.beds]), [['room', 4], ['room', 4], ['flat', 4]], 'the yard\'s two make the flat\'s up');
  const cap = s.rosterCap;
  s = addBeds(s, 'oldTown');
  assert.equal(bedsOf(ot()), 14);
  assert.equal(s.rosterCap, cap + ROOMS.extraBeds);
  assert.match(canAddBeds(s, 'oldTown').reason, /has its extra bunks/);
  assert.match(canAddBeds(tong(1), 'basin').reason, /level 2/);
});

test('who sleeps where: the residents fill the dorms in order, and the free beds are what is left', () => {
  let s = tong();
  for (const o of s.crew.slice(0, 2)) o.hall = 'basin';
  const h = hallIn(s, 'basin');
  assert.equal(freeBeds(s, 'basin'), 0);
  assert.deepEqual([...sleepersOf(s, h).values()].map((w) => w.length), [2]);
});

test('an old hall\'s beds and rooms become slots (save v117): its beds as dorms by building, the bunk room the extra bunks, each room in its building', () => {
  const hall = { district: 'oldTown', beds: 12, rent: 1500, level: 3, build: [{ piece: 'clinic', x: 1, y: 3, day: 4 }, { piece: 'bunks', x: 7, y: 3 }, { piece: 'canteen', x: 7, y: 4 }, { piece: 'barricade', x: 3, y: 8 }] };
  const partOf = (b) => (b.x < 5 ? 'room' : 'flat');
  roomsFromFloor(hall, (id) => id === 'bunks' || PIECES[id]?.kind === 'room', partOf);
  assert.equal(hall.beds, undefined);
  assert.equal(dormsOf(hall).reduce((n, r) => n + r.beds, 0), 14, 'twelve and the bunk room\'s two');
  assert.equal(hall.extraBeds, true);
  assert.deepEqual(hall.rooms.filter((r) => r.kind !== 'dorm').map((r) => [r.kind, r.part]), [['clinic', 'room'], ['canteen', 'flat']]);
  assert.deepEqual(hall.build.map((b) => b.piece), ['barricade'], 'defences stay on the plan');
});

test('the clinic heals twice as fast, only for whoever lives there and only while they\'re home', () => {
  let s = build(tong(), 'clinic');
  const [here, away, elsewhere] = s.crew;
  here.hall = 'basin'; away.hall = 'basin'; elsewhere.hall = 'oldTown';
  for (const o of [here, away, elsewhere]) { o.condition.injury = 'wounded'; o.condition.injuryDays = 6; }
  away.condition.awayUntil = s.day + 5;
  s = advanceDay(s);
  const by = (id) => s.crew.find((o) => o.id === id).condition.injuryDays;
  assert.equal(by(here.id), 6 - ROOM_EFFECT.clinicHeal);
  assert.equal(by(away.id), 5, 'out on a job: the usual day');
  assert.equal(by(elsewhere.id), 5, 'another hall: the usual day');
});

test('a dorm goes up a tier at a time, Bunks to Capsules to Pods, paid for; the beds stay the same', () => {
  let s = tong();
  const dorm = () => dormsOf(hallIn(s, 'basin'))[0];
  assert.equal(dorm().tier ?? 0, 0, 'bunks to start');
  s.cash = DORM_TIERS[1].cost - 1;
  assert.equal(canUpgradeDorm(s, 'basin', dorm().id).ok, false, 'needs the cash');
  assert.equal(upgradeDorm(s, 'basin', dorm().id), s);
  s.cash = 1e6;
  assert.equal(canUpgradeDorm(s, 'basin', 'nope').ok, false, 'only a dorm');
  const beds = dorm().beds;
  s = upgradeDorm(s, 'basin', dorm().id);
  assert.equal(dorm().tier, 1);
  assert.equal(s.cash, 1e6 - DORM_TIERS[1].cost);
  s = upgradeDorm(s, 'basin', dorm().id);
  assert.equal(dorm().tier, 2);
  assert.equal(s.cash, 1e6 - DORM_TIERS[1].cost - DORM_TIERS[2].cost);
  assert.equal(dorm().beds, beds, 'same beds');
  const top = canUpgradeDorm(s, 'basin', dorm().id);
  assert.equal(top.ok, false);
  assert.equal(top.next, undefined, 'pods are the top');
  assert.equal(upgradeDorm(s, 'basin', dorm().id), s);
});

test('capsules rest a quarter faster and heal an eighth faster, pods half again and a quarter: only for who sleeps there, only at home', () => {
  let s = tong();
  const [here, away, elsewhere] = s.crew;
  here.hall = 'basin'; away.hall = 'basin'; elsewhere.hall = 'oldTown';
  away.condition.awayUntil = s.day + 20;
  const id = dormsOf(hallIn(s, 'basin'))[0].id;
  const fat = (st, o) => st.crew.find((x) => x.id === o.id).condition.fatigue;
  for (const o of [here, away, elsewhere]) o.condition.fatigue = 40;
  s = upgradeDorm(s, 'basin', id);
  const caps = advanceDay(s);
  assert.equal(fat(caps, here), 40 - 10, 'capsules: 8 x 1.25');
  assert.equal(fat(caps, away), 32, 'away: no bed of ours tonight');
  assert.equal(fat(caps, elsewhere), 32, 'another hall\'s bunks');
  // capsules heal an eighth faster (owner, 2026-12-10): one extra day in eight, at home only
  let c = s;
  for (const o of c.crew.filter((x) => [here.id, away.id].includes(x.id))) { o.condition.injury = 'wounded'; o.condition.injuryDays = 20; }
  for (let d = 0; d < 8; d++) c = advanceDay(c);
  assert.equal(c.crew.find((x) => x.id === here.id).condition.injuryDays, 20 - 9, 'eight days and one more');
  assert.equal(c.crew.find((x) => x.id === away.id).condition.injuryDays, 12, 'away: the usual');
  s = upgradeDorm(s, 'basin', id);
  // upgradeDorm hands back a copy: set the new state's crew
  for (const o of s.crew.filter((x) => [here.id, away.id, elsewhere.id].includes(x.id))) { o.condition.fatigue = 40; o.condition.injury = 'wounded'; o.condition.injuryDays = 20; }
  assert.equal(fat(advanceDay(s), here), 40 - 12, 'pods: 8 x 1.5');
  for (let d = 0; d < 4; d++) s = advanceDay(s);
  const inj = (o) => s.crew.find((x) => x.id === o.id).condition.injuryDays;
  assert.equal(inj(here), 20 - 5, 'four days and a quarter more: one extra day in four');
  assert.equal(inj(away), 16);
  assert.equal(inj(elsewhere), 16);
});

test('a share of a day is paid in whole days on a fixed rhythm', () => {
  const days = (rate, n) => Array.from({ length: n }, (_, i) => podDays(rate, i + 1)).join('');
  assert.equal(days(0.25, 8), '00010001');
  assert.equal(days(0.5, 4), '0101');
  assert.equal(days(0, 4), '0000');
});

test('the canteen: fatigue goes faster at home', () => {
  let s = build(tong(), 'canteen');
  const [here, other] = s.crew;
  here.hall = 'basin'; other.hall = 'oldTown';
  here.condition.fatigue = 40; other.condition.fatigue = 40;
  s = advanceDay(s);
  assert.equal(s.crew.find((o) => o.id === here.id).condition.fatigue, 40 - ROOM_EFFECT.canteenRest);
  assert.equal(s.crew.find((o) => o.id === other.id).condition.fatigue, 32);
});

test('the stash: walking out loses half; the lookout: a raid is warned a day sooner', () => {
  let s = tong();
  const before = withdrawCost(s, 'basin').kept;
  s = build(s, 'stash');
  assert.equal(withdrawCost(s, 'basin').kept, Math.round(before * ROOM_EFFECT.stashKeeps));
  s = build(s, 'lookout');
  s.crew[0].hall = 'basin';
  let warned = null;
  for (let i = 0; i < 80 && !warned; i++) {
    setHeat(s, 'basin', 9);
    s = advanceDay(s);
    warned = (s.raids ?? []).find((r) => r.district === 'basin');
  }
  assert.ok(warned, 'a raid was warned');
  assert.equal(warned.day - warned.warnedDay, ROOM_EFFECT.lookoutWarn);
  assert.equal(RAID.warnDays, 3, 'without a lookout, three days');
  assert.equal(typeof checkRaids, 'function');
});

test('the den: whoever lives there asks a little less at renewal (as 10 more jobs together, still capped)', async () => {
  const { renewalAsk } = await import('../src/core/renewals.js');
  const { marketWage } = await import('../src/core/pricing.js');
  let s = build(tong(), 'den');
  const { denJobs } = await import('../src/core/renewals.js');
  const op = s.crew[0];
  for (const k of Object.keys(op.stats)) op.stats[k] = 16;
  op.jobsWithCrew = 3;
  op.wage = Math.round(marketWage(op) * 0.2);
  op.hall = 'basin';
  assert.equal(denJobs(s, op), ROOM_EFFECT.denJobs);
  op.hall = 'oldTown';
  const without = renewalAsk(op, s);
  op.hall = 'basin';
  const withDen = renewalAsk(op, s);
  assert.ok(withDen < without, `${withDen} < ${without}`);
  op.jobsWithCrew = 40;
  const capped = renewalAsk(op, s);
  op.hall = 'oldTown';
  assert.equal(renewalAsk(op, s), capped, 'past the cap, the den adds nothing');
});

test('the cyber doc: one in the whole tong, level 3; implants cost a quarter less while it stands', async () => {
  const { buyPrice, priceOf, buyGear } = await import('../src/core/gear.js');
  assert.match(canBuildRoom(tong(2), 'basin', 'cyberdoc', 'room', 1).reason, /level 3/);
  let s = build(tong(3), 'cyberdoc');
  const ot = s.halls.find((h) => h.district === 'oldTown');
  ot.level = 3;
  assert.match(canBuildRoom(s, 'oldTown', 'cyberdoc', 'flat', 1).reason, /tong already has a cyber doc/);
  assert.equal(buyPrice(s, 'reflex'), Math.round((priceOf('reflex') * ROOM_EFFECT.docShare) / 50) * 50);
  assert.equal(buyPrice(s, 'rifle'), priceOf('rifle'), 'only implants');
  const cash = s.cash;
  s = buyGear(s, 'reflex');
  assert.equal(s.cash, cash - buyPrice(s, 'reflex'));
  assert.equal(buyPrice(tong(), 'reflex'), priceOf('reflex'), 'no doc, the full price');
});

test('the two extra bunks start their dorm in the room they were bought in; a small dorm is filled first', () => {
  let s = createNewGame({ seed: 5, startCrew: 'fresh' });
  s.cash = 1e6;
  const h = s.halls[0]; h.level = 2; h.rooms = []; h.floors = {};
  layBeds(h, 4); syncHalls(s); // one full dorm
  const at = { part: 'flat', slot: 3 };
  const next = addBeds(s, 'oldTown', at);
  assert.deepEqual(dormsOf(hallIn(next, 'oldTown')).map((r) => [r.part, r.slot, r.beds]), [['room', 0, 4], ['flat', 3, 2]]);
  assert.equal(next.cash, 1e6 - ROOMS.extraCost, 'the same price');
  s.halls[0].rooms.find((r) => r.kind === 'dorm').beds = 2;
  assert.deepEqual(dormsOf(hallIn(addBeds(s, 'oldTown', at), 'oldTown')).map((r) => [r.part, r.beds]), [['room', 4]], 'the small dorm takes them');
});
