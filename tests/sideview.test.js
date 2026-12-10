// A hall's building from the side, with its people (ui/sideview.js, ui/sideart.js; 2026-12-10). No rule of its own: the layout is
// read from what the grid has built and the beds, and who stands where from each runner's state. Markup and pure helpers only.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { syncHalls } from '../src/core/halls.js';
import { canPlace, placePiece, hallMap, partAt } from '../src/core/hallbuild.js';
import { sideLayout, hallLife, renderSideView, slotName, DORM_BEDS } from '../src/ui/sideview.js';
import { sideSpots } from '../src/ui/sideart.js';

/** Old Town at level 2 (the Room and the Flat), 12 beds, a clinic and a work board in the Room, a canteen in the Flat, 11 people. */
function hall() {
  let s = createNewGame({ seed: 11, startCrew: 'fresh' });
  s.cash = 400000;
  const h = s.halls[0]; h.level = 2; h.beds = 12;
  const site = hallMap('oldTown');
  const put = (piece, part) => {
    for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) for (const rot of [0, 1]) {
      if (partAt(site, x, y)?.id === part && canPlace(s, 'oldTown', piece, x, y, rot).ok) { s = placePiece(s, 'oldTown', piece, x, y, rot); return; }
    }
    throw new Error(`no room for ${piece}`);
  };
  put('clinic', 'room'); put('workboard', 'room'); put('canteen', 'flat');
  for (let i = 0; i < 6; i++) { const op = structuredClone(s.crew[i % 5]); op.id = `x${i}`; op.handle = `X${i}`; op.condition = { ...op.condition }; s.crew.push(op); }
  syncHalls(s);
  return s;
}

test('a building as floors of two: rooms near the street first, the beds as dorms of four, a spare room for an odd one out', () => {
  const s = hall();
  const room = sideLayout(s, 'oldTown', 'room');
  assert.deepEqual(room.floors.map((f) => f.map((x) => x.kind)), [['workboard', 'clinic'], ['dorm', 'dorm']]);
  assert.deepEqual(room.floors[1].map((d) => d.beds), [4, 4]);
  assert.equal(room.beds, 8);
  const flat = sideLayout(s, 'oldTown', 'flat');
  assert.deepEqual(flat.floors.map((f) => f.map((x) => x.kind)), [['dorm', 'canteen']], 'dorms below, the canteen above them');
  assert.equal(slotName(flat.floors[0][0]), 'Dorm 1');
  // three beds: one dorm, its fourth berth no bed; nothing built: one dorm and a spare room
  const s3 = hall(); s3.halls[0].beds = 3; s3.halls[0].build = []; syncHalls(s3);
  const L = sideLayout(s3, 'oldTown', 'room');
  assert.deepEqual(L.floors.flat().map((x) => x.kind), ['dorm', 'spare']);
  assert.ok(L.floors[0][0].beds <= DORM_BEDS);
  const sp = sideSpots(L.floors);
  assert.equal(Object.keys(sp).filter((k) => /:bed\d$/.test(k)).length, L.floors[0][0].beds, 'a berth to lie on for each bed, no more');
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
  assert.doesNotMatch(scene + who, /undefined|NaN|\[object/);
  const living = s.crew.filter((o) => (o.hall ?? 'oldTown') === 'oldTown').length;
  assert.equal((who.match(/class="sv-who__b"/g) ?? []).length, living, 'everyone who lives here is listed, in this building or not');
});
