// Development rules: potential, growth from work, mentoring, age and decline.
// Run with: npm test. Targets are in DESIGN.md (2026-10-23, development).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import * as M from '../src/core/mission.js';
import { generateRecruit, hire } from '../src/core/recruits.js';
import { XP, ageRate, applyGrowth, mentoring, potentialRead, primaryStat, STATS, pointCost, WALL, fadeChance, wiseChance } from '../src/core/development.js';
import { STAT_LINE, STAT_INFO, AGEING } from '../src/data/stats.js';
import { fillStatLine } from '../src/core/statline.js';
import { makeRng } from '../src/core/rng.js';
import { developRookie, makeRookie } from './develop-sim.js';
import { playMission, toCrisis, carefulPolicy } from './play.js';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { importSave } = await import('../src/save/save.js');

const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const ROLES = ['infiltrator', 'muscle', 'medic'];
const ALL_ROLES = ['infiltrator', 'tech', 'face', 'muscle', 'driver', 'medic'];
const runs = (opts, cfg) => ROLES.flatMap((role) => [1, 2, 3, 4, 5].map((seed) => developRookie(seed, { ...opts, role }, cfg)));

// Targets re-derived 2026-10-25 for the slower climb (PLAN-PROGRESSION.md, DESIGN.md):
// growth costs x2.5 what it did, and the ceiling is a wall, not a stop.
test('a good rookie with a mentor goes from 11 to 13-14 in 22 jobs, and 15-17 by 60', () => {
  const m22 = median(runs({ ceiling: 18 }, { jobs: 22 }).map((x) => x.main));
  assert.ok(m22 >= 13 && m22 <= 14, `median main stat after 22 jobs: ${m22}`);
  const m60 = median(runs({ ceiling: 18 }, { jobs: 60 }).map((x) => x.main));
  assert.ok(m60 >= 15 && m60 <= 17, `median main stat after 60 jobs: ${m60}`);
});

test('a low-ceiling rookie slows at the wall, creeps past it only slowly, and never passes 20', () => {
  const r30 = runs({ ceiling: 14 }, { jobs: 30 });
  for (const x of r30) assert.ok(x.main >= 12 && x.main <= 14, `main ${x.main} after 30 jobs`);
  const r120 = runs({ ceiling: 14 }, { jobs: 120 });
  const m = median(r120.map((x) => x.main));
  assert.ok(m >= 14 && m <= 17, `median main ${m} after 120 jobs: past the wall, but slowly`);
  for (const x of r120) for (const s of STATS) assert.ok(x.rookie.stats[s] <= 20, `${s} over 20`);
});

test('past the wall a point costs WALL times more; at 20 growth stops', () => {
  assert.equal(pointCost(14, 14), pointCost(14, 20) * WALL);
  const op = makeRookie({ start: 19, ceiling: 15 });
  applyGrowth([op], { rookie: { stealth: 1e6 } });
  assert.equal(op.stats.stealth, 20);
});

test('mentoring is worth about a point and a half over a season of work', () => {
  const mean = (r) => r.reduce((n, x) => n + x.main, 0) / r.length;
  // All six roles, eight seeds each (2026-11-24): long jobs' prep stops add rolls that mostly go to the crew's best,
  // so the three-role, fifteen-run sample fell to +0.67 while 120 runs measure +0.87 (was +0.92). Same bar. DESIGN.md.
  const wide = (opts, cfg) => ALL_ROLES.flatMap((role) => [1, 2, 3, 4, 5, 6, 7, 8].map((seed) => developRookie(seed, { ...opts, role }, cfg)));
  const mentored = mean(wide({ ceiling: 19 }, { jobs: 22 }));
  const solo = mean(wide({ ceiling: 19 }, { jobs: 22, mentor: false }));
  // Back at +0.75 since the retune (2026-10-27): incidents teach again, and mentoring speeds that up too
  // (measured ~0.9 over 120 runs). It was lowered to +0.5 for slice 1, when incidents taught nothing. DESIGN.md.
  assert.ok(mentored >= solo + 0.75, `mentored ${mentored} vs solo ${solo}`);
});

