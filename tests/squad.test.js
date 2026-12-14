// Planning a squad (PLAN-CORE-LOOP.md, slice 2): the coverage read tells the truth, and Joss's
// picks are a sound squad. Run with: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer, templateById, jobView } from '../src/core/jobs.js';
import { availability } from '../src/core/crew.js';
import { coverage, jossPicks, likelyIncidents, jobRead, planRead, leanPicks } from '../src/core/squad.js';
import { ZONE_POOLS } from '../src/data/incidents.js';
import { APPROACHES } from '../src/data/approaches.js';
import { arm } from './play.js';

const APPROACH_IDS = Object.keys(APPROACHES);
const armed = (s) => arm(arm(s, s.crew.at(-1).id, 'rifle'), s.crew.at(-2).id, 'drone');

/** A fresh crew with one offer; the last two carry a rifle and a drone, so overwatch is possible. */
function offer(seed, templateId) {
  const s = armed(createNewGame({ seed, startCrew: 'fresh' }));
  s.jobs = [];
  addOffer(s, templateId);
  return s;
}

/** Step a fresh job to its first incident and roll it. */
function firstIncident(s, crewIds, approach) {
  let st = M.startMission(s, s.jobs[0].id, crewIds, approach);
  while (M.currentStep(st.activeMission)?.type !== 'incident') {
    const t = M.currentStep(st.activeMission).type;
    st = t === 'zone' ? M.enterZone(st) : M.revealBeat(st);
  }
  const id = M.currentStep(st.activeMission).id;
  st = M.runIncident(st);
  return { id, event: st.activeMission.events.find((e) => e.incident) };
}

test('the coverage read lists every incident each approach can meet, once', () => {
  for (const a of APPROACH_IDS) {
    const ids = likelyIncidents(a).map((r) => r.id);
    assert.equal(new Set(ids).size, ids.length, `${a}: no repeats`);
    for (const zone of Object.values(ZONE_POOLS)) for (const id of zone[a]) assert.ok(ids.includes(id), `${a}: ${id}`);
    assert.equal(ids.includes('guard'), true, `${a}: a guard up close is always possible`);
  }
});

test('shown risk equals used risk: the coverage row is the roll the first incident makes', () => {
  let checked = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const approach = APPROACH_IDS[seed % 4];
    const s = offer(seed, 'container409');
    const tpl = templateById('container409');
    const crew = s.crew.slice(0, tpl.crewSize);
    const { id, event } = firstIncident(s, crew.map((o) => o.id), approach);
    const row = coverage(tpl, crew, approach, { threat: jobView(s, s.jobs[0]).threat }).rows.find((r) => r.id === id);
    assert.ok(row, `${approach}: ${id} is on the read`);
    assert.equal(event.actor.id, row.handler.op.id, `seed ${seed}: same handler`);
    assert.equal(event.value, row.handler.value, `seed ${seed}: same value`);
    assert.equal(event.need, 10 + row.diff, `seed ${seed}: same difficulty`);
    checked++;
  }
  assert.equal(checked, 40);
});

test('the read counts saves on danger incidents, and overwatch only where it can see', () => {
  const s = offer(3, 'container409');
  const tpl = templateById('container409');
  const crew = s.crew.slice(0, tpl.crewSize);
  const spare = arm(s, s.crew[tpl.crewSize].id, 'rifle', 'drone').crew[tpl.crewSize];
  const bare = coverage(tpl, crew, 'stealth').rows.find((r) => r.id === 'patrol');
  const rifle = coverage(tpl, crew, 'stealth', { overwatch: { op: spare, kit: 'rifle' } }).rows.find((r) => r.id === 'patrol');
  assert.ok(bare.danger && rifle.withSave, 'a patrol can be saved');
  assert.ok(rifle.withSave.chance > 0);
  const lock = coverage(tpl, crew, 'stealth', { overwatch: { op: spare, kit: 'rifle' } }).rows.find((r) => r.id === 'lock');
  assert.equal(lock.withSave, null, 'no saves on a safe incident');
  // The rifle can't see inside the target; the drone can.
  const hold = (kit) => coverage(tpl, [crew[0]], 'loud', { overwatch: { op: spare, kit } }).rows.find((r) => r.id === 'hold');
  assert.equal(hold('rifle').withSave, null, 'the rifle can\'t see the target with nobody else inside');
  assert.equal(hold('drone').withSave?.via, 'overwatch');
});

test('an empty squad is all gaps; extra bodies on a stealth run are flagged', () => {
  const s = offer(5, 'container409');
  const tpl = templateById('container409');
  const empty = coverage(tpl, [], 'stealth');
  assert.ok(empty.rows.every((r) => r.gap));
  // Ordinary bodies: Quiet Company (the born batch, 2026-12-10) is never counted, so it is taken off this crowd; its own count is in
  // tests/bornbatch.test.js.
  const bodies = s.crew.slice(0, tpl.crewSize + 1).map((o) => ({ ...o, traits: (o.traits ?? []).filter((t) => t !== 'quiet_company') }));
  const crowd = coverage(tpl, bodies, 'stealth');
  assert.equal(crowd.spotted, 1);
  assert.equal(coverage(tpl, bodies, 'loud').spotted, 0, 'loud runs don\'t care');
});

