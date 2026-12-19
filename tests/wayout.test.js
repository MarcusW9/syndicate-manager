// The way out after going loud (2026-12-19; DESIGN.md, the owner's picks in docs/mockups/2026-12-19-run-and-gun): the breakout asks how.
// Run and gun is watched, the downed carried and nobody left behind; Dig in sends for help from home, whose first shot drops one of theirs;
// Drop it and slip out is the exit. These guard the promises: nobody dies or goes missing on a run, help comes and fires first, orders answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer } from '../src/core/jobs.js';
import { autoStep, autoRun } from '../src/core/autorun.js';
import { ordersDecision } from '../src/core/incidents.js';
import { layoutFight } from '../src/core/fightmap.js';
import { stageScript } from '../src/ui/fightstage.js';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };

const JOBS = ['relay_courier', 'data_pull', 'protection', 'warehouse'];

/** A run stepped past its target, gone loud, and stopped at the way-out call-in; null when the run ended or stopped first. */
function toWayOut(seed, job, { n = 3, away = false } = {}) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.jobs = [];
  addOffer(s, job);
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, n).map((o) => o.id), ['stealth', 'tech', 'con'][seed % 3]);
  if (away) s.activeMission.away = { command: false };
  const target = s.activeMission.queue.findIndex((q) => q.type === 'incident' && q.zone === 'target');
  for (let g = 0; g < 300 && !s.activeMission.done && s.activeMission.step <= target; g++) {
    if (s.activeMission.pending || s.activeMission.battle || s.activeMission.critical) return null;
    s = autoStep(s, { force: true });
  }
  if (s.activeMission.done || s.activeMission.critical) return null;
  s.activeMission.pending = { kind: 'alert' };
  s = M.resolvePending(s, 'loud');
  for (let g = 0; g < 60 && !s.activeMission.pending && !s.activeMission.done && !s.activeMission.critical; g++) s = autoStep(s, { force: true });
  return s.activeMission.pending?.kind === 'wayout' ? s : null;
}

function* wayOuts(limit, opts) {
  let found = 0;
  for (let seed = 1; seed <= 80 && found < limit; seed++) {
    const s = toWayOut(seed, JOBS[seed % JOBS.length], opts);
    if (s) { found += 1; yield { seed, s }; }
  }
}

test('the way out asks how: run and gun, dig in (with someone free at home), or slip out, the exit', () => {
  let n = 0;
  for (const { seed, s } of wayOuts(6)) {
    const v = M.describePending(s);
    assert.deepEqual(v.choices.map((c) => c.id), ['run', 'hold', 'out'], `seed ${seed}: the fresh tong has people at home`);
    assert.equal(v.choices.filter((c) => c.exit).map((c) => c.id).join(), 'out', `seed ${seed}: slipping out is the exit`);
    assert.ok(v.helpers.length >= 1 && v.helpers.length <= 2, `seed ${seed}: one or two can come`);
    assert.ok(v.helpers.every((h) => !s.activeMission.crewIds.includes(s.crew.find((o) => o.handle === h.handle)?.id)), `seed ${seed}: help is not already on the job`);
    const out = M.resolvePending(s, 'out');
    assert.equal(out.activeMission.done, true, `seed ${seed}: slipping out ends the job`);
    assert.ok(!(out.activeMission.fightDead ?? []).length && !(out.activeMission.missing ?? []).length, `seed ${seed}: everyone comes home`);
    n++;
  }
  assert.ok(n >= 4, `checked ${n}`);
});

test('an away crew, or a tong with nobody free, is never offered backup', () => {
  let n = 0;
  for (const { seed, s } of wayOuts(4, { away: true })) {
    assert.ok(!M.describePending(s).choices.some((c) => c.id === 'hold'), `seed ${seed}: away, nobody to send`);
    n++;
  }
  for (const { seed, s } of wayOuts(3)) {
    const busy = structuredClone(s);
    for (const op of busy.crew) if (!busy.activeMission.crewIds.includes(op.id)) op.condition.awayUntil = busy.day + 3;
    assert.ok(!M.describePending(busy).choices.some((c) => c.id === 'hold'), `seed ${seed}: everyone else is out`);
    n++;
  }
  assert.ok(n >= 4, `checked ${n}`);
});

