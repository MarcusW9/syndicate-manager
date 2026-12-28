// A hall's building from the side, with its people (ui/sideview.js, ui/sideart.js; 2026-12-10). The layout is the building's
// floors and rooms as core/hallrooms.js has them (tests/hallrooms.test.js), who stands where read from each runner's state, and a
// raid's day the alarm. Markup and pure helpers only.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { syncHalls } from '../src/core/halls.js';
import { putRoom } from '../src/core/hallrooms.js';
import { sideLayout, hallLife, renderSideView, floorButton, slotName } from '../src/ui/sideview.js';
import { buildingPanel } from '../src/ui/hallinside.js';
import { SKINS, shopUnder } from '../src/ui/sideskins.js';
import { HALLS } from '../src/data/sites.js';
import { sideSpots, sideScene } from '../src/ui/sideart.js';

/** Old Town at level 2 (the Room and the Flat): a work board and a clinic on the Room's ground floor, two dorms of four above
 * them; a canteen on the Flat's ground floor and a dorm of four above it; 11 people. */
function hall({ beds = 4 } = {}) {
  const s = createNewGame({ seed: 11, startCrew: 'fresh' });
  s.cash = 400000;
  const h = s.halls[0]; h.level = 2; h.rooms = []; h.floors = {}; h.build = (h.build ?? []).filter((b) => b.slot);
  putRoom(h, 'workboard', 'room', 0); putRoom(h, 'clinic', 'room', 1);
  putRoom(h, 'dorm', 'room', 2, { beds, tier: 0 }); putRoom(h, 'dorm', 'room', 3, { beds: 4, tier: 0 });
  putRoom(h, 'canteen', 'flat', 0); putRoom(h, 'dorm', 'flat', 2, { beds: 4, tier: 0 });
  for (let i = 0; i < 6; i++) { const op = structuredClone(s.crew[i % 5]); op.id = `x${i}`; op.handle = `X${i}`; op.condition = { ...op.condition }; s.crew.push(op); }
  syncHalls(s);
  return s;
}

test('a building as floors of two, as core/hallrooms.js has them: its rooms and dorms, an empty room where nothing is built', () => {
  const s = hall();
  const room = sideLayout(s, 'oldTown', 'room');
  assert.deepEqual(room.floors.map((f) => f.map((x) => x.kind)), [['workboard', 'clinic'], ['dorm', 'dorm']]);
  assert.deepEqual(room.floors[1].map((d) => d.beds), [4, 4]);
  assert.equal(room.beds, 8);
  const flat = sideLayout(s, 'oldTown', 'flat');
  assert.deepEqual(flat.floors.map((f) => f.map((x) => x.kind)), [['canteen', 'spare'], ['dorm', 'spare']], 'the canteen on the ground floor, the dorm above with an empty room beside it');
  assert.equal(slotName(flat.floors[1][0]), 'Dorm 1');
  assert.equal(slotName(flat.floors[0][1]), 'Empty room');
  // a dorm's tier in the rules is 0-2; drawn 1-3, so Pods are the third look
  s.halls[0].rooms.find((r) => r.part === 'flat' && r.kind === 'dorm').tier = 2;
  const pods = sideLayout(s, 'oldTown', 'flat').floors[1][0];
  assert.equal(pods.tier, 3);
  assert.equal(slotName(pods), 'Dorm 1 · Pods');
  // a small dorm (three beds): a berth for each bed, no more
  const L = sideLayout(hall({ beds: 3 }), 'oldTown', 'room');
  assert.deepEqual(L.floors[1].map((d) => d.beds), [3, 4]);
  const sp = sideSpots(L.floors);
  assert.equal(Object.keys(sp).filter((k) => /:bed\d$/.test(k)).length, 7, 'a berth to lie on for each bed, no more');
});