test('mentors: a veteran-trait operative, or a veteran of the same role; rookies only', () => {
  const s = createNewGame({ seed: 1 });
  const teo = s.crew.find((o) => o.id === 'teo');
  const rookie = makeRookie({ role: 'tech' });
  assert.deepEqual(mentoring([rookie, teo]).map((p) => p.op.id), ['rookie']);
  const vetTech = { ...makeRookie({ role: 'tech' }), id: 'vt', tier: 'veteran', traits: [] };
  assert.equal(mentoring([rookie, vetTech]).length, 1, 'same-role veteran mentors');
  const vetMuscle = { ...vetTech, role: 'muscle' };
  assert.equal(mentoring([rookie, vetMuscle]).length, 0, 'different-role veteran does not');
  assert.equal(mentoring([{ ...rookie, tier: 'pro' }, teo]).length, 0, 'pros are not mentored');
});

test('age sets the growth rate: under 25 x1.5, 25-34 x1, 35+ x0.5', () => {
  assert.deepEqual([18, 24, 25, 34, 35, 50].map(ageRate), [1.5, 1.5, 1, 1, 0.5, 0.5]);
  const young = makeRookie({ age: 20, ceiling: 20 });
  const old = { ...makeRookie({ age: 36, ceiling: 20 }), id: 'old', progress: {} };
  applyGrowth([young], { rookie: { stealth: 60 } });
  applyGrowth([old], { old: { stealth: 60 } });
  assert.ok(young.stats.stealth > old.stats.stealth);
});

test('incidents teach whoever handles them a little: a quarter of a crisis roll; a save, half', () => {
  assert.equal(XP.incident * 4, XP.roll);
  assert.equal(XP.save * 2, XP.roll);
  let checked = 0;
  for (let seed = 1; seed <= 20; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' });
    const job = s.jobs[0];
    s = M.startMission(s, job.id, s.crew.slice(0, 2).map((o) => o.id), 'stealth');
    while (M.currentStep(s.activeMission)?.type !== 'incident') s = M.currentStep(s.activeMission).type === 'zone' ? M.enterZone(s) : M.revealBeat(s);
    const progress = (st) => Object.fromEntries(st.crew.map((o) => [o.id, { ...o.progress }]));
    const was = progress(s);
    s = M.runIncident(s);
    const e = s.activeMission.events.find((x) => x.incident);
    const op = s.crew.find((o) => o.id === e.actor.id);
    const grew = (op.progress[e.stat] ?? 0) > (was[op.id][e.stat] ?? 0) || s.activeMission.growth.some((g) => g.opId === op.id);
    assert.ok(grew, `seed ${seed}: ${op.handle} learned ${e.stat}`);
    for (const o of s.crew.filter((x) => x.id !== op.id && !s.activeMission.events.some((v) => v.kind === 'save' && v.actor.id === x.id))) {
      assert.deepEqual(o.progress, was[o.id], `seed ${seed}: nobody learns by watching an incident`);
    }
    checked++;
  }
  assert.equal(checked, 20);
});

