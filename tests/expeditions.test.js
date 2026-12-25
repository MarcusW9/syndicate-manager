// Journeys (core/expeditions.js; owner, 2026-12-24, drafts/PROPOSAL-journeys.md; expeditions until save v148). The promises: a crew sent
// has three to five fights ahead of it, one every other day, settled when it leaves, each on a map of its own; the small ones happen on the
// day with nothing to answer, and cost wounds at most, never the journey or a life (owner, 2026-12-25); the call before the big one, the
// last, never blocks, and left alone they fight it the next day; what they pick up is the tong's when they get home, all of it if you bring
// them back and half if the big fight beats them; the goal is behind the big fight and nowhere else; cautious and steady orders lose nobody; no pay, no fame; the days between fights roll no other dice; and older saves upgrade.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { resolveDecision } from '../src/core/decisions.js';
import { availability } from '../src/core/crew.js';
import { sendExpedition, canSend, expeditionsOut, expeditionOdds, pullOutExpedition, expeditionById, nextFight, planFights, foeCount, HURT } from '../src/core/expeditions.js';
import { GOALS, EXPEDITION, EXPEDITION_DISTRICTS } from '../src/data/expeditions.js';
import { GOAL_LINES, DISTRICT_LINES, markDays } from '../src/core/advlog.js';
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
  assert.ok(odds.last.win >= 0 && odds.last.risk && odds.reads.length === GOALS.weapon.stats.length);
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
  const seen = { met: 0, failed: 0 };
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
      const through = days.filter((d) => d.word === 'Got through').length;
      if (out === 'met') { assert.equal(won + through, GOALS[goal].fights.length); assert.equal(last, GOALS[goal].days); assert.equal(calls, 1, 'only the big fight calls'); }
      else if (days.some((d) => d.word === 'Driven off')) { driven++; assert.equal(won + through, GOALS[goal].fights.length - 1, 'only the big fight drives them off'); }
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
  const known = (o) => [o.fame ?? 'unknown', o.standing ?? 0]; // the week's end writes the empty ones in
  const fame = s.crew.map(known);
  const rng = s.rngCounter;
  const plain = advanceDay(fresh(4));
  const withTrip = advanceDay(s);
  assert.equal(withTrip.rngCounter - rng, plain.rngCounter - fresh(4).rngCounter, 'day 1 moved no shared roll');
  const { s: end } = trip(4, 'cash', { answer: 'give' });
  for (const [i, op] of end.crew.entries()) if (fame[i]) assert.deepEqual(known(op), fame[i]);
});

/** A journey on the big fight's day, the call waiting. */
function toCall(seed, goal = 'cash', n = 3) {
  let s = fresh(seed);
  s = sendExpedition(s, { goal, district: 'docks', crewIds: s.crew.slice(0, n).map((o) => o.id) });
  for (let i = 0; i < GOALS[goal].fights.at(-1); i++) { assert.ok(!call(s), 'a small fight asks nothing'); s = advanceDay(s); }
  assert.ok(call(s), 'the big fight calls');
  return s;
}
const only = (s) => s.expeditions.active[0];
const stash = (s) => s.stash?.length ?? 0;

