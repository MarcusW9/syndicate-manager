// Help arrives in a raid (2026-12-15; the owner: "you can send reinforcements, from another hall ... the scene where you are getting
// backup and youre being saved"; core/raids.js raidHelpers, core/fight.js sendForHelp/helpArrives, core/runfight.js sendHelp).
// The promises: only a big raid offers help, from people free in other halls; it is sent once and comes in on the round it said; the
// first in drags anyone down clear; the nearest raiders who are people falter (their cards that round are spent); a crew left to fight
// sends for help itself once someone is down; nobody dies on steady for it.
// Run with: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { setHeat } from '../src/core/heat.js';
import { resolveDecision } from '../src/core/decisions.js';
import { runBattle, handOffFight } from '../src/core/runbattle.js';
import { resolvePending, describePending, sendHelp } from '../src/core/mission.js';
import { openRaids, raidHelpers } from '../src/core/raids.js';
import { canSendHelp, sendForHelp, startRound, buildFight, playRound } from '../src/core/fight.js';
import { makeRng } from '../src/core/rng.js';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };

/** A game with a second hall in the Docks, two people in it, the rest at home; heat kept up until the raid's call is waiting. */
function atCall(seed, heat = 9) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.halls.push({ district: 'docks', beds: 2, rent: 1200, level: 1, opened: 1 });
  s.crew[0].hall = 'docks'; s.crew[1].hall = 'docks'; s.cash = 20000;
  for (let i = 0; i < 80 && !s.inbox.some((m) => m.kind === 'raid' && !m.resolved); i++) {
    setHeat(s, 'docks', heat); s = advanceDay(s); setHeat(s, 'docks', heat);
    for (const r of openRaids(s)) r.plan = 'ask';
  }
  return s;
}
const callOf = (s) => s.inbox.find((m) => m.kind === 'raid' && !m.resolved);
/** A held big raid's fight, or null if this seed's raid is a small one. */
function held(seed) {
  const s0 = atCall(seed);
  if (!callOf(s0)) return null;
  const s = resolveDecision(s0, callOf(s0).id, 'hold');
  return s.activeMission?.battle?.waves ? s : null;
}
function play(s, { help = false, door = 'out' } = {}) {
  for (let n = 0; s.activeMission && !s.activeMission.done && n < 80; n++) {
    const am = s.activeMission;
    if (am.pending) s = resolvePending(s, am.pending.kind === 'door' ? door : describePending(s).choices[0].id);
    else { if (help && canSendHelp(am.battle) && am.battle.runners.some((r) => r.hp < r.max / 2)) s = sendHelp(s); s = runBattle(s); }
  }
  return s;
}

test('a big raid offers help from people free in other halls, the nearest first, at most two', () => {
  let seen = 0;
  for (let seed = 1; seed <= 12 && seen < 3; seed++) {
    const s = held(seed);
    if (!s) continue;
    seen += 1;
    const b = s.activeMission.battle;
    assert.ok(canSendHelp(b), 'help can be sent');
    assert.ok(b.help.offer.length >= 1 && b.help.offer.length <= 2);
    for (const o of b.help.offer) {
      assert.ok(!s.activeMission.crewIds.includes(o.runner.id), 'not someone already in the fight');
      assert.equal(o.delay, 3, 'from the home hall across town: three rounds');
    }
  }
  assert.ok(seen, 'some seeds raise a big raid');
  const s = createNewGame({ seed: 1, startCrew: 'fresh' });
  assert.equal(raidHelpers(s, { district: 'docks' }, s.crew.map((o) => o.id)).length, 0, 'nobody left to send');
});

