// Exploring the Nines (core/nines.js, data/ninesRun.js; 2026-12-31, drafts/PLAN-the-nines.md "The long way in"). The promises: it runs itself and never
// calls; nothing there is worse than a light injury; they carry it all until they are home, and only a crew driven out loses any of it; they turn back
// when they were told to; it teaches and earns no fame; whoever is there can't be sent anywhere else; and it is always open, to them and to a journey.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { availability, busyIds, isAway } from '../src/core/crew.js';
import { ninesOf, newNines, sendRun, setBack, callHome, runOdds, dayIn, zoneOn, cameFrom, newsOf, bagRoom, bagWorth } from '../src/core/nines.js';
import { stubby } from '../scripts/copy-check.mjs';
import { RUN, ZONES, BACKS, RUN_LINES, LINE_ROOMS, RUN_MAIL } from '../src/data/ninesRun.js';
import { BAYS } from '../src/data/ninesMaze.js';
import { canSend, sendExpedition } from '../src/core/expeditions.js';
import { upcoming } from '../src/core/upcoming.js';
import { hall } from '../src/ui/ninesMaze.js';
import { BAY } from '../src/core/ninesMaze.js';
import * as S from '../src/save/save.js';

const at = (seed, day = RUN.asks) => { let s = createNewGame({ seed, startCrew: 'fresh' }); while (s.day < day) s = advanceDay(s); return s; };
const op = (s, id) => s.crew.find((o) => o.id === id);
const free = (s) => s.crew.filter((o) => availability(s, o).ok).map((o) => o.id);
const homeMail = (s) => s.inbox.find((m) => m.id === `nines-home-${s.day}`);
const cashIn = (s) => s.cashToday.find((x) => x.what === 'Brought home from the Nines')?.amount ?? 0;

test('runners can go from the first day; Auntie Fung points it out on the second Monday, once, and not when somebody has been', () => {
  const s = createNewGame({ seed: 1, startCrew: 'fresh' }), ids = free(s).slice(0, 1);
  const asked = (x) => x.inbox.filter((m) => m.subject === RUN_MAIL.subject).length, on = (x, days) => { for (let i = 0; i < days; i++) x = advanceDay(x); return x; };
  assert.deepEqual(ninesOf(sendRun(s, ids)).crewIds, ids);
  assert.equal(asked(on(s, RUN.asks - 2)), 0);
  assert.equal(asked(on(s, 28)), 1);
  assert.equal(asked(on(sendRun(s, ids), 28)), 0);
  assert.equal(asked(on(callHome(advanceDay(sendRun(s, ids))), 28)), 0);
});

test('while they are in they are away and busy, nobody asks anything, and they are home the day they are called with all of it', () => {
  let s = at(2);
  const [a, b, c, d] = free(s);
  assert.equal(sendRun(s, [a, b, c, d]), s, 'too many');
  assert.equal(sendRun(s, [a, a]), s, 'twice');
  assert.equal(sendRun(s, []), s, 'nobody');
  s = sendRun(s, [a, b, c], 'call');
  assert.equal(sendRun(s, [d]), s, 'one crew at a time');
  let days = 0;
  while (days < 6 && ninesOf(s).crewIds.length) {
    assert.equal(dayIn(s), days);
    assert.ok(isAway(s, op(s, a)) && busyIds(s).has(a));
    assert.equal(availability(s, op(s, a)).reason, 'away in the Nines');
    assert.ok(!upcoming(s).some((x) => x.kind === 'back' && x.name === op(s, a).handle));
    s = advanceDay(s); days += 1;
    assert.ok(!s.inbox.some((m) => m.id.startsWith('nines') && m.blocking));
  }
  const { bag } = ninesOf(s), had = s.cash, stash = (s.stash ?? []).length, home = callHome(s);
  assert.ok(bagWorth(bag) > 0);
  assert.equal(home.cash - had, bagWorth(bag));
  assert.equal((home.stash ?? []).length - stash, bag.items.length);
  for (const id of [a, b, c]) assert.ok(!isAway(home, op(home, id)));
  assert.deepEqual([ninesOf(home).crewIds, bagWorth(ninesOf(home).bag), ninesOf(home).last.crewIds], [[], 0, [a, b, c]]);
  assert.ok(homeMail(home));
  assert.equal(callHome(home), home);
  assert.ok(homeMail(home).body === ninesOf(home).last.text);
});

