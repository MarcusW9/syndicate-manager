// Days from 15 to 19 on each source of growth on its own: age 20, no mentor, ceiling 20, up to four years. OLD=1 is growth before 2026-12-31.
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const { gainXp, growAway, JOB_CAP } = await import('../../../src/core/development.js');
const { createNewGame } = await import('../../../src/core/state.js');
const { makeRookie } = await import('../../../tests/develop-sim.js');
const { RUN } = await import('../../../src/data/ninesRun.js');
const { SIDE_XP_PER_DAY } = await import('../../../src/core/sidetasks.js');
const { EXPEDITION } = await import('../../../src/data/expeditions.js');
if (process.env.OLD) Object.assign(JOB_CAP, { from: 999, least: 999, day: 1 });
const daysTo = (start, end, step, focus) => {
  const op = Object.assign(makeRookie({ role: 'muscle', start, ceiling: 20, focus }), { tier: 'pro' }); const s = createNewGame({ seed: 1 });
  for (let d = 0; d < 1456; d++) { step(s, op, d); if (op.stats.combat >= end) return d + 1; }
  return 'over 1456';
};
const day = (s, op, stat, n) => growAway(s, op, [op], stat, n, 1, [], 'x');
const SOURCES = {
  'the Nines, every day': (s, op, d) => day(s, op, RUN.stats[d % RUN.stats.length], RUN.xpPerDay),
  'a post, every day (Shooting and Nerve)': (s, op, d) => day(s, op, d % 2 ? 'cool' : 'combat', 1),
  'a 2-day training task a week': (s, op, d) => { if (d % 7 === 0) gainXp(op, [op], 'combat', SIDE_XP_PER_DAY.training * 2, d, 1, {}); },
  'journeys back to back (11 days, 5 fights, 4 rounds of shooting each)': (s, op, d) => { const t = d % 11; if (t === 0) return; if (t % 2 === 0) { const l = {}; gainXp(op, [op], 'combat', 4, d, 1, l); growAway(s, op, [op], 'combat', EXPEDITION.xpFight, 1, [], 'x', process.env.OLD ? {} : l); } else day(s, op, ['stealth', 'social', 'tech', 'combat'][(d >> 1) % 4], EXPEDITION.xpPerDay); },
  'loud jobs, 70 a year (9 points earned a job)': (s, op, d) => { if (d % 26 % 5.2 < 1) gainXp(op, [op], 'combat', 9, d, 1, {}); },
  'loud jobs, 120 a year (9 points earned a job)': (s, op, d) => { if (d % 3 === 0) gainXp(op, [op], 'combat', 9, d, 1, {}); },
};
for (const [name, step] of Object.entries(SOURCES)) console.log(name.padEnd(70), [[9, 12], [15, 19]].flatMap(([a, b]) => [[], ['combat']].map((f) => `${a} to ${b}${f.length ? ' focus' : ''}: ${daysTo(a, b, step, f)}`)).join(' | '));
