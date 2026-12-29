// Keeping order in the Nines (core/nines.js, data/ninesWatch.js; 2026-12-28, drafts/PLAN-the-nines.md). The promises: it runs itself for as long
// as the player likes and never calls; nothing there is worse than a light wound; it pays on Sunday, teaches a little and earns no fame; whoever
// is there can't be sent anywhere else and comes home when told; and it is always open, to them and to a journey (2026-12-29).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { advanceDay, calendar } from '../src/core/time.js';
import { availability, busyIds, isAway } from '../src/core/crew.js';
import { ninesOf, newNines, setWatch, watchOdds } from '../src/core/nines.js';
import { WATCH, WATCH_LINES, WATCH_MAIL } from '../src/data/ninesWatch.js';
import { canSend, sendExpedition } from '../src/core/expeditions.js';
import { upcoming } from '../src/core/upcoming.js';
import * as S from '../src/save/save.js';

const at = (seed, day = WATCH.asks) => { let s = createNewGame({ seed, startCrew: 'fresh' }); while (s.day < day) s = advanceDay(s); return s; };
const op = (s, id) => s.crew.find((o) => o.id === id);
const free = (s) => s.crew.filter((o) => availability(s, o).ok).map((o) => o.id);

test('runners can go from the first day; Auntie Fung points it out on the second Monday, once, and not when somebody is there', () => {
  const s = createNewGame({ seed: 1, startCrew: 'fresh' }), ids = free(s).slice(0, 1);
  const asked = (x) => x.inbox.filter((m) => m.subject === WATCH_MAIL.subject).length, on = (x, days) => { for (let i = 0; i < days; i++) x = advanceDay(x); return x; };
  assert.deepEqual(ninesOf(setWatch(s, ids)).crewIds, ids);
  assert.equal(asked(on(s, WATCH.asks - 2)), 0);
  assert.equal(asked(on(s, 28)), 1);
  assert.equal(asked(on(setWatch(s, ids), 28)), 0);
});

test('they stay until told: away every day, no day back promised, busy, and home the day they are called', () => {
  let s = at(2);
  const [a, b, c] = free(s);
  assert.equal(setWatch(s, [a, b, c]), s, 'too many');
  assert.equal(setWatch(s, [a, a]), s, 'twice');
  s = setWatch(s, [a, b]);
  for (let i = 0; i < 30; i++) {
    assert.ok(isAway(s, op(s, a)) && busyIds(s).has(a));
    assert.equal(availability(s, op(s, a)).reason, 'away in the Nines');
    assert.ok(!upcoming(s).some((x) => x.kind === 'back' && x.name === op(s, a).handle));
    s = advanceDay(s);
    assert.ok(!s.inbox.some((m) => m.kind === 'nines' && m.blocking));
  }
  const swapped = setWatch(s, [b]);
  assert.ok(!isAway(swapped, op(swapped, a)), 'one off comes home today');
  assert.ok(isAway(swapped, op(swapped, b)));
  const home = setWatch(swapped, []);
  assert.ok(!isAway(home, op(home, b)));
  assert.deepEqual(ninesOf(home).crewIds, []);
});

test('a runner out on something else, or badly hurt, can\'t be put there', () => {
  const s = at(3), id = free(s)[0];
  const hurt = structuredClone(s); op(hurt, id).condition.injury = 'serious'; op(hurt, id).condition.injuryDays = 12;
  assert.equal(setWatch(hurt, [id]), hurt);
  const out = structuredClone(s); op(out, id).condition.awayUntil = s.day + 3;
  assert.equal(setWatch(out, [id]), out);
});

