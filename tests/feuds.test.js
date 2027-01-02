// Runners and other tongs' runners: talk, unfinished business and settling it on a roof (core/feuds.js; DESIGN.md 2026-12-22).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { weeklyFeuds, tickFeuds, noteJobMeeting, haveWord, feudsOf, roofChance, readyFor, oddsInTen } from '../src/core/feuds.js';
import { noteRivalEncounter, mondayWord } from '../src/core/rivals.js';
import { resolveDecision } from '../src/core/decisions.js';
import { advanceDay } from '../src/core/time.js';
import { persuasion } from '../src/core/dossier.js';
import { loyaltyPoints } from '../src/core/loyalty.js';
import { standingOf } from '../src/core/fame.js';
import { FEUD, FEUD_TEXT } from '../src/data/feuds.js';
import { WORD_TEXT, FEUD_KINDS, wordLine } from '../src/data/rivals.js';
import { boot } from './nav-harness.js';

const game = (seed = 3) => { const s = createNewGame({ seed, startCrew: 'fresh', pyramid: true }); for (const o of s.crew) o.loyalty = 40; return s; };
const theirs = (s) => { const heads = new Set(s.rivals.tongs.map((t) => t.headId)); return s.rivals.cards.find((c) => c.tongId && !heads.has(c.id)); };
const meeting = (s, choiceId, success, op = s.crew[0], card = theirs(s)) => ({ jobId: 'j1', crewIds: [op.id], rival: { tongId: card.tongId, tong: 'x', name: card.name, district: card.home },
  events: [{ kind: 'twist', text: 'Rival crew' }, { crisis: 'twist_rival_crew', choiceId, success, actor: { id: op.id } }] });
/** A game with someone asking for a roof today. */
const asking = (seed = 3, choiceId = 'race', success = false) => {
  const s = game(seed);
  noteJobMeeting(s, meeting(s, choiceId, success));
  s.day = s.feuds.pairs[0].due; if (s.day % 10 === 4) s.day++;
  tickFeuds(s);
  return { s, msg: s.inbox.find((m) => m.kind === 'rooftop') };
};

test('a bad meeting on a job leaves unfinished business; a split that held is respect', () => {
  for (const [choice, ok, kind, by] of [['deal', true, 'respect', 'ours'], ['deal', false, 'unfinished', 'ours'], ['race', false, 'unfinished', 'ours'], ['race', true, 'unfinished', 'theirs'], ['abort', true, 'unfinished', 'theirs']]) {
    const s = game();
    noteRivalEncounter(s, meeting(s, choice, ok));
    const [p] = s.feuds.pairs;
    assert.equal(p.kind, kind, choice); assert.equal(p.by, by, choice);
    if (kind === 'unfinished') assert.ok(p.due >= s.day + FEUD.dueDays[0] && p.due <= s.day + FEUD.dueDays[1]);
    else assert.equal(p.due, null, 'a good split asks for nothing');
  }
});

test('they ask before they go, a week to answer, and one challenge a month at most', () => {
  const { s, msg } = asking();
  assert.ok(msg, 'the message comes'); assert.equal(msg.blocking, false);
  assert.deepEqual(msg.options.map((o) => o.id), ['go', 'go:press', 'go:wait', 'drop']);
  assert.equal(s.crew[0].history.some((h) => /roof/.test(h)), false, 'nobody goes without asking');
  const done = resolveDecision(s, msg.id, 'drop');
  const cards = done.rivals.cards.filter((c) => c.tongId).slice(5, 7);
  noteJobMeeting(done, meeting(done, 'race', false, done.crew[1], cards[0]));
  const asked = done.feuds.asked;
  for (let d = asked + 1; d < asked + FEUD.everyDays; d++) { done.day = d; tickFeuds(done); }
  assert.equal(done.inbox.filter((m) => m.kind === 'rooftop').length, 1, 'not twice in a month');
  done.day = asked + FEUD.everyDays + 1; if (done.day % 10 === 4) done.day++; tickFeuds(done);
  assert.equal(done.inbox.filter((m) => m.kind === 'rooftop').length, 2);
});

