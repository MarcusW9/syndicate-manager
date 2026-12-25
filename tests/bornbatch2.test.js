// The second born batch and two archetypes (2026-12-11; drafts/PROPOSAL-traits-and-archetypes.md section 5): First Through the Door,
// Slow Starter, Prima Donna, By the Book, Has a Sheet, Clean Record, Opener, Crowd Fighter and Plate Reader (data/traits.js), the Sapper and
// the Firestarter (data/specialisations.js). Each does what its card says, says so in the roll's notes or the fight's lines, and nothing
// when the runner lacks it. The v123 save: tests/saves.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import { crewRoll, pacedRoll } from '../src/core/crew.js';
import { TRAITS } from '../src/data/traits.js';
import { TRAIT_TAGS, TRAIT_CLASHES } from '../src/data/tags.js';
import { SPECIALISATIONS } from '../src/data/specialisations.js';
import { pickTraits } from '../src/core/recruits.js';
import { kitJobs } from '../src/core/specialisations.js';
import { skillMenu } from '../src/core/abilities.js';
import { addOffer } from '../src/core/jobs.js';
import { FIGHT_TEXT, FIGHT_TEXT_VARIANTS } from '../src/data/fightText.js';
import * as M from '../src/core/mission.js';
import * as F from '../src/core/fight.js';
import { arm, toCrisis, playMission, carefulPolicy } from './play.js';

const BATCH = ['first_through', 'slow_starter', 'prima_donna', 'by_the_book', 'has_a_sheet', 'clean_record', 'opener', 'crowd_fighter', 'plate_reader'];
const FIRST = ['pack_animal', 'redliner', 'perfectionist', 'quiet_company', 'wingman', 'ghost', 'machine_hater', 'finisher', 'storm_steady', 'lone_wolf'];
const crew = () => createNewGame({ seed: 1 }).crew;
/** The runner with exactly these born traits from the two batches (their own others kept, any batch trait taken off first). */
const as = (op, ...ids) => ({ ...op, traits: [...op.traits.filter((t) => !BATCH.includes(t) && !FIRST.includes(t)), ...ids] });
const withStat = (op, stat, v) => ({ ...op, stats: { ...op.stats, [stat]: v } });
const noted = (r, start) => r.notes.some((n) => n.startsWith(start));
const gap = (withIt, without) => withIt.value - without.value;

test('the batch are born traits recruits can roll, each with its leanings, and the three new clashing pairs never come together', () => {
  const tiers = { first_through: 'common', slow_starter: 'common', prima_donna: 'common', by_the_book: 'common', has_a_sheet: 'common', clean_record: 'uncommon', opener: 'common', crowd_fighter: 'uncommon', plate_reader: 'uncommon' };
  for (const id of BATCH) {
    assert.equal(TRAITS[id]?.tier, tiers[id], id);
    assert.ok(TRAITS[id].name && TRAITS[id].desc && TRAITS[id].icon, id);
    assert.ok((TRAIT_TAGS[id] ?? []).length, `${id} has leanings`);
  }
  for (const pair of [['first_through', 'slow_starter'], ['prima_donna', 'wingman'], ['has_a_sheet', 'clean_record']]) {
    assert.ok(TRAIT_CLASHES.some(([a, b]) => (a === pair[0] && b === pair[1]) || (a === pair[1] && b === pair[0])), pair.join(' / '));
  }
  const seen = new Set();
  for (let i = 1; i <= 4000; i++) {
    const pair = pickTraits(makeRng(i), []);
    for (const t of pair) seen.add(t);
    for (const [a, b] of TRAIT_CLASHES) assert.ok(!(pair.includes(a) && pair.includes(b)), `${a} with ${b} (seed ${i})`);
  }
  for (const id of BATCH) assert.ok(seen.has(id), `${id} turns up on recruits`);
});

