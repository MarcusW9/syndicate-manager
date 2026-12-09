// The full test suite (`npm test`): every file in tests/, the longest ones started first. Node runs files a few at a time in
// the order given, so a long file started late keeps the suite running after the rest are done (2026-12-09: the
// slow-tests pass; scripts/test-fast.mjs is the quick set). The list is only an order: every *.test.js file runs, listed or
// not, and a name here that no longer exists is skipped. Measured one file at a time (seconds), longest first.
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const LONGEST_FIRST = [
  'development.test.js', // ~215
  'runfight.test.js', // ~170 (its death rule moved to deathrule-1..3)
  'fame-sim.test.js', // ~130
  'squadsearch.test.js', // ~100
  'battle.test.js', // ~95
  'rivals-e2.test.js', 'rivals-e1.test.js', 'rivals-c3.test.js', // ~85-90
  'deathrule-1.test.js', 'deathrule-2.test.js', 'deathrule-3.test.js', // ~80
  'rivals.test.js', // ~80
  'heat.test.js', 'rules.test.js', 'incidents.test.js', 'handsoff.test.js', 'intake.test.js', // ~55-65
];
const dir = new URL('../tests/', import.meta.url).pathname;
const all = readdirSync(dir).filter((f) => f.endsWith('.test.js')).sort();
const first = LONGEST_FIRST.filter((f) => all.includes(f));
const files = [...first, ...all.filter((f) => !first.includes(f))].map((f) => dir + f);
const run = spawnSync(process.execPath, ['--test', ...files, ...process.argv.slice(2)], { stdio: 'inherit' });
process.exit(run.status ?? 1);
