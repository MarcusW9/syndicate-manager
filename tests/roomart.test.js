// The rooms' pictures in building mode (2026-12-09): ui/roomScenes.js draws them, ui/roomArt.js picks the baked image or
// loads the SVG, ui/hallinside.js puts one on each slot under its chip.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createNewGame } from '../src/core/state.js';
import { hallIn } from '../src/core/halls.js';
import { PIECES } from '../src/data/hallBuild.js';
import { ROOM_KEYS, roomScene, roomAlt } from '../src/ui/roomScenes.js';
import { roomKey, bakedRoom, roomArt, loadRooms } from '../src/ui/roomArt.js';
import { buildingBoard } from '../src/ui/hallinside.js';
import { buildingParts } from '../src/core/hallrooms.js';

test('every kind of room has a picture, and so does an empty slot; each draws cleanly and says what it shows', () => {
  for (const kind of Object.keys(PIECES).filter((k) => PIECES[k].kind === 'room')) assert.ok(ROOM_KEYS.includes(kind), `${kind} has a picture`);
  for (const key of ['empty', 'dorm-a-4', 'dorm-a-2', 'dorm-b-4', 'dorm-b-2', 'dorm-capsules-4', 'dorm-capsules-2', 'dorm-pods-4', 'dorm-pods-2']) assert.ok(ROOM_KEYS.includes(key), key);
  for (const key of ROOM_KEYS) {
    const svg = roomScene(key);
    assert.match(svg, /^<svg viewBox="0 0 620 340" /, key);
    assert.doesNotMatch(svg, /NaN|undefined/, key);
    assert.ok(roomAlt(key).length > 10, `${key} is described`);
    assert.match(svg, new RegExp(`aria-label="${roomAlt(key).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
  }
  assert.equal(roomScene('nothing'), '');
});

test('a slot shows its room: a dorm by its side of the floor and how many it sleeps, others by kind, a free slot the empty room', () => {
  assert.equal(roomKey(null, 3), 'empty');
  assert.equal(roomKey({ kind: 'dorm', beds: 4 }, 0), 'dorm-a-4');
  assert.equal(roomKey({ kind: 'dorm', beds: 2 }, 1), 'dorm-b-2');
  assert.equal(roomKey({ kind: 'dorm', beds: 3 }, 2), 'dorm-a-4', 'three beds is the second bunk half made up');
  assert.equal(roomKey({ kind: 'clinic' }, 1), 'clinic');
  assert.equal(roomKey({ kind: 'dorm', beds: 4, tier: 1 }, 1), 'dorm-capsules-4', 'a capsule dorm looks the same on either side');
  assert.equal(roomKey({ kind: 'dorm', beds: 2, tier: 2 }, 0), 'dorm-pods-2');
});

test('a baked room is an image with its description; without one, the SVG once it loads; the SVG is not in the main download', async () => {
  const img = bakedRoom('clinic', { './art/baked/room-clinic.webp': 'a/c.webp' }, { './art/baked/room-clinic.json': { alt: 'The clinic' } });
  assert.match(img, /^<img src="a\/c\.webp" width="620" height="340" alt="The clinic" loading="lazy"/);
  assert.equal(bakedRoom('clinic'), null, 'outside Vite nothing is baked');
  await loadRooms();
  assert.match(roomArt('clinic'), /^<svg /);
  const src = readFileSync(new URL('../src/ui/roomArt.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /^\s*(import|export)\b[^;]*from\s+['"]\.\/roomScenes\.js['"]/m, 'no static import of the scenes');
});

test('the building board puts a picture on every slot when given art, under the words; without art it is words only', () => {
  const s = createNewGame({ seed: 7 });
  const h = hallIn(s, 'oldTown');
  const part = buildingParts(h)[0].id;
  const plain = buildingBoard(s, 'oldTown', part, null);
  assert.doesNotMatch(plain, /hi-slot__art|has-art/);
  const seen = [];
  const drawn = buildingBoard(s, 'oldTown', part, null, { art: (key) => { seen.push(key); return `<i data-k="${key}"></i>`; } });
  assert.match(drawn, /class="hi-board has-art"/);
  const slots = (drawn.match(/class="hi-slot /g) ?? []).length;
  assert.equal(seen.length, slots, 'one picture a slot');
  assert.ok(seen.includes('dorm-a-4'), 'the first dorm, four beds');
  assert.match(drawn, /<span class="hi-slot__art" aria-hidden="true"><i data-k="dorm-a-4"><\/i><\/span><span class="hi-chip"><b>Dorm<\/b>/, 'the picture is decoration; the chip says it');
});

// The compound from above (2026-12-09): ui/compoundScenes.js draws each hall's, ui/compoundArt.js lays it under the plan.
import { COMPOUND_KEYS, compoundScene, lookOf, compoundAlt } from '../src/ui/compoundScenes.js';
import { compoundArtSvg, compoundPicture, loadCompounds } from '../src/ui/compoundArt.js';
import { planSvg } from '../src/ui/hallbuild.js';
import { HALLS } from '../src/data/sites.js';

test('every hall has a compound picture on its own plan, mirrored where its plan is, with its strips and colours', () => {
  assert.deepEqual([...COMPOUND_KEYS].sort(), ['basin', 'docks', 'heights', 'nightMarket', 'oldTown']);
  for (const d of COMPOUND_KEYS) {
    const svg = compoundScene(d);
    assert.match(svg, /^<svg viewBox="0 0 1440 1320" /, d);
    assert.doesNotMatch(svg, /NaN|undefined/, d);
    assert.ok(compoundAlt(d).startsWith('From above,'), d);
    assert.equal(svg.includes('scale(-1 1)'), lookOf(HALLS[d]).mirror, `${d} mirrored as its plan`);
  }
  assert.equal(lookOf(HALLS.docks).top, 'pier');
  assert.equal(lookOf(HALLS.oldTown).bottom, 'road');
  assert.equal(lookOf(HALLS.heights).bottom, 'yard');
  assert.equal(lookOf(HALLS.nightMarket).sign, '#ff5fae');
  assert.equal(compoundScene('silt'), '');
});

test('the compound plan is the picture under what isn\'t ours yet, the defences and the labels; the plain plan until it loads', async () => {
  const s = createNewGame({ seed: 7 });
  assert.equal(compoundArtSvg(s, 'oldTown', () => null), null, 'no picture yet: the caller draws the plain plan');
  const pic = '<image class="cp-pic"/>';
  const lvl1 = compoundArtSvg(s, 'oldTown', () => pic);
  assert.match(lvl1, /^<svg class="siteplan siteplan--art" viewBox="0 0 360 330"/);
  assert.ok(lvl1.includes(pic));
  assert.equal((lvl1.match(/class="cp-locked"/g) ?? []).length, 3, 'level 1: the flat, the yard and the back kitchen are not ours');
  assert.match(lvl1, /class="sp-label[^"]*"[^>]*>BACK ALLEY</);
  const up = structuredClone(s); hallIn(up, 'oldTown').level = 3;
  hallIn(up, 'oldTown').build = [{ piece: 'barricade', x: 4, y: 8, rot: 0 }];
  const lvl3 = compoundArtSvg(up, 'oldTown', () => pic);
  assert.equal((lvl3.match(/class="cp-locked"/g) ?? []).length, 1, 'level 3: only the back kitchen');
  assert.match(lvl3, /<g class="cp-built"><rect class="sp-cover"/, 'the barricade is drawn');
  // a mirrored hall shades the mirrored side: the Docks' flat is on the left
  const docks = compoundArtSvg(s, 'docks', () => pic);
  assert.match(docks, /class="cp-locked" x="26" y="92"/);
  assert.equal(compoundPicture('oldTown', { './art/baked/compound-oldTown.webp': 'a/o.webp' }, {}).includes('href="a/o.webp"'), true);
  await loadCompounds();
  assert.match(planSvg(s, 'oldTown', { compound: true }), /siteplan--art/, 'loaded: the picture');
  assert.doesNotMatch(planSvg(s, 'oldTown', { compound: true, art: false }), /siteplan--art/, 'art: false keeps the plain plan');
});

test('a dorm\'s panel says its tier and offers the next one up; its chip says it past bunks', async () => {
  const { buildingPanel, roomName } = await import('../src/ui/hallinside.js');
  const { dormsOf } = await import('../src/core/hallrooms.js');
  const s = createNewGame({ seed: 3, startCrew: 'fresh' });
  s.inbox = []; s.cash = 1e6;
  const hall = s.halls[0];
  const dorm = dormsOf(hall)[0];
  const pick = { part: dorm.part, slot: dorm.slot };
  let html = buildingPanel(s, hall.district, dorm.part, pick);
  assert.match(html, /Dorm · Bunks/);
  assert.match(html, /data-action="dorm-up" data-id="[^"]+">Fit capsules · ¥3,000/);
  dorm.tier = 2;
  html = buildingPanel(s, hall.district, dorm.part, pick);
  assert.match(html, /Dorm · Pods/);
  assert.doesNotMatch(html, /dorm-up/, 'nothing past pods');
  assert.equal(roomName(dorm), 'Dorm · Pods');
  assert.equal(roomName({ kind: 'dorm', tier: 0 }), 'Dorm');
});
