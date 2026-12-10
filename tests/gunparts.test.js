// Rifles and sidearms built from parts (2026-12-10; owner: "Do the same parts idea for rifles and sidearms"). The frame stays; each slot
// is the frame's own piece or another, by the frame's odds; the dress is the Liners'. Looks only: a sidearm's numbers come from its frame.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import { rollLook, lookText, gunParts } from '../src/core/looks.js';
import { RIFLE_LOOKS, SIDEARM_LOOKS, RIFLE_PARTS, SIDEARM_PARTS, LINER_PARTS } from '../src/data/gearLooks.js';
import { gearArt } from '../src/ui/art.js';
import { sidearmStats } from '../src/core/gear.js';

const TYPES = { rifle: [RIFLE_LOOKS, RIFLE_PARTS], pistol: [SIDEARM_LOOKS, SIDEARM_PARTS] };

test('a rifle or sidearm rolls its parts by its frame\'s odds, the frame\'s own piece most often, from a seed of its own', () => {
  const s = createNewGame({ seed: 12 });
  for (const [type, [L, P]] of Object.entries(TYPES)) {
    let own = 0; let swapped = 0; let total = 0;
    for (let i = 0; i < 300; i++) {
      const { look } = rollLook(s, `${type}${i}`, i % 2 ? 'verified' : 'standard', type);
      const fam = P.families[look.frame];
      for (const slot of Object.keys(P.names)) {
        assert.ok(fam[slot][look.parts[slot]], `${type} ${look.frame} ${slot} ${look.parts[slot]}`);
        total += 1; if (look.parts[slot] === 'own') own += 1; else swapped += 1;
      }
      for (const d of look.parts.dress) assert.ok([...LINER_PARTS.dress, 'tape'].includes(d));
      assert.ok(L.frames[look.frame]);
    }
    assert.ok(own > total / 2, `${type}: the frame's own piece is the commonest (${own}/${total})`);
    assert.ok(swapped > 50, `${type}: plenty swapped (${swapped})`);
    assert.deepEqual(rollLook(s, 'same', 'verified', type), rollLook(s, 'same', 'verified', type));
  }
});

test('the sheet names the swapped parts and nothing for the frame\'s own', () => {
  const look = { frame: 'carbine', finish: 'street', parts: { optic: 'holo', muzzle: 'own', mag: 'drum', under: 'own', dress: ['hanzi'], hanzi: 2, readout: '12', nums: {} } };
  assert.equal(lookText({ type: 'rifle', look }), 'Carbine in gunmetal and old wood: a holo sight, a drum magazine, a 龍 decal');
  assert.equal(lookText({ type: 'rifle', look: { frame: 'carbine', finish: 'street' } }), 'Carbine in gunmetal and old wood', 'an owned gun with no parts reads as before');
});

test('every frame draws with every part and all the dress, and a gun with no parts draws as its frame always did', () => {
  for (const [type, [L, P]] of Object.entries(TYPES)) {
    const fins = Object.keys(L.finishes);
    let i = 0;
    for (const frame of Object.keys(L.frames)) for (const slot of Object.keys(P.names)) for (const choice of Object.keys(P.names[slot])) {
      i += 1;
      const look = { frame, finish: fins[i % fins.length], charm: null, glow: 'cyan' };
      look.parts = gunParts(type, look, makeRng(i));
      look.parts[slot] = choice;
      look.parts.dress = [...LINER_PARTS.dress, 'tape'];
      const art = gearArt({ uid: `${type}${i}`, type, tier: 'verified', look }, { width: 96 });
      assert.ok(!/NaN|undefined|null/.test(art), `${type} ${frame} ${slot} ${choice}`);
    }
    // All 'own' and no dress: the same drawing as no parts at all (an owned gun keeps its look).
    for (const frame of Object.keys(L.frames)) {
      const look = { frame, finish: fins[0], glow: 'cyan' };
      const allOwn = { ...look, parts: { ...Object.fromEntries(Object.keys(P.names).map((s) => [s, 'own'])), dress: [], hanzi: 0, readout: '00', nums: {} } };
      const strip = (svg) => svg.replace(/id="[^"]*"|url\(#[^)]*\)/g, '');
      assert.equal(strip(gearArt({ uid: 'a', type, tier: 'standard', look: allOwn }, { width: 96 })), strip(gearArt({ uid: 'a', type, tier: 'standard', look }, { width: 96 })), `${type} ${frame}`);
    }
  }
});

test('parts are looks only: a sidearm\'s numbers are its frame\'s whatever its parts', () => {
  const look = { frame: 'revolver', finish: 'blued' };
  const bare = sidearmStats({ type: 'pistol', tier: 'standard', look });
  for (let i = 0; i < 20; i++) {
    const parts = gunParts('pistol', look, makeRng(i));
    assert.deepEqual(sidearmStats({ type: 'pistol', tier: 'standard', look: { ...look, parts } }), bare);
  }
});