test('Joss picks a full inside team from free crew, never doubles anyone up, overwatch only if it helps, then one in the van', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const s = offer(seed, 'container409');
    const tpl = templateById('container409');
    const free = s.crew.filter((o) => availability(s, o).ok);
    for (const a of APPROACH_IDS) {
      const p = jossPicks(tpl, free, a);
      assert.equal(p.crew.length, Math.min(tpl.crewSize, free.length));
      assert.equal(new Set(p.crew).size, p.crew.length);
      if (p.overwatch) { assert.ok(!p.crew.includes(p.overwatch)); assert.ok(['rifle', 'drone'].includes(p.kit)); }
      // Everyone in one place only; the van is one seat (2026-12-04): Wheels and standby are the same person.
      assert.equal(p.wheels, p.standby, 'one seat in the van');
      const placed = [...p.crew, p.overwatch, p.wheels].filter(Boolean);
      assert.equal(new Set(placed).size, placed.length, 'one place each');
      // The picks start a real job.
      const st = M.startMission(s, s.jobs[0].id, p.crew, a, { overwatch: p.overwatch ? { id: p.overwatch, kit: p.kit } : null, wheels: p.wheels, standby: p.standby });
      assert.ok(st.activeMission, `seed ${seed} ${a}: the job starts`);
    }
  }
});

test('Joss covers the approach: his team handles its incidents at least as well as the first names on the list', () => {
  let better = 0; let total = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const s = offer(seed, 'container409');
    const tpl = templateById('container409');
    for (const a of APPROACH_IDS) {
      const p = jossPicks(tpl, s.crew, a);
      // Each incident's odds of going right: the roll, the save, and (slice 6) the fight if both miss.
      const ok = (x) => (x.handler ? 1 - (x.fight ? x.fight.chance * (1 - x.fight.win) : (1 - x.chance) * (1 - (x.withSave?.chance ?? 0))) : 0);
      const mean = (crew) => { const r = coverage(tpl, crew, a).rows; return r.reduce((n, x) => n + ok(x), 0) / r.length; };
      const joss = mean(s.crew.filter((o) => p.crew.includes(o.id)));
      const naive = mean(s.crew.slice(0, tpl.crewSize));
      total++;
      if (joss >= naive - 0.02) better++;
    }
  }
  assert.ok(better / total >= 0.9, `Joss at least matches a naive pick ${better}/${total}`);
});

test('the job board read is the planner read: same squad, same approach, same risk, the least risky approach', () => {
  const RANK = ['low', 'moderate', 'high', 'extreme'];
  for (let seed = 1; seed <= 20; seed++) {
    const s = armed(createNewGame({ seed, startCrew: 'fresh' }));
    // Someone away, so the read has to leave them out.
    s.crew[0].condition.awayUntil = s.day + 2;
    for (const job of s.jobs) {
      const r = jobRead(s, job);
      assert.ok(r.crew.every((op) => availability(s, op).ok), `seed ${seed}: only free crew`);
      assert.ok(!r.crew.includes(s.crew[0]), `seed ${seed}: not the one who's away`);
      const byId = (id) => s.crew.find((o) => o.id === id) ?? null;
      // What the planner shows when it opens on the card's plan.
      const shown = planRead(s, job, { crew: r.picks.crew.map(byId), approach: r.approach, overwatch: byId(r.picks.overwatch), kit: r.picks.kit, wheels: byId(r.picks.wheels) });
      assert.equal(shown.level, r.level, `seed ${seed} ${job.id}: card and planner agree`);
      // No other approach with Joss's squad for it would read safer.
      for (const a of APPROACH_IDS) assert.ok(RANK.indexOf(r.level) <= RANK.indexOf(leanPicks(s, job, a).level), `seed ${seed}: ${a} isn't safer`);
      assert.equal(r.size, r.picks.crew.length + (r.picks.overwatch ? 1 : 0) + (r.picks.wheels ? 1 : 0), 'the card counts everyone Joss sends');
    }
  }
});

test('Joss sends the smallest squad that gets the best risk: everyone beyond the recommended team earns their place', () => {
  const RANK = ['low', 'moderate', 'high', 'extreme'];
  let extras = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const s = armed(createNewGame({ seed, startCrew: 'fresh' }));
    const byId = (id) => s.crew.find((o) => o.id === id) ?? null;
    for (const job of s.jobs) {
      const tpl = templateById(job.templateId);
      for (const a of APPROACH_IDS) {
        const p = leanPicks(s, job, a);
        const squad = { crew: p.crew.map(byId), approach: a, overwatch: byId(p.overwatch), kit: p.kit, wheels: byId(p.wheels) };
        assert.equal(planRead(s, job, squad).level, p.level, 'the level is the planner\'s');
        assert.equal(p.standby, null, 'standby is the player\'s call');
        assert.ok(p.crew.length <= tpl.crewSize + 2, 'at most two extras');
        const placed = [...p.crew, p.overwatch, p.wheels].filter(Boolean);
        assert.equal(new Set(placed).size, placed.length, 'one place each');
        // Take any one of them away and the risk goes up.
        const worse = (sq) => RANK.indexOf(planRead(s, job, sq).level) > RANK.indexOf(p.level);
        if (p.overwatch) { extras++; assert.ok(worse({ ...squad, overwatch: null }), `seed ${seed} ${a}: overwatch earns it`); }
        if (p.wheels) { extras++; assert.ok(worse({ ...squad, wheels: null }), `seed ${seed} ${a}: Wheels earns it`); }
        if (p.crew.length > tpl.crewSize) { extras++; assert.ok(worse({ ...squad, crew: squad.crew.slice(0, -1) }), `seed ${seed} ${a}: the last extra earns it`); }
      }
    }
  }
  assert.ok(extras > 0, 'some jobs are worth an extra person');
});
