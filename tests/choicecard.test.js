// A decision as one picture card (owner, 2026-12-16; ui/choicecard.js; DESIGN.md decision log): the picture with a caption, the
// choices as rows. A tap lights a row and shows its one button; the button does the choice. With one row it starts lit.
import test from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './nav-harness.js';
import { createNewGame } from '../src/core/state.js';

function withPoach() {
  const s = createNewGame({ seed: 7, startCrew: 'fresh' });
  const op = s.crew[0];
  s.inbox.unshift({ id: 'm-poach', type: 'crew', day: s.day, kind: 'poach', subject: `A rival tong wants ${op.handle}`, body: 'Match it or let them go.',
    options: [{ id: 'match', label: 'Match it (¥700 a week)' }, { id: 'go', label: 'Let them go (¥6,000 to us)' }],
    payload: { opId: op.id, tongId: 'x', expiresDay: s.day + 7, pay: 700, buyout: 6000 }, resolved: false, read: false, blocking: false });
  s.inbox.unshift({ id: 'hall-offer-docks', type: 'crew', day: s.day, kind: 'hall-offer', subject: 'A place in the Docks', body: 'A hall there.',
    payload: { district: 'docks' }, resolved: false, read: false, blocking: false });
  return { s, op };
}

const rows = (html) => [...html.matchAll(/<li class="chc__row ([^"]*)"/g)].map((m) => m[1].trim());

test('a rival offer is one picture card: the runner, then a row per choice; a tap lights one and its button does the choice', async () => {
  const { s, op } = withPoach();
  const app = await boot({ state: s });
  app.click('open-message', 'm-poach');
  let html = app.html();
  assert.match(html, /class="jx-panel chc[ "]/, 'the picture card, an instrument panel');
  assert.match(html, /class="chc__art[^"]*"><svg class="art portrait"/, 'the runner\'s portrait is the picture');
  assert.match(html, new RegExp(`class="chc__cap">${op.handle}<small>`), 'the caption names them');
  assert.deepEqual(rows(html).map((r) => r.includes('is-on')), [false, false], 'two rows, nothing lit until tapped');
  assert.match(html, /<span class="chc__cost is-out">¥700 a week<\/span>/, 'what matching costs, in amber');
  assert.match(html, /<span class="chc__cost is-in">¥6,000 to us<\/span>/, 'the buyout, in green');
  app.click('choice-pick', 'm-poach|match');
  html = app.html();
  assert.deepEqual(rows(html).map((r) => r.includes('is-on')), [true, false], 'the tapped row is lit');
  assert.match(html, /class="jx-panel chc is-picked"/, 'the others dim');
  assert.match(html, /<button class="btn btn--primary chc__go" data-action="decide" data-id="m-poach" data-option="match"  aria-label="Match it · ¥700 a week">Confirm<span class="chc__arr" aria-hidden="true">›<\/span><\/button>/, 'its button does the choice');
  app.click('choice-pick', 'm-poach|match');
  assert.deepEqual(rows(app.html()).map((r) => r.includes('is-on')), [false, false], 'a second tap on the row puts it out');
});

test('a hall offer is the district\'s picture with one row, lit from the start; a row that cannot be taken says why', async () => {
  const { s } = withPoach();
  const app = await boot({ state: s });
  app.click('open-message', 'hall-offer-docks');
  const html = app.html();
  assert.deepEqual(rows(html).map((r) => r.includes('is-on')), [true], 'one row, already lit');
  assert.match(html, /data-action="open-hall" data-id="docks"/, 'Open the hall is its button');
  assert.match(html, /The offer stays open on Tong › Halls\./);
  if (/class="btn btn--primary chc__go" data-action="open-hall"[^>]*disabled/.test(html)) assert.match(html, /<li class="chc__row is-on is-off">/, 'not yet: the row says why');
});
