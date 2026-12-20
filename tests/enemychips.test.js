// The health chips name each enemy as the rest of the fight does (2026-12-20, the playtest note on "GUARD 1 1/2"): the feed's round chips
// (core/feed.js, from the stage's kinds) and the call-in card's (core/runfight.js callinFight), with a dot before the health (ui/watch.js chipText).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer } from '../src/core/jobs.js';
import { autoRun } from '../src/core/autorun.js';
import { feedItems } from '../src/core/feed.js';
import { callinFight } from '../src/core/runfight.js';
import { enemyLabel } from '../src/core/fighttext.js';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };

function run(seed, job) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
  s.jobs = [];
  addOffer(s, job);
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'loud');
  return autoRun(s, 'steady');
}

test('the round chips name each enemy by its kind, indoors and out, never "Guard"', () => {
  let chips = 0;
  for (const job of ['data_pull', 'a_clean_record', 'protection', 'warehouse']) {
    for (let seed = 1; seed <= 6; seed++) {
      const am = run(seed, job).activeMission;
      for (const item of feedItems(am.events).filter((x) => x.kind === 'battle' && x.hp)) {
        const kinds = item.cue.battle.stage?.units ?? {};
        for (const g of item.hp.guards) {
          const kind = kinds[`e:${g.n}`]?.kind;
          if (!kind) continue;
          assert.equal(g.name, enemyLabel(kind, g.n), `${job} seed ${seed}`);
          assert.doesNotMatch(g.name, /^Guard\b/);
          chips++;
        }
        assert.doesNotMatch(item.setup ?? '', /guard/i, 'the round\'s setup line says enemies');
      }
    }
  }
  assert.ok(chips >= 40, `chips ${chips}`);
});

test('the call-in card names each enemy too', () => {
  const b = { inside: { floor: 12 }, enemies: [{ n: 1, kind: 'corp', hp: 20, max: 20 }, { n: 2, kind: 'drone', hp: 0, max: 10, out: true }, { n: 3, kind: 'redPole', hp: 40, max: 40 }], runners: [] };
  const f = callinFight(b);
  assert.deepEqual(f.guards.map((g) => g.name), ['Security officer 1', 'Drone 2', 'The Red Pole']);
});