test('a runner out on something else, or badly hurt, can\'t go', () => {
  const s = at(3), id = free(s)[0];
  const hurt = structuredClone(s); op(hurt, id).condition.injury = 'serious'; op(hurt, id).condition.injuryDays = 12;
  assert.equal(sendRun(hurt, [id]), hurt);
  const out = structuredClone(s); op(out, id).condition.awayUntil = s.day + 3;
  assert.equal(sendRun(out, [id]), out);
});

test('over many weeks: light injuries at most, no fame, no money until they are home, and every order turns them back when it says', () => {
  const seen = { hurt: 0, full: 0, out: 0, lead: 0, word: 0, gear: 0, grew: 0, deep: 0 };
  for (const back of Object.keys(BACKS)) for (let seed = 1; seed <= 12; seed++) {
    let s = at(seed);
    const ids = free(s).slice(0, 3), before = ids.map((id) => ({ ...op(s, id).stats })), fame = ids.map((id) => JSON.stringify([op(s, id).fame ?? null, op(s, id).standing ?? null]));
    for (let i = 0; i < 84; i++) {
      if (!ninesOf(s).crewIds.length && ids.every((id) => op(s, id) && availability(s, op(s, id)).reason === 'ready')) s = sendRun(s, ids, back);
      const inside = ninesOf(s).crewIds.length, was = structuredClone(ninesOf(s)), fit = ids.filter((id) => op(s, id)?.condition.injury === 'healthy').length, leads = (s.recruits ?? []).length;
      s = advanceDay(s);
      const n = ninesOf(s), mail = homeMail(s)?.body ?? '';
      if (inside && n.crewIds.length) {
        assert.equal(cashIn(s), 0, 'no money while they are in');
        const room = bagRoom(n); assert.ok(room.used <= room.of);
        if (zoneOn(dayIn(s)) === ZONES.at(-1)) seen.deep += 1;
        if (back === 'hurt') assert.equal(ids.filter((id) => op(s, id).condition.injury === 'healthy').length >= fit, true, 'anyone newly hurt sends them home');
        if (back === 'full') assert.ok(room.used < room.of, 'full bags send them home');
      } else if (inside) {
        if (/driven out/.test(mail)) {
          seen.out += 1;
          assert.ok(cashIn(s) <= was.bag.cash / 2 + 10 + was.bag.things.slice(0, Math.ceil(was.bag.things.length / 2)).reduce((x, y) => x + y.value, 0));
        } else { assert.ok(cashIn(s) >= bagWorth(was.bag), 'all of it'); assert.match(mail, back === 'hurt' ? /was hurt/ : /bags were full/); seen[back] += 1; }
        if (/came out with them/.test(mail)) { seen.lead += 1; assert.ok(s.recruits.length > 0 && s.recruits.length >= leads - 5); }
        if (/picked up a rumour/.test(mail)) { seen.word += 1; assert.ok(Object.values(s.intel).some((x) => x.source === 'a rumour from the Nines' && x.until > s.day)); assert.match(mail, /gets \+1 until day/); }
      }
      for (const id of ids) if (op(s, id)) assert.ok(['healthy', 'light'].includes(op(s, id).condition.injury), `seed ${seed} day ${s.day}`);
      assert.ok(!n.log.some((l) => /[{}]|undefined|NaN/.test(l.text)) && !/[{}]|undefined|NaN/.test(mail), mail);
    }
    seen.gear += (s.stash ?? []).filter((x) => x.from === 'the Nines').length;
    ids.forEach((id, i) => { if (!op(s, id)) return; if (RUN.stats.some((st) => op(s, id).stats[st] > before[i][st])) seen.grew += 1; assert.equal(JSON.stringify([op(s, id).fame ?? null, op(s, id).standing ?? null]), fame[i]); });
    assert.equal(s.memorial.length, 0);
  }
  for (const [k, v] of Object.entries(seen)) assert.ok(v > 0, `${k} never happened`);
});

