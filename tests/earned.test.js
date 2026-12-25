// Earned traits, group 1 (owner's list and calls, 2026-10-26). Run with: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer } from '../src/core/jobs.js';
import { effectiveStat, crewRoll, setInjury, INJURY_DAYS, HURT_NOTE } from '../src/core/crew.js';
import * as E from '../src/core/earned.js';
import { EARNED_TRAITS } from '../src/data/earnedTraits.js';
import { playMission, carefulPolicy, playWeeks, arm } from './play.js';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { importSave } = await import('../src/save/save.js');

const game = (seed = 1) => createNewGame({ seed, startCrew: 'fresh' });
const roll = (op, stat, success, extra = {}) => ({ kind: 'roll', actor: { id: op.id, handle: op.handle }, stat, success, notes: [], ...extra });
const hurtEvent = (op, severity = 'light') => ({ kind: 'roll', actor: { id: op.id, handle: op.handle }, stat: 'cool', success: false, notes: [], injury: { id: op.id, handle: op.handle, severity } });
const job = (s, events, crew, extra = {}) => E.afterJob(s, { events, district: 'docks', clientId: null, outcome: 'completed', crewIds: crew.map((o) => o.id), ...extra });
const has = (op, id) => !!E.earnedOf(op, id);
const notes = (r) => r.notes.join(', ');

test('Steady Under Fire: cool or combat held after a crewmate is hurt; +1 cool while someone else is hurt', () => {
  const s = game(); const [a, b] = s.crew;
  for (let i = 0; i < 3; i++) job(s, [hurtEvent(b), roll(a, 'cool', true)], [a, b]);
  assert.ok(has(a, 'steady_under_fire'));
  assert.match(notes(crewRoll([a], 'cool', { lead: { op: a, value: 10, notes: [] }, job: { district: 'docks', injured: [b.id], rolled: [a.id] } })), /Steady Under Fire \+1/);
  assert.doesNotMatch(notes(crewRoll([a], 'cool', { lead: { op: a, value: 10, notes: [] }, job: { district: 'docks', injured: [], rolled: [a.id] } })), /Steady/);
});

test('Clinic Hands: three medical passes; then a lightly hurt crewmate is back a day sooner', () => {
  let s = game(2); const medic = s.crew.find((o) => o.role === 'medic'); const mate = s.crew.find((o) => o !== medic);
  job(s, [roll(medic, 'medical', true), roll(medic, 'medical', true), roll(medic, 'medical', true)], [medic]);
  assert.ok(has(medic, 'clinic_hands'));
  setInjury(mate, 'light');
  const days = mate.condition.injuryDays;
  s.jobs = []; addOffer(s, 'container409');
  s = M.startMission(s, s.jobs[0].id, [medic.id, mate.id], 'stealth');
  s.activeMission.queue = [{ type: 'beat', index: 0 }];
  s = M.revealBeat(s);
  const after = s.crew.find((o) => o.id === mate.id);
  if (after.condition.injury === 'light') assert.equal(after.condition.injuryDays, days - 1);
  assert.ok(s.inbox.find((m) => m.type === 'report').timeline.outcome.some((o) => /Clinic Hands/.test(o.text)));
});

test('Clean Professional: twenty-five jobs in a row without causing heat; causing some starts it again, an abandoned job does not', () => {
  const s = game(3); const op = s.crew[0];
  const clean = (n) => { for (let i = 0; i < n; i++) job(s, [roll(op, 'stealth', true)], [op]); };
  clean(24);
  job(s, [roll(op, 'stealth', false, { outcomeCost: { heat: 1 } })], [op]);
  clean(24);
  job(s, [roll(op, 'stealth', true)], [op], { outcome: 'aborted' });
  assert.ok(!has(op, 'clean_professional'), 'the heat started it again, and an abandoned job is not a finished one');
  clean(1);
  assert.ok(has(op, 'clean_professional'), 'the abandoned job did not break the run');
});

/** The cutter crisis with one weak roller, the others along: played until the roll fails. pros: who has the trait, by place in the crew. */
function slip(pros, { hurt = null, steps = 1 } = {}) {
  for (let seed = 1; seed <= 200; seed++) {
    let s = game(3); s.seed = seed;
    s.jobs = []; addOffer(s, 'container409');
    for (const o of s.crew) { o.stats.stealth = 1; o.traits = []; }
    for (const i of pros) s.crew[i].earned = [{ id: 'clean_professional', day: 1 }];
    s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 2).map((o) => o.id), 'loud');
    if (hurt != null) s.crew[hurt].condition.injury = 'critical';
    s.activeMission.queue = [...Array(steps).fill({ type: 'crisis', id: 'cutter' }), { type: 'beat', index: 0 }]; s.activeMission.step = 0;
    const before = s.activeMission.extraHeat;
    for (let i = 0; i < steps; i++) s = M.chooseOption(s, 'shadow');
    const events = s.activeMission.events.slice(-steps);
    if (events.every((e) => !e.success)) return { s, events, heat: s.activeMission.extraHeat - before };
  }
  throw new Error('never saw the failed rolls');
}

