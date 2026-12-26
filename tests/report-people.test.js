// The people-first report (owner's pick B, 2026-11-28; drafts/PROPOSAL-report-people.md): a line and a word for
// everyone who came home, judged only by the run's events. Run with: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { peopleOf, tallyFor } from '../src/core/report.js';
import { PEOPLE_WORDS } from '../src/data/reportPeople.js';
import { playWeeks } from './play.js';

const roll = (id, success, extra = {}) => ({ kind: 'roll', actor: { id, handle: id }, stat: 'tech', die: 12, value: 10, need: 20, success, report: `${id} ${success ? 'did it' : 'fumbled it'}.`, ...extra });
const crew = (...ids) => ids.map((id) => ({ id, handle: id, role: 'tech', place: 'inside' }));

test('the words are the owner\'s set: Standout, Sharp, Steady, Bad night', () => {
  assert.deepEqual(Object.values(PEOPLE_WORDS), ['Standout', 'Sharp', 'Steady', 'Bad night']);
});

test('the one who carried the job stands out; one standout at most; Joss says nothing in it (owner, 2026-11-29)', () => {
  const events = [roll('a', true), roll('a', true), roll('a', true), roll('b', true), roll('b', true)];
  const p = peopleOf(events, { id: 'r1', crew: crew('a', 'b', 'c') });
  assert.equal(p.standout, 'a');
  assert.equal(p.people.filter((x) => x.word === 'standout').length, 1);
  assert.equal(p.people.find((x) => x.id === 'b').word, 'sharp');
  assert.equal(p.people.find((x) => x.id === 'c').word, 'steady');
  assert.equal('joss' in p, false);
});

test('nobody stands out on a job that never turned on anyone', () => {
  const p = peopleOf([roll('a', true)], { id: 'r2', crew: crew('a', 'b') });
  assert.equal(p.standout, null);
  assert.ok(p.people.every((x) => x.word === 'steady'));
});

test('someone hurt on the job has a bad night, said plainly with what it cost', () => {
  const events = [roll('a', true), roll('a', true), roll('a', true), roll('b', false, { injury: { id: 'b', severity: 'light' } })];
  const p = peopleOf(events, { id: 'r3', crew: crew('a', 'b'), hurt: { b: { severity: 'light', days: 3 } } });
  const b = p.people.find((x) => x.id === 'b');
  assert.equal(b.word, 'badnight');
  assert.match(b.line, /b fumbled it\./);
  assert.match(b.short, /Hurt: light, heals in 3 days\./);
});

test('a bad night never stands out, however much else they did', () => {
  const events = [roll('a', true), roll('a', true), roll('a', true), roll('a', true)];
  const p = peopleOf(events, { id: 'r4', crew: crew('a'), hurt: { a: { severity: 'serious', days: 6 } } });
  assert.equal(p.standout, null);
  assert.equal(p.people[0].word, 'badnight');
});

test('a fight counts who dealt, took and put enemies down (both engines\' actor shapes)', () => {
  const events = [{ kind: 'battle', phase: 'round', lines: [
    { kind: 'attack', actor: 'a', damage: 12, dropped: true },
    { kind: 'shoot', actor: { id: 'a', handle: 'a' }, damage: 2, dropped: true },
    { kind: 'shot', actor: null, targetId: 'a', damage: 7 },
  ] }];
  const t = tallyFor(events, 'a');
  assert.deepEqual([t.dealt, t.took, t.downs], [14, 7, 2]);
  const p = peopleOf(events, { id: 'r5', crew: crew('a') });
  assert.match(p.people[0].line, /Put 2 down in the fight\./);
});

test('standby who was never called gets one line, not a card', () => {
  const p = peopleOf([], { id: 'r6', crew: crew('a'), standby: { id: 's', handle: 's' } });
  assert.equal(p.people.length, 1);
  assert.equal(p.standby.id, 's');
});

test('played jobs: every report from finish() has a card for everyone who came home, each with a word and a line', () => {
  const { state } = playWeeks(6, 7);
  const reports = state.inbox.filter((m) => m.type === 'report' && m.timeline?.events && m.back);
  assert.ok(reports.length > 0);
  for (const r of reports) {
    const p = r.timeline.people;
    assert.ok(p, `${r.subject} has a people block`);
    const fallen = new Set((r.timeline.fallen ?? []).map((f) => f.id));
    const ids = new Set([...p.people.map((x) => x.id), p.standby?.id].filter(Boolean));
    for (const id of r.back.crewIds.filter((x) => !fallen.has(x))) assert.ok(ids.has(id), `${r.subject}: ${id} is on the report`);
    for (const x of p.people) {
      assert.ok(PEOPLE_WORDS[x.word], `${x.handle} has a word`);
      assert.ok(x.line && x.short, `${x.handle} has a line`);
    }
  }
});

