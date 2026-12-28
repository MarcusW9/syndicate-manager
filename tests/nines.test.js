// The Nines (data/nines.js, data/expeditions.js EXPEDITION_PLACES; 2026-12-27, drafts/PLAN-the-nines.md step 1): a place a journey can go to by
// name. The promises: the Silver Fan and its White Paper Fan are in the big fight whatever the goal, on the yard's own map and nowhere else; the
// small fights stay on Old Town's streets; what comes home is worth more; the picture of the yard agrees with the rules' map; nobody dies on
// steady orders; and a journey to a district is as it was.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { resolveDecision } from '../src/core/decisions.js';
import { sendExpedition, canSend, expeditionsOut, expeditionOdds, planFights } from '../src/core/expeditions.js';
import { GOALS, EXPEDITION, EXPEDITION_PLACES } from '../src/data/expeditions.js';
import { templateById } from '../src/core/jobs.js';
import { pickSite } from '../src/data/sites.js';
import { NINES_YARD, YARD } from '../src/data/nines.js';
import { stageSpots, stageNeed } from '../src/core/fightmap.js';
import { tiltNines } from '../src/ui/tiltNines.js';
import { FEET } from '../src/ui/tilt.js';
import { sitePlanSvg, canTilt } from '../src/ui/siteplan.js';

// The Silver Fan is pushing back: a journey can go there only then (core/nines.js, 2026-12-28; tests/nineswatch.test.js holds when that is).
const fresh = (seed) => { const s = createNewGame({ seed, startCrew: 'fresh' }); s.nines.trouble = { until: 7 }; return s; };
const THERE = { district: 'oldTown', place: 'nines' };
const call = (s) => s.inbox.find((m) => m.kind === 'expedition' && !m.resolved);

test('the big fight is the Silver Fan with its boss, in the yard; the small ones are on the street', () => {
  for (const [goal, g] of Object.entries(GOALS)) for (let seed = 1; seed <= 8; seed++) {
    const fights = planFights(fresh(seed), { id: `x${seed}`, goal, ...THERE });
    const last = fights.at(-1);
    assert.equal(fights.length, g.fights.length);
    assert.equal(last.force, 'silverFan');
    assert.equal(last.waves.flat().filter((k) => k === 'whiteFan').length, 1, goal);
    assert.ok(fights.slice(0, -1).every((f) => !f.waves.flat().includes('whiteFan')));
    for (const f of fights) assert.equal(pickSite('oldTown', f.key, `exp:oldTown:${goal}${f.last ? ':nines' : ''}`) === NINES_YARD, f.last);
  }
});

test('only a place that stands in the district can be picked', () => {
  const s = fresh(1), ids = s.crew.slice(0, 2).map((o) => o.id);
  assert.ok(canSend(s, 'cash', 'oldTown', ids, 'nines').ok);
  assert.ok(!canSend(s, 'cash', 'docks', ids, 'nines').ok);
  assert.ok(!canSend(s, 'cash', 'oldTown', ids, 'nowhere').ok);
});

test('a journey to a district is as it was: no place, the same sum and the same fights', () => {
  const s = fresh(3), crewIds = s.crew.slice(0, 2).map((o) => o.id);
  const plain = sendExpedition(s, { goal: 'cash', district: 'oldTown', crewIds }).expeditions.active[0], there = sendExpedition(s, { goal: 'cash', ...THERE, crewIds }).expeditions.active[0];
  assert.ok(!('place' in plain));
  assert.equal(plain.prize.cash, EXPEDITION.cashPerPersonDay * GOALS.cash.days * 2);
  assert.equal(there.prize.cash, plain.prize.cash * EXPEDITION_PLACES.nines.cash);
  assert.equal(there.place, 'nines');
});

