// The hall art layer and the hall page's pieces (ui/hallart.js, ui/hallsprites.js; 2026-11-09): markup only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { expandHall } from '../src/core/halls.js';
import { PIECES } from '../src/data/hallBuild.js';
import { hallMap, waysIn } from '../src/core/hallbuild.js';
import { hallArtSvg, waysOverlay, hasHallArt } from '../src/ui/hallart.js';
import { SPRITE_IDS, SPRITE_SHEET } from '../src/ui/hallsprites.js';
import { planKey, raidWaysFor } from '../src/ui/hallbuild.js';

const tong = () => { const s = createNewGame({ seed: 3, startCrew: 'fresh' }); s.cash = 99999; return s; };

test('the sheet has a sprite for every piece and the bed, and the art is Old Town only', () => {
  for (const id of [...Object.keys(PIECES), 'bed']) assert.ok(SPRITE_IDS.includes(id), `a sprite for ${id}`);
  assert.match(SPRITE_SHEET, /<symbol id="hs-clinic"/);
  assert.ok(hasHallArt('oldTown'));
  assert.ok(!hasHallArt('docks'));
});

test('the art draws the plan on the same 360 × 330 box (the height of a compound), a shutter on each locked part, no beds (dorms are slots inside since save v117)', () => {
  const s = tong();
  const html = hallArtSvg(s, 'oldTown');
  assert.match(html, /viewBox="0 0 360 330"/);
  assert.equal((html.match(/class="ha-shutter"/g) ?? []).length, 3, 'flat, yard and back kitchen locked at level 1');
  assert.equal((html.match(/data-roof="/g) ?? []).length, 3, 'the compound is three rooftops');
  assert.equal((html.match(/data-piece="bed"/g) ?? []).length, 0, 'no beds on a roof');
  const room = hallArtSvg(s, 'oldTown', { inside: 'room' });
  assert.equal((room.match(/data-piece="bed"/g) ?? []).length, 0, 'rooms and beds are slots, drawn in the building\'s own view');
  assert.doesNotMatch(room, /viewBox="0 0 360 330"/, 'cropped to the building');
  const up = expandHall(s, 'oldTown');
  assert.equal((hallArtSvg(up, 'oldTown').match(/class="ha-shutter"/g) ?? []).length, 2);
});

test('a pending raid marks only the ways in the hall has opened, in red, and says who; none pending, nothing', () => {
  const s = tong();
  assert.equal(raidWaysFor(s, 'oldTown'), '');
  s.raids = [{ id: 'raid-oldTown-1', district: 'oldTown', by: 'police', warnedDay: 1, day: 4, answer: null, outcome: null, done: false, followed: null }];
  const one = raidWaysFor(s, 'oldTown');
  assert.equal((one.match(/class="rway__way"/g) ?? []).length, waysIn(hallMap('oldTown'), 1).length);
  assert.match(one, /THE POLICE · STREET/);
  assert.match(planKey(s, 'oldTown'), /Raiders&#39; way in|Raiders' way in/);
  assert.equal((waysOverlay(hallMap('oldTown'), 3, 'Police').match(/class="rway__way"/g) ?? []).length, 2, 'the yard gate opens at level 3');
  s.raids[0].answer = 'paid';
  assert.equal(raidWaysFor(s, 'oldTown'), '');
});

import { buildingsOf, compoundOverlay, planSvg } from '../src/ui/hallbuild.js';
import { buildRoom, hallMap as hm } from '../src/core/hallbuild.js';

test('the compound lists only the hall\'s own parts as buildings, with who sleeps in each and the rooms built', () => {
  let s = tong();
  const site = hm('oldTown');
  assert.deepEqual(buildingsOf(s, 'oldTown').map((b) => b.id), ['room'], 'level 1 holds the room only');
  const up = expandHall(s, 'oldTown');
  const names = buildingsOf(up, 'oldTown').map((b) => b.name);
  for (const n of names) assert.ok(site.parts.some((p) => p.name === n), `${n} is a part of the compound`);
  const [room] = buildingsOf(s, 'oldTown');
  assert.equal(room.who.length, s.crew.length, 'everyone sleeps in the one building there is');
  assert.deepEqual(room.rooms, []);
  s = buildRoom(s, 'oldTown', 'workboard', 'room', 2);
  assert.deepEqual(buildingsOf(s, 'oldTown')[0].rooms, ['Work board'], 'a room built in a slot');
  assert.ok(compoundOverlay(s, 'oldTown', {}).includes('data-action="hall-building"'));
  assert.doesNotMatch(planSvg(s, 'oldTown', { compound: true, art: false }), /sp-cot/, 'beds are not drawn on the compound');
});

import { boot } from './nav-harness.js';

test('on a phone a locked part can be tapped on the compound and shows its Expand', async () => {
  const app = await boot();
  app.click('hall-page', 'oldTown');
  assert.match(app.html(), /data-action="hall-tab" data-id="build"/, 'the hall page has its tabs (2026-11-21)');
  // Since 2026-12-09 (B of docs/mockups/2026-12-08-hall-page/) Status's building cards open a building too, so the check is on the plan itself.
  assert.doesNotMatch(app.html(), /class="bplan/, 'it opens on Status: the plan is only on Build');
  app.click('hall-tab', 'build');
  assert.match(app.html(), /data-action="hall-building" data-id="room"/, 'Build shows the compound');
  assert.match(app.html(), /data-action="build-part" data-id="flat"/, 'a locked part is tappable on a phone');
  app.click('build-part', 'flat');
  assert.match(app.html(), /bsheet/);
  assert.match(app.html(), /Expand: take/);
  // Since 2026-12-28 there is no Grow tab: Status's next building opens the same sheet, and Buy is by the rent there.
  assert.doesNotMatch(app.html(), /data-id="grow"/);
  app.click('hall-tab', 'overview');
  assert.match(app.html(), /class="hx-buy"/, 'Buy, by the rent');
  assert.match(app.html(), /class="hx-card is-locked is-next" data-action="build-part" data-id="flat"/);
  app.click('build-part', 'flat');
  assert.match(app.html(), /Expand: take/, 'Status leads to the sheet on Build');
  app.click('hall-building', 'room');
  assert.match(app.html(), /data-action="hall-compound"/, 'inside a building, Back is to the compound');
  app.click('hall-compound');
  assert.match(app.html(), /data-action="hall-building" data-id="room"/);
});
