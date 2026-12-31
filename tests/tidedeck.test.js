// The Lucky Tide's open deck (data/tideDeck.js, ui/tiltTide.js), the wreckers who fight on it, and the message that says the ship is there (core/luckyTide.js shipAsks).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { expeditionOdds, planFights, sendExpedition, expeditionById } from '../src/core/expeditions.js';
import { shipAsks } from '../src/core/luckyTide.js';
import { DISTRICT_LINES } from '../src/core/advlog.js';
import { TIDE_DECK, DECK_COVER } from '../src/data/tideDeck.js';
import { NINES_YARD } from '../src/data/nines.js';
import { ENEMIES, ENEMY_HIT } from '../src/data/fights.js';
import { GOALS, ROAD } from '../src/data/expeditions.js';
import { pickSite } from '../src/data/sites.js';
import { kindWord, kindPlural, enemyName } from '../src/core/fighttext.js';
import { canTilt, sitePlanSvg } from '../src/ui/siteplan.js';
import { tiltTide } from '../src/ui/tiltTide.js';
import { foeParts, bigFoe } from '../src/ui/streetStage.js';
import { WEAR, GUNS } from '../src/ui/fightwear.js';
import { isHeavy } from '../src/ui/fightsides.js';
import { stageSpots, stageNeed } from '../src/core/fightmap.js';
import { FEET } from '../src/ui/tilt.js';

const ship = (seed) => { const s = createNewGame({ seed, startCrew: 'fresh' }); s.siltProgress = 'open'; return s; };

test('a big fight aboard is on the ship\'s own deck, and nobody else\'s is', () => {
  for (const goal of Object.keys(GOALS)) assert.equal(pickSite('silt', 'x1-4', `exp:silt:${goal}:luckyTide`), TIDE_DECK);
  assert.notEqual(pickSite('silt', 'x1-4', 'exp:silt:cash'), TIDE_DECK);
  assert.equal(pickSite('oldTown', 'x1-4', 'exp:oldTown:cash:nines'), NINES_YARD);
});

test('the deck has room for the fight, and everyone on it can be seen on the tilted map', () => {
  const spots = stageSpots(TIDE_DECK, 'target', stageNeed(3)), map = tiltTide(), g = TIDE_DECK.fight.ground;
  assert.ok(spots.crew.length >= 3 && spots.guards.length >= 6);
  assert.deepEqual(spots.entrances, TIDE_DECK.fight.entrances);
  for (const [i, q] of DECK_COVER.entries()) assert.ok(map.things.some((t) => t.kind === q.id && t.x === q.x && t.y === q.y && t.w === q.w && t.h === q.h), `${q.id} ${i}`);
  for (const q of DECK_COVER) assert.ok(q.x >= g.x && q.y >= g.y && q.x + q.w <= g.x + g.w && q.y + q.h <= g.y + g.h, q.id);
  for (const { at: [x, y] } of [...spots.crew, ...spots.guards]) {
    assert.ok(x > g.x && x < g.x + g.w && y > g.y && y < g.y + g.h, `${x},${y} is on the deck`);
    const feet = y + FEET, front = map.things.filter((q) => !q.fades && q.base > feet); let seen = 0, all = 0;
    for (let dx = -3; dx <= 3; dx += 1.5) for (let dy = 1; dy <= 14; dy++) { all++; if (!front.some((q) => x + dx > q.x && x + dx < q.x + q.w && feet - dy > q.top && feet - dy < q.base)) seen++; }
    assert.ok(seen / all >= 0.25, `${x},${y} shows ${seen} of ${all}`);
  }
});

test('both looks draw it the same way every time, at night and in the rain too', () => {
  assert.ok(canTilt(TIDE_DECK));
  for (const mood of [undefined, 'night', 'rain']) for (const tilt of [false, true]) {
    const draw = () => sitePlanSvg({ site: TIDE_DECK, mood, tilt, district: 'silt' }).replace(/mood\d+-/g, 'mood-'), svg = draw(); // the flat map's weather numbers its gradients as it goes
    assert.match(svg, /STAIRS/); assert.doesNotMatch(svg, /undefined|NaN/);
    assert.equal(draw(), svg);
  }
  for (const l of TIDE_DECK.labels) assert.ok(l.x >= 0 && l.x + l.text.length * 5 <= 360 && l.y > 0 && l.y < 240, l.text);
});

