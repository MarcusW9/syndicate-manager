// Gangs and neighbours in the Nines (core/ninesMood.js, data/ninesMood.js; 2026-12-29, drafts/PLAN-the-nines.md step 3). The promises: a crew left
// alone settles it and never pays unasked; a turning goes round whoever is waiting; the feeling drifts back to the middle; neighbours who help can't
// die; nobody dies in a gang's fight; and a journey from before all this goes on as it was.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition, expeditionById, edgeOf, lastStand, nextFight, stripCount, EXPEDITION_RESOLVER } from '../src/core/expeditions.js';
import { copyState } from '../src/core/copy.js';
import { chooseTurn, crossingAhead } from '../src/core/ninesMaze.js';
import { answerMeeting, choicesFor, drifted, feel, helpersFor, meetingAhead, moodWord, neighbour, shopTalk, tollOf, wordOf } from '../src/core/ninesMood.js';
import { MOOD, GANG, HELPERS, NEIGHBOURS } from '../src/data/ninesMood.js';
import { BAYS } from '../src/data/ninesMaze.js';
import { SHOP_TALK, TALK, TALK_MAX } from '../src/data/ninesTalk.js';
import { runFight } from '../src/core/runfight.js';
import { GOAL_ORDER } from '../src/data/expeditions.js';
import * as S from '../src/save/save.js';
import { boot } from './nav-harness.js';

const send = (seed, { goal = 'cash', mood = 0, cash = 5000 } = {}) => { const s = createNewGame({ seed, startCrew: 'fresh' }); s.nines.mood = mood; s.cash = cash; return sendExpedition(s, { goal, district: 'oldTown', place: 'nines', crewIds: s.crew.slice(0, 3).map((o) => o.id) }); };
const trip = (s) => expeditionById(s, 'x1');
/** Play on to the evening before the gang (or the favour), if they get there. */
const eve = (s, kind) => { while (trip(s) && !trip(s).waiting && meetingAhead(s, trip(s))?.kind !== kind) s = advanceDay(s); if (!trip(s) || trip(s).waiting) return null; s = copyState(s); s.nines.mood = 0; return s; }; // strangers that evening, whatever a favour did
const gangOf = (s) => trip(s).fights.find((f) => f.gang || f.plain);

test('every journey there has one gang among the small fights and one favour on a day between; one anywhere else has neither', () => {
  for (const goal of GOAL_ORDER) for (let seed = 1; seed <= 20; seed++) {
    const e = trip(send(seed, { goal })), gangs = e.fights.filter((f) => f.gang);
    assert.equal(gangs.length, 1); assert.ok(!gangs[0].last && gangs[0].waves.flat().length > gangs[0].plain[0].length);
    assert.ok(e.favour.day > 1 && e.favour.day < e.fights.at(-1).day - 1 && !e.fights.some((f) => f.day === e.favour.day));
  }
  const s = createNewGame({ seed: 1, startCrew: 'fresh' }), e = trip(sendExpedition(s, { goal: 'cash', district: 'oldTown', crewIds: [s.crew[0].id] }));
  assert.ok(!e.favour && !e.fights.some((f) => f.gang) && !meetingAhead(s, e));
});

test('one number, three words: it is held to its ends and drifts back to the middle in about three weeks', () => {
  assert.deepEqual([-10, -4, -3.5, 0, 3.5, 4, 10].map(wordOf), ['against', 'against', 'stranger', 'stranger', 'stranger', 'side', 'side']);
  assert.equal(drifted(MOOD.max, 20), 0); assert.equal(drifted(-1, 9), 0); assert.equal(drifted(0.25), 0);
  let s = createNewGame({ seed: 1, startCrew: 'fresh' });
  assert.equal(feel(s, 99), 'side'); assert.equal(s.nines.mood, MOOD.max); assert.equal(feel(s, 1), null); assert.equal(feel(s, -99), 'against');
  for (let i = 0; i < 21; i++) s = advanceDay(s);
  assert.equal(s.nines.mood, 0);
});

test('what they can do depends on how the Nines feels, and paying is never what they do by themselves', () => {
  for (let seed = 1; seed <= 10; seed++) {
    const s = send(seed), e = trip(s), ids = (w) => choicesFor(s, e, 'gang', w).map((c) => c.id);
    assert.deepEqual(ids('side'), ['back', 'fight', 'give', 'pay']);
    assert.deepEqual(ids('stranger'), ['fight', 'give', 'pay', 'slip', 'smash']);
    assert.deepEqual(ids('against'), ['fight', 'give', 'pay']);
    assert.ok(tollOf(s, e, 'against') > tollOf(s, e, 'stranger'));
    const talker = copyState(s); talker.crew[0].stats.social = 20;
    assert.equal(tollOf(talker, e, 'stranger'), GANG.toll - GANG.talk);
  }
});

