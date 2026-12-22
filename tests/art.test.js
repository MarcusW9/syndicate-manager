// Portraits: drawn from stable features, so a face never changes, and the wall shows
// the same face the crew knew. Run with: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { faceOf, portrait, cultureOf, stateOf, jossIcon } from '../src/ui/art.js';
import { foeFace } from '../src/ui/fightsides.js';
import { UNIFORMED, POLICE_LOOKS, policeLook } from '../src/ui/foeart.js';

const crew = () => createNewGame({ seed: 50, startCrew: 'fresh' }).crew;
const withoutIds = (svg) => svg.replace(/pf\d+/g, 'pf');

test('battle portraits use machine art, with a distinct Hound map silhouette', () => {
  for (const [kind, art] of [['drone', 'android-portrait'], ['gunDrone', 'gun-drone-portrait']]) {
    const foe = { kind, n: 1 };
    const map = foeFace(4, foe, 16, { map: true });
    const card = foeFace(4, foe, 34);
    assert.ok(map.includes(art) && card.includes(art));
    assert.match(map, /width="16" height="16"/);
    assert.match(card, /width="34" height="34"/);
    assert.equal(map.replace(/16" height="16/, '34" height="34').replace(/mp\d+/g, 'mp'), card.replace(/mp\d+/g, 'mp'));
  }
  const hound = { kind: 'houndDrone', n: 2 };
  assert.match(foeFace(4, hound, 13, { map: true }), /hound-map-marker/);
  assert.match(foeFace(4, hound, 34), /hound-head--patrol/);
  assert.doesNotMatch(foeFace(4, hound, 34), /hound-map-marker/);
});

test('the swarm and a kind with no uniform keep the plain enemy-strip art', () => {
  for (const kind of ['swarmDrone', 'someKind']) {
    const id = 'foe-4-2';
    assert.equal(withoutIds(foeFace(4, { kind, n: 2 }, 34)), withoutIds(portrait({ id, name: `${kind} 2`, age: 44 }, { size: 34 })));
  }
});

// Faction portraits (owner, 2026-12-10: "if we fight police their portraits look no different to other characters"; ui/foeart.js).
test('human enemies wear their side\'s uniform over a face of their own, the same every render', () => {
  const plainFace = (kind) => withoutIds(portrait({ id: 'foe-4-2', name: `${kind} 2`, age: 44 }, { size: 34 }));
  const looks = new Set();
  for (const kind of UNIFORMED) {
    const a = withoutIds(foeFace(4, { kind, n: 2 }, 34));
    assert.notEqual(a, plainFace(kind), `${kind} wears a uniform`);
    assert.equal(a, withoutIds(foeFace(4, { kind, n: 2 }, 34)), `${kind}: one face per unit, forever`);
    assert.notEqual(a, withoutIds(foeFace(4, { kind, n: 3 }, 34)), `${kind}: two units are two people`);
    assert.match(a, /width="34" height="34"/);
    looks.add(withoutIds(foeFace(9, { kind, n: 1 }, 34)));
  }
  assert.equal(looks.size, UNIFORMED.length, 'every side looks different');

  assert.match(foeFace(4, { kind: 'riotPolice', n: 1 }, 34), /警察/, 'the riot shield says police');
  // A runner never wears one: the crew's portraits are untouched by the outfit hook.
  const [op] = crew();
  assert.equal(withoutIds(portrait(op, { size: 48 })), withoutIds(portrait(op, { size: 48, outfit: null })));
});

