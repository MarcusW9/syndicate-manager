// The quick test set: everything except the slow files (long simulations over hundreds of games).
// Use it while working and before every push (2026-12-09); the full `npm test` runs in CI on every pull request and in the
// deploy, and by hand when a change touches risk, fights, death, growth, heat or the save shape (CLAUDE.md "Tests").
//
//   npm run test:fast
//
// Slow = over about 30 seconds on their own (measured 2026-10-29): development (growth sims), heat
// (season sims), fame-sim (60 runs of 78 weeks, on worker threads), rules (3,000 random missions), startcrew (early-game sims), squadsearch (the board's search against the full one it replaced) and runfight-sims (every fight job on every risk level, the death rule: about 22 minutes on its own when it sat in runfight.test.js, which set the whole suite's floor; measured 2026-12-09). If a file here
// becomes quick, take it off the list; if a new one gets slow, add it.
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const SLOW = new Set(['development.test.js', 'fame-sim.test.js', 'heat.test.js', 'rules.test.js', 'startcrew.test.js', 'squadsearch.test.js', 'runfight-sims.test.js']);
const dir = new URL('../tests/', import.meta.url).pathname;
const files = readdirSync(dir).filter((f) => f.endsWith('.test.js') && !SLOW.has(f)).map((f) => dir + f);
console.log(`Fast set: ${files.length} files (skipping ${[...SLOW].join(', ')}). The full npm test runs in CI; run it too when risk, fights, death, growth, heat or saves change.`);
const run = spawnSync(process.execPath, ['--test', ...files], { stdio: 'inherit' });
process.exit(run.status ?? 1);
