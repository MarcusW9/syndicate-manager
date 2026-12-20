// A fight on a tower floor (phase 5 slice 2, 2026-12-19; design log "Inside floors, slice 2"): Relay Courier's Dig in and send for
// backup is fought on a floor of a Glass Heights tower (data/towers.js INSIDE_FIGHTS, core/towerfloor.js). The floor's ways in and the
// help's door stage the fight (core/fightmap.js stageSpots, core/runfight.js stageOf), and a save from before loads as it was.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer } from '../src/core/jobs.js';
import { autoStep } from '../src/core/autorun.js';
import { stageOf } from '../src/core/runfight.js';
import { runSite, runPlace } from '../src/core/multimap.js';
import { towerFloor, insideFloorFor } from '../src/core/towerfloor.js';
import { INSIDE_FIGHTS } from '../src/data/towers.js';
import { siteWalls, doorways, wallsAllow } from '../src/core/fightspots.js';

const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const S = await import('../src/save/save.js');
const asFile = (state) => ({ text: async () => JSON.stringify(state) });

/** Relay Courier stepped to its target, gone loud, and at the way-out call (docs/mockups/2026-12-19-inside-fights/stage.mjs). */
function atWayOut(seed, job = 'relay_courier') {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
  s.jobs = [];
  addOffer(s, job);
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth');
  const target = s.activeMission.queue.findIndex((q) => q.type === 'incident' && q.zone === 'target');
  for (let g = 0; g < 300 && !s.activeMission.done && s.activeMission.step <= target; g++) s = autoStep(s, { force: true });
  s.activeMission.pending = { kind: 'alert' };
  s = M.resolvePending(s, 'loud');
  for (let g = 0; g < 60 && !s.activeMission.pending && !s.activeMission.done; g++) s = autoStep(s, { force: true });
  return s;
}

test('only Relay Courier\'s dig-in goes inside, on a floor from the job\'s id', () => {
  assert.ok(INSIDE_FIGHTS.relay_courier, 'the pilot (the rest of the list: tests/insidejobs.test.js, slice 4)');
  assert.equal(INSIDE_FIGHTS.relay_courier.tower, 'core', 'Relay Courier stays in the core tower');
  assert.equal(insideFloorFor('relay_courier', 'j1', 'run'), null, 'Run and gun stays outside');
  assert.equal(insideFloorFor('kidnap', 'j1', 'hold'), null);
  const f = insideFloorFor('relay_courier', 'j1', 'hold');
  assert.deepEqual(f, insideFloorFor('relay_courier', 'j1', 'hold'), 'the same job, the same floor');
  const [lo, hi] = INSIDE_FIGHTS.relay_courier.floors;
  const floors = new Set(Array.from({ length: 40 }, (_, i) => insideFloorFor('relay_courier', `j${i}`, 'hold').floor));
  for (const n of floors) assert.ok(n >= lo && n <= hi);
  assert.ok(floors.size > 10, 'jobs land on different floors');
});

for (const seed of [3, 8]) {
  test(`seed ${seed}: dug in on a tower floor, the enemies come by the floor's ways and the help by its own door`, () => {
    let s = atWayOut(seed);
    const am0 = s.activeMission;
    assert.equal(am0.pending?.kind, 'wayout');
    assert.equal(am0.insideFloor, undefined, 'outside until the fight goes inside');
    s = M.resolvePending(s, 'hold');
    const am = s.activeMission;
    const b = am.battle;
    assert.ok(b, 'the fight is on');
    assert.deepEqual(am.insideFloor, insideFloorFor('relay_courier', am.jobId, 'hold'));
    const floor = towerFloor(am.insideFloor.tower, am.insideFloor.floor);
    assert.equal(runSite(am, { district: 'heights' }), floor, 'the run\'s map is the floor');
    assert.equal(runPlace(am, { district: 'heights' }).inside, true);
    assert.deepEqual(b.spots.entrances, floor.fight.entrances, 'the enemies come by the service lift and a stair');
    assert.deepEqual(b.spots.helpDoor, floor.fight.helpDoor, 'the help\'s door is stored on the fight');
    const walls = siteWalls(floor);
    const doors = doorways(walls);
    for (const x of b.spots.crew) assert.ok(wallsAllow(walls, b.spots.anchors.crew, x.at, doors), `runner spot ${x.at} on their side of the walls`);
    for (const x of b.spots.guards) assert.ok(wallsAllow(walls, b.spots.anchors.guards, x.at, doors), `enemy spot ${x.at} on their side of the walls`);
    assert.ok(b.help, 'help is on the way');
    assert.deepEqual(stageOf(b).door, floor.fight.helpDoor, 'the help comes in by the floor\'s door');
    // The fight plays out to the end, hands off, on the floor.
    let t = s;
    for (let g = 0; g < 400 && !t.activeMission?.done && t.activeMission; g++) t = autoStep(t, { force: true });
    assert.ok(!t.activeMission || t.activeMission.done, 'the run ends');
  });
}

test('Run and gun on Relay Courier stays on the job\'s own map', () => {
  let s = atWayOut(3);
  s = M.resolvePending(s, 'run');
  assert.equal(s.activeMission.insideFloor, undefined);
  assert.equal(s.activeMission.battle.spots?.helpDoor, undefined);
});

test('a v135 save dug in before inside floors loads as it was: its help still comes in from behind the crew', async () => {
  let s = M.resolvePending(atWayOut(3), 'hold');
  const old = structuredClone(s);
  delete old.activeMission.insideFloor;
  delete old.activeMission.battle.spots.helpDoor;
  old.version = 135;
  const loaded = await S.importSave(asFile(old));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.activeMission.insideFloor, undefined, 'the job stays on its own map');
  assert.equal(loaded.activeMission.battle.spots.helpDoor, undefined);
  assert.deepEqual(loaded.activeMission.battle.spots, old.activeMission.battle.spots, 'its spots untouched');
  if (loaded.activeMission.battle.help) assert.ok(stageOf(loaded.activeMission.battle).door, 'a door behind the crew, as before');
});