test('First Through the Door: +2 on their first roll of a job, nothing on the next two, −1 from the fourth; others\' rolls do not count', () => {
  const op = crew()[0];
  const at = (rolled, job = { rolled }) => gap(crewRoll([as(op, 'first_through')], 'stealth', { job }), crewRoll([as(op)], 'stealth', { job }));
  const mine = (n) => Array(n).fill(op.id);
  assert.equal(at(mine(0)), 2);
  assert.equal(at(mine(1)), 0);
  assert.equal(at(mine(2)), 0);
  assert.equal(at(mine(3)), -1);
  assert.equal(at(mine(6)), -1);
  assert.equal(at(['x', 'y', 'z']), 2, 'only their own rolls count');
  assert.equal(at(null, { side: true, solo: true, rolled: [] }), 0, 'side work is one roll');
  assert.equal(gap(crewRoll([as(op, 'first_through')], 'stealth', { opening: true }), crewRoll([as(op)], 'stealth', { opening: true })), 2, 'the plan reads the opening: the first incident\'s roll');
  assert.equal(gap(crewRoll([as(op, 'first_through')], 'stealth'), crewRoll([as(op)], 'stealth')), 0, 'a roll outside the crises and incidents (a twist spotted, a stabilise) reads neither');
  assert.ok(noted(crewRoll([as(op, 'first_through')], 'stealth', { job: { rolled: [] } }), 'First Through the Door, first roll +2'));
  assert.ok(noted(crewRoll([as(op, 'first_through')], 'stealth', { job: { rolled: mine(3) } }), 'First Through the Door, the rush gone −1'));
  assert.equal(pacedRoll(as(op), { rolled: [] }, 'first_through'), 0, 'nothing without the trait');
});

test('Slow Starter: −1 on their first roll of a job, nothing on the second, +1 from the third', () => {
  const op = crew()[0];
  const at = (n) => gap(crewRoll([as(op, 'slow_starter')], 'cool', { job: { rolled: Array(n).fill(op.id) } }), crewRoll([as(op)], 'cool', { job: { rolled: Array(n).fill(op.id) } }));
  assert.equal(at(0), -1);
  assert.equal(at(1), 0);
  assert.equal(at(2), 1);
  assert.equal(at(5), 1);
  assert.ok(noted(crewRoll([as(op, 'slow_starter')], 'cool', { job: { rolled: [op.id, op.id] } }), 'Slow Starter, warmed up +1'));
  assert.equal(gap(crewRoll([as(op, 'slow_starter')], 'cool', { opening: true }), crewRoll([as(op)], 'cool', { opening: true })), -1, 'the plan shows the first roll');
});

test('Prima Donna: +1 (+2 until 2026-12-24) when strictly the best still able at the stat; a tie or rolling alone is no stage', () => {
  const [a, b] = crew();
  const star = withStat(as(a, 'prima_donna'), 'stealth', 16);
  const plain = withStat(as(a), 'stealth', 16);
  const low = withStat(as(b), 'stealth', 4);
  const best = crewRoll([star, low], 'stealth');
  assert.equal(best.op.id, a.id);
  assert.equal(gap(best, crewRoll([plain, low], 'stealth')), 1);
  assert.ok(noted(best, 'Prima Donna, the best here +1'), best.notes.join(' | '));
  const twin = { ...plain, id: 'twin', handle: 'Twin' }; // the same person twice over: as good, so a tie
  assert.equal(gap(crewRoll([star, twin], 'stealth', { lead: { op: star, value: 16, notes: [] } }), crewRoll([plain, twin], 'stealth', { lead: { op: plain, value: 16, notes: [] } })), 0, 'a tie is not the best');
  assert.equal(gap(crewRoll([star], 'stealth'), crewRoll([plain], 'stealth')), 0, 'alone, nobody to outshine');
});

