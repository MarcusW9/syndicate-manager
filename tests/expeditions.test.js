// Journeys (core/expeditions.js; owner, 2026-12-24, drafts/PROPOSAL-journeys.md; expeditions until save v148). The promises: a crew sent
// has three to five fights ahead of it, one every other day, settled when it leaves, each on a map of its own; the call before a fight
// never blocks, and left alone they fight it the next day; a won fight and they carry on, wounds and all; what they pick up is the tong's
// when they get home, all of it if you bring them back and half if they are driven off; the goal is behind the last fight; cautious and
// steady orders lose nobody; no pay, no fame; the days between fights roll no other dice; and older saves upgrade.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { resolveDecision } from '../src/core/decisions.js';
import { availability } from '../src/core/crew.js';
import { sendExpedition, canSend, expeditionsOut, expeditionOdds, pullOutExpedition, expeditionById, nextFight, planFights, foeCount, HURT } from '../src/core/expeditions.js';
import { GOALS, EXPEDITION, EXPEDITION_DISTRICTS } from '../src/data/expeditions.js';
import { GOAL_LINES, DISTRICT_LINES } from '../src/core/advlog.js';
import { closeMission } from '../src/core/mission.js';
import { autoRun } from '../src/core/autorun.js';
import { pickSite } from '../src/data/sites.js';
import ROAD_LINES from '../src/data/advlog/road.js';
import { ENEMIES } from '../src/data/fights.js';
import { ROAD } from '../src/data/expeditions.js';

const { importSave } = await import('../src/save/save.js');
const fresh = (seed) => createNewGame({ seed, startCrew: 'fresh' });
const call = (s) => s.inbox.find((m) => m.kind === 'expedition' && !m.resolved);
const reportOf = (s) => s.inbox.find((m) => m.timeline?.expedition);

/** Send the first n crew after a goal and play days until they're back, answering any call with `answer` (null: leave it, and they fight it on their own). */
function trip(seed, goal, { n = 2, district = 'docks', answer = null } = {}) {
  let s = fresh(seed);
  const ids = s.crew.slice(0, n).map((o) => o.id);
  s = sendExpedition(s, { goal, district, crewIds: ids });
  const before = { cash: s.cash, crew: structuredClone(s.crew) };
  let calls = 0;
  for (let i = 0; i < GOALS[goal].days + 2 && expeditionsOut(s).length; i++) {
    s = advanceDay(s);
    if (call(s)) calls++;
    for (let m = answer && call(s); m; m = call(s)) s = resolveDecision(s, m.id, answer);
  }
  return { s, ids, before, calls };
}

const SLOTS = new Set(['who', 'other', 'contact', 'contactWhat', 'place', 'district', 'itemFull', 'item', 'cash', 'lead', 'leadShort', 'day']);
const allLines = (x) => (typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(allLines) : x && typeof x === 'object' ? Object.values(x).flatMap(allLines) : []);

test('trip snags that describe payment without injury cost cash, not an injury', () => {
  const payment = /\b(?:paid|pay(?:s|ing|ments?)?|fees?|charg(?:e[ds]?|ing)|repair(?:s|ed|ing)?|cost(?:s|ing)?)\b/i;
  // Don't use HURT itself to decide whether a payment line also describes an injury.
  const bodilyHarm = /\b(?:injur(?:y|ies|ed)|wound(?:s|ed)?|bleeding|(?:scrap(?:ed?|ing)|bruis(?:ed?|ing)|cut) (?:a|their) (?:arm|leg|hand|knuckle|shin|hip|wrist|finger|palm|ankle))\b/i;
  const misclassified = [];
  for (const [id, file] of Object.entries({ ...GOAL_LINES, ...DISTRICT_LINES })) {
    for (const line of allLines([file.snag, file.callbackContact?.snag, file.callbackPlace?.snag])) {
      if (payment.test(line) && !bodilyHarm.test(line) && HURT.test(line)) misclassified.push(`${id}: ${line}`);
    }
  }
  assert.deepEqual(misclassified, []);
});

test('the goal files name only the prompt\'s slots, and every district offered has people and places', () => {
  for (const [goal, file] of Object.entries(GOAL_LINES)) {
    const { goal: g, ...pools } = file;
    assert.equal(g, goal);
    for (const line of allLines(pools)) for (const [, slot] of line.matchAll(/\{(\w+)\}/g)) assert.ok(SLOTS.has(slot), `${goal}: {${slot}} in "${line}"`);
  }
  for (const d of EXPEDITION_DISTRICTS) assert.ok(DISTRICT_LINES[d]?.contacts?.length && DISTRICT_LINES[d]?.places?.length, d);
});

