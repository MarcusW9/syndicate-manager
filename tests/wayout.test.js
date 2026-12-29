// The way out after going loud (2026-12-19; DESIGN.md, the owner's picks in docs/mockups/2026-12-19-run-and-gun): the breakout asks how.
// Run and gun is watched, the downed carried and nobody left behind; Dig in sends for help from home, whose first shot drops one of theirs;
// Drop it and slip out is the exit. These guard the promises: nobody dies or goes missing on a run, help comes and fires first, orders answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer } from '../src/core/jobs.js';
import { autoStep, autoRun } from '../src/core/autorun.js';
import { ordersDecision, canHoldAlone } from '../src/core/incidents.js';
import { layoutFight } from '../src/core/fightmap.js';
import { stageScript } from '../src/ui/fightstage.js';
import { BACKUP } from '../src/core/runfight.js';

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

test('the way out asks how: run and gun, dig in alone or with one runner from the tong, or slip out, the exit', () => {
  let n = 0;
  for (const { seed, s } of wayOuts(6)) {
    const v = M.describePending(s);
    const ids = v.choices.map((c) => c.id);
    assert.equal(ids[0], 'run');
    assert.equal(ids[1], 'hold', `seed ${seed}: "they handle it" comes first among the dig-ins`);
    assert.equal(ids.at(-1), 'out');
    const sends = v.choices.filter((c) => c.id.startsWith('hold:'));
    assert.ok(sends.length >= 1 && sends.length <= BACKUP.rows, `seed ${seed}: the fresh tong has runners at home`);
    assert.equal(v.choices.filter((c) => c.exit).map((c) => c.id).join(), 'out', `seed ${seed}: slipping out is the exit`);
    for (const c of v.choices.filter((x) => !x.exit)) assert.ok(['low', 'moderate', 'high', 'extreme'].includes(c.risk), `seed ${seed}: ${c.id} shows its risk`);
    for (const c of sends) {
      assert.ok(!s.activeMission.crewIds.includes(c.opId), `seed ${seed}: help is not already on the job`);
      assert.ok([2, 3, 4].includes(c.delay), `seed ${seed}: ${c.label} says the round they get there`);
    }
    assert.deepEqual(sends.map((c) => c.delay), [...sends.map((c) => c.delay)].sort((a, b) => a - b), 'the quickest first');
    assert.ok(!/their people/.test(v.text) && !/\{foes\}/.test(v.text), `seed ${seed}: the call names who is coming: ${v.text}`);
    const out = M.resolvePending(s, 'out');
    assert.equal(out.activeMission.done, true, `seed ${seed}: slipping out ends the job`);
    assert.ok(!(out.activeMission.fightDead ?? []).length && !(out.activeMission.missing ?? []).length, `seed ${seed}: everyone comes home`);
    n++;
  }
  assert.ok(n >= 4, `checked ${n}`);
});