test('told to pay, they pay the toll they were shown and there is no fight; without the cash it can’t be picked', () => {
  let tried = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const s = eve(send(seed), 'gang'), m = s && meetingAhead(s, trip(s));
    if (!m?.met) continue;
    tried += 1;
    const told = answerMeeting(s, 'x1', 'pay'), toll = m.choices.find((c) => c.id === 'pay').toll;
    assert.equal(meetingAhead(told, trip(told)).chosen, 'pay');
    assert.equal(meetingAhead(answerMeeting(told, 'x1', 'pay'), trip(answerMeeting(told, 'x1', 'pay'))).chosen, null, 'said twice, it is left to them');
    const next = advanceDay(told), paid = next.cashToday.filter((x) => x.what === 'A toll in the Nines');
    assert.deepEqual(paid.map((x) => x.amount), [-toll]);
    assert.equal(gangOf(next).past, 'pay'); assert.ok(gangOf(next).done && !gangOf(next).replay);
    const poor = copyState(s); poor.cash = 10;
    assert.equal(answerMeeting(poor, 'x1', 'pay'), poor);
    assert.ok(gangOf(advanceDay(s)).replay && !advanceDay(s).cashToday.some((x) => x.what === 'A toll in the Nines'), 'left alone, they fight');
  }
  assert.ok(tried > 4, `${tried}`);
});

test('through a shop always works and costs goodwill; the back way costs nothing; beating the gang and giving the cash back are remembered', () => {
  const on = (s, say) => { const next = advanceDay(say ? answerMeeting(s, 'x1', say) : s); return { next, by: next.nines.mood - drifted(s.nines.mood) }; };
  const seen = {};
  for (let seed = 1; seed <= 20; seed++) {
    const s = eve(send(seed), 'gang'); if (!s || !meetingAhead(s, trip(s)).met) continue;
    const smash = on(s, 'smash'); assert.equal(smash.by, MOOD.smash); assert.equal(gangOf(smash.next).past, 'smash');
    const kept = on(s, 'fight'), given = on(s, 'give');
    if (trip(kept.next) && !gangOf(kept.next).through) { assert.equal(kept.by, MOOD.gang); assert.equal(given.by, MOOD.gang + MOOD.back); assert.ok(trip(given.next).haul.cash < trip(kept.next).haul.cash); seen.won = 1; }
    const slip = on(s, 'slip').next; seen[gangOf(slip).past ?? 'caught'] = 1;
    const kind = copyState(s); kind.nines.mood = 8;
    const back = on(kind); assert.equal(back.by, 0); assert.equal(gangOf(back.next).past, 'back');
  }
  assert.deepEqual(Object.keys(seen).sort(), ['caught', 'slip', 'won']);
});

test('at a crossing, another turning goes round the gang to an ordinary small fight, and round the neighbour to an ordinary day', () => {
  const seen = { gang: 0, favour: 0 };
  for (let seed = 1; seed <= 30; seed++) for (const kind of ['gang', 'favour']) {
    const s = eve(send(seed, { goal: 'recruit' }), kind), m = s && meetingAhead(s, trip(s)); if (!m?.where) continue;
    assert.ok(m.met); seen[kind] += 1;
    const round = chooseTurn(s, 'x1', crossingAhead(s, trip(s)).options.find((o) => o.id !== m.where).id), next = advanceDay(round);
    assert.equal(meetingAhead(round, trip(round)).met, false); assert.equal(answerMeeting(round, 'x1', 'fight'), round);
    if (kind === 'gang') { const f = gangOf(next); assert.ok(f.replay && !f.gang); assert.deepEqual(f.waves, f.plain); assert.equal(next.nines.mood, drifted(s.nines.mood)); }
    else { assert.ok(!trip(next).log.some((l) => l.word === 'A favour')); assert.ok(trip(advanceDay(s)).log.some((l) => l.word === 'A favour')); }
  }
  assert.ok(seen.gang > 3 && seen.favour > 3, JSON.stringify(seen));
});

