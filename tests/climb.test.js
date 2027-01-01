// The even climb to S (2026-12-31; core/development.js JOB_CAP; numbers in docs/sims/climb-2026-12-31.md): a gifted runner, at work from 20
// with a mentor, reaches S-rank at about 150 to 200 jobs whatever kind of work they do, and still improves in their first weeks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WORK, climb, jobsTo } from './climb-sim.js';

for (const [i, name] of Object.keys(WORK).entries()) {
  test(`the climb: ${name}`, () => {
    const run = climb(name, i + 1, { jobs: 210 });
    const [b, a, s] = [15, 17, 19].map((n) => jobsTo(run.score, n));
    assert.ok(run.stats[21] >= 12, `${run.stats[21]} after 22 jobs, from 11`);
    assert.ok(b >= 18 && b <= 65, `B after ${b} jobs`);
    assert.ok(a >= 65 && a <= 125, `A after ${a} jobs`);
    assert.ok(s >= 140 && s <= 205, `S after ${s} jobs`);
  });
}

test('a training focus on their own best stat helps, but is no shortcut', () => {
  const s = jobsTo(climb('Stealth', 3, { jobs: 210, focus: ['stealth'] }).score, 19);
  assert.ok(s >= 130 && s <= 152, `S after ${s} jobs`);
});