test('watched, the fight is on the yard; left to them, it plays to its end; on steady orders nobody dies', () => {
  let met = 0;
  for (let seed = 1; seed <= 24; seed++) {
    const goal = Object.keys(GOALS)[seed % 3];
    let s = fresh(seed);
    s = sendExpedition(s, { goal, ...THERE, crewIds: s.crew.slice(0, 3).map((o) => o.id) });
    for (let i = 0; i < GOALS[goal].days + 2 && expeditionsOut(s).length; i++) {
      s = advanceDay(s);
      const m = call(s);
      if (!m) continue;
      const seen = resolveDecision(s, m.id, 'fight').activeMission;
      assert.equal(seen.templateId, `exp:oldTown:${goal}:nines`);
      assert.ok(templateById(seen.templateId)?.expedition);
      assert.equal(pickSite('oldTown', seen.jobId, seen.templateId), NINES_YARD);
      s = resolveDecision(s, m.id, 'auto');
    }
    assert.equal(expeditionsOut(s).length, 0);
    assert.equal(s.memorial.length, 0, `seed ${seed}: nobody dies`);
    const r = s.inbox.find((m) => m.timeline?.expedition);
    assert.equal(r.timeline.expedition.place, 'nines');
    assert.match(r.subject, /the Nines/);
    if (r.timeline.expedition.outcome === 'met') met++;
  }
  assert.ok(met > 0 && met < 24, `${met} of 24`);
});

test('the plan reads the fight it would send them to', () => {
  const s = fresh(2), ids = s.crew.slice(0, 3).map((o) => o.id);
  const odds = expeditionOdds(s, 'cash', ids, 'oldTown', 'nines');
  assert.ok(odds.last.win >= 0 && odds.last.risk);
  assert.ok(odds.fights.at(-1).waves.flat().includes('whiteFan'));
});

test('the yard has room for the fight, and everyone in it can be seen on the tilted map', () => {
  const spots = stageSpots(NINES_YARD, 'target', stageNeed(3)), map = tiltNines();
  assert.ok(spots.crew.length >= 3 && spots.guards.length >= 6);
  assert.deepEqual(spots.entrances, NINES_YARD.fight.entrances);
  assert.equal(map.things.length, YARD.length);
  for (const [i, q] of YARD.entries()) assert.ok(map.things.some((t) => t.kind === q.id && t.x === q.x && t.y === q.y && t.w === q.w && t.h === q.h), `${q.id} ${i}`);
  const g = NINES_YARD.fight.ground;
  for (const { at: [x, y] } of [...spots.crew, ...spots.guards]) {
    assert.ok(x > g.x && x < g.x + g.w && y > g.y && y < g.y + g.h, `${x},${y} is in the yard`);
    const feet = y + FEET, front = map.things.filter((q) => !q.fades && q.base > feet); let seen = 0, all = 0;
    for (let dx = -3; dx <= 3; dx += 1.5) for (let dy = 1; dy <= 14; dy++) { all++; if (!front.some((q) => x + dx > q.x && x + dx < q.x + q.w && feet - dy > q.top && feet - dy < q.base)) seen++; }
    assert.ok(seen / all >= 0.25, `${x},${y} shows ${seen} of ${all}`);
  }
});

test('both looks draw it, the same way every time', () => {
  assert.ok(canTilt(NINES_YARD));
  for (const tilt of [false, true]) {
    const svg = sitePlanSvg({ site: NINES_YARD, tilt });
    assert.match(svg, /SHRINE/); assert.doesNotMatch(svg, /undefined|NaN/);
    assert.equal(sitePlanSvg({ site: NINES_YARD, tilt }), svg);
  }
});

test('at night and in the rain it still draws, and its labels stay on the map', () => {
  for (const mood of ['night', 'rain']) for (const tilt of [false, true]) assert.doesNotMatch(sitePlanSvg({ site: NINES_YARD, mood, tilt, district: 'oldTown' }), /undefined|NaN/, `${mood} ${tilt}`);
  for (const l of NINES_YARD.labels) assert.ok(l.x >= 0 && l.x + l.text.length * 5 <= 360 && l.y > 0 && l.y < 240, l.text);
  for (const q of NINES_YARD.shapes.filter((r) => r.t === 'rect')) assert.ok(q.x >= 0 && q.y >= 0 && q.x + q.w <= 360 && q.y + q.h <= 240, q.cls);
});