test('a run never tells the same story twice until it has told them all (owner, 2027-01-02)', () => {
  const lists = [RUN_LINES.bad, RUN_LINES.hurt, ...ZONES.map((z) => z.good)], is = (l, text) => l.split(/\{\w+\}/).every((part) => text.includes(part));
  let told = 0;
  for (let seed = 1; seed <= 20; seed++) {
    let s = at(seed, 3); s = sendRun(s, free(s).slice(0, 2), 'call');
    for (let i = 0; i < 16 && ninesOf(s).crewIds.length; i++) s = advanceDay(s);
    for (const list of lists) {
      const said = ninesOf(s).log.map((x) => list.findIndex((l) => is(l, x.text))).filter((i) => i >= 0);
      said.forEach((x, i) => { const since = said.slice(0, i).lastIndexOf(x); if (since >= 0) assert.equal(new Set(said.slice(since, i)).size, list.length, `seed ${seed}: ${list[x]}`); });
      told += said.length;
    }
  }
  assert.ok(told > 100, `${told} lines`);
});

test('the report reads as one thought, in every way a run can end (owner, 2027-01-02)', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 30; seed++) for (const back of Object.keys(BACKS)) {
    let s = at(seed, 3); s = sendRun(s, free(s).slice(0, 1 + (seed % 3)), back);
    for (let i = 0; i < (back === 'call' && seed % 2 ? 40 : seed % 15) && ninesOf(s).crewIds.length; i++) s = advanceDay(s);
    const called = ninesOf(s).crewIds.length > 0; if (called) s = callHome(s);
    const { text } = ninesOf(s).last;
    assert.match(text, /^Your squad /, 'the card turns it into "Your last squad"'); assert.ok(!stubby(text), text);
    assert.equal(/ early/.test(text), called && back !== 'call', text);
    seen.add(called ? 'called' : /driven out/.test(text) ? 'out' : back);
  }
  assert.equal(seen.size, 4, [...seen].join());
});

test('when they turn back can be changed while they are in', () => {
  const s = at(4);
  assert.equal(setBack(s, 'call'), s, 'nobody there');
  const on = sendRun(s, free(s).slice(0, 1));
  assert.equal(ninesOf(on).back, 'hurt');
  assert.equal(ninesOf(setBack(on, 'call')).back, 'call');
  assert.equal(setBack(on, 'nonsense'), on);
});

test('a journey can go there any day, again and again, with or without runners there', () => {
  let s = createNewGame({ seed: 1, startCrew: 'fresh' });
  for (let i = 0; i < 14; i++) {
    const ids = free(s);
    if (ids.length) assert.ok(canSend(s, 'cash', 'oldTown', ids.slice(0, 2), 'nines').ok, `day ${s.day}`);
    if (i === 3) s = sendRun(s, ids.slice(0, 1), 'call');
    s = advanceDay(s);
  }
  s = sendExpedition(s, { goal: 'cash', district: 'oldTown', place: 'nines', crewIds: free(s).slice(0, 1) });
  assert.ok(canSend(s, 'cash', 'oldTown', free(s).slice(0, 1), 'nines').ok, 'a second crew too, as anywhere');
});

test('the read is better for a better runner and worse deeper in, and the lines have no odd slots', () => {
  const s = at(4), id = free(s)[0], strong = structuredClone(s);
  for (const st of RUN.stats) op(strong, id).stats[st] = 16;
  assert.equal(runOdds(s, []), null);
  const weak = runOdds(s, [id]).zones, good = runOdds(strong, [id]).zones;
  weak.forEach((z, i) => { assert.ok(good[i].chance > z.chance); if (i) assert.ok(z.chance <= weak[i - 1].chance); });
  for (const [k, list] of [...Object.entries(RUN_LINES), ...ZONES.map((z) => [z.name, z.good])]) for (const l of list) for (const [, slot] of l.matchAll(/\{(\w+)\}/g)) assert.ok(slot === 'who' || (k === 'gear' && slot === 'item'), l);
});

test('a v152 save has nobody there, and Auntie Fung asks the next day', async () => {
  const s = structuredClone(at(5, 20)); s.version = 152; delete s.nines;
  s.inbox = s.inbox.filter((m) => m.kind !== 'nines');
  const up = await S.importSave({ text: async () => JSON.stringify(s) });
  assert.equal(up.version, SAVE_VERSION);
  assert.deepEqual(up.nines, newNines());
  assert.ok(advanceDay(up).inbox.some((m) => m.subject === RUN_MAIL.subject));
});

