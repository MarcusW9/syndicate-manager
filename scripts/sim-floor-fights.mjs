// Fights on a tower floor, before and after a change to the floor (2026-12-20, glass as cover step 1; design log "Glass as cover, step 1").
// scripts/sim-fight-feel.mjs goes in loud (its fights are on the street, before the lift) and scripts/sim-heights-mix.mjs builds fights with
// no map, so neither reaches a floor. This one does: each job in data/towers.js INSIDE_FIGHTS, seeds 1..N, a fresh crew of 3 in stealth,
// gone loud past the target (as tests/insidejobs.test.js atWayOut), answered Dig in or Run for the lift, at cautious, steady and committed,
// played hands-off by core/autorun.js; every other seed the first runner carries a shotgun (its cone is the one rule that reads where
// everyone stands). Each run is played twice on the same seed: the floor laid out as `lay` A and as `lay` B (default 3 and 4).
//   node scripts/sim-floor-fights.mjs [seeds=30] [layA=3] [layB=4]     (the same lay twice: that one alone, for a before/after of a rule)
// Measures, per lay: fights, rounds, enemy shots landed a fight, someone down, someone dead (by risk), fights with a pane spot on the map and
// a fighter drawn at one (core/fightmap.js layoutFight), and how many runs end differently between the two lays. Glass (step 3, 2026-12-21):
// panes broken a fight (runners' and enemies'), shots landed on a fighter after their pane broke, and by risk how often a runner is hurt or down.
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer } from '../src/core/jobs.js';
import { autoStep } from '../src/core/autorun.js';
import { makeItem } from '../src/core/gear.js';
import { layoutFight } from '../src/core/fightmap.js';
import { INSIDE_FIGHTS } from '../src/data/towers.js';
import { insideFloorFor } from '../src/core/towerfloor.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const [SEEDS, A, B] = [Number(process.argv[2] ?? 30), Number(process.argv[3] ?? 3), Number(process.argv[4] ?? 4)];

function run(job, seed, way, risk, lay) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
  s.jobs = [];
  addOffer(s, job);
  s.jobs[0].id = `sim-${job}-${seed}`; // the floor is hashed from the job's id: a floor of its own for each seed
  if (seed % 2 === 0) s.crew[0].gear = { ...(s.crew[0].gear ?? {}), weapon: makeItem(s, 'shotgun', 'standard') };
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth', { callIn: 'never', orders: risk });
  const am = s.activeMission;
  am.orders = risk; am.callIn = 'never';
  am.step = am.queue.findIndex((q) => q.type === 'zone' && q.zone === 'out');
  am.wentLoud = true;
  M.queueBreakout(am);
  for (let g = 0; g < 10 && !s.activeMission.pending && !s.activeMission.done; g++) s = autoStep(s, { force: true });
  if (s.activeMission.pending?.kind !== 'wayout') return null;
  // The floor the fight is staged on (core/runfight.js startFight sets it from insideFloorFor when the run skipped the walk), laid out as `lay`.
  s.activeMission.insideFloor = { ...(s.activeMission.insideFloor ?? insideFloorFor(job, s.activeMission.jobId)), lay };
  s = M.resolvePending(s, way);
  const b0 = s.activeMission.battle;
  if (!b0?.spots || s.activeMission.insideFloor?.lay !== lay) return null;
  const panes = [...b0.spots.crew, ...b0.spots.guards].filter((x) => x.pane).map((x) => x.at.join(','));
  let rounds = 0, landed = 0, drawnAtPane = false;
  const broke = { crew: 0, enemy: 0 }, after = { crew: 0, enemy: 0 }; const gone = new Set();
  for (let g = 0; g < 400 && s.activeMission && !s.activeMission.done; g++) {
    const b = s.activeMission.battle;
    if (b?.spots && panes.length && !drawnAtPane) {
      const lay2 = layoutFight(b);
      drawnAtPane = Object.values(lay2?.units ?? {}).some((u) => u.at && panes.includes(u.at.join(',')));
    }
    s = autoStep(s, { force: true });
  }
  for (const e of s.activeMission?.events ?? []) {
    if (e.kind !== 'battle') continue;
    if (e.phase === 'round') rounds += 1;
    for (const l of e.lines ?? []) {
      // A landed enemy shot (the feed's cue 'guard', rule 'shot'); a crew or overwatch shot that lands names the enemy in `guard`.
      const shot = l.rule === 'shot' && l.success;
      if (shot) landed += 1;
      if (l.rule === 'glass') { const k = l.targetId ? l.targetId : `e:${l.guard}`; gone.add(k); broke[l.targetId ? 'crew' : 'enemy'] += 1; continue; }
      if (shot && gone.has(l.targetId)) after.crew += 1;
      if (l.success && ['attack', 'overwatch', 'blast'].includes(l.rule) && gone.has(`e:${l.guard}`)) after.enemy += 1;
    }
  }
  const crew = s.crew.slice(0, 3);
  const dead = (s.fallen ?? s.memorial ?? []).length > 0 || crew.some((o) => o.dead);
  const hurt = s.activeMission?.events?.some((e) => e.kind === 'battle' && (e.runners ?? []).some((r) => r.hpExact != null && r.hpExact < r.maxExact)) ?? false;
  const down = (s.activeMission?.events ?? []).some((e) => e.kind === 'battle' && Object.values(e.stage?.units ?? {}).some((u) => u.side !== 'enemy' && (u.stance === 'down' || u.stance === 'out')));
  return { rounds, landed, down, hurt, broke, after, dead, panes: panes.length > 0, drawnAtPane, end: JSON.stringify([rounds, landed, down, dead, s.activeMission?.result ?? s.activeMission?.outcome ?? null]) };
}

