// A job's extras (2026-12-03): unnamed people a job declares (`extras: { slip: 'she' }`) and writes as {slip}; each run names them
// once from its district's pool (core/extras.js, data/extras.js). Passing people, never canon. Run with: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { extrasFor } from '../src/core/extras.js';
import { checkJob } from '../src/core/jobcheck.js';
import { EXTRA_NAMES, EXTRA_PRONOUNS } from '../src/data/extras.js';
import { CAST } from '../src/data/cast.js';
import { CLIENTS } from '../src/data/clients.js';
import { MISSIONS } from '../src/data/missions.js';
import { WHOSE_BOOK } from '../src/data/missions/whosebook.js';

const tpl = templateById('whose_book');
const runs = Array.from({ length: 40 }, (_, i) => `job-${i}`);

test('a run names its extras once: the same run always says the same names, from its district and pronoun, never two alike', () => {
  for (const id of runs) {
    const a = extrasFor(tpl, 7, id);
    assert.deepEqual(a, extrasFor(tpl, 7, id));
    assert.deepEqual(Object.keys(a).sort(), Object.keys(tpl.extras).sort());
    for (const [k, name] of Object.entries(a)) assert.ok(EXTRA_NAMES[tpl.district][tpl.extras[k]].includes(name), `${k}: ${name}`);
    assert.equal(new Set(Object.values(a)).size, Object.keys(a).length, 'two extras in one job are two people');
  }
});

test('different runs (and different games) name them differently', () => {
  const seen = new Set(runs.map((id) => extrasFor(tpl, 7, id).slip));
  assert.ok(seen.size >= 5, `${seen.size} names over ${runs.length} runs`);
  assert.notDeepEqual(runs.map((id) => extrasFor(tpl, 7, id).slip), runs.map((id) => extrasFor(tpl, 8, id).slip));
  assert.deepEqual(extrasFor(templateById('kidnap'), 7, 'job-1'), {}, 'a job with no extras names nobody');
});

test('a run\'s text says the names: crisis text, choices and report lines through fill', () => {
  const s = createNewGame({ seed: 5, startCrew: 'fresh' });
  s.jobs = [];
  addOffer(s, 'whose_book');
  const t = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 4).map((o) => o.id), 'stealth');
  const am = t.activeMission;
  const names = extrasFor(tpl, t.seed, am.jobId);
  const crisis = tpl.crises.find((c) => c.id === 'loose_copy');
  const text = M.fill(crisis.text, t, am);
  assert.ok(text.includes(names.slip) && !text.includes('{slip}'), text);
  assert.ok(M.fill(crisis.choices[0].report.failure, t, am).startsWith(names.slip));
});

test('every pool has room: six names or more in each list, none repeated in a list', () => {
  for (const [d, pool] of Object.entries(EXTRA_NAMES)) {
    for (const p of EXTRA_PRONOUNS) {
      assert.ok(pool[p]?.length >= 6, `${d}.${p}`);
      assert.equal(new Set(pool[p]).size, pool[p].length, `${d}.${p} repeats a name`);
    }
  }
});

test('no pool name is a canon person or shares a canon surname (extras are passing people)', () => {
  const titles = new Set(['Mrs.', 'Mr.', 'Ms.', 'Dr.', 'Auntie', 'Uncle', 'Granny', 'Ah', 'Old', 'Big', 'Fat', 'Madam', 'Inspector', 'Forewoman', 'Doc', 'the']);
  const canon = new Set(['Fung', 'Leung', 'Lo', 'Po']); // Auntie Fung, the Ferryman's name, Lo the electrician, Uncle Po (WORLD.md)
  // A canon name's plain words (a surname or a one-word given name), not its hyphenated Cantonese given names ("Sze-lam").
  for (const n of [...Object.values(CAST).map((c) => c.name), ...CLIENTS.map((c) => c.name)]) {
    for (const w of n.split(/\s+/)) if (w && !titles.has(w) && !w.includes('-') && /^[A-Z]/.test(w)) canon.add(w.replace(/[.,]$/, ''));
  }
  for (const [d, pool] of Object.entries(EXTRA_NAMES)) {
    for (const name of Object.values(pool).flat()) {
      for (const w of name.split(/\s+/)) assert.ok(!canon.has(w), `${d}: "${name}" uses the canon name ${w}`);
    }
  }
});

test('the checker: an extra needs a pronoun, can\'t be a token already, isn\'t named in the brief, and is used', () => {
  const base = { ...WHOSE_BOOK, id: 'extras_test' }; // the job as written, without the district's shared crises
  const errs = (job) => checkJob(job).errors.join('\n');
  assert.match(errs({ ...base, extras: { ...base.extras, mate: 'it' } }), /extras\.mate: "it"/);
  assert.match(errs({ ...base, extras: { ...base.extras, rao: 'she' } }), /extras\.rao: the name is already a token/);
  assert.match(errs({ ...base, brief: `${base.brief} {slip} knows.` }), /brief: \{slip\} is an extra/);
  assert.match(checkJob({ ...base, extras: { ...base.extras, spare: 'he' } }).warnings.join('\n'), /extras\.spare: declared but never written/);
  assert.equal(errs(base), '');
});

test('every job\'s extras, where it has them, are well formed', () => {
  for (const m of MISSIONS.filter((x) => x.extras)) {
    for (const p of Object.values(m.extras)) assert.ok(EXTRA_PRONOUNS.includes(p), `${m.id}: ${p}`);
  }
});
