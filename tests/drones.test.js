// Drone variety (owner, 2026-12-06; decision log; docs/BATTLES.md "Drone variety"): three heavier drone kinds, a drone force, and
// jobs that list more than one force, of which each offer draws one. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import { planView } from '../src/core/fightview.js';
import { kindWord, kindPlural } from '../src/core/fighttext.js';
import { coverage } from '../src/core/squad.js';
import { templateById } from '../src/core/jobs.js';
import { ENEMIES, ENEMY_HIT, OPPOSITION, SITE_ENEMIES } from '../src/data/fights.js';
import { PAYLOADS } from '../src/data/builds.js';
import { FIGHT_TEXT } from '../src/data/fightText.js';

const NEW = ['gunDrone', 'houndDrone', 'swarmDrone'];
const MACHINES = ['drone', ...NEW];
const crew = () => createNewGame({ seed: 4, startCrew: 'fresh' }).crew.slice(0, 4);
const build = (o = {}) => F.buildFight({ type: 'holdYard', diff: 12, threat: 3, site: 'heights', crew: crew(), approach: 'loud', ...o }, makeRng(7));

test('every drone is a machine: it never breaks, the cyberdeck can take it, the bio payloads can\'t touch it, and it has a shot and a name', () => {
  for (const k of MACHINES) {
    const def = ENEMIES[k];
    assert.ok(def, k);
    assert.ok(def.foeTags.includes('synthetic'), `${k} is synthetic`);
    assert.equal(def.fleeBelow, undefined, `${k} never breaks`);
    assert.equal(F.breaks(k), false, `${k} never breaks`);
    assert.ok(def.jamTakesOut, `${k}: the cyberdeck can disable or take it over`);
    assert.ok(ENEMY_HIT[k] > 0, `${k} has a shot`);
    assert.ok(FIGHT_TEXT[`kind.${k}`] && FIGHT_TEXT[`kind.${k}.plural`] && kindWord(k) && kindPlural(k), `${k} has a word`);
    for (const p of ['cytotoxic', 'contagion']) assert.ok(PAYLOADS[p].immune.includes('synthetic'), `${p} can't touch ${k}`);
  }
});

test('the drones differ in what they do, not only in HP: the gun platform hits hard behind two plates, the hound flanks, the swarm has no plate', () => {
  const guard = (k) => ENEMIES[k].hp + (ENEMIES[k].absorb ?? 0) * 10;
  for (const k of NEW) assert.ok(guard(k) > guard('drone'), `${k} is bulkier than the scout`);
  assert.equal(ENEMIES.gunDrone.absorb, 2);
  assert.ok(ENEMY_HIT.gunDrone > ENEMY_HIT.drone);
  assert.ok(ENEMIES.houndDrone.deck.filter((t) => t === 'flank').length >= 2, 'the hound goes for the flank');
  assert.ok(!ENEMIES.swarmDrone.absorb && !ENEMIES.swarmDrone.foeTags.includes('armoured'), 'a plain hit bites a swarm');
});

test('a drone force opens with a gun platform and fills the rest with scouts; its clocks send scouts', () => {
  const b = build({ opposition: 'drones' });
  assert.equal(b.opposition, 'drones');
  assert.equal(b.enemies[0].kind, 'gunDrone');
  assert.ok(b.enemies.length > 1 && b.enemies.slice(1).every((e) => e.kind === 'drone'));
  assert.equal(OPPOSITION.drones.grunt, 'drone');
  assert.deepEqual(F.likelyKinds(b), ['gunDrone', 'drone']);
  // A force without its own leader still opens with the district's kind.
  const corp = build({ opposition: 'corporate' });
  assert.ok(SITE_ENEMIES.heights.includes(corp.enemies[0].kind));
  assert.equal(build({ opposition: 'drones' }).enemies.length, corp.enemies.length, 'the same number of bodies either way');
});

test('a job may list forces: each offer draws one, the same for the planning read and the run, and the sims take the first', () => {
  const list = ['corporate', 'drones'];
  assert.equal(F.resolveOpposition('police', 'x', 'job-1'), 'police');
  assert.equal(F.resolveOpposition(null, 'x', 'job-1'), null);
  assert.equal(F.resolveOpposition([], 'x', 'job-1'), null);
  for (const key of ['most', 'least']) assert.equal(F.resolveOpposition(list, 'x', key), 'corporate');
  const seen = new Set();
  for (let i = 1; i <= 40; i++) {
    const a = F.resolveOpposition(list, 'still_clocked_in', `job-${i}`);
    assert.equal(F.resolveOpposition(list, 'still_clocked_in', `job-${i}`), a, 'the same offer always meets the same force');
    assert.equal(build({ opposition: list, job: 'still_clocked_in', waveKey: `job-${i}` }).opposition, a, 'buildFight meets the drawn force');
    seen.add(a);
  }
  assert.deepEqual([...seen].sort(), list, 'over many offers both forces turn up');
});

test('the jobs that list a drone force, and the plan\'s likely enemies name what this offer drew (force and waves)', () => {
  for (const id of ['still_clocked_in', 'the_wrong_fare', 'last_tether']) {
    const tpl = templateById(id);
    assert.deepEqual(tpl.opposition, ['corporate', 'drones'], id);
    const c = createNewGame({ seed: 3, startCrew: 'fresh' }).crew.slice(0, tpl.crewSize);
    let drones = null;
    for (let i = 1; i <= 30 && !drones; i++) if (F.resolveOpposition(tpl.opposition, id, `job-${i}`) === 'drones') drones = `job-${i}`;
    assert.ok(drones, `${id}: some offer draws the drone force`);
    const cov = coverage(tpl, c, 'loud', { threat: tpl.threat, jobId: drones });
    const p = planView(cov.fight2, 'steady');
    assert.match(p.kindsLine, new RegExp(kindPlural('gunDrone')), `${id}: the plan names the gun platform (${p.kindsLine})`);
  }
});
