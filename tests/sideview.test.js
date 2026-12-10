// A hall's building from the side, with its people (ui/sideview.js, ui/sideart.js; 2026-12-10). The layout is the building's
// floors as core/hallfloors.js has them (tests/hallfloors.test.js), who stands where read from each runner's state, and a raid's
// day the alarm. Markup and pure helpers only.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { syncHalls } from '../src/core/halls.js';
import { placeRoom } from '../src/core/hallfloors.js';
import { sideLayout, hallLife, renderSideView, sideSheet, floorButton, slotName, DORM_BEDS } from '../src/ui/sideview.js';
import { sideSpots } from '../src/ui/sideart.js';

/** Old Town at level 2 (the Room and the Flat), 12 beds, a clinic and a work board in the Room, a canteen in the Flat, 11 people. */
function hall() {
  let s = createNewGame({ seed: 11, startCrew: 'fresh' });
  s.cash = 400000;
  const h = s.halls[0]; h.level = 2; h.beds = 12;
  s = placeRoom(s, 'oldTown', 'workboard', 'room', 0);
  s = placeRoom(s, 'oldTown', 'clinic', 'room', 1);
  s = placeRoom(s, 'oldTown', 'canteen', 'flat', 0);
  for (let i = 0; i < 6; i++) { const op = structuredClone(s.crew[i % 5]); op.id = `x${i}`; op.handle = `X${i}`; op.condition = { ...op.condition }; s.crew.push(op); }
  syncHalls(s);
  return s;
}

test('a building as floors of two: the ground floor\'s rooms, the beds as dorms of four above, an empty room where nothing is built', () => {
  const s = hall();
  const room = sideLayout(s, 'oldTown', 'room');
  assert.deepEqual(room.floors.map((f) => f.map((x) => x.kind)), [['workboard', 'clinic'], ['dorm', 'dorm']]);
  assert.deepEqual(room.floors[1].map((d) => d.beds), [4, 4]);
  assert.equal(room.beds, 8);
  const flat = sideLayout(s, 'oldTown', 'flat');
  assert.deepEqual(flat.floors.map((f) => f.map((x) => x.kind)), [['canteen', 'spare'], ['dorm', 'spare']], 'the canteen on the ground floor, the dorm above with a room beside it');
  assert.equal(slotName(flat.floors[1][0]), 'Dorm 1');
  assert.equal(slotName(flat.floors[0][1]), 'Empty room');
  // three beds: the Room's two dorms (its share is eight), the first with three made up, the second bare; a berth for each bed
  const s3 = hall(); s3.halls[0].beds = 3; s3.halls[0].build = []; syncHalls(s3);
  const L = sideLayout(s3, 'oldTown', 'room');
  assert.deepEqual(L.floors.flat().map((x) => x.kind), ['spare', 'spare', 'dorm', 'dorm']);
  assert.deepEqual(L.floors[1].map((d) => d.beds), [3, 0]);
  assert.ok(L.floors[1][0].beds <= DORM_BEDS);
  const sp = sideSpots(L.floors);
  assert.equal(Object.keys(sp).filter((k) => /:bed\d$/.test(k)).length, 3, 'a berth to lie on for each bed, no more');
});

test('who is where: the worst hurt in the Clinic, the next in their bunk, the worn out asleep, the away out, nobody on one spot twice', () => {
  const s = hall();
  const [a, b, c, d, e] = s.crew;
  Object.assign(a.condition, { injury: 'serious', injuryDays: 2 });
  Object.assign(b.condition, { injury: 'critical', injuryDays: 6 });
  Object.assign(c.condition, { fatigue: 90 });
  d.condition.awayUntil = s.day + 2;
  e.settlingDay = s.day;
  const life = hallLife(s, 'oldTown');
  assert.equal(life.at[b.id].state, 'hurt');
  assert.match(life.at[b.id].where, /^Clinic · critical injury · 6 days/, 'the worst takes the Clinic bed');
  assert.match(life.at[a.id].where, /^In their bunk · serious injury/);
  assert.equal(life.at[a.id].pose, 'lie');
  assert.equal(life.at[c.id].state, 'asleep');
  assert.ok(!life.at[d.id], 'away crews are not drawn');
  assert.ok(life.out.some((o) => o.op.id === d.id && /back day/.test(o.where)));
  assert.equal(life.at[e.id].state, 'settling');
  const spots = Object.values(life.at).map((x) => `${x.part}|${x.spot}`);
  assert.equal(new Set(spots).size, spots.length, 'one person a spot');
  for (const x of Object.values(life.at)) assert.ok(life.lay[x.part].spots[x.spot], `${x.spot} is a real place`);
  // the same day draws the same; it is read from state, never stored
  assert.deepEqual(hallLife(s, 'oldTown').at, life.at);
  assert.equal(JSON.stringify(s).includes('hallLife'), false);
});

