// The death rule, shard 1 of 3 (tests/deathrule.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deathRule, shardJobs, JOBS, SHARDS } from './deathrule.js';

test('the new death rule, shard 1 of 3: no death on cautious or steady without a push on; on committed a death follows the fight (the risk the player accepted)', () => deathRule(0));

test('the death rule\'s shards cover every engine-2 job exactly once', () => {
  const all = Array.from({ length: SHARDS }, (_, k) => shardJobs(k)).flat();
  assert.equal(all.length, JOBS.length);
  assert.deepEqual([...all].sort(), [...JOBS].sort());
});
