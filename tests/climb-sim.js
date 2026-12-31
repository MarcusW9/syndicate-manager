// The even climb (core/development.js JOB_CAP): one gifted rookie worked for a few hundred jobs of one kind. Used by tests/climb.test.js and
// scripts/sim-climb.mjs.
import { HEISTS } from '../src/data/heists.js';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { advanceDay, calendar } from '../src/core/time.js';
import { templateById, jobView } from '../src/core/jobs.js';
import { availability } from '../src/core/crew.js';
import { rankParts } from '../src/core/rank.js';
import { makeRookie } from './develop-sim.js';
import { playMission, carefulPolicy, keepPeople, arm } from './play.js';

/** A kind of work: who does it, the stat it is about, how the jobs are run, what they carry, and whether they sit in the van. */
export const WORK = {
  Shooting: { role: 'muscle', stat: 'combat', approach: 'loud', gear: ['pistol', 'vest'] },
  'Close combat': { role: 'muscle', stat: 'closeCombat', approach: 'loud', gear: ['nunchaku', 'vest'] },
  Stealth: { role: 'infiltrator', stat: 'stealth', approach: 'stealth' },
  Tech: { role: 'tech', stat: 'tech', approach: 'tech' },
  Social: { role: 'face', stat: 'social', approach: 'con' },
  Driving: { role: 'driver', stat: 'piloting', approach: 'stealth', van: true },
  Medical: { role: 'medic', stat: 'medical', approach: 'loud' },
};

/**
 * Aged 20, the stat at 11 with this ceiling, on every job with a mentor (Teo) and a careful player. pick: 'fit' the easiest job that uses the
 * stat, 'pay' the best paid. Returns, one entry a job: { stats, score (the rank's), days, learned (raw points in the stat), out (pulled out) }.
 */
export function climb(name, seed, { jobs = 200, ceiling = 20, pick = 'fit', focus = [] } = {}) {
  const w = WORK[name];
  let s = createNewGame({ seed });
  s.heists = Object.fromEntries(HEISTS.map((h) => [h.id, { status: 'missed', steps: {} }]));
  const kid = makeRookie({ role: w.role, ceiling, room: { [w.stat]: ceiling }, focus });
  kid.stats[w.stat] = 11;
  s.crew.push(kid);
  if (w.gear) arm(s, 'rookie', ...w.gear);
  const run = { name, seed, stats: [], score: [], days: [], learned: [], out: [] };
  const worth = (j) => (pick === 'pay' ? -templateById(j.templateId).pay : (templateById(j.templateId).keyStats.includes(w.stat) ? 0 : 10) + jobView(s, j).threat);
  for (let d = 0; d < 2000 && run.stats.length < jobs; d++) {
    s.cash = 1e7;
    const free = s.crew.filter((o) => availability(s, o).ok);
    const seats = free.length - (w.van ? 1 : 0);
    if (free.some((o) => o.id === 'rookie') && calendar(s.day).weekday !== 'Sun') {
      const job = s.jobs.filter((j) => templateById(j.templateId).crewSize <= seats && jobView(s, j).threat < 5).sort((a, b) => worth(a) - worth(b))[0];
      if (job) {
        const others = free.filter((o) => o.id !== 'rookie').sort((a, b) => (b.id === 'teo') - (a.id === 'teo') || (b.role === 'medic') - (a.role === 'medic')).map((o) => o.id);
        const inside = (w.van ? others : ['rookie', ...others]).slice(0, templateById(job.templateId).crewSize);
        s = playMission(M.startMission(s, job.id, inside, w.approach, w.van ? { van: 'rookie' } : {}), carefulPolicy).state;
        const am = s.activeMission;
        s = M.closeMission(s);
        const me = s.crew.find((o) => o.id === 'rookie');
        if (!me) break;
        run.stats.push(me.stats[w.stat]); run.score.push(rankParts(me.stats).score); run.days.push(s.day);
        run.learned.push(am.learned?.rookie?.[w.stat] ?? 0); run.out.push(!!am.aborted);
      }
    }
    s = keepPeople(advanceDay(s));
  }
  return run;
}

/** The job at which a run of numbers first reaches `n` (Infinity if it never does). */
export const jobsTo = (list, n) => { const i = list.findIndex((v) => v >= n); return i < 0 ? Infinity : i + 1; };
