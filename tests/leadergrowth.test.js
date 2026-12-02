// Born leaders and stepping up (2026-12-02, owner; data/leadership.js LEAD.born, LEAD.stepUp). Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { generateRecruit, generateFounderCandidates, bornLeader, BORN_LEADER_LINE } from '../src/core/recruits.js';
import { makeRng } from '../src/core/rng.js';
import * as M from '../src/core/mission.js';
import { addOffer } from '../src/core/jobs.js';
import { LEAD } from '../src/data/leadership.js';
import { playMission, carefulPolicy } from './play.js';

test('a born leader starts at Leadership 8-11 with room above it, and Joss says so', () => {
  const s = createNewGame({ seed: 4 });
  const r = generateRecruit(s);
  const b = bornLeader({ ...r, stats: { ...r.stats, leadership: 3 } }, makeRng(1), true);
  assert.ok(b.stats.leadership >= LEAD.born.min && b.stats.leadership < LEAD.born.min + LEAD.born.spread);
  assert.ok(b.potential.leadership >= b.stats.leadership + LEAD.born.room || b.potential.leadership === 20);
  assert.ok(b.scoutReport.endsWith(BORN_LEADER_LINE));
  assert.equal(b.bio, r.bio, 'the bio stays temperament + habit');
  assert.equal(bornLeader(r, () => 0.99), r, 'not chosen: unchanged');
});

test('about one recruit in six is a born leader, and the founders always hold one', () => {
  const s = createNewGame({ seed: 9 });
  let born = 0;
  for (let i = 0; i < 600; i++) if ((generateRecruit(s).scoutReport ?? '').includes(BORN_LEADER_LINE)) born += 1;
  assert.ok(born > 60 && born < 150, `${born} of 600`);
  for (let seed = 1; seed <= 30; seed++) {
    const c = generateFounderCandidates(createNewGame({ seed }));
    assert.ok(c.some((r) => (r.scoutReport ?? '').includes(BORN_LEADER_LINE) && r.stats.leadership >= LEAD.born.min), `seed ${seed}: a born leader among the founders`);
  }
});

test('the inside leader of a job with everyone home can step up a whole point; nobody else does', () => {
  // The mechanism, not the rate: the chance raised for the test (a careful job is rare to step up at the shipped 3%), then put back.
  const was = { ...LEAD.stepUp };
  Object.assign(LEAD.stepUp, { chance: 1, hard: 1 });
  let stepped = 0;
  for (let seed = 1; seed <= 60 && stepped < 3; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' });
    s.jobs = []; addOffer(s, 'container409');
    const ids = s.crew.slice(0, 3).map((o) => o.id);
    s = M.startMission(s, s.jobs[0].id, ids, 'stealth', { leader: ids[1] });
    if (s.activeMission?.leaders?.inside !== ids[1]) continue;
    const before = Object.fromEntries(s.crew.map((o) => [o.id, o.stats.leadership]));
    s = M.closeMission(playMission(s, carefulPolicy).state);
    const up = s.crew.filter((o) => (o.history ?? []).some((h) => h.includes('stepped up')));
    for (const o of up) {
      assert.equal(o.id, ids[1], 'only the inside leader');
      assert.ok(o.stats.leadership >= before[o.id] + 1);
      stepped += 1;
    }
  }
  Object.assign(LEAD.stepUp, was);
  assert.ok(stepped > 0, 'someone stepped up in 60 jobs');
});