test('a fitted-out dorm draws a capsule or pod a bed: four in a dorm of four, two and boxes in a dorm of two, berths only where drawn', () => {
  // owner, 2026-12-11: "Apparently here its 4 beds but clearly shows 6" (the side view's pods were three a stack)
  const count = (svg, fill) => (svg.match(new RegExp(`fill="url\\(#sv-${fill}\\)" rx=`, 'g')) ?? []).length;
  for (const [tier, fill] of [[3, 'shell'], [2, 'ply']]) {
    const four = sideScene([[{ kind: 'dorm', n: 1, beds: 4, tier }, { kind: 'spare', bay: 1 }]]);
    assert.equal(count(four.svg, fill), 4, `tier ${tier}: four, a bed each`);
    assert.doesNotMatch(four.svg, />BEDDING</, 'no boxes in a full dorm');
    const two = sideScene([[{ kind: 'dorm', n: 1, beds: 2, tier }, { kind: 'spare', bay: 1 }]]);
    assert.equal(count(two.svg, fill), 2, `tier ${tier}: two, and boxes where the next two go`);
    assert.match(two.svg, />BEDDING</);
    // the two who sleep there lie in the stack that is drawn (the left), one above the other
    const berths = Object.entries(two.spots).filter(([k]) => /:bed\d$/.test(k)).map(([, sp]) => sp.at);
    assert.equal(berths.length, 2);
    assert.equal(berths[0][0], berths[1][0], 'one stack');
    assert.ok(berths[0][0] < 750 / 2 + 110, 'the left stack');
  }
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
  assert.equal((scene.match(/data-action="room-pick"/g) ?? []).length, 4, 'every room a button: two rooms a floor, two floors');
  assert.doesNotMatch(scene + who, /undefined|NaN|\[object/);
  const living = s.crew.filter((o) => (o.hall ?? 'oldTown') === 'oldTown').length;
  assert.equal((who.match(/class="sv-who__b"/g) ?? []).length, living, 'everyone who lives here is listed, in this building or not');
});

test('building in the side view: every room a room-pick button (the side column is ui/hallinside.js buildingPanel); Add a floor over it builds it', () => {
  const s = hall();
  const { scene } = renderSideView(s, 'oldTown', 'flat', { pick: 1 });
  assert.match(scene, /data-action="room-pick" data-id="flat\|1" aria-pressed="true"/);
  assert.match(scene, /class="sv-pick"/);
  assert.match(scene, /aria-pressed="true"[^>]*>\+ Build a room/);
  // the button builds it (2026-12-11: it used to pick the floor, and the side column had a second Add a floor button); the price
  // on it, the floor's name and its two rooms in its label (2026-12-12)
  s.cash = 50000;
  assert.match(floorButton(s, 'oldTown', 'room'), /<button class="tx-btn sv-floor__b" data-action="floor-add" data-id="room" aria-label="Add a floor: third floor, two rooms, ¥20,000">\+ Add a floor · ¥20,000<\/button>/);
  assert.doesNotMatch(floorButton(s, 'oldTown', 'room'), /room-pick|disabled|tx-why/);
  // short of money: the button is off and says why
  s.cash = 100;
  assert.match(floorButton(s, 'oldTown', 'room'), /data-action="floor-add" data-id="room" aria-label="[^"]*" disabled>.*tx-why.*Needs ¥20,000/);
  s.halls[0].floors = { room: 3 };
  assert.match(floorButton(s, 'oldTown', 'room'), /as high as it goes/);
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

test('one room close up: a picked room fills the frame, with a way back out, and the clinic says who it heals', () => {
  const s = hall();
  Object.assign(s.crew[0].condition, { injury: 'serious', injuryDays: 5 });
  const whole = renderSideView(s, 'oldTown', 'room');
  assert.doesNotMatch(whole.scene, /is-in|class="sv-out"/);
  assert.match(whole.scene, /data-short="Clinic"/); assert.match(whole.scene, /data-short="Dorm 1"/);
  const { scene } = renderSideView(s, 'oldTown', 'room', { pick: 1 });
  assert.match(scene, /class="sv-wrap is-in" data-in="room\|1"/);
  assert.match(scene, /<button class="sv-out" data-action="room-pick" data-id="room\|1">‹ Whole building/, 'the same tap lets the room go');
  const panel = buildingPanel(s, 'oldTown', 'room', { slot: 1 });
  assert.match(panel, new RegExp(`Healing twice as fast: <b>${s.crew[0].handle}</b>`));
  const board = renderSideView(s, 'oldTown', 'room', { pick: 0 });
  assert.match(board.scene, /class="pf [^"]*is-else"/, 'nobody in another room can be tapped close up');
});

test('an empty room lists what can be built now first, then what can\'t and why; rooms the hall has are one line', () => {
  const s = hall(); // level 2: a work board, a clinic and a canteen built
  s.cash = 12500; // the stash and the lookout, not the den; the cyber doc needs level 3
  const html = buildingPanel(s, 'oldTown', 'flat', { slot: 1 });
  const names = [...html.matchAll(/<li class="hi-opt"><span><span class="tx-cap">([^<]+)/g)].map((m) => m[1]);
  assert.deepEqual(names, ['Stash', 'Lookout', 'Den', 'Cyber doc', 'Bunks'], 'the two extra bunks too (2026-12-28), here ¥2,500 short');
  assert.equal((html.match(/data-action="room-build"/g) ?? []).length, 2);
  assert.match(html, /Already in this hall: clinic, canteen, work board\./);
  assert.doesNotMatch(html, /already has/);
});

test('each district draws its halls in its own shell, every building of it: nothing left unfilled, every colour it names is there', () => {
  assert.deepEqual(Object.keys(SKINS).sort(), Object.keys(HALLS).sort(), 'a shell for every district with a hall');
  const seen = new Set();
  for (const district of Object.keys(HALLS)) for (const { id: part } of HALLS[district].parts.filter((p) => p.inside)) for (const n of [1, 3]) {
    const floors = Array.from({ length: n }, (_, f) => [{ kind: 'spare', bay: f * 2 }, { kind: 'spare', bay: f * 2 + 1 }]);
    const { svg, h, spots } = sideScene(floors, 'sv', { district, part });
    assert.doesNotMatch(svg, /undefined|NaN/, `${district} ${part}`);
    const ids = new Set([...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
    for (const [, id] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.has(id), `${district} ${part}: ${id}`);
    for (const [k, sp] of Object.entries(spots)) assert.ok(sp.at[1] <= h, `${district} ${part}: ${k} is in the picture`);
    seen.add(svg);
  }
  assert.equal(seen.size, Object.keys(HALLS).length * 3 * 2, 'no two buildings look the same');
});

test('the main building over a shop: its rooms start on the first floor, and a raid goes down the ladder to the street', () => {
  assert.deepEqual(['oldTown', 'nightMarket', 'basin', 'docks', 'heights'].map((district) => shopUnder({ district, part: 'room' })), [true, true, true, false, false]);
  assert.equal(shopUnder({ district: 'oldTown', part: 'flat' }), false, 'only the main building');
  const s = hall();
  assert.match(renderSideView(s, 'oldTown', 'room').scene, />1F<\/span>/); assert.doesNotMatch(renderSideView(s, 'oldTown', 'room').scene, />GF</);
  assert.match(renderSideView(s, 'oldTown', 'flat').scene, />GF</);
  const fl = [[{ kind: 'spare', bay: 0 }, { kind: 'spare', bay: 1 }]];
  const over = sideSpots(fl, { district: 'oldTown', part: 'room' }), plain = sideSpots(fl, { district: 'docks', part: 'room' });
  assert.ok(over.kerb.at[1] > over.drop.at[1]); assert.equal(plain.kerb, undefined);
  assert.equal(over.out0.at[1] - plain.out0.at[1], 250, 'the pavement is below the shop');
});

test('a raid\'s day: the shop under a main building is shut, its people gone; any other day they are there', () => {
  for (const district of ['oldTown', 'nightMarket', 'basin']) {
    const fl = [[{ kind: 'spare', bay: 0 }, { kind: 'spare', bay: 1 }]];
    const open = sideScene(fl, 'sv', { district, part: 'room' }).svg, shut = sideScene(fl, 'sv', { district, part: 'room', shut: true }).svg;
    assert.notEqual(open, shut, `${district}: the shutter is down`);
    assert.doesNotMatch(shut, /undefined|NaN/);
  }
});

test('the bunks in an empty room say where they go: a new dorm here, or the dorm with space, named', () => {
  const s = hall();
  assert.match(buildingPanel(s, 'oldTown', 'flat', { slot: 1 }), /Bunks<.*once per hall · a new dorm in this room<.*data-action="beds-add"/);
  s.halls[0].rooms.find((r) => r.part === 'flat' && r.kind === 'dorm').beds = 2;
  assert.match(buildingPanel(s, 'oldTown', 'flat', { slot: 1 }), /once per hall · added to the 2-bed dorm in the flat</);
  s.halls[0].extraBeds = true;
  assert.doesNotMatch(buildingPanel(s, 'oldTown', 'flat', { slot: 1 }), /beds-add/);
});
