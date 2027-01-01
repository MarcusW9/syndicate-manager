// Story promises "Nobody dies" (ui/settings.js DIFFICULTIES). The fights kept killing on committed orders until 2026-12-25: core/fight.js
// had three ways to kill (bleeding out, left behind down, a withdrawal ordered by hand) and none of them read the difficulty.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import * as F from '../src/core/fight.js';
import { addOffer } from '../src/core/jobs.js';
import { autoRun, autoStep } from '../src/core/autorun.js';
import { runFight } from '../src/core/runfight.js';
import { planRead, readKey } from '../src/core/squad.js';
import { makeRng } from '../src/core/rng.js';
import { FIGHT, FIGHT_JOBS } from '../src/data/fights.js';
import { decisionChoices } from '../src/core/incidents.js';
import { planView, riskWords } from '../src/core/fightview.js';
import { setInjury, INJURY_DAYS, PUSHED_DAYS } from '../src/core/crew.js';
import { storyText } from '../src/core/fighttext.js';
import { setGame } from '../src/ui/view.js';
import { hurtLine, hurtAsk, hurtOdds } from '../src/ui/hurt.js';

const JOBS = Object.keys(FIGHT_JOBS).slice(0, 12);
const SEEDS = 12;
const game = (seed, job, difficulty) => { const s = createNewGame({ seed, startCrew: 'fresh', difficulty }); s.jobs = []; addOffer(s, job); return s; };
const committed = (s, n) => {
  const m = M.startMission(s, s.jobs[0].id, s.crew.slice(0, n).map((o) => o.id), 'loud', { callIn: 'never', orders: 'committed' });
  m.activeMission.orders = 'committed';
  return m;
};
const deathsOn = (difficulty) => {
  let n = 0;
  for (const job of JOBS) for (let seed = 1; seed <= SEEDS; seed++) n += autoRun(committed(game(seed, job, difficulty), 1 + (seed % 3)), 'committed').activeMission.result.deaths.length;
  return n;
};

test('Story: nobody dies on committed orders, and the same runs do kill on Standard', () => {
  assert.equal(deathsOn('story'), 0);
  assert.ok(deathsOn('standard') > 0, 'the runs are dangerous enough to mean something');
});

const fight = (seed, nobodyDies, over = {}) => F.buildFight({ type: 'holdExtract', diff: 16, threat: 5, crew: createNewGame({ seed, startCrew: 'fresh' }).crew.slice(0, 3), approach: 'loud', risk: 'committed', nobodyDies, ...over }, makeRng(seed));
const downed = (b) => { const r = b.runners[0]; Object.assign(r, { down: true, hp: 0, downRound: b.round - FIGHT.bleedGrace }); return r; };

test('Story: a downed runner never bleeds out, and one left behind is missing, not dead', () => {
  for (const [nobodyDies, dies] of [[false, true], [true, false]]) {
    let bled = 0; let left = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const b = fight(seed, nobodyDies); b.round = 3; downed(b);
      F.playFight(b, makeRng(seed));
      bled += b.runners.filter((r) => r.dead).length; left += b.left.length;
    }
    assert.equal(bled > 0, dies, `nobodyDies ${nobodyDies}: ${bled} dead`);
    assert.ok(left > 0, 'people are still left behind');
  }
});

test('Story: a withdrawal ordered by hand can put a runner down, never kill them', () => {
  const run = (nobodyDies) => {
    let dead = 0; let down = 0;
    for (let seed = 1; seed <= 80; seed++) {
      const b = fight(seed, nobodyDies, { risk: 'steady' });
      for (const r of b.runners) { r.hp = 1; F.setOrder(b, r.id, { duty: 'withdraw', target: null, fallback: null }); }
      F.playRound(b, makeRng(seed));
      dead += b.runners.filter((r) => r.dead).length; down += b.runners.filter((r) => r.down && !r.dead).length;
    }
    return { dead, down };
  };
  assert.ok(run(false).dead > 0);
  const story = run(true);
  assert.equal(story.dead, 0);
  assert.ok(story.down > 0);
});

test('Story: the plan\'s odds say so too, and are not shared with Standard', () => {
  const args = { type: 'holdExtract', diff: 16, threat: 5, crew: createNewGame({ seed: 3, startCrew: 'fresh' }).crew.slice(0, 2), approach: 'loud', risk: 'committed' };
  assert.ok(F.fightOddsFor(args).dead > 0);
  assert.equal(F.fightOddsFor({ ...args, nobodyDies: true }).dead, 0);
  const [std, story] = ['standard', 'story'].map((d) => game(3, 'data_pull', d));
  const fight2 = (s) => planRead(s, s.jobs[0], { crew: s.crew.slice(0, 2), approach: 'loud' }).cov.fight2;
  assert.equal(fight2(story).nobodyDies, true);
  assert.ok(!('nobodyDies' in fight2(std)));
  assert.notEqual(readKey(std, std.jobs[0]), readKey(story, story.jobs[0]));
});

