// Fame balance (renown slice 3, 2026-11-03): 60 careful 78-week runs from a fresh start, hiring
// above ¥10,000 (tests/play.js playWeeks), split over worker threads (tests/fame-sim-worker.js).
// Slow: about two minutes alone (both arms); npm run test:fast skips it.
//
// The Elite bands are the owner's target (2026-11-03): first Elite around week 20-30, one or two
// by week 52. Measured with Elite at 60 jobs at their level: first Elite at a median week 26.5
// (23 to 35, 98% of runs in 20-30), every run had one, two Elites by week 52 in 56 runs of 60
// (one in 3, three in 1), none lapsed. With the proposal's 20 at-level jobs it was week 12 and
// four by week 52 (docs/design/2026-11.md). The veteran band is from 2027-01-02, when veteran moved
// to level 10: the first at a median week 32, in every run (week 44 at main stat 16 and 50 jobs). Nobody died, before or after this
// slice (the same 60 runs without it end with identical cash).
//
// Fame's payoffs (slice 4, 2026-11-04): median cash at week 52 was ¥39,750 before them and
// ¥40,450 after (+1.8%); the owner's band is within 10% either way. Named offers: a median of 7 a
// run, 5.5 of them paid with the named runner on the job. Fame pay asks don't show here (playWeeks
// never answers pay-rise messages, and a new ask waits while one is open); if every one were
// accepted they'd cost a median ¥840 by week 52, about what named offers bring in.
//
// Re-baselined 2026-11-04 (docs/design/2026-11.md): 25 drafted jobs joined the board's pool, several
// of them paying ¥5,000-7,000, and the same runs end with more cash. Without the payoffs (named
// offers off, recruit weights back to 50/38/12) the median at week 52 is ¥43,570; with them ¥44,920
// (+3.1%). The sim hires at most five and buys nothing, so this number is mostly unspent cash and will
// need another look when the crew can grow past five or there are more things to buy.
//
// Re-baselined 2026-11-07 (docs/design/2026-11.md, heists): Madam Rao's heist comes to every run
// (reputation 15) and pays ¥11,000 plus three extra prep jobs. Without the payoffs the median at
// week 52 is now ¥62,820; with them ¥63,660 (+1.3%). The band is unchanged.
// Again 2026-11-07, when Madam Rao's own six prep jobs replaced the stand-ins (threat 2, ¥3,200-4,000
// each, against ¥1,400-2,500): ¥73,900 without the payoffs, ¥75,000 with them (+1.5%).
//
// Re-baselined 2026-11-15 (docs/design/2026-11.md, The Wrong Fare): the new walk-in job pays ¥6,500 and
// the median at week 52 with the payoffs is now ¥84,040. The baseline is set to 82,800 (84,040 less the
// payoffs' +1.5%); that is derived, not measured with the payoffs off. The sim buys nothing, so this is
// mostly unspent cash, and the owner expects more to spend on later.
//
// Paired since 2026-12-11 (docs/design/2026-11.md): the money check no longer compares against a fixed number
// (CASH52_BEFORE_PAYOFFS: 82,800 from 2026-11-15, 71,730 from 11-17, 95,940 from 11-24, 79,930 from 12-04, 92,960 and then 78,240 on 12-11 for the rising alert and main's new jobs and born traits). It plays the same
// 60 seeds a second time to week 52 with fame's payoffs off (tests/fame-sim-worker.js, payoffs: false) and compares
// the two medians. Why: over 1,200 seeds (20 disjoint sets of 60) the median at week 52 of a 60-seed set moved 7.9%
// (one standard deviation; the worst set 14.9% from the 1,200-seed median), so a 10% band around a fixed number failed
// about one time in five on seed noise alone, and any rule that changes a single roll re-draws every run after it.
// The paired gap is steady: fame's payoffs add 1.3% (median and mean, 1,200 seeds), 0.0% to 2.2% per set of 60
// (standard deviation 0.7%). Re-checked on main after the rising alert, new jobs and born traits (240 seeds): +1.7%,
// 0.0% to 3.9% per set of 60, the arms still correlated at 1.00. The owner's band stays: within 10% either way.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Worker } from 'node:worker_threads';
import { cpus } from 'node:os';

