// The runner's abilities in one list (core/abilities.js; drafts/PROPOSAL-runner-shaping.md step 1). Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { abilitiesOf, missingFor, skillMenu } from '../src/core/abilities.js';
import { eligiblePieces } from '../src/core/builds.js';
import { SPECIALISATIONS } from '../src/data/specialisations.js';

const runner = (o = {}) => ({ ...createNewGame({ seed: 1 }).crew[0], earned: [], spec: null, build: null, ...o });

test('missingFor lists only the stats short of the gate', () => {
  const op = runner({ stats: { combat: 9, cool: 12, medical: 8 } });
  assert.deepEqual(missingFor(op, { combat: 10, cool: 8 }), [{ stat: 'combat', need: 10, have: 9 }]);
  assert.deepEqual(missingFor(op, { medical: 8 }), []);
  assert.deepEqual(missingFor(op, undefined), []);
});

test('held gathers born traits, earned traits, the specialisation and the build', () => {
  const op = runner({ traits: ['hothead'], earned: [{ id: 'clinic_hands', day: 3 }], spec: { id: 'marksman', day: 9 }, build: { move: 'ricochet', payload: null } });
  const kinds = abilitiesOf(op).held.map((h) => `${h.kind}:${h.id}`);
  assert.deepEqual(kinds, ['born:hothead', 'earned:clinic_hands', 'spec:marksman', 'move:ricochet']);
});

test('reachable covers open places only: no specialisation once they have one, no second payload, nothing once the five slots are full', () => {
  const none = abilitiesOf(runner());
  assert.ok(none.reachable.some((r) => r.kind === 'spec'));
  assert.ok(none.reachable.some((r) => r.kind === 'move'));
  // Five shared slots (save v127, 2026-12-12): a move and a payload held leave three slots, for moves and always-on abilities (2026-12-22), one payload at most.
  const two = abilitiesOf(runner({ spec: { id: 'droneJockey', day: 1 }, build: { moves: ['ricochet'], payload: 'cytotoxic', passives: [] } }));
  assert.ok(two.reachable.length > 0 && two.reachable.every((r) => ['move', 'passive'].includes(r.kind) && r.id !== 'ricochet'));
  const full = abilitiesOf(runner({ spec: { id: 'droneJockey', day: 1 }, build: { moves: ['ricochet', 'counter', 'fragGrenade', 'jumpStart'], payload: 'cytotoxic', passives: [] } }));
  assert.deepEqual(full.reachable, []);
});

test('earned traits never show as reachable: their progress stays hidden', () => {
  assert.ok(abilitiesOf(runner()).reachable.every((r) => r.kind !== 'earned'));
});

test('a piece with its gate met is one Joss could offer, and the read agrees with the offers', () => {
  for (const stats of [{ combat: 9, medical: 7 }, { combat: 12, medical: 8 }, { combat: 15, medical: 14, piloting: 10 }]) {
    const op = runner({ stats: { ...runner().stats, ...stats } });
    // A bow piece also needs its jobs carrying a bow (`kit`, 2026-12-07: the bow abilities come only after bow jobs).
    const met = abilitiesOf(op).reachable.filter((r) => (r.kind === 'move' || r.kind === 'payload') && !r.missing.length && (!r.kit || r.kit.have >= r.kit.need)).map((r) => r.id).sort();
    assert.deepEqual(met, eligiblePieces(op).map((p) => p.id).sort());
  }
});

test('a specialisation shows its stat gate', () => {
  const op = runner({ stats: { ...runner().stats, piloting: 7 } });
  const dj = abilitiesOf(op).reachable.find((r) => r.id === 'droneJockey');
  assert.deepEqual(dj.needs, SPECIALISATIONS.droneJockey.needs);
  assert.deepEqual(dj.missing, [{ stat: 'piloting', need: 10, have: 7 }]);
});

test('the read changes nothing', () => {
  const op = runner({ traits: ['loyal'], build: { move: 'ricochet', payload: null } });
  const before = structuredClone(op);
  abilitiesOf(op);
  assert.deepEqual(op, before);
});