test('Prima Donna never backs anyone up and never lends Teamwork, and the roll says who held back', () => {
  const [a, b] = crew();
  const roller = withStat(withStat(as(b), 'stealth', 14), 'teamwork', 12);
  const lead = { op: roller, value: 14, notes: [] };
  // Close enough to back up: the plain crewmate does, the Prima Donna doesn't.
  const mate = (diva) => withStat(withStat(diva ? as(a, 'prima_donna') : as(a), 'stealth', 13), 'teamwork', 2);
  const backed = crewRoll([roller, mate(false)], 'stealth', { lead });
  const snubbed = crewRoll([roller, mate(true)], 'stealth', { lead });
  assert.equal(backed.backup?.id, a.id);
  assert.equal(snubbed.backup, null);
  assert.ok(noted(snubbed, `${a.handle} won't help (Prima Donna)`), snubbed.notes.join(' | '));
  assert.ok(gap(backed, snubbed) >= 1);
  // Too far off to back up, but a good partner: the plain crewmate lends Teamwork, the Prima Donna lends none.
  const partner = (diva) => withStat(withStat(diva ? as(a, 'prima_donna') : as(a), 'stealth', 2), 'teamwork', 16);
  const helped = crewRoll([roller, partner(false)], 'stealth', { lead });
  const alone = crewRoll([roller, partner(true)], 'stealth', { lead });
  assert.ok(helped.lend > 0, 'the pair lends');
  assert.equal(alone.lend, 0);
  assert.equal(alone.mate, null, 'no Teamwork practice with them either');
  assert.ok(noted(alone, `${a.handle} won't help (Prima Donna)`), alone.notes.join(' | '));
  assert.ok(!noted(helped, `${a.handle} won't help`));
  // Rolling themselves, they take help like anyone.
  const self = crewRoll([withStat(as(a, 'prima_donna'), 'stealth', 14), withStat(as(b), 'stealth', 13)], 'stealth', { lead: { op: withStat(as(a, 'prima_donna'), 'stealth', 14), value: 14, notes: [] } });
  assert.equal(self.backup?.id, b.id);
});

test('By the Book: +1 with the recommended number still able, −1 with any other; nothing at the wheel or with no size', () => {
  const [a, b, c] = crew();
  const lead = (op) => ({ op, value: op.stats.stealth, notes: [] });
  const at = (n, recommended, opts = {}) => {
    const team = (op) => [op, ...[b, c].slice(0, n - 1).map((o) => as(o))];
    return gap(crewRoll(team(as(a, 'by_the_book')), 'stealth', { recommended, lead: lead(as(a, 'by_the_book')), ...opts }), crewRoll(team(as(a)), 'stealth', { recommended, lead: lead(as(a)), ...opts }));
  };
  assert.equal(at(2, 2), 1);
  assert.equal(at(1, 2), -1, 'one short');
  assert.equal(at(3, 2), -1, 'one over');
  assert.equal(at(2, 0), 0, 'no size given');
  assert.equal(at(2, 2, { wheel: true }), 0, 'not at the wheel');
  const r = crewRoll([as(a, 'by_the_book'), as(b), as(c)], 'stealth', { recommended: 2, lead: lead(as(a, 'by_the_book')) });
  assert.ok(noted(r, 'By the Book, 3 where 2 were planned −1'), r.notes.join(' | '));
  // A crewmate critically hurt is not one of the number: short-handed's count.
  const down = { ...as(b), condition: { ...b.condition, injury: 'critical' } };
  assert.equal(gap(crewRoll([as(a, 'by_the_book'), down], 'stealth', { recommended: 2, lead: lead(as(a, 'by_the_book')) }), crewRoll([as(a), down], 'stealth', { recommended: 2, lead: lead(as(a)) })), -1);
});

test('Has a Sheet: +1 Social on a job for a client loyal to small crews; Clean Record: +1 with the law in the trouble, −1 on a loud job', () => {
  const op = crew()[0];
  const roll = (traits, stat, opts) => gap(crewRoll([as(op, ...traits)], stat, opts), crewRoll([as(op)], stat, opts));
  assert.equal(roll(['has_a_sheet'], 'social', { job: { street: true } }), 1);
  assert.equal(roll(['has_a_sheet'], 'social', { job: { street: false } }), 0);
  assert.equal(roll(['has_a_sheet'], 'stealth', { job: { street: true } }), 0, 'Social only');
  assert.ok(noted(crewRoll([as(op, 'has_a_sheet')], 'social', { job: { street: true } }), "Has a Sheet, the street's people +1"));
  assert.equal(roll(['clean_record'], 'cool', { job: { situations: ['law'] } }), 1);
  assert.equal(roll(['clean_record'], 'cool', { job: { situations: ['police'] } }), 1, 'a police crisis without the law tag counts');
  assert.equal(roll(['clean_record'], 'cool', { job: { situations: ['escape'] } }), 0);
  assert.equal(roll(['clean_record'], 'cool', { approach: 'loud' }), -1, 'the plan shows a loud approach');
  assert.equal(roll(['clean_record'], 'cool', { approach: 'stealth', job: { loud: true } }), -1, 'a quiet job gone loud');
  assert.equal(roll(['clean_record'], 'cool', { approach: 'stealth', job: { loud: false } }), 0);
  assert.ok(noted(crewRoll([as(op, 'clean_record')], 'cool', { approach: 'loud' }), 'Clean Record, a loud job −1'));
});