test('a miss that cost nothing is said, never "nothing went wrong" (2026-11-29)', () => {
  const p = peopleOf([roll('a', false)], { crew: crew('a') });
  assert.equal(p.people[0].word, 'steady');
  assert.match(p.people[0].line, /a fumbled it\./);
});

test('an engine-2 fight line counts its HP, and a patch counts as help', () => {
  const events = [{ kind: 'battle', phase: 'round', lines: [
    { kind: 'hit', rule: 'attack', actor: { id: 'a', handle: 'a' }, damage: 2, hpDamage: 18, dropped: false },
    { kind: 'medic', rule: 'patch', actor: { id: 'a', handle: 'a' }, success: true, text: 'a patches b up.' },
    { kind: 'hit', rule: 'shot', actor: null, targetId: 'a', damage: 1, hpDamage: 9 },
  ] }];
  const t = tallyFor(events, 'a');
  assert.deepEqual([t.dealt, t.took, t.helps.length], [18, 9, 1]);
});

// Damage and cover (owner, 2026-11-29): the crew's damage counts as a share, hits taken for a crewmate count one each,
// and a protector hurt doing it can still stand out.
const fight = (...lines) => ({ kind: 'battle', phase: 'round', lines });
const hit = (id, hp, extra = {}) => ({ kind: 'hit', rule: 'attack', actor: { id, handle: id }, damage: 1, hpDamage: hp, ...extra });
const shotAt = (id, hp, covering = null) => ({ kind: 'hit', rule: 'shot', actor: null, targetId: id, damage: 1, hpDamage: hp, ...(covering ? { shieldedBy: id, covering: { id: covering, handle: covering } } : {}) });

test('the crew\'s top damage dealer scores, more for half or more of it, and the card says the share', () => {
  const events = [fight(hit('a', 40), hit('b', 20)), roll('a', true)];
  const p = peopleOf(events, { crew: crew('a', 'b') });
  const a = p.people.find((x) => x.id === 'a');
  assert.equal(a.word, 'standout'); // 1 roll + top dealer + half or more = 3
  assert.match(a.line, /Did 40 of the crew's 60 damage\./);
  assert.doesNotMatch(p.people.find((x) => x.id === 'b').line, /damage/);
});

test('hits taken for a crewmate count, and say whose shots they were', () => {
  const events = [fight(shotAt('a', 12, 'b'), shotAt('a', 9, 'b'), shotAt('a', 5))];
  const t = tallyFor(events, 'a');
  assert.deepEqual([t.took, t.cover, t.coverHits], [26, 21, 2]);
  const p = peopleOf(events, { crew: crew('a', 'b') });
  assert.match(p.people.find((x) => x.id === 'a').line, /Took 21 damage meant for b\./);
});

test('a protector hurt taking hits for a crewmate is not a bad night, says the injury, and can stand out', () => {
  const events = [fight(shotAt('a', 12, 'b'), shotAt('a', 9, 'b'))];
  const p = peopleOf(events, { crew: crew('a', 'b'), hurt: { a: { severity: 'light', days: 2 } } });
  const a = p.people.find((x) => x.id === 'a');
  assert.equal(a.word, 'standout');
  assert.match(a.line, /Took 21 damage meant for b\. Hurt: light, heals in 2 days\./);
  assert.match(a.short, /Hurt: light, heals in 2 days\./);
});

test('hurt without covering anyone is still a bad night', () => {
  const p = peopleOf([fight(shotAt('a', 20))], { crew: crew('a'), hurt: { a: { severity: 'light', days: 2 } } });
  assert.equal(p.people[0].word, 'badnight');
});

// Badges (owner, 2026-11-29): each to whoever leads its number, shared on a tie, only when someone did it.
test('badges go to the leaders, are shared on a tie, and are left out when nobody did the thing', () => {
  const events = [fight(hit('a', 30), hit('b', 30), shotAt('a', 12, 'b'), { kind: 'attack', rule: 'attack', actor: { id: 'b', handle: 'b' }, damage: 0, dropped: true }),
    roll('c', true), roll('c', true), roll('c', true)];
  const p = peopleOf(events, { crew: crew('a', 'b', 'c') });
  const by = Object.fromEntries(p.badges.map((x) => [x.id, x]));
  assert.deepEqual(by.hitter.holders, ['a', 'b'], 'a tie shares Heavy hitter');
  assert.deepEqual(by.shield.holders, ['a']);
  assert.match(by.shield.text, /Took 12 damage meant for b\./);
  assert.deepEqual(by.finisher.holders, ['b']);
  assert.deepEqual(by.clean.holders, ['c']);
  assert.equal(by.lost, undefined, 'no getaway, no Lost them');
  assert.deepEqual(p.people.find((x) => x.id === 'a').badges, ['hitter', 'shield', 'most']);
});

test('a job with no fight and no clean streak has no badges', () => {
  const p = peopleOf([roll('a', true), roll('a', false)], { crew: crew('a') });
  assert.deepEqual(p.badges, []);
});