test('Clean Professional: anyone\'s failed roll that adds heat adds 1 less, once a job, however many are along, and the report says who', () => {
  const none = slip([]);
  const roller = none.s.crew.findIndex((o) => o.id === none.events[0].actor.id);
  const other = 1 - roller;
  assert.equal(none.heat, 1);
  assert.equal(slip([roller]).heat, 0, 'their own roll');
  const covered = slip([other]);
  assert.equal(covered.heat, 0, 'a crewmate\'s roll');
  const line = `${covered.s.crew[other].handle} keeps it quiet, so it draws 1 less heat (Clean Professional).`;
  assert.ok(covered.events[0].report.endsWith(line));
  assert.equal(covered.s.activeMission.report.filter((r) => r.includes(line)).length, 1, 'on the roll\'s own report line');
  assert.equal(slip([0, 1]).heat, 0, 'two of them save one, not two');
  assert.equal(slip([0, 1], { steps: 2 }).heat, 1, 'the second slip costs in full');
  assert.equal(slip([other], { hurt: other }).heat, 1, 'not from someone at death\'s door');
});

test('Clean Professional covers a failed incident too, and never takes off heat that was not added', () => {
  let saved = 0, free = 0;
  for (let seed = 1; seed <= 60; seed++) {
    let s = game(seed); s.jobs = []; addOffer(s, 'container409');
    for (const o of s.crew) { o.traits = []; o.earned = [{ id: 'clean_professional', day: 1 }]; for (const k of Object.keys(o.stats)) o.stats[k] = 2; }
    s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 2).map((o) => o.id), 'stealth');
    for (let g = 0; g < 40 && !s.activeMission.done && !s.activeMission.pending && !s.activeMission.critical && !s.activeMission.battle; g++) {
      const type = M.currentStep(s.activeMission)?.type; const was = s.activeMission;
      s = type === 'beat' ? M.revealBeat(s) : type === 'zone' ? M.enterZone(s) : type === 'incident' ? M.runIncident(s) : type === 'crisis' ? M.chooseOption(s, M.describeCrisis(s).choices.find((c) => c.available).id) : s;
      if (s.activeMission === was) break;
      if (type !== 'incident') continue;
      const e = s.activeMission.events.slice(was.events.length).find((x) => x.incident && x.kind === 'roll');
      if (!e || e.success) continue;
      const covers = !was.cleanUsed && (e.outcomeCost.heat ?? 0) > 0 && !!s.activeMission.cleanUsed;
      if (covers) { saved++; assert.match(e.report, /keeps it quiet/); }
      if (!(e.outcomeCost.heat > 0)) { free++; assert.equal(!!s.activeMission.cleanUsed, !!was.cleanUsed, 'nothing to cover, nothing spent'); }
    }
  }
  assert.ok(saved && free, `covered ${saved}, no heat ${free}`);
});

test('Ghost Driver: five clean piloting passes in escapes; +1 piloting in escapes only, as written', () => {
  const s = game(4); const d = s.crew.find((o) => o.role === 'driver');
  for (let i = 0; i < 5; i++) job(s, [roll(d, 'piloting', true)], [d]);
  assert.ok(!has(d, 'ghost_driver'), 'piloting that was not an escape does not count');
  for (let i = 0; i < 5; i++) job(s, [roll(d, 'piloting', true, { situations: ['escape'] })], [d]);
  assert.ok(has(d, 'ghost_driver'));
  const at = (situations) => crewRoll([d], 'piloting', { job: { district: 'docks', injured: [], rolled: [d.id], situations } });
  assert.equal(at(['escape']).value, at([]).value + 1);
  assert.match(notes(at(['escape'])), /Ghost Driver \+1/);
});

test('Scarred: a critical wound, healed; +1 cool when someone is hurt or squaring up, and wounds take a day longer', () => {
  const s = game(5); const op = s.crew[0];
  setInjury(op, 'critical'); E.noteInjury(s, op, 'critical');
  assert.ok(has(op, 'shaky'), 'a near-fatal wound leaves them shaky');
  E.dailyTraits(s);
  assert.ok(!has(op, 'scarred'), 'not while still hurt');
  setInjury(op, 'healthy');
  E.dailyTraits(s);
  assert.ok(has(op, 'scarred'));
  setInjury(op, 'light');
  assert.equal(op.condition.injuryDays, INJURY_DAYS.light + 1);
  const at = (situations) => crewRoll([op], 'cool', { job: { district: 'docks', injured: [], rolled: [op.id], situations } });
  for (const sit of ['injury', 'threat']) assert.match(notes(at([sit])), /Scarred \+1/);
  assert.doesNotMatch(notes(at(['crowd'])), /Scarred/);
});

test('Scarred: the third serious wound, once healed; never two, never light ones; once only', () => {
  const s = game(5); const op = s.crew[0];
  const wound = (severity) => { s.day += 20; setInjury(op, severity); E.noteInjury(s, op, severity); E.dailyTraits(s); };
  const heal = () => { setInjury(op, 'healthy'); E.dailyTraits(s); };
  for (const severity of ['light', 'light', 'light', 'serious', 'serious']) { wound(severity); heal(); }
  assert.ok(!has(op, 'scarred'), 'two serious wounds are not enough');
  wound('serious');
  assert.ok(!has(op, 'scarred'), 'not while still hurt');
  heal(); E.dailyTraits(s);
  assert.equal(op.earned.filter((e) => e.id === 'scarred').length, 1);
});

