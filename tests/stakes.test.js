// The city pyramid, step 3: the stakes (drafts/PROPOSAL-city-pyramid.md section 5; owner "as written", 2026-12-06). The promises:
// without the pyramid, or at the foot, nothing changes; a step a division on a job's pay and a runner's ask; the board leans to
// bigger work as we climb; persuasion gains a step a division and a name from a house far above us is hard to sign; the free
// name and the sale come from our division and the one above; approaches come from the division above; the drop cools some
// clients and brings some wages down, and nothing else: nobody leaves the crew because of it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { payStep, wageStep, workWeight, persuadeStep, divisionOf, clientsAbove } from '../src/core/stakes.js';
import { jobView, postJobs, templateById } from '../src/core/jobs.js';
import { askOf, marketWage } from '../src/core/pricing.js';
import { renewalAsk } from '../src/core/renewals.js';
import { persuasion, approachFor } from '../src/core/dossier.js';
import { moveStakes } from '../src/core/pyramid.js';
import { weeklyPoach } from '../src/core/mobility.js';
import { trustOf } from '../src/core/clients.js';
import { STAKES } from '../src/data/pyramid.js';

const game = (seed = 1, pyramid = true) => createNewGame({ seed, startCrew: 'fresh', pyramid });
const at = (s, d) => { s.pyramid.division = d; return s; };

test('without the pyramid, and at the foot, the stakes change nothing', () => {
  for (const s of [game(1, false), game(1)]) {
    assert.equal(payStep(s), 1); assert.equal(wageStep(s), 1); assert.equal(persuadeStep(s), 0);
    for (let t = 1; t <= 5; t++) if (!s.pyramid) assert.equal(workWeight(s, t), 1);
    for (const op of s.crew) assert.equal(askOf(s, op), marketWage(op));
  }
  assert.equal(divisionOf(game(1, false)), null);
});

test("a job's pay and a runner's ask go up a step a division", () => {
  const s = game(2);
  const job = s.jobs[0];
  const foot = jobView(s, job).pay;
  at(s, 5);
  const top = jobView(s, job).pay;
  assert.ok(Math.abs(top / foot - (1 + 5 * STAKES.pay)) < 0.06, `${foot} -> ${top}`);
  const op = s.crew[0];
  at(s, 0); const askFoot = askOf(s, op);
  at(s, 3); const askMid = askOf(s, op);
  assert.ok(askMid > askFoot && Math.abs(askMid / askFoot - (1 + 3 * STAKES.wage)) < 0.08, `${askFoot} -> ${askMid}`);
  op.wage = 100; op.loyalty = 0;
  assert.ok(renewalAsk(op, s) >= askMid - 50, 'a renewal asks against our division');
});

test('the board leans to bigger work as we climb: a Great House sees threat 4 and 5 far more often than the Back Rooms', () => {
  const share = (d) => {
    let big = 0; let all = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const s = at(game(seed), d); s.reputation = 100;
      for (let w = 0; w < 30; w++) { s.jobs = []; s.day = 7 * w + 1; postJobs(s, 5, { slot: 1 }); for (const j of s.jobs) { all++; if (templateById(j.templateId).threat >= 4) big++; } }
    }
    return big / all;
  };
  const foot = share(0); const top = share(5);
  assert.ok(top > foot * 2.5, `threat 4-5 share: Back Rooms ${foot.toFixed(2)}, Great Houses ${top.toFixed(2)}`);
});

test('persuasion gains a step a division; a name from a house far above is out of reach', () => {
  const s = game(3); s.cash = 200000;
  const great = s.rivals.tongs.find((t) => t.status === 'active' && t.division === 5);
  const card = s.rivals.cards.find((c) => c.tongId === great.id && c.id !== great.headId);
  const low = persuasion(s, card).score;
  at(s, 4);
  const near = persuasion(s, card).score;
  assert.ok(near >= low + 20, `${low} -> ${near}`);
  assert.ok(low < near && persuasion(at(s, 0), card).parts.division === -5 * STAKES.reach); at(s, 4);
  assert.equal(persuasion(s, card).parts.division, 4 * STAKES.persuade - STAKES.reach);
  at(s, 0);
  if (approachFor(s, card.id).reason) assert.equal(approachFor(s, card.id).ok, false);
});

