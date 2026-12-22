// More fights on loud runs, and trouble on tech and con (2026-12-15; DESIGN.md "Loud kicks the door in"; drafts/PROPOSAL-more-fights.md
// parts 2 and 3; measured by scripts/sim-fights-per-run.mjs). Run with: npm test
//
// A loud run's way in is always a guard. Tech and con each have one trouble incident (response, blown) that can come up on the way in or
// inside, and it is a fight only when its roll fails and nobody saves it (or once the alert is high enough that guards fight on sight, as
// every danger incident does). Stealth is unchanged. Nobody dies on cautious or steady.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { autoRun } from '../src/core/autorun.js';
import { planIncidents } from '../src/core/incidents.js';
import { INCIDENTS, ALERT_FIGHT } from '../src/data/incidents.js';
import { DISTRICT_INCIDENTS } from '../src/data/districtIncidents.js';
import { makeRng } from '../src/core/rng.js';
import { MISSIONS } from '../src/data/missions.js';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };

const TROUBLE = { tech: 'response', con: 'blown' };
const idsOf = (plan) => plan.flatMap((p) => p.ids.map((id) => ({ id, zone: p.zone })));

test('a loud run always meets a guard on the way in', () => {
  for (let seed = 1; seed <= 300; seed++) {
    for (const threat of [1, 3, 5]) {
      const plan = planIncidents(makeRng(seed), 'loud', threat);
      assert.deepEqual(plan.find((p) => p.zone === 'in').ids, ['guard'], `seed ${seed} threat ${threat}`);
    }
  }
});

test('tech and con meet their own trouble on the way in or inside; stealth and loud never do', () => {
  const seen = { tech: new Set(), con: new Set() };
  for (let seed = 1; seed <= 400; seed++) {
    for (const approach of ['stealth', 'tech', 'con', 'loud']) {
      const got = idsOf(planIncidents(makeRng(seed), approach, 3));
      for (const [ap, id] of Object.entries(TROUBLE)) {
        const hits = got.filter((x) => x.id === id);
        if (approach !== ap) assert.equal(hits.length, 0, `${approach} never meets ${id}`);
        for (const h of hits) { assert.ok(['in', 'inside'].includes(h.zone), `${id} only before the target`); seen[ap].add(h.zone); }
      }
    }
  }
  assert.deepEqual([...seen.tech].sort(), ['in', 'inside']);
  assert.deepEqual([...seen.con].sort(), ['in', 'inside']);
});

test('the trouble incidents are danger with guards, dodged and talked past on the right stats, and written for every district', () => {
  assert.ok(INCIDENTS.response.danger && INCIDENTS.response.guards >= 1);
  assert.ok(INCIDENTS.blown.danger && INCIDENTS.blown.guards >= 1);
  assert.deepEqual(INCIDENTS.response.stats, ['stealth', 'cool'], 'dodged, not hacked: a tech crew\'s best stat does not answer it');
  assert.deepEqual(INCIDENTS.blown.stats, ['social', 'cool']);
  for (const d of Object.keys(DISTRICT_INCIDENTS)) for (const id of ['response', 'blown']) assert.ok(DISTRICT_INCIDENTS[d][id]?.comp, `${d}.${id}`);
});

/** A run on this approach with a fresh crew, played hands-off. */
function run(seed, templateId, approach, orders) {
  const g = createNewGame({ seed, startCrew: 'fresh' });
  g.jobs = [];
  addOffer(g, templateId);
  const s = M.startMission(g, g.jobs[0].id, g.crew.slice(0, templateById(templateId).crewSize).map((o) => o.id), approach, { callIn: 'never', orders });
  return autoRun(s, orders).activeMission;
}

const JOBS = ['warehouse', 'exit_interview', 'clinic', 'container409', ...MISSIONS.filter((m) => m.rookie).map((m) => m.id)].filter((id, i, a) => templateById(id) && a.indexOf(id) === i);

test('trouble is a fight only when its roll fails and nobody saves it (or the guards are already out looking)', () => {
  let fights = 0; let passed = 0;
  for (let seed = 1; seed <= 60; seed++) {
    for (const approach of ['tech', 'con']) {
      const am = run(seed, JOBS[seed % JOBS.length], approach, 'steady');
      const ev = am.events;
      ev.forEach((e, i) => {
        if (e.kind !== 'roll' || e.incident !== TROUBLE[approach]) return;
        const next = ev.findIndex((x, j) => j > i && x.kind === 'roll'); // what followed this roll, up to the next one
        const after = ev.slice(i + 1, next < 0 ? ev.length : next);
        const fight = after.find((x) => x.kind === 'battle' && x.phase === 'start');
        const saved = after.some((x) => x.kind === 'save' && x.via !== 'patch' && x.success);
        const alertBefore = i ? (ev.slice(0, i).reverse().find((x) => x.alert != null)?.alert ?? 0) : 0;
        if (fight) { fights++; assert.ok((!e.success && !saved) || alertBefore >= ALERT_FIGHT, `seed ${seed} ${approach}: a fight follows only an unsaved failure or a high alert`); }
        if (e.success && alertBefore < ALERT_FIGHT) { passed++; assert.ok(!fight, `seed ${seed} ${approach}: a passed roll is no fight`); }
      });
    }
  }
  assert.ok(fights > 0, 'some trouble turned into a fight');
  assert.ok(passed > 0, 'some trouble was passed quietly');
});

test('no death on cautious or steady on any approach, with more fights in the way', () => {
  for (let seed = 1; seed <= 40; seed++) {
    for (const approach of ['loud', 'tech', 'con']) {
      for (const orders of ['cautious', 'steady']) {
        const am = run(seed, JOBS[seed % JOBS.length], approach, orders);
        assert.equal(am.done, true);
        assert.deepEqual(am.result.deaths, [], `seed ${seed} ${approach} ${orders}`);
      }
    }
  }
});