test('Shaky: two injuries in a week; −1 cool (−1 more alone on side work); settles after three clean jobs', () => {
  const s = game(6); const op = s.crew[0];
  E.noteInjury(s, op, 'light');
  assert.ok(!has(op, 'shaky'));
  s.day += 3; E.noteInjury(s, op, 'light');
  assert.ok(has(op, 'shaky'));
  assert.match(effectiveStat(op, 'cool').notes.join(), /Shaky −1/);
  assert.match(notes(crewRoll([op], 'social', { job: { side: true, solo: true, district: 'docks' } })), /Shaky, alone −1/);
  for (let i = 0; i < 3; i++) job(s, [roll(op, 'cool', true)], [op]);
  assert.ok(!has(op, 'shaky'), 'settled');
});

test('Riding High: three clean jobs in a row; +1 on their first roll; gone after a failed roll or a week idle', () => {
  const s = game(7); const op = s.crew[0];
  for (let i = 0; i < 3; i++) job(s, [roll(op, 'cool', true)], [op]);
  assert.ok(has(op, 'riding_high'));
  const first = crewRoll([op], 'cool', { job: { district: 'docks', injured: [], rolled: [] } });
  const later = crewRoll([op], 'cool', { job: { district: 'docks', injured: [], rolled: [op.id] } });
  assert.equal(first.value, later.value + 1);
  job(s, [roll(op, 'cool', false)], [op]);
  assert.ok(!has(op, 'riding_high'), 'a failed roll ends it');
  for (let i = 0; i < 3; i++) job(s, [roll(op, 'cool', true)], [op]);
  s.day += 7; E.dailyTraits(s);
  assert.ok(!has(op, 'riding_high'), 'a week idle ends it');
});

test('District Rhythm: four jobs in one district in three weeks; +1 first roll there, −1 elsewhere; fades after two jobs away', () => {
  const s = game(8); const op = s.crew[0];
  const work = (n, gap) => { for (let i = 0; i < n; i++) { s.day += gap; job(s, [roll(op, 'cool', true)], [op]); } };
  work(6, 7);
  assert.ok(!has(op, 'district_rhythm'), 'a job a week is too few');
  s.day += 21; work(3, 6);
  assert.ok(!has(op, 'district_rhythm'), 'three are not enough');
  work(1, 6);
  assert.ok(E.earnedOf(op, 'district_rhythm', { district: 'docks' }));
  const at = (district) => crewRoll([op], 'cool', { job: { district, injured: [], rolled: [] } }).value;
  assert.equal(at('docks') - at('oldTown'), 2 + 0, 'one up at home, one down away');
  job(s, [], [op], { district: 'oldTown' }); job(s, [], [op], { district: 'oldTown' });
  assert.ok(!has(op, 'district_rhythm'));
});

test('Known Face: trouble on two jobs in one district; −1 stealth, +1 social there; fades after two quiet weeks', () => {
  const s = game(9); const op = s.crew[0];
  const trouble = (district) => job(s, [roll(op, 'stealth', false, { outcomeCost: { heat: 1 } })], [op], { district });
  trouble('docks'); trouble('oldTown');
  assert.ok(!has(op, 'known_face'), 'one in each district is not enough');
  trouble('docks');
  assert.ok(E.earnedOf(op, 'known_face', { district: 'docks' }));
  const jd = { district: 'docks', injured: [], rolled: [op.id] };
  assert.match(notes(crewRoll([op], 'stealth', { job: jd })), /Known Face −1/);
  assert.match(notes(crewRoll([op], 'social', { job: jd })), /Known Face \+1/);
  assert.doesNotMatch(notes(crewRoll([op], 'social', { job: { ...jd, district: 'oldTown' } })), /Known Face/);
  s.day += 14; E.dailyTraits(s);
  assert.ok(!has(op, 'known_face'));
});

test('Second Wind: twice made the last roll count while hurt; shrugs it off once a job; spent after three', () => {
  const s = game(10); const op = s.crew[0];
  for (let i = 0; i < 2; i++) job(s, [roll(op, 'cool', true, { notes: [HURT_NOTE] })], [op]);
  assert.ok(has(op, 'second_wind'));
  op.condition.injury = 'light';
  const fresh = crewRoll([op], 'cool', { job: { district: 'docks', injured: [], rolled: [], secondWindUsed: [] } });
  const used = crewRoll([op], 'cool', { job: { district: 'docks', injured: [], rolled: [], secondWindUsed: [op.id] } });
  assert.equal(fresh.value, used.value + 2);
  for (let i = 0; i < 3; i++) E.spendSecondWind(s, op);
  assert.ok(!has(op, 'second_wind'), 'used up');
});

test("Client's Favourite: three clean jobs for one client; fades when one of theirs goes wrong", () => {
  const s = game(11); const op = s.crew[0];
  for (let i = 0; i < 3; i++) job(s, [roll(op, 'social', true)], [op], { clientId: 'fung' });
  assert.ok(E.earnedOf(op, 'client_favourite', { client: 'fung' }));
  job(s, [], [op], { clientId: 'fung', outcome: 'aborted' });
  assert.ok(!has(op, 'client_favourite'));
});