test('dropped or left unanswered costs our runner loyalty, once, and the matter closes; the other tong does nothing', () => {
  const { s, msg } = asking();
  const op = s.crew[0]; const was = loyaltyPoints(op); const rivals = JSON.stringify(s.rivals);
  const a = resolveDecision(s, msg.id, 'drop');
  assert.equal(loyaltyPoints(a.crew[0]), was + FEUD.dropLoyalty); assert.equal(a.feuds.pairs.length, 0); assert.equal(JSON.stringify(a.rivals), rivals);
  s.day = msg.payload.expiresDay; if (s.day % 10 === 4) s.day++;
  tickFeuds(s);
  assert.equal(msg.resolved, true); assert.equal(loyaltyPoints(op), was + FEUD.dropLoyalty); assert.equal(s.feuds.pairs.length, 0);
});

test('a runner who is hurt or out is not asked, cannot be sent, and the message waits for them', () => {
  const { s, msg } = asking();
  s.crew[0].condition.injury = 'serious'; s.crew[0].condition.injuryDays = 14;
  assert.equal(readyFor(s, s.crew[0]).ok, false);
  assert.equal(resolveDecision(s, msg.id, 'go').inbox.find((m) => m.id === msg.id).resolved, false);
  s.day = msg.payload.expiresDay + 3; tickFeuds(s);
  assert.equal(msg.resolved, false, 'still open'); assert.ok(msg.payload.expiresDay > s.day);
  const t = game(); noteJobMeeting(t, meeting(t, 'race', false)); t.crew[0].condition.injury = 'serious';
  t.day = t.feuds.pairs[0].due + 5; tickFeuds(t);
  assert.equal(t.inbox.some((m) => m.kind === 'rooftop'), false);
});

test('nobody dies on a roof: a loss is a light wound and dinner, a win is standing; heat, the table and other rolls never move', () => {
  let won = 0; let lost = 0; const kinds = new Set();
  for (let seed = 1; seed <= 120; seed++) {
    const { s, msg } = asking(seed);
    if (!msg) continue;
    s.crew[0].condition.injury = seed % 3 ? 'healthy' : 'light'; s.crew[0].condition.injuryDays = seed % 3 ? 0 : 2; s.crew[0].condition.fatigue = seed % 80;
    const before = structuredClone(s);
    const a = resolveDecision(s, msg.id, 'go');
    const op = a.crew[0]; const m = a.inbox.find((x) => x.id === msg.id);
    assert.equal(m.resolved, true); assert.doesNotMatch(m.payload.outcome, /[{}]/);
    assert.ok(['healthy', 'light'].includes(op.condition.injury)); assert.equal(a.crew.length, before.crew.length); assert.equal(a.memorial.length, 0);
    assert.equal(op.condition.awayUntil, s.day + 1, 'out tonight');
    for (const k of ['heat', 'heatBy', 'reputation', 'rngCounter', 'pyramid', 'halls', 'grudges']) assert.deepEqual(a[k], before[k], k);
    assert.deepEqual(a.rivals.book, before.rivals.book); assert.deepEqual(a.rivals.tongs, before.rivals.tongs); assert.deepEqual(a.rivals.cards, before.rivals.cards);
    if (/ beat /.test(op.history.at(-1))) { won++; assert.equal(a.cash, before.cash); assert.ok(standingOf(op) > standingOf(before.crew[0]) || standingOf(op) === 100); }
    else { lost++; assert.equal(a.cash, before.cash - FEUD.dinner); assert.equal(op.condition.injury, 'light'); assert.equal(standingOf(op), standingOf(before.crew[0])); }
    kinds.add(a.feuds.pairs[0].kind);
  }
  assert.ok(won > 10 && lost > 10, `${won} won, ${lost} lost`);
  assert.deepEqual([...kinds].sort(), ['respect', 'rivalry'], 'close: respect; one-sided: a rivalry');
});

