// Recruiting rules. Run with: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { generateRecruit, takenHandles, freeHandlesOf, handlePool, hire, haggle, canHire, signingFee, expandSafehouse, nextExpansion, STARTING_ROSTER_CAP } from '../src/core/recruits.js';
import { validateRecruit } from '../src/core/validate.js';
import { HANDLES, HANDLE_PREFIXES } from '../src/data/recruitPools.js';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { importSave } = await import('../src/save/save.js');

const batch = (n, seed = 1) => { const s = createNewGame({ seed }); return Array.from({ length: n }, () => generateRecruit(s)); };

test('every generated recruit is valid and 18+ (5,000 recruits)', () => {
  for (const r of batch(5000)) assert.deepEqual(validateRecruit(r), []);
});

test('cast leans Hong Kong Chinese but stays multicultural', () => {
  const rs = batch(2000, 3);
  const hk = rs.filter((r) => r.culture === 'hk').length / rs.length;
  assert.ok(hk > 0.5 && hk < 0.72, `HK share ${hk}`);
  assert.ok(new Set(rs.map((r) => r.culture)).size >= 5, 'at least 5 cultures appear');
});

// Rookie leads work for half of market price (ECONOMY.rookieLeadWage, owner 2026-10-29; was 400-650).
test('recruit wages follow market price by quality (rookie 200-350 at half price, pro 500-900, veteran 650-1150)', () => {
  const bands = { rookie: [200, 350], pro: [500, 900], veteran: [650, 1150] };
  for (const r of batch(2000, 5)) {
    const [lo, hi] = bands[r.quality];
    assert.ok(r.wage >= lo && r.wage <= hi, `${r.quality} ${r.wage}`);
  }
});

test('generation is deterministic for a seed', () => {
  assert.deepEqual(batch(5, 11).map((r) => r.name), batch(5, 11).map((r) => r.name));
});

test('a scout lead arrives every Wednesday and goes cold after a week', () => {
  let s = createNewGame({ seed: 2 });
  s = advanceDay(advanceDay(s)); // Mon -> Wed
  assert.equal(s.recruits.length, 1);
  assert.equal(s.inbox[0].type, 'scout');
  const id = s.recruits[0].id;
  for (let i = 0; i < 8; i++) s = advanceDay(s);
  assert.ok(!s.recruits.some((r) => r.id === id), 'old lead expired');
});

test('short-handed crews get two leads a week', () => {
  let s = createNewGame({ seed: 4 });
  s.crew = s.crew.slice(0, 3);
  s = advanceDay(advanceDay(s));
  assert.equal(s.recruits.length, 2);
});

test('hiring charges the signing fee and adds the operative', () => {
  let s = createNewGame({ seed: 6 });
  s.recruits = [generateRecruit(s)];
  const r = s.recruits[0];
  const cash = s.cash;
  s = hire(s, r.id);
  assert.equal(s.crew.length, 6);
  assert.equal(s.cash, cash - signingFee(r));
  assert.equal(s.recruits.length, 0);
  assert.equal(s.crew.at(-1).condition.injury, 'healthy');
});

test('the roster cap blocks hiring until the safehouse is expanded', () => {
  let s = createNewGame({ seed: 8 });
  s.cash = 100000;
  while (s.crew.length < STARTING_ROSTER_CAP) { s.recruits = [generateRecruit(s)]; s = hire(s, s.recruits[0].id); }
  s.recruits = [generateRecruit(s)];
  assert.equal(canHire(s, s.recruits[0]).ok, false);
  const before = hire(s, s.recruits[0].id);
  assert.equal(before.crew.length, STARTING_ROSTER_CAP, 'hire refused when full');
  const rent = s.rent;
  const cash = s.cash;
  const cost = nextExpansion(s).cost;
  s = expandSafehouse(s);
  assert.equal(s.rosterCap, STARTING_ROSTER_CAP + 2);
  assert.equal(s.rent, rent + 1000);
  assert.equal(s.cash, cash - cost);
  assert.ok(nextExpansion(s).cost > cost, 'each expansion costs more'); // the home hall's parts: the flat ¥20,000, then the yard ¥30,000 (2026-11-07)
  assert.equal(nextExpansion(s).cost, 30000);
  assert.equal(canHire(s, s.recruits[0]).ok, true);
});

test('you cannot hire without the cash for the signing fee', () => {
  const s = createNewGame({ seed: 10 });
  s.recruits = [generateRecruit(s)];
  s.cash = signingFee(s.recruits[0]) - 1;
  assert.equal(hire(s, s.recruits[0].id), s, 'state unchanged');
});

test('haggling works once and never raises the wage', () => {
  for (let seed = 1; seed <= 200; seed++) {
    let s = createNewGame({ seed });
    s.recruits = [generateRecruit(s)];
    const wage = s.recruits[0].wage;
    s = haggle(s, s.recruits[0].id);
    assert.ok(s.recruits[0].wage <= wage);
    assert.equal(haggle(s, s.recruits[0].id), s, 'second haggle does nothing');
  }
});