/** A container409 run on `approach` with the first two of a fresh crew, these traits on the first, stopped at its first crisis set to `crisis`. */
function atCrisis(seed, traits, crisis, { approach = 'stealth', clientId = null, stats = {} } = {}) {
  const s = createNewGame({ seed, startCrew: 'fresh' });
  s.jobs = []; addOffer(s, 'container409');
  const [a, b] = s.crew;
  a.traits = as(a, ...traits).traits; b.traits = as(b).traits;
  for (const o of [a, b]) o.stats = { ...o.stats, ...stats };
  let st = toCrisis(M.startMission(s, s.jobs[0].id, [a.id, b.id], approach));
  const am = st.activeMission;
  assert.equal(M.currentStep(am)?.type, 'crisis', `seed ${seed} reaches a crisis`);
  am.queue[am.step] = { ...am.queue[am.step], id: crisis };
  if (clientId) am.clientId = clientId;
  return { st, a, b };
}

test('Has a Sheet in a run: the street is read from the client; the job\'s first police crisis draws 1 more heat, said on its own line', () => {
  // The client decides the street: Fung is loyal to small crews, the Ferryman is neither.
  const social = (clientId) => M.crisisOdds(atCrisis(1, ['has_a_sheet'], 'whistler', { clientId, stats: { social: 20 } }).st).find((o) => o.choice.id === 'light').roller;
  assert.ok(noted(social('fung'), "Has a Sheet, the street's people +1"), social('fung').notes.join(' | '));
  assert.ok(!noted(social('ferryman'), 'Has a Sheet'));
  // Walking away from the police still costs the heat: they saw the face.
  const out = (traits, before = []) => {
    const { st, a } = atCrisis(1, traits, 'cutter');
    st.activeMission.events.push(...before);
    const next = M.chooseOption(st, 'abort');
    return { am: next.activeMission, a, event: next.activeMission.events.find((e) => e.crisis === 'cutter') };
  };
  const sheet = out(['has_a_sheet']), plain = out([]);
  assert.equal(sheet.am.extraHeat - plain.am.extraHeat, 1);
  assert.ok(sheet.event.report.endsWith(`The police know ${sheet.a.handle}'s face, so heat goes up by 1 more (Has a Sheet).`), sheet.event.report);
  assert.equal(sheet.am.report.length, plain.am.report.length, 'one report line per choice taken');
  assert.ok(sheet.am.report.includes(sheet.event.report));
  assert.deepEqual(sheet.event.records.sheets, [sheet.a.handle]);
  // A second police crisis on the same job: no more.
  const again = out(['has_a_sheet'], [{ kind: 'exit', crisis: 'earlier', situations: ['police'] }]);
  assert.equal(again.am.extraHeat, plain.am.extraHeat);
  assert.equal(again.event.records, undefined);
});

test('Clean Record in a run: a police crisis that costs heat costs 1 less, said on the roll\'s own line; one that costs none is left alone', () => {
  let checked = 0;
  for (let seed = 1; seed <= 40 && checked < 2; seed++) {
    const run = (clean) => {
      const { st, a } = atCrisis(seed, clean ? ['clean_record'] : [], 'cutter', { stats: { stealth: 1 } });
      const next = M.chooseOption(st, 'shadow'); // a failure costs 1 heat
      return { am: next.activeMission, a, event: next.activeMission.events.find((e) => e.crisis === 'cutter') };
    };
    const c = run(true), p = run(false);
    if (c.event.success || p.event.success) continue;
    assert.equal(c.event.die, p.event.die, 'the same roll either way');
    assert.equal(p.am.extraHeat - c.am.extraHeat, 1, `seed ${seed}`);
    assert.ok(c.event.report.endsWith(`${c.a.handle} has never been booked, so the job draws 1 less heat (Clean Record).`), c.event.report);
    assert.equal(c.am.report.length, p.am.report.length);
    assert.ok(c.am.report.includes(c.event.report));
    assert.equal(c.event.records.clean, c.a.handle);
    checked++;
  }
  assert.ok(checked >= 1, 'found a failed roll to check');
  const { st } = atCrisis(1, ['clean_record'], 'cutter');
  const plain = atCrisis(1, [], 'cutter').st;
  assert.equal(M.chooseOption(st, 'abort').activeMission.extraHeat, M.chooseOption(plain, 'abort').activeMission.extraHeat, 'nothing to take off');
});