test('a rivalry gets one rematch, in a later season, and then it is over or respect', () => {
  let over = 0;
  for (let seed = 1; seed <= 60; seed++) {
    let { s, msg } = asking(seed);
    if (!msg) continue;
    s = resolveDecision(s, msg.id, 'go');
    const p = s.feuds.pairs[0];
    if (p.kind !== 'rivalry') continue;
    assert.ok(p.due > 364, 'not this season');
    s.day = p.due; if (s.day % 10 === 4) s.day++;
    s.crew[0].condition.injury = 'healthy'; s.crew[0].condition.injuryDays = 0;
    tickFeuds(s);
    const again = s.inbox.find((m) => m.kind === 'rooftop' && !m.resolved);
    assert.match(again.body, /after that it is finished/);
    s = resolveDecision(s, again.id, 'go');
    assert.ok(!s.feuds.pairs.length || s.feuds.pairs[0].kind === 'respect');
    assert.ok(!s.feuds.pairs[0]?.due);
    if (s.feuds.pairs.length) continue;
    over += 1; // "that was the last time" holds: the same two are never drawn together again, on a job or off
    assert.deepEqual(s.feuds.done, [p.id]);
    const card = s.rivals.cards.find((c) => (c.runnerId ?? c.id) === p.rivalId);
    const am = { jobId: 'j', crewIds: [p.opId], rival: { name: card.name, tongId: card.tongId }, events: [{ crisis: 'twist_rival_crew', choiceId: 'abort', actor: { id: p.opId } }] };
    noteJobMeeting(s, am); assert.equal(s.feuds.pairs.length, 0);
    s.feuds.done = []; noteJobMeeting(s, am); assert.equal(s.feuds.pairs.length, 1, 'it would have, without the memory');
  }
  assert.ok(over > 0);
});

test('the better runner usually wins, an upset is always possible, and tired or hurt counts', () => {
  const s = game(); const op = s.crew[0]; const card = theirs(s);
  const even = roofChance(s, op, card);
  const strong = structuredClone(op); for (const k of Object.keys(strong.stats)) strong.stats[k] = 20;
  assert.ok(roofChance(s, strong, card) > even); assert.ok(roofChance(s, strong, card) < 1, 'even the best can lose it'); // the odds are the fight played ahead now, not a formula with a cap (2026-12-23)
  const tired = structuredClone(op); tired.condition.fatigue = 90; assert.ok(roofChance(s, tired, card) < even);
  assert.ok(oddsInTen(0) === 1 && oddsInTen(1) === 9, 'never a sure thing');
});

test('off screen: moments come about once a fortnight, stay few, reach The Word, and move no other roll', () => {
  let talk = 0; let asks = 0;
  for (const seed of [1, 2, 3, 4]) {
    const s = game(seed); const rng = s.rngCounter;
    for (let w = 1; w <= 52; w++) {
      s.day = w * 7; s.rivals.word = s.rivals.word.filter((x) => s.day - x.day < 28);
      const before = s.rivals.word.length; weeklyFeuds(s); if (s.rivals.word.length > before) talk++;
      if (s.rivals.word.length > before) {
        const view = mondayWord(s).find((v) => FEUD_KINDS.includes(v.kind));
        assert.ok(view?.runner && view.name, 'one of the Monday lines'); assert.doesNotMatch(wordLine(view), /[{}]/);
      }
      assert.ok(s.feuds.pairs.filter((p) => p.kind !== 'rivalry' && !p.proven).length <= FEUD.livePairs);
      for (let d = 1; d <= 7; d++) { s.day = w * 7 + d; tickFeuds(s); const m = s.inbox.find((x) => x.kind === 'rooftop' && !x.resolved); if (m) { asks++; m.resolved = true; s.feuds.pairs = s.feuds.pairs.filter((p) => p.id !== m.payload.pairId); } }
    }
    assert.equal(s.rngCounter, rng);
    assert.ok(s.crew.every((o) => o.condition.injury === 'healthy'), 'talk hurts nobody');
  }
  assert.ok(talk / 4 >= 12 && talk / 4 <= 30, `${talk / 4} moments a year`);
  assert.ok(asks > 0, 'talk alone can end on a roof');
});

test('The Word says it happened, never who won; every line has both names and no pronoun guessed', () => {
  assert.ok(WORD_TEXT.roof.every((l) => !/won|lost|beat|hurt/i.test(l)));
  for (const k of FEUD_KINDS) for (const l of WORD_TEXT[k]) { assert.match(l, /\{name\}/); assert.match(l, /\{runner\}/); }
  const all = JSON.stringify([FEUD_TEXT, FEUD_KINDS.map((k) => WORD_TEXT[k])]);
  assert.doesNotMatch(all, /\b(he|she|his|her|him|hers)\b/i);
});

