// Who a journey meets aboard the Lucky Tide, and what the water costs (core/shipPeople.js, data/shipPeople.js; 2026-12-31, drafts/PLAN-the-lucky-tide.md
// step 3). The promises: at most one a day; a crew left alone settles it and never pays unasked; the page keeps its word; deep water tires and never
// wounds; nobody dies in it; and a journey from before all this goes on as it was.
import { test } from 'node:test';
import { SPECIAL_ROOMS } from '../src/data/shipRooms.js';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { copyState } from '../src/core/copy.js';
import { sendExpedition, expeditionById } from '../src/core/expeditions.js';
import { answerShip, meetsFor, shipMeeting, wadeAhead, wetOn } from '../src/core/shipPeople.js';
import { BAY, chooseWay, foundOf, heightAt, shipCrossing, waterAt, wayOf } from '../src/core/luckyTide.js';
import { FAVOURS, SHIP_LINES, TOLL, WADE } from '../src/data/shipPeople.js';
import { GOALS, GOAL_ORDER } from '../src/data/expeditions.js';
import * as S from '../src/save/save.js';
import { boot } from './nav-harness.js';

const send = (seed, { goal = 'cash', tide = 'low', cash = 5000 } = {}) => { const s = createNewGame({ seed, startCrew: 'fresh' }); s.siltProgress = 'open'; s.cash = cash; return sendExpedition(s, { goal, district: 'silt', place: 'luckyTide', tide, crewIds: s.crew.slice(0, 3).map((o) => o.id) }); };
const trip = (s) => expeditionById(s, 'x1');
const quiet = (s) => { const x = copyState(s); for (const m of x.inbox) m.blocking = false; for (const f of trip(x).fights) delete f.replay; return x; }; // so the page opens with nothing to watch first
const next = (s) => { for (const m of s.inbox) m.blocking = false; return advanceDay(s); };
/** The evening before such a meeting, keeping to one deck where the ship lets them; null if the journey ends first. */
const eve = (s, kind, turn = 'on') => {
  for (; trip(s) && !trip(s).waiting; s = next(s)) {
    const at = shipCrossing(s, trip(s)); if (at && at.options.some((o) => o.id === turn) && at.chosen !== turn) s = chooseWay(s, 'x1', turn);
    if (shipMeeting(s, trip(s))?.kind === kind) return s;
  }
  return null;
};
/** The first few journeys with such an evening that `fits`. */
const evenings = (kind, opts, fits = () => true, want = 4) => { const out = []; for (let seed = 1; seed <= 60 && out.length < want; seed++) { const s = eve(send(seed, opts), kind, opts.turn); if (s && fits(shipMeeting(s, trip(s)))) out.push(s); } assert.equal(out.length, want, `${kind} ${JSON.stringify(opts)}`); return out; };
const fatigue = (s) => trip(s).crewIds.map((id) => s.crew.find((o) => o.id === id).condition.fatigue);

const ROOMS = Object.values(SPECIAL_ROOMS).map((r) => r.name); // a special room found that day has a line of its own (tests/shiprooms.test.js)

test('at most one a day: a toll at a small fight, a favour or a door on a day between, and never the day before the big fight', () => {
  const kinds = new Set();
  for (const goal of GOAL_ORDER) for (let seed = 1; seed <= 60; seed++) {
    const { fights } = GOALS[goal], last = fights.at(-1), meets = meetsFor(seed, 'x1', fights), list = Object.entries(meets);
    assert.equal(list.length, goal === 'cash' ? 2 : 3);
    for (const [day, kind] of list) { kinds.add(kind); assert.ok(Number(day) > 1 && Number(day) < last - 1); assert.equal(fights.includes(Number(day)), kind === 'toll'); }
    assert.equal(new Set(list.map((x) => x[1])).size, list.length);
  }
  assert.deepEqual([...kinds].sort(), ['door', 'favour', 'toll']);
  const s = createNewGame({ seed: 1, startCrew: 'fresh' }); assert.equal(trip(sendExpedition(s, { goal: 'cash', district: 'oldTown', place: 'nines', crewIds: [s.crew[0].id] })).meets, undefined);
});