/** The small fixed fight of tests/statuses.test.js: jax (combat 30) attacks enemy 1, the others hold. */
const foe = (n, kind = 'hired', o = {}) => ({ n, kind, hp: 30, max: 30, absorb: 0, cover: 'open', out: false, fled: false, deck: ['aim'], di: 0, approaching: false, group: 0, infected: null, burning: null, marked: null, exposed: null, shaken: null, ...o });
function fixedFight(foes, { traits = [], spec = null, payload = null, gear = [], order = 'attack' } = {}) {
  let s = createNewGame({ seed: 1 });
  for (const g of gear) s = arm(s, 'jax', g) ?? s;
  const op = s.crew.find((o) => o.id === 'jax');
  op.stats.combat = 30; op.stats.demolitions = 12; op.build = { move: null, payload };
  op.traits = as(op, ...traits).traits;
  op.spec = spec ? { id: spec, day: 1 } : null;
  const b = F.buildFight({ type: 'holdYard', diff: 10, threat: 3, site: 'docks', crew: [op], approach: 'loud', risk: 'steady' }, makeRng(3));
  for (const r of b.runners) Object.assign(r, { melee: false, hit: F.hitOf(2) });
  b.enemies = foes;
  b.hiredTotal = {};
  b.toughness = 0;
  F.setOrder(b, 'jax', order === 'attack' ? { duty: 'attack', target: 1, fallback: null } : { duty: 'hunker', target: null, fallback: null });
  return b;
}
const HIT = () => 0.3;

test('Opener: +2 to hit in round 1, nothing in round 2, −1 from round 3', () => {
  const b = fixedFight([foe(1), foe(2)], { traits: ['opener'] });
  const r = b.runners[0], e = b.enemies[0];
  const at = (round) => { b.round = round; return F.bornHit(b, r, e); };
  assert.deepEqual([at(1), at(2), at(3), at(6)], [2, 0, -1, -1]);
  const plain = fixedFight([foe(1), foe(2)]);
  plain.round = 1;
  assert.equal(F.bornHit(plain, plain.runners[0], plain.enemies[0]), 0);
  assert.notEqual(F.oddsKey(b), F.oddsKey(plain), 'the odds read knows the trait');
});

test('Crowd Fighter: +1 with four enemies up, +2 with five or more (no higher), −1 against the last one standing', () => {
  const b = fixedFight([1, 2, 3, 4, 5, 6].map((n) => foe(n)), { traits: ['crowd_fighter'] });
  const r = b.runners[0];
  const up = (n) => { b.enemies.forEach((e, i) => { e.out = i >= n; }); return F.bornHit(b, r, b.enemies[0]); };
  assert.deepEqual([6, 5, 4, 3, 2, 1].map(up), [2, 2, 1, 0, 0, -1]);
});