test('Story: a fight saved before the rule was fixed picks it up on its next round', () => {
  let s = game(1, 'data_pull', 'story');
  s = committed(s, 2);
  for (let i = 0; i < 60 && !s.activeMission.battle; i++) s = autoStep(s);
  assert.ok(s.activeMission.battle, 'a fight began');
  delete s.activeMission.battle.nobodyDies;
  const next = runFight(s);
  assert.notEqual(next, s);
  if (next.activeMission.battle) assert.equal(next.activeMission.battle.nobodyDies, true);
});

// Every warning has two wordings: Standard names the death it risks, Story the days or the runner left behind.
const DEATH = /\bdie\b|\bdies\b|killed|cost (a|their) life|home alive|bleeding out/;
const NOT_DEATH = /nobody dies/gi; // the promise itself may be said
const warns = (text) => DEATH.test(text.replace(NOT_DEATH, ''));

test('Story: no warning says a runner could die, and Standard still says it', () => {
  for (const difficulty of ['story', 'standard']) {
    const story = difficulty === 'story'; const say = (what, text) => assert.equal(warns(text), !story, `${difficulty}, ${what}: ${text}`);
    const s = game(3, 'data_pull', difficulty);
    const op = s.crew[0]; setInjury(op, 'light'); op.condition.patched = true; op.condition.injuryDays = 6;
    setGame(s);
    const plan = { crew: s.crew.slice(0, 2).map((o) => o.id), approach: 'loud' };
    say('the plan line', hurtLine(plan)); say('the send question', hurtAsk(plan, 'send-job', '')); say('the picker', hurtOdds(plan, op));
    say('committed', riskWords('committed', story).description);
    const view = planView({ type: 'holdExtract', diff: 16, threat: 5, crew: s.crew.slice(0, 2), approach: 'loud', nobodyDies: story }, 'committed');
    say('the plan odds', view.loss.committed);
    const door = decisionChoices({ kind: 'door' }, { patient: op, engine2: true, canClear: true, story }).find((c) => c.id === 'fight');
    assert.equal(/could die/.test(door.cost), !story, door.cost);
    const m = M.startMission(s, s.jobs[0].id, s.crew.slice(1, 3).map((o) => o.id), 'loud'); const am = m.activeMission; am.critical = am.crewIds[0];
    const push = M.describeCritical(m).choices.find((c) => c.id === 'push');
    say('pushing on', push.riskReason); assert.equal(push.risk === 'safe', story);
    am.critical = null; am.untreated = [am.crewIds[0]];
    assert.equal(/bleeding out/.test(M.dyingLine(m)), !story, M.dyingLine(m));
  }
});

// Nobody dies on Story, so pushing on would be free: it costs days instead (owner, 2026-12-30).
test('Story: pushing on with someone untreated costs them a longer time in bed, getting them out does not, and Standard is as it was', () => {
  const healing = (difficulty, option) => {
    const out = [];
    for (let seed = 1; seed <= 12; seed++) {
      const s = game(seed, 'data_pull', difficulty); const m = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 2).map((o) => o.id), 'stealth');
      const id = m.activeMission.crewIds[0]; const am = m.activeMission;
      setInjury(m.crew.find((o) => o.id === id), 'critical'); am.critical = id; am.step = am.queue.length;
      const end = M.resolveCritical(m, option);
      assert.ok(end.activeMission.done);
      const op = end.crew.find((o) => o.id === id); if (op) out.push(op.condition.injuryDays);
    }
    return [...new Set(out)];
  };
  assert.deepEqual(healing('story', 'push'), [INJURY_DAYS.serious + PUSHED_DAYS]);
  assert.deepEqual(healing('story', 'extract'), [INJURY_DAYS.serious]);
  assert.deepEqual(healing('standard', 'push'), [INJURY_DAYS.serious]);
});

test('Story: every place that offers to push on says how long it costs', () => {
  const s = game(3, 'data_pull', 'story'); const long = new RegExp(`\\b${INJURY_DAYS.serious + PUSHED_DAYS}\\b`);
  const m = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 2).map((o) => o.id), 'loud'); const am = m.activeMission; am.critical = am.crewIds[0];
  assert.match(M.describeCritical(m).choices.find((c) => c.id === 'push').riskReason, long);
  am.critical = null; am.untreated = [am.crewIds[0]];
  assert.match(M.dyingLine(m), long);
  assert.match(decisionChoices({ kind: 'door' }, { patient: s.crew[0], engine2: true, canClear: true, story: true }).find((c) => c.id === 'fight').cost, long);
  assert.match(storyText('callin.deathsDoor', true, { who: 'Jax' }), long);
});