test('skillMenu lists every skill once, held first, with the state of each', () => {
  const op = runner({ stats: { combat: 12, marksmanship: 11, cool: 9, tech: 7, medical: 8, piloting: 4 }, build: { move: 'ricochet', payload: 'contagion' }, track: { overwatch: { rifle: 3 } } });
  const m = skillMenu(op);
  // The five shared slots, filled moves first then the payload, then the specialisation's own place (save v127).
  const open = { slot: null, id: null };
  assert.deepEqual(m.held, [{ slot: 'move', id: 'ricochet' }, { slot: 'payload', id: 'contagion' }, open, open, open, { slot: 'spec', id: null }]);
  const byId = Object.fromEntries(m.items.map((i) => [i.id, i]));
  assert.equal(byId.ricochet.state, 'held');
  assert.equal(byId.contagion.state, 'held');
  assert.equal(byId.cytotoxic.state, 'locked'); // one payload at most
  assert.equal(byId.cytotoxic.full, true);
  assert.equal(byId.cytotoxic.why, 'payload');
  assert.equal(byId.fragGrenade.state, 'ready'); // a second move: three slots are still free
  assert.equal(byId.fragGrenade.full, false);
  assert.equal(byId.marksman.state, 'ready'); // Marksmanship 10 and cool 8 are met, three rifle jobs done, the specialisation place is open
  assert.deepEqual(byId.marksman.kit, { kit: 'rifle', need: 3, have: 3 });
  assert.equal(byId.droneJockey.state, 'locked');
  assert.deepEqual(byId.droneJockey.missing, [{ stat: 'piloting', need: 10, have: 4 }]);
  assert.deepEqual(m.items.map((i) => i.state), [...m.items.map((i) => i.state)].sort((a, b) => ({ held: 0, ready: 1, locked: 2 }[a] - { held: 0, ready: 1, locked: 2 }[b])));
});

test('skillMenu with nothing held: everything is ready or short, nothing is full', () => {
  const m = skillMenu(runner({ stats: { combat: 20, cool: 20, tech: 20, medical: 20, piloting: 20, agility: 20, marksmanship: 20, closeCombat: 20, awareness: 20, demolitions: 20, strength: 20, endurance: 20 }, track: { overwatch: { rifle: 9, drone: 9 }, bow: 9, liner: 9, close: 9, charges: 9, incendiary: 9, shotgun: 9 } })); // shotgun: the shotgun pieces' jobs (2026-12-17) // agility: the Counter's gate (2026-12-01); bow: the Stringer's and the bow pieces' jobs (2026-12-07); liner: the Liner pieces' jobs (2026-12-10); closeCombat, awareness, close: the Duelist and the Lookout (2026-12-10); demolitions, charges, incendiary: the Sapper and the Firestarter (2026-12-11)
  assert.ok(m.items.every((i) => i.state === 'ready' && !i.full));
});
test('skillMenu: a specialisation also needs its jobs on overwatch (a shown gate since the level-ups, 2026-11-20)', () => {
  const byId = (op) => Object.fromEntries(skillMenu(op).items.map((i) => [i.id, i]));
  const none = byId(runner({ stats: { marksmanship: 12, cool: 9 } }));
  assert.equal(none.marksman.state, 'locked');
  assert.deepEqual(none.marksman.missing, [], 'the stats are met');
  assert.deepEqual(none.marksman.kit, { kit: 'rifle', need: 3, have: 0 });
  assert.equal(byId(runner({ stats: { marksmanship: 12, cool: 9 }, track: { overwatch: { rifle: 2 } } })).marksman.state, 'locked');
  assert.equal(byId(runner({ stats: { marksmanship: 12, cool: 9 }, track: { overwatch: { rifle: 3 } } })).marksman.state, 'ready');
  // The gate is Marksmanship since 2026-12-01 (rifle overwatch rolls it): Shooting alone no longer opens it.
  assert.deepEqual(byId(runner({ stats: { combat: 15, marksmanship: 8, cool: 9 }, track: { overwatch: { rifle: 3 } } })).marksman.missing, [{ stat: 'marksmanship', need: 10, have: 8 }]);
});
