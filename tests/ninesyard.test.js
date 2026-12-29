// The big fight in the Nines, left to them, seen from the side (2026-12-29; core/expeditions.js lastStand, ui/journey.js toYard): what is played
// is the fight they really had, a crew that is beaten is seen losing before its report opens, and watching changes nothing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './nav-harness.js';
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition, expeditionById, lastStand } from '../src/core/expeditions.js';
import { resolveDecision } from '../src/core/decisions.js';

const callOf = (s) => s.inbox.find((m) => m.kind === 'expedition' && !m.resolved);
/** A crew before its big fight: { s, id, call }. */
function before(seed, place = 'nines') {
  const start = createNewGame({ seed, startCrew: 'fresh' });
  let s = sendExpedition(start, { goal: 'cash', district: 'oldTown', ...(place ? { place } : {}), crewIds: start.crew.slice(0, 3).map((o) => o.id) });
  const id = s.expeditions.active[0].id;
  while (expeditionById(s, id) && !expeditionById(s, id).waiting) s = advanceDay(s);
  return { s, id, call: callOf(s)?.id };
}
const all = Array.from({ length: 16 }, (_, i) => before(i + 1)).filter((x) => x.call);
const ends = all.map((x) => ({ ...x, after: resolveDecision(x.s, x.call, 'auto') }));
const won = ends.filter((x) => expeditionById(x.after, x.id)), lost = ends.filter((x) => !expeditionById(x.after, x.id));

test('the fight that is played is the one they had, and asking for it changes nothing', () => {
  assert.ok(won.length && lost.length, 'some win and some lose');
  for (const { s, id, after } of won) {
    const was = JSON.stringify(s), played = lastStand(s, id);
    assert.equal(JSON.stringify(s), was);
    assert.deepEqual(expeditionById(after, id).fights.at(-1).replay, played);
  }
  for (const { s, id } of lost) {
    const { crew, foes, rounds } = lastStand(s, id), acts = rounds.flat();
    assert.ok(crew.length && foes.length && acts.length);
    const gone = new Set(acts.filter(([w, , , how]) => w === 'o' || w === 'f' || (w === 'c' && how === 2)).map(([w, a, b]) => (w === 'c' ? b : a)));
    assert.ok(gone.size < foes.length, 'beaten: some of them are still standing');
  }
});

test('nothing is kept of a big fight on a district’s streets, which has no yard to play it in', () => {
  const ran = [1, 2, 3, 4, 5, 6].map((n) => before(n, null)).filter((x) => x.call).map(({ s, id, call }) => expeditionById(resolveDecision(s, call, 'auto'), id)).filter(Boolean);
  assert.ok(ran.length);
  for (const e of ran) assert.equal(e.fights.at(-1).replay, undefined);
});

const page = async ({ s, id }) => { const app = await boot({ state: s }); app.click('nav', 'jobs').click('jobs-tab', 'expeditions').click('journey-open', id); return app; };

test('won: it plays on their page, and its day can be seen again', async () => {
  const x = won[0], app = await page(x);
  app.click('decide', x.call, { option: 'auto' });
  assert.match(app.html(), /jny is-maze is-playing/);
  assert.match(app.html(), new RegExp(`data-action="journey-again" data-id="${x.id}\\|6"`));
  assert.ok(!app.html().includes('Read the report'));
});

test('beaten: they are seen losing first, and then the report opens', async () => {
  const x = lost[0], app = await page(x);
  app.click('decide', x.call, { option: 'auto' });
  assert.match(app.html(), /jny is-maze is-playing/);
  assert.match(app.html(), /Read the report/);
  assert.ok(!app.html().includes('data-action="exp-pull"'), 'they are home: nobody to bring back');
  app.click('journey-report', x.id);
  assert.ok(!app.html().includes('jny__stage'));
  assert.match(app.html(), /came back without it/i);
});

test('with motion off there is nothing to play: beaten, the report opens at once', async () => {
  const x = lost[0], app = await page(x), was = globalThis.matchMedia;
  globalThis.matchMedia = () => ({ matches: true });
  try { app.click('decide', x.call, { option: 'auto' }); } finally { globalThis.matchMedia = was; }
  assert.ok(!app.html().includes('jny__stage'));
  assert.match(app.html(), /came back without it/i);
});