test('nothing there is worse than a light wound, over many weeks, and it teaches, pays on Sunday and earns no fame', () => {
  let paid = 0, wounds = 0, grew = 0, finds = 0;
  for (let seed = 1; seed <= 12; seed++) {
    let s = at(seed);
    const ids = free(s).slice(0, 2), before = ids.map((id) => ({ ...op(s, id).stats })), fame = ids.map((id) => JSON.stringify([op(s, id).fame ?? null, op(s, id).standing ?? null]));
    s = setWatch(s, ids);
    for (let i = 0; i < 56; i++) {
      s = advanceDay(s);
      const got = s.cashToday.find((x) => x.what === 'Keeping order in the Nines')?.amount ?? 0;
      paid += got;
      if (calendar(s.day).isSunday) assert.ok(ninesOf(s).owed <= WATCH.pay * 2, 'paid up: only today is owed'); else assert.equal(got, 0, 'no money but on Sunday');
      for (const id of ids) if (op(s, id)) { assert.ok(['healthy', 'light'].includes(op(s, id).condition.injury), `seed ${seed} day ${s.day}`); if (op(s, id).condition.injury === 'light') wounds++; }
    }
    finds += (s.stash ?? []).filter((x) => x.from === 'the Nines').length;
    ids.forEach((id, i) => { if (!op(s, id)) return; if (WATCH.stats.some((st) => op(s, id).stats[st] > before[i][st])) grew++; assert.equal(JSON.stringify([op(s, id).fame ?? null, op(s, id).standing ?? null]), fame[i]); });
    assert.equal(s.memorial.length, 0);
    assert.ok(!ninesOf(s).log.some((l) => /[{}]|undefined/.test(l.text)));
  }
  assert.ok(paid > 0 && wounds > 0 && grew > 0 && finds > 0, `${paid} ${wounds} ${grew} ${finds}`);
});

test('a journey can go there any day, again and again, with or without runners there', () => {
  let s = createNewGame({ seed: 1, startCrew: 'fresh' });
  for (let i = 0; i < 14; i++) {
    const ids = free(s);
    if (ids.length) assert.ok(canSend(s, 'cash', 'oldTown', ids.slice(0, 2), 'nines').ok, `day ${s.day}`);
    if (i === 3) s = setWatch(s, ids.slice(0, 1));
    s = advanceDay(s);
  }
  s = sendExpedition(s, { goal: 'cash', district: 'oldTown', place: 'nines', crewIds: free(s).slice(0, 1) });
  assert.ok(canSend(s, 'cash', 'oldTown', free(s).slice(0, 1), 'nines').ok, 'a second crew too, as anywhere');
});

test('the read is a chance, better for a better runner, and the lines and messages have no odd slots', () => {
  const s = at(4), id = free(s)[0], strong = structuredClone(s);
  for (const st of WATCH.stats) op(strong, id).stats[st] = 16;
  assert.equal(watchOdds(s, []), null);
  assert.ok(watchOdds(strong, [id]).chance > watchOdds(s, [id]).chance);
  for (const [k, list] of Object.entries(WATCH_LINES)) for (const l of list) for (const [, slot] of l.matchAll(/\{(\w+)\}/g)) assert.ok(slot === 'who' || (k === 'find' && slot === 'item'), l);
});

test('a v152 save gets an empty watch, and Auntie Fung asks the next day', async () => {
  const s = structuredClone(at(5, 20)); s.version = 152; delete s.nines;
  s.inbox = s.inbox.filter((m) => m.kind !== 'nines');
  const up = await S.importSave({ text: async () => JSON.stringify(s) });
  assert.equal(up.version, SAVE_VERSION);
  assert.deepEqual(up.nines, newNines());
  assert.ok(advanceDay(up).inbox.some((m) => m.subject === WATCH_MAIL.subject));
});

test('a v153 save keeps who is there and what they are owed, and drops the trouble and its warnings', async () => {
  const s = structuredClone(at(6)), id = free(s)[0], there = structuredClone(setWatch(s, [id]));
  there.version = 153; const { asked, ...kept } = there.nines; there.nines = { ...kept, owed: 150, open: true, trouble: { until: 10 } };
  there.inbox.unshift({ id: 'nines-trouble-8', type: 'job', kind: 'nines', day: 8, subject: 'x', body: 'x', payload: { tab: 'expeditions' }, blocking: false, read: false });
  const up = await S.importSave({ text: async () => JSON.stringify(there) });
  assert.deepEqual(up.nines, { ...newNines(), asked: true, crewIds: [id], owed: 150 });
  assert.ok(!up.inbox.some((m) => m.id.startsWith('nines-trouble')));
});