test('a v153 or v157 save with runners keeping order: they explore from today, stay until called, and carry the pay they were owed', async () => {
  const s = structuredClone(at(6)), id = free(s)[0], there = structuredClone(sendRun(s, [id]));
  const old = { crewIds: [id], log: [{ day: s.day, tone: 'good', text: 'x' }], grew: [], owed: 150 };
  const want = { ...newNines(), asked: true, crewIds: [id], log: old.log, since: s.day, back: 'call', bag: { ...newNines().bag, cash: 150 } };
  const load = async (version, nines, inbox = []) => S.importSave({ text: async () => JSON.stringify({ ...there, version, nines, inbox: [...inbox, ...there.inbox] }) });
  const v153 = await load(153, { ...old, open: true, trouble: { until: 10 } }, [{ id: 'nines-trouble-8', type: 'job', kind: 'nines', day: 8, subject: 'x', body: 'x', payload: { tab: 'expeditions' }, blocking: false, read: false }]);
  assert.deepEqual(v153.nines, want);
  assert.ok(!v153.inbox.some((m) => m.id.startsWith('nines-trouble')));
  const v157 = await load(157, { ...old, asked: true, mood: 3 });
  assert.deepEqual(v157.nines, { ...want, mood: 3 });
  assert.equal(callHome(advanceDay(v157)).nines.crewIds.length, 0);
  const nobody = await load(157, { ...old, crewIds: [], asked: true, mood: 0 });
  assert.equal(nobody.cash, there.cash + 150, 'pay already earned is not lost');
});

test('a day can be watched: every day says who it happened to and what it brought, and its line has a room in the block', () => {
  const rooms = new Set(BAYS.map((b) => b.id));
  for (const z of ZONES) for (const line of z.good) assert.equal(LINE_ROOMS.filter(([words]) => line.includes(words)).length, 1, `one room: ${line}`);
  for (const [words, room] of LINE_ROOMS) { assert.ok(rooms.has(room), room); assert.ok(ZONES.some((z) => z.good.some((l) => l.includes(words))), words); }
  const seen = { won: 0, lost: 0 };
  for (let seed = 1; seed <= 25; seed++) {
    let s = at(seed); s = sendRun(s, free(s).slice(0, 3), 'call');
    assert.equal(newsOf(s), null, 'the day they set out');
    for (let i = 0; i < 14; i++) {
      s = advanceDay(s); if (!ninesOf(s).crewIds.length) break;
      const n = newsOf(s), text = ninesOf(s).log.at(-1).text;
      assert.ok(ninesOf(s).crewIds.includes(n.who));
      assert.equal(!!n.got, n.tone === 'good', text);
      if (n.got) for (const x of n.got.split(/, | and /).slice(1)) assert.ok(text.includes(x), `${n.got}: ${text}`);
      if (n.fight) { seen[n.fight] += 1; assert.equal(n.fight, n.tone === 'warn' ? 'lost' : 'won'); assert.match(text, /collector/i); }
    }
  }
  assert.ok(seen.won > 5 && seen.lost > 2, JSON.stringify(seen));
  const old = at(3); old.nines = { ...newNines(), crewIds: free(old).slice(0, 1), since: old.day - 1, log: [{ day: old.day, tone: 'good', text: 'From before.' }] };
  assert.equal(newsOf(old), null, 'a log from an older save has nothing to show');
});

test('the day they reach a new part, the picture starts on the floor they were on and takes the stairs once; no other day has any', () => {
  const floor = { market: 0, works: 1, flats: 2, cellars: 0 }, flights = {};
  for (let day = 1; day <= 20; day++) {
    const zone = zoneOn(day).id, came = cameFrom(day), M = hall({ id: 'run-1', day, zone, came, news: null, pairs: [] }, 7), on = (q) => M.way[Math.floor(M.spot(q).x / BAY)], start = M.stops[0].from;
    const stairs = Object.values(M.way).filter((w) => w.t !== 'flat');
    if (stairs.length) flights[day] = stairs.map((w) => w.t).join(' ');
    assert.equal(start < 0, !!came);
    assert.equal(on(start).s, floor[came ?? zone], `day ${day} starts on the wrong floor`);
    for (let q = start, at = on(start).s; q < 0; q += 10) { assert.ok(on(q).s === at || on(q).s === on(q - 10).to, 'no jump between floors'); at = on(q).s; }
    for (let q = 0; q < M.roam.length * 2; q += 20) assert.deepEqual(on(q), { s: floor[zone], t: 'flat', to: floor[zone] });
  }
  assert.deepEqual(flights, { 4: 'up', 8: 'up', 13: 'down down' });
});
