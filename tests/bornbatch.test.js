// The born traits after Lone Wolf and two archetypes (2026-12-10; drafts/PROPOSAL-traits-and-archetypes.md section 5): Pack Animal,
// Redliner, Perfectionist, Quiet Company, Wingman, Ghost, Machine Hater, Finisher and Storm-Steady (data/traits.js), the Duelist and the
// Lookout (data/specialisations.js). Each does what its card says, says so in the roll's notes, and nothing when the runner lacks it.
// The v121 save: tests/saves.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import { crewRoll, spottedBodies, bornFx } from '../src/core/crew.js';
import { TRAITS } from '../src/data/traits.js';
import { TRAIT_TAGS, TRAIT_CLASHES } from '../src/data/tags.js';
import { SPECIALISATIONS } from '../src/data/specialisations.js';
import { pickTraits } from '../src/core/recruits.js';
import { poachChance } from '../src/core/mobility.js';
import { kitJobs } from '../src/core/specialisations.js';
import { skillMenu } from '../src/core/abilities.js';
import { overwatchOf } from '../src/core/battle.js';
import { coverage } from '../src/core/squad.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import * as M from '../src/core/mission.js';
import * as F from '../src/core/fight.js';
import { arm } from './play.js';

const BATCH = ['pack_animal', 'redliner', 'perfectionist', 'quiet_company', 'wingman', 'ghost', 'machine_hater', 'finisher', 'storm_steady'];
const crew = () => createNewGame({ seed: 1 }).crew;
const BORN = new Set(Object.keys(TRAITS));
/** The runner with exactly these born traits from the batch (their own others kept, any batch trait taken off first). */
const as = (op, ...ids) => ({ ...op, traits: [...op.traits.filter((t) => !BATCH.includes(t) && t !== 'lone_wolf'), ...ids] });
const noted = (r, start) => r.notes.some((n) => n.startsWith(start));

test('the batch are born traits recruits can roll, each with its leanings, and the clashing pairs never come together', () => {
  for (const id of BATCH) {
    assert.ok(BORN.has(id), id);
    assert.ok(['common', 'uncommon', 'rare', 'exotic'].includes(TRAITS[id].tier), id);
    assert.ok(TRAITS[id].name && TRAITS[id].desc && TRAITS[id].icon, id);
    assert.ok((TRAIT_TAGS[id] ?? []).length, `${id} has leanings`);
  }
  const seen = new Set();
  for (let i = 1; i <= 4000; i++) {
    const pair = pickTraits(makeRng(i), []);
    for (const t of pair) seen.add(t);
    for (const [a, b] of TRAIT_CLASHES) assert.ok(!(pair.includes(a) && pair.includes(b)), `${a} with ${b} (seed ${i})`);
  }
  assert.ok(TRAIT_CLASHES.some((p) => p.includes('loyal') && p.includes('greedy')), 'Loyal and Greedy never together (2026-12-24)');
  for (const id of BATCH) assert.ok(seen.has(id), `${id} turns up on recruits`);
});

test('Pack Animal: alone −2, a pair nothing, three +1, four or more +2; never Wheels at the wheel', () => {
  const c = crew();
  const roll = (n) => crewRoll([as(c[0], 'pack_animal'), ...c.slice(1, n)], 'stealth', { recommended: n, lead: undefined });
  const plain = (n) => crewRoll([as(c[0]), ...c.slice(1, n)], 'stealth', { recommended: n });
  // Lead the pack animal so the same person rolls with or without the trait.
  const lead = (n, op) => crewRoll([op, ...c.slice(1, n)], 'stealth', { recommended: n, lead: { op, value: op.stats.stealth, notes: [] } });
  const diff = (n) => lead(n, as(c[0], 'pack_animal')).value - lead(n, as(c[0])).value;
  assert.equal(diff(1), -2);
  assert.equal(diff(2), 0);
  assert.equal(diff(3), 1);
  assert.equal(diff(4), 2);
  assert.ok(noted(roll(1), 'Pack Animal, alone') || roll(1).op.id !== c[0].id);
  assert.ok(!noted(plain(3), 'Pack Animal'));
  const wheel = crewRoll([as(c[0], 'pack_animal')], 'piloting', { wheel: true });
  assert.ok(!noted(wheel, 'Pack Animal'), 'the van is a seat on a team');
});

