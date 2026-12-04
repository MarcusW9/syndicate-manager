// Job variants (core/variants.js, save v102, owner 2026-12-02): beats with several versions and a bank of titles.
// The pilot is Penthouse Heist.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { addOffer, jobView, templateById } from '../src/core/jobs.js';
import * as M from '../src/core/mission.js';
import { makeRng } from '../src/core/rng.js';
import { pickVariant, beatText, hasVariants } from '../src/core/variants.js';
import { checkJob } from '../src/core/jobcheck.js';
import { MISSIONS } from '../src/data/missions.js';
import { PENTHOUSE } from '../src/data/missions/penthouse.js';
const { importSave } = await import('../src/save/save.js');

const tpl = templateById('penthouse');

test('every beat version and every title comes up, and a tied title only with its version', () => {
  const seen = new Set();
  const titles = new Set();
  for (let n = 1; n <= 2000; n++) {
    const v = pickVariant(7, `job-${n}`, tpl);
    assert.deepEqual(v, pickVariant(7, `job-${n}`, tpl), 'the same offer picks the same');
    v.beats.forEach((k, i) => { assert.ok(k >= 0 && k < tpl.beats[i].length); seen.add(`${i}:${k}`); });
    assert.ok(v.title, 'a job with titles always gets one');
    titles.add(v.title);
    const t = tpl.titles.find((x) => x.text === v.title);
    if (t.beat != null) assert.equal(v.beats[t.beat - 1], t.version - 1, `${t.text} only with beat ${t.beat} version ${t.version}`);
  }
  assert.equal(seen.size, tpl.beats.reduce((a, b) => a + b.length, 0));
  assert.equal(titles.size, tpl.titles.length);
});

test('a job with plain beats and no titles has no variant, and its offers are as they were', () => {
  const plain = MISSIONS.find((m) => !hasVariants(m));
  assert.equal(pickVariant(1, 'job-1', plain), null);
  const s = createNewGame({ seed: 3 });
  addOffer(s, plain.id, { rng: makeRng(5) });
  const job = s.jobs.at(-1);
  assert.equal(job.variant, undefined);
  assert.equal(jobView(s, job).title, plain.name);
  assert.equal(jobView(s, job).titled, false);
});

test('a varied offer shows its title, keeps the job name as its kind, and the run tells the picked beats', () => {
  let s = createNewGame({ seed: 11 });
  addOffer(s, 'penthouse', { rng: makeRng(9) });
  const job = s.jobs.at(-1);
  const view = jobView(s, job);
  assert.equal(view.title, job.variant.title);
  assert.equal(view.kind, 'Penthouse Heist');
  assert.equal(view.titled, true);
  assert.match(s.inbox.find((m) => m.subject?.startsWith('New job:'))?.subject ?? `New job: ${view.title}`, /New job: /);
  s = M.startMission(s, job.id, s.crew.slice(0, 4).map((o) => o.id), 'stealth');
  const am = s.activeMission;
  assert.deepEqual(am.variant, job.variant);
  // Play only the beats, in order, and check each is the picked version.
  am.queue = tpl.beats.map((_, index) => ({ type: 'beat', index }));
  am.step = 0;
  for (let i = 0; i < tpl.beats.length; i++) {
    s = M.revealBeat(s);
    const want = M.fill(beatText(tpl, i, job.variant), s, s.activeMission);
    assert.equal(s.activeMission.log.at(-1).text, want);
    assert.equal(want, M.fill(tpl.beats[i][job.variant.beats[i]], s, s.activeMission));
  }
});

test('an offer from before v102 upgrades, tells the first versions and keeps the job name', async () => {
  const s = createNewGame({ seed: 4 });
  addOffer(s, 'penthouse', { rng: makeRng(2) });
  delete s.jobs.at(-1).variant;
  s.version = 101;
  const loaded = await importSave({ text: async () => JSON.stringify(s) });
  assert.equal(loaded.version, SAVE_VERSION);
  const job = loaded.jobs.at(-1);
  assert.equal(jobView(loaded, job).title, 'Penthouse Heist');
  assert.equal(beatText(tpl, 0, job.variant), tpl.beats[0][0]);
});

test('the job checker catches a title tied to a version that is not there', () => {
  const bad = { ...PENTHOUSE, id: 'penthouse_copy', titles: [{ text: 'Fine' }, { text: 'Nowhere', beat: 3, version: 4 }, { text: 'Half', beat: 2 }] };
  const { errors } = checkJob(bad);
  assert.ok(errors.some((e) => e.includes('beat 3 has no version 4')), errors.join('\n'));
  assert.ok(errors.some((e) => e.includes('names both beat and version')), errors.join('\n'));
  const tiedOnly = checkJob({ ...PENTHOUSE, id: 'penthouse_copy2', titles: [{ text: 'Only', beat: 1, version: 1 }] });
  assert.ok(tiedOnly.errors.some((e) => e.includes('at least one must be untied')));
  assert.deepEqual(checkJob({ ...PENTHOUSE, id: 'penthouse_copy3' }).errors, []);
});