test('at the big fight: two neighbours on your side, for the first rounds, never dead or hurt on the books; one more enemy when they have had enough', () => {
  let left = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const at = (mood) => { let s = send(seed, { mood }); while (trip(s) && !trip(s).waiting) { s.nines.mood = mood; s = advanceDay(s); } return trip(s) ? s : null; };
    const bad = at(-10), good = at(10), plain = at(0);
    if (bad) assert.equal(edgeOf(bad, trip(bad), nextFight(trip(bad))), trip(bad).edge + 1);
    if (plain) assert.equal(edgeOf(plain, trip(plain), nextFight(trip(plain))), trip(plain).edge);
    if (!good) continue;
    let s = copyState(good); EXPEDITION_RESOLVER(s, s.inbox.find((m) => m.kind === 'expedition' && !m.resolved), 'fight');
    const ids = helpersFor(s.seed, trip(s)).map((o) => o.id), theirs = () => s.activeMission.battle.runners.filter((r) => ids.includes(r.id));
    assert.equal(theirs().length, HELPERS.count); assert.ok(!s.activeMission.crewIds.some((id) => ids.includes(id)));
    for (let i = 0; i < 40 && !s.activeMission.battle.end && !s.activeMission.pending && !s.activeMission.critical; i++) {
      const next = runFight(s); if (!next.activeMission?.battle) break;
      s = next;
      assert.ok(theirs().every((r) => !r.dead && !r.down && !r.left));
      if (s.activeMission.battle.round > HELPERS.rounds) assert.ok(theirs().every((r) => r.withdrawn));
    }
    left += s.activeMission.battle.round > HELPERS.rounds;
    const auto = copyState(good); EXPEDITION_RESOLVER(auto, auto.inbox.find((m) => m.kind === 'expedition' && !m.resolved), 'auto');
    assert.equal(auto.memorial.length, 0); assert.ok(!auto.crew.some((o) => ids.includes(o.id)));
  }
  assert.ok(left > 3);
});

test('whatever the player says and however they feel, nobody dies and no line has an odd slot', () => {
  for (let seed = 1; seed <= 24; seed++) {
    let s = send(seed, { goal: GOAL_ORDER[seed % 3], mood: [-10, 0, 10][seed % 3 === 0 ? (seed / 3) % 3 : seed % 3], cash: 300 * (seed % 4) }); const log = [];
    while (trip(s)) { const m = meetingAhead(s, trip(s)); if (m?.met) { const c = m.choices[seed % m.choices.length]; s = answerMeeting(s, 'x1', c.id); } s = advanceDay(s); if (trip(s)) log.splice(0, 99, ...trip(s).log); }
    assert.equal(s.memorial.length, 0); assert.ok(s.nines.mood >= -MOOD.max && s.nines.mood <= MOOD.max && !Number.isNaN(s.cash));
    for (const l of log) assert.doesNotMatch(l.text, /[{}]|undefined|NaN/);
  }
  assert.equal(new Set(NEIGHBOURS.map((n) => n.id)).size, NEIGHBOURS.length); assert.ok(NEIGHBOURS.every((n) => n.age >= 18 && neighbour(n.id)));
});

test('a good day keeping order lifts it, and a save from before starts in the middle with its journey as it was', async () => {
  const old = send(3); old.version = 156; delete old.nines.mood; const e = trip(old); delete e.favour; for (const f of e.fights) { delete f.gang; delete f.plain; }
  let s = await S.importSave({ text: async () => JSON.stringify(old) });
  assert.equal(s.version, SAVE_VERSION); assert.equal(s.nines.mood, 0); assert.equal(moodWord(s), 'stranger');
  for (let i = 0; i < 9; i++) s = advanceDay(s);
  assert.ok(!trip(s) && s.nines.mood === 0);
});

test('on the page: who is waiting, what to do about them, and one more tap to leave it to them', async () => {
  let s = null; for (let seed = 1; !s; seed++) { const x = eve(send(seed), 'gang'); if (x) x.nines.mood = 0; if (x && crossingAhead(x, trip(x)) && meetingAhead(x, trip(x)).met) s = x; }
  const app = await boot({ state: s }); app.click('nav', 'jobs').click('jobs-tab', 'expeditions').click('journey-open', 'x1');
  assert.match(app.html(), /A gang wants a toll/); assert.match(app.html(), /The neighbours: don’t know you/); assert.doesNotMatch(app.html(), /The turning only changes the places/);
  const pressed = () => (app.html().match(/data-action="journey-meet"[^>]*aria-pressed="true"/g) ?? []).length;
  app.click('journey-meet', 'x1|pay'); assert.equal(pressed(), 1);
  app.click('journey-meet', 'x1|pay'); assert.equal(pressed(), 0);
  app.click('journey-turn', `x1|${crossingAhead(s, trip(s)).options.find((o) => o.id !== meetingAhead(s, trip(s)).where).id}`);
  assert.doesNotMatch(app.html(), /journey-meet/);
});

