// The sniper every round (owner, 2026-12-09; drafts/PROPOSAL-weapon-types.md 3). Real code, whole runs, hands-off.
//   node scripts/sim-sniper.mjs [seeds=30] [line-ups, comma-separated; default all]
// DECLARED BEFORE THE RUN: every fight job (data/fights.js FIGHT_JOBS), seeds 1..N, a loud approach, the job's crew size from a
// fresh start crew, played by core/autorun.js autoRun at cautious, steady and committed. Three line-ups, paired on the same seeds:
//   none   no overwatch
//   today  the next runner on the perch with a Standard rifle, two shots a job (GEAR.rifle.overwatch.everyRound = false)
//   every  the same runner and rifle, a shot every round, heat once a fight (everyRound = true, the change); with the perch
//          spotted after two shots and shot at, the sniper moving off it (cautious, steady once hurt) or knocked off (FIGHT.sniper)
// The sniper's orders (2026-12-10; added after the first run, declared before this one): 'every' plays the default, Pick off
// (whoever threatens most). Three more line-ups give the sniper a standing order, set before every round as a player would:
//   cover     Cover a runner: the standing runner with the least HP left (by share of their max)
//   hold      Hold fire once the perch would be spotted (two shots since the last move): two shots a fight, then quiet
//   relocate  Relocate when a shot at the perch is shown (the round is drawn before orders: runfight.js drawAhead), as a
//             player would; otherwise Pick off. First run (2026-12-10): on the shot count instead, moving every third round.
// Hold fire cannot hide a perch a shot is already aimed at (that shot still comes): only Relocate wastes it.
// Deaths per 100 fights as well as per 100 runs, to tell more deaths a fight from more fights a run (the open question of
// docs/sims/sniper-2026-12-09.md).
// Measures, per line-up and risk: runs finished (not aborted), deaths, injuries, heat gained, overwatch shots fired and fights;
// shots at the perch, hits, the sniper knocked off, and moves.
// What would fail the change: any death on cautious or steady (the design rule), or the sniper making runs much worse.
// Settings are applied to the data objects at run time and put back; nothing in src/ changes.
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { autoStep } from '../src/core/autorun.js';
import * as Fight from '../src/core/fight.js';
import { FIGHT } from '../src/data/fights.js';
import { makeItem } from '../src/core/gear.js';
import { FIGHT_JOBS } from '../src/data/fights.js';
import { GEAR } from '../src/data/gear.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const SEEDS = Number(process.argv[2] ?? 30);
const RISKS = ['cautious', 'steady', 'committed'];
const ALL = ['none', 'today', 'every', 'cover', 'hold', 'relocate'];
const LINEUPS = process.argv[3] ? process.argv[3].split(',') : ALL;
const EVERY = (l) => !['none', 'today'].includes(l);
const was = GEAR.rifle.overwatch.everyRound;

// What a player with this standing order would tell the sniper before the round (see the header).
function standing(b, lineup) {
  const ow = b?.overwatch;
  if (!ow || ow.down || !Fight.everyRound(ow)) return null;
  const spotted = (ow.shots ?? 0) >= FIGHT.sniper.spotAfter;
  if (lineup === 'hold') return spotted ? { duty: 'holdFire' } : { duty: 'pickOff' };
  if (lineup === 'relocate') return b.drawn && Fight.perchThreat(b) ? { duty: 'relocate' } : { duty: 'pickOff' };
  if (lineup === 'cover') {
    const r = b.runners.filter((x) => x.hp > 0 && !x.out && !x.gone).sort((x, y) => x.hp / x.max - y.hp / y.max)[0];
    return r ? { duty: 'cover', target: r.id } : { duty: 'pickOff' };
  }
  return null;
}

// core/autorun.js autoRun, step by step, with the sniper's standing order set before each step of a fight.
function handsOff(prev, risk, lineup) {
  let s = structuredClone(prev);
  s.activeMission.orders = risk; s.activeMission.callIn = 'never';
  for (let guard = 0; guard < 160 && !s.activeMission.done; guard++) {
    const b = s.activeMission.battle;
    if (b?.engine === 2 && !b.end) { const o = standing(b, lineup); if (o) Fight.setSniperOrder(b, o); }
    const next = autoStep(s, { force: true });
    if (next === s) throw new Error('Hands-off run got stuck');
    s = next;
  }
  if (!s.activeMission.done) throw new Error('Hands-off run did not finish');
  return s;
}

