// Police and drones where the story already has them (2026-12-11, owner: "Do all four"; decision log): police waves at Kidnap, Low Water
// and Quarter to Two; drone waves at Data Scrub and Quiet Hours (Penthouse none: over a bar already); Glass Heights' own mix. Each offer draws its own wave, the run meets it, and the plan
// names it. The numbers are measured (docs/sims/police-waves-2026-12-11.md, docs/sims/drone-waves-2026-12-11.md). Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { templateById } from '../src/core/jobs.js';
import { FIGHT_RECIPES, FIGHT_JOBS, ENEMIES, SITE_ENEMIES } from '../src/data/fights.js';

const WAVES = {
  kidnap: ['police'], low_water: ['police', 'policeDrone'], quarter_to_two: ['police', 'policeDrone'],
  data_scrub: ['drone'], quiet_hours: ['drone'],
};

for (const [job, kinds] of Object.entries(WAVES)) {
  test(`${job}: a wave of ${kinds.join(' or ')} that each offer draws once, met in the fight and named in the plan`, () => {
    const tpl = templateById(job);
    assert.ok(FIGHT_JOBS[job], 'a fight job');
    const w = FIGHT_RECIPES[job].waves.at(-1);
    assert.deepEqual([w.kind].flat(), kinds);
    for (const k of kinds) assert.ok(ENEMIES[k], k);
    const crew = createNewGame({ seed: 5, startCrew: 'fresh' }).crew.slice(0, tpl.crewSize);
    const seen = new Set();
    for (let i = 1; i <= 30; i++) {
      const args = { type: FIGHT_JOBS[job], diff: 12, threat: tpl.threat, site: tpl.district, opposition: tpl.opposition ?? null, job, waveKey: `offer-${i}`, crew, approach: 'loud' };
      const b = F.buildFight(args, makeRng(i));
      const drawn = b.recipe.waves.at(-1);
      assert.ok(kinds.includes(drawn.kind), 'one kind per offer');
      assert.ok(drawn.count >= 2, 'a wave of one never runs');
      assert.ok(F.likelyKinds(b).includes(drawn.kind), 'the plan\'s likely enemies name the wave');
      assert.deepEqual(F.buildFight(args, makeRng(i + 100)).recipe.waves.at(-1), drawn, 'the same offer draws the same wave');
      seen.add(drawn.kind);
    }
    assert.deepEqual([...seen].sort(), [...kinds].sort(), 'over many offers each kind turns up');
  });
}

test('Glass Heights\' own mix: corporate guards first (who the clocks send), mostly scouts, now and then a hound or a gun platform', () => {
  const mix = SITE_ENEMIES.heights;
  assert.equal(mix[0], 'corp', 'the clocks still send corporate guards');
  const share = (k) => mix.filter((x) => x === k).length / mix.length;
  assert.ok(share('houndDrone') > 0 && share('houndDrone') <= 0.1, 'a hound now and then');
  assert.ok(share('gunDrone') > 0 && share('gunDrone') <= 0.1, 'a gun platform now and then');
  assert.ok(share('corp') < 0.5, 'fewer guards pay for the heavy drones (docs/sims/heights-mix-2026-12-11.md)');
  const crew = createNewGame({ seed: 5, startCrew: 'fresh' }).crew.slice(0, 4);
  const seen = new Set();
  for (let i = 0; i < 200; i++) for (const e of F.buildFight({ type: 'holdHack', diff: 12, threat: 3, site: 'heights', crew, approach: 'loud' }, makeRng(i)).enemies) seen.add(e.kind);
  assert.deepEqual([...seen].sort(), ['corp', 'drone', 'gunDrone', 'houndDrone']);
  assert.deepEqual(SITE_ENEMIES.silt, ['drone', 'corp'], 'the Silt is unchanged');
});
