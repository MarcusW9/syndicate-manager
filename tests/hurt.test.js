// Playing hurt (2026-12-25, DESIGN.md): a serious wound's last ten days are "patched up"; a runner sent like that may die if they go down in a
// fight, on any orders, and nobody else ever does without a push on or committed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer } from '../src/core/jobs.js';
import { autoRun, sendOff } from '../src/core/autorun.js';
import { advanceDay } from '../src/core/time.js';
import { availability, HURT, INJURY_DAYS, patchedRisk, setInjury, wound } from '../src/core/crew.js';
import { decisionChoices } from '../src/core/incidents.js';
import { runFight, knockedDown } from '../src/core/runfight.js';
import { leanPicks, planRead } from '../src/core/squad.js';
import { fightOddsFor } from '../src/core/fight.js';
import { defenders } from '../src/core/raids.js';
import { sendOnSideTask } from '../src/core/sidetasks.js';
import { importSave } from '../src/save/save.js';

const patch = (op, days = 6) => { setInjury(op, 'light'); op.condition.patched = true; op.condition.injuryDays = days; return op; };
const game = (seed, job = 'data_pull') => { const s = createNewGame({ seed, startCrew: 'fresh' }); s.jobs = []; addOffer(s, job); return s; };
const ids = (ops) => ops.map((o) => o.id);

test('a serious wound: 28 days, patched up for the last ten, then healed', () => {
  let s = game(1); const id = s.crew[0].id; const c = () => s.crew.find((o) => o.id === id).condition;
  setInjury(s.crew[0], 'serious');
  assert.equal(c().injuryDays, INJURY_DAYS.serious);
  const seen = [];
  for (let d = 0; d < 28; d++) { s = advanceDay(s); seen.push(c().injury === 'healthy' ? 'healthy' : c().patched ? 'patched' : c().injury); }
  assert.deepEqual([seen.filter((x) => x === 'serious').length, seen.filter((x) => x === 'patched').length, seen.at(-1)], [17, 10, 'healthy']);
  assert.ok(!('patched' in c()));
});

test('nothing but the player picks a patched-up runner', () => {
  const s = game(2); for (const o of s.crew) patch(o);
  const a = availability(s, s.crew[0]);
  assert.equal(a.ok, false); assert.equal(a.patched, true);
  assert.deepEqual(leanPicks(s, s.jobs[0], 'loud')?.crew ?? [], [], 'not Joss');
  assert.deepEqual(defenders(s, 'nightmarket').concat(defenders(s, s.halls[0].district)), [], 'not the hall');
  assert.equal(sendOnSideTask(s, s.sideBoard[0], [s.crew[0].id]), s, 'not side work');
  s.crew[0].condition.awayUntil = s.day + 3;
  assert.equal(availability(s, s.crew[0]).patched, undefined, 'away comes first');
});

test('a wound on a wound', () => {
  const op = game(3).crew[0];
  setInjury(op, 'light'); op.condition.injuryDays = 7;
  assert.equal(wound(op, 'light'), 'light'); assert.equal(op.condition.injuryDays, 7, 'never shorter');
  patch(op);
  assert.equal(wound(op, 'light'), 'serious', 'the old wound reopens');
  assert.equal(op.condition.injuryDays, INJURY_DAYS.serious); assert.ok(!op.condition.patched);
});

test('committed is closed to a patched-up runner, in the plan and in the fight', () => {
  const s = game(4); patch(s.crew[0]);
  const crew = ids(s.crew.slice(0, 3));
  assert.equal(sendOff(s, s.jobs[0].id, crew, 'loud', 'committed'), s);
  assert.equal(M.startMission(s, s.jobs[0].id, crew, 'loud', { orders: 'committed' }), s);
  const van = M.startMission(s, s.jobs[0].id, ids(s.crew.slice(1, 3)), 'loud', { orders: 'committed', van: s.crew[0].id });
  assert.equal(van, s, 'nor in the van');
  const out = M.startMission(s, s.jobs[0].id, crew, 'loud', { orders: 'steady' });
  assert.deepEqual(out.activeMission.patched, [s.crew[0].id]);
  assert.equal(autoRun(out, 'committed').activeMission.orders, 'steady');
  for (let seed = 1; seed < 40; seed++) {
    const g = game(seed); patch(g.crew[0]);
    let r = M.startMission(g, g.jobs[0].id, ids(g.crew.slice(0, 3)), 'loud', { orders: 'steady', callIn: 'every' });
    for (let i = 0; i < 40 && !r.activeMission.battle && !r.activeMission.pending && !r.activeMission.critical && M.currentStep(r.activeMission)?.type !== 'crisis'; i++) {
      const t = M.currentStep(r.activeMission)?.type;
      r = t === 'beat' ? M.revealBeat(r) : t === 'zone' ? M.enterZone(r) : t === 'incident' ? M.runIncident(r) : r;
    }
    if (!r.activeMission.battle) continue;
    assert.equal(runFight(r, { risk: 'committed' }).activeMission.battle?.risk.level ?? 'steady', 'steady');
    return;
  }
  assert.fail('no fight found');
});

