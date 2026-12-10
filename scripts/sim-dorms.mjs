// The dorm tiers (owner, 2026-12-09: Bunks, Capsules, Pods; data/hallBuild.js DORM_TIERS): are they worth their price,
// and do they tip the game? A careful player runs every job the free crew can staff (tests/play.js playWeeks), and on a
// chosen week every dorm in the home hall goes up to a tier, paid for then. Reports at weeks 13 and 26, over seeds:
// median cash (after paying), how many runners are free on an average day, mean fatigue, runner-days spent fatigued (over
// 60: -2 to every stat), runner-days spent hurt, and
// deaths (which must not move: a dorm only changes rest and healing at home).
//
//   node scripts/sim-dorms.mjs [seeds=40]

import { playWeeks, carefulPolicy } from '../tests/play.js';
import { DORM_TIERS } from '../src/data/hallBuild.js';
import { dormsOf } from '../src/core/hallrooms.js';
import { availability } from '../src/core/crew.js';
import { moveCash } from '../src/core/money.js';

const SEEDS = Number(process.argv[2] ?? 40);
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const mean = (a) => a.reduce((n, x) => n + x, 0) / Math.max(1, a.length);

/** Every dorm of the home hall up to `tier` on `day`, paid for. */
const upgrade = (tier, day) => (s) => {
  if (s.day !== day) return;
  const hall = s.halls[0];
  for (const d of dormsOf(hall)) {
    while ((d.tier ?? 0) < tier) { d.tier = (d.tier ?? 0) + 1; moveCash(s, -DORM_TIERS[d.tier].cost, 'sim: dorm tier'); }
  }
};

const CASES = [
  ['Bunks (as now)', 0, 0],
  ['Capsules from day 8', 1, 8],
  ['Pods from day 8', 2, 8],
  ['Capsules from day 29', 1, 29],
  ['Pods from day 57', 2, 57],
];

for (const weeks of [13, 26]) {
  console.log(`\n-- week ${weeks} (${SEEDS} seeds) --`);
  for (const [name, tier, day] of CASES) {
    const cash = []; const free = []; const fatigue = []; const hurt = []; let deaths = 0; const tired = [];
    for (let seed = 1; seed <= SEEDS; seed++) {
      const fr = []; const fa = []; let h = 0; let t = 0;
      const look = (s) => {
        upgrade(tier, day)(s);
        fr.push(s.crew.filter((o) => availability(s, o).ok).length);
        fa.push(mean(s.crew.map((o) => o.condition.fatigue)));
        h += s.crew.filter((o) => (o.condition.injuryDays ?? 0) > 0).length;
        t += s.crew.filter((o) => o.condition.injury !== 'dead' && o.condition.fatigue > 60).length;
      };
      const r = playWeeks(weeks, seed, carefulPolicy, { startCrew: 'pick', onDay: look });
      cash.push(r.state.cash); free.push(mean(fr)); fatigue.push(mean(fa)); hurt.push(h); tired.push(t); deaths += r.deaths;
    }
    console.log(`${name.padEnd(22)} cash ${String(median(cash)).padStart(7)} · free a day ${mean(free).toFixed(2)} · fatigue ${mean(fatigue).toFixed(1)} · tired runner-days ${mean(tired).toFixed(1)} · hurt runner-days ${mean(hurt).toFixed(1)} · deaths ${deaths}`);
  }
}