test("Client's Favourite: the note names the client; a save with the client stored whole is repaired (v68)", async () => {
  const s = game(11); const op = s.crew[0];
  for (let i = 0; i < 3; i++) job(s, [roll(op, 'social', true)], [op], { clientId: 'fung' });
  const line = (st) => st.inbox.find((x) => x.kind === 'crewnotes').payload.lines.find((l) => l.key.startsWith('client_favourite:'));
  const m = line(s);
  assert.equal(m.subject, `${op.handle}: Client's Favourite (Auntie Fung)`);
  assert.ok(m.body.startsWith(`Auntie Fung considers ${op.handle} a favourite now. (`));
  // The same save as the bug wrote it: the record where the id belongs, and its text.
  const { CLIENTS } = await import('../src/data/clients.js');
  const fung = CLIENTS.find((c) => c.id === 'fung');
  const old = structuredClone(s);
  old.version = 67;
  const bad = (t) => t.replaceAll('Auntie Fung', '[object Object]');
  old.crew[0].earned.find((e) => e.id === 'client_favourite').client = structuredClone(fung);
  old.crew[0].history = old.crew[0].history.map(bad);
  for (const x of old.inbox.filter((y) => y.kind === 'crewnotes')) { x.subject = bad(x.subject); x.body = bad(x.body); x.payload.lines.forEach((l) => { l.subject = bad(l.subject); l.body = bad(l.body); }); }
  old.jobs.push({ id: 'job-x', templateId: old.jobs[0].templateId, clientId: structuredClone(fung), days: 1, payMult: 1, threatDelta: 0, twist: null, hinted: false, offeredDay: old.day, expiresDay: old.day + 6 });
  old.clients = { ...old.clients, '[object Object]': 60 };
  const r = await importSave({ text: async () => JSON.stringify(old) });
  const up = r.state ?? r;
  assert.equal(up.version, SAVE_VERSION);
  assert.doesNotMatch(JSON.stringify(up), /\[object Object\]/);
  assert.ok(E.earnedOf(up.crew[0], 'client_favourite', { client: 'fung' }));
  assert.equal(up.jobs.find((j) => j.id === 'job-x').clientId, 'fung');
  assert.deepEqual(line(up), m);
});

test('Synergy (crew_anchor): twelve jobs together, both unhurt; +1 cool together; shaken for a job after the partner goes critical', () => {
  const s = game(12); const [a, b] = s.crew;
  for (let i = 0; i < E.NEEDS.crewAnchor - 1; i++) job(s, [], [a, b]);
  assert.ok(!E.earnedOf(a, 'crew_anchor', { partner: b.id }), 'not one job early');
  job(s, [], [a, b]);
  assert.ok(E.earnedOf(a, 'crew_anchor', { partner: b.id }) && E.earnedOf(b, 'crew_anchor', { partner: a.id }));
  assert.match(effectiveStat(a, 'cool', { crew: [a, b] }).notes.join(), /synergy with/); // shown as Synergy since 2026-11-03 (was Crew Anchor)
  assert.doesNotMatch(effectiveStat(a, 'cool', { crew: [a] }).notes.join(), /synergy with/);
  E.noteInjury(s, b, 'critical');
  assert.match(effectiveStat(a, 'cool', { crew: [a] }).notes.join(), /shaken/);
  job(s, [], [a]);
  assert.doesNotMatch(effectiveStat(a, 'cool', { crew: [a] }).notes.join(), /shaken/);
});

test('at most two temporary traits: a third replaces the oldest; lasting ones are kept', () => {
  const s = game(13); const op = s.crew[0];
  E.earn(s, op, 'ghost_driver');
  E.earn(s, op, 'shaky'); E.earn(s, op, 'riding_high'); E.earn(s, op, 'second_wind');
  const temps = op.earned.filter((e) => EARNED_TRAITS[e.id].kind === 'temporary').map((e) => e.id);
  assert.deepEqual(temps, ['riding_high', 'second_wind']);
  assert.ok(has(op, 'ghost_driver'));
  const line = s.inbox.find((m) => m.kind === 'crewnotes').payload.lines.find((l) => l.subject === `${op.handle}: no longer Shaky`);
  assert.ok(line, 'the fade joins the day\'s crew updates');
  assert.match(line.body, /Second Wind has pushed out Shaky/, 'it names what took its place');
});

test('progress is hidden: nothing says anything until a trait is earned, then Joss explains and history records it', () => {
  const s = game(14); const d = s.crew.find((o) => o.role === 'driver');
  const inbox = s.inbox.length;
  const names = Object.values(EARNED_TRAITS).map((t) => t.name);
  // Two districts in turn: four jobs in one would earn District Rhythm too (since 2026-12-24), and two notes share a "Crew updates" message.
  for (let i = 0; i < 4; i++) job(s, [roll(d, 'piloting', true, { situations: ['escape'] })], [d], { district: i % 2 ? 'oldTown' : 'docks' });
  const extra = s.inbox.slice(0, s.inbox.length - inbox);
  assert.ok(!has(d, 'ghost_driver'));
  assert.ok(extra.every((m) => names.some((n) => m.subject === `${d.handle}: ${n}`)), 'only earned notes (here Riding High), no "4/5" progress');
  job(s, [roll(d, 'piloting', true, { situations: ['escape'] })], [d]);
  // A day's crew news shares one message (2026-11-12): the note is one of its lines.
  const note = s.inbox.filter((m) => m.kind === 'crewnotes').flatMap((m) => m.payload.lines).find((l) => l.subject.endsWith('Ghost Driver'));
  assert.equal(note.subject, `${d.handle}: Ghost Driver`);
  assert.match(note.body, /Five clean exits/);
  assert.ok(d.history.some((h) => /Ghost Driver/.test(h)));
});