test('who can go: our own free runners, one to three, to a district with a file', () => {
  const s = fresh(1);
  const ids = s.crew.map((o) => o.id);
  assert.ok(canSend(s, 'weapon', 'docks', ids.slice(0, 3)).ok);
  assert.ok(!canSend(s, 'weapon', 'docks', ids.slice(0, EXPEDITION.maxCrew + 1)).ok);
  assert.ok(!canSend(s, 'weapon', 'docks', []).ok);
  assert.ok(!canSend(s, 'weapon', 'amberReach', ids.slice(0, 1)).ok, 'a locked district, no file yet');
  assert.ok(!canSend(s, 'heist', 'docks', ids.slice(0, 1)).ok);
  const sent = sendExpedition(s, { goal: 'cash', district: 'docks', crewIds: ids.slice(0, 2) });
  for (const id of ids.slice(0, 2)) assert.ok(!availability(sent, sent.crew.find((o) => o.id === id)).ok, 'away');
  assert.ok(!canSend(sent, 'cash', 'docks', ids.slice(0, 1)).ok, 'busy');
  assert.equal(sendExpedition(sent, { goal: 'cash', district: 'docks', crewIds: ids.slice(0, 1) }), sent, 'nothing changes');
  let two = sendExpedition(sent, { goal: 'weapon', district: 'docks', crewIds: ids.slice(2, 3) });
  assert.equal(expeditionsOut(two).length, EXPEDITION.maxOut);
  assert.ok(!canSend(two, 'recruit', 'docks', ids.slice(3, 4)).ok, `at most ${EXPEDITION.maxOut} out at once`);
  const odds = expeditionOdds(s, 'weapon', ids.slice(0, 2));
  assert.ok(odds.first.win > 0 && odds.last.win >= 0 && odds.reads.length === GOALS.weapon.stats.length);
  assert.equal(odds.fights.length, GOALS.weapon.fights.length);
});

test('three to five fights a journey, one every other day, each on its own map and against people who exist', () => {
  for (const [goal, g] of Object.entries(GOALS)) {
    assert.ok(g.fights.length >= 3 && g.fights.length <= 5, goal);
    g.fights.forEach((d, i) => assert.equal(d, 2 * (i + 1), `${goal}: every other day`));
    assert.equal(g.days, g.fights.at(-1) + 1, `${goal}: the last day is the way home`);
    for (const district of EXPEDITION_DISTRICTS) {
      const fights = planFights(fresh(3), { id: 'x1', goal, district });
      assert.equal(new Set(fights.map((f) => f.key)).size, fights.length);
      const maps = fights.map((f) => JSON.stringify(pickSite(district, f.key, `exp:${district}:${goal}`).shapes));
      assert.equal(new Set(maps).size, maps.length, `${goal}, ${district}: no map twice`);
      for (const f of fights) {
        assert.ok(ROAD_LINES.meet[f.force].length >= 5, `${f.force} has its lines`);
        for (const k of f.waves.flat()) assert.ok(ENEMIES[k], `${district}: ${k}`);
        assert.equal(foeCount(f, 1), foeCount(f) + 1);
        assert.equal(foeCount(f, -1), foeCount(f) - 1);
      }
      if (g.boss && ROAD.forces[fights.at(-1).force].boss) assert.ok(fights.at(-1).waves.flat().includes(ROAD.forces[fights.at(-1).force].boss));
    }
  }
});

