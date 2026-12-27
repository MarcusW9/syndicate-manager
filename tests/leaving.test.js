// Who is out on work, and what can't happen to them meanwhile (the bug review, 2026-12-25): a crew holding on a call is still out, nobody
// leaves the tong mid-job, and a save where someone already did can be played on.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, chooseFounders } from '../src/core/state.js';
import { sendOff } from '../src/core/autorun.js';
import { advanceDay } from '../src/core/time.js';
import { availability, busyIds } from '../src/core/crew.js';
import { resolveDecision } from '../src/core/decisions.js';
import { sendExpedition } from '../src/core/expeditions.js';
import { canOfferSeat } from '../src/core/backroom.js';
import { expandHall } from '../src/core/halls.js';
import { takeCall } from '../src/core/away.js';
import { upcoming } from '../src/core/upcoming.js';
import { playMission, carefulPolicy } from './play.js';

const newGame = (seed) => { const s = createNewGame({ seed, startCrew: 'pick' }); return chooseFounders(s, s.founding.candidates.slice(0, 3).map((c) => c.id)); };
/** The first job on the board this crew can be sent on, with no calls home. */
function sent(s, ids) {
  for (const j of s.jobs) for (const ap of ['stealth', 'loud', 'tech', 'con']) { const n = sendOff(s, j.id, ids, ap, 'steady', { callIn: 'never' }); if (n !== s) return n; }
  throw new Error('no job took them');
}
function ask(s, kind, opId) {
  const tong = s.rivals.tongs.find((t) => t.status === 'active');
  const options = [{ id: 'match', label: 'Match' }, { id: 'stay', label: 'Stay' }, { id: 'go', label: 'Go' }];
  return { ...s, inbox: [{ id: 'ask', kind, type: 'crew', day: s.day, subject: '', body: '', options, payload: { opId, tongId: tong.id, expiresDay: s.day + 20, pay: 500, buyout: 1 }, blocking: false, resolved: false, read: false }, ...s.inbox] };
}

test('a crew holding on a call is out until it is answered, on their last day too, and home once it is', () => {
  let held = 0;
  for (let seed = 1; seed <= 60 && held < 8; seed++) {
    let s = newGame(seed);
    const ids = s.crew.slice(0, 2).map((o) => o.id);
    s = sendOff(s, s.jobs.find((j) => j.templateId === 'ledger').id, ids, 'stealth', 'steady', { callIn: seed % 2 ? 'every' : 'risky' }); // its trouble often comes on its last day
    const { returnDay } = s.awayJobs[0];
    while (s.awayJobs.length && !s.awayJobs[0].waiting) s = advanceDay(s);
    if (!s.awayJobs.length || s.day < returnDay) continue;
    held += 1;
    for (const id of ids) assert.equal(availability(s, s.crew.find((o) => o.id === id)).ok, false, `seed ${seed}: still on the job`);
    assert.ok(!upcoming(s).some((i) => i.kind === 'back'), 'the week row does not send them home tomorrow');
    s = playMission(takeCall(s, s.awayJobs[0].mission.jobId), carefulPolicy).state;
    for (const o of s.crew.filter((x) => ids.includes(x.id) && !x.condition.missing)) assert.ok((o.condition.awayUntil ?? 0) <= s.day, `seed ${seed}: home the day it ends`);
  }
  assert.ok(held >= 5, `only ${held} crews held on their last day`);
});

for (const kind of ['poach', 'retirement']) test(`${kind}: nobody leaves while they are out on work, and the ask waits for them`, () => {
  const s0 = newGame(3);
  const id = s0.crew[0].id;
  const journey = sendExpedition(s0, { goal: 'cash', district: 'docks', crewIds: [id] });
  for (const out of [sent(s0, [id]), journey]) {
    assert.ok(busyIds(out).has(id));
    let s = resolveDecision(ask(out, kind, id), 'ask', 'go');
    assert.ok(s.crew.some((o) => o.id === id), 'still on the crew');
    assert.equal(s.inbox.find((m) => m.id === 'ask').resolved, false);
    s = advanceDay(s); // threw when the job's only runner had gone
    assert.ok(s.day === out.day + 1);
  }
  const home = resolveDecision(ask(s0, kind, id), 'ask', 'go');
  assert.ok(!home.crew.some((o) => o.id === id), 'at home they can go');
});

test('nobody is offered a back room seat from a journey', () => {
  const s0 = newGame(3);
  const s = sendExpedition(s0, { goal: 'cash', district: 'docks', crewIds: [s0.crew[0].id] });
  const op = { ...s.crew[0], age: 70 };
  assert.equal(canOfferSeat(s, op).reason, 'out on work');
});

test('a save whose job lost its only runner loads and plays on', async () => {
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
  const { loadGame, saveGame } = await import('../src/save/save.js');
  let s = newGame(3);
  const id = s.crew[0].id;
  s = sent(s, [id]);
  s = { ...s, crew: s.crew.filter((o) => o.id !== id) };
  saveGame(s);
  s = loadGame();
  assert.equal(s.awayJobs.length, 0);
  const told = () => s.inbox.filter((m) => m.id.startsWith('job-lost-'));
  assert.equal(told().length, 1, 'the player is told the job is off');
  assert.match(told()[0].subject, /\w.* is called off$/);
  saveGame(s);
  s = loadGame();
  assert.equal(told().length, 1, 'and only once');
  assert.equal(advanceDay(s).day, s.day + 1);
});

test('two messages never share an id: a hall made bigger twice in a day', () => {
  let s = { ...newGame(3), cash: 500000 };
  s = expandHall(expandHall(s, 'oldTown'), 'oldTown');
  const ids = s.inbox.map((m) => m.id);
  assert.equal(ids.filter((x) => x.startsWith('hall-expand-')).length, 2);
  assert.equal(new Set(ids).size, ids.length);
});