test('no trait ever takes a choice away: the same choices are open with every trait as without', () => {
  let s = game(15);
  s.jobs = []; addOffer(s, 'clinic');
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 2).map((o) => o.id), 'stealth');
  const open = () => M.describeCrisis(s).choices.map((c) => `${c.id}:${c.available}`);
  s.activeMission.queue = [{ type: 'crisis', id: 'collectors' }, { type: 'beat', index: 0 }]; s.activeMission.step = 0;
  const before = open();
  for (const op of s.crew) for (const id of Object.keys(EARNED_TRAITS)) op.earned = [...(op.earned ?? []), { id, day: 1, district: 'oldTown', client: 'fung', partner: s.crew[1].id }];
  assert.deepEqual(open(), before);
});

test('a season of play earns some traits and keeps every promise', () => {
  const { state, deaths } = playWeeks(16, 21, carefulPolicy, { startCrew: 'fresh' });
  assert.equal(deaths, 0);
  const earned = state.crew.flatMap((o) => (o.earned ?? []).map((e) => e.id));
  assert.ok(earned.length > 0, 'somebody became something');
  for (const op of state.crew) assert.ok((op.earned ?? []).filter((e) => EARNED_TRAITS[e.id].kind === 'temporary').length <= E.MAX_TEMPORARY);
});

test('a v18 save upgrades with no earned traits yet', async () => {
  const s = game(17);
  for (const op of s.crew) { delete op.earned; delete op.track; }
  s.version = 18;
  const loaded = await importSave({ text: async () => JSON.stringify(s) });
  assert.equal(loaded.version, SAVE_VERSION);
  for (const op of loaded.crew) { assert.deepEqual(op.earned, []); assert.deepEqual(op.track, {}); }
});

// --- group 2: situations ---------------------------------------------------------

const at = (op, stat, situations, more = {}) => crewRoll([op], stat, { job: { district: 'docks', injured: [], rolled: [op.id], situations, ...more } });

test('Light-Fingered: four stealth passes getting in somewhere; +1 stealth on entry, not in a chase', () => {
  const s = game(30); const op = s.crew[0];
  for (let i = 0; i < 4; i++) job(s, [roll(op, 'stealth', true, { situations: ['entry'] })], [op]);
  assert.ok(has(op, 'light_fingered'));
  assert.equal(at(op, 'stealth', ['entry']).value, at(op, 'stealth', []).value + 1);
  assert.equal(at(op, 'stealth', ['entry', 'escape']).value, at(op, 'stealth', []).value, 'not in a chase');
});

test('Crowd Reader: four social or cool passes with a crowd around; +1 social there', () => {
  const s = game(31); const op = s.crew[0];
  for (let i = 0; i < 4; i++) job(s, [roll(op, i % 2 ? 'social' : 'cool', true, { situations: ['crowd'] })], [op]);
  assert.ok(has(op, 'crowd_reader'));
  assert.match(notes(at(op, 'social', ['crowd'])), /Crowd Reader \+1/);
});

test('Wirewise: four tech passes on street hardware; +1 tech there, not on corporate systems', () => {
  const s = game(32); const op = s.crew[0];
  for (let i = 0; i < 4; i++) job(s, [roll(op, 'tech', true, { situations: ['street-tech'] })], [op]);
  assert.ok(has(op, 'wirewise'));
  assert.match(notes(at(op, 'tech', ['street-tech'])), /Wirewise \+1/);
  assert.doesNotMatch(notes(at(op, 'tech', ['street-tech', 'corp-tech'])), /Wirewise/);
});

test('Corner Fighter: three combat passes in fights; +1 combat in a fight once someone is hurt', () => {
  const s = game(33); const [op, mate] = s.crew;
  for (let i = 0; i < 3; i++) job(s, [roll(op, 'combat', true, { situations: ['fight'] })], [op]);
  assert.ok(has(op, 'corner_fighter'));
  assert.doesNotMatch(notes(at(op, 'combat', ['fight'])), /Corner Fighter/);
  assert.match(notes(at(op, 'combat', ['fight'], { injured: [mate.id] })), /Corner Fighter \+1/);
});

test('Rattled by Sirens: two failures in front of the police, or a night in the cells; −1 cool there; fades after facing them twice', () => {
  const s = game(34); const op = s.crew[0];
  for (let i = 0; i < 2; i++) job(s, [roll(op, 'social', false, { situations: ['police', 'law'] })], [op]);
  assert.ok(has(op, 'rattled_by_sirens'));
  assert.match(notes(at(op, 'cool', ['police'])), /Rattled by Sirens −1/);
  assert.doesNotMatch(notes(at(op, 'cool', ['law'])), /Rattled/, 'customs are the law, not the sirens');
  job(s, [roll(op, 'cool', true, { situations: ['police'] }), roll(op, 'social', true, { situations: ['police'] })], [op]);
  assert.ok(!has(op, 'rattled_by_sirens'));
});

test('a side task that ends with someone held by the police leaves them Rattled by Sirens', async () => {
  const S = await import('../src/core/sidetasks.js');
  const { advanceDay } = await import('../src/core/time.js');
  let rattled = false;
  for (let seed = 1; seed <= 80 && !rattled; seed++) {
    let s = game(seed);
    s.sideBoard = ['forklift_relief'];
    const op = s.crew[0]; op.stats.piloting = 1;
    s = advanceDay(advanceDay(S.sendOnSideTask(s, 'forklift_relief', [op.id])));
    const back = s.crew.find((o) => o.id === op.id);
    if (s.inbox.some((m) => /held by the police/.test(m.body))) { assert.ok(E.earnedOf(back, 'rattled_by_sirens')); rattled = true; }
  }
  assert.ok(rattled, 'saw someone held');
});