test('a word ends it for the same loyalty; respect makes a name easier to sign', () => {
  const s = game(); const op = s.crew[0]; const card = theirs(s);
  noteJobMeeting(s, meeting(s, 'race', false));
  const id = s.feuds.pairs[0].id;
  const a = haveWord(s, id);
  assert.equal(a.feuds.pairs.length, 0); assert.equal(loyaltyPoints(a.crew[0]), loyaltyPoints(op) + FEUD.dropLoyalty); assert.equal(s.feuds.pairs.length, 1, 'the input is untouched');
  const asked = asking(); assert.equal(haveWord(asked.s, asked.s.feuds.pairs[0].id), asked.s, 'once a roof is asked for, the message is the answer');
  const plain = persuasion(a, card).parts.respect ?? 0;
  noteJobMeeting(a, meeting(a, 'deal', true));
  assert.equal(plain, 0); assert.equal(persuasion(a, card).parts.respect, FEUD.persuasion);
});

test('a player who answers nothing: loyalty and history are all that twenty weeks of it move', () => {
  let x = game(11); let y = structuredClone(x); y.feuds = null; let asked = 0;
  const strip = (s) => s.crew.map(({ loyalty, history, ...o }) => ({ ...o, history: history.filter((h) => !/told to drop it/.test(h)) }));
  for (let i = 0; i < 20 * 7; i++) { x = advanceDay(x); y = advanceDay(y); asked += x.inbox.some((m) => m.kind === 'rooftop' && m.day === x.day); }
  assert.ok(asked > 0, 'someone asked');
  for (const k of ['rngCounter', 'cash', 'heat', 'halls', 'jobs', 'pyramid']) assert.deepEqual(x[k], y[k], k);
  assert.deepEqual(strip(x), strip(y));
});

test('someone leaving closes it: no card, no runner, or signed with us', () => {
  for (const go of [(s) => { s.crew.shift(); }, (s) => { s.rivals.cards = s.rivals.cards.filter((c) => c.name !== theirs(s).name); }]) {
    const { s, msg } = asking(); go(s);
    assert.doesNotThrow(() => feudsOf(s, { opId: 'x' })); tickFeuds(s);
    assert.equal(msg.resolved, true); assert.equal(msg.payload.outcome, FEUD_TEXT.gone); assert.equal(s.feuds.pairs.length, 0);
  }
});

test('the day tick carries it, and an older save loads with nobody holding anything', async () => {
  let s = game(5); noteJobMeeting(s, meeting(s, 'race', false));
  for (let d = 0; d < 20; d++) s = advanceDay(s);
  assert.ok(s.inbox.some((m) => m.kind === 'rooftop'), 'asked within two weeks or so');
  const S = await import('../src/save/save.js');
  const old = game(6); old.version = 142; delete old.feuds;
  const loaded = await S.importSave({ text: async () => JSON.stringify(old) });
  assert.equal(loaded.version, SAVE_VERSION); assert.deepEqual(loaded.feuds, { pairs: [], asked: 0, done: [], shown: {}, teamAsked: 0 });
});

test('the message is a card with both faces, the odds and the cost; the runner\'s Career says what stands and offers a word', async () => {
  const { s, msg } = asking();
  let app = await boot({ state: s });
  app.click('open-message', msg.id);
  const html = app.html();
  assert.match(html, /about \d in 10 to win/); assert.match(html, /−4 loyalty/); assert.match(html, /Nobody dies/);
  assert.match(html, new RegExp(`data-action="decide" data-id="${msg.id}" data-option="go"`));
  const t = game(); noteJobMeeting(t, meeting(t, 'race', false));
  app = await boot({ state: t });
  app.click('open-op', t.crew[0].id); app.click('op-tab', 'career');
  assert.match(app.html(), /Unfinished business/); assert.match(app.html(), /data-action="feud-word"/);
  app.click('feud-word', t.feuds.pairs[0].id);
  assert.doesNotMatch(app.html(), /Unfinished business/);
});
