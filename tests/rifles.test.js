// The two rifles (owner, 2026-12-10; docs/mockups/2026-12-10-two-rifles/, docs/BATTLES.md "Rifles inside"): the long rifle for the perch
// (type `rifle`, −3 up close inside) and the assault rifle inside (type `assault`, damage 4, −1 up close, two bag cells, no overwatch).
// The frame decides which: an assault rifle rolls the carbine and bullpup frames, a long rifle the rest. Save v119 (v112 on its branch) splits owned rifles.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { weaponOf } from '../src/core/battle.js';
import { kitsFor, cellsOf, makeItem } from '../src/core/gear.js';
import { rollLook, refreshArmoury } from '../src/core/looks.js';
import { GEAR } from '../src/data/gear.js';
import { ASSAULT_FRAMES } from '../src/data/gearLooks.js';
import { PERKS } from '../src/data/gearPerks.js';
import * as F from '../src/core/fight.js';
import { itemEffect, renderArmoury } from '../src/ui/gear.js';

const crewOf = () => createNewGame({ seed: 1 }).crew;
const holding = (op, ...types) => ({ ...op, gear: { armour: null, implants: [], bag: types.map((type, i) => ({ item: { uid: `w${i}`, type, tier: 'standard' }, x: 0, y: i })) } });

test('the two rifles: the long rifle keeps the perch, the assault rifle is the inside gun', () => {
  assert.equal(GEAR.rifle.name, 'Long rifle');
  assert.ok(GEAR.rifle.overwatch?.everyRound, 'the sniper every round');
  assert.equal(GEAR.rifle.closeRange, 3);
  const a = GEAR.assault;
  assert.equal(a.name, 'Assault rifle');
  assert.deepEqual([a.damage, a.aim, a.closeRange, a.price, a.slot], [4, 'marksmanship', 1, 1800, 'weapon']);
  assert.equal(a.overwatch, undefined, 'no overwatch');
  assert.equal(cellsOf('assault'), 2);
  assert.equal(cellsOf('rifle'), 3);
  const op = crewOf()[0];
  assert.deepEqual(kitsFor(holding(op, 'assault')), [], 'an assault rifle cannot take the perch');
  assert.deepEqual(kitsFor(holding(op, 'rifle')), ['rifle']);
  assert.match(itemEffect({ type: 'assault', tier: 'standard' }), /Marksmanship · damage 4 .* −1 up close · no overwatch/);
});

test('the weapon order: a sidearm, then the assault rifle, then the long rifle, then a bow', () => {
  const op = crewOf()[0];
  assert.equal(weaponOf(holding(op, 'rifle', 'assault')).name, 'Assault rifle');
  assert.equal(weaponOf(holding(op, 'assault', 'rifle')).name, 'Assault rifle');
  assert.equal(weaponOf(holding(op, 'assault', 'pistol')).name, 'Sidearm');
  assert.equal(weaponOf(holding(op, 'bow', 'assault')).name, 'Assault rifle');
  const r = F.runnerOf(holding(op, 'assault'), 'loud');
  assert.deepEqual([r.aim, r.closeRange, r.hit], ['marksmanship', 1, F.hitOf(4)]);
  assert.equal(F.runnerOf(holding(op, 'rifle'), 'loud').closeRange, 3);
});

test('the frame decides: assault rifles roll carbines and bullpups, long rifles the rest; both on the weekly shelf', () => {
  const s = createNewGame({ seed: 5 });
  for (let i = 0; i < 40; i++) {
    assert.ok(ASSAULT_FRAMES.includes(rollLook(s, `t|${i}`, 'standard', 'assault').look.frame));
    assert.ok(!ASSAULT_FRAMES.includes(rollLook(s, `t|${i}`, 'verified', 'rifle').look.frame));
  }
  refreshArmoury(s);
  assert.ok(s.armoury.offers.some((o) => o.type === 'assault'));
  assert.ok(s.armoury.offers.some((o) => o.type === 'rifle'));
  const item = makeItem(s, 'assault', 'standard');
  assert.ok(ASSAULT_FRAMES.includes(item.look.frame) && item.name);
  assert.ok(!PERKS.magazine.types.includes('assault') && !PERKS.suppressor.types.includes('assault'), 'no perch perks');
  assert.ok(PERKS.muffled.types.includes('assault'));
});

test('save v119: owned carbines and bullpups become assault rifles, except one on a perch mid-job; the rest stay long rifles', async () => {
  globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  const { importSave } = await import('../src/save/save.js');
  const old = createNewGame({ seed: 7 });
  old.version = 118;
  const rifle = (uid, frame) => ({ uid, type: 'rifle', tier: 'standard', look: { frame, finish: 'street', engraving: null, charm: null }, name: `Old ${uid}` });
  old.stash = [rifle('s1', 'carbine'), rifle('s2', 'marksman'), rifle('s3', 'bullpup')];
  const [a, b] = old.crew;
  a.gear.bag = [{ item: rifle('a1', 'carbine'), x: 0, y: 0 }];
  b.gear.bag = [{ item: rifle('b1', 'bullpup'), x: 0, y: 0 }];
  old.activeMission = { overwatch: { id: b.id, kit: 'rifle', left: 2 }, events: [] };
  old.armoury.offers.push({ oid: 'x', type: 'rifle', tier: 'standard', look: { frame: 'carbine', finish: 'street' }, name: 'Shelf Carbine' });
  const s = await importSave({ text: async () => JSON.stringify(old) });
  assert.equal(s.version, SAVE_VERSION);
  assert.deepEqual(s.stash.map((i) => i.type), ['assault', 'rifle', 'assault']);
  assert.equal(s.stash[0].name, 'Old s1', 'the name is kept');
  assert.equal(s.crew.find((o) => o.id === a.id).gear.bag[0].item.type, 'assault');
  assert.equal(s.crew.find((o) => o.id === b.id).gear.bag[0].item.type, 'rifle', 'on the perch: stays a long rifle');
  assert.equal(s.armoury.offers.find((o) => o.oid === 'x').type, 'assault');
});

test('the shop lists every gun on the weekly shelf, assault rifles too, in both looks', () => {
  const s = createNewGame({ seed: 1 });
  const offer = makeItem(s, 'assault', 'standard');
  s.armoury = { ...s.armoury, offers: [{ ...offer, id: 'offer-assault', price: 1800 }] };
  const ui = { esc: String, money: (n) => `¥${n}`, tab: 'shop' };
  for (const embedded of [false, true]) {
    const html = renderArmoury({ ...ui, embedded }, s);
    const shelf = html.split("This week's rifles")[1].split("This week's sidearms")[0];
    assert.doesNotMatch(shelf, /Sold out/, `the rifle shelf, ${embedded ? 'Tong tab' : 'plain'} look`);
  }
});