test('an away crew, or a tong with nobody free, can only hold alone: nobody is offered to send', () => {
  let n = 0;
  for (const { seed, s } of wayOuts(4, { away: true })) {
    const ids = M.describePending(s).choices.map((c) => c.id);
    assert.ok(ids.includes('hold') && !ids.some((id) => id.startsWith('hold:')), `seed ${seed}: away, nobody to send`);
    n++;
  }
  for (const { seed, s } of wayOuts(3)) {
    const busy = structuredClone(s);
    for (const op of busy.crew) if (!busy.activeMission.crewIds.includes(op.id)) op.condition.awayUntil = busy.day + 3;
    assert.ok(!M.describePending(busy).choices.some((c) => c.id.startsWith('hold:')), `seed ${seed}: everyone else is out`);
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
      // Two ways to be carried: over a shoulder on the run (runCarry), or by someone who climbs back out of the van for whoever fell last
      // (carry; about one fall in six over 400 seeds, on main too, first met here when Loudmouth moved the recruits' rolls, 2026-12-22).
      const lifted = new Set(lines.filter((l) => ['runCarry', 'carry'].includes(l.key)).map((l) => l.targetId));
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

test('on a run and gun nobody runs back the way they came, unless one of theirs has taken the spot, and no two share one (2026-12-28)', () => {
  let legs = 0;
  for (const { seed, s } of wayOuts(16)) {
    let t = M.resolvePending(s, 'run'), prev = null;
    const van = t.activeMission.battle.spots.van, far = (p) => Math.hypot(p[0] - van[0], p[1] - van[1]);
    for (let r = 0; r < 5 && t.activeMission.battle && !t.activeMission.battle.end && !t.activeMission.pending; r++) {
      const b = t.activeMission.battle, { units } = layoutFight(b, b.spots, { bound: true });
      const up = Object.entries(units).filter(([id, u]) => !id.startsWith('e:') && u.stance === 'up' && !u.close && !u.out), foes = Object.entries(units).filter(([id, u]) => id.startsWith('e:') && u.stance === 'up').map(([, u]) => u.at);
      assert.equal(new Set(up.map(([, u]) => u.at.join())).size, up.length, `seed ${seed} round ${b.round}: one to a spot`);
      for (const [id, u] of up) {
        const was = prev?.[id]; if (!was || was.stance !== 'up' || was.close || was.out) continue;
        const taken = foes.some((q) => Math.hypot(q[0] - was.at[0], q[1] - was.at[1]) < 12);
        assert.ok(taken || far(u.at) <= far(was.at) + 0.01, `seed ${seed} round ${b.round}: ${id} went back, ${far(was.at)} → ${far(u.at)}`); legs++;
      }
      prev = units; t = M.runBattle(t);
    }
  }
  assert.ok(legs > 40, `${legs} places`);
});

test('dig in with a runner: only that runner is sent, at once, comes in on their round, and their first shot drops one of theirs', () => {
  let n = 0;
  for (const { seed, s } of wayOuts(8)) {
    const send = M.describePending(s).choices.find((c) => c.id.startsWith('hold:'));
    let t = M.resolvePending(s, send.id);
    const b = t.activeMission.battle;
    assert.equal(b.type, 'holdYard', `seed ${seed}: they hold where they are`);
    assert.equal(b.help.sent, 0, `seed ${seed}: help is sent as the choice is made`);
    assert.deepEqual(b.reinforce.map((h) => [h.runner.id, h.round]), [[send.opId, send.delay]], `seed ${seed}: just ${send.label}, on round ${send.delay}`);
    assert.ok(t.activeMission.crewIds.includes(send.opId), `seed ${seed}: they join the job`);
    const start = t.activeMission.events.find((e) => e.kind === 'battle' && e.phase === 'start');
    assert.ok(start.text.includes(`but ${b.reinforce[0].runner.handle} is on the way to help`), `seed ${seed}: the fight says who is coming: ${start.text}`);
    t = autoRun(t, 'steady');
    const lines = t.activeMission.events.flatMap((e) => e.lines ?? []);
    if (!lines.some((l) => l.key === 'helpIn' || l.helpShot)) continue; // over before help came
    const shot = lines.find((l) => l.helpShot);
    assert.ok(shot, `seed ${seed}: help fires as it arrives`);
    assert.equal(lines.filter((l) => l.helpShot).length, 1, 'once a fight');
    assert.ok(shot.guard != null, 'the feed keeps who it hit, for the stage');
    assert.ok(shot.dropped || shot.hpDamage > 0, `seed ${seed}: the shot lands`);
    assert.equal((t.activeMission.fightDead ?? []).length, 0, `seed ${seed}: steady orders lose nobody`);
    n++;
  }
  assert.ok(n >= 3, `checked ${n}`);
});

test('dig in alone: nobody is sent, nobody leaves their own work, and steady orders lose nobody', () => {
  let n = 0;
  for (const { seed, s } of wayOuts(5)) {
    let t = M.resolvePending(s, 'hold');
    const b = t.activeMission.battle;
    assert.equal(b.type, 'holdYard');
    assert.ok(!b.help && !(b.reinforce ?? []).length, `seed ${seed}: no help on the way`);
    const start = t.activeMission.events.find((e) => e.kind === 'battle' && e.phase === 'start');
    assert.ok(/nobody is on the way to help/.test(start?.text), `seed ${seed}: and the fight says so: ${start?.text}`);
    assert.deepEqual(t.activeMission.crewIds, s.activeMission.crewIds, `seed ${seed}: nobody joins`);
    t = autoRun(t, 'steady');
    assert.equal((t.activeMission.fightDead ?? []).length, 0, `seed ${seed}: steady orders lose nobody`);
    n++;
  }
  assert.ok(n >= 3, `checked ${n}`);
});

test('the backup read: each runner gets their own answer, reading never moves the run, and it matches a fresh read', () => {
  let n = 0;
  for (const { seed, s } of wayOuts(4)) {
    const before = JSON.stringify(s);
    const v = M.describePending(s);
    assert.equal(JSON.stringify(s), before, `seed ${seed}: the read writes nothing into the state`);
    const sends = v.choices.filter((c) => c.id.startsWith('hold:'));
    const alone = v.choices.find((c) => c.id === 'hold');
    // a stronger helper never reads the same as nobody coming in every case: the cache must not hand one answer to all (2026-12-22)
    assert.ok(sends.some((c) => c.harm !== alone.harm) || sends.length === 0, `seed ${seed}: help changes the read`);
    for (const c of [alone, ...sends]) assert.ok(c.harm >= 0 && c.harm <= 1);
    const again = structuredClone(s); again.seed += 1; // the seed is only in the read's cache key, so this one is worked out anew
    assert.deepEqual(M.describePending(again).choices.map((c) => c.harm), v.choices.map((c) => c.harm), `seed ${seed}: the same read again`);
    n++;
  }
  assert.ok(n >= 3, `checked ${n}`);
});

test('standing orders at the way out: committed runs; the others hold alone at Low or Moderate, else send whoever makes it safest, else run', () => {
  const read = (alone, ...hs) => ({ alone: { risk: alone[0], harm: alone[1] }, helpers: hs.map(([id, harm]) => ({ op: { id, handle: id }, harm, risk: 'high' })) });
  assert.equal(ordersDecision('wayout', 'committed', { backup: read(['low', 0.1]) }).id, 'run');
  assert.equal(ordersDecision('wayout', 'steady', { backup: read(['moderate', 0.4], ['a', 0.1]) }).id, 'hold', 'a fight they can handle: nobody called');
  assert.equal(ordersDecision('wayout', 'cautious', { backup: read(['low', 0.2]) }).id, 'hold');
  assert.equal(ordersDecision('wayout', 'steady', { backup: read(['extreme', 0.9], ['a', 0.6], ['b', 0.4]) }).id, 'hold:b', 'the safest help');
  assert.equal(ordersDecision('wayout', 'steady', { backup: read(['high', 0.6], ['a', 0.7]) }).id, 'run', 'help that makes it worse is not sent');
  assert.equal(ordersDecision('wayout', 'cautious', { backup: read(['high', 0.6]) }).id, 'run', 'nobody free');
  for (const { seed, s } of wayOuts(2)) {
    const pick = ordersDecision('wayout', 'steady', { backup: M.describePending(s).backup }).id;
    const b = autoStep(s, { force: true }).activeMission.battle;
    assert.equal(b?.type, pick === 'run' ? 'holdExtract' : 'holdYard', `seed ${seed}: a steady crew does what its orders say (${pick})`);
    assert.deepEqual((b.reinforce ?? []).map((h) => `hold:${h.runner.id}`), pick.startsWith('hold:') ? [pick] : [], `seed ${seed}: and sends only who they pick`);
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

test('the call opens without playing the fights ahead: the same call, its risks still to come, answered the same; a read worked out elsewhere is kept (2026-12-22)', () => {
  let n = 0;
  for (const { seed, s: s0 } of wayOuts(4)) {
    const full = M.describePending(s0);
    const s = structuredClone(s0); s.seed += 1000; // the seed is only in the read's key: nothing is known for this one yet
    const quick = M.describePending(s, { risks: false });
    assert.equal(quick.reading, true, `seed ${seed}: the risks are still to come`);
    assert.equal(quick.text, full.text);
    const bare = (v) => v.choices.map(({ risk, harm, ...c }) => c);
    assert.deepEqual(bare(quick), bare(full), `seed ${seed}: the same choices`);
    for (const c of quick.choices.filter((x) => !x.exit)) assert.equal(c.risk, null, `seed ${seed}: ${c.id} claims no risk yet`);
    const before = quick.choices.map((c) => M.resolvePending(s, c.id).activeMission);
    assert.equal(M.describePending(s, { risks: false }).reading, true, `seed ${seed}: answering played nothing ahead either`);
    M.keepBackupRead(s, structuredClone(M.wayOutRead(s0))); // as the worker's answer comes in (ui/backupread.js)
    const after = M.describePending(s, { risks: false });
    assert.equal(after.reading, false);
    assert.deepEqual(after.choices, full.choices, `seed ${seed}: the risks are in`);
    assert.deepEqual(after.choices.map((c) => M.resolvePending(s, c.id).activeMission), before, `seed ${seed}: an answer plays the same with the risks in or not`);
    n++;
  }
  assert.ok(n >= 3, `checked ${n}`);
});

test('"they handle it" is picked first only at Low or Moderate; at High or Extreme, or before the risks are in, nothing is (owner, 2026-12-22)', () => {
  assert.deepEqual(['low', 'moderate', 'high', 'extreme'].map((risk) => canHoldAlone({ alone: { risk } })), [true, true, false, false]);
  assert.equal(canHoldAlone({ alone: null, reading: true }), false, 'the risks are still to come');
  assert.equal(canHoldAlone(null), false);
});
