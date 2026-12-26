// A runner nobody sent for (2026-12-25; the owner: "randomly your other runners nearby might help"; core/runfight.js turnUp, data/fights.js UNCALLED).
// The promises: only someone free, unhurt and near; never in round 1; once a job; never on a raid, a post, a journey or a run; they are never
// down, dead or left behind, and a light wound is the worst they take; they are not on the job after; no read counts on them.
// Run with: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { autoStep } from '../src/core/autorun.js';
import { nearby, stageOf } from '../src/core/runfight.js';
import { riskThreshold, buildFight, playRound, startRound, runnerOf, pullOutSubjects, setRisk } from '../src/core/fight.js';
import { UNCALLED, FIGHT_JOBS } from '../src/data/fights.js';
import { availability, busyIds } from '../src/core/crew.js';
import { makeRng } from '../src/core/rng.js';
import { stageScript, uncalledSay } from '../src/ui/fightstage.js';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };

/** Play with the chance set to `chance`, and put it back. */
function at(chance, fn) { const was = UNCALLED.chance; UNCALLED.chance = chance; try { return fn(); } finally { UNCALLED.chance = was; } }

function start(id, seed, { orders = 'steady', spare = 4 } = {}) {
  const s = createNewGame({ seed, startCrew: 'fresh' });
  const size = templateById(id).crewSize;
  s.crew.length = Math.min(s.crew.length, size);
  for (let i = 0; s.crew.length < size + spare; i++) s.crew.push({ ...structuredClone(s.crew[i % 3]), id: `x${i}`, handle: `Extra${i}` });
  s.jobs = []; addOffer(s, id);
  return M.startMission(s, s.jobs[0].id, s.crew.slice(0, size).map((o) => o.id), 'loud', { callIn: 'never', orders });
}
function play(st, seen = () => {}) {
  for (let g = 0; g < 200 && !st.activeMission.done; g++) { const n = autoStep(st, { force: true }); if (n === st) break; st = n; seen(st); }
  return st;
}
const JOBS = Object.keys(FIGHT_JOBS).filter((_, i) => i % 6 === 0);
const linesOf = (am) => am.events.filter((e) => e.kind === 'battle').flatMap((e) => (e.lines ?? []).map((l) => ({ ...l, round: e.round })));

