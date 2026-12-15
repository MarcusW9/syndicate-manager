// The stat line's slice 3 (2026-12-01; drafts/PROPOSAL-stats.md section 12): leaders named on the Command strip. Inside: calls by
// Leadership, the steady hand, +Nerve to the crew in fights, morale holds. The chair (overwatch on a cyberdeck): re-orders a runner to cover
// an unanswered shot, its link cut by a radio call that gets through; the deck jams, blinds and takes over drones. Growth from the record.
// The v96 save: tests/saves.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import * as M from '../src/core/mission.js';
import { addOffer } from '../src/core/jobs.js';
import { overwatchOf } from '../src/core/battle.js';
import { ENEMIES, ENEMY_HIT, FIGHT } from '../src/data/fights.js';
import { LEAD } from '../src/data/leadership.js';
import { callsFor, steadiesFor, nerveFor, reordersFor, chairPeeks, leadersFor, fightLeadOf, pickLeaders } from '../src/core/lead.js';
import { LEADER_GROWN } from '../src/core/development.js';
import { autoStep } from '../src/core/autorun.js';

const crewOf = () => createNewGame({ seed: 1 }).crew;
const R = (b, id) => b.runners.find((r) => r.id === id);
const foe = (n, kind = 'corp', o = {}) => ({ n, kind, hp: ENEMIES[kind].hp, max: ENEMIES[kind].hp, absorb: ENEMIES[kind].absorb ?? 0, cover: ENEMIES[kind].cover, out: false, fled: false, deck: ['aim'], di: 0, approaching: false, group: 0, infected: null, ...o });
const withDeck = (op) => ({ ...op, gear: { ...op.gear, tool: { uid: 'd1', type: 'deck', tier: 'standard' } } });
function fight(crew, { lead = null, overwatch = null } = {}) {
  const b = F.buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew, approach: 'loud', risk: 'steady', lead, overwatch }, makeRng(3));
  b.enemies = []; b.hiredTotal = {}; b.arriving = []; b.recipe = null; b.nextPressure = 99;
  return b;
}
function draw(b, threats) {
  b.round = Math.max(1, b.round);
  b.threats = threats.map((t) => {
    const e = b.enemies.find((x) => x.n === t.enemy);
    const x = { id: `${b.round}.${t.enemy}`, kind: t.kind, enemy: t.enemy, target: t.target ?? null, shieldedBy: null, cancelled: false, shown: null, hit: 0 };
    if (t.kind === 'aim') { x.shown = F.aimChance(b, R(b, t.target)); x.hit = ENEMY_HIT[e.kind]; }
    return x;
  });
  b.drawn = true;
  return b;
}

test('the tables: calls 1 at 10, 2 at 14, 3 at 18; steady hand, Nerve and re-orders 2 from 16; the chair peeks from Awareness 14', () => {
  const at = (v, a = 0) => ({ stats: { leadership: v, awareness: a } });
  assert.deepEqual([6, 10, 13, 14, 17, 18].map((v) => callsFor(at(v))), [0, 1, 1, 2, 2, 3]);
  assert.deepEqual([9, 10, 15, 16].map((v) => steadiesFor(at(v))), [0, 1, 1, 2], 'the steady hand from Leadership 10 (owner, 2026-12-01)');
  assert.deepEqual([10, 15, 16].map((v) => nerveFor(at(v))), [1, 1, 2]);
  assert.deepEqual([10, 15, 16].map((v) => reordersFor(at(v))), [1, 1, 2]);
  assert.equal(chairPeeks(at(10, 13)), false);
  assert.equal(chairPeeks(at(10, LEAD.peekAwareness)), true);
});

test('leaders: the inside leader must be inside; the chair must be the overwatch on a cyberdeck; calls come from the inside leader only', () => {
  const ops = crewOf();
  const [a, b, c] = ops;
  a.stats.leadership = 14; c.stats.leadership = 18;
  const both = leadersFor(ops, { inside: a.id, chair: c.id, crewIds: [a.id, b.id], overwatch: { id: c.id, kit: 'deck' } });
  assert.deepEqual(both.leaders, { inside: a.id, chair: c.id });
  assert.equal(both.lead.calls, 2, 'the chair adds no calls');
  assert.equal(both.steady, 1);
  const rifle = leadersFor(ops, { inside: c.id, chair: c.id, crewIds: [a.id, b.id], overwatch: { id: c.id, kit: 'rifle' } });
  assert.deepEqual(rifle.leaders, { inside: null, chair: null }, 'not inside, and a rifle is no chair');
  assert.equal(rifle.lead, null);
  const chairOnly = leadersFor(ops, { chair: c.id, crewIds: [a.id, b.id], overwatch: { id: c.id, kit: 'deck' } });
  assert.equal(chairOnly.lead, null, 'a chair-only crew takes no calls');
  const picked = pickLeaders(ops, [a.id, b.id], { id: c.id, kit: 'deck' });
  assert.deepEqual(picked, { inside: a.id, chair: c.id }, 'Joss names the best inside, and the chair on a deck');
});