test('approaches for our runners come from the division above', () => {
  const s = at(game(4), 2);
  s.halls = [{ district: 'a' }, { district: 'b' }];
  for (const t of s.rivals.tongs) t.wealth = 90000;
  for (const op of s.crew) { op.loyalty = 0; op.tier = 'rookie'; }
  const froms = [];
  for (let i = 1; i < 400 && froms.length < 5; i++) {
    s.day = i * 7; weeklyPoach(s);
    for (const m of s.inbox.filter((x) => x.kind === 'poach' && !x.seen)) { m.seen = true; froms.push(s.rivals.tongs.find((t) => t.id === m.payload.tongId).division); m.resolved = true; }
    for (const op of s.crew) op.poachSnoozeUntil = 0;
  }
  assert.ok(froms.length > 0);
  for (const d of froms) assert.equal(d, 3);
});

test('going up: the review says what it does to pay and asks, and an underpaid runner will want a new deal', () => {
  const s = at(game(5), 1);
  const op = s.crew[0]; op.wage = 50; op.renewalAgain = false;
  const lines = moveStakes(s, 0, 1);
  assert.ok(lines[0].includes(`${Math.round(STAKES.pay * 100)}%`) && lines[0].includes(`${Math.round(STAKES.wage * 100)}%`), lines[0]);
  assert.equal(op.renewalAgain, true);
  assert.ok(lines.some((l) => l.includes(op.handle)));
});

test('the drop costs some clients\' trust and brings some wages down; nothing else, and nobody leaves', () => {
  const s = at(game(6), 2);
  const crew = s.crew.map((o) => o.id);
  const rich = s.crew[0]; rich.wage = 5000;
  const fair = s.crew[1]; fair.wage = askOf(at(s, 1), fair) - 100; at(s, 2);
  const trustBefore = Object.fromEntries(clientsAbove(1).map((c) => [c.id, trustOf(s, c.id)]));
  at(s, 1);
  const lines = moveStakes(s, 2, -1);
  assert.deepEqual(s.crew.map((o) => o.id), crew, 'nobody is lost to the drop');
  assert.ok(clientsAbove(1).length > 0);
  for (const c of clientsAbove(1)) assert.equal(trustOf(s, c.id), trustBefore[c.id] + STAKES.drop.trust);
  assert.ok(rich.wage < 5000 && rich.wage >= askOf(s, rich), 'a wage over the ask comes down, never under it');
  assert.equal(fair.wage, askOf(at(s, 1), fair) - 100, 'a wage under the ask is left alone');
  assert.ok(lines.length >= 2 && lines.some((l) => l.includes(rich.handle)));
});

test("a client's type leans who calls: big-house clients more as we climb, street clients a little less, never stopping", async () => {
  const { clientWeight } = await import('../src/core/stakes.js');
  const { CLIENTS } = await import('../src/data/clients.js');
  for (const c of CLIENTS) assert.ok(c.prefers == null || c.prefers in STAKES.prefers, `${c.id}: prefers is big, street or absent`);
  const big = CLIENTS.find((c) => c.prefers === 'big');
  const street = CLIENTS.find((c) => c.prefers === 'street');
  const neither = CLIENTS.find((c) => !c.prefers);
  const s = game(11);
  const at = (c, d) => clientWeight(s, c, () => true, d);
  const type = (c, d) => at(c, d) / clientWeight(s, { ...c, prefers: undefined }, () => true, d); // the type's part alone
  assert.ok(type(big, 0) < 1 && type(big, 5) > 1, 'big-house clients call less at the foot, more at the top');
  assert.ok(type(street, 0) > 1 && type(street, 5) < 1 && type(street, 5) > 0, 'street clients the reverse, and never stop');
  for (let d = 0; d < 6; d++) assert.equal(type(neither, d), 1);
  for (let d = 1; d < 6; d++) assert.ok(type(big, d) >= type(big, d - 1) && type(street, d) <= type(street, d - 1), 'monotone by division');
  assert.equal(clientWeight(game(11, false), big), 1, 'no pyramid, no lean');
});
