// Shared by tests/runfight.test.js and tests/runfight-sims.test.js (split 2026-12-09 so the long sweeps can sit outside
// the fast set): start a job's run and step it to a fight.
import { incidentById } from '../src/core/incidents.js';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { autoStep } from '../src/core/autorun.js';
import { FIGHT_JOBS } from '../src/data/fights.js';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };

export const FIVE = Object.keys(FIGHT_JOBS); // every job that plays on engine 2: the death rule's tests cover them all (was five, then 26, now every job)
export const APPROACHES = ['loud', 'stealth', 'tech', 'con'];

export function begin(seed, templateId, approach = 'loud', { n, opts } = {}) {
  const s = createNewGame({ seed, startCrew: 'fresh' });
  s.jobs = [];
  addOffer(s, templateId);
  return M.startMission(s, s.jobs[0].id, s.crew.slice(0, n ?? templateById(templateId).crewSize).map((o) => o.id), approach, opts);
}

/** Step the run until `stop(s)` holds or it ends. Decisions are left to the orders (force). */
// The van is the way out: it only plays when the fight is the run's last. lastEncounter makes the incident the crew is about
// to face the last thing queued (before the walk out), so a warehouse fight is the van's.
export function until(s, stop, limit = 400, lastEncounter = false) {
  for (let g = 0; g < limit && !s.activeMission.done; g++) {
    if (stop(s)) return s;
    const am = s.activeMission, cur = am.queue[am.step];
    if (lastEncounter && cur?.type === 'incident' && incidentById(cur.id).danger && am.queue.length > am.step + 2) { s = structuredClone(s); s.activeMission.queue.splice(am.step + 1, s.activeMission.queue.length, { type: 'zone', zone: 'out' }); }
    const next = autoStep(s, { force: true });
    if (next === s) throw new Error('stuck');
    s = next;
  }
  return s;
}
export const inFight = (s) => !!s.activeMission.battle && M.currentStep(s.activeMission)?.type === 'battle';
/** A run on a loud approach, stopped at its first engine-2 fight (with the call-in rule given). */
export function atFight(seed, id, callIn = 'every', orders = 'steady') {
  const s = begin(seed, id, 'loud', { opts: { callIn, orders } });
  s.activeMission.orders = orders;
  return until(s, inFight, 400, id === 'warehouse');
}
