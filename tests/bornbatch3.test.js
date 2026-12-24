// Cautious and Curious get real effects, and a new born trait, Learner (owner, 2026-12-11). Each does what its card says, says so
// in the roll's notes or the report, and nothing when the runner lacks it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { crewRoll, cautiousRoll } from '../src/core/crew.js';
import { gainXp } from '../src/core/development.js';
import { curiousFindFor } from '../src/core/loot.js';
import { TRAITS } from '../src/data/traits.js';
import { TRAIT_TAGS } from '../src/data/tags.js';
import { addOffer } from '../src/core/jobs.js';
import * as M from '../src/core/mission.js';

const NEW = ['cautious', 'curious', 'learner'];
const crew = () => createNewGame({ seed: 1 }).crew;
/** The runner with exactly these of the three (their other traits kept). */
const as = (op, ...ids) => ({ ...op, traits: [...op.traits.filter((t) => !NEW.includes(t)), ...ids] });
const gap = (a, b) => a.value - b.value;

test('Learner is a born trait recruits can roll (uncommon, curious-leaning); all three have a card that says what they do', () => {
  assert.equal(TRAITS.learner.tier, 'uncommon');
  assert.deepEqual(TRAIT_TAGS.learner, ['curious']);
  for (const id of NEW) assert.ok(TRAITS[id].desc && TRAITS[id].tip && TRAITS[id].icon, id);
  for (const id of ['cautious', 'curious']) assert.doesNotMatch(TRAITS[id].desc, /doesn't change anything/, id);
});

test('Cautious: +1 on the safest option the crew can take, −1 on a very hard roll (difficulty 14+), nothing in between', () => {
  const op = crew()[0];
  const roll = (job) => gap(crewRoll([as(op, 'cautious')], 'cool', { job }), crewRoll([as(op)], 'cool', { job }));
  assert.equal(roll({ safest: true, difficulty: 2 }), 1);
  assert.equal(roll({ safest: false, difficulty: 14 }), -1);
  assert.equal(roll({ safest: false, difficulty: 13 }), 0);
  assert.equal(roll({ safest: true, difficulty: 15 }), 1, 'the safest option wins over a hard one');
  assert.equal(cautiousRoll(as(op), { safest: true }), 0, 'nothing without the trait');
  const notes = crewRoll([as(op, 'cautious')], 'cool', { job: { safest: true } }).notes;
  assert.ok(notes.some((n) => n.startsWith('Cautious, the safe option +1')), notes.join('; '));
});

test('Learner: improves 25% faster from the same work; the ceiling is not raised', () => {
  const grow = (traits) => {
    const s = createNewGame({ seed: 4, startCrew: 'fresh' });
    const op = s.crew[0];
    op.traits = traits; op.age = 25;
    const stat = 'stealth';
    op.stats[stat] = 6; op.potential = { ...(op.potential ?? {}), [stat]: 20 };
    for (let i = 0; i < 40; i++) gainXp(op, [op], stat, 3, 10 + i);
    return op.stats[stat];
  };
  assert.ok(grow(['learner']) > grow([]), `learner ${grow(['learner'])} vs plain ${grow([])}`);
  const s = createNewGame({ seed: 4, startCrew: 'fresh' });
  const op = s.crew[0];
  op.traits = ['learner']; op.stats.stealth = 9; op.potential = { ...(op.potential ?? {}), stealth: 9 };
  const ceilings = JSON.stringify(op.potential);
  for (let i = 0; i < 40; i++) gainXp(op, [op], 'stealth', 3, 10 + i);
  assert.equal(JSON.stringify(op.potential), ceilings, 'their ceilings stay where they were');
});

test('Curious: a finished job sometimes leaves them a piece of their own (one chance a job); a crew without one never does', () => {
  let found = 0, tries = 0;
  for (let day = 1; day <= 200; day++) {
    const s = createNewGame({ seed: 3, startCrew: 'fresh' });
    s.day = day; s.stash = [];
    const ops = s.crew.map((o, i) => ({ ...o, traits: i === 0 ? ['curious'] : o.traits.filter((t) => t !== 'curious') }));
    const line = curiousFindFor(s, `job-${day}`, ops, { threat: 3 });
    tries++;
    if (line) {
      found++;
      assert.match(line.text, new RegExp(`^${ops[0].handle} went poking around and came back with `));
      assert.ok(line.uid && s.stash.some((it) => it.uid === line.uid), 'the piece goes to the stash');
    }
    const plain = s.crew.map((o) => ({ ...o, traits: o.traits.filter((t) => t !== 'curious') }));
    assert.equal(curiousFindFor(s, `job-${day}`, plain, { threat: 3 }), null);
  }
  const rate = found / tries;
  assert.ok(rate > 0.07 && rate < 0.25, `about ${TRAITS.curious.effects.findChance} of jobs: ${rate}`);
});

test('Curious: the first Stealth incident they fail on a job raises the alert 1 more than a plain runner, said on the roll\'s line', () => {
  let checked = 0;
  for (let seed = 1; seed <= 60 && checked < 3; seed++) {
    const runAs = (curious) => {
      const s = createNewGame({ seed, startCrew: 'fresh' });
      s.jobs = []; addOffer(s, 'container409');
      const op = s.crew[0];
      op.stats = { ...op.stats, stealth: 1, tech: 1 };
      op.traits = curious ? [...op.traits.filter((t) => t !== 'curious' && t !== 'ghost'), 'curious'] : op.traits.filter((t) => t !== 'curious' && t !== 'ghost');
      let st = M.startMission(s, s.jobs[0].id, [op.id], 'stealth');
      while (M.currentStep(st.activeMission)?.type !== 'incident') {
        const t = M.currentStep(st.activeMission).type;
        st = t === 'zone' ? M.enterZone(st) : M.revealBeat(st);
      }
      st = M.runIncident(st);
      return { am: st.activeMission, event: st.activeMission.events.find((e) => e.incident) };
    };
    const c = runAs(true), p = runAs(false);
    if (!c.event || c.event.stat !== 'stealth' || c.event.success || p.event.success || p.am.alert >= 3) continue;
    assert.equal(c.event.die, p.event.die, 'the same roll either way');
    assert.equal(c.am.alert, p.am.alert + 1, `seed ${seed}`);
    assert.ok(c.event.curious && c.am.nosed.includes(c.event.actor.id));
    assert.ok(c.event.report.endsWith('and the alert went up further.'), c.event.report);
    assert.equal(c.am.report.length, p.am.report.length, 'one report line per roll');
    checked++;
  }
  assert.ok(checked > 0, 'found a failed Stealth incident to compare');
});