test('Redliner and Perfectionist read the alert, a mirror pair; side work has no alert and leaves them alone', () => {
  const op = crew()[0];
  const at = (o, alert, job = null) => crewRoll([o], 'stealth', { alert, job }).value - crewRoll([as(o)], 'stealth', { alert, job }).value;
  assert.equal(at(as(op, 'redliner'), 0), -1);
  assert.equal(at(as(op, 'redliner'), 2), 2);
  assert.equal(at(as(op, 'perfectionist'), 0), 1);
  assert.equal(at(as(op, 'perfectionist'), 2), -2);
  assert.equal(at(as(op, 'redliner'), 0, { side: true, solo: true }), 0);
  assert.equal(at(as(op, 'perfectionist'), 0, { side: true, solo: true }), 0);
  assert.ok(noted(crewRoll([as(op, 'redliner')], 'stealth', { alert: 2 }), 'Redliner, alert 2'));
});

test('Quiet Company is never one too many on a stealth run: the roll and the plan both leave them out', () => {
  const c = crew();
  const three = (q) => [as(c[0]), as(c[1]), q ? as(c[2], 'quiet_company') : as(c[2])];
  assert.equal(spottedBodies(three(true)), 2);
  assert.equal(spottedBodies(three(false)), 3);
  const r = (q) => crewRoll(three(q), 'stealth', { approach: 'stealth', recommended: 2 });
  assert.ok(noted(r(false), '3 inside'), r(false).notes.join(' | '));
  assert.ok(!r(true).notes.some((n) => n.includes('inside')), r(true).notes.join(' | '));
  assert.equal(r(true).value - r(false).value, 1);
  const s = createNewGame({ seed: 5, startCrew: 'fresh' });
  s.jobs = []; addOffer(s, 'container409');
  const tpl = templateById('container409');
  const squad = s.crew.slice(0, tpl.crewSize + 1).map((o) => as(o)); // none of the batch, so only the one added below is Quiet Company
  assert.equal(coverage(tpl, squad, 'stealth').spotted, 1);
  assert.equal(coverage(tpl, [...squad.slice(0, -1), as(squad.at(-1), 'quiet_company')], 'stealth').spotted, 0);
  assert.equal(bornFx(as(c[0], 'quiet_company'), 'quiet_company').social, -1);
});

test('Wingman: backing someone up gives the roller one more; rolling themselves, one less', () => {
  const [a, b] = crew();
  const lead = (op, mate) => crewRoll([op, mate], 'stealth', { recommended: 2, lead: { op, value: op.stats.stealth, notes: [] } });
  const withWing = lead(as(a), as({ ...b, stats: { ...b.stats, stealth: a.stats.stealth } }, 'wingman'));
  const without = lead(as(a), as({ ...b, stats: { ...b.stats, stealth: a.stats.stealth } }));
  assert.equal(withWing.value - without.value, 1, withWing.notes.join(' | '));
  assert.ok(noted(withWing, `${b.handle}, their Wingman`));
  const self = lead(as(a, 'wingman'), as(b));
  assert.equal(self.value - lead(as(a), as(b)).value, -1);
});

test('Storm-Steady: +2 when the trouble has weather in it, nothing otherwise', () => {
  const op = crew()[0];
  const roll = (o, situations) => crewRoll([o], 'cool', { job: { situations } });
  assert.equal(roll(as(op, 'storm_steady'), ['weather']).value - roll(as(op), ['weather']).value, 2);
  assert.equal(roll(as(op, 'storm_steady'), ['escape']).value - roll(as(op), ['escape']).value, 0);
  assert.ok(noted(roll(as(op, 'storm_steady'), ['weather']), 'Storm-Steady'));
});

test('Ghost: never approached by another tong, −2 Social', () => {
  const op = crew()[0];
  assert.ok(poachChance(as(op)) > 0);
  assert.equal(poachChance(as(op, 'ghost')), 0);
  assert.equal(TRAITS.ghost.effects.social, -2);
});

