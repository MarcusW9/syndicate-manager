// Keeping order in the Nines (core/nines.js, data/ninesWatch.js; 2026-12-28, drafts/PLAN-the-nines.md). The promises: it runs itself for as long
// as the player likes and never calls; nothing there is worse than a light wound; it pays on Sunday, teaches a little and earns no fame; whoever
// is there can't be sent anywhere else and comes home when told; and a journey can go there only while the Silver Fan pushes back.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { advanceDay, calendar } from '../src/core/time.js';
import { availability, busyIds, isAway } from '../src/core/crew.js';
import { ninesOf, newNines, setWatch, troubleUntil, watchOdds } from '../src/core/nines.js';
import { WATCH, TROUBLE, WATCH_LINES, WATCH_MAIL } from '../src/data/ninesWatch.js';
import { canSend, sendExpedition } from '../src/core/expeditions.js';
import { upcoming } from '../src/core/upcoming.js';
import * as S from '../src/save/save.js';

const at = (seed, day = WATCH.opens) => { let s = createNewGame({ seed, startCrew: 'fresh' }); while (s.day < day) s = advanceDay(s); return s; };
const op = (s, id) => s.crew.find((o) => o.id === id);
const free = (s) => s.crew.filter((o) => availability(s, o).ok).map((o) => o.id);

test('Auntie Fung asks on the second Monday, once, and nobody can go before', () => {
  const early = at(1, WATCH.opens - 1);
  assert.equal(setWatch(early, free(early).slice(0, 1)), early);
  let s = advanceDay(early);
  assert.ok(ninesOf(s).open);
  for (let i = 0; i < 20; i++) s = advanceDay(s);
  assert.equal(s.inbox.filter((m) => m.subject === WATCH_MAIL.open.subject).length, 1);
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

test('the Silver Fan pushes back once a week; our own people there give two days more; one journey answers it', () => {
  for (let seed = 1; seed <= 6; seed++) for (const watched of [false, true]) {
    let s = at(seed);
    if (watched) s = setWatch(s, free(s).slice(0, 1));
    const starts = [];
    for (let i = 0; i < 42; i++) { const had = s.inbox.filter((m) => /^nines-trouble/.test(m.id)).length; s = advanceDay(s); const m = s.inbox.find((x) => x.id === `nines-trouble-${s.day}`); if (m) { starts.push(s.day); assert.equal(troubleUntil(s), s.day + (watched ? TROUBLE.daysWatched : TROUBLE.days) - 1); assert.doesNotMatch(m.body, /[{}]|undefined/); assert.ok(had >= 0); } }
    assert.equal(starts.length, 6, `seed ${seed}`);
    assert.ok(starts.every((d) => !['Mon', 'Sat', 'Sun'].includes(calendar(d).weekday)));
  }
  let s = at(1);
  while (troubleUntil(s) == null) { assert.equal(canSend(s, 'cash', 'oldTown', free(s).slice(0, 2), 'nines').reason, 'The Nines is quiet'); s = advanceDay(s); }
  assert.ok(canSend(s, 'cash', 'oldTown', free(s).slice(0, 2), 'nines').ok);
  assert.ok(canSend(s, 'cash', 'oldTown', free(s).slice(0, 2)).ok, 'the streets are always open');
  s = sendExpedition(s, { goal: 'cash', district: 'oldTown', place: 'nines', crewIds: free(s).slice(0, 2) });
  assert.equal(troubleUntil(s), null);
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
  assert.ok(advanceDay(up).inbox.some((m) => m.subject === WATCH_MAIL.open.subject));
});