test('a small fight happens on its day, is on the record, and leaves what happened for the street', () => {
  for (let seed = 1; seed <= 12; seed++) {
    let s = fresh(seed);
    s = sendExpedition(s, { goal: 'weapon', district: EXPEDITION_DISTRICTS[seed % 5], crewIds: s.crew.slice(0, 3).map((o) => o.id) });
    s = advanceDay(advanceDay(s));
    const e = only(s); const [f] = e.fights;
    assert.equal(e.waiting, false);
    assert.equal(s.activeMission, null);
    assert.equal(f.done, true);
    assert.ok(s.inbox.some((m) => m.kind === 'journey-fight' && m.read), 'told as news, not asked');
    const { crew, foes, rounds } = f.replay;
    assert.deepEqual(crew, e.crewIds);
    assert.ok(foes.length >= 2 && foes.length <= foeCount(f, 1), 'who came is who was planned, give or take the day before');
    assert.ok(foes.every(([kind, round]) => ENEMIES[kind] && round >= 1 && round <= rounds.length + 1));
    const gone = new Set(); const down = new Set();
    for (const [who, a, b, how] of rounds.flat()) {
      if (who === 'c') { assert.ok(crew[a] && foes[b] && !gone.has(b), 'nobody shoots someone who has gone'); if (how === 2) gone.add(b); }
      if (who === 'e') { assert.ok(foes[a] && crew[b]); if (how === 2) down.add(b); }
      if (who === 'o' || who === 'f') gone.add(a);
      if (who === 'd') down.add(a);
      if (who === 'u') down.delete(a);
    }
    if (!f.through) assert.equal(gone.size, foes.length, 'won: every one of them went down or ran');
    for (const [i, id] of crew.entries()) if (down.has(i)) assert.notEqual(s.crew.find((o) => o.id === id).condition.injury, 'healthy', 'whoever went down is hurt');
    assert.ok(JSON.stringify(f.replay).length < 2500, 'small enough to save');
  }
});

test('a small fight never ends a journey, a life, or everyone\'s fight', () => {
  let through = 0; let hurt = 0;
  for (let seed = 1; seed <= 40; seed++) {
    let s = fresh(seed);
    s = sendExpedition(s, { goal: 'weapon', district: EXPEDITION_DISTRICTS[seed % 5], crewIds: s.crew.slice(0, 1 + (seed % 3)).map((o) => o.id) });
    for (let d = 1; d < GOALS.weapon.fights.at(-1); d++) {
      s = advanceDay(s);
      const e = only(s);
      assert.ok(e, `seed ${seed}: still out on day ${d}`);
      assert.equal(s.memorial.length, 0);
      const f = e.fights.find((x) => x.day === d);
      if (!f) { if (e.log.at(-1).tone === 'warn') break; continue; } // a snag's own wound is another matter
      assert.ok(e.crewIds.some((id) => ['healthy', 'light'].includes(s.crew.find((o) => o.id === id).condition.injury)), 'someone can go on');
      if (f.through) { through++; assert.match(markDays(e.log, 'trip').at(-1).word, /Got through/); }
      if (e.crewIds.some((id) => s.crew.find((o) => o.id === id).condition.injury !== 'healthy')) hurt++;
    }
  }
  assert.ok(through && hurt, JSON.stringify({ through, hurt }));
});

test('the call never blocks: carry on, and they fight the big one on their own the next day', () => {
  const s = toCall(2);
  const m = call(s);
  assert.equal(m.blocking, false);
  assert.equal(m.payload.enemies, foeCount(nextFight(only(s)), only(s).edge), 'the card counts who comes');
  const t = advanceDay(s);
  assert.ok(t.inbox.find((x) => x.id === m.id).resolved);
  assert.equal(expeditionsOut(t).length, 0, 'and that was the day home');
  assert.equal(t.activeMission, null);
});

test('the big fight won: the loot is in their bags, not yours, until they are home with the goal', () => {
  for (let seed = 1; seed <= 20; seed++) {
    let s = toCall(seed);
    const before = { cash: s.cash, stash: stash(s) };
    s = resolveDecision(s, call(s).id, 'fight');
    assert.ok(s.activeMission?.expedition, 'the fight is on screen');
    assert.ok(s.activeMission.battle.waves, 'their own people, in waves');
    s = closeMission(autoRun(s, 'steady'));
    if (!expeditionsOut(s).length) continue;
    assert.ok(only(s).haul.cash >= EXPEDITION.loot.cash[0]);
    assert.deepEqual({ cash: s.cash, stash: stash(s) }, before, 'nothing banked yet');
    assert.ok(!reportOf(s));
    for (const id of only(s).crewIds) assert.ok(s.crew.find((o) => o.id === id).condition.awayUntil > s.day, 'still away');
    s = advanceDay(s);
    assert.equal(reportOf(s).timeline.expedition.outcome, 'met');
    return;
  }
  assert.fail('no big fight won in 20 seeds');
});

