// Short Circuit (2026-12-06; decision log; docs/BATTLES.md "Short Circuit"): a payload whose landed hit on a machine shocks it for HP straight
// off the body, past any plate; nothing on people. The stage draws it as the Ability Lab's Crackle and flicker. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import * as F from '../src/core/fight.js';
import { makeRng } from '../src/core/rng.js';
import { ENEMIES, FIGHT } from '../src/data/fights.js';
import { PAYLOADS } from '../src/data/builds.js';
import { stageScript } from '../src/ui/fightstage.js';
import { feedLine } from '../src/core/runfight.js';
import { SKILL_KIND } from '../src/ui/skillicons.js';

const SC = { move: null, payload: 'shortcircuit' };
const SHOCK = PAYLOADS.shortcircuit.pieces[0].what.shock;
const foe = (n, kind) => ({ n, kind, hp: ENEMIES[kind].hp, max: ENEMIES[kind].hp, absorb: ENEMIES[kind].absorb ?? 0, cover: ENEMIES[kind].cover, out: false, fled: false, deck: ['aim'], di: 0, approaching: false, group: 0 });
/** One runner with Short Circuit who hits every time on a die of 11 (never strong) and is never hit, a tough protector, and the given enemies. */
function fixture(kinds) {
  const crew = createNewGame({ seed: 1 }).crew.filter((o) => ['jax', 'wing'].includes(o.id)).sort((a) => (a.id === 'jax' ? -1 : 1));
  crew.forEach((o, i) => Object.assign(o.stats, { combat: 15, cool: 40, endurance: i ? 30 : 6 }));
  const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew: [{ ...crew[0], build: SC }, crew[1]], approach: 'loud' }, makeRng(3));
  b.enemies = kinds.map((k, i) => foe(i + 1, k)); b.hiredTotal = { 0: kinds.filter((k) => ENEMIES[k].fleeBelow != null).length };
  for (const r of b.runners) Object.assign(r, { melee: false, hit: F.hitOf(2) });
  return b;
}
const mid = () => 0.5;
/** Only the Short Circuit runner shoots, at enemy 1; the protector holds. */
const onlyJax = (b) => {
  const [jax, wing] = b.runners;
  b.orders[jax.id] = { duty: 'attack', target: 1, fallback: { duty: 'hold', target: null }, priority: ['low'], byStage: null };
  b.orders[wing.id] = { duty: 'hold', target: null, fallback: { duty: 'hold', target: null }, priority: [], byStage: null };
  return jax;
};

test('Short Circuit is data in the vocabulary\'s words: a payload, one onHit shock on machines only', () => {
  const p = PAYLOADS.shortcircuit;
  assert.equal(p.slot, 'payload');
  assert.deepEqual(p.pieces, [{ when: 'onHit', if: { targetTag: 'synthetic' }, who: 'target', what: { shock: SHOCK } }]);
  assert.ok(F.VOCAB.what.includes('shock') && F.VOCAB.if.includes('targetTag'));
  assert.ok(SHOCK > 0 && SHOCK % FIGHT.hpUnit === 0);
  assert.equal(SKILL_KIND.shortcircuit, 'shock', 'it has an icon');
});

test('a plain hit that only cracks a drone\'s plate still shocks it, past the plate: the scout drops', () => {
  const b = fixture(['drone']);
  const jax = onlyJax(b);
  const r = F.playRound(b, mid);
  const mine = r.lines.filter((l) => l.actor === jax.id);
  const hit = mine.find((l) => l.kind === 'attack');
  assert.equal(hit.key, 'attackCrack', 'the plain hit only cracks the plate');
  const shock = mine.find((l) => l.kind === 'shock');
  assert.ok(shock, JSON.stringify(mine.map((l) => l.key)));
  assert.equal(shock.damage, SHOCK);
  assert.equal(b.enemies[0].absorb, 0);
  assert.equal(shock.key, ENEMIES.drone.hp <= SHOCK ? 'shockOut' : 'shockHit');
  if (shock.key === 'shockOut') assert.ok(r.defeated.some((d) => d.by === jax.id && d.how === 'shock'), 'the shock\'s kill is the runner\'s');
});

test('on a gun drone the shock takes HP off the body and leaves it up; on people it does nothing', () => {
  const b = fixture(['gunDrone']);
  const jax = onlyJax(b);
  const r = F.playRound(b, mid);
  const shock = r.lines.find((l) => l.kind === 'shock' && l.actor === jax.id);
  assert.equal(shock?.key, 'shockHit');
  assert.equal(b.enemies[0].hp, ENEMIES.gunDrone.hp - SHOCK - r.lines.filter((l) => l.kind === 'attack' && l.enemy === 1).reduce((t, l) => t + (l.damage ?? 0), 0));
  for (const kind of ['corp', 'secforce', 'hired']) {
    const p = fixture([kind]);
    onlyJax(p);
    assert.ok(!F.playRound(p, mid).lines.some((l) => l.kind === 'shock'), `${kind}: no shock on people`);
  }
});

test('the stage draws the shock as its own step after a blue round: Crackle and flicker', () => {
  const b = fixture(['gunDrone']);
  const jax = onlyJax(b);
  const r = F.playRound(b, mid);
  const lines = r.lines.map(feedLine);
  const units = Object.fromEntries([...b.runners.map((x) => [x.id, { at: [10, 10], stance: 'cover', side: 'crew' }]), ...b.enemies.map((e) => [`e:${e.n}`, { at: [50, 10], stance: 'cover', side: 'enemy' }])]);
  const cue = { phase: 'round', round: 1, lines, runners: b.runners.map((x) => ({ id: x.id, handle: x.handle })), stage: { round: 1, units } };
  const drawn = Object.fromEntries(Object.entries(units).map(([k, u]) => [k, { at: u.at, stance: u.stance }])); // already on the map: a round, not a first draw
  const list = stageScript(drawn, cue, { pace: 'watch' }).steps;
  const fire = list.find((s) => s.do === 'fire' && s.to === 'e:1');
  const shock = list.find((s) => s.do === 'shock');
  assert.ok(shock && shock.to === 'e:1' && shock.amount === SHOCK, JSON.stringify(list.map((s) => s.do)));
  assert.equal(fire?.shock, true, 'the round that shocks flies blue');
});
