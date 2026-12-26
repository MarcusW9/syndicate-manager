// Docks fights before and after the crates were joined into long containers (2026-12-22, the fight look slice 3; data/sites.js DOCKS).
//   node scripts/sim-docks-crates.mjs [seeds=24]
// Every Docks job with a yard of its own, seeds 1..N, a loud approach, the job's crew size from a fresh crew, no call-ins, cautious, steady and
// committed, played hands-off by core/autorun.js. Each run is played twice on the same seed and the same offer id (so the same way in, layout
// and target): on the old crates, kept below, and on the yard as it is now. Three crews: as they come; the first runner with a shotgun; all of
// them with one. Where people stand reaches the rules only through the shotgun's cone (core/fight.js roundLayout), so the first crew should
// play the same to the last roll. It plays a twelfth of the seeds and the all-shotgun crew half. Seeds are shared out over the processor's cores.
// Prints cover spots per side, then per crew: fights won, jobs done, rounds, runners down, deaths, HP lost, with the paired difference and
// its 95% range (over runs), and how many runs differ at all.
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { PLOTS, allSites } from '../src/data/sites.js';
import { MISSIONS } from '../src/data/missions.js';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { autoStep } from '../src/core/autorun.js';
import { makeItem } from '../src/core/gear.js';
import { fightSpots } from '../src/core/fightspots.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const crate = (x, y, w = 27, h = 14) => ({ t: 'rect', cls: 'sp-cover', x, y, w, h });
const row = (x, y, n, more = {}) => ({ t: 'row', cls: 'sp-cover', x, y, w: 27, h: 14, step: 31, n, ...more });
/** The crates as they were, in the order they were drawn (the order breaks ties between spots). */
export const OLD = {
  stacks: [row(16, 100, 2), row(16, 150, 2), row(130, 156, 3), row(114, 44, 2), crate(250, 160, 22, 12), row(16, 124, 2), row(130, 176, 3), row(16, 172, 2),
    row(140, 70, 2), crate(208, 48), row(292, 120, 3, { w: 20, h: 12, step: 22, axis: 'y' }), crate(18, 66, 22, 12), crate(18, 82, 22, 10)],
  open: [row(16, 150, 2), row(140, 160, 2), crate(208, 48), crate(24, 104, 18, 12), crate(60, 176, 18, 12), crate(146, 72, 20, 12), crate(292, 140, 20, 12),
    crate(18, 70, 18, 12), crate(200, 178, 18, 12)],
  'container-409': [crate(50, 40), crate(80, 40)],
};
const D = PLOTS.docks;
const parts = [...D.covers, ...D.targets].filter((p) => OLD[p.id]); // the yards added since (2026-12-25) never had the old crates
const now = new Map(parts.map((p) => [p.id, p.shapes]));
/** Lay the Docks out on the old crates, or as they are now. */
export const useYard = (old) => { for (const p of parts) p.shapes = !old ? now.get(p.id) : [...OLD[p.id], ...now.get(p.id).filter((s) => s.cls !== 'sp-cover')]; };

const RISKS = ['cautious', 'steady', 'committed'];
const CREWS = { 'as they come': 0, 'one shotgun': 1, 'all shotguns': 9 };
const SHARE = { 'as they come': 1 / 12, 'one shotgun': 1, 'all shotguns': 1 / 2 }; // of the seeds: the first crew only has to show it plays the same
const JOBS = Object.values(MISSIONS).filter((m) => m.district === 'docks' && !m.maps).map((m) => m.id);
const KEYS = ['fights', 'won', 'done', 'rounds', 'down', 'dead', 'hp'];

function run(id, seed, risk, guns) {
  const s = createNewGame({ seed, startCrew: 'fresh' });
  s.jobs = []; addOffer(s, id); s.jobs[0].id = `yard-${id}-${seed}`; // the yard is hashed from the offer's id
  const crew = s.crew.slice(0, templateById(id).crewSize);
  crew.slice(0, guns).forEach((o) => { o.gear = { ...(o.gear ?? {}), weapon: makeItem(s, 'shotgun', 'standard') }; });
  let st = M.startMission(s, s.jobs[0].id, crew.map((o) => o.id), 'loud', { callIn: 'never', orders: risk });
  if (!st.activeMission) return null;
  st.activeMission.orders = risk; st.activeMission.callIn = 'never';
  for (let g = 0; g < 400 && !st.activeMission.done; g++) { const n = autoStep(st, { force: true }); if (n === st) break; st = n; }
  const t = Object.fromEntries(KEYS.map((k) => [k, 0]));
  const low = {}; const down = new Set(); const dead = new Set(); let max = {};
  for (const e of st.activeMission.events.filter((x) => x.kind === 'battle')) {
    if (e.phase === 'start') t.fights += 1;
    if (e.phase === 'round') t.rounds += 1;
    if (e.phase === 'end' && e.how === 'won') t.won += 1; // not 'extracted', 'gone', 'leftBehind'...
    for (const r of e.runners ?? []) { max[r.id] = r.maxExact; low[r.id] = Math.min(low[r.id] ?? Infinity, r.hpExact); if (r.down) down.add(r.id); }
    for (const [u, x] of Object.entries(e.stage?.units ?? {})) if (x.side !== 'enemy') { if (x.stance === 'down') down.add(u); if (x.stance === 'dead') { down.add(u); dead.add(u); } }
  }
  t.done = st.activeMission.result?.outcome === 'completed' || st.activeMission.result === 'completed' ? 1 : 0;
  t.down = down.size;
  t.dead = crew.filter((o) => !st.crew.some((c) => c.id === o.id && !c.dead)).length || dead.size;
  t.hp = Object.keys(low).reduce((n, k) => n + Math.max(0, max[k] - Math.max(0, low[k])), 0);
  return { t, trace: JSON.stringify(st.activeMission.events.map((e) => [e.kind, e.phase, e.text, (e.lines ?? []).map((l) => [l.key, l.damage, l.success])])) };
}