test('a failed roll still teaches the roller', () => {
  let found = false;
  for (let seed = 1; seed <= 200 && !found; seed++) {
    let s = createNewGame({ seed });
    const job = s.jobs.find((j) => j.templateId === 'warehouse');
    s = M.startMission(s, job.id, s.crew.slice(0, 4).map((o) => o.id), 'loud');
    s = toCrisis(s);
    if (!M.describeCrisis(s)) continue; // the run ended first (a fight pulled back, slice 6)
    const choice = M.describeCrisis(s).choices.find((c) => c.available && !['abort', 'extract'].includes(c.kind) && c.risk !== 'certain');
    const [, handle] = choice.riskReason.match(/^(.+?) rolls /);
    const { stat } = choice;
    const progressOf = (st) => { const o = st.crew.find((x) => x.handle === handle); return o.stats[stat] * 1000 + (o.progress[stat] ?? 0); };
    const before = s.activeMission.log.length;
    const was = progressOf(s);
    s = M.chooseOption(s, choice.id);
    if (s.activeMission.log.slice(before).some((e) => e.kind === 'bad')) {
      found = true;
      const op = s.crew.find((x) => x.handle === handle);
      const atCeiling = op.stats[stat] >= op.potential[stat];
      assert.ok(atCeiling || progressOf(s) > was, `${handle} learned ${stat} from a failed roll`);
    }
  }
  assert.ok(found, 'found a failed roll to check');
});

test('the mission report lists growth and the stats really change', () => {
  let s = createNewGame({ seed: 3 });
  s.crew.push(makeRookie({ role: 'driver', ceiling: 19 }));
  s.crew.find((o) => o.id === 'rookie').progress.piloting = pointCost(11, 19) - 1; // one job away from a point
  const job = s.jobs.find((j) => j.templateId === 'courier');
  s = M.startMission(s, job.id, ['rookie', 'teo'], 'stealth');
  const done = playMission(s, carefulPolicy).state;
  const rookie = done.crew.find((o) => o.id === 'rookie');
  if (!done.activeMission.aborted) {
    assert.ok(rookie.stats.piloting > 11);
    assert.ok(done.activeMission.result.growth.some((e) => e.handle === 'Kid' && e.stat === 'piloting' && e.to === e.from + 1));
  }
});

test('rookies graduate to pro at 15 in their main stat', () => {
  const rookie = makeRookie({ role: 'muscle', start: 14, ceiling: 18 });
  const { graduated } = applyGrowth([rookie], { rookie: { combat: 200 } });
  assert.equal(rookie.tier, 'pro');
  assert.deepEqual(graduated.map((o) => o.id), ['rookie']);
});

// Ageing by group (the stat line's slice 5, 2026-12-02; data/stats.js AGEING): was "only those past 40 decline".
test('a new season ages everyone by group: nobody under 30 changes, the body fades first, the head never fades and may grow', () => {
  let s = createNewGame({ seed: 5 });
  s.crew.push({ ...makeRookie({ age: 45 }), id: 'old', handle: 'Old', tier: 'veteran' });
  s.crew = s.crew.map((o) => fillStatLine(o, makeRng(1)));
  const before = structuredClone(s.crew);
  s.day = 364; // Sunday, last day of season 1
  s = advanceDay(s);
  for (const op of s.crew) {
    const was = before.find((o) => o.id === op.id);
    assert.equal(op.age, was.age + 1, `${op.id} aged`);
    if (op.age < 30) assert.deepEqual(op.stats, was.stats, `${op.id} should not change`);
    for (const k of STAT_LINE) {
      if (was.stats[k] == null) continue;
      if (AGEING.grows.includes(STAT_INFO[k].group)) assert.ok(op.stats[k] >= was.stats[k], `${op.id} ${k}: the head never fades`);
      if (op.age <= 32) assert.ok(op.stats[k] >= was.stats[k], `${op.id} ${k}: nothing fades by 32`);
      if (op.stats[k] > was.stats[k]) assert.ok(AGEING.grows.includes(STAT_INFO[k].group) && op.age >= AGEING.growFrom && op.stats[k] <= was.potential[k], `${op.id} ${k}: only the head grows, from ${AGEING.growFrom}, up to the ceiling`);
    }
  }
  const lost = (id) => STAT_LINE.reduce((n, k) => n + Math.max(0, (before.find((o) => o.id === id).stats[k] ?? 0) - (s.crew.find((o) => o.id === id).stats[k] ?? 0)), 0);
  assert.ok(lost('old') >= 1, 'a 46-year-old loses something');
  assert.ok(s.inbox.some((m) => m.id === 'season-2'));
});

