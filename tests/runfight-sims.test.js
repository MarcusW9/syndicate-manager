// The long sweeps of engine 2 inside a run (moved from tests/runfight.test.js on 2026-12-09 so the fast set leaves them out;
// `npm test` and CI run them). Every fight job played hands-off on every risk level; the death rule (no death on cautious
// or steady without a push on; on committed a death follows the fight); the report's one cause line. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { autoStep, autoRun } from '../src/core/autorun.js';
import { summariseRun } from '../src/core/report.js';
import { FIGHT_TEXT } from '../src/data/fightText.js';
import { FIVE, APPROACHES, begin } from './runfight-helpers.js';

test('the jobs play their fights on engine 2, hands-off, start to finish (the five, and a sample of the rest; all jobs since 2026-11-19)', () => {
  const seen = {};
  for (const id of [...FIVE]) {
    for (let seed = 1; seed <= 14; seed++) for (const orders of ['cautious', 'steady', 'committed']) {
      let s = begin(seed, id, APPROACHES[seed % 4], { opts: { callIn: 'never', orders } });
      s.activeMission.orders = orders;
      const engines = new Set();
      for (let g = 0; g < 400 && !s.activeMission.done; g++) {
        const next = autoStep(s, { force: true });
        assert.notEqual(next, s, `${id} seed ${seed} ${orders}: stuck`);
        s = next;
        if (s.activeMission.battle) engines.add(s.activeMission.battle.engine ?? 1);
      }
      assert.equal(s.activeMission.done, true, `${id} ${orders} seed ${seed}`);
      for (const e of engines) seen[`${id}:${e}`] = (seen[`${id}:${e}`] ?? 0) + 1;
    }
  }
  for (const id of ['data_pull', 'data_scrub', 'quiet_hours', 'warehouse', 'protection']) { assert.ok(seen[`${id}:2`] > 0, `${id} played engine-2 fights (${seen[`${id}:2`]})`); }
  for (const id of FIVE) assert.equal(seen[`${id}:1`], undefined, `${id} never engine 1`);
  assert.ok(seen['kidnap:2'] > 0, 'kidnap played engine-2 fights');
});

test('the new death rule: no death on cautious or steady without a push on; on committed a death follows the fight (the risk the player accepted)', () => {
  let died = 0; let fights = 0;
  for (const id of FIVE) for (let seed = 1; seed <= 90; seed++) for (const orders of ['cautious', 'steady', 'committed']) {
    const s = begin(seed, id, 'loud', { n: 1 + (seed % 3), opts: { callIn: 'never', orders } });
    s.activeMission.orders = orders;
    const done = autoRun(s, orders);
    const am = done.activeMission;
    if (am.events.some((e) => e.kind === 'battle')) fights += 1;
    if (orders !== 'committed') assert.deepEqual(am.result.deaths, [], `${id} ${orders} seed ${seed}: no death without committed or a push on`);
    else for (const d of am.result.deaths) { died += 1; assert.ok(am.events.some((e) => e.kind === 'battle'), `${id} seed ${seed}: a death follows a fight`); }
  }
  assert.ok(fights > 200, `${fights} fights`);
  assert.ok(died > 0, 'committed can cost a life');
});

test('the report of an engine-2 fight has one cause line (past tense) and the feed lines unchanged in its log', () => {
  // Each end line as a pattern: its template with the slots as wildcards.
  const ends = Object.entries(FIGHT_TEXT).filter(([k]) => k.startsWith('end.')).map(([, t]) => new RegExp(`^${t.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\w+\}/g, '.+')}$`));
  let withCause = 0;
  for (let seed = 1; seed <= 40; seed++) for (const id of FIVE) {
    const done = autoRun(begin(seed, id, 'loud', { opts: { callIn: 'never', orders: seed % 2 ? 'committed' : 'steady' } }), seed % 2 ? 'committed' : 'steady');
    const am = done.activeMission;
    const fights = am.events.filter((e) => e.kind === 'battle');
    if (!fights.length) continue;
    const sum = summariseRun(am.events, { outcome: am.aborted ? 'aborted' : 'completed' });
    assert.ok(sum.cause, `${id} seed ${seed}: a cause line`);
    assert.ok(!/^\[/.test(sum.cause) && /[.]$/.test(sum.cause), `${id}: reads as a sentence: ${sum.cause}`);
    assert.ok(ends.some((re) => re.test(sum.cause)), `${sum.cause} is one of the end lines`);
    for (const e of fights.filter((x) => x.phase === 'round')) for (const l of e.lines) assert.ok(l.text && !/^\[/.test(l.text), 'the log carries the feed line as it was shown');
    withCause += 1;
  }
  assert.ok(withCause > 50, `${withCause} fights checked`);
  assert.equal(summariseRun([{ kind: 'beat', text: 'x' }], { outcome: 'completed' }).cause, null, 'no fight, no cause line');
});