test('run and gun: a van fight played without orders; nobody dies or is left behind, whatever the orders; the downed are carried', () => {
  let fights = 0; let carried = 0;
  for (const orders of ['cautious', 'steady', 'committed']) {
    for (const { seed, s } of wayOuts(8)) {
      let t = M.resolvePending(s, 'run');
      const b = t.activeMission.battle;
      assert.equal(b.type, 'holdExtract', `seed ${seed}`);
      assert.equal(b.run, true);
      assert.ok(b.spots, `seed ${seed}: the run has a map (the inside ground)`);
      t = autoRun(t, orders);
      const am = t.activeMission;
      assert.equal(am.done, true);
      assert.equal((am.fightDead ?? []).length, 0, `seed ${seed} ${orders}: nobody dies on a run`);
      assert.equal((am.missing ?? []).length, 0, `seed ${seed} ${orders}: nobody is left behind`);
      assert.ok(!am.events.some((e) => e.kind === 'decision' && /death's door|van that can't wait/i.test(e.text ?? '')), 'no call-ins inside a run');
      const lines = am.events.flatMap((e) => (e.kind === 'battle' ? e.lines ?? [] : []));
      carried += lines.filter((l) => l.key === 'runCarry').length;
      // Nobody wades in on a run, and everyone who fell was seen carried (the van waits a round for one who falls as it goes), not slid aboard.
      assert.ok(!lines.some((l) => l.key === 'closeIn'), `seed ${seed} ${orders}: nobody closes in on a run`);
      const fell = new Set(am.events.filter((e) => e.kind === 'battle' && e.stage?.units).flatMap((e) => Object.entries(e.stage.units).filter(([id, u]) => !id.startsWith('e:') && u.stance === 'down').map(([id]) => id)));
      const lifted = new Set(lines.filter((l) => l.key === 'runCarry').map((l) => l.targetId));
      for (const id of fell) assert.ok(lifted.has(id), `seed ${seed} ${orders}: ${id} went down and was carried`);
      fights++;
    }
  }
  assert.ok(fights >= 12, `fought ${fights}`);
  assert.ok(carried >= 1, `someone was carried (${carried})`);
});

test('run and gun draws the crew bounding towards the van, onto real spots, never onto one of theirs', () => {
  let n = 0;
  for (const { seed, s } of wayOuts(5)) {
    let t = M.resolvePending(s, 'run');
    const van = t.activeMission.battle.spots.van;
    const far = (lay) => { const at = Object.entries(lay.units).filter(([id, u]) => !id.startsWith('e:') && u.stance === 'up').map(([, u]) => Math.hypot(u.at[0] - van[0], u.at[1] - van[1])); return at.length ? at.reduce((x, y) => x + y, 0) / at.length : null; }; // the crew's average distance from the van
    const first = far(layoutFight(t.activeMission.battle));
    for (let r = 0; r < 3 && t.activeMission.battle && !t.activeMission.battle.end && !t.activeMission.pending; r++) t = M.runBattle(t);
    const b = t.activeMission.battle;
    if (!b || b.end) continue;
    const lay = layoutFight(b);
    const spots = [...b.spots.crew, ...b.spots.guards].map((x) => x.at.join());
    for (const [id, u] of Object.entries(lay.units)) {
      if (id.startsWith('e:') || !u.run || u.close || u.out) continue; // the bounding runners themselves (not a close fighter's or shotgun's own place)
      assert.ok(spots.includes(u.at.join()), `seed ${seed}: ${id} stands on a spot`);
      for (const [eid, e] of Object.entries(lay.units)) if (eid.startsWith('e:') && e.stance === 'up') assert.notEqual(e.at.join(), u.at.join(), `seed ${seed}: not on ${eid}`);
    }
    const last = far(lay);
    if (first != null && last != null) { assert.ok(last < first, `seed ${seed}: nearer the van (${first} → ${last})`); n++; }
  }
  assert.ok(n >= 2, `checked ${n}`);
});

test('dig in: help from home is sent at once, comes in on time, and its first shot drops one of theirs (or saves a downed runner)', () => {
  let n = 0;
  for (const { seed, s } of wayOuts(8)) {
    const helpers = M.describePending(s).helpers;
    let t = M.resolvePending(s, 'hold');
    const b = t.activeMission.battle;
    assert.equal(b.type, 'holdYard', `seed ${seed}: they hold where they are`);
    assert.equal(b.help.sent, 0, `seed ${seed}: help is sent as the choice is made`);
    assert.deepEqual(b.reinforce.map((h) => h.runner.handle).sort(), helpers.map((h) => h.handle).sort());
    for (const h of helpers) assert.ok(t.activeMission.crewIds.includes(t.crew.find((o) => o.handle === h.handle).id), `seed ${seed}: ${h.handle} joins the job`);
    t = autoRun(t, 'steady');
    const lines = t.activeMission.events.flatMap((e) => e.lines ?? []);
    if (!lines.some((l) => l.key === 'helpIn')) continue; // over before help came
    const shot = lines.find((l) => l.key === 'helpShot' || l.key === 'helpShotSaves');
    assert.ok(shot, `seed ${seed}: help fires as it arrives`);
    assert.equal(lines.filter((l) => l.key === 'helpShot' || l.key === 'helpShotSaves').length, 1, 'once a fight');
    assert.ok(shot.helpShot && shot.guard != null, 'the feed keeps who it hit, for the stage');
    assert.ok(shot.dropped || shot.hpDamage > 0, `seed ${seed}: the shot lands`);
    assert.equal((t.activeMission.fightDead ?? []).length, 0, `seed ${seed}: steady orders lose nobody`);
    n++;
  }
  assert.ok(n >= 3, `checked ${n}`);
});