test('sent once, the help joins the job, is out for the day, and comes in on the round it said', () => {
  const s0 = [1, 2, 3, 4, 5, 6, 7, 8].map(held).find(Boolean);
  const r0 = s0.activeMission.battle.round;
  const offer = s0.activeMission.battle.help.offer.map((o) => o.runner.id);
  const s = sendHelp(s0);
  const am = s.activeMission; const b = am.battle;
  assert.equal(b.help.sent, r0);
  assert.equal(canSendHelp(b), false, 'once a fight');
  assert.equal(sendHelp(s), s, 'a second send changes nothing');
  for (const id of offer) {
    assert.ok(am.crewIds.includes(id), 'the helper is on the job (wounds and growth count)');
    assert.ok(s.crew.find((o) => o.id === id).condition.awayUntil > s.day, 'out on the call: no job today');
  }
  assert.ok(b.startLines.some((l) => l.key === 'helpCalled' && /will be here in 3 rounds/.test(l.text)), 'the call says when');
  let t = s;
  const lines = [];
  for (let k = 0; k < 3 && !t.activeMission.done; k++) {
    if (t.activeMission.pending) t = resolvePending(t, 'clear');
    t = runBattle(t);
  }
  lines.push(...(t.activeMission.events ?? []).flatMap((e) => e.lines ?? []), ...(t.activeMission.battle.startLines ?? []));
  const bb = t.activeMission.battle;
  if (!t.activeMission.done) {
    assert.ok(offer.every((id) => bb.runners.some((r) => r.id === id)), 'they are in the fight by then');
    const inLine = lines.find((l) => l.key === 'helpIn');
    assert.ok(inLine, 'the feed says they came in');
    assert.equal(bb.reinforce.find((h) => h.runner.id === offer[0]).round, r0 + 3);
  }
});

test('as help comes in: the downed are dragged clear and the biggest group of people falters, a boss and machines do not', () => {
  const crew = createNewGame({ seed: 4, startCrew: 'fresh' }).crew;
  const raid = { kinds: ['police', 'police', 'police', 'policeDrone'], waves: null, cap: 9, turret: null, foe: 'the police', foeOne: 'officer' };
  const b = buildFight({ type: 'holdHall', threat: 3, site: 'docks', crew: crew.slice(0, 2), approach: 'loud', risk: 'steady', raid, help: [{ op: crew[2], delay: 1 }] }, makeRng(5));
  startRound(b, makeRng(6));
  for (const e of b.enemies) e.approaching = false;
  b.runners[1].down = true; b.runners[1].hp = 0; b.runners[1].downRound = b.round;
  sendForHelp(b);
  b.drawn = false;
  const lines = startRound(b, makeRng(7));
  assert.ok(lines.some((l) => l.key === 'helpIn'), 'they come in');
  assert.ok(b.runners[1].stable, 'the downed runner is dragged clear');
  assert.ok(lines.some((l) => l.key === 'helpClears'));
  const faltered = b.enemies.filter((e) => e.faltered === b.round);
  assert.ok(faltered.length && faltered.every((e) => e.kind === 'police'), 'people falter; the drone does not');
  assert.ok(!b.threats.some((t) => faltered.some((e) => e.n === t.enemy)), 'a raider who faltered has no threat this round');
  assert.ok(lines.some((l) => l.key === 'helpFalter'));
});

test('left to fight, a crew sends for help itself once someone is down; nobody dies on steady for it', () => {
  let auto = 0;
  for (let seed = 1; seed <= 16; seed++) {
    let s = held(seed);
    if (!s) continue;
    s = handOffFight(s);
    s = play(s, { door: 'clear' });
    const r = s.activeMission.result;
    assert.equal(r?.deaths?.length ?? 0, 0, `seed ${seed}: nobody dies on steady`);
    if ((s.activeMission.events ?? []).some((e) => (e.lines ?? []).some((l) => l.key === 'helpCalledAuto'))) auto += 1;
  }
  assert.ok(auto > 0, 'some crews sent for help on their own');
});

test('the player sends for help mid-fight, and nobody dies on steady', () => {
  for (let seed = 1; seed <= 10; seed++) {
    let s = held(seed);
    if (!s) continue;
    s = play(s, { help: true, door: 'out' });
    assert.equal(s.activeMission.result?.deaths?.length ?? 0, 0);
  }
});
