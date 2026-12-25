// Playing hurt over a year (2026-12-25, measurement only): node scripts/sim-playing-hurt.mjs <never|need|always> <stealth|loud|…> <from seed> <to seed>
// A steady crew plays 364 days. never: patched-up runners rest. need: they go only when too few fit runners are free. always: they go like anyone.
import { createNewGame } from '../src/core/state.js';
import { autoFounders } from '../tests/play.js';
import { hire, canHire } from '../src/core/recruits.js';
import { primaryStat } from '../src/core/development.js';
import { advanceDay, calendar } from '../src/core/time.js';
import { templateById, jobView } from '../src/core/jobs.js';
import { availability } from '../src/core/crew.js';
import { sendOff } from '../src/core/autorun.js';

const [policy = 'need', approach = 'stealth', from = 1, to = 2] = process.argv.slice(2);
const patched = (o) => (o.condition.patched ? 1 : 0);
const medicsFirst = (a, b) => (b.role === 'medic') - (a.role === 'medic');
for (let seed = +from; seed <= +to; seed++) {
  let s = createNewGame({ seed, startCrew: 'pick' });
  if (s.founding) s = autoFounders(s);
  const n = { jobs: 0, sentHurt: 0, deaths: 0 };
  for (let d = 0; d < 364; d++) {
    if (calendar(s.day).weekday !== 'Sun') {
      for (const job of [...s.jobs].sort((a, b) => jobView(s, b).pay - jobView(s, a).pay)) {
        const size = templateById(job.templateId).crewSize;
        const free = s.crew.filter((o) => { const a = availability(s, o); return a.ok || (policy !== 'never' && a.patched); });
        if (free.length < size) continue;
        const crew = free.sort((a, b) => (policy === 'need' ? patched(a) - patched(b) : 0) || medicsFirst(a, b)).slice(0, size);
        const next = sendOff(s, job.id, crew.map((o) => o.id), approach, 'steady', { callIn: 'never' });
        if (next !== s) { n.jobs += 1; n.sentHurt += crew.filter(patched).length; s = next; }
      }
    }
    const lead = [...(s.recruits ?? [])].filter((r) => canHire(s, r).ok).sort((a, b) => b.stats[primaryStat(b)] - a.stats[primaryStat(a)])[0];
    if (lead && s.cash > (s.crew.reduce((sum, o) => sum + o.wage, 0) + lead.wage + s.rent) * 2) s = hire(s, lead.id);
    const dead = s.memorial?.length ?? 0;
    s = advanceDay(s);
    n.deaths += (s.memorial?.length ?? 0) - dead;
  }
  console.log(JSON.stringify({ policy, approach, seed, ...n, cash: s.cash, crew: s.crew.length }));
}