test('someone turns up after round 1, once a job, and is never down, dead, left behind or badly hurt, whatever the orders', () => {
  let came = 0; let hurt = 0;
  at(9, () => {
    for (const orders of ['cautious', 'steady', 'committed']) for (const id of JOBS) for (const seed of [1, 2]) {
      const s0 = start(id, seed, { orders });
      if (!s0.activeMission) continue;
      const team = [...s0.activeMission.crewIds];
      const st = play(s0, (t) => {
        const b = t.activeMission.battle;
        for (const r of b?.runners.filter((x) => x.guest) ?? []) {
          assert.ok(!r.down && !r.dead && !r.left, `${id} ${seed} ${orders}: ${r.handle} is never down`);
          if (b.spots) assert.ok(stageOf(b).units[r.id].at, 'they have a place on the map');
        }
      });
      const am = st.activeMission;
      if (!am.uncalled) continue;
      came++;
      const where = `${id} ${seed} ${orders}`;
      const ins = linesOf(am).filter((l) => l.key === 'uncalledIn');
      assert.equal(am.uncalled.length, 1, where);
      assert.ok(ins.length <= 1, `${where}: once a job`);
      if (ins.length) assert.ok(ins[0].round >= 2 && !/\{|uncalled/.test(ins[0].text), `${where}: round ${ins[0].round}, ${ins[0].text}`);
      const op = st.crew.find((o) => o.id === am.uncalled[0].id);
      assert.ok(op, `${where}: alive`);
      assert.ok(['healthy', 'light'].includes(op.condition.injury), `${where}: ${op.condition.injury}`);
      if (op.condition.injury === 'light') hurt++;
      assert.ok(!team.includes(op.id) && !am.crewIds.includes(op.id) && !(am.missing ?? []).some((m) => m.id === op.id), `${where}: not on the job`);
      assert.ok((op.condition.awayUntil ?? 0) <= st.day, `${where}: free the same day`);
      const people = st.inbox.find((m) => m.type === 'report')?.timeline.people;
      if (people) assert.ok(people.people.some((p) => p.id === op.id), `${where}: on the report`);
    }
  });
  assert.ok(came >= 20, `came ${came}`);
  assert.ok(hurt >= 1, `one of them was hurt (${hurt})`);
});

test('nobody near, nobody comes; hurt, patched up, tired, away and freelance runners stay home', () => {
  const s = start('warehouse', 1);
  const am = s.activeMission; const spare = s.crew.filter((o) => !am.crewIds.includes(o.id));
  const district = templateById('warehouse').district;
  for (const o of spare) o.hall = district;
  assert.equal(nearby(s, am).length, spare.length);
  assert.ok(nearby(s, am).every((x) => x.how === 'home'));
  spare[0].condition.injury = 'light';
  spare[1].condition.patched = true;
  spare[2].condition.awayUntil = s.day + 2;
  spare[3].condition.fatigue = UNCALLED.tired + 1;
  assert.deepEqual(nearby(s, am), []);
  spare[3].condition.fatigue = 0; spare[3].freelance = true;
  assert.deepEqual(nearby(s, am), []);
  delete spare[3].freelance; spare[3].hall = 'silt'; // across town from the Night Market
  assert.deepEqual(nearby(s, am, 'nightMarket'), []);
});

test('a partner of someone in the fight is named', () => {
  const s = start('warehouse', 1);
  const am = s.activeMission; const [mate] = am.crewIds;
  const o = s.crew.find((x) => !am.crewIds.includes(x.id));
  o.hall = templateById('warehouse').district; o.earned = [{ id: 'crew_anchor', partner: mate }];
  am.battle = { runners: [{ id: mate, handle: 'Mate' }] };
  assert.equal(nearby(s, am).find((x) => x.op.id === o.id).partner, 'Mate');
});

test('no raid, post, journey or run gets one, and with no luck a job plays as it did without the rule', () => {
  at(9, () => {
    for (const flag of ['raid', 'post', 'expedition']) {
      const s = start('warehouse', 3); s.activeMission[flag] = flag === 'raid' ? { id: 'r' } : 'x';
      let t = s;
      for (let g = 0; g < 60 && !t.activeMission.battle?.end && !t.activeMission.done; g++) {
        try { const n = autoStep(t, { force: true }); if (n === t) break; t = n; } catch { break; } // the flag alone is not a real raid: only the rounds matter
        assert.ok(!t.activeMission.uncalled, flag);
      }
    }
  });
  at(-9, () => { for (const id of JOBS.slice(0, 5)) assert.ok(!play(start(id, 1)).activeMission.uncalled); });
});

test('in the fight: on committed they still pull out on their own, and the player is never asked about them', () => {
  const s = createNewGame({ seed: 5, startCrew: 'fresh' });
  const b = buildFight({ type: 'holdYard', diff: 12, threat: 3, site: 'docks', crew: s.crew.slice(0, 2), approach: 'loud', risk: 'committed' }, makeRng(5));
  const g = { ...runnerOf(s.crew[2], 'loud', 2, s.crew), guest: true };
  b.runners.push(g);
  startRound(b, makeRng(6));
  assert.ok(riskThreshold(b, g) > 0);
  assert.equal(riskThreshold(b, b.runners[0]), 0);
  setRisk(b, 'steady'); g.hp = 1;
  assert.ok(!pullOutSubjects(b).some((r) => r.id === g.id));
  // the last of the crew gone: the guest does not fight on alone
  for (const r of b.runners) if (r !== g) r.withdrawn = true;
  g.hp = g.max;
  playRound(b, makeRng(7));
  assert.ok(b.end);
});

test('the stage shows the banner before they run in, not at Resolve', () => {
  const unit = (x) => ({ side: 'crew', at: [x, 10], stance: 'up', cover: 'half' });
  const cue = { kind: 'battle', phase: 'round', round: 3, lines: [{ kind: 'standby', key: 'uncalledIn', actor: { id: 'n' }, slots: { who: 'Stitch' }, text: '' }], beats: [], stage: { seed: 1, round: 3, type: 'holdYard', van: [0, 0], units: { a: unit(10), n: unit(30) } } };
  const prev = { a: { at: [10, 10], stance: 'up' } };
  const steps = stageScript(prev, cue, { pace: 'watch' }).steps;
  const banner = steps.find((x) => x.do === 'uncalled'); const enter = steps.find((x) => x.do === 'enter' && x.id === 'n');
  assert.equal(banner.id, 'n');
  assert.ok(enter.t >= banner.t + banner.hold);
  assert.ok(!stageScript(prev, cue, { pace: 'resolve' }).steps.some((x) => x.do === 'uncalled'));
});

test('while the fight lasts they can be neither sent elsewhere nor let go; after it they are free', () => {
  const s = start('warehouse', 1);
  const op = s.crew.find((o) => !s.activeMission.crewIds.includes(o.id));
  s.activeMission.battle = { runners: [{ id: op.id, guest: true }] };
  assert.equal(availability(s, op).ok, false);
  assert.ok(busyIds(s).has(op.id));
  s.activeMission.battle.end = { how: 'won' };
  assert.equal(availability(s, op).ok, true);
  assert.ok(!busyIds(s).has(op.id));
});

test('what they say varies from one fight to the next, partner or not, and is the same in a replay', () => {
  for (const slots of [{ who: 'Stitch' }, { who: 'Stitch', partner: 'Cove' }]) {
    const said = Array.from({ length: 40 }, (_, seed) => uncalledSay(slots, seed));
    assert.equal(new Set(said).size, 3);
    assert.ok(said.every((x) => !x.includes('{')));
    assert.equal(uncalledSay(slots, 7), said[7]);
  }
});
