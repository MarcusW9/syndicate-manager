// Could an expedition hold several fights? (drafts/PROPOSAL-journeys.md, 2026-12-24.) MEASURES ONLY; changes no rule.
//   node scripts/sim-journey-fights.mjs [seeds=200] [part]   (part: today, or crew:threats such as seasoned:3,4,5; none runs them all.
//   Each part prints rows of its own, so parts can run side by side.)
// 1. Today: how many expeditions reach a fight at all, by goal and crew.
// 2. A journey: today's expedition fights in a row, at the threats asked for, the same three runners, hands-off on steady orders. Wounds carry over
//    and nothing heals; anyone seriously hurt or worse sits out the rest; the trip ends on a pull-back or when nobody can fight.
import { createNewGame } from '../src/core/state.js';
import { sendExpedition, tickExpeditions, startExpeditionFight, expeditionThreat } from '../src/core/expeditions.js';
import { GOALS, EXPEDITION } from '../src/data/expeditions.js';
import { autoRun } from '../src/core/autorun.js';
import { closeMission } from '../src/core/mission.js';
import { copyState } from '../src/core/copy.js';
import { arm } from '../tests/play.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const SEEDS = Number(process.argv[2] ?? 200);
const PART = process.argv[3] ?? null;
const ROWS = ['fresh:1,1,1,1,1', 'fresh:2,2,2,2,2', 'fresh:3,3,3', 'fresh:1,2,3', 'seasoned:3,3,3,3,3', 'seasoned:4,4,4', 'seasoned:5,5,5', 'seasoned:3,4,5'];
const pct = (a, b) => `${Math.round((100 * a) / b)}%`;

function game(seed, crew) {
  const g = createNewGame({ seed, startCrew: 'fresh' });
  if (crew === 'seasoned') for (const op of g.crew) { for (const k of Object.keys(op.stats)) op.stats[k] = Math.min(20, op.stats[k] + 4); arm(g, op.id, 'pistol:verified', 'vest:verified'); }
  return g;
}

if (!PART || PART === 'today') {
console.log(`${SEEDS} seeds a row, three runners, the Docks.\n\n## Today\n\n| crew | goal | days | trips with a fight |\n| --- | --- | --- | --- |`);
for (const crew of ['fresh', 'seasoned']) for (const goal of Object.keys(GOALS)) {
  let fights = 0;
  for (let seed = 1; seed <= SEEDS; seed++) {
    const g = game(seed, crew);
    const s = copyState(sendExpedition(g, { goal, district: 'docks', crewIds: g.crew.slice(0, 3).map((o) => o.id) }));
    if (!s.expeditions?.active.length) throw new Error('not sent');
    for (let i = 0; i < GOALS[goal].days; i++) { s.day += 1; tickExpeditions(s); }
    if (s.inbox.some((m) => m.kind === 'expedition')) fights++;
  }
  console.log(`| ${crew} | ${goal} | ${GOALS[goal].days} | ${pct(fights, SEEDS)} |`);
}
}

if (!PART) console.log(`\n## A journey\n\n| crew | threat of each fight | trips that won fight 1, 2, 3 ... | rounds a fight | seriously hurt a trip (of 3) | deaths |\n| --- | --- | --- | --- | --- | --- |`);
const base = EXPEDITION.threat;
for (const row of PART ? (PART === 'today' ? [] : [PART]) : ROWS) {
  const [crew, list] = row.split(':'); const legs = list.split(',').map(Number); const LEGS = legs.length;
  const won = Array(LEGS).fill(0); let hurt = 0; let deaths = 0; let rounds = 0; let fights = 0;
  for (let seed = 1; seed <= SEEDS; seed++) {
    let s = copyState(game(seed, crew));
    const ids = s.crew.slice(0, 3).map((o) => o.id);
    const who = () => s.crew.filter((o) => ids.includes(o.id));
    for (let leg = 0; leg < LEGS; leg++) {
      const threat = legs[leg];
      const fit = who().filter((o) => ['healthy', 'light'].includes(o.condition.injury));
      if (!fit.length) break;
      s = copyState(s); s.day += 1;
      const e = { id: `j${seed}-${leg}`, goal: 'cash', district: 'docks', crewIds: fit.map((o) => o.id), startDay: s.day, days: 3, endDay: s.day + 3, progress: 0, prize: { cash: 0 }, facts: {}, log: [], finds: [], grew: [], waiting: false };
      s.expeditions = { active: [e], seq: 1 };
      EXPEDITION.threat = base; // expeditionThreat adds the district's step, so solve for the one asked
      EXPEDITION.threat = base + threat - expeditionThreat(e);
      startExpeditionFight(s, e, { auto: true });
      if (s.activeMission.threat !== threat) throw new Error('threat');
      const done = autoRun(s, 'steady');
      rounds += done.activeMission.events.filter((x) => x.kind === 'battle' && x.phase === 'round').length; fights++;
      const r = done.activeMission.result; deaths += r.deaths.length;
      s = closeMission(done);
      if (r.outcome !== 'completed') break;
      won[leg]++;
    }
    hurt += who().filter((o) => !['healthy', 'light'].includes(o.condition.injury)).length;
  }
  console.log(`| ${crew} | ${list.replaceAll(',', ', ')} | ${won.map((n) => pct(n, SEEDS)).join(', ')} | ${(rounds / fights).toFixed(1)} | ${(hurt / SEEDS).toFixed(2)} | ${deaths} |`);
}
