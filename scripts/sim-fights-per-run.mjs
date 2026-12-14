// How many fights does a run have? (owner, 2026-12-14: "I'm hardly seeing them": measure first.) MEASURES ONLY.
//
//   node scripts/sim-fights-per-run.mjs [seeds=20] [date] [orders=steady]
//
// Every job in FIGHT_JOBS is played hands-off to the end on each approach (stealth, tech, con, loud) with a fresh starting crew, `seeds` times.
// A fight is a `battle` event with phase `start` in the run's events (the same for a loud run's guards, a quiet run's failed danger roll, an
// alert-2 guard and an authored finale fight). Reported: fights a run (mean), the share of runs with none, with one, with two or more, rounds
// a fight, and the same split by approach and by job threat. A fresh crew is the weak case: a grown crew passes more rolls, so it fights less
// on a quiet run.
import { writeFileSync } from 'node:fs';
import { begin, APPROACHES } from '../tests/runfight-helpers.js';
import { autoRun } from '../src/core/autorun.js';
import { templateById } from '../src/core/jobs.js';
import { FIGHT_JOBS } from '../src/data/fights.js';

const SEEDS = Number(process.argv[2] ?? 20);
const DATE = process.argv[3] ?? new Date().toISOString().slice(0, 10);
const ORDERS = process.argv[4] ?? 'steady';
const OUT = new URL(`../docs/sims/fights-per-run-${DATE}.md`, import.meta.url);

const JOBS = Object.keys(FIGHT_JOBS).filter((id) => templateById(id));
const blank = () => ({ runs: 0, fights: 0, none: 0, one: 0, many: 0, rounds: 0 });
const add = (t, n, rounds) => { t.runs++; t.fights += n; t.rounds += rounds; if (n === 0) t.none++; else if (n === 1) t.one++; else t.many++; };
const row = (name, t) => `| ${name} | ${t.runs} | ${(t.fights / t.runs).toFixed(2)} | ${(100 * t.none / t.runs).toFixed(0)}% | ${(100 * t.one / t.runs).toFixed(0)}% | ${(100 * t.many / t.runs).toFixed(0)}% | ${t.fights ? (t.rounds / t.fights).toFixed(1) : '-'} |`;
const head = (first) => `| ${first} | runs | fights a run | none | one | two+ | rounds a fight |\n| --- | --- | --- | --- | --- | --- | --- |`;

const byApproach = {}, byThreat = {}, byJob = {}, all = blank();
let failed = 0;
for (const id of JOBS) {
  const tpl = templateById(id);
  for (const ap of APPROACHES) {
    for (let seed = 1; seed <= SEEDS; seed++) {
      let am;
      try { am = autoRun(begin(seed, id, ap, { opts: { callIn: 'never', orders: ORDERS } }), ORDERS).activeMission; } catch { failed++; continue; }
      const ev = am.events ?? [];
      const n = ev.filter((e) => e.kind === 'battle' && e.phase === 'start').length;
      const rounds = ev.filter((e) => e.kind === 'battle' && e.phase === 'round').length;
      for (const [map, key] of [[byApproach, ap], [byThreat, `threat ${tpl.threat}`], [byJob, `${id} (${ap})`]]) add(map[key] ??= blank(), n, rounds);
      add(all, n, rounds);
    }
  }
}

const sorted = (m) => Object.entries(m).sort((a, b) => b[1].fights / b[1].runs - a[1].fights / a[1].runs);
const md = [
  `# Fights per run (${DATE})`,
  '',
  `\`node scripts/sim-fights-per-run.mjs ${SEEDS} ${DATE} ${ORDERS}\`. ${JOBS.length} jobs x ${APPROACHES.length} approaches x ${SEEDS} seeds, fresh starting crew, ${ORDERS} orders, hands-off.${failed ? ` ${failed} runs threw and are left out.` : ''}`,
  '',
  '## Everything', '', head('all'), row('all runs', all), '',
  '## By approach', '', head('approach'), ...APPROACHES.map((a) => row(a, byApproach[a])), '',
  '## By threat', '', head('threat'), ...Object.entries(byThreat).sort().map(([k, t]) => row(k, t)), '',
  '## Fewest fights (jobs x approach, quiet approaches only)', '', head('job'),
  ...sorted(byJob).filter(([k]) => !k.endsWith('(loud)')).reverse().slice(0, 15).map(([k, t]) => row(k, t)), '',
].join('\n');
writeFileSync(OUT, md);
console.log(md);