test('Plate Reader: a hit on a body that came in behind a plate does 12 HP more (3 until 2026-12-24); a body with none is harder to hit', () => {
  const b = fixedFight([foe(1, 'police', { absorb: 1 }), foe(2)], { traits: ['plate_reader'] });
  const r = b.runners[0];
  const [cop, guard] = b.enemies;
  assert.ok(F.armoured(b, cop) && !F.armoured(b, guard));
  assert.equal(F.bornDamage(b, r, cop), 12);
  assert.match(TRAITS.plate_reader.desc, /do 12 more damage \(24 on a strong hit\)/, 'the card states the numbers');
  assert.equal(F.bornDamage(b, r, guard), 0);
  assert.equal(F.bornHit(b, r, cop), 0);
  assert.equal(F.bornHit(b, r, guard), -1);
  cop.absorb = 0;
  assert.equal(F.bornDamage(b, r, cop), 12, 'still armoured once its plate is cracked: it came in wearing one');
  b.toughness = 99; // the job's toughness puts a plate on everyone
  assert.ok(F.armoured(b, guard));
  // In play: a plain hit only cracks a fresh plate, but with the trait it gets through; a strong hit doubles the extra with the rest.
  const dealt = (traits, rng) => { const c = fixedFight([foe(1, 'police', { absorb: 1, hp: 60, max: 60 }), foe(2)], { traits }); F.playRound(c, rng); return 60 - c.enemies[0].hp; };
  assert.equal(dealt([], HIT), 0, 'a plain hit only cracks the plate');
  assert.ok(dealt(['plate_reader'], HIT) > 0, 'with the trait it gets through');
  assert.ok(dealt(['plate_reader'], () => 0.99) - dealt([], () => 0.99) >= 24 - 3, 'a strong hit: twice the extra');
});

test('the Sapper: learned with Demolitions and loud jobs carrying charges; in round 1 a charge cracks a group\'s plates and shakes it, once', () => {
  const s = createNewGame({ seed: 2 });
  const op = s.crew[0];
  op.stats = { ...op.stats, demolitions: 10 };
  const item = () => skillMenu(op).items.find((i) => i.id === 'sapper');
  assert.equal(item().state, 'locked');
  op.track = { charges: SPECIALISATIONS.sapper.jobs };
  assert.equal(kitJobs(op, SPECIALISATIONS.sapper), 3);
  assert.equal(item().state, 'ready');
  // Two police (plates, and they break and run) in group 0; one guard in group 1. The bigger group takes the charge.
  const foes = () => [foe(1, 'police', { absorb: 1 }), foe(2, 'police', { absorb: 1 }), foe(3, 'hired', { group: 1 })];
  const b = fixedFight(foes(), { spec: 'sapper', gear: ['charges'], order: 'hunker' });
  const r = b.runners[0];
  assert.deepEqual(r.sapper, { heat: 1, used: false });
  const heat = b.heat ?? 0;
  const out = F.playRound(b, HIT);
  const line = out.lines.find((l) => l.key === 'sapperCharge');
  assert.ok(line, out.lines.map((l) => l.key).join(' '));
  assert.deepEqual(line.cracked, [1, 2]);
  assert.deepEqual(line.shaken, [1, 2]);
  assert.ok(line.text.startsWith(`${r.handle} throws a breaching charge`), line.text);
  assert.equal(b.enemies[0].shaken?.payload, 'sapper');
  assert.equal(b.enemies[2].shaken, null, 'the other group is left alone');
  assert.equal(b.heat, heat + 1);
  assert.equal(b.quiet, false, 'a charge is loud');
  assert.equal(r.sapper.used, true);
  const later = F.playRound(b, HIT);
  assert.ok(!later.lines.some((l) => l.key?.startsWith('sapperCharge')), 'once a fight');
  // Machines don't run: a charge among drones cracks them and shakes nobody.
  const drones = fixedFight([foe(1, 'drone', { absorb: 1 }), foe(2, 'drone', { absorb: 1 })], { spec: 'sapper', gear: ['charges'], order: 'hunker' });
  const dl = F.playRound(drones, HIT).lines.find((l) => l.key === 'sapperCharge');
  assert.deepEqual([dl.cracked, dl.shaken], [[1, 2], []]);
  // No charges carried, no charge: and the odds read knows a Sapper from a plain runner.
  const bare = fixedFight(foes(), { spec: 'sapper', order: 'hunker' });
  assert.equal(bare.runners[0].sapper, null);
  assert.notEqual(F.oddsKey(fixedFight(foes(), { spec: 'sapper', gear: ['charges'] })), F.oddsKey(fixedFight(foes(), { gear: ['charges'] })));
});