function part(seeds, N) {
  const out = [];
  for (const crew of Object.keys(CREWS)) for (const seed of seeds.filter((x) => x <= Math.max(1, Math.round(N * SHARE[crew])))) for (const id of JOBS) for (const risk of RISKS) {
    const [a, b] = [true, false].map((old) => { useYard(old); return run(id, seed, risk, CREWS[crew]); });
    if (a && b) out.push({ crew, risk, a: a.t, b: b.t, same: a.trace === b.trace });
  }
  return out;
}

function report(rows, seeds) {
  const mean = (l) => l.reduce((x, y) => x + y, 0) / Math.max(1, l.length);
  const spots = {};
  for (const old of [true, false]) {
    useYard(old);
    for (const { variant, site } of allSites().filter((x) => x.key === 'docks')) for (const zone of ['in', 'inside', 'target']) {
      const s = fightSpots(site, zone, { crew: 7, guards: 4 }); const k = `${variant.split('+')[1]} / ${zone}`;
      const c = (l, w) => l.filter((x) => x.cover === w).length;
      ((spots[k] ??= {})[old] ??= []).push(['crew', 'guards'].flatMap((x) => ['full', 'half'].map((w) => c(s[x], w))));
    }
  }
  useYard(false);
  console.log('Cover spots (full + half), averaged over the ways in and targets\n| layout / zone | crew before | crew after | enemies before | enemies after |\n| --- | --- | --- | --- | --- |');
  const f = (l, i) => `${mean(l.map((x) => x[i])).toFixed(1)} + ${mean(l.map((x) => x[i + 1])).toFixed(1)}`;
  for (const [k, v] of Object.entries(spots)) console.log(`| ${k} | ${f(v.true, 0)} | ${f(v.false, 0)} | ${f(v.true, 2)} | ${f(v.false, 2)} |`);
  console.log(`\n${JOBS.length} jobs x up to ${seeds} seeds x ${RISKS.length} risk levels, each run on both yards`);
  for (const crew of Object.keys(CREWS)) for (const risk of ['all', ...RISKS]) {
    const R = rows.filter((r) => r.crew === crew && (risk === 'all' || r.risk === risk));
    const differ = R.filter((r) => !r.same).length;
    if (risk !== 'all' && !differ) continue;
    console.log(`\n${crew}, ${risk === 'all' ? 'every risk level' : risk}: ${R.length} runs, ${differ} play differently\n| a run | before | after | difference (95% range) |\n| --- | --- | --- | --- |`);
    const line = (name, g, k = 1, dp = 2) => {
      const d = R.map((r) => k * (g(r.b) - g(r.a))); const m = mean(d); const e = 1.96 * Math.sqrt(mean(d.map((x) => (x - m) ** 2)) / Math.max(1, d.length - 1));
      console.log(`| ${name} | ${(k * mean(R.map((r) => g(r.a)))).toFixed(dp)} | ${(k * mean(R.map((r) => g(r.b)))).toFixed(dp)} | ${m >= 0 ? '+' : ''}${m.toFixed(dp)} (${(m - e).toFixed(dp)} to ${(m + e).toFixed(dp)}) |`);
    };
    line('job done, %', (x) => x.done, 100, 1); line('every fight won, %', (x) => (x.won === x.fights ? 1 : 0), 100, 1); line('fights', (x) => x.fights); line('rounds', (x) => x.rounds);
    line('runners down', (x) => x.down); line('deaths per 100 runs', (x) => x.dead, 100, 1); line('HP lost, whole crew', (x) => x.hp, 1, 1);
  }
}

const self = fileURLToPath(import.meta.url);
if (process.send && process.env.YARD_PART) process.send(part(...JSON.parse(process.env.YARD_PART)), () => process.exit(0));
else if (process.argv[1] === self) {
  const N = Number(process.argv[2] ?? 24); const n = Math.min(N, availableParallelism());
  const shares = Array.from({ length: n }, (_, i) => Array.from({ length: N }, (__, k) => k + 1).filter((x) => x % n === i));
  const got = await Promise.all(shares.map((seeds) => new Promise((ok, no) => {
    const c = fork(self, [], { env: { ...process.env, YARD_PART: JSON.stringify([seeds, N]) }, serialization: 'advanced' });
    let r = null; c.on('message', (m) => { r = m; }); c.on('exit', (code) => (r ? ok(r) : no(new Error(`a share failed (${code})`))));
  })));
  report(got.flat(), N);
}
