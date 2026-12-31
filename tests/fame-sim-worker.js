// Worker for tests/fame-sim.test.js: plays its share of the seeds and posts what each run reached.
// (A 78-week run takes about 14 seconds; four workers keep the test to a few minutes.)
import { parentPort, workerData } from 'node:worker_threads';
import { playWeeks, carefulPolicy } from './play.js';
import { MOBILITY } from '../src/data/mobility.js';
import { NAMED_OFFER, FAME_RAISE, ELITE_RECRUIT_WEIGHTS } from '../src/data/fame.js';

// Fame on a crew no other house approaches, as every run here was measured before 2026-12-09, when offers for our runners
// came only from Street rank (these runs keep one hall). From the start, matching every offer (tests/play.js keepPeople)
// took the median cash at week 52 from 79,930 to 40,330: an economy question for the playtest (decision log 2026-12-09),
// not fame's. Closed in this worker only.
MOBILITY.minRung = Infinity;

// The same runs without fame's payoffs (renown slice 4, data/fame.js), for the test's cash check (2026-12-11): no named
// offers, no fame pay asks, and recruits weighted as for any crew (core/recruits.js falls back to QUALITY's weights).
// Named offers are a hash roll that moves no other roll, so most runs track their twin closely: over 1,200 seeds the
// cash at week 52 with and without correlated at 1.00, and 291 runs ended identical.
if (workerData.payoffs === false) {
  NAMED_OFFER.chance = 0;
  FAME_RAISE.chance = 0;
  for (const k of Object.keys(ELITE_RECRUIT_WEIGHTS)) delete ELITE_RECRUIT_WEIGHTS[k];
}

const weekOf = (day) => Math.ceil(day / 7);
const dayIn = (line, what) => { const m = line.match(new RegExp(`^Day (\\d+): ${what}`)); return m ? +m[1] : null; };

const out = [];
for (const seed of workerData.seeds) {
  let at52 = null;
  // Every message the run sent, each once: the inbox drops old news (core/inbox.js, save v46), so
  // a whole run's offers and asks are counted as they arrive, not read off the inbox at the end.
  const sent = new Map();
  const onDay = (s) => {
    if (s.day === 52 * 7 + 1) at52 = { cash: s.cash, wages: s.crew.reduce((n, o) => n + o.wage, 0) };
    for (const m of s.inbox) if (!sent.has(m.id)) sent.set(m.id, m);
  };
  const { state, deaths } = playWeeks(workerData.weeks, seed, carefulPolicy, { startCrew: 'fresh', hireAbove: 10000, onDay, lead: !!workerData.lead });
  for (const m of state.inbox) if (!sent.has(m.id)) sent.set(m.id, m);
  const all = [...sent.values()];
  const firsts = (what) => state.crew.flatMap((op) => op.history.map((h) => dayIn(h, what)).filter((d) => d != null));
  const eliteDays = firsts('Renowned for ');
  const vetDays = firsts('became a veteran');
  out.push({
    seed, deaths,
    firstElite: eliteDays.length ? weekOf(Math.min(...eliteDays)) : null,
    elitesAtEnd: state.crew.filter((o) => o.fame === 'elite').length,
    elitesBy52: state.crew.filter((o) => o.history.some((h) => { const d = dayIn(h, 'Renowned for '); return d != null && d <= 52 * 7; })).length,
    lapses: state.crew.reduce((n, o) => n + o.history.filter((h) => h.includes('no longer Renowned')).length, 0),
    firstVeteran: vetDays.length ? weekOf(Math.min(...vetDays)) : null,
    veterans: state.crew.filter((o) => o.tier === 'veteran').length,
    cash: state.cash,
    cash52: at52?.cash ?? null, wages52: at52?.wages ?? null,
    // Renown slice 4. playWeeks never answers pay-rise messages, so fame asks are counted, with the
    // weekly cost they'd add if accepted; named offers are counted, and those that paid the bonus.
    namedOffers: all.filter((m) => m.id.startsWith('named-')).length,
    namedPaid: all.filter((m) => m.type === 'report' && m.timeline?.outcome?.some((o) => / by name: /.test(o.text))).length,
    fameAsks: all.filter((m) => m.kind === 'renewal' && m.payload?.reason === 'fame').length,
    fameAskExtra: all.filter((m) => m.kind === 'renewal' && m.payload?.reason === 'fame').reduce((n, m) => n + m.payload.ask - m.payload.current, 0),
    hiredVeterans: state.crew.filter((o) => o.history.some((h) => /joined/i.test(h)) && o.tier === 'veteran' && !o.history.some((h) => h.includes('became a veteran'))).length,
  });
}
parentPort.postMessage(out);