// Police variety in looks (owner, 2026-12-10: "a bit too much like real ones", then two reference pictures: "a variety of cops like this").
test('police officers come as patrol, tactical or faceless, one per unit and kept, each with the city\'s kit', () => {
  const seen = {};
  for (let seed = 1; seed <= 20; seed++) for (let n = 1; n <= 6; n++) {
    const look = policeLook(`foe-${seed}-${n}`);
    assert.ok(POLICE_LOOKS.includes(look));
    seen[look] = (seen[look] ?? 0) + 1;
    const svg = foeFace(seed, { kind: 'police', n }, 34);
    assert.equal(withoutIds(svg), withoutIds(foeFace(seed, { kind: 'police', n }, 34)), 'one look per officer, forever');
    assert.match(svg, /#ff3d5f/, 'red light on every officer');
    if (look === 'patrol') {
      assert.match(svg, /#7df9ff[\s\S]*#3d7bff/, 'the cap\'s LED band and its blue end light');
      assert.match(svg, /stroke="#7df9ff" stroke-width="0\.4"\/>|r="0\.4" fill="#7df9ff"/, 'an eyepiece or a jaw mic');
    }
    if (look === 'tactical') {
      assert.match(svg, /cop-tactical/, 'goggles and respirator'); assert.match(svg, />POLICE</, 'the POLICE patch');
      assert.equal((svg.match(/fill="#05070a" stroke="(#7df9ff|#ff3d5f|#3d7bff)"/g) ?? []).length, 3, 'three cameras on the brow guard');
    }
    if (look === 'faceless') {
      assert.match(svg, /cop-faceless[\s\S]*#3d7bff[\s\S]*#ff3d5f/, 'the helmet\'s blue and red light bars');
      const shell = svg.match(/class="cop-faceless"><path d="([^"]+)"/)?.[1] ?? '';
      assert.ok(shell && !/[CQAS]/.test(shell), 'the faceless helmet\'s outline is straight planes, not a round shell (owner, 2026-12-10)');
    }
  }
  for (const look of POLICE_LOOKS) assert.ok(seen[look] >= 10, `${look} turns up (${seen[look]} of 120)`);
  assert.ok(seen.patrol > seen.faceless, 'the patrol officer is the common one');
});

test('the police spotter is a machine portrait in police livery, on the map too', () => {
  const spotter = { kind: 'policeDrone', n: 1 };
  assert.match(foeFace(4, spotter, 34), /spotter-portrait/);
  assert.match(foeFace(4, spotter, 16, { map: true }), /spotter-portrait/);
  assert.match(foeFace(4, spotter, 34), /#ff3d5f[\s\S]*#3d7bff/, 'the red and blue light bar');
});

test('Joss uses the lantern for all four badge moods, without the portrait glow', () => {
  const moods = ['neutral', 'happy', 'worried', 'smug'];
  const badges = moods.map((mood) => jossIcon({ mood, size: 32 }));
  assert.equal(new Set(badges).size, moods.length);
  for (const [i, badge] of badges.entries()) {
    assert.equal(badge, jossIcon({ variant: 'lantern', mood: moods[i], size: 32 }));
    assert.match(badge, /width="32" height="32" aria-hidden="true"/);
    assert.doesNotMatch(badge, /radialGradient/);
  }
});

test('large lantern portraits reference their own glow and paper gradients', () => {
  const first = jossIcon({ size: 104 });
  const second = jossIcon({ size: 104 });
  const ids = [...first.matchAll(/<radialGradient id="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(ids.length, 2);
  for (const id of ids) {
    assert.ok(first.includes(`fill="url(#${id})"`));
    assert.ok(!second.includes(`id="${id}"`));
  }
});

test('a face never changes between renders or games', () => {
  const [a] = crew();
  const [b] = crew();
  assert.deepEqual(faceOf(a), faceOf(b));
  assert.equal(withoutIds(portrait(a)), withoutIds(portrait(b)));
});

test('the wall shows the face they had in life', () => {
  for (const op of crew()) {
    op.age = 52; // old enough for grey hair to be possible
    const entry = { id: op.id, name: op.name, handle: op.handle, role: op.role, color: op.color, age: op.age, day: 9, cause: 'Died of wounds' };
    assert.deepEqual(faceOf(entry), faceOf(op));
  }
});

test('culture comes from the surname, including two-word surnames', () => {
  assert.equal(cultureOf('Paolo dela Cruz'), 'filipino');
  assert.equal(cultureOf('Kelvin Chan'), 'hk');
  assert.equal(cultureOf('Nobody'), null);
});

test('a v13 save upgrades to v14', async () => {
  globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  const { importSave } = await import('../src/save/save.js');
  const v13 = createNewGame({ seed: 51 });
  v13.version = 13;
  v13.memorial = [{ id: 'x', name: 'Old Hand', handle: 'Old', role: 'driver', day: 3, cause: 'Died of wounds' }];
  const loaded = await importSave({ text: async () => JSON.stringify(v13) });
  assert.equal(loaded.version, SAVE_VERSION);
  assert.ok(portrait(loaded.memorial[0]).startsWith('<svg'), 'an entry without age still draws');
});

test('expressions follow condition, never chance', () => {
  const op = crew()[0];
  const at = (c) => stateOf({ ...op, condition: { ...op.condition, ...c } }).expression;
  assert.equal(at({ morale: 65, neuralLoad: 0, burnout: 0 }), 'neutral');
  assert.equal(at({ morale: 85 }), 'smirk');
  assert.equal(at({ morale: 25 }), 'stressed');
  assert.equal(at({ neuralLoad: 71 }), 'dead', "neural load's danger zone, as the game warns");
  assert.equal(at({ neuralLoad: 70, morale: 65 }), 'neutral');
  assert.equal(at({ burnout: 60, morale: 85 }), 'dead', 'burnout wins over a good mood');
});

test('a visor never hides a cyber-eye lens', () => {
  for (let seed = 1; seed < 200; seed++) {
    for (const op of createNewGame({ seed, startCrew: 'fresh' }).crew) {
      const f = faceOf(op);
      assert.ok(!(f.visor && f.chrome === 'cybereye'));
    }
  }
});

// Gear added 2026-10-25 (masks, conical hats, half-chrome faces, monks, facial hair).
const sample = (n = 4000) => Array.from({ length: n }, (_, i) => {
  const name = ['Kelvin Chan', 'Ivy Wong', 'Arjun Singh', 'Amara Mensah', 'Joy Santos', 'Lena Novak'][i % 6];
  return { op: { id: `g${i}`, name, age: 20 + (i % 40) }, f: faceOf({ id: `g${i}`, name, age: 20 + (i % 40) }) };
});

test('every new look turns up, and the rules between them hold', () => {
  const seen = new Set();
  for (const { f } of sample()) {
    for (const k of ['headwear', 'mask', 'monk', 'facialHair']) if (f[k]) seen.add(`${k}:${f[k]}`);
    if (f.halfFace) seen.add('halfFace');
    if (f.monk) {
      assert.equal(f.hair, 'bald', 'monks shave their heads');
      assert.ok(!f.earring && !f.facialHair && !f.splitDye);
      assert.ok(f.headwear === null || f.headwear === 'douli', 'a monk only wears the woven hat');
      if (f.monk === 'shaolin') assert.ok(!f.headwear && !f.mask && !f.glasses && !f.visor && !f.halfFace, 'a Shaolin monk shows the whole face');
    }
    if (f.halfFace) assert.ok(f.chrome === 'half' && !f.visor && !f.glasses, 'the half-chrome face is the chrome');
    if (['goggles', 'faceplate'].includes(f.mask)) assert.ok(!f.visor && !f.glasses, 'a full mask replaces glasses and visors');
  }
  for (const k of ['headwear:jingasa', 'headwear:neonhat', 'headwear:douli', 'mask:respirator', 'mask:jawplate', 'mask:grille', 'mask:goggles', 'mask:faceplate', 'halfFace',
    'monk:grey', 'monk:ochre', 'monk:cyber', 'monk:shaolin', 'facialHair:pencil', 'facialHair:goatee', 'facialHair:droop', 'facialHair:soul', 'facialHair:beard']) {
    assert.ok(seen.has(k), `${k} never appears`);
  }
});

test('monks lean Hong Kong but anyone can be one', () => {
  const s = sample(12000);
  const rate = (pick) => { const xs = s.filter(pick); return xs.filter(({ f }) => f.monk).length / xs.length; };
  const hk = rate(({ op }) => cultureOf(op.name) === 'hk');
  const other = rate(({ op }) => cultureOf(op.name) !== 'hk');
  assert.ok(hk > other * 2, `hk ${hk} vs others ${other}`);
  assert.ok(other > 0, 'other cultures can be monks too');
});

test("an LED mask grille shows the mood the mouth would have", () => {
  const { op } = sample().find(({ f }) => f.mask === 'grille');
  const at = (c) => withoutIds(portrait({ ...op, condition: { fatigue: 0, morale: 60, neuralLoad: 0, burnout: 0, injury: 'healthy', ...c } }));
  assert.notEqual(at({ morale: 20 }), at({}), 'stressed differs from neutral');
  assert.notEqual(at({ morale: 90 }), at({}), 'smirk differs from neutral');
});

test('a faceplate shows harm as a crack, and its eyes glow with neural load', () => {
  const { op } = sample().find(({ f }) => f.mask === 'faceplate');
  const at = (c) => withoutIds(portrait({ ...op, condition: { fatigue: 0, morale: 60, neuralLoad: 0, burnout: 0, injury: 'healthy', ...c } }));
  assert.notEqual(at({ injury: 'serious' }), at({}), 'hurt differs from healthy');
  assert.notEqual(at({ neuralLoad: 85 }), at({}), 'load shows in the eye slits');
});

// --- gear on portraits and as items (2026-10-28) ----------------------------------------------
import { gearArt, hasGearArt, lightOf } from '../src/ui/art.js';

test('a rifle carried shows on the portrait, the same every time; nothing else changes the face', () => {
  const op = { id: 'g7', name: 'Mei Chan', age: 24, condition: { fatigue: 0, morale: 60, neuralLoad: 0, burnout: 0, injury: 'healthy' } };
  const bare = withoutIds(portrait(op));
  const empty = { weapon: null, armour: null, tool: null, implant: null };
  assert.equal(withoutIds(portrait({ ...op, gear: empty })), bare, 'an empty loadout draws the same face');
  assert.equal(withoutIds(portrait({ ...op, gear: { ...empty, weapon: { uid: 'x', type: 'pistol', tier: 'standard' } } })), bare, 'gear without a drawing shows nothing yet');
  const armed = { ...op, gear: { ...empty, weapon: { uid: 'x', type: 'rifle', tier: 'standard' } } };
  const withRifle = withoutIds(portrait(armed));
  assert.ok(withRifle.includes('gear-rifle') && !bare.includes('gear-rifle'));
  assert.equal(withoutIds(portrait(armed)), withRifle, 'stable');
  const pro = withoutIds(portrait({ ...op, gear: { ...empty, weapon: { uid: 'x', type: 'rifle', tier: 'verified' } } }));
  assert.notEqual(pro, withRifle, 'a pro rifle looks different');
});

test('item drawings: the rifle has one, lit by whoever carries it; others fall back to icons', () => {
  assert.ok(hasGearArt('rifle'));
  // Every item in the armoury has a drawing now (2026-11-06: the drone, the deck, then the rest);
  // a type without one still gets null, so the UI falls back to its icon.
  assert.equal(gearArt({ type: 'no-such-item', tier: 'standard' }), null);
  const op = { id: 'g9', name: 'Kit Lau' };
  const stash = gearArt({ type: 'rifle', tier: 'standard' });
  const carried = gearArt({ type: 'rifle', tier: 'standard' }, { carrier: op });
  assert.ok(stash.startsWith('<svg') && stash.includes('aria-hidden="true"'));
  assert.ok(carried.includes(lightOf(op)), 'their own city light');
});

test('anatomy: a face is fixed per person, varies between people, and is on in the game', async () => {
  const { anatomyOf } = await import('../src/ui/art.js');
  const op = { id: 'op_anat', name: 'Kelvin Chan', age: 30 };
  assert.deepEqual(anatomyOf(op), anatomyOf({ ...op }), 'same person, same face');
  const shapes = new Set(Array.from({ length: 40 }, (_, i) => anatomyOf({ id: `p${i}`, name: 'Kelvin Chan' }).eyeW.toFixed(2)));
  assert.ok(shapes.size > 20, 'eyes differ between people');
  assert.equal(withoutIds(portrait(op)), withoutIds(portrait(op, { anatomy: true })), 'the game draws the anatomy face');
  assert.notEqual(withoutIds(portrait(op)), withoutIds(portrait(op, { anatomy: false })), 'which differs from the earlier shared face');
  assert.equal(withoutIds(portrait(op)), withoutIds(portrait({ ...op })), 'and is drawn the same every time');
});

test('Shaolin monks lean East and Southeast Asian, anyone can be one, and the earlier looks never moved', () => {
  const s = sample(24000);
  const rate = (pick) => { const xs = s.filter(pick); return xs.filter(({ f }) => f.monk === 'shaolin').length / xs.length; };
  const asian = rate(({ op }) => ['hk', 'southeast_asian'].includes(cultureOf(op.name)));
  const other = rate(({ op }) => !['hk', 'southeast_asian'].includes(cultureOf(op.name)));
  assert.ok(asian > other * 4, `asian ${asian} vs others ${other}`);
  assert.ok(other > 0, 'other cultures can be Shaolin monks too');
  // The pick comes last on the gear seed: anyone who was already a monk keeps their robe.
  for (const { f } of s) if (f.monk && f.monk !== 'shaolin') assert.ok(['grey', 'ochre', 'cyber'].includes(f.monk));
});

test('rifle looks: a look draws from the kit, the same every time; items without one are unchanged', async () => {
  const { gearArt, RIFLE_FRAMES, RIFLE_FINISHES } = await import('../src/ui/art.js');
  const { RIFLE_LOOKS } = await import('../src/data/gearLooks.js');
  const { engravings: RIFLE_ENGRAVINGS, charms: RIFLE_CHARMS } = RIFLE_LOOKS;
  // The data names every part the art can draw, and the art draws every part the data names.
  for (const k of ['frames', 'finishes']) assert.deepEqual(Object.keys(RIFLE_LOOKS[k]).sort(), Object.keys({ frames: RIFLE_FRAMES, finishes: RIFLE_FINISHES }[k]).sort(), k);
  const clean = (svg) => svg.replace(/(ga|rb)\d+/g, 'x');
  const plain = { uid: 'r1', type: 'rifle', tier: 'standard' };
  assert.equal(clean(gearArt(plain)), clean(gearArt({ ...plain, look: undefined })), 'no look, the original drawing');
  for (const frame of Object.keys(RIFLE_FRAMES)) for (const finish of Object.keys(RIFLE_FINISHES)) {
    for (const [engraving, charm] of [[null, null], ...Object.keys(RIFLE_ENGRAVINGS).map((e, i) => [e, Object.keys(RIFLE_CHARMS)[i]]), [null, 'hazard'], [null, 'sticker'], [null, 'mahjong'], [null, 'mala']]) {
      const item = { ...plain, look: { frame, finish, engraving, charm } };
      const svg = gearArt(item);
      assert.ok(svg.startsWith('<svg') && !svg.includes('undefined') && !svg.includes('NaN'), `${frame}/${finish}/${engraving}/${charm} draws`);
      assert.equal(clean(svg), clean(gearArt(item)), 'and draws the same every time');
    }
  }
});

test('sidearm looks: every frame, finish, mod and charm draws, the same every time; plain sidearms are unchanged', async () => {
  const { gearArt, portrait, SIDEARM_FRAMES, SIDEARM_FINISHES } = await import('../src/ui/art.js');
  const { SIDEARM_LOOKS } = await import('../src/data/gearLooks.js');
  const clean = (svg) => svg.replace(/(ga|sb|pf)\d+/g, 'x');
  for (const k of ['frames', 'finishes']) assert.deepEqual(Object.keys(SIDEARM_LOOKS[k]).sort(), Object.keys({ frames: SIDEARM_FRAMES, finishes: SIDEARM_FINISHES }[k]).sort(), k);
  const mods = [null, ...Object.keys(SIDEARM_LOOKS.mods)], charms = [null, ...Object.keys(SIDEARM_LOOKS.charms)];
  for (const frame of Object.keys(SIDEARM_FRAMES)) for (const finish of Object.keys(SIDEARM_FINISHES)) {
    for (let i = 0; i < charms.length; i++) {
      const item = { uid: 'p', type: 'pistol', tier: 'standard', look: { frame, finish, mod: mods[i % mods.length], charm: charms[i] } };
      const svg = gearArt(item);
      assert.ok(svg.startsWith('<svg') && !svg.includes('undefined') && !svg.includes('NaN'), `${JSON.stringify(item.look)} draws`);
      assert.equal(clean(svg), clean(gearArt(item)));
    }
  }
  const { GLOW_COLOURS } = await import('../src/ui/art.js');
  const { GLOWS } = await import('../src/data/gearLooks.js');
  assert.deepEqual(Object.keys(GLOWS).sort(), Object.keys(GLOW_COLOURS).sort(), 'the data names every glow the art draws');
  const lit = (glow) => gearArt({ uid: 'p', type: 'pistol', tier: 'standard', look: { frame: 'smart', finish: 'synth', glow } });
  for (const [g, hex] of Object.entries(GLOW_COLOURS)) assert.ok(lit(g).includes(hex), `${g} glows ${hex}`);
  assert.equal(clean(lit(undefined)), clean(gearArt({ uid: 'p', type: 'pistol', tier: 'standard', look: { frame: 'smart', finish: 'synth' } })), 'no glow: the carrier decides');
  // Sidearms stay off faces (owner's call): only a rifle shows on a portrait.
  const op = { ...createNewGame({ seed: 3 }).crew[0], gear: {} };
  assert.equal(clean(portrait({ ...op, gear: { weapon: { uid: 'p', type: 'pistol', tier: 'standard', look: { frame: 'compact', finish: 'neon', glow: 'violet' } } } })), clean(portrait(op)));
});

test('wounds: every preset draws, differs from the others, and a runner always wears the same one', async () => {
  const { WOUND_LOOKS, woundLook } = await import('../src/ui/art.js');
  const op = { id: 'w1', name: 'Mei Chan', age: 24, condition: { fatigue: 0, morale: 60, neuralLoad: 0, burnout: 0, injury: 'serious' } };
  const looks = Object.values(WOUND_LOOKS).flat();
  const drawn = looks.map((wound) => withoutIds(portrait(op, { wound })));
  assert.equal(new Set(drawn).size, looks.length, 'each preset is its own picture');
  for (const sev of ['light', 'serious', 'critical']) {
    assert.equal(woundLook(op, sev), woundLook({ ...op }, sev), 'stable per runner');
    assert.ok(WOUND_LOOKS[sev].includes(woundLook(op, sev)));
  }
  assert.equal(woundLook(op, 'healthy'), null);
});

test('tattoos: every design draws and differs, and a runner always wears the same one', async () => {
  const { TATTOO_LOOKS, tattooLook } = await import('../src/ui/art.js');
  const op = { id: 't1', name: 'Mei Chan', age: 24, condition: { fatigue: 0, morale: 60, neuralLoad: 0, burnout: 0, injury: 'healthy' } };
  const drawn = TATTOO_LOOKS.map((ink) => withoutIds(portrait(op, { ink })));
  assert.equal(new Set(drawn).size, TATTOO_LOOKS.length, 'each design is its own picture');
  assert.ok(drawn.every((d) => d !== withoutIds(portrait(op))), 'inked differs from bare');
  assert.equal(tattooLook(op), tattooLook({ ...op }));
  assert.ok(TATTOO_LOOKS.includes(tattooLook(op)));
});

// Portrait detail (owner, 2026-12-22: "Detailed 2 but remove the lips you made"; ui/facedetail.js).
test('portraits carry their small details from 44px up, and stay plain below', async () => {
  const { DETAIL_FROM } = await import('../src/ui/facedetail.js');
  const at = (op, size, detail) => withoutIds(portrait(op, { size, detail })).replace(/(width|height)="\d+"/, '').replace(/height="\d+"/, '');
  for (const op of crew()) {
    assert.notEqual(at(op, DETAIL_FROM), at(op, DETAIL_FROM, false), `${op.name} gains detail`);
    assert.equal(at(op, 104), at(op, 48), 'the same drawing at every detailed size');
    assert.equal(at(op, 40), at(op, 40, false), 'small portraits stay plain');
  }
});

test('every look draws its details cleanly, the same every time, and keeps the simple mouth', () => {
  const seen = new Set();
  for (const { op, f } of sample(1500)) {
    const conditions = [{}, { fatigue: 80 }, { morale: 20 }, { morale: 90 }, { neuralLoad: 85, injury: 'critical' }];
    const who = { ...op, condition: conditions[Number(op.id.slice(1)) % conditions.length] };
    const svg = portrait(who, { size: 104 }), plain = portrait(who, { size: 104, detail: false });
    assert.doesNotMatch(svg, /undefined|NaN|\[object/, `${op.id} draws`);
    assert.equal(withoutIds(svg), withoutIds(portrait(who, { size: 104 })), `${op.id}: one face, forever`);
    const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, 'no id twice');
    for (const [, ref] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref), `${ref} exists`);
    // Detail only ever adds: every shape of the plain face is still there, mouth included, in the same order.
    let from = 0; const full = withoutIds(svg);
    for (const [shape] of withoutIds(plain).matchAll(/<(path|circle|ellipse|rect)[^>]*>/g)) { const k = full.indexOf(shape, from); assert.ok(k >= 0, `${op.id} keeps ${shape.slice(0, 60)}`); from = k + shape.length; }
    seen.add(f.hair).add(f.mask).add(f.headwear).add(f.chrome).add(f.marking);
  }
  for (const k of ['curls', 'fiber', 'slick', 'undercut', 'goggles', 'faceplate', 'douli', 'neonhat', 'half', 'cybereye', 'tattoo', 'barcode']) assert.ok(seen.has(k), `${k} was drawn`);
});
