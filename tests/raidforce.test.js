// Who comes through the door in a raid (2026-12-11, the police variety at the halls; data/raids.js RAID_FORCE, core/raids.js raidKinds).
// The promises: the count is the raid's threat as before; a riot officer leads the hotter police raids and half of those put a spotter up
// in place of an officer; Glass Heights sends corporate security, not police; a gang still sends its enforcers; the call says who is coming.
// Run with: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { raidKinds, raidersLine, raidWaves } from '../src/core/raids.js';
import { COUNT_BY_THREAT, ENEMIES } from '../src/data/fights.js';
import { buildFight, startRound } from '../src/core/fight.js';
import { makeRng } from '../src/core/rng.js';
import { setHeat } from '../src/core/heat.js';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };

const police = (id, district = 'docks') => ({ id, district, by: 'police' });

test('a police raid: the count by threat as before, a riot officer leading from threat 3', () => {
  for (const threat of [1, 2, 3, 4, 5]) {
    for (let i = 0; i < 20; i++) {
      const kinds = raidKinds(police(`raid-docks-${i}`), threat);
      assert.equal(kinds.length, COUNT_BY_THREAT[threat], `threat ${threat}: as many as before`);
      if (threat < 3) assert.ok(kinds.every((k) => k === 'police'), 'the cooler raids are patrol officers');
      else {
        assert.equal(kinds[0], 'riotPolice', 'a riot officer at the front');
        assert.ok(kinds.slice(1, -1).every((k) => k === 'police'));
        assert.ok(['police', 'policeDrone'].includes(kinds.at(-1)));
      }
    }
  }
});

test('half the hotter police raids put a spotter up, the same raid the same every time', () => {
  const spotted = Array.from({ length: 200 }, (_, i) => raidKinds(police(`raid-docks-${i}`), 4).includes('policeDrone')).filter(Boolean).length;
  assert.ok(spotted > 70 && spotted < 130, `about half (${spotted} of 200)`);
  assert.deepEqual(raidKinds(police('raid-docks-7'), 4), raidKinds(police('raid-docks-7'), 4));
});

test('Glass Heights has no police: its raids are corporate security; a gang sends its enforcers', () => {
  for (const threat of [1, 3, 5]) {
    assert.ok(raidKinds(police('raid-heights-1', 'heights'), threat).every((k) => k === 'secforce'));
    assert.ok(raidKinds({ id: 'raid-docks-2-red', district: 'docks', by: 'redLanterns' }, threat).every((k) => k === 'enforcer'));
  }
  for (const d of ['docks', 'nightMarket', 'oldTown', 'basin']) assert.ok(raidKinds(police(`raid-${d}-1`, d), 1).every((k) => k === 'police'));
});

test('in a raid, a backup call with nobody to bring is a dead radio call, as a police alarm is, not a skipped card', () => {
  const crew = createNewGame({ seed: 1, startCrew: 'fresh' }).crew.slice(0, 2);
  const counts = { secforce: [0, 0], police: [0, 0] };
  for (const kind of ['secforce', 'police']) {
    for (let i = 0; i < 60; i++) {
      const b = buildFight({ type: 'holdHall', diff: 10, threat: 3, site: 'docks', job: 'raid:docks', crew, approach: 'loud', risk: 'steady', raid: { kinds: [kind, kind, kind], cap: 3, turret: null } }, makeRng(100 + i));
      startRound(b, makeRng(200 + i));
      assert.ok(b.threats.every((t) => t.kind !== 'backup'), 'no backup in a raid');
      counts[kind][0] += b.threats.filter((t) => t.kind === 'aim').length;
      counts[kind][1] += b.threats.length;
    }
  }
  const share = (k) => counts[k][0] / counts[k][1];
  assert.ok(Math.abs(share('secforce') - share('police')) < 0.08, `corporate security aims as often as the police in a raid (${share('secforce').toFixed(2)} vs ${share('police').toFixed(2)})`);
  assert.ok(ENEMIES.secforce.deck.includes('backup'), 'the deck itself is unchanged');
});

test('the raid call says who is coming: how many, and the riot officer or the spotter', () => {
  const s = createNewGame({ seed: 1, startCrew: 'fresh' });
  let eye = 0; let all = 0;
  for (let i = 0; i < 40; i++) {
    const raid = police(`raid-docks-${i}`);
    const cool = structuredClone(s); setHeat(cool, 'docks', 7); // threat 1: one patrol officer
    assert.equal(raidersLine(cool, raid), 'One of them.');
    // Threat 3 is a big raid (2026-12-15): it comes in waves, and the call says how many and who comes with the last.
    const hot = structuredClone(s); setHeat(hot, 'docks', 9);
    assert.match(raidersLine(hot, raid), /^They are coming in (three|four) waves, \d+ of them in all, and the police gun drone comes with the last wave\. If the police gun drone goes down, the people with it will run\.$/);
    const waves = raidWaves(hot, raid, 3);
    assert.ok(waves.left.slice(1).every((w) => w.kinds.includes('riotPolice')), 'a riot officer leads every wave after the first');
    for (const w of waves.left) { all += 1; if (w.kinds.includes('policeDrone')) eye += 1; }
  }
  assert.ok(eye / all > 0.25 && eye / all < 0.75, `about half the waves put a spotter up (${eye} of ${all})`);
});

test('who is on the stairs is fixed when the call is posted: the fight brings exactly them, whatever the heat does after', async () => {
  const { advanceDay } = await import('../src/core/time.js');
  const { openRaids } = await import('../src/core/raids.js');
  const { resolveDecision } = await import('../src/core/decisions.js');
  const { syncHalls } = await import('../src/core/halls.js');
  let s = createNewGame({ seed: 3, startCrew: 'fresh' });
  s.halls.push({ district: 'docks', beds: 3, rent: 1200, level: 1, opened: 1 }); syncHalls(s);
  for (const i of [0, 1, 2]) s.crew[i].hall = 'docks';
  for (let i = 0; i < 60 && !openRaids(s).length; i++) { setHeat(s, 'docks', 9); s = advanceDay(s); setHeat(s, 'docks', 9); for (const r of openRaids(s)) r.plan = 'ask'; }
  for (let i = 0; i < 8 && !s.inbox.some((m) => m.kind === 'raid' && !m.resolved); i++) s = advanceDay(s);
  const call = s.inbox.find((m) => m.kind === 'raid' && !m.resolved);
  assert.ok(call, 'the call is posted');
  const raid = s.raids.find((r) => r.id === call.payload.raidId);
  assert.ok(Array.isArray(raid.kinds) && raid.kinds.length, 'the raiders are fixed with the call');
  const n = ['', 'One', 'Two', 'Three', 'Four', 'Five'][raid.kinds.length];
  assert.ok(call.body.includes(`${n} of them`), call.body);
  setHeat(s, 'docks', raid.kinds.length > 1 ? 7 : 10); // the heat moves before the answer
  s = resolveDecision(s, call.id, 'hold');
  assert.deepEqual(s.activeMission.battle.enemies.map((e) => e.kind), raid.kinds, 'the fight brings who the call named');
});