test('Short Fuse: two failures keeping the peace under threat; +1 combat, −1 social there; a third time and they become a Hothead', () => {
  const s = game(35); const op = s.crew.find((o) => !o.traits.includes('hothead'));
  const flare = () => job(s, [roll(op, 'social', false, { situations: ['threat'] }), roll(op, 'cool', false, { situations: ['threat'] })], [op]);
  flare();
  assert.ok(has(op, 'short_fuse'));
  assert.match(notes(at(op, 'combat', ['threat'])), /Short Fuse \+1/);
  assert.match(notes(at(op, 'social', ['threat'])), /Short Fuse −1/);
  for (let i = 0; i < 3; i++) job(s, [roll(op, 'stealth', true)], [op]);
  assert.ok(!has(op, 'short_fuse'), 'three calm jobs settle it');
  flare(); for (let i = 0; i < 3; i++) job(s, [roll(op, 'stealth', true)], [op]);
  flare();
  assert.ok(op.traits.includes('hothead'), 'the third time it sticks');
  assert.ok(!has(op, 'short_fuse'));
});

test('Burned Out: tech or neural work failing them twice within three jobs; −1 tech and cool, −1 more on neural work; three days of rest', () => {
  const s = game(36); const op = s.crew[0];
  job(s, [roll(op, 'tech', false)], [op]);
  job(s, [roll(op, 'cool', false, { situations: ['neural'] })], [op]);
  assert.ok(has(op, 'burned_out'));
  assert.match(effectiveStat(op, 'tech').notes.join(), /Burned Out −1/);
  assert.match(notes(at(op, 'tech', ['neural'])), /Burned Out \(neural work\) −1/);
  s.day += 2; E.dailyTraits(s);
  assert.ok(has(op, 'burned_out'), 'not rested enough yet');
  s.day += 1; E.dailyTraits(s);
  assert.ok(!has(op, 'burned_out'));
});

test('Overconfident: four very hard rolls (difficulty 14+) in a row; +1 on very hard rolls, −1 on the safest option; gone after a failure', () => {
  const s = game(37); const op = s.crew[0];
  for (let i = 0; i < 4; i++) job(s, [roll(op, 'cool', true, { need: 23 })], [op]); // difficulty 13: hard, not very hard
  assert.ok(!has(op, 'overconfident'));
  for (let i = 0; i < 4; i++) job(s, [roll(op, 'cool', true, { need: 24 })], [op]);
  assert.ok(has(op, 'overconfident'));
  assert.match(notes(at(op, 'cool', [], { difficulty: 14 })), /Overconfident \+1/);
  assert.doesNotMatch(notes(at(op, 'cool', [], { difficulty: 13 })), /Overconfident/);
  assert.match(notes(at(op, 'cool', [], { difficulty: 4, safest: true })), /beneath them/);
  job(s, [roll(op, 'cool', false, { need: 12 })], [op]);
  assert.ok(!has(op, 'overconfident'));
});

test('Overconfident marks only the easiest option of a real crisis as beneath them', () => {
  let s = game(38);
  s.jobs = []; addOffer(s, 'clinic');
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 2).map((o) => o.id), 'stealth');
  for (const op of s.crew) op.earned = [{ id: 'overconfident', day: 1 }];
  s.activeMission.queue = [{ type: 'crisis', id: 'collectors' }, { type: 'beat', index: 0 }]; s.activeMission.step = 0;
  const reasons = Object.fromEntries(M.describeCrisis(s).choices.filter((c) => c.available && c.riskReason).map((c) => [c.id, c.riskReason]));
  assert.match(reasons.hide, /beneath them/, 'hide (difficulty 5) is the easy way');
  assert.doesNotMatch(reasons.anchor, /beneath them/);
});

test('Ghost Driver sheds a point of heat on a clean getaway that costs heat', () => {
  let shed = 0;
  for (let seed = 1; seed <= 40; seed++) {
    let s = game(seed);
    s.jobs = []; addOffer(s, 'warehouse');
    const d = s.crew.find((o) => o.role === 'driver');
    d.earned = [{ id: 'ghost_driver', day: 1 }]; d.stats.piloting = 20;
    s = M.startMission(s, s.jobs[0].id, [d.id], 'stealth');
    s.activeMission.queue = [{ type: 'crisis', id: 'toll' }, { type: 'beat', index: 0 }]; s.activeMission.step = 0;
    s = M.chooseOption(s, 'ram'); // costs heat +2 whatever the roll
    const e = s.activeMission.events.find((x) => x.choiceId === 'ram');
    if (e.success) { assert.equal(e.saved, 'Ghost Driver: one less heat'); shed++; }
  }
  assert.ok(shed > 20);
});

// --- the squad run (retuned 2026-10-27): incidents and saves count, for less ---------------------