test('left alone, a journey plays itself: every fight fought, nobody dead, and home with what the close says', () => {
  const seen = { met: 0, partial: 0, failed: 0 };
  let driven = 0;
  for (const goal of Object.keys(GOALS)) {
    for (let seed = 1; seed <= 8; seed++) {
      const { s, ids, calls } = trip(seed, goal, { n: seed % 2 ? 3 : 1, district: EXPEDITION_DISTRICTS[seed % 5] });
      const r = reportOf(s);
      assert.ok(r, `${goal} ${seed}: a report`);
      const out = r.timeline.expedition.outcome;
      seen[out]++;
      const days = r.timeline.days;
      assert.ok(days.every((d) => d.text && !d.text.includes('{') && !d.text.includes('undefined')), days.map((d) => d.text).join(' | '));
      const last = days.at(-1).day;
      assert.deepEqual([...new Set(days.map((d) => d.day))], Array.from({ length: last }, (_, i) => i + 1), `${goal} ${seed}: no day missing`);
      const won = days.filter((d) => d.word === 'Fight won').length;
      if (out === 'met') { assert.equal(won, GOALS[goal].fights.length); assert.equal(last, GOALS[goal].days); assert.equal(calls, won); }
      else if (days.some((d) => d.word === 'Driven off')) { driven++; assert.ok(won < GOALS[goal].fights.length); }
      assert.equal(s.memorial.length, 0, 'steady orders lose nobody');
      assert.equal(expeditionsOut(s).length, 0, 'back');
      assert.equal(s.activeMission, null);
      assert.ok(!call(s), 'no call left open');
      for (const id of ids) { const op = s.crew.find((o) => o.id === id); if (!op.condition.missing) assert.ok(op.condition.awayUntil <= s.day, 'home'); assert.ok((op.record?.fights ?? 0) > 0, 'on the fight record'); }
      const texts = r.timeline.outcome.map((o) => o.text).join(' ');
      if (out !== 'failed') {
        if (goal === 'weapon') assert.match(texts, /To the stash/);
        if (goal === 'cash') assert.match(texts, /Brought home ¥/);
        if (goal === 'recruit') assert.ok(s.recruits.some((x) => texts.includes(x.handle)), 'a lead in Crew › Leads');
      }
    }
  }
  assert.ok(seen.met && seen.failed && driven, JSON.stringify({ ...seen, driven }));
});

test('a weapon met is the prize piece the journey was after, named in the log', () => {
  for (let seed = 1; seed <= 30; seed++) {
    let s = fresh(seed);
    s = sendExpedition(s, { goal: 'weapon', district: 'docks', crewIds: s.crew.slice(0, 3).map((o) => o.id) });
    const prize = expeditionById(s, expeditionsOut(s)[0].id).prize.item;
    assert.ok(['custom', 'premium'].includes(prize.tier));
    for (let i = 0; i < 13 && expeditionsOut(s).length; i++) s = advanceDay(s);
    const r = reportOf(s);
    if (r.timeline.expedition.outcome !== 'met') continue;
    assert.ok(s.stash.some((i) => i.uid === prize.uid), 'the prize is in the stash');
    assert.ok(r.timeline.days.some((d) => d.text.includes(prize.name)), 'the log names it');
    return;
  }
  assert.fail('no weapon journey met in 30 seeds');
});

test('no pay from a client and no fame or standing; a day without a fight rolls no other dice', () => {
  let s = fresh(4);
  const ids = s.crew.slice(0, 2).map((o) => o.id);
  s = sendExpedition(s, { goal: 'weapon', district: 'docks', crewIds: ids });
  const fame = s.crew.map((o) => [o.fame, o.standing]);
  const rng = s.rngCounter;
  const plain = advanceDay(fresh(4));
  const withTrip = advanceDay(s);
  assert.equal(withTrip.rngCounter - rng, plain.rngCounter - fresh(4).rngCounter, 'day 1 moved no shared roll');
  const { s: end } = trip(4, 'cash', { answer: 'give' });
  for (const [i, op] of end.crew.entries()) if (fame[i]) assert.deepEqual([op.fame, op.standing], fame[i]);
});

/** A journey on its first fight's day, the call waiting. */
function toCall(seed, goal = 'cash', n = 3) {
  let s = fresh(seed);
  s = sendExpedition(s, { goal, district: 'docks', crewIds: s.crew.slice(0, n).map((o) => o.id) });
  s = advanceDay(advanceDay(s));
  assert.ok(call(s), 'day 2 is a fight');
  return s;
}
const only = (s) => s.expeditions.active[0];
const stash = (s) => s.stash?.length ?? 0;

test('the call never blocks: carry on, and they fight it on their own the next day', () => {
  const s = toCall(2);
  const m = call(s);
  assert.equal(m.blocking, false);
  assert.equal(m.payload.enemies, foeCount(nextFight(only(s)), only(s).edge), 'the card counts who comes');
  const t = advanceDay(s);
  assert.ok(t.inbox.find((x) => x.id === m.id).resolved);
  if (expeditionsOut(t).length) assert.equal(only(t).fights[0].done, true);
  assert.equal(t.activeMission, null);
});

