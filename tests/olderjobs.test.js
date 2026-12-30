// The older jobs that tell a different story each time (2026-12-30): Data Courier Run, Market Delivery, Container 409, Mahjong Ledger, Casino Con.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { chooseOption, currentStep, describeCrisis, fill, revealBeat, startMission } from '../src/core/mission.js';
import { beatFor, behindOf, toldBehind } from '../src/core/endings.js';
import { checkJob } from '../src/core/jobcheck.js';
import { makeRng } from '../src/core/rng.js';
import { prepStopById } from '../src/data/prepStops.js';
import { toCrisis } from './play.js';
import { ownCrises } from '../src/data/missions.js';

const FIVE = ['courier', 'delivery', 'container409', 'ledger', 'casino'];
const crew = (state) => state.crew.slice(0, 2).map((op) => op.id);
const tiedIn = (tpl, am) => [...am.queue, ...(am.finale ?? [])].map((q) => tpl.crises.find((c) => c.id === q.id && c.behind)?.behind).filter(Boolean);

for (const id of FIVE) test(`${id}: each offer has one answer, the run always gives it, and it is told many ways`, () => {
  const base = createNewGame({ seed: 1 }), tpl = templateById(id), told = {}, stories = new Set(), titles = new Set();
  for (let n = 0; n < 120; n++) {
    base.jobs = []; addOffer(base, id, { rng: () => 0.5 });
    const job = base.jobs[0], who = behindOf(tpl, job.id), am = startMission(base, job.id, crew(base), 'stealth').activeMission;
    assert.deepEqual(tiedIn(tpl, am), [who.id], job.id); told[who.id] = (told[who.id] ?? 0) + 1;
    const queue = am.finale ?? am.queue, at = queue.findIndex((q) => tpl.crises.some((c) => c.id === q.id && c.behind)), c = tpl.crises.find((x) => x.id === queue[at].id);
    assert.ok(queue.findIndex((q) => q.type === 'beat' && q.index === c.after) < at, `${job.id}: the call-in comes after the scene it needs`);
    assert.ok(at < queue.findIndex((q) => q.type === 'beat' && q.index === tpl.beats.length - 1), `${job.id}: and before the ending`);
    const run = { ...base, activeMission: am }, beats = tpl.beats.map((_, i) => fill(beatFor(tpl, i, job.id, job.variant), run, am));
    for (const b of beats) assert.doesNotMatch(b, /[{}]|undefined/);
    assert.equal(beats.at(-1), fill(who.beats[3], run, am)); stories.add(beats.join('|')); titles.add(job.variant.title);
  }
  assert.deepEqual(Object.keys(told).sort(), tpl.behind.map((b) => b.id).sort()); for (const n of Object.values(told)) assert.ok(n >= 24, JSON.stringify(told));
  assert.ok(stories.size >= 25, `${stories.size} ways of telling it in 120`); assert.equal(titles.size, 3);
  assert.deepEqual(checkJob({ ...tpl, crises: ownCrises(tpl) }).errors, []);
});

test('a run already under way when its job gained answers keeps the ending it was started with', () => {
  for (const id of FIVE) {
    const base = createNewGame({ seed: 1 }), tpl = templateById(id); base.jobs = []; addOffer(base, id);
    let state = startMission(base, base.jobs[0].id, crew(base), 'stealth'); const am = state.activeMission;
    // As such a save holds it: no beat versions, and a queue with none of the new crises.
    delete am.variant; am.queue = [{ type: 'beat', index: 3 }]; am.finale = null; am.maps = null; am.step = 0;
    assert.equal(toldBehind(tpl, am), false);
    state = revealBeat(state);
    assert.equal(state.activeMission.log.at(-1).text, fill(tpl.beats[3], state, { ...am, step: 0 }), id);
  }
});

test('the courier meets whoever is waiting at the drop before the contact, and opens the drive after him', () => {
  const by = Object.fromEntries(templateById('courier').crises.map((c) => [c.id, c.order ?? 0]));
  assert.ok(by.drive_seller < by.contact_nervous && by.drive_othercrew < by.contact_nervous && by.contact_nervous < by.drive_decoy);
});

test('a prep stop that takes a problem off the job never takes the one that gives the answer', () => {
  const tpl = templateById('casino'); let dropped = 0;
  for (let seed = 1; seed <= 400 && dropped < 5; seed++) {
    const base = createNewGame({ seed }); base.jobs = []; addOffer(base, 'casino', { rng: makeRng(seed) });
    const job = base.jobs[0]; let s = toCrisis(startMission(base, job.id, crew(base), 'stealth'));
    const choice = prepStopById(currentStep(s.activeMission)?.id)?.crisis.choices.find((c) => c.successCost?.dropCrisis);
    if (!choice || !describeCrisis(s).choices.find((c) => c.id === choice.id)?.available) continue;
    const before = s.activeMission.finale.filter((q) => q.type === 'crisis').length;
    s = chooseOption(s, choice.id);
    if (!s.activeMission.events.at(-1).success) continue;
    dropped++;
    assert.equal(s.activeMission.finale.filter((q) => q.type === 'crisis').length, before - 1);
    assert.deepEqual(tiedIn(tpl, s.activeMission), [behindOf(tpl, job.id).id]);
  }
  assert.ok(dropped >= 5, `dropped ${dropped}`);
});