test('incidents count a quarter of a crisis roll towards a trait, saves a half', () => {
  assert.deepEqual(E.WEIGHT, { crisis: 1, save: 0.5, incident: 0.25 });
  const s = game(3); const [a, b] = s.crew;
  const lock = (op) => roll(op, 'stealth', true, { incident: 'lock', situations: ['entry', 'street-tech'] });
  for (let i = 0; i < 15; i++) job(s, [lock(a)], [a]);
  assert.ok(!has(a, 'light_fingered'), 'fifteen locks are not quite four break-ins');
  job(s, [lock(a)], [a]);
  assert.ok(has(a, 'light_fingered'), 'sixteen are');
  const patch = (op) => ({ kind: 'save', via: 'patch', actor: { id: op.id, handle: op.handle }, stat: 'medical', success: true, notes: [] });
  for (let i = 0; i < 5; i++) job(s, [patch(b)], [b]);
  assert.ok(!has(b, 'clinic_hands'));
  job(s, [patch(b)], [b]);
  assert.ok(has(b, 'clinic_hands'), 'six patch-ups make Clinic Hands');
});

test('an incident failure does not break a run of clean jobs; only crisis rolls decide that', () => {
  const s = game(4); const [a] = s.crew;
  for (let i = 0; i < 3; i++) job(s, [roll(a, 'stealth', true), roll(a, 'tech', false, { incident: 'camera', situations: ['corp-tech'] })], [a]);
  assert.ok(has(a, 'riding_high'));
});

test('everyone on the job counts towards traits, outside the inside team too', () => {
  let s = game(5);
  s.jobs = []; addOffer(s, 'container409');
  const [a, b, c, d] = s.crew.map((o) => o.id);
  arm(s, c, 'drone');
  s = M.startMission(s, s.jobs[0].id, [a, b], 'stealth', { overwatch: { id: c, kit: 'drone' }, wheels: d });
  s = M.closeMission(playMission(s, carefulPolicy).state);
  for (const id of [c, d]) assert.ok(Object.keys(s.crew.find((o) => o.id === id).track?.together ?? {}).length > 0, `${id} worked the job with the others`);
});

test('a day\'s crew news is one message; a Synergy is one line for the pair', async () => {
  const s = game(3);
  const [a, b, c] = s.crew;
  const { crewNote } = await import('../src/core/earned.js');
  crewNote(s, { key: 'k1', who: [a.id], subject: `${a.handle}: One`, body: 'x' });
  assert.equal(s.inbox[0].subject, `${a.handle}: One`, 'one line reads as itself');
  crewNote(s, { key: 'k2', who: [b.id, c.id], subject: `${b.handle}: Two`, body: 'y' });
  crewNote(s, { key: 'k2', who: [b.id, c.id], subject: `${c.handle}: Two`, body: 'y' });
  assert.equal(s.inbox.filter((m) => m.kind === 'crewnotes').length, 1);
  assert.equal(s.inbox[0].subject, 'Crew updates (2)', 'the repeated pair key adds no line');
  assert.equal(s.inbox[0].read, false);
});

test('two Synergies on one day keep unique inbox ids', async () => {
  let s = game(3);
  const [a, b, c] = s.crew;
  for (const p of [b, c]) a.track = { ...(a.track ?? {}), together: { ...(a.track?.together ?? {}), [p.id]: 99 } };
  const { uniqueInboxId } = await import('../src/core/earned.js');
  s.inbox.unshift({ id: 'x-1', subject: 'one' });
  assert.equal(uniqueInboxId(s, 'x-1'), 'x-1-2');
  assert.equal(uniqueInboxId(s, 'x-9'), 'x-9');
});

test('a v23 save with two messages sharing an id upgrades to two ids', async () => {
  globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  const { importSave } = await import('../src/save/save.js');
  const { SAVE_VERSION } = await import('../src/core/state.js');
  const s = structuredClone(game(4));
  s.version = 23;
  s.inbox = [{ id: 'earned-r2-crew_anchor-14', subject: 'a', read: true }, { id: 'earned-r2-crew_anchor-14', subject: 'b', read: false }, ...s.inbox];
  const up = await importSave({ text: async () => JSON.stringify(s) });
  assert.equal(up.version, SAVE_VERSION);
  assert.equal(new Set(up.inbox.map((m) => m.id)).size, up.inbox.length, 'every id unique');
});

// --- a trait remembers its job (save v92; DESIGN.md 2026-11-27, drafts/PROPOSAL-traits.md 3c) ---------------------------

test('a trait earned on a job remembers the job; off a job it has none; the job never makes a second copy', () => {
  const s = game(); const [a] = s.crew;
  for (let i = 0; i < 3; i++) job(s, [roll(a, 'medical', true)], [a], { jobId: 'container409' });
  assert.equal(E.earnedOf(a, 'clinic_hands')?.job, 'container409');
  for (let i = 0; i < 3; i++) job(s, [roll(a, 'medical', true)], [a], { jobId: 'backrent' });
  assert.equal((a.earned ?? []).filter((e) => e.id === 'clinic_hands').length, 1, 'a lasting trait is held once, whatever job comes next');
  const [, b] = s.crew;
  for (let i = 0; i < 3; i++) job(s, [roll(b, 'medical', true)], [b]);
  assert.ok(has(b, 'clinic_hands'));
  assert.equal('job' in E.earnedOf(b, 'clinic_hands'), false, 'no job given, none kept');
});

