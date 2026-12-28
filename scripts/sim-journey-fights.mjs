// Journeys, played day by day with the real code, every fight left to the crew on steady orders, the big one gone into (core/expeditions.js). MEASURES ONLY.
//   node scripts/sim-journey-fights.mjs [seeds=100] [part]     part: crew:division:size, such as fresh:0:3 or seasoned:3:3 (none: all, slower)
//   PLACE=nines sends them all to a place by name (data/expeditions.js EXPEDITION_PLACES), DISTRICT=oldTown to one district; PLACE_LAST='[4,4]' tries other waves there.
//   Each part prints its own rows, so parts can run side by side. ROAD_SIZES / ROAD_LEVEL='{"hp":10}' try other numbers.
// Division is data/pyramid.js DIVISIONS' index (0 Back Rooms ... 5 Great). fresh: the starting crew; seasoned: the same with every stat +4,
// a pistol and a vest. The report from before journeys (one fight, on a bad last day) is docs/sims/journey-fights-2026-12-24.md.
import { createNewGame } from '../src/core/state.js';
import { sendExpedition, expeditionsOut, expeditionOdds } from '../src/core/expeditions.js';
import { raidLevel } from '../src/core/raids.js';
import { GOALS, ROAD, EXPEDITION_DISTRICTS, EXPEDITION_PLACES } from '../src/data/expeditions.js';
import { advanceDay } from '../src/core/time.js';
import { arm } from '../tests/play.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const SEEDS = Number(process.argv[2] ?? 100);
const PARTS = process.argv[3] ? [process.argv[3]] : ['fresh:0:3', 'fresh:2:3', 'seasoned:0:3', 'seasoned:2:3', 'seasoned:3:3', 'seasoned:4:3', 'seasoned:5:3', 'fresh:0:2'];
if (process.env.ROAD_SIZES) Object.assign(ROAD.sizes, JSON.parse(process.env.ROAD_SIZES));
if (process.env.PLACE_LAST) EXPEDITION_PLACES[process.env.PLACE].last = JSON.parse(process.env.PLACE_LAST);
if (process.env.ROAD_LEVEL) for (const l of ROAD.byLevel.filter(Boolean)) Object.assign(l, JSON.parse(process.env.ROAD_LEVEL));
const pct = (a, b) => `${Math.round((100 * a) / b)}%`;

if (!process.argv[3]) console.log('| crew | level | runners | goal | goal met | small fights not won, a journey |  hurt badly a journey | carried home | deaths | big fight, as shown |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const part of PARTS) {
  const [crew, division, size] = part.split(':');
  for (const goal of Object.keys(GOALS)) {
    const n = { met: 0, failed: 0 }; let hurt = 0; let deaths = 0; let haul = 0; let through = 0; let last = 0; let level = 0;
    for (let seed = 1; seed <= SEEDS; seed++) {
      let s = createNewGame({ seed, startCrew: 'fresh' });
      s.nines.trouble = { until: 7 }; // the Nines can only be picked while the Silver Fan pushes back (core/nines.js)
      if (s.pyramid) s.pyramid.division = Number(division);
      if (crew === 'seasoned') for (const op of s.crew) { for (const k of Object.keys(op.stats)) op.stats[k] = Math.min(20, op.stats[k] + 4); arm(s, op.id, 'pistol:verified', 'vest:verified'); }
      level = raidLevel(s);
      const ids = s.crew.slice(0, Number(size)).map((o) => o.id); const place = process.env.PLACE ?? null; const district = EXPEDITION_PLACES[place]?.district ?? process.env.DISTRICT ?? EXPEDITION_DISTRICTS[seed % EXPEDITION_DISTRICTS.length];
      const odds = expeditionOdds(s, goal, ids, district, place); last += odds.last.win;
      s = sendExpedition(s, { goal, district, place, crewIds: ids });
      for (let i = 0; i < GOALS[goal].days + 2 && expeditionsOut(s).length; i++) { for (const m of s.inbox) if (m.blocking) m.blocking = false; s = advanceDay(s); }
      const r = s.inbox.find((m) => m.timeline?.expedition);
      if (!r) throw new Error(`${part} ${goal} ${seed}: no report`);
      n[r.timeline.expedition.outcome]++;
      const text = r.timeline.outcome.map((o) => o.text).join(' ');
      through += Number(/Got past (\d)/.exec(text)?.[1] ?? 0);
      haul += Number((/Picked up on the way: ¥([\d,]+)/.exec(text)?.[1] ?? '0').replaceAll(',', ''));
      deaths += s.memorial.length;
      hurt += s.crew.filter((o) => ids.includes(o.id) && !['healthy', 'light'].includes(o.condition.injury)).length;
    }
    console.log(`| ${crew} | ${level} | ${size} | ${goal} | ${pct(n.met, SEEDS)} | ${(through / SEEDS).toFixed(2)} | ${(hurt / SEEDS).toFixed(2)} | ¥${Math.round(haul / SEEDS)} | ${deaths} | ${pct(last, SEEDS)} |`);
  }
}