test('the inside leader lends the rest of the crew Nerve in the dodge while they stand, not themselves, and not once down', () => {
  const crew = crewOf().slice(0, 3);
  crew[0].stats.leadership = 16;
  const b = fight(crew, { lead: fightLeadOf(crew[0], null, crew) });
  assert.equal(b.lead.nerve, 2);
  const plain = fight(crewOf().slice(0, 3));
  assert.equal(F.leaderNerve(b, R(b, crew[1].id)), 2);
  assert.equal(F.leaderNerve(b, R(b, crew[0].id)), 0);
  assert.ok(F.dodgeOf(R(b, crew[1].id), b) > F.dodgeOf(R(plain, crew[1].id), plain));
  R(b, crew[0].id).down = true;
  assert.equal(F.leaderNerve(b, R(b, crew[1].id)), 0, 'a downed leader steadies nobody');
});

test('the chair re-orders one runner to cover a shot nobody answers, once a fight at Leadership under 16; a radio call that gets through cuts the link', () => {
  const crew = crewOf().slice(0, 3);
  const chair = withDeck(crewOf()[3]);
  chair.stats.leadership = 12;
  const b = fight(crew, { lead: fightLeadOf(null, chair, crew) });
  assert.equal(b.lead.chair.left, 1);
  b.enemies = [foe(1)];
  // Aim at someone the crew's own orders leave open.
  const open = crew.map((o) => o.id).find((id) => { draw(b, [{ kind: 'aim', enemy: 1, target: id }]); return F.exposures(b, F.resolveOrders(b).actions).some((x) => x.target === id && !x.shieldedBy); });
  assert.ok(open, 'a shot nobody answers');
  draw(b, [{ kind: 'aim', enemy: 1, target: open }]);
  F.chairDirects(b);
  assert.ok(b.lead.directed, 'someone was moved');
  assert.equal(b.lead.directed.for, open);
  assert.notEqual(b.lead.directed.who, open, 'never the one shot at');
  assert.equal(b.lead.chair.left, 0);
  const ex = F.exposures(b, F.resolveOrders(b).actions).find((x) => x.id === b.threats[0].id);
  assert.equal(ex.shieldedBy, b.lead.directed.who, 'the shot is now covered by the one moved');
  // A cut link: nothing moves that round.
  const c = fight(crew, { lead: fightLeadOf(null, { ...chair, stats: { ...chair.stats, leadership: 16 } }, crew) });
  c.enemies = [foe(1)];
  draw(c, [{ kind: 'aim', enemy: 1, target: open }]);
  c.lead.cut = c.round;
  F.chairDirects(c);
  assert.equal(c.lead.directed ?? null, null);
  assert.equal(c.lead.chair.left, 2);
});

test('the deck on overwatch: a strong hit takes a drone over (it fights for the crew, then drops), a plain hit disables it; it jams a radio call', () => {
  const crew = crewOf().slice(0, 3);
  const op = withDeck(crewOf()[3]);
  const ow = overwatchOf(op, { kit: 'deck', left: 3 }, 'inside');
  assert.ok(ow, 'the deck is an overwatch kit indoors');
  assert.equal(ow.stat, 'tech');
  const high = { next: () => 0.999, int: (a, b) => b, pick: (xs) => xs[0], chance: () => false };
  const b = fight(crew, { overwatch: ow });
  b.enemies = [foe(1, 'drone'), foe(2)];
  draw(b, [{ kind: 'aim', enemy: 1, target: crew[0].id }]);
  F.playRound(b, makeRng(1));
  const d = b.enemies.find((e) => e.n === 1);
  assert.ok(d.out || d.hacked, 'the drone is the deck\'s first job');
  assert.ok(!F.enemiesUp(b).some((e) => e.n === 1), 'a taken-over drone is not an enemy');
  // Jam: with no drone, a radio call nobody else jams is cancelled on a hit.
  let jammed = 0;
  for (let s = 1; s <= 30; s++) {
    const j = fight(crew, { overwatch: overwatchOf(op, { kit: 'deck', left: 3 }, 'inside') });
    j.enemies = [foe(1)];
    draw(j, [{ kind: 'backup', enemy: 1 }]);
    const res = F.playRound(j, makeRng(s));
    if (res.lines.some((l) => l.key === 'deckJam')) { jammed += 1; assert.ok(j.threats[0].cancelled); }
  }
  assert.ok(jammed > 0, 'the deck jams calls');
});