test('wreckers: told to pay, they pay what was shown and nobody is hurt; left alone they fight; without the cash it can’t be picked', () => {
  for (const s of evenings('toll', {}, undefined, 6)) {
    const day = shipMeeting(s, trip(s)).day, told = answerShip(s, 'x1', 'pay'), paid = next(told), fight = (x) => trip(x).fights.find((f) => f.day === day);
    assert.equal(shipMeeting(told, trip(told)).chosen, 'pay');
    assert.equal(shipMeeting(answerShip(told, 'x1', 'pay'), trip(told)) && shipMeeting(answerShip(told, 'x1', 'pay'), trip(answerShip(told, 'x1', 'pay'))).chosen, null, 'said twice, it is left to them');
    assert.deepEqual(paid.cashToday.filter((x) => x.what === 'Paid to the wreckers').map((x) => x.amount), [-TOLL]);
    assert.ok(fight(paid).past === 'pay' && fight(paid).done && !fight(paid).replay); assert.equal(trip(paid).haul.cash, trip(s).haul.cash);
    for (const id of trip(s).crewIds) assert.equal(paid.crew.find((o) => o.id === id).condition.injury === s.crew.find((o) => o.id === id).condition.injury || s.crew.find((o) => o.id === id).condition.injury !== 'healthy', true);
    const left = next(s); assert.ok(fight(left).replay && !left.cashToday.some((x) => x.what === 'Paid to the wreckers'));
    const poor = copyState(s); poor.cash = TOLL - 1; assert.equal(answerShip(poor, 'x1', 'pay'), poor);
    const spent = copyState(told); spent.cash = 0; assert.ok(fight(next(spent)).replay, 'the cash went in the night, so they fight');
  }
});

test('a favour: on a dry deck one wrecker fewer comes, in the holds the tide is held back and wading stops costing them', () => {
  for (const s of evenings('favour', { tide: 'high' })) {
    const done = next(s); assert.equal(shipMeeting(s, trip(s)).wet, false);
    assert.equal(trip(done).edge, -1); assert.equal(trip(done).rise, undefined); assert.equal(trip(done).log.at(-1).word, 'A favour');
    assert.ok(!trip(next(answerShip(s, 'x1', 'on'))).log.some((l) => l.word === 'A favour'));
  }
  for (const s of evenings('favour', { goal: 'recruit' }, (m) => m.wet)) {
    const done = next(s), on = next(answerShip(s, 'x1', 'on'));
    assert.equal(trip(done).edge, 0); assert.equal(trip(done).rise, (trip(s).rise ?? 0) - 1);
    fatigue(done).forEach((f, i) => assert.ok(f < fatigue(on)[i]));
  }
});

test('a stuck door: in the holds, force it and the water gains or blow it up and one more comes; on a dry deck there is nothing to ask', () => {
  for (const s of evenings('door', {}, (m) => m.wet)) {
    assert.deepEqual(shipMeeting(s, trip(s)).choices.map((c) => c.id), ['force', 'blow']);
    const forced = next(s), blown = next(answerShip(s, 'x1', 'blow'));
    assert.equal(trip(forced).rise, 1); assert.equal(trip(forced).edge, 0);
    assert.equal(trip(blown).rise, undefined); assert.ok([0, 1, 2].includes(trip(blown).edge)); assert.equal(trip(blown).log.filter((l) => l.day === shipMeeting(s, trip(s)).day && !ROOMS.includes(l.word)).length, 2, 'the day goes on');
    fatigue(forced).forEach((f, i) => assert.equal(f - fatigue(blown)[i], WADE[2] - WADE[1]));
  }
  for (const s of evenings('door', { tide: 'high' })) {
    const m = shipMeeting(s, trip(s)); assert.deepEqual(m.choices.map((c) => c.id), ['force']);
    assert.equal(answerShip(s, 'x1', 'force'), s); assert.equal(answerShip(s, 'x1', 'blow'), s);
    const done = next(s); assert.ok(trip(done).rise === undefined && trip(done).edge === 0); assert.equal(trip(done).log.at(-1).word, 'A stuck door');
  }
});

test('wading costs what the page said the evening before, and only in the holds at low water', () => {
  let wet = 0, dry = 0;
  for (let seed = 1; seed <= 30; seed++) for (const tide of ['low', 'high']) {
    let s = send(seed, { goal: 'recruit', tide });
    for (; trip(s) && !trip(s).waiting; s = next(s)) {
      const stairs = shipCrossing(s, trip(s)); if (stairs && stairs.chosen !== 'on') s = chooseWay(s, 'x1', 'on'); // down in the holds, to have days of wading
      const day = s.day - trip(s).startDay + 1, ahead = wadeAhead(s, trip(s));
      assert.equal(ahead != null, wetOn(seed, trip(s), day, foundOf(s)));
      if (tide === 'high') { assert.equal(ahead, null); dry++; continue; }
      const m = shipMeeting(s, trip(s)); if (trip(s).fights.some((f) => f.day === day) || m || day >= trip(s).days) continue;
      const was = fatigue(s), after = next(s); if (!trip(after)) break;
      fatigue(after).forEach((f, i) => assert.equal(f, Math.max(0, was[i] - 8) + 5 + (ahead ?? 0))); wet += ahead ? 1 : 0;
    }
  }
  assert.ok(wet > 10 && dry > 10, `${wet} ${dry}`);
});

