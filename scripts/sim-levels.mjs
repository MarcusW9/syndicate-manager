// Levels step 2 (drafts/PLAN-levels.md): how much raw experience (`op.xp`, core/development.js gainXp) a runner banks per
// main job in careful play, and when the level curve (data/builds.js LEVELS) puts them at each level.
//
//   node scripts/sim-levels.mjs [jobs]
//
// A rookie of each role works `jobs` careful jobs (tests/develop-sim.js, the growth sims' career) across eight seeds.
// Prints experience per job early and late, and the job count at which the median runner reaches levels 2, 5 and 10.
// Target (the plan): level 2 after about four main jobs, level 10 near 45 to 50.
import { developRookie } from '../tests/develop-sim.js';
import { levelOf, xpForLevel } from '../src/core/levels.js';

const JOBS = Number(process.argv[2] ?? 60);
const ROLES = ['infiltrator', 'muscle', 'medic', 'tech', 'face', 'driver'];
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

const rows = [];
for (const role of ROLES) for (const seed of SEEDS) {
  const trail = [];
  developRookie(seed, { role, ceiling: 17 }, { jobs: JOBS, onJob: (op, n) => trail.push(op.xp ?? 0) });
  rows.push({ role, seed, trail });
}
const at = (n) => rows.map((r) => r.trail[n - 1]).filter((x) => x != null);
const perJob = (from, to) => median(rows.filter((r) => r.trail.length >= to).map((r) => (r.trail[to - 1] - (from ? r.trail[from - 1] : 0)) / (to - from)));
const reach = (lvl) => median(rows.map((r) => { const i = r.trail.findIndex((x) => x >= xpForLevel(lvl)); return i < 0 ? Infinity : i + 1; }));
console.log({ runs: rows.length, xpPerJob_1to4: +perJob(0, 4).toFixed(2), xpPerJob_1to20: +perJob(0, 20).toFixed(2), xpPerJob_20to50: +perJob(20, Math.min(50, JOBS)).toFixed(2),
  medianXpAt4: +median(at(4)).toFixed(1), medianXpAt48: +(median(at(48)) ?? 0).toFixed(1),
  byRole: Object.fromEntries(ROLES.map((role) => [role, +median(rows.filter((r) => r.role === role).map((r) => r.trail[r.trail.length - 1] / r.trail.length)).toFixed(2)])),
  level2At: reach(2), level5At: reach(5), level10At: reach(10), levelAfterAll: median(rows.map((r) => levelOf({ xp: r.trail[r.trail.length - 1] }))) });