test('Ghost: the first Stealth incident they fail on a job leaves the alert where it was; a plain runner on the same roll raises it', () => {
  let checked = 0;
  for (let seed = 1; seed <= 60 && checked < 3; seed++) {
    const runAs = (ghost) => {
      const s = createNewGame({ seed, startCrew: 'fresh' });
      s.jobs = []; addOffer(s, 'container409');
      const op = s.crew[0];
      op.stats = { ...op.stats, stealth: 1, tech: 1 };
      op.traits = ghost ? [...op.traits.filter((t) => t !== 'ghost'), 'ghost'] : op.traits.filter((t) => t !== 'ghost');
      let st = M.startMission(s, s.jobs[0].id, [op.id], 'stealth');
      while (M.currentStep(st.activeMission)?.type !== 'incident') {
        const t = M.currentStep(st.activeMission).type;
        st = t === 'zone' ? M.enterZone(st) : M.revealBeat(st);
      }
      st = M.runIncident(st);
      return { am: st.activeMission, event: st.activeMission.events.find((e) => e.incident) };
    };
    const g = runAs(true), p = runAs(false);
    if (!g.event || g.event.stat !== 'stealth' || g.event.success || p.event.success) continue;
    assert.equal(g.event.die, p.event.die, 'the same roll either way');
    assert.ok(p.am.alert > 0, 'a plain runner raises it');
    assert.equal(g.am.alert, 0, `seed ${seed}: a Ghost leaves it`);
    assert.ok(g.event.ghost && g.am.ghosted.includes(g.event.actor.id));
    // Said on the roll's own report line, so the report keeps one line per choice taken (tests/handsoff.test.js).
    assert.ok(g.event.report.endsWith('so the alert stays where it was.'), g.event.report);
    assert.equal(g.am.report.length, p.am.report.length);
    assert.ok(g.am.report.includes(g.event.report));
    checked++;
  }
  assert.ok(checked >= 1, 'found a failed Stealth incident to check');
});

/** A fight's runner with these traits (or a spec), in a two-crewmate fight unless `solo`. */
const fightOf = (ops, opts = {}) => F.buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew: ops, approach: 'loud', risk: 'steady', ...opts }, makeRng(3));

test('Pack Animal in a fight: +1 Nerve against shots while two crewmates stand; not with one, not once they are down', () => {
  const [a, b, c] = crew();
  const three = fightOf([as(a, 'pack_animal'), b, c]);
  const plain = fightOf([as(a), b, c]);
  const r = three.runners[0];
  assert.ok(F.packIn(three, r));
  assert.ok(F.dodgeOf(r, three) > F.dodgeOf(plain.runners[0], plain));
  const pair = fightOf([as(a, 'pack_animal'), b]);
  assert.ok(!F.packIn(pair, pair.runners[0]), 'one crewmate is not a pack');
  three.runners[1].down = true;
  assert.ok(!F.packIn(three, r), 'a crewmate down leaves one standing');
  assert.notEqual(F.oddsKey(fightOf([as(a, 'pack_animal'), b, c])), F.oddsKey(plain), 'the odds read knows the trait');
});

test('Machine Hater hits machines better; Finisher the worn ones, and a fresh one as anyone (−1 until 2026-12-24)', () => {
  const [a] = crew();
  const b = fightOf([as(a, 'machine_hater', 'finisher')]);
  const r = b.runners[0];
  const drone = { kind: 'drone', hp: 10, max: 10, absorb: 1 };
  const guard = { kind: 'hired', hp: 10, max: 10, absorb: 0 };
  assert.equal(F.bornHit(b, r, drone), 2, 'a fresh drone: +2 machine only');
  assert.equal(F.bornHit(b, r, { ...drone, absorb: 0 }), 2 + 2, 'its plate cracked: worn');
  assert.equal(F.bornHit(b, r, guard), 0);
  assert.equal(F.bornHit(b, r, { ...guard, hp: 4 }), 2);
  assert.equal(F.bornHit(fightOf([as(a)]), fightOf([as(a)]).runners[0], drone), 0, 'nothing without the traits');
  assert.equal(TRAITS.machine_hater.effects.tech, -1);
});

