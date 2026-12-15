// How many fights does a run have? (owner, 2026-12-14: "I'm hardly seeing them": measure first.) MEASURES ONLY.
//
//   node scripts/sim-fights-per-run.mjs [seeds=20] [date] [crew=fresh|seasoned] [orders=steady|cautious|committed|all]
//   VARIANT=<name> node scripts/sim-fights-per-run.mjs ...   (one of VARIANTS below, for this run only; the report's file name carries it)
//
// Every job in FIGHT_JOBS is played hands-off to the end on each approach (stealth, tech, con, loud), `seeds` times. A fight is a `battle`
// event with phase `start` in the run's events (a loud run's guards, a quiet run's failed danger roll, an alert-2 guard, an authored finale
// fight). Reported: fights a run (mean), the share of runs with none, one, two or more, rounds a fight, runs that ended early (an exit), and
// deaths, by approach and by job threat.
//
// crew: `fresh` is the starting crew (the weak case: it pulls back after its first fight more often); `seasoned` is the same crew with every
// stat +4, a pistol and a vest (tests/battle.test.js "a loud run fights every guard"), so a run lives past its first fight.
import { writeFileSync } from 'node:fs';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { autoRun } from '../src/core/autorun.js';
import { FIGHT_JOBS } from '../src/data/fights.js';
import { ZONE_POOLS, INCIDENTS } from '../src/data/incidents.js';
import { arm } from '../tests/play.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const SEEDS = Number(process.argv[2] ?? 20);
const DATE = process.argv[3] ?? new Date().toISOString().slice(0, 10);
const CREW = process.argv[4] ?? 'fresh';
const ORDERS_ARG = process.argv[5] ?? 'steady';
const ORDERS = ORDERS_ARG === 'all' ? ['cautious', 'steady', 'committed'] : [ORDERS_ARG];
const APPROACHES = ['loud', 'stealth', 'tech', 'con'];

// Variants: data changes for this run only, to compare levers before one ships. `before` undoes a shipped change, to measure against it.
const VARIANTS = {
  none: () => {},
  // The pools as they were before 2026-12-15 (the loud way in had a lock; no trouble incidents in tech and con).
  before: () => { ZONE_POOLS.in.loud = ['guard', 'lock']; ZONE_POOLS.in.tech = ['camera', 'lock']; ZONE_POOLS.in.con = ['checkpoint', 'staff']; ZONE_POOLS.inside.tech = ['sweep', 'camera']; ZONE_POOLS.inside.con = ['staff', 'checkpoint']; },
  // Levers tried on 2026-12-15 before the pools above shipped (docs/sims/fights-per-run-2026-12-15*): the trouble incidents a step
  // harder (harder) moved little; inside only (insideOnly) left fresh tech and con crews well under stealth's rate (about 0.22 a run against 0.35).
  harder: () => { INCIDENTS.response.diff = 1; INCIDENTS.blown.diff = 1; },
  insideOnly: () => { ZONE_POOLS.in.tech = ['camera', 'lock']; ZONE_POOLS.in.con = ['checkpoint', 'staff']; },
};
const VARIANT = process.env.VARIANT ?? 'none';
if (!VARIANTS[VARIANT]) throw new Error(`unknown VARIANT ${VARIANT}: ${Object.keys(VARIANTS).join(', ')}`);
VARIANTS[VARIANT]();
const OUT = new URL(`../docs/sims/fights-per-run-${DATE}${CREW === 'fresh' ? '' : `-${CREW}`}${VARIANT === 'none' ? '' : `-${VARIANT}`}.md`, import.meta.url);

const JOBS = Object.keys(FIGHT_JOBS).filter((id) => templateById(id));

