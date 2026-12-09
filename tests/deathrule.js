// The death rule over every engine-2 job (moved here from tests/runfight.test.js on 2026-12-09 so it can run in three files
// at once; the slow-tests pass). The same jobs, seeds, orders and checks: job i of FIGHT_JOBS goes to shard i % SHARDS, so a
// new job is always in exactly one shard (tests/deathrule-1.test.js checks the shards cover every job once).
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer } from '../src/core/jobs.js';
import { autoRun } from '../src/core/autorun.js';
import { FIGHT_JOBS } from '../src/data/fights.js';

export const SHARDS = 3;
export const JOBS = Object.keys(FIGHT_JOBS); // every job that plays on engine 2: the death rule's tests cover them all (was five, then 26, now every job)
export const shardJobs = (shard) => JOBS.filter((_, i) => i % SHARDS === shard);

function begin(seed, templateId, n, opts) {
  const s = createNewGame({ seed, startCrew: 'fresh' });
  s.jobs = [];
  addOffer(s, templateId);
  return M.startMission(s, s.jobs[0].id, s.crew.slice(0, n).map((o) => o.id), 'loud', opts);
}

/**
 * No death on cautious or steady without a push on; on committed a death follows the fight (the risk the player accepted).
 * The whole set once asked for more than 200 fights and at least one death; each shard asks for its third of the fights
 * (more than 67, so the three together are more than 200) and a death of its own.
 */
export function deathRule(shard) {
  let died = 0; let fights = 0;
  for (const id of shardJobs(shard)) for (let seed = 1; seed <= 90; seed++) for (const orders of ['cautious', 'steady', 'committed']) {
    const s = begin(seed, id, 1 + (seed % 3), { callIn: 'never', orders });
    s.activeMission.orders = orders;
    const done = autoRun(s, orders);
    const am = done.activeMission;
    if (am.events.some((e) => e.kind === 'battle')) fights += 1;
    if (orders !== 'committed') assert.deepEqual(am.result.deaths, [], `${id} ${orders} seed ${seed}: no death without committed or a push on`);
    else for (const d of am.result.deaths) { died += 1; assert.ok(am.events.some((e) => e.kind === 'battle'), `${id} seed ${seed}: a death follows a fight`); }
  }
  assert.ok(fights > Math.ceil(200 / SHARDS), `${fights} fights`);
  assert.ok(died > 0, 'committed can cost a life');
}