test('the water is drawn as the rules have it: higher once it has gained, lower while it is held back, and never over anybody’s head', () => {
  for (let x = BAY; x < 19 * BAY; x += 50) { assert.ok(waterAt('low', x, 1) <= waterAt('low', x)); assert.ok(waterAt('low', x, -1) >= waterAt('low', x)); }
  for (let seed = 1; seed <= 30; seed++) { const e = trip(send(seed)), { points, stops } = wayOf(seed, e, 6); for (let x = BAY; x <= stops.at(-1).to; x += 55) assert.ok(heightAt(points, x) - (waterAt('low', x, 1) + x * Math.tan(3 * Math.PI / 180)) < 112); }
});

test('whatever is said, nobody dies on the way, every small fight is got through, and no line has an odd slot', () => {
  const words = new Set();
  for (let seed = 1; seed <= 36; seed++) {
    let s = send(seed, { goal: GOAL_ORDER[seed % 3], tide: seed % 2 ? 'low' : 'high', cash: 300 * (seed % 4) }), log = [];
    while (trip(s)) { const m = shipMeeting(s, trip(s)); if (m) s = answerShip(s, 'x1', m.choices[(seed >> 1) % m.choices.length].id); const had = s.cash; s = next(s); if (s.cashToday.some((x) => x.what === 'Paid to the wreckers')) assert.ok(had >= TOLL); if (trip(s)) log = trip(s).log; }
    assert.equal(s.memorial.length, 0);
    for (const l of log) { assert.doesNotMatch(l.text, /[{}]|undefined|NaN/); if (l.word && !ROOMS.includes(l.word)) words.add(l.word); }
  }
  assert.deepEqual([...words].sort(), ['A favour', 'A stuck door', 'Paid']);
  for (const t of [...Object.values(FAVOURS.thanks), SHIP_LINES.letBy]) assert.ok(t.length <= 90, t);
});

test('a journey already aboard from before goes on without any of it', async () => {
  const old = send(3); old.version = 160; delete trip(old).meets;
  let s = await S.importSave({ text: async () => JSON.stringify(old) }); assert.equal(s.version, SAVE_VERSION);
  while (trip(s)) { assert.equal(shipMeeting(s, trip(s)), null); s = next(s); }
  assert.equal(s.memorial.length, 0);
});

test('on the page: who is in the way, what to do about it, what the water costs, and one more tap to leave it to them', async () => {
  const [s] = evenings('door', { goal: 'cash' }, (m) => m.wet, 1), app = await boot({ state: quiet(s) }); app.click('nav', 'jobs').click('jobs-tab', 'expeditions').click('journey-open', 'x1');
  assert.match(app.html(), /stuck door/); assert.match(app.html(), /10 fatigue/);
  const pressed = () => (app.html().match(/data-action="journey-meet"[^>]*aria-pressed="true"/g) ?? []).length;
  app.click('journey-meet', 'x1|blow'); assert.equal(pressed(), 1); app.click('journey-meet', 'x1|blow'); assert.equal(pressed(), 0);
  const [fought] = evenings('door', {}, (m) => m.wet, 1), seen = copyState(fought); for (const m of seen.inbox) m.blocking = false;
  assert.ok(trip(seen).fights.some((f) => f.replay && f.day === seen.day - trip(seen).startDay), 'a fight today');
  const after = await boot({ state: seen }); after.click('nav', 'jobs').click('jobs-tab', 'expeditions').click('journey-open', 'x1'); assert.match(after.html(), /journey-meet/, 'the choice is on the page once the fight has been watched');
  const [dry] = evenings('door', { tide: 'high' }, undefined, 1), page = await boot({ state: quiet(dry) }); page.click('nav', 'jobs').click('jobs-tab', 'expeditions').click('journey-open', 'x1');
  assert.match(page.html(), /stuck door/); assert.ok(!page.html().includes('journey-meet'));
});
