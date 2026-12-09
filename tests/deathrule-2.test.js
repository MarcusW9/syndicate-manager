// The death rule, shard 2 of 3 (tests/deathrule.js).
import { test } from 'node:test';

import { deathRule, shardJobs, JOBS, SHARDS } from './deathrule.js';

test('the new death rule, shard 2 of 3: no death on cautious or steady without a push on; on committed a death follows the fight (the risk the player accepted)', () => deathRule(1));