function start(seed, id, approach, orders) {
  const g = createNewGame({ seed, startCrew: 'fresh' });
  if (CREW === 'seasoned') for (const op of g.crew) { for (const k of Object.keys(op.stats)) op.stats[k] = Math.min(20, op.stats[k] + 4); arm(g, op.id, 'pistol:verified', 'vest:verified'); }
  g.jobs = [];
  addOffer(g, id);
  const s = M.startMission(g, g.jobs[0].id, g.crew.slice(0, templateById(id).crewSize).map((o) => o.id), approach, { callIn: 'never', orders });
  return autoRun(s, orders).activeMission;
}

const blank = () => ({ runs: 0, fights: 0, none: 0, one: 0, many: 0, rounds: 0, exits: 0, deaths: 0 });
const add = (t, n, rounds, exit, deaths) => { t.runs++; t.fights += n; t.rounds += rounds; t.exits += exit; t.deaths += deaths; if (n === 0) t.none++; else if (n === 1) t.one++; else t.many++; };
const pct = (a, b) => `${(100 * a / b).toFixed(0)}%`;
const row = (name, t) => `| ${name} | ${t.runs} | ${(t.fights / t.runs).toFixed(2)} | ${pct(t.none, t.runs)} | ${pct(t.one, t.runs)} | ${pct(t.many, t.runs)} | ${t.fights ? (t.rounds / t.fights).toFixed(1) : '-'} | ${pct(t.exits, t.runs)} | ${t.deaths} |`;
const head = (first) => `| ${first} | runs | fights a run | none | one | two+ | rounds a fight | ended early | deaths |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |`;

const by = {}; // by[orders][kind][key]
let failed = 0;
for (const orders of ORDERS) {
  const o = (by[orders] = { approach: {}, threat: {}, job: {}, all: blank() });
  for (const id of JOBS) {
    const tpl = templateById(id);
    for (const ap of APPROACHES) {
      for (let seed = 1; seed <= SEEDS; seed++) {
        let am;
        try { am = start(seed, id, ap, orders); } catch { failed++; continue; }
        const ev = am.events ?? [];
        const n = ev.filter((e) => e.kind === 'battle' && e.phase === 'start').length;
        const rounds = ev.filter((e) => e.kind === 'battle' && e.phase === 'round').length;
        const exit = ev.some((e) => e.kind === 'exit') ? 1 : 0;
        const deaths = am.result?.deaths?.length ?? 0;
        for (const [map, key] of [[o.approach, ap], [o.threat, `threat ${tpl.threat}`], [o.job, `${id} (${ap})`]]) add(map[key] ??= blank(), n, rounds, exit, deaths);
        add(o.all, n, rounds, exit, deaths);
      }
    }
  }
}

const sorted = (m) => Object.entries(m).sort((a, b) => b[1].fights / b[1].runs - a[1].fights / a[1].runs);
const md = [
  `# Fights per run (${DATE}, ${CREW} crew${VARIANT === 'none' ? '' : `, variant ${VARIANT}`})`,
  '',
  `\`${VARIANT === 'none' ? '' : `VARIANT=${VARIANT} `}node scripts/sim-fights-per-run.mjs ${SEEDS} ${DATE} ${CREW} ${ORDERS_ARG}\`. ${JOBS.length} jobs x ${APPROACHES.length} approaches x ${SEEDS} seeds, ${CREW} crew, hands-off.${failed ? ` ${failed} runs threw and are left out.` : ''}`,
  '',
  ...ORDERS.flatMap((orders) => {
    const o = by[orders];
    return [
      `## ${orders[0].toUpperCase()}${orders.slice(1)} orders`, '',
      head('approach'), row('all runs', o.all), ...APPROACHES.map((a) => row(a, o.approach[a])), '',
      head('threat'), ...Object.entries(o.threat).sort().map(([k, t]) => row(k, t)), '',
      '**Fewest fights** (jobs x approach, quiet approaches only)', '', head('job'),
      ...sorted(o.job).filter(([k]) => !k.endsWith('(loud)')).reverse().slice(0, 10).map(([k, t]) => row(k, t)), '',
    ];
  }),
].join('\n');
writeFileSync(OUT, md);
console.log(md);
