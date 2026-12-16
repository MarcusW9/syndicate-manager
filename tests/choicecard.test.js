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
  assert.match(html, /<button class="btn btn--key chc__go" data-action="decide" data-id="m-poach" data-option="match"  aria-label="Match it · ¥700 a week">Confirm<span class="btn__arr" aria-hidden="true">›<\/span><\/button>/, 'its button does the choice');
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
  if (/class="btn btn--key chc__go" data-action="open-hall"[^>]*disabled/.test(html)) assert.match(html, /<li class="chc__row is-on is-off">/, 'not yet: the row says why');
});

// The rest of the decisions as picture cards (owner, 2026-12-16: "convert the remaining decisions to picture cards").
import { postPayAsk } from '../src/core/renewals.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { sendOff } from '../src/core/autorun.js';
import { advanceDay } from '../src/core/time.js';
import { setHeat } from '../src/core/heat.js';
import { openRaids } from '../src/core/raids.js';

const buttons = (html) => [...html.matchAll(/<button class="btn btn--key chc__go" ([^>]*)>/g)].map((m) => m[1]);

test('a pay rise is the runner\'s card: Accept (the new wage), Haggle and Refuse, each doing its own answer', async () => {
  const s = createNewGame({ seed: 7, startCrew: 'fresh' });
  const op = s.crew[0];
  postPayAsk(s, op, { ask: op.wage + 300, subject: `${op.handle} wants more`, body: 'They have earned it.' });
  const msg = s.inbox[0];
  const app = await boot({ state: s });
  app.click('open-message', msg.id);
  const html = app.html();
  assert.match(html, new RegExp(`class="chc__cap">${op.handle}<small>`), 'their face and name');
  assert.equal(rows(html).length, 3, 'accept, haggle, refuse');
  assert.match(html, /<span class="chc__cost is-out">¥[\d,]+ a week<\/span>/, 'the wage asked, in amber');
  for (const opt of ['accept', 'haggle', 'refuse']) assert.ok(buttons(html).some((b) => b.includes(`data-action="decide" data-id="${msg.id}" data-option="${opt}"`)), `${opt} is a row's button`);
  assert.doesNotMatch(html, /class="riskcard"/, 'the old deal sheet is gone');
});

test('a heat notice is a card: pay the fixer (the price, or why not) or let it ride (the cost said as a risk)', async () => {
  const s = createNewGame({ seed: 7, startCrew: 'fresh' });
  s.inbox.unshift({ id: 'heat-1', type: 'warning', day: s.day, subject: 'Someone has been asking', body: 'Questions.', kind: 'heat',
    options: [{ id: 'pay', label: 'Pay the fixer' }, { id: 'ride', label: 'Let it ride' }], payload: { heat: 8, district: 'docks', cost: 999999, cools: 3 }, blocking: true, resolved: false, read: false });
  const app = await boot({ state: s });
  app.click('open-message', 'heat-1');
  app.click('choice-pick', 'heat-1|pay');
  const html = app.html();
  assert.match(html, /class="chc__cap">Heat in /);
  assert.match(html, /<li class="chc__row is-on is-off">/, 'short of cash: the lit row is off');
  assert.match(html, /Not enough cash\./, 'and says why');
  assert.match(html, /<span class="chc__cost is-risk">−1 on the next job(?:&#39;|')s first crisis roll<\/span>/, 'riding it out costs a roll, in red');
});

test('a crew\'s call is a card of their faces with Take the call as its one lit row', async () => {
  let s = createNewGame({ seed: 1, startCrew: 'fresh' });
  s.jobs = [];
  addOffer(s, 'clinic');
  s = sendOff(s, s.jobs[0].id, s.crew.slice(0, templateById('clinic').crewSize).map((o) => o.id), 'stealth', 'steady', { callIn: 'every' });
  s = advanceDay(s);
  const call = s.inbox.find((m) => m.kind === 'callin' && !m.resolved);
  const app = await boot({ state: s });
  app.click('open-message', call.id);
  const html = app.html();
  assert.match(html, /class="chc__art chc__art--faces"><svg/, 'the crew\'s faces');
  assert.deepEqual(rows(html).map((r) => r.includes('is-on')), [true], 'one row, lit');
  assert.ok(buttons(html).some((b) => b.startsWith(`data-action="take-call" data-id="${call.payload.jobId}"`)), 'its button takes the call');
});

test('a raid: the warning\'s pay-off is a one-row card; at the door the planned answer starts lit and every answer is a row', async () => {
  let s = createNewGame({ seed: 1, startCrew: 'fresh' });
  s.halls.push({ district: 'docks', beds: 2, rent: 1200, level: 1, opened: 1 });
  s.crew[0].hall = 'docks'; s.crew[1].hall = 'docks';
  s.cash = 20000;
  for (let i = 0; i < 60 && !openRaids(s).some((r) => r.district === 'docks'); i++) { setHeat(s, 'docks', 8); s = advanceDay(s); setHeat(s, 'docks', 8); }
  const raid = openRaids(s).find((r) => r.district === 'docks');
  assert.ok(raid, 'a raid is warned');
  const warn = s.inbox.find((m) => m.kind === 'raid-warning' && m.payload.raidId === raid.id);
  let app = await boot({ state: s });
  app.click('open-message', warn.id);
  let html = app.html();
  assert.match(html, /data-action="raid-pay"/, 'the Docks police take money');
  {
    assert.deepEqual(rows(html).map((r) => r.includes('is-on')), [true], 'one row to pay them off, lit');
    assert.ok(buttons(html).some((b) => b.startsWith(`data-action="raid-pay" data-id="${raid.id}"`)));
  }
  raid.plan = 'ask'; // leaves the call to the player
  for (let i = 0; i < 10 && !s.inbox.some((m) => m.kind === 'raid' && !m.resolved); i++) { s = advanceDay(s); setHeat(s, 'docks', 8); for (const r of openRaids(s)) r.plan = 'ask'; }
  const call = s.inbox.find((m) => m.kind === 'raid' && !m.resolved);
  assert.ok(call, 'the raid knocks');
  s.raids.find((r) => r.id === raid.id).plan = 'hold'; // a plan the call could not carry out on its own reads as "your plan"
  app = await boot({ state: s });
  app.click('open-message', call.id);
  html = app.html();
  const lit = rows(html).map((r) => r.includes('is-on'));
  assert.equal(lit.filter(Boolean).length, 1, 'one row lit');
  assert.match(html, /· your plan<\/span>/, 'the planned answer says so');
  for (const opt of call.options.map((o) => o.id)) assert.match(html, new RegExp(`data-option="${opt}"`), `${opt} is a row`);
});