test('ageing by group: the fade starts at each group\'s age, and Mental and Support never fade', () => {
  assert.equal(fadeChance('speed', 32), 0);
  assert.ok(fadeChance('speed', 34) > 0 && fadeChance('agility', 34) > 0);
  assert.equal(fadeChance('strength', 34), 0);
  assert.ok(fadeChance('strength', 38) > 0);
  assert.equal(fadeChance('endurance', 39), 0);
  assert.equal(fadeChance('combat', 44), 0, 'weapons hold');
  assert.ok(fadeChance('tech', 46) > 0);
  for (const k of ['cool', 'awareness', 'judgement', 'social', 'medical', 'teamwork', 'leadership']) {
    assert.equal(fadeChance(k, 60), 0, `${k} never fades`);
    assert.equal(wiseChance(k, 29), 0);
    assert.ok(wiseChance(k, 30) > 0);
  }
  assert.equal(wiseChance('speed', 40), 0);
});

test('recruits: ceilings fit their tier, and every lead has a scout opinion', () => {
  const s = createNewGame({ seed: 7 });
  let wrong = 0;
  for (let i = 0; i < 2000; i++) {
    const r = generateRecruit(s);
    const p = primaryStat(r);
    for (const k of STATS) assert.ok(r.potential[k] >= r.stats[k] && r.potential[k] <= 20, `${r.id} ${k}`);
    if (r.quality === 'rookie') assert.ok(r.potential[p] >= 14 && r.potential[p] <= 20, `rookie ceiling ${r.potential[p]}`);
    if (r.quality === 'veteran') assert.ok(r.potential[p] - r.stats[p] <= 1, 'veterans are near their peak');
    assert.ok(r.scoutReport && !/\d/.test(r.scoutReport), 'opinion in words, never a number');
    if (r.scoutError) wrong += 1;
  }
  assert.ok(wrong > 400 && wrong < 1200, `scouts wrong ${wrong} times in 2000`);
});

test('the read on potential is in words and follows the scout error', () => {
  const op = makeRookie({ start: 11, ceiling: 18 });
  assert.match(potentialRead(op, 'Teo'), /top-tier/);
  assert.match(potentialRead({ ...op, potential: { ...op.potential, stealth: 20 } }, 'Teo'), /never seen anything like/);
  assert.match(potentialRead({ ...op, scoutError: -2 }, 'Teo'), /grow into the hard jobs/);
  assert.match(potentialRead({ ...op, stats: { ...op.stats, stealth: 18 } }, 'Teo'), /hit their wall/);
});

test('hiring keeps the tier and hidden potential', () => {
  let s = createNewGame({ seed: 9 });
  s.recruits = [generateRecruit(s)];
  const r = s.recruits[0];
  s = hire(s, r.id);
  const op = s.crew.at(-1);
  assert.equal(op.tier, r.quality);
  assert.deepEqual(op.potential, r.potential);
  assert.deepEqual(op.startStats, op.stats);
});

test('a v3 save upgrades to v4 with development fields', async () => {
  const v3 = createNewGame({ seed: 12 });
  v3.recruits = [generateRecruit(v3)];
  for (const op of v3.crew) { delete op.tier; delete op.potential; delete op.progress; delete op.startStats; delete op.scoutError; }
  for (const r of v3.recruits) { delete r.potential; delete r.scoutError; delete r.scoutReport; }
  v3.version = 3;
  const loaded = await importSave({ text: async () => JSON.stringify(v3) });
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.crew.find((o) => o.id === 'teo').tier, 'veteran');
  for (const op of loaded.crew) for (const k of STATS) assert.ok(op.potential[k] >= op.stats[k]);
  assert.ok(loaded.recruits[0].scoutReport);
});