test('a won fight and the journey carries on: the loot is in their bags, not yours, and wounds stay', () => {
  let s = toCall(2);
  const before = { cash: s.cash, stash: stash(s) };
  s = resolveDecision(s, call(s).id, 'fight');
  assert.ok(s.activeMission?.expedition, 'the fight is on screen');
  assert.ok(s.activeMission.battle.waves, 'their own people, in waves');
  s = closeMission(autoRun(s, 'steady'));
  assert.equal(expeditionsOut(s).length, 1, 'still out');
  assert.ok(only(s).haul.cash >= EXPEDITION.loot.cash[0]);
  assert.deepEqual({ cash: s.cash, stash: stash(s) }, before, 'nothing banked yet');
  assert.ok(!reportOf(s));
  s = advanceDay(s);
  for (const id of only(s).crewIds) assert.ok(s.crew.find((o) => o.id === id).condition.awayUntil > s.day, 'still away');
});

test('bringing them home, from the call or any day, keeps everything they carry and hurts nobody', () => {
  for (const how of ['give', 'pull']) {
    let s = toCall(2);
    s = resolveDecision(s, call(s).id, 'auto');
    if (how === 'give') s = advanceDay(advanceDay(s));
    const e = only(s);
    e.haul = { cash: 450, items: [{ uid: 'a', type: 'pistol', tier: 'standard' }, { uid: 'b', type: 'pistol', tier: 'standard' }, { uid: 'c', type: 'pistol', tier: 'standard' }] };
    const was = { cash: s.cash, stash: stash(s), hurt: s.crew.map((o) => o.condition.injury) };
    const t = how === 'give' ? resolveDecision(s, call(s).id, 'give') : pullOutExpedition(s, e.id);
    assert.equal(expeditionsOut(t).length, 0);
    assert.equal(t.cash - was.cash, 450, how);
    assert.equal(stash(t) - was.stash, 3);
    assert.deepEqual(t.crew.map((o) => o.condition.injury), was.hurt);
    assert.equal(reportOf(t).timeline.expedition.outcome, 'failed');
    for (const id of e.crewIds) assert.ok(t.crew.find((o) => o.id === id).condition.awayUntil <= t.day, 'home');
  }
});

test('driven off, they get home with half of it, and the report says what was left', () => {
  for (let seed = 1; seed <= 40; seed++) {
    let s = toCall(seed, 'weapon', 1);
    for (let i = 0; i < 12 && expeditionsOut(s).length; i++) {
      if (!call(s)) { s = advanceDay(s); continue; }
      only(s).haul = { cash: 400, items: ['a', 'b', 'c'].map((uid) => ({ uid, type: 'pistol', tier: 'standard' })) };
      const was = { cash: s.cash, stash: stash(s) };
      s = resolveDecision(s, call(s).id, 'auto');
      if (expeditionsOut(s).length) continue;
      const r = reportOf(s);
      if (r.timeline.expedition.outcome === 'failed') assert.equal(stash(s) - was.stash, 2, 'half, and the odd one');
      assert.equal(s.cash - was.cash, 200);
      assert.match(r.timeline.outcome.map((o) => o.text).join(' '), /Left behind when they were driven off: ¥200, a sidearm/);
      return;
    }
  }
  assert.fail('nobody was driven off in 40 seeds');
});

test('nobody fit for the next fight: they turn for home with all of it', () => {
  let s = toCall(2);
  s = resolveDecision(s, call(s).id, 'auto');
  s = advanceDay(s);
  only(s).haul.cash = 300;
  for (const id of only(s).crewIds) Object.assign(s.crew.find((o) => o.id === id).condition, { injury: 'serious', injuryDays: 9 });
  const cash = s.cash;
  s = advanceDay(s);
  assert.equal(expeditionsOut(s).length, 0);
  assert.equal(s.cash - cash, 300);
});

test('a v147 save with an expedition out and calling: the call closes and they bring the goal home', async () => {
  let s = toCall(2, 'cash', 2);
  const e = only(s);
  for (const k of ['fights', 'edge', 'haul']) delete e[k];
  Object.assign(e, { days: 4, endDay: e.startDay + 4, progress: 1 });
  call(s).blocking = true;
  s.version = 147;
  s = await importSave({ text: async () => JSON.stringify(s) });
  assert.equal(s.version, SAVE_VERSION);
  assert.ok(!call(s));
  assert.deepEqual(only(s).fights, []);
  for (let i = 0; i < 5 && expeditionsOut(s).length; i++) s = advanceDay(s);
  assert.equal(reportOf(s).timeline.expedition.outcome, 'met');
});

test('a v86 save upgrades with nobody out on an expedition', async () => {
  const s = fresh(8);
  s.version = 86;
  delete s.expeditions;
  const loaded = await importSave({ text: async () => JSON.stringify(s) });
  assert.equal(loaded.version, SAVE_VERSION);
  assert.deepEqual(loaded.expeditions, { active: [], seq: 0 });
});