test('shop talk: every shop with people has words, short enough to read at a run, and a place says the same each time', () => {
  for (const b of BAYS.filter((x) => x.who)) assert.ok(SHOP_TALK[b.id]?.stranger.length >= 4 && SHOP_TALK[b.id]?.side.length >= 4, `${b.id} has too little to say`);
  for (const id of Object.keys(SHOP_TALK)) assert.ok(BAYS.some((b) => b.id === id && b.who), `${id} is no shop`);
  const all = [...Object.values(SHOP_TALK).flatMap((x) => [...x.stranger, ...x.side]), ...Object.values(TALK).flat()];
  for (const t of all) assert.ok(t.length <= TALK_MAX, `too long: ${t}`);
  assert.equal(new Set(all).size, all.length, 'no line twice');
  const e = { id: 'x1' }; let spoke = 0;
  for (let bay = 0; bay < 40; bay++) for (const word of ['stranger', 'side', 'against']) {
    const t = shopTalk(7, e, bay, 1, 'barber', word); assert.equal(shopTalk(7, e, bay, 1, 'barber', word), t);
    if (t) { spoke += 1; assert.ok(TALK[word].includes(t) || SHOP_TALK.barber[word]?.includes(t)); }
  }
  assert.ok(spoke > 80, `mostly somebody speaks (${spoke} of 120)`);
  // runners exploring come by the same eight doors for as long as somebody looks: a door says something new each time until it has nothing left
  for (const word of ['stranger', 'side', 'against']) {
    const heard = [], doors = ['noodles', 'fishballs', 'barber', 'herbs', 'roast', 'tea', 'store', 'laundry'];
    for (let pass = 0; pass < 4; pass++) for (const [bay, room] of doors.entries()) { const t = shopTalk(7, e, bay, 0, room, word, heard); if (t) { if (word !== 'against') assert.ok(!heard.includes(t), `said twice: ${t}`); else assert.ok(!heard.slice(-10).includes(t), `too soon: ${t}`); heard.push(t); } }
    assert.ok(heard.length > 20, `${word}: ${heard.length}`);
  }
});

test('the page keeps its word: the feeling shown the evening before is the one at the big fight, and the strip counts the extra enemy', () => {
  for (const [mood, word] of [[MOOD.word, 'side'], [-MOOD.word, 'against']]) {
    let tried = 0;
    for (let seed = 1; seed <= 30 && tried < 5; seed++) {
      let s = send(seed); while (trip(s) && !trip(s).waiting && s.day - trip(s).startDay < trip(s).fights.at(-1).day - 1) s = advanceDay(s);
      if (!trip(s) || trip(s).waiting) continue;
      s = copyState(s); s.nines.mood = mood; assert.equal(moodWord(s), word);
      const last = nextFight(trip(s)), plain = last.waves.flat().length; assert.equal(stripCount(s, trip(s), last), plain + (word === 'against' ? 1 : 0));
      s = advanceDay(s); if (!trip(s)?.waiting) continue;
      tried += 1; assert.equal(trip(s).feels, word);
    }
    assert.ok(tried, 'no journey got that far');
  }
});

test('left to fight alone in the yard, the two neighbours are in the fight that is shown, and go back indoors before it is over', () => {
  let left = 0, shot = 0;
  for (let seed = 1; seed <= 6; seed++) {
    let s = send(seed, { mood: MOOD.max }); while (trip(s) && !trip(s).waiting) { s = copyState(s); s.nines.mood = MOOD.max; s = advanceDay(s); }
    if (!trip(s)) continue;
    const ids = trip(s).crewIds, { crew, rounds } = lastStand(s, 'x1'), acts = rounds.flat();
    assert.equal(crew.filter((id) => neighbour(id)).length, HELPERS.count); assert.equal(crew.findIndex((id) => neighbour(id)), crew.length - HELPERS.count, 'after the runners');
    assert.ok(ids.length >= crew.length - HELPERS.count);
    shot += acts.filter(([w, a]) => w === 'c' && neighbour(crew[a])).length; left += acts.filter(([w, a]) => w === 'w' && neighbour(crew[a])).length;
    assert.ok(!acts.some(([w, a, b, how]) => (w === 'd' && neighbour(crew[a])) || (w === 'e' && how === 2 && neighbour(crew[b]))), 'never down');
  }
  assert.ok(shot && left, `they shoot (${shot}) and go (${left})`);
});