test('stats panels show trait bonuses, capped at 20', async () => {
  const { traitMods, ratedStat, effectiveStat } = await import('../src/core/crew.js');
  const op = { stats: { combat: 15, stealth: 6, tech: 19, social: 8, piloting: 9, medical: 4, cool: 7 }, traits: ['hothead', 'chromed'], condition: { fatigue: 0, injury: 'healthy' } };
  assert.deepEqual(traitMods(op), { combat: 2, cool: -2, tech: 2 });
  assert.equal(ratedStat(op, 'combat'), 17);
  assert.equal(ratedStat(op, 'cool'), 5);
  assert.equal(ratedStat(op, 'tech'), 20, '19 +2 caps at 20');
  assert.equal(effectiveStat(op, 'tech').value, ratedStat(op, 'tech'), 'shown = used');
});

test('a 20 ceiling exists but is rare (about 1 in 50 rookies)', async () => {
  const { createNewGame } = await import('../src/core/state.js');
  const { generateRecruit } = await import('../src/core/recruits.js');
  const { primaryStat } = await import('../src/core/development.js');
  const s = createNewGame({ seed: 77 });
  let rookies = 0, twenty = 0;
  for (let i = 0; i < 6000; i++) {
    const r = generateRecruit(s);
    if (r.quality !== 'rookie') continue;
    rookies += 1;
    if (r.potential[primaryStat(r)] === 20) twenty += 1;
  }
  const share = twenty / rookies;
  assert.ok(share > 0.005 && share < 0.04, `20-ceiling share ${share}`);
});

// 2026-11-11: endurance, the eighth stat (save v61; battle rework spec section 10a, DESIGN.md 2026-11-11).
test('endurance is a stat like the others: generated by role, grown, aged, priced, and never rolled yet', async () => {
  const { ROLL_STATS } = await import('../src/core/development.js');
  const { ageCrew } = await import('../src/core/development.js');
  const { makeRng } = await import('../src/core/rng.js');
  assert.ok(STATS.includes('endurance'));
  assert.ok(!ROLL_STATS.includes('endurance'), 'no crisis, side task or job keys on it yet');
  const leads = [];
  for (let seed = 1; seed <= 150; seed++) {
    const st = { seed: seed * 101, rngCounter: 0, crew: [], memorial: [], recruits: [], freelancers: [], day: 1 };
    for (let i = 0; i < 8; i++) leads.push(generateRecruit(st));
  }
  const of = (role, q) => leads.filter((r) => r.role === role && r.quality === q).map((r) => r.stats.endurance);
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  assert.ok(of('muscle', 'pro').every((e) => e >= 9 && e <= 12), 'a pro muscle rolls 9-12');
  assert.ok(of('muscle', 'veteran').every((e) => e >= 10 && e <= 14), 'a veteran muscle 10-14');
  assert.ok(mean(of('tech', 'pro')) < mean(of('muscle', 'pro')) - 2, 'everyone else has it low');
  for (const r of leads) assert.ok(r.potential.endurance >= r.stats.endurance);
  // Grown like any stat.
  const op = structuredClone(leads.find((r) => r.role === 'muscle' && r.quality === 'rookie'));
  Object.assign(op, { tier: 'rookie', progress: {}, growthLog: [], traits: [] });
  op.potential.endurance = 20;
  const from = op.stats.endurance;
  applyGrowth([op], { [op.id]: { endurance: pointCost(from, 20) } }, 1);
  assert.equal(op.stats.endurance, from + 1);
  // Aged like any stat: at 60 every stat, endurance included, has a 50% chance a season.
  const old = { ...structuredClone(op), age: 59, stats: { ...op.stats, endurance: 15 } };
  let lost = 0;
  for (let i = 0; i < 40; i++) { const o = structuredClone(old); ageCrew([o], makeRng(i), 1); if (o.stats.endurance < 15) lost++; }
  assert.ok(lost > 10 && lost < 30, `endurance declined ${lost}/40 seasons at 60`);
});