const by = () => ({ cautious: 0, steady: 0, committed: 0 });
const tally = () => ({ n: 0, rounds: 0, landed: 0, down: 0, hurtBy: by(), downBy: by(), nBy: by(), broke: { crew: 0, enemy: 0 }, after: { crew: 0, enemy: 0 }, anyBroke: 0, dead: { cautious: 0, steady: 0, committed: 0 }, panes: 0, drawn: 0 });
const LAYS = A === B ? [A] : [A, B];
const T = Object.fromEntries(LAYS.map((l) => [l, tally()]));
let differ = 0, pairs = 0; const differBy = { shotgun: 0, none: 0 };
for (const job of Object.keys(INSIDE_FIGHTS)) for (let seed = 1; seed <= SEEDS; seed++) for (const way of ['hold', 'run']) for (const risk of ['cautious', 'steady', 'committed']) {
  const got = LAYS.map((lay) => run(job, seed, way, risk, lay));
  if (got.some((x) => !x)) continue;
  pairs += 1;
  if (got.length > 1 && got[0].end !== got[1].end) { differ += 1; differBy[seed % 2 === 0 ? 'shotgun' : 'none'] += 1; }
  LAYS.forEach((lay, i) => {
    const t = T[lay], x = got[i];
    t.n += 1; t.rounds += x.rounds; t.landed += x.landed; t.down += x.down; t.dead[risk] += x.dead; t.panes += x.panes; t.drawn += x.drawnAtPane;
    t.nBy[risk] += 1; t.hurtBy[risk] += x.hurt; t.downBy[risk] += x.down;
    for (const k of ['crew', 'enemy']) { t.broke[k] += x.broke[k]; t.after[k] += x.after[k]; }
    t.anyBroke += x.broke.crew + x.broke.enemy > 0;
  });
}
const pc = (a, n) => `${((100 * a) / Math.max(1, n)).toFixed(1)}%`;
console.log(`${pairs} runs a lay (${Object.keys(INSIDE_FIGHTS).length} jobs x ${SEEDS} seeds x dig in, run x cautious, steady, committed), crew of 3, hands-off`);
for (const lay of LAYS) {
  const t = T[lay];
  console.log(`lay ${lay}: rounds a fight ${(t.rounds / t.n).toFixed(2)}; enemy shots landed a fight ${(t.landed / t.n).toFixed(2)}; someone down ${pc(t.down, t.n)}; dead: cautious ${t.dead.cautious}, steady ${t.dead.steady}, committed ${t.dead.committed}; a pane spot on the map ${pc(t.panes, t.n)}, a fighter drawn at one ${pc(t.drawn, t.n)}`);
  console.log(`  glass: panes broken a fight: runners' ${(t.broke.crew / t.n).toFixed(2)}, enemies' ${(t.broke.enemy / t.n).toFixed(2)}; a pane broken in ${pc(t.anyBroke, t.n)} of fights; shots landed on a fighter after their pane broke: on runners ${(t.after.crew / t.n).toFixed(3)}, on enemies ${(t.after.enemy / t.n).toFixed(3)} a fight`);
  console.log(`  by risk (hurt / down): ${['cautious', 'steady', 'committed'].map((r) => `${r} ${pc(t.hurtBy[r], t.nBy[r])} / ${pc(t.downBy[r], t.nBy[r])}`).join('; ')}`);
}
if (LAYS.length > 1) console.log(`runs that end differently between lay ${A} and lay ${B}: ${differ} of ${pairs} (a shotgun in the crew ${differBy.shotgun}, none ${differBy.none})`);