test('the wreckers have rules, a name, a look and a tool of their own', () => {
  const f = ROAD.forces.wreckers;
  for (const k of [f.grunt, f.lead, f.boss]) {
    assert.ok(ENEMIES[k] && ENEMY_HIT[k] && WEAR[k] && GUNS[k], k);
    assert.ok(kindWord(k) && !kindWord(k).includes('.'), k); assert.doesNotMatch(foeParts(k, 3, 1).art, /undefined|NaN/);
  }
  assert.equal(new Set([f.grunt, f.lead, f.boss]).size, 3);
  assert.ok(ENEMIES[f.boss].foeTags.includes('boss') && isHeavy(f.boss));
  assert.match(enemyName(f.boss, 0), /^the /, 'the boss has no number');
  assert.ok(kindPlural(f.grunt) !== kindWord(f.grunt));
  for (const k of ['breaker', 'redPole', 'whiteFan']) assert.ok(bigFoe(k), `${k} stands over the rest`);
  for (const k of ['cutter', 'enforcer', 'juggernaut', 'policeGunDrone']) assert.ok(!bigFoe(k), k);
  for (const [name, side] of Object.entries(ROAD.forces)) if (name !== 'wreckers') for (const k of Object.values(side)) assert.ok(![f.grunt, f.lead, f.boss].includes(k), `${name} has no wreckers`);
});

test('the wreckers\' boss comes last in the big fight, and it is harder than the one in the Nines', () => {
  let tide = 0, nines = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const s = ship(seed), ids = s.crew.slice(0, 3).map((o) => o.id), last = planFights(s, { id: 'x1', goal: 'cash', district: 'silt', place: 'luckyTide', size: 3 }).at(-1);
    assert.equal(last.waves.flat().filter((k) => k === 'breaker').length, 1);
    assert.ok(last.waves.at(-1).includes('breaker'));
    tide += expeditionOdds(s, 'cash', ids, 'silt', 'luckyTide').last.win; nines += expeditionOdds(s, 'cash', ids, 'oldTown', 'nines').last.win;
  }
  assert.ok(tide < nines && tide > 0, `${tide} to ${nines}`);
});

test('somebody aboard asks for help once, the day the ship can be reached, and nothing waits on it', () => {
  const asks = (s) => s.inbox.filter((m) => m.kind === 'ship');
  let s = createNewGame({ seed: 4, startCrew: 'fresh' });
  s = advanceDay(s); assert.equal(asks(s).length, 0, 'not before the Silt\'s story is done');
  s.siltProgress = 'open';
  for (let i = 0; i < 3; i++) { for (const m of s.inbox) m.blocking = false; s = advanceDay(s); assert.equal(asks(s).length, 1); }
  assert.equal(asks(s)[0].blocking, false);
  const been = ship(4); been.luckyTide.found['3,1'] = 'x1|2'; shipAsks(been, true);
  assert.equal(asks(been).length, 0, 'not to someone who has been aboard');
  const old = ship(4); delete old.luckyTide.asked; shipAsks(old, true);
  assert.equal(asks(old).length, 1, 'a save from before the message gets it');
});

test('the call before the big fight is about the wreckers on the deck, whatever they came for', () => {
  let calls = 0;
  for (const goal of Object.keys(GOALS)) for (let seed = 1; seed <= 3; seed++) {
    let s = ship(seed); s.cash = 9000;
    s = sendExpedition(s, { goal, district: 'silt', place: 'luckyTide', crewIds: s.crew.slice(0, 3).map((o) => o.id) });
    while (expeditionById(s, 'x1') && !expeditionById(s, 'x1').waiting) s = advanceDay(s);
    const e = expeditionById(s, 'x1'); if (!e) continue;
    const said = e.log.at(-1).text; calls++;
    assert.ok(DISTRICT_LINES.luckyTide.call.some((l) => said.startsWith(l.split('{who}')[0])), said);
    assert.doesNotMatch(said, /[{}]/);
  }
  assert.ok(calls > 6, `${calls} calls`);
});