test('the Firestarter: learned with Demolitions, Shooting and jobs fought with Incendiary; their burns last a round longer, and a burning body that drops shakes its group', () => {
  const s = createNewGame({ seed: 2 });
  const op = s.crew[0];
  op.stats = { ...op.stats, demolitions: 8, combat: 10 };
  assert.equal(skillMenu(op).items.find((i) => i.id === 'firestarter').state, 'locked');
  op.track = { incendiary: 3 };
  assert.equal(skillMenu(op).items.find((i) => i.id === 'firestarter').state, 'ready');
  // A burn they start: three rounds, not two.
  const b = fixedFight([foe(1), foe(2), foe(3)], { spec: 'firestarter', payload: 'incendiary' });
  assert.deepEqual(b.runners[0].fire, { more: 1 });
  F.playRound(b, HIT);
  assert.deepEqual([b.enemies[0].burning?.left, b.enemies[0].burning?.fire], [3, true]);
  const plain = fixedFight([foe(1), foe(2), foe(3)], { payload: 'incendiary' });
  F.playRound(plain, HIT);
  assert.equal(plain.enemies[0].burning?.left, 2);
  assert.ok(!plain.enemies[0].burning?.fire);
  assert.notEqual(F.oddsKey(fixedFight([foe(1)], { spec: 'firestarter', payload: 'incendiary' })), F.oddsKey(fixedFight([foe(1)], { payload: 'incendiary' })));
  // The burn drops its body: the rest of the group that would run are shaken (a drone never is); another group is left alone.
  const fall = (fire) => {
    const c = fixedFight([foe(1, 'hired', { hp: 5, burning: { tick: 10, left: 2, by: 'jax', round: 0, payload: 'incendiary', ...(fire ? { fire: true } : {}) } }), foe(2), foe(3, 'drone', { absorb: 1 }), foe(4, 'hired', { group: 1 })], { spec: fire ? 'firestarter' : null, payload: 'incendiary', order: 'hunker' });
    return { c, out: F.playRound(c, HIT) };
  };
  const { c, out } = fall(true);
  assert.ok(c.enemies[0].out);
  const line = out.lines.find((l) => l.key === 'fireShake');
  assert.ok(line, out.lines.map((l) => l.key).join(' '));
  assert.deepEqual(line.enemies, [2]);
  assert.equal(c.enemies[1].shaken?.payload, 'firestarter');
  assert.equal(c.enemies[2].shaken, null, 'machines never run');
  assert.equal(c.enemies[3].shaken, null, 'another group');
  assert.ok(!fall(false).out.lines.some((l) => l.key === 'fireShake'), 'a plain burn shakes nobody');
});

test('the fight lines: each new key has three variants with the same slots, the first the plain line', () => {
  for (const key of ['sapperCharge', 'sapperChargeBare', 'fireShake']) {
    const vs = FIGHT_TEXT_VARIANTS[key];
    assert.equal(vs?.length, 3, key);
    assert.equal(vs[0], FIGHT_TEXT[key], key);
    const slots = (t) => [...t.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
    for (const v of vs) assert.equal(slots(v), slots(vs[0]), `${key}: ${v}`);
  }
});

test('the gates count in play: a loud job carrying charges counts for the Sapper, a job fought with Incendiary once for the Firestarter', () => {
  const run = (approach) => {
    let s = createNewGame({ seed: 1, startCrew: 'fresh' });
    s.jobs = []; addOffer(s, 'container409');
    const ids = s.crew.slice(0, 2).map((o) => o.id);
    s = arm(s, ids[0], 'charges') ?? s;
    for (const o of s.crew.slice(0, 2)) { o.stats.combat = 14; o.build = { move: null, payload: 'incendiary' }; }
    const out = playMission(M.startMission(s, s.jobs[0].id, ids, approach), carefulPolicy).state;
    return out.crew.filter((o) => ids.includes(o.id));
  };
  const [carrier, mate] = run('loud');
  assert.equal(carrier.track?.charges, 1);
  assert.equal(mate.track?.charges ?? 0, 0, 'carrying none');
  assert.equal(carrier.track?.incendiary, 1, 'once a job, however many fights');
  assert.equal(mate.track?.incendiary, 1);
  const quiet = run('stealth');
  assert.equal(quiet[0].track?.charges ?? 0, 0, 'a quiet job that stayed quiet');
});
