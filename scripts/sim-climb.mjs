// The climb to S by kind of work (core/development.js JOB_CAP): how many jobs a gifted rookie needs for B, A and S.
//
//   node scripts/sim-climb.mjs [seeds=3] [ceiling=20] [fit|pay]
//
// `fit` (default) plays the easiest job that uses their stat, `pay` the best paid. FOCUS=1: their own stat is their training focus.
// OLD=1: growth as it was before 2026-12-31. CAP='{"from":17,"step":1,"least":2}' and OUT=1.5 try other numbers. Shows the lowest, middle and highest
// over the seeds. About a minute for three seeds on four cores (docs/sims/climb-2026-12-31.md; the climber is tests/climb-sim.js).
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { JOB_CAP, XP } from '../src/core/development.js';
import { WORK, climb, jobsTo } from '../tests/climb-sim.js';

if (process.env.OLD) { Object.assign(JOB_CAP, { from: 999, least: 999 }); XP.craftOut = 0; }
if (process.env.CAP) Object.assign(JOB_CAP, JSON.parse(process.env.CAP));
if (process.env.OUT) XP.craftOut = Number(process.env.OUT);

if (process.send) process.on('message', (m) => (m ? process.send(climb(...m)) : process.exit(0)));
else {
  const [seeds, ceiling, pick] = [Number(process.argv[2] ?? 3), Number(process.argv[3] ?? 20), process.argv[4] ?? 'fit'];
  const queue = Array.from({ length: seeds }, (_, i) => i + 1).flatMap((seed) => Object.keys(WORK).map((n) => [n, seed, { jobs: 220, ceiling, pick, focus: process.env.FOCUS ? [WORK[n].stat] : [] }]));
  const all = [];
  await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, () => new Promise((done) => {
    const c = fork(new URL(import.meta.url).pathname, []);
    const next = () => c.send(queue.shift() ?? null);
    c.on('message', (r) => { all.push(r); next(); }); c.on('exit', done);
    next();
  })));
  const spread = (list) => { const l = list.sort((a, b) => a - b); return [l[0], l[Math.floor(l.length / 2)], l.at(-1)].map((v) => (Number.isFinite(v) ? v : '220+')).join('/'); };
  console.log(`${seeds} seeds, ceiling ${ceiling}, ${pick}; low/middle/high`);
  console.table(Object.fromEntries(Object.keys(WORK).map((n) => {
    const runs = all.filter((r) => r.name === n);
    const at = (j) => spread(runs.map((r) => r.stats[j - 1]).filter((v) => v != null));
    const rank = (score) => spread(runs.map((r) => jobsTo(r.score, score)));
    return [n, { 'at 10': at(10), 'at 22': at(22), 'at 50': at(50), 'at 100': at(100), 'at 200': at(200), 'jobs to B': rank(15), 'jobs to A': rank(17), 'jobs to S': rank(19), 'weeks for 200': spread(runs.map((r) => Math.round(r.days[199] / 7)).filter((v) => v)) }];
  })));
}