function play(seed, id, risk, lineup) {
  const s = createNewGame({ seed, startCrew: 'fresh' });
  s.jobs = []; addOffer(s, id);
  const size = templateById(id).crewSize;
  const crew = s.crew.slice(0, size).map((o) => o.id);
  const opts = { callIn: 'never', orders: risk };
  const sn = s.crew[size];
  if (lineup !== 'none' && sn) { sn.gear = { ...(sn.gear ?? {}), weapon: makeItem(s, 'rifle', 'standard') }; opts.overwatch = { id: sn.id, kit: 'rifle' }; }
  let st = M.startMission(s, s.jobs[0].id, crew, 'loud', opts);
  if (!st.activeMission) return null;
  st.activeMission.orders = risk;
  st = handsOff(st, risk, lineup);
  const am = st.activeMission;
  const fights = am.events.filter((e) => e.kind === 'battle' && e.phase === 'round');
  const fightsFought = am.events.filter((e) => e.kind === 'battle' && e.phase === 'start').length;
  const shots = fights.flatMap((e) => e.lines ?? []).filter((l) => l.rule === 'overwatch' && l.kit === 'rifle').length;
  const keys = fights.flatMap((e) => e.lines ?? []).map((l) => l.key);
  const n = (k) => keys.filter((x) => x === k).length;
  return { done: !am.aborted, deaths: am.result.deaths.length, injuries: (am.result.injuries ?? []).length, heat: am.result.heatGain ?? 0, shots, hadFight: fights.length > 0, fightsFought, holds: n('sniperHolds'), relocates: n('sniperRelocates'), ow: !!opts.overwatch,
    perchShots: n('perchMiss') + n('perchHit') + n('perchDown'), perchHits: n('perchHit') + n('perchDown'), perchDown: n('perchDown'), moves: n('sniperMoves') };
}

const rows = {};
for (const lineup of LINEUPS) {
  GEAR.rifle.overwatch.everyRound = EVERY(lineup);
  for (const risk of RISKS) {
    const t = rows[`${lineup}:${risk}`] = { runs: 0, done: 0, deaths: 0, injuries: 0, heat: 0, shots: 0, fought: 0, ow: 0, perchShots: 0, perchHits: 0, perchDown: 0, moves: 0, fightsFought: 0, relocates: 0 };
    for (const id of Object.keys(FIGHT_JOBS)) for (let seed = 1; seed <= SEEDS; seed++) {
      const r = play(seed, id, risk, lineup); if (!r) continue;
      t.runs++; t.done += r.done; t.deaths += r.deaths; t.injuries += r.injuries; t.heat += r.heat; t.shots += r.shots; t.fought += r.hadFight; t.ow += r.ow; for (const k of ['perchShots', 'perchHits', 'perchDown', 'moves', 'fightsFought', 'relocates']) t[k] += r[k];
      if (r.deaths && risk !== 'committed') console.log(`DEATH on ${risk}: ${id} seed ${seed} (${lineup})`);
    }
  }
}
GEAR.rifle.overwatch.everyRound = was;

const f = (x, n, d = 2) => (n ? (x / n).toFixed(d) : '-');
console.log(`\nThe sniper every round: ${Object.keys(FIGHT_JOBS).length} jobs x ${SEEDS} seeds, loud, hands-off.\n`);
console.log('| line-up | risk | runs | finished | deaths / 100 runs | injuries / run | heat / run | rifle shots / run with a fight | shots at the perch / 100 | perch hits / 100 | sniper knocked off / 100 | sniper moves / 100 | relocations ordered / 100 | fights / run | deaths / 100 fights |');
console.log('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const risk of RISKS) for (const lineup of LINEUPS) {
  const t = rows[`${lineup}:${risk}`];
  console.log(`| ${lineup} | ${risk} | ${t.runs} | ${Math.round((100 * t.done) / t.runs)}% | ${f(100 * t.deaths, t.runs, 1)} | ${f(t.injuries, t.runs)} | ${f(t.heat, t.runs)} | ${f(t.shots, t.fought)} | ${f(100 * t.perchShots, t.runs, 1)} | ${f(100 * t.perchHits, t.runs, 1)} | ${f(100 * t.perchDown, t.runs, 1)} | ${f(100 * t.moves, t.runs, 1)} | ${f(100 * t.relocates, t.runs, 1)} | ${f(t.fightsFought, t.runs)} | ${f(100 * t.deaths, t.fightsFought, 1)} |`);
}