/** Every job of a sweep: seeds × orders, with the first runner patched up. */
function sweep(orders, { medic = true, seeds = 220, approach = 'loud' } = {}) {
  const n = { down: 0, died: 0, reopened: 0, runs: 0 };
  for (let seed = 1; seed <= seeds; seed++) {
    const s = game(seed, seed % 2 ? 'data_pull' : 'warehouse');
    const med = s.crew.find((o) => o.role === 'medic'); const rest = s.crew.filter((o) => o !== med && o.role !== 'medic');
    for (const o of s.crew) if (!medic) o.traits = (o.traits ?? []).filter((t) => t !== 'steady_hands');
    const hurt = patch(rest[0]);
    const team = [hurt, rest[1], medic ? med : rest[2]];
    const am = autoRun(M.startMission(s, s.jobs[0].id, ids(team), approach, { callIn: 'never', orders }), orders).activeMission;
    n.runs += 1;
    const down = am.patchedDown.includes(hurt.id);
    n.down += down ? 1 : 0;
    if (am.result.deaths.length) {
      n.died += 1;
      assert.deepEqual(am.result.deaths, [hurt.handle], `seed ${seed}: only the runner sent hurt`);
      assert.ok(down, `seed ${seed}: only after going down`);
    }
  }
  return n;
}

test('on cautious and steady only the patched-up runner can die, only by going down, at about the odds shown', () => {
  const withMedic = sweep('steady'); const without = sweep('steady', { medic: false }); const cautious = sweep('cautious', { medic: false });
  assert.ok(withMedic.down >= 20 && without.down >= 20, JSON.stringify([withMedic, without]));
  const rate = (without.died + cautious.died) / (without.down + cautious.down);
  assert.ok(rate > 0.3 && rate < 0.7, `half without a medic: ${rate}`);
  assert.ok(withMedic.died / withMedic.down < rate, 'fewer with one');
});

test('pulling out does not save them once they are down, and every way out says so; before that it does', () => {
  const s = game(6); const op = patch(s.crew[0]);
  const st = M.startMission(s, s.jobs[0].id, ids(s.crew.slice(0, 3)), 'loud', { orders: 'steady' });
  const am = st.activeMission;
  assert.ok([HURT.die, patchedRisk(true)].includes(M.oldWoundRisk(st, op.id)));
  assert.equal(M.oldWoundRisk(st, s.crew[1].id), 0, 'nobody else');
  const lines = decisionChoices({ kind: 'door' }, { patient: op, engine2: true, canClear: true, oldWound: '1 in 4' });
  for (const c of lines) { assert.match(c.cost, /1 in 4 chance they die/); assert.doesNotMatch(c.cost, /Everyone comes home|out of danger/); }
  const fit = decisionChoices({ kind: 'door' }, { patient: op, engine2: true, canClear: true });
  assert.ok(fit.find((c) => c.exit).cost.startsWith('Everyone comes home'));
  knockedDown(st, am, st.crew.find((o) => o.id === op.id));
  assert.deepEqual(am.patchedDown, [op.id]);
  assert.equal(st.crew.find((o) => o.id === op.id).condition.injury, 'serious', 'never a light one');
  st.difficulty = 'story'; assert.equal(M.oldWoundRisk(st, op.id), 0);
});

test('the plan\'s chance of losing someone counts the old wound', () => {
  const s = game(7); const crew = s.crew.slice(0, 3);
  const read = (hurt) => { const c = structuredClone(crew); if (hurt) patch(c[0]); else { setInjury(c[0], 'light'); } return fightOddsFor({ ...planRead(s, s.jobs[0], { crew: c, approach: 'loud', overwatch: null, kit: null, wheels: null }).cov.fight2, risk: 'steady' }); };
  const fit = read(false), hurt = read(true);
  assert.equal(fit.down, hurt.down, 'the same fights');
  assert.ok(hurt.lost > fit.lost, `${hurt.lost} against ${fit.lost}`);
  assert.ok(hurt.lost <= fit.lost + hurt.down * HURT.die + 1e-9);
});

test('healing on the road ends the risk', () => {
  const s = game(8); patch(s.crew[0], 1);
  let out = sendOff(s, s.jobs[0].id, ids(s.crew.slice(0, 3)), 'stealth', 'steady');
  assert.deepEqual(out.awayJobs[0].mission.patched, [s.crew[0].id]);
  const before = out.awayJobs[0].mission; before.queue = [...before.queue]; out.awayJobs[0].returnDay += 5;
  out = advanceDay(out);
  assert.deepEqual(out.awayJobs[0]?.mission.patched, []);
});

test('a save from before gets the marks', async () => {
  const s = sendOff(game(9), game(9).jobs[0].id, ids(game(9).crew.slice(0, 3)), 'stealth', 'steady');
  s.version = 147; delete s.awayJobs[0].mission.patched; delete s.awayJobs[0].mission.patchedDown;
  const up = await importSave({ text: async () => JSON.stringify(s) });
  assert.equal(up.version, SAVE_VERSION);
  assert.deepEqual([up.awayJobs[0].mission.patched, up.awayJobs[0].mission.patchedDown], [[], []]);
});
