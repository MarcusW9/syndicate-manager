// The full test suite (`npm test`): every file in tests/, the longest ones started first. Node runs files a few at a time in
// the order given, so a long file started late keeps the suite running after the rest are done (2026-12-09: the
// slow-tests pass; scripts/test-fast.mjs is the quick set). The list is only an order: every *.test.js file runs, listed or
// not, and a name here that no longer exists is skipped. Measured one file at a time (seconds, four at once), longest first.
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const LONGEST_FIRST = [ // re-measured 2026-12-09, after the copy, fit and roster changes
  'development.test.js', // ~250
  'fame-sim.test.js', // ~150
  'deathrule-1.test.js', 'deathrule-2.test.js', 'deathrule-3.test.js', // ~115
  'heat.test.js', // ~105
  'squadsearch.test.js', 'runfight-sims.test.js', 'battle.test.js', // ~80-85 (runfight's long sweeps moved to runfight-sims, 2026-12-09)
  'handsoff.test.js', 'rivals-e2.test.js', 'rivals-e1.test.js', // ~65-75
  'rivals-c3.test.js', 'rivals.test.js', 'rules.test.js', 'intake.test.js', 'climb.test.js', // ~50-55
]
const dir = new URL('../tests/', import.meta.url).pathname;
const all = readdirSync(dir).filter((f) => f.endsWith('.test.js')).sort();
const first = LONGEST_FIRST.filter((f) => all.includes(f));
const files = [...first, ...all.filter((f) => !first.includes(f))].map((f) => dir + f);
const run = spawnSync(process.execPath, ['--test', ...files, ...process.argv.slice(2)], { stdio: 'inherit' });
process.exit(run.status ?? 1);
