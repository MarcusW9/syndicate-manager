// A fallen runner's page (owner, 2026-12-11: "Can clicking on the fallen show their profile?"; save v122): a death or a retirement
// keeps a copy of the whole runner on their Wall or Hall of Legends entry (`page`, core/record.js pageCopy), and an older save's
// entries load without one. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stage } from '../scripts/stage-death.mjs';
import { autoStep } from '../src/core/autorun.js';
import * as M from '../src/core/mission.js';
import { pageCopy } from '../src/core/record.js';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { hallEntry } from '../src/core/retirement.js';

test('a death keeps the whole runner on their Wall entry: stats, traits, record and history as they were', () => {
  const staged = stage();
  assert.ok(staged, 'a bleed-out staged');
  let s = structuredClone(staged.before);
  const dying = s.activeMission.battle.runners[2];
  const before = structuredClone(s.crew.find((o) => o.id === dying.id));
  s.activeMission.events.push({ kind: 'decision', push: true, text: '', choice: `Keep fighting with ${dying.handle} down`, why: null, report: '' });
  for (let g = 0; g < 300 && !s.activeMission.done; g++) s = autoStep(s, { force: true });
  s = M.closeMission(s);
  const m = s.memorial.find((x) => x.id === dying.id);
  assert.ok(m?.page, 'the entry keeps a page');
  assert.equal(m.page.id, dying.id);
  assert.equal(m.page.handle, before.handle);
  assert.deepEqual(m.page.stats, before.stats, 'their stats as they were');
  assert.deepEqual(m.page.traits, before.traits);
  assert.ok(m.page.record.jobs >= 1, 'the job they died on is on their record');
  assert.ok(Array.isArray(m.page.history));
  assert.equal(s.crew.some((o) => o.id === dying.id), false, 'and they have left the crew');
});

test('the copy is the runner\'s own: changing one does not touch the other, and a copy never nests another', () => {
  const s = createNewGame({ seed: 4, startCrew: 'fresh' });
  const op = s.crew[0];
  op.page = { nested: true };
  const copy = pageCopy(op);
  assert.equal(copy.page, undefined);
  copy.stats.shooting = 99; copy.history.push('later');
  assert.notEqual(op.stats.shooting, 99);
  assert.equal(op.history.includes('later'), false);
});

test('a Hall of Legends entry keeps a page too', () => {
  const s = createNewGame({ seed: 4, startCrew: 'fresh' });
  const e = hallEntry(s, s.crew[1]);
  assert.equal(e.page.id, s.crew[1].id);
  assert.deepEqual(e.page.stats, s.crew[1].stats);
});

test('a v120 save loads with its fallen as they were, without a page', async () => {
  const { importSave } = await import('../src/save/save.js');
  const s = createNewGame({ seed: 2, startCrew: 'fresh' });
  s.version = 120;
  s.memorial = [{ id: 'x', name: 'Old Hand', handle: 'X', role: 'muscle', day: 3, cause: 'Died on a job', record: { jobs: 3, wins: 2, clean: 1, bestCleanStreak: 1, carries: 0, activeWeeks: 2, fightsWon: 1 } }];
  const loaded = await importSave({ text: async () => JSON.stringify(s) });
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.memorial[0].page, undefined);
  assert.equal(loaded.memorial[0].record.jobs, 3);
});