const three = () => ['a', 'b', 'c'].map((uid) => ({ uid, type: 'pistol', tier: 'standard' }));

test('bringing them home, from the call or any day, keeps everything they carry, hurts nobody and leaves the goal behind', () => {
  for (const how of ['give', 'pull']) {
    let s = how === 'give' ? toCall(2) : advanceDay(advanceDay(sendExpedition(fresh(2), { goal: 'cash', district: 'docks', crewIds: fresh(2).crew.slice(0, 3).map((o) => o.id) })));
    const e = only(s);
    e.haul = { cash: 450, items: three() };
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

test('beaten in the big fight, they get home with half of it and not the goal, and the report says what was left', () => {
  for (let seed = 1; seed <= 40; seed++) {
    let s = toCall(seed, 'weapon', 1);
    only(s).haul = { cash: 400, items: three() };
    const was = { cash: s.cash, stash: stash(s) };
    s = resolveDecision(s, call(s).id, 'auto');
    if (expeditionsOut(s).length) continue;
    const r = reportOf(s);
    assert.equal(r.timeline.expedition.outcome, 'failed');
    assert.equal(stash(s) - was.stash, 2, 'half, and the odd one');
    assert.equal(s.cash - was.cash, 200);
    assert.match(r.timeline.outcome.map((o) => o.text).join(' '), /Left behind when they were driven off: ¥200, a sidearm/);
    return;
  }
  assert.fail('nobody was driven off in 40 seeds');
});

test('nobody fit for the next fight: they turn for home with all of it', () => {
  let s = fresh(2);
  s = sendExpedition(s, { goal: 'cash', district: 'docks', crewIds: s.crew.slice(0, 3).map((o) => o.id) });
  s = advanceDay(s);
  only(s).haul.cash = 300;
  for (const id of only(s).crewIds) Object.assign(s.crew.find((o) => o.id === id).condition, { injury: 'serious', injuryDays: 9 });
  const cash = s.cash;
  s = advanceDay(s);
  assert.equal(expeditionsOut(s).length, 0);
  assert.equal(s.cash - cash, 300);
});

test('a v148 save calling on a small fight: the call closes, they fight it the next day, and the big one still calls', async () => {
  let s = fresh(2);
  s = sendExpedition(s, { goal: 'cash', district: 'docks', crewIds: s.crew.slice(0, 3).map((o) => o.id) });
  s = advanceDay(s);
  s.day += 1;
  only(s).waiting = true;
  only(s).log.push({ day: 2, tone: 'bad', text: 'Someone is in the way.' });
  s.inbox.unshift({ id: 'exp-call-x1-2', type: 'job', day: s.day, kind: 'expedition', subject: 'Fight 1 of 3', body: '', options: [], payload: { expeditionId: 'x1', enemies: 3 }, blocking: false, resolved: false, read: false });
  s.version = 148;
  s = await importSave({ text: async () => JSON.stringify(s) });
  assert.equal(s.version, SAVE_VERSION);
  assert.ok(!call(s));
  s = advanceDay(s);
  assert.equal(only(s).fights[0].done, true);
  for (let i = 0; i < 4 && !call(s); i++) s = advanceDay(s);
  assert.ok(call(s), 'the big fight');
});

test('a v147 save with an expedition out and calling: the call closes and they bring the goal home', async () => {
  let s = fresh(2);
  s = sendExpedition(s, { goal: 'cash', district: 'docks', crewIds: s.crew.slice(0, 2).map((o) => o.id) });
  s = advanceDay(s);
  only(s).waiting = true;
  s.inbox.unshift({ id: 'exp-call-old', type: 'job', day: s.day, kind: 'expedition', subject: 'It went wrong', body: '', options: [], payload: { expeditionId: 'x1' }, blocking: false, resolved: false, read: false });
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