test('the Duelist: learned with Close combat, Agility and close-fighting jobs; one on one, +2 to hit and +2 Nerve', () => {
  const s = createNewGame({ seed: 2 });
  const op = s.crew[0];
  op.stats = { ...op.stats, closeCombat: 14, agility: 12, combat: 4 };
  op.gear = { ...op.gear, bag: [] }; // no gun: bare hands, Close combat being the better
  assert.ok(F.fightsClose(op));
  const item = () => skillMenu(op).items.find((i) => i.id === 'duelist');
  assert.equal(item().state, 'locked', 'no close-fighting jobs yet');
  op.track = { close: SPECIALISATIONS.duelist.jobs };
  assert.equal(kitJobs(op, SPECIALISATIONS.duelist), 3);
  assert.equal(item().state, 'ready');
  const plain = fightOf([{ ...op }]);
  op.spec = { id: 'duelist', day: 1 };
  const b = fightOf([op]);
  const r = b.runners[0];
  assert.deepEqual(r.duel, { hit: 2, nerve: 2 });
  for (const e of b.enemies.slice(1)) e.out = true; for (const e of plain.enemies.slice(1)) e.out = true;
  assert.ok(F.duelIn(b, r), 'one enemy left up');
  assert.equal(F.dodgeOf(r, b) - F.dodgeOf(plain.runners[0], plain) > 0, true);
  b.enemies[1].out = false;
  assert.ok(!F.duelIn(b, r), 'two up, and not in among one group');
  // With a gun in hand, nothing: the Duelist fights close.
  arm(s, op.id, 'pistol');
  assert.equal(fightOf([op]).runners[0].duel, null);
});

test('the Lookout: any overwatch job counts; watching, they mark the likeliest shooter at the start, and call a flank in time', () => {
  let s = createNewGame({ seed: 3, startCrew: 'fresh' });
  s = arm(s, s.crew.at(-1).id, 'rifle');
  const spotter = s.crew.at(-1);
  spotter.stats = { ...spotter.stats, awareness: 12 };
  spotter.track = { overwatch: { rifle: 2, drone: 1 } };
  assert.equal(kitJobs(spotter, SPECIALISATIONS.lookout), 3, 'every kit counts');
  assert.equal(skillMenu(spotter).items.find((i) => i.id === 'lookout').state, 'ready');
  const ow = (op) => overwatchOf(op, { kit: 'rifle', left: 3 }, 'in');
  assert.ok(ow(spotter) && !ow(spotter).lookout);
  spotter.spec = { id: 'lookout', day: 1 };
  assert.equal(ow(spotter).lookout, true);
  assert.equal(ow(spotter).value, overwatchOf({ ...spotter, spec: null }, { kit: 'rifle', left: 3 }, 'in').value, 'no kit numbers change');
  const inside = s.crew.slice(0, 2);
  const b = fightOf(inside, { overwatch: ow(spotter) });
  assert.ok(F.lookoutWatching(b));
  F.telegraph(b, makeRng(9));
  const target = inside[0].id;
  b.threats = [{ id: 'f1', kind: 'flank', enemy: b.enemies[0].n, target, shown: 0 }];
  const out = F.playRound(b, makeRng(11));
  assert.ok(b.enemies.some((e) => e.marked?.payload === 'lookout'), 'someone is marked');
  assert.ok(out.lines.some((l) => l.key === 'lookoutMark'));
  assert.ok(out.lines.some((l) => l.key === 'flankCalled'), out.lines.map((l) => l.key).join(' '));
  assert.ok(!out.lines.some((l) => l.key === 'flanked'));
  assert.notEqual(b.runners.find((r) => r.id === target).cover, 'open', 'they stay in cover');
  // Without the Lookout, the same flank opens them up.
  const c = fightOf(inside, { overwatch: overwatchOf({ ...spotter, spec: null }, { kit: 'rifle', left: 3 }, 'in') });
  F.telegraph(c, makeRng(9));
  c.threats = [{ id: 'f1', kind: 'flank', enemy: c.enemies[0].n, target, shown: 0 }];
  const out2 = F.playRound(c, makeRng(11));
  assert.ok(out2.lines.some((l) => l.key === 'flanked'));
  assert.ok(!c.enemies.some((e) => e.marked?.payload === 'lookout'));
});