test('a v2 save upgrades to v3 with recruiting fields', async () => {
  const v2 = createNewGame({ seed: 12 });
  delete v2.recruits; delete v2.recruitSeq; delete v2.rosterCap; delete v2.safehouseLevel;
  v2.version = 2;
  const loaded = await importSave({ text: async () => JSON.stringify(v2) });
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.rosterCap, STARTING_ROSTER_CAP);
  assert.deepEqual(loaded.recruits, []);
});

test('rookies (18-24) only get backstories written for someone young; no real or retired names', async () => {
  const { ORIGINS, BACKGROUNDS } = await import('../src/data/recruitPools.js');
  const backgrounds = Object.values(BACKGROUNDS).flatMap((b) => b.origins); // a monk's Cloud Stair lines replace the role's (2026-12-01)
  const young = new Set([...Object.values(ORIGINS).flat(), ...backgrounds].filter((o) => o.young).map((o) => o.text));
  for (const role of Object.keys(ORIGINS)) assert.ok(ORIGINS[role].filter((o) => o.young && o.tier === 'common').length >= 4, `${role}: enough young lines`);
  for (let seed = 1; seed <= 100; seed++) {
    const s = createNewGame({ seed, startCrew: 'fresh' });
    for (const op of s.crew) {
      const matches = [...young].some((t) => new RegExp('^' + t.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace('\\{district\\}', '.+').replace('{district}', '.+') + '$').test(op.origin));
      assert.ok(matches, `seed ${seed}: ${op.handle} (${op.age}) got "${op.origin}"`);
    }
  }
  for (const o of [...Object.values(ORIGINS).flat(), ...backgrounds]) assert.doesNotMatch(o.text, /triad|Star Ferry|Kowloon/i, o.text);
});

// 2026-11-30 (save v94): every new runner carries all 18 stats; only the old eight set the wage for now.
test('a new recruit has all 18 stats, and the ten new ones leave the wage alone', async () => {
  const { STAT_LINE } = await import('../src/data/stats.js');
  const { marketWage } = await import('../src/core/pricing.js');
  const s = createNewGame({ seed: 18 });
  const r = generateRecruit(s, { role: 'muscle' });
  for (const k of STAT_LINE) assert.ok(r.stats[k] >= 1 && r.stats[k] <= 20 && r.potential[k] >= r.stats[k], `${k} ${r.stats[k]}`);
  const maxed = { ...r, stats: { ...r.stats, closeCombat: 20, strength: 20, leadership: 20, judgement: 20 } };
  assert.equal(marketWage(maxed), marketWage(r));
});

test('the codename pool is big and has no repeats', () => {
  assert.ok(HANDLES.length >= 1000, `${HANDLES.length} codenames`);
  assert.equal(new Set(HANDLES).size, HANDLES.length);
});

test('a codename stays taken once its runner has left: memorial, Hall of Legends and back-room seat', () => {
  const s = createNewGame({ seed: 5 });
  const [mem, hall, seat] = HANDLES.slice(0, 3);
  s.memorial.push({ handle: mem });
  s.hall = [...(s.hall ?? []), { handle: hall }];
  s.backroom.seats.scout = { handle: seat };
  const taken = takenHandles(s);
  for (const h of [mem, hall, seat]) assert.ok(taken.has(h), `${h} counted as taken`);
  const free = freeHandlesOf(s);
  for (const h of [mem, hall, seat]) assert.ok(!free.includes(h), `${h} not offered again`);
  for (const r of Array.from({ length: 500 }, () => generateRecruit(s))) {
    assert.ok(![mem, hall, seat].includes(r.handle), `a new recruit reused ${r.handle}`);
  }
});

const everyCombo = () => HANDLE_PREFIXES.flatMap((pre) => HANDLES.map((h) => `${pre} ${h}`));

test('once every plain codename has been held, a new one is prefixed ("Night Ferry")', () => {
  const s = createNewGame({ seed: 6 });
  s.memorial.push(...HANDLES.map((handle) => ({ handle })));
  assert.equal(freeHandlesOf(s).length, 0);
  for (let i = 0; i < 100; i++) {
    const r = generateRecruit(s);
    const [pre, ...rest] = r.handle.split(' ');
    assert.ok(HANDLE_PREFIXES.includes(pre) && HANDLES.includes(rest.join(' ')), `not a prefixed codename: ${r.handle}`);
  }
});

test('when every codename, prefixed too, has been held, a retired one is handed out again, never a live one', () => {
  const s = createNewGame({ seed: 7 });
  const [live, ...gone] = HANDLES;
  s.crew[0].handle = live;
  s.memorial.push(...gone.concat(everyCombo()).map((handle) => ({ handle })));
  for (let i = 0; i < 50; i++) {
    const r = generateRecruit(s);
    assert.ok(r.handle !== live && HANDLES.includes(r.handle), `reused a live or numbered handle: ${r.handle}`);
  }
});

test('with every codename held by someone live, a recruit gets a numbered one', () => {
  const s = createNewGame({ seed: 8 });
  s.freelancers = HANDLES.concat(everyCombo()).map((handle) => ({ handle }));
  assert.equal(handlePool(s), null);
  assert.match(generateRecruit(s).handle, /^.+ [2-9]$/);
});