test('standing orders at the way out: committed runs; the others dig in when someone can come, and run when nobody can', () => {
  assert.equal(ordersDecision('wayout', 'committed', { helpers: true }).id, 'run');
  assert.equal(ordersDecision('wayout', 'steady', { helpers: true }).id, 'hold');
  assert.equal(ordersDecision('wayout', 'cautious', { helpers: true }).id, 'hold');
  assert.equal(ordersDecision('wayout', 'steady', { helpers: false }).id, 'run');
  assert.equal(ordersDecision('wayout', 'cautious', { helpers: false }).id, 'run');
  for (const { seed, s } of wayOuts(2)) {
    const t = autoStep(s, { force: true });
    assert.equal(t.activeMission.battle?.type, 'holdYard', `seed ${seed}: a steady crew digs in`);
  }
});

test('run and gun: someone down as the van goes is carried aboard first, the van waiting the round it takes', () => {
  let n = 0;
  for (const { seed, s } of wayOuts(8)) {
    let t = M.resolvePending(s, 'run');
    // Play on until the van is in and leaving at the end of the next round.
    for (let r = 0; r < 8 && t.activeMission.battle && !t.activeMission.battle.end && !(t.activeMission.battle.stage === 1 && t.activeMission.battle.round + 1 >= t.activeMission.battle.goal.vanLeaves); r++) t = M.runBattle(t);
    const b0 = t.activeMission.battle;
    if (!b0 || b0.end || b0.stage !== 1) continue;
    const up = b0.runners.filter((r) => !r.down && !r.dead && !r.withdrawn && !r.aboard);
    if (up.length < 2) continue;
    // One of them is down, nobody yet over their shoulder: the leaving round holds for them.
    const v = up[0]; v.hp = 0; v.down = true;
    t = M.runBattle(t);
    const am = t.activeMission;
    const lines = am.events.flatMap((e) => (e.kind === 'battle' ? e.lines ?? [] : []));
    // The van holds (the boarding fight's own hold, or the run's) and someone is seen carrying them: over a shoulder, or back out of the van.
    assert.ok(lines.some((l) => l.key === 'runHeld' || l.key === 'vanHeld'), `seed ${seed}: the van waits`);
    for (let r = 0; r < 4 && t.activeMission.battle && !t.activeMission.battle.end && !t.activeMission.done && !t.activeMission.pending; r++) t = M.runBattle(t);
    t = autoRun(t, 'steady');
    const all = t.activeMission.events.flatMap((e) => (e.kind === 'battle' ? e.lines ?? [] : []));
    assert.ok(all.some((l) => (l.key === 'runCarry' || l.key === 'carry' || l.key === 'carriedInVan') && (l.targetId === v.id || l.slots?.target === v.handle || l.slots?.who === v.handle)), `seed ${seed}: ${v.handle} is carried`);
    assert.equal((t.activeMission.missing ?? []).length, 0, `seed ${seed}: nobody left`);
    assert.equal((t.activeMission.fightDead ?? []).length, 0, `seed ${seed}: nobody dies`);
    n++;
  }
  assert.ok(n >= 2, `checked ${n}`);
});

test('run and gun draws whoever is carried at the side of whoever carries them, as the page plays it', () => {
  let n = 0;
  for (const orders of ['steady', 'committed']) {
    for (const { seed, s } of wayOuts(12)) {
      const t = autoRun(M.resolvePending(s, 'run'), orders);
      let drawn = {};
      for (const e of t.activeMission.events.filter((x) => x.kind === 'battle' && x.stage)) {
        const sc = stageScript(drawn, e);
        for (const [id, u] of Object.entries(e.stage.units)) {
          if (u.carried && u.stance === 'aboard' && drawn[id] && drawn[id].stance !== 'aboard' && drawn[u.carried]) {
            // Carried aboard this round: their way to the van is at the carrier's side.
            const mine = sc.steps.find((st) => st.do === 'move' && st.id === id); const theirs = sc.steps.find((st) => st.do === 'move' && st.id === u.carried);
            if (mine && theirs) { assert.ok(Math.hypot(mine.at[0] - theirs.at[0], mine.at[1] - theirs.at[1]) < 20, `seed ${seed}: ${id} carried aboard beside ${u.carried}`); n++; }
          }
          if (!u.carried || u.stance === 'aboard') continue; // aboard: in the van with everyone
          const by = sc.final[u.carried]; const me = sc.final[id];
          assert.ok(by && me && Math.hypot(me.at[0] - by.at[0], me.at[1] - by.at[1]) < 20, `seed ${seed} ${orders} round ${e.round}: ${id} beside ${u.carried}`);
          assert.ok(me.stance === 'down', `seed ${seed}: carried, not standing`);
          n++;
        }
        drawn = Object.fromEntries(Object.entries(sc.final).map(([id, f]) => [id, { at: f.at, stance: f.stance }]));
      }
    }
  }
  assert.ok(n >= 1, `checked ${n}`);
});
