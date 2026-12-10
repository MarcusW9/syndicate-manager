// Police variety (owner, 2026-12-10: "more enemies and types like the droid ones"; decision log; docs/BATTLES.md "Police variety"): the
// riot officer, the police spotter, a riot squad, and Impounded drawing a patrol or a riot squad per offer. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { planView } from '../src/core/fightview.js';
import { kindWord, kindPlural } from '../src/core/fighttext.js';
import { coverage } from '../src/core/squad.js';
import { templateById } from '../src/core/jobs.js';
import { ENEMIES, ENEMY_HIT, OPPOSITION, FIGHT_RECIPES } from '../src/data/fights.js';
import { PAYLOADS } from '../src/data/builds.js';

const crew = () => createNewGame({ seed: 4, startCrew: 'fresh' }).crew.slice(0, 4);
const build = (o = {}) => F.buildFight({ type: 'holdExtract', diff: 12, threat: 4, site: 'docks', crew: crew(), approach: 'loud', ...o }, makeRng(7));
const guard = (k) => ENEMIES[k].hp + (ENEMIES[k].absorb ?? 0) * 10;

test('the riot officer is a person behind a shield: bulkier than a patrol officer, goes for the flank, and still breaks', () => {
  const r = ENEMIES.riotPolice;
  assert.ok(guard('riotPolice') > guard('police'), 'a second plate: the shield');
  assert.equal(r.absorb, 2);
  assert.ok(r.deck.includes('flank'), 'pushes in on the flank');
  assert.ok(F.breaks('riotPolice'), 'a person: breaks with their group');
  assert.ok(!r.foeTags.includes('synthetic') && !r.jamTakesOut, 'not a machine');
  assert.ok(ENEMY_HIT.riotPolice > 0);
  assert.equal(kindWord('riotPolice'), 'riot officer');
  assert.equal(kindPlural('riotPolice'), 'riot officers');
});

test('the police spotter is a machine that calls it in more than it shoots', () => {
  const d = ENEMIES.policeDrone;
  assert.ok(d.foeTags.includes('synthetic') && d.jamTakesOut, 'the cyberdeck can take it');
  assert.equal(F.breaks('policeDrone'), false, 'machines never break');
  for (const p of ['cytotoxic', 'contagion']) assert.ok(PAYLOADS[p].immune.includes('synthetic'), `${p} can't touch it`);
  assert.ok(d.deck.filter((t) => t === 'alarm').length > d.deck.filter((t) => t === 'aim').length, 'more radio than gun');
  assert.equal(kindWord('policeDrone'), 'police spotter');
});

test('a riot squad opens with a riot officer and fills the rest with patrol officers; its clocks send patrol officers', () => {
  const b = build({ opposition: 'riot' });
  assert.equal(b.opposition, 'riot');
  assert.equal(b.enemies[0].kind, 'riotPolice');
  assert.ok(b.enemies.length > 1 && b.enemies.slice(1).every((e) => e.kind === 'police'));
  assert.equal(OPPOSITION.riot.grunt, 'police');
  assert.deepEqual(F.likelyKinds(b), ['riotPolice', 'police']);
  assert.equal(b.enemies.length, build({ opposition: 'police' }).enemies.length, 'the same number of bodies as a patrol');
});

test('Impounded draws a patrol or a riot squad per offer, its launch sends officers or spotters, and the plan names what this offer drew', () => {
  const tpl = templateById('impounded');
  assert.deepEqual(tpl.opposition, ['police', 'riot']);
  assert.deepEqual(FIGHT_RECIPES.impounded.waves[0].kind, ['police', 'policeDrone']);
  const c = createNewGame({ seed: 3, startCrew: 'fresh' }).crew.slice(0, tpl.crewSize);
  const forces = new Set(); const waves = new Set();
  let riot = null;
  for (let i = 1; i <= 40; i++) {
    const key = `job-${i}`;
    const force = F.resolveOpposition(tpl.opposition, 'impounded', key);
    forces.add(force);
    if (force === 'riot' && !riot) riot = key;
    const b = build({ opposition: tpl.opposition, job: 'impounded', waveKey: key });
    assert.equal(b.opposition, force, 'buildFight meets the drawn force');
    waves.add(b.recipe.waves[0].kind);
  }
  assert.deepEqual([...forces].sort(), ['police', 'riot'], 'over many offers both turn up');
  assert.deepEqual([...waves].sort(), ['police', 'policeDrone'], 'over many offers the launch sends either');
  const p = planView(coverage(tpl, c, 'loud', { threat: tpl.threat, jobId: riot }).fight2, 'steady');
  assert.match(p.kindsLine, new RegExp(kindPlural('riotPolice')), `the plan names the riot officer (${p.kindsLine})`);
});
