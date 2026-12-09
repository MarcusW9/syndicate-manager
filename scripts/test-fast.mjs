// The quick test set: everything except the slow files (long simulations over hundreds of games).
// Use it while working; `npm test` (the full suite) still runs before every push and in the deploy.
//
//   npm run test:fast
//
// Slow = over about 30 seconds on their own (re-measured 2026-12-09, after the slow-tests pass; was 2026-10-29): the long sims
// (development, fame-sim, heat, rules, squadsearch, intake), the death rule's three shards (deathrule-1..3), the fight files that
// play every job (runfight, battle, handsoff) and the other tongs' year-long cities (rivals, rivals-c3, -e1, -e2). If a file here
// becomes quick, take it off the list; if a new one gets slow, add it.
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const SLOW = new Set([
  'development.test.js', 'fame-sim.test.js', 'heat.test.js', 'rules.test.js', 'squadsearch.test.js', 'intake.test.js',
  'deathrule-1.test.js', 'deathrule-2.test.js', 'deathrule-3.test.js', 'runfight.test.js', 'battle.test.js', 'handsoff.test.js',
  'rivals.test.js', 'rivals-c3.test.js', 'rivals-e1.test.js', 'rivals-e2.test.js',
]);
const dir = new URL('../tests/', import.meta.url).pathname;
const files = readdirSync(dir).filter((f) => f.endsWith('.test.js') && !SLOW.has(f)).map((f) => dir + f);
console.log(`Fast set: ${files.length} files (skipping ${[...SLOW].join(', ')}). Run npm test before pushing.`);
const run = spawnSync(process.execPath, ['--test', ...files], { stdio: 'inherit' });
process.exit(run.status ?? 1);
