// The fight the mockups stage, shared by capture.mjs (real frames) and build.mjs (the look sheets). Mockup only.
// A Glass Heights job (Relay Courier, seed 3, three runners) stepped to its target, gone loud and dug in ("Dig in and send for
// backup"), so two runners from the tong are on the way. Staging: a hound drone and a gun drone are added to the job's own force
// (corporate security and a drone), the crew start unhurt, and the fight's spots (b.spots) are swapped for the floor's.
import { createNewGame } from '../../../src/core/state.js';
import * as M from '../../../src/core/mission.js';
import { addOffer } from '../../../src/core/jobs.js';
import { autoStep } from '../../../src/core/autorun.js';
import { newEnemy } from '../../../src/core/fight.js';
import { hashRng } from '../../../src/core/rng.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };

/** The state with a dug-in fight on the job's own ground, help on the way. */
export function dugIn(seed = 3) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
  s.jobs = [];
  addOffer(s, 'relay_courier');
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth');
  const target = s.activeMission.queue.findIndex((q) => q.type === 'incident' && q.zone === 'target');
  for (let g = 0; g < 300 && !s.activeMission.done && s.activeMission.step <= target; g++) s = autoStep(s, { force: true });
  s.activeMission.pending = { kind: 'alert' };
  s = M.resolvePending(s, 'loud');
  for (let g = 0; g < 60 && !s.activeMission.pending && !s.activeMission.done; g++) s = autoStep(s, { force: true });
  if (s.activeMission.pending?.kind !== 'wayout') throw new Error('no way-out call');
  s = M.resolvePending(s, 'hold');
  const b = s.activeMission.battle;
  const rng = hashRng('inside-fights');
  newEnemy(b, 'houndDrone', rng); newEnemy(b, 'gunDrone', rng);
  for (const r of b.runners) r.hp = r.max; // staging: the crew fresh, so the rounds play on to the help's arrival
  return s;
}

/** The floor's spots as the fight's b.spots (core/fightmap.js stageSpots' shape, plus helpDoor). */
export function onFloor(s, f) {
  const st = structuredClone(s);
  const b = st.activeMission.battle;
  const g = f.ground;
  const mid = (list) => [Math.round(list.reduce((n, x) => n + x.at[0], 0) / list.length), Math.round(list.reduce((n, x) => n + x.at[1], 0) / list.length)];
  b.spots = {
    zone: 'target', crew: g.crew, guards: g.guards, anchors: g.anchors ?? { crew: mid(g.crew), guards: mid(g.guards) },
    entrances: g.entrances, van: f.site.points.van, perch: null, target: f.site.points.target, helpDoor: g.helpDoor,
  };
  return st;
}