test('Leadership and Judgement grow from leading, and a steadied roll says who steadied it', () => {
  assert.deepEqual(LEADER_GROWN, ['leadership', 'judgement']);
  let steadied = 0;
  // A search, not a rate: a near miss the leader steadies is rare (one in some tens of runs), and which seed shows it moves whenever
  // recruits' rolls change (the trait pool grew on 2026-12-12: first seen at seed 111, was 43). 200 seeds; the first one found ends it.
  for (let seed = 1; seed <= 200 && !steadied; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' });
    s.crew[0].stats.leadership = 16;
    s.jobs = []; addOffer(s, 'warehouse');
    s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth', { callIn: 'every', leader: s.crew[0].id });
    assert.equal(s.activeMission.steady, 2);
    for (let g = 0; g < 400 && s.activeMission && !s.activeMission.done; g++) {
      const left = s.activeMission.steady;
      const said = s.activeMission.log.filter((l) => /steadies them \(leading\)/.test(l.text)).length;
      if (said) { steadied += said; assert.ok(s.activeMission.log.some((l) => l.text.includes(`${s.crew[0].handle} steadies`))); assert.ok(left < 2); break; }
      const next = autoStep(s, { force: true });
      if (next === s) break;
      s = next;
    }
  }
  assert.ok(steadied > 0, 'the steady hand holds a near miss somewhere in 200 runs');
});

test('morale holds under a leader who came home: crew who worked under them lose half and gain half again; the leader takes the plain change', () => {
  let checked = 0;
  for (let seed = 1; seed <= 20 && checked < 3; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' });
    s.crew[0].stats.leadership = 12;
    s.jobs = []; addOffer(s, 'warehouse');
    const ids = s.crew.slice(0, 3).map((o) => o.id);
    const before = Object.fromEntries(s.crew.map((o) => [o.id, o.condition.morale]));
    s = M.startMission(s, s.jobs[0].id, ids, 'stealth', { callIn: 'every', leader: ids[0] });
    for (let g = 0; g < 400 && s.activeMission && !s.activeMission.done; g++) { const next = autoStep(s, { force: true }); if (next === s) break; s = next; }
    if (s.activeMission && !s.activeMission.done) continue;
    const alive = ids.map((id) => s.crew.find((o) => o.id === id)).filter(Boolean);
    if (alive.length < 3) continue; // a death changes everything; the plain cases are enough
    const d = (o) => o.condition.morale - before[o.id];
    const plain = d(alive[0]);
    assert.ok([5, -3].includes(plain) || before[alive[0].id] + plain === 100, `the leader's own change is plain (${plain})`);
    for (const o of alive.slice(1)) if (before[o.id] < 90) assert.equal(d(o), Math.round(plain * (plain < 0 ? LEAD.moraleLoss : LEAD.moraleGain)), `${o.handle} under the leader`);
    checked += 1;
  }
  assert.ok(checked > 0);
});

test('the round screen: the inside leader\'s Nerve, the chair\'s re-orders and what it sees coming; a cut link says so; Awareness 14 reads the next card', async () => {
  const { leadView } = await import('../src/core/fightview.js');
  const crew = crewOf().slice(0, 3);
  crew[0].stats.leadership = 16;
  const chair = withDeck(crewOf()[3]);
  chair.stats.awareness = 15;
  const b = fight(crew, { lead: fightLeadOf(crew[0], chair, crew) });
  b.enemies = [foe(1, 'corp', { deck: ['aim', 'alarm'], di: 1 })];
  b.arriving = ['corp'];
  draw(b, [{ kind: 'aim', enemy: 1, target: crew[1].id }]);
  const v = leadView(b);
  assert.ok(v.lines.some((l) => l.includes(crew[0].handle) && l.includes('+2 Nerve')));
  assert.ok(v.lines.some((l) => l.startsWith('Coming:') && l.includes('1 called in')));
  assert.ok(v.lines.some((l) => l.includes('go for the alarm')), `the peek names the next card: ${v.lines.join(' / ')}`);
  b.lead.cut = b.round;
  assert.ok(leadView(b).lines.some((l) => l.includes('link is cut')));
  assert.ok(!leadView(b).lines.some((l) => l.startsWith('Coming:')), 'a cut link sees nothing');
  assert.equal(leadView(fight(crew)), null);
});
