// A journey's own screen (ui/journey.js, 2026-12-25): opened from its row, it says how everyone is and what they carry, offers a small fight
// again from its day, puts the big fight's choice on the page, and hands over to the report when they are brought home. The street itself is
// a picture (scripts/capture-expeditions.mjs looks at it); here there is no page to stand on, and the words must still be whole.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './nav-harness.js';
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition, expeditionsOut } from '../src/core/expeditions.js';
import { GOALS } from '../src/data/expeditions.js';
import { crossingAhead } from '../src/core/ninesMaze.js';

function out(seed, days) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s = sendExpedition(s, { goal: 'weapon', district: 'docks', crewIds: s.crew.slice(0, 3).map((o) => o.id) });
  for (let i = 0; i < days; i++) s = advanceDay(s);
  return s;
}
const open = async (state) => { const app = await boot({ state }); app.click('nav', 'jobs').click('jobs-tab', 'expeditions'); const id = expeditionsOut(state)[0].id; app.click('journey-open', id); return { app, id }; };

test('opened from Jobs › Journeys: the day, each runner, the haul, and a small fight to see again', async () => {
  const s = out(3, 5);
  const { app, id } = await open(s);
  assert.match(app.html(), /Journey: a weapon/);
  assert.match(app.html(), /Day 5 of 11/);
  for (const o of s.crew.slice(0, 3)) assert.ok(app.html().includes(o.handle));
  assert.match(app.html(), /Carrying ¥[\d,]+/);
  assert.equal((app.html().match(/data-action="journey-again"/g) ?? []).length, 2, 'the two fights behind them');
  app.click('journey-again', `${id}|2`);
  assert.match(app.html(), /jny is-playing/);
  app.click('back');
  assert.match(app.html(), /JOURNEYS|Journeys/);
  assert.ok(!app.html().includes('jny__stage'));
});

test('the big fight is answered on the page: go in, let them, or come home', async () => {
  const { app } = await open(out(3, GOALS.weapon.fights.at(-1)));
  assert.match(app.html(), /is-calling/);
  for (const words of ['Go in and watch', 'Let them fight it', 'Come home']) assert.ok(app.html().includes(words), words);
  assert.ok(!app.html().includes('data-action="exp-pull"'), 'one way to bring them home, not two');
});

test('brought home from it, their report opens, and Back does not lead to a journey that is over', async () => {
  const { app, id } = await open(out(3, 3));
  app.click('exp-pull', id);
  assert.match(app.html(), /came back without it/i);
  assert.ok(!app.html().includes('jny__stage'));
  app.click('back');
  assert.ok(!app.html().includes('jny__stage'));
});

test('in the Nines: a crossing is a choice on the page, said once and taken back by saying it again', async () => {
  let s = createNewGame({ seed: 5, startCrew: 'fresh' });
  s = sendExpedition(s, { goal: 'recruit', district: 'oldTown', place: 'nines', crewIds: s.crew.slice(0, 3).map((o) => o.id) });
  const id = expeditionsOut(s)[0].id, trip = (x) => x.expeditions.active[0];
  while (!crossingAhead(s, trip(s)) || trip(s).fights.some((f) => f.day === s.day - trip(s).startDay)) s = advanceDay(s);
  const { app } = await open(s), options = crossingAhead(s, trip(s)).options;
  assert.match(app.html(), /jny is-maze/);
  for (const o of options) assert.ok(app.html().includes(o.label), o.label);
  const pressed = () => (app.html().match(/data-action="journey-turn"[^>]*aria-pressed="true"/g) ?? []).length;
  assert.equal(pressed(), 0);
  app.click('journey-turn', `${id}|${options[1].id}`);
  assert.equal(pressed(), 1);
  app.click('journey-turn', `${id}|${options[1].id}`);
  assert.equal(pressed(), 0);
});