test('the picture: a figure a person here, each a 44px tap target with a card that opens their page; the rest listed', () => {
  const s = hall();
  const { scene, who, here } = renderSideView(s, 'oldTown', 'room');
  assert.ok(here > 0);
  assert.equal((scene.match(/class="pf /g) ?? []).length, here);
  assert.equal((scene.match(/data-sv="pick"/g) ?? []).length, here);
  assert.equal((scene.match(/class="pf-card" hidden/g) ?? []).length, here, 'cards closed until tapped (no hover)');
  assert.match(scene, /data-action="open-op"/);
  assert.match(scene, /<svg class="sv-art" viewBox="0 0 1560 /);
  assert.match(scene, /Work board/); assert.match(scene, /Clinic/); assert.match(scene, /Dorm 1 · 4 beds/);
  assert.equal((scene.match(/data-action="side-room"/g) ?? []).length, 4, 'every room a button: two rooms a floor, two floors');
  assert.doesNotMatch(scene + who, /undefined|NaN|\[object/);
  const living = s.crew.filter((o) => (o.hall ?? 'oldTown') === 'oldTown').length;
  assert.equal((who.match(/class="sv-who__b"/g) ?? []).length, living, 'everyone who lives here is listed, in this building or not');
});

test('building in the side view: an empty room offers the rooms, a dorm its fit-out, a built room Remove; Add a floor under it', () => {
  const s = hall();
  const ui = { money: (n) => `¥${n}` };
  const flat = sideSheet(s, 'oldTown', 'flat', { pick: 1 }, ui);
  assert.match(flat, /An empty room/);
  assert.match(flat, /data-action="side-piece" data-id="den"/);
  assert.match(flat, /data-action="side-piece" data-id="canteen"[^>]*disabled/, 'one of each a hall: the canteen is built');
  const picked = sideSheet(s, 'oldTown', 'flat', { pick: 1, piece: 'den' }, ui);
  assert.match(picked, /data-action="side-place" >Build here · ¥14000/);
  const dorm = sideSheet(s, 'oldTown', 'room', { pick: 2 }, ui);
  assert.match(dorm, /Dorm 1 · Bunks/);
  assert.match(dorm, /data-action="side-dorm" data-id="room\|0" >Fit out: Capsules · ¥12000/);
  assert.match(sideSheet(s, 'oldTown', 'room', { pick: 1 }, ui), /data-action="build-remove"/);
  assert.equal(sideSheet(s, 'oldTown', 'room', { pick: null }, ui), '');
  assert.match(floorButton(s, 'oldTown', 'room', ui), /data-action="side-floor" data-id="room" >Add a floor · two rooms · ¥20000/);
  const { scene } = renderSideView(s, 'oldTown', 'flat', { pick: 1 });
  assert.match(scene, /class="sv-pick"/);
  assert.match(scene, /aria-pressed="true"[^>]*>\+ Build a room/);
});

test('a raid today: the alarm, everyone able in armour with their weapon heading out or to their post, the badly hurt left in bed', () => {
  const s = hall();
  const [hurt, ...rest] = s.crew;
  Object.assign(hurt.condition, { injury: 'critical', injuryDays: 5 });
  assert.equal(renderSideView(s, 'oldTown', 'room').raid, null, 'no raid, no alarm');
  s.raids = [{ id: 'raid-x', district: 'oldTown', by: 'police', warnedDay: s.day - 3, day: s.day + 1, answer: null, done: false, posts: {} }];
  assert.equal(renderSideView(s, 'oldTown', 'room').raid, null, 'warned for tomorrow: not yet');
  s.raids[0].day = s.day;
  const life = hallLife(s, 'oldTown');
  assert.ok(life.raid);
  assert.equal(life.at[hurt.id].state, 'hurt', 'the badly hurt stay in bed');
  const able = rest.filter((o) => (o.hall ?? 'oldTown') === 'oldTown' && !(o.condition.awayUntil > s.day));
  for (const o of able) { assert.equal(life.at[o.id].state, 'raid'); assert.match(life.at[o.id].spot, /^(out\d+|roof|window)$/); }
  const { scene, raid } = renderSideView(s, 'oldTown', 'room');
  assert.ok(raid);
  assert.match(scene, /sv-scene is-alarm/);
  assert.match(scene, /class="sv-banner" role="status"><b>Raid today/);
  assert.match(scene, /data-from="/, 'each sets off from their bunk');
  assert.match(scene, /class="pf-alert"/);
  s.raids[0].answer = 'paid';
  assert.equal(renderSideView(s, 'oldTown', 'room').raid, null, 'paid off: no alarm');
});