const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);
const WEEKS = 78;
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

// payoffs: false plays the same seeds with fame's payoffs off, to week 52 only (all the cash check reads).
function playAll({ weeks = WEEKS, payoffs = true } = {}) {
  const n = Math.max(1, Math.min(4, cpus().length));
  const parts = Array.from({ length: n }, (_, k) => SEEDS.filter((s) => s % n === k));
  return Promise.all(parts.map((seeds) => new Promise((ok, fail) => {
    const w = new Worker(new URL('./fame-sim-worker.js', import.meta.url), { workerData: { seeds, weeks, payoffs, lead: process.env.SIM_LEAD === '1' } });
    w.once('message', ok); w.once('error', fail);
  }))).then((r) => r.flat());
}

test('fame over 78 careful weeks: when Elite arrives, how common it is, deaths unchanged', { timeout: 30 * 60 * 1000 }, async () => {
  const runs = await playAll();
  const without = await playAll({ weeks: 52, payoffs: false });
  assert.equal(runs.length, SEEDS.length);
  assert.equal(without.length, SEEDS.length);
  const firsts = runs.map((r) => r.firstElite).filter((w) => w != null);
  const share = firsts.length / runs.length;
  const m = median(firsts);
  const by52 = median(runs.map((r) => r.elitesBy52));
  const lapsed = runs.filter((r) => r.lapses > 0).length / runs.length;
  const vets = runs.map((r) => r.firstVeteran).filter((w) => w != null);
  const deathsPerRun = runs.reduce((n, r) => n + r.deaths, 0) / runs.length;
  const cash52 = median(runs.map((r) => r.cash52));
  const cash52Without = median(without.map((r) => r.cash52));
  const named = median(runs.map((r) => r.namedOffers));
  console.log({ share, medianFirstElite: m, earliest: Math.min(...firsts), latest: Math.max(...firsts), elitesBy52: by52, lapsed, veteranShare: vets.length / runs.length, medianFirstVeteran: median(vets), deathsPerRun, cash52, cash52Without, named });

  // Elite: the owner's target, first around week 20-30, one or two by week 52.
  assert.ok(Math.min(...firsts) >= 12, 'Elite needs twelve active weeks');
  assert.ok(m >= 20 && m <= 30, `median first Elite week ${m}`);
  assert.ok(firsts.filter((w) => w >= 20 && w <= 30).length / runs.length >= 0.8, 'most runs get their first Elite in weeks 20-30');
  assert.ok(share >= 0.9, `runs with an Elite by week 78: ${share}`);
  assert.ok(by52 >= 1 && by52 <= 2, `median Elites by week 52: ${by52}`);
  assert.ok(runs.filter((r) => r.elitesBy52 >= 4).length / runs.length <= 0.1, 'four or more Elites by week 52 stays rare');
  assert.ok(lapsed <= 0.1, `runs where an Elite lapsed: ${lapsed}`);
  // Promotion: a veteran in most long runs. Level 10 since 2027-01-02 (median week 32); it was main stat 16 and 50 jobs (week 44).
  assert.ok(vets.length / runs.length >= 0.8, `runs with a promoted veteran: ${vets.length / runs.length}`);
  assert.ok(median(vets) >= 24 && median(vets) <= 40, `median first veteran week ${median(vets)}`);
  // Money: fame's payoffs keep median cash at week 52 within 10% of the same runs without them (paired, 2026-12-11).
  assert.ok(Math.abs(cash52 - cash52Without) / cash52Without <= 0.1, `median cash at week 52: ${cash52} with fame's payoffs, ${cash52Without} without`);
  // Named offers: a handful a run once there's an Elite (about one week in five, from week ~26).
  assert.ok(named >= 3 && named <= 12, `median named offers a run: ${named}`);
  // Deaths: the rules test's band (under 0.1 a run); 0 on these runs before and after this slice.
  assert.ok(deathsPerRun < 0.1, `deaths per run ${deathsPerRun}`);
});