test('in play, earned traits name real jobs, and the runner page says which', async () => {
  const { templateById } = await import('../src/core/jobs.js');
  const { earnedWhere } = await import('../src/ui/crew.js');
  const { state } = playWeeks(16, 21, carefulPolicy, { startCrew: 'fresh' });
  const withJob = state.crew.flatMap((o) => o.earned ?? []).filter((e) => e.job);
  assert.ok(withJob.length > 0, 'some trait came from a job');
  for (const e of withJob) {
    const tpl = templateById(e.job);
    assert.ok(tpl, `${e.id} names a job that exists: ${e.job}`);
    assert.equal(earnedWhere(e), `${tpl.name}, day ${e.day}`);
  }
  assert.equal(earnedWhere({ id: 'clinic_hands', day: 52 }), 'since day 52');
});

test('a v91 save upgrades to v92 and keeps its traits as they were, with no job', async () => {
  const s = game(17); const [a] = s.crew;
  a.earned = [{ id: 'corner_fighter', day: 52 }];
  s.version = 91;
  const loaded = await importSave({ text: async () => JSON.stringify(s) });
  assert.equal(loaded.version, SAVE_VERSION);
  assert.deepEqual(loaded.crew.find((o) => o.id === a.id).earned, [{ id: 'corner_fighter', day: 52 }]);
});

// --- what they've become: the badges on a runner's page (DESIGN.md 2026-11-27, drafts/PROPOSAL-traits.md 3d) -------------

test('the trait badges: new this week first, then lately, then lasting newest first, then born; partners left out', async () => {
  const { traitShelf, TRAIT_SHELF } = await import('../src/ui/crew.js');
  const s = game(); const [a, b] = s.crew;
  a.traits = ['hothead', 'loyal'];
  a.earned = [
    { id: 'clean_professional', day: 10 }, { id: 'corner_fighter', day: 40, job: 'back_rent' }, { id: 'crowd_reader', day: 20 },
    { id: 'short_fuse', day: 30 }, { id: 'crew_anchor', day: 15, partner: b.id }, { id: 'wirewise', day: 58 },
  ];
  const shelf = traitShelf(a, 60);
  assert.deepEqual(shelf.map((t) => t.name), ['Wirewise', 'Short Fuse', 'Corner Fighter', 'Crowd Reader', 'Clean Professional', 'Hothead', 'Loyal']);
  assert.deepEqual(shelf.map((t) => t.kind), ['earned', 'lately', 'earned', 'earned', 'earned', 'born', 'born']);
  assert.ok(shelf[0].isNew && !shelf[1].isNew, 'earned in the last week is marked new');
  assert.ok(!shelf.some((t) => t.name === 'Synergy'), 'partners have their own row');
  assert.equal(shelf.find((t) => t.name === 'Corner Fighter').when, 'For good · Back Rent, day 40');
  assert.ok(shelf.every((t) => !('rank' in t)), 'traits have no ranks (DESIGN.md 2026-11-27)');
  assert.equal(TRAIT_SHELF, 6);
  assert.ok(shelf.length > TRAIT_SHELF, 'seven here, so the page shows six and "All 7"');
});

test('Synergy takes twelve jobs, and partners never stack: one +1 cool however many are along (DESIGN.md 2026-11-27)', () => {
  assert.equal(E.NEEDS.crewAnchor, 12);
  const s = game(12); const [a, b, c, d] = s.crew;
  a.earned = [{ id: 'crew_anchor', day: 1, partner: b.id }, { id: 'crew_anchor', day: 2, partner: c.id }, { id: 'crew_anchor', day: 3, partner: d.id }];
  const mods = E.ownMods(a, { stat: 'cool', crew: [a, b, c, d] }).filter((m) => /synergy/.test(m.note));
  assert.equal(mods.length, 1);
  assert.equal(mods[0].value, 1);
  assert.match(mods[0].note, new RegExp(`synergy with ${b.handle} and ${c.handle} and ${d.handle} \\+1`));
  assert.deepEqual(E.ownMods(a, { stat: 'cool', crew: [a] }).filter((m) => /synergy/.test(m.note)), [], 'no partner along, no bonus');
});

test('every trait on the shelf has its own picture in its kind\'s colour (owner\'s pick "Drawn", 2026-12-08)', async () => {
  const { traitShelf } = await import('../src/ui/crew.js');
  const { traitArt, TRAIT_ART_IDS, TRAIT_COLOURS } = await import('../src/ui/traitart.js');
  const { TRAITS } = await import('../src/data/traits.js');
  const { EARNED_TRAITS } = await import('../src/data/earnedTraits.js');
  const ids = [...Object.keys(TRAITS), ...Object.keys(EARNED_TRAITS).filter((id) => id !== 'crew_anchor')];
  assert.deepEqual([...TRAIT_ART_IDS].sort(), [...ids].sort(), 'one picture per trait, Synergy left to its row of faces');
  for (const id of ids) assert.match(traitArt(id, 'earned'), /^<svg class="traitart"/, id);
  assert.match(traitArt('shaky', 'setback'), new RegExp(TRAIT_COLOURS.setback), 'a setback is drawn in red');
  assert.match(traitArt('no_such_trait', 'earned', 36, 'star'), /class="icon/, 'an unknown trait falls back to its glyph');
  const s = game(); const [a] = s.crew; a.traits = ['hothead']; a.earned = [{ id: 'wirewise', day: 58 }];
  assert.deepEqual(traitShelf(a, 60).map((t) => t.id), ['wirewise', 'hothead'], 'the shelf carries each trait\'s id for its picture');
});
