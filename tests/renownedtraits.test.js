// The five traits a first Renowned brings, and the next step up on Career (2026-12-31; core/fame.js grantTitle, fameNext; data/earnedTraits.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
import { createNewGame } from '../src/core/state.js';
import { afterJobFame, weeklyFame, fameNext, fameTarget, titleOf, legendProgress } from '../src/core/fame.js';
import { freshRecord } from '../src/core/record.js';
import { earn, titleOn } from '../src/core/earned.js';
import { EARNED_TRAITS } from '../src/data/earnedTraits.js';
import { PATHS } from '../src/data/paths.js';
import { setInjury, INJURY_DAYS } from '../src/core/crew.js';
import { addOffer, rainBonus } from '../src/core/jobs.js';
import { playMission, carefulPolicy } from './play.js';
import { aimChance, runnerOf } from '../src/core/fight.js';
import * as M from '../src/core/mission.js';

const game = (seed = 5) => createNewGame({ seed, startCrew: 'fresh' });
const REACHED = {
  ghost: { clean: 20, bestCleanStreak: 6 }, enforcer: { fightsWon: 25, fights: 30, carriesByStat: { combat: 9 } }, earner: { bigScores: 7, wins: 35 },
  iron: { unscathed: 25, broughtHome: 4 }, lifer: { activeWeeks: 30, jobs: 121, atLevel: 5 },
};
const set = (op, rec, over = {}) => Object.assign(op, { fame: 'respected', standing: 60, earned: [], record: { ...freshRecord(), jobs: 61, activeWeeks: 13, atLevel: 60, ...rec }, ...over });
const come = (s, op) => afterJobFame(s, [op], { outcome: 'completed', facts: { [op.id]: { atLevel: true, carries: 0 } }, milestones: [], retreat: false });

test('each path has its own trait, earned once and for good, with one message', () => {
  assert.equal(new Set(PATHS.map((p) => p.trait)).size, PATHS.length);
  for (const p of PATHS) {
    assert.equal(EARNED_TRAITS[p.trait].name, p.name);
    const s = game(); const op = set(s.crew[0], REACHED[p.id]); const inbox = s.inbox.length;
    const [line] = come(s, op);
    assert.equal(op.fame, 'elite', p.id); assert.equal(titleOf(op), p.trait); assert.match(line.text, new RegExp(`for ${p.for}`));
    const fresh = s.inbox.slice(0, s.inbox.length - inbox).filter((m) => m.type === 'crew' && !/pay|raise|more/i.test(m.subject));
    assert.equal(fresh.length, 1, 'one message, not two'); assert.ok(EARNED_TRAITS[p.trait].desc.startsWith(`Renowned for ${p.for}. `) && fresh[0].body.endsWith(EARNED_TRAITS[p.trait].desc.replace(`Renowned for ${p.for}. `, '')) && !/[{}]/.test(fresh[0].body));
    // Losing Renowned and winning it back neither takes the trait nor adds another.
    op.record.wasElite = true; op.fame = 'respected'; Object.assign(op.record, REACHED.enforcer); come(s, op);
    assert.equal(op.fame, 'elite'); assert.equal(op.earned.filter((e) => PATHS.some((q) => q.trait === e.id)).length, 1); assert.equal(titleOf(op), p.trait);
  }
});

test('someone Renowned from before gets theirs on the next Sunday, with a note', () => {
  const s = game(); const op = set(s.crew[0], REACHED.enforcer, { fame: 'elite' }); op.record.lastJobDay = s.day;
  weeklyFame(s); assert.equal(titleOf(op), 'hammer'); assert.ok(s.inbox.some((m) => m.kind === 'crewnotes'));
  weeklyFame(s); assert.equal(op.earned.length, 1);
});

test('the bar and the list agree with the rule: full only when the step up is due', () => {
  const s = game(); const op = s.crew[0]; let due = 0;
  const pick = (seed, n) => (seed * 7919 + 13) % n;
  for (let i = 1; i < 4000; i++) {
    const r = { jobs: pick(i, 150), activeWeeks: pick(i * 3, 60), atLevel: pick(i * 5, 130), clean: pick(i * 7, 32), bestCleanStreak: pick(i * 11, 12), fightsWon: pick(i * 13, 45), bigScores: pick(i * 17, 14), wins: pick(i * 19, 70), unscathed: pick(i * 23, 45), broughtHome: pick(i * 29, 6), carriesByStat: { combat: pick(i * 31, 18) } };
    const fame = ['unknown', 'known', 'respected', 'elite'][i % 4];
    set(op, r, { fame, standing: pick(i * 37, 101), tier: i % 3 ? 'veteran' : 'pro' });
    const next = fameNext(op); const order = ['unknown', 'known', 'respected', 'elite'];
    assert.ok(next.share >= 0 && next.share <= 1 && next.checks.length);
    assert.equal(next.share === 1, next.checks.every((c) => c.met));
    if (next.share === 1) {
      due++;
      assert.ok(next.to === 'legend' ? legendProgress(op).ready : order.indexOf(fameTarget(op)) >= order.indexOf(next.to), `${JSON.stringify(r)} ${fame}`);
    } else if (next.to === 'legend') assert.equal(legendProgress(op).ready, false, JSON.stringify(r));
  }
  assert.ok(due > 100, `${due} due`);
  assert.equal(fameNext({ ...op, fame: 'legend' }), null);
});

test('The Survivor: new wounds heal a fifth sooner; nobody else\'s change', () => {
  const s = game(); const [a, b] = s.crew; earn(s, a, 'survivor');
  for (const k of ['light', 'serious', 'critical']) { setInjury(a, k); setInjury(b, k); assert.equal(b.condition.injuryDays, INJURY_DAYS[k]); assert.equal(a.condition.injuryDays, Math.round(INJURY_DAYS[k] * 0.8)); }
  setInjury(a, 'healthy'); assert.equal(a.condition.injuryDays, 0);
});

test('The Rainmaker: threat 4 or higher only, once however many are along, and the pay line says so', () => {
  const s = game(); const [a, b] = s.crew; earn(s, a, 'rainmaker'); earn(s, b, 'rainmaker');
  assert.equal(rainBonus([a, b], 3), null); assert.equal(rainBonus([a, b], 4).bonus, 0.05); assert.equal(rainBonus([], 5), null);
  assert.equal(M.paidLine(4200, 4000, 0, null, { extra: 200, handle: 'Cherry' }), 'Paid ¥4,200 (¥4,000 offered, +¥200 because Cherry is The Rainmaker).');
});

test('The Hammer: enemies\' first round only, once however many, and never while the Hammer is down', () => {
  const s = game(); const [a, b] = s.crew; earn(s, a, 'hammer');
  const ra = runnerOf(a), rb = runnerOf(b); assert.equal(ra.openAim, 3); assert.equal(rb.openAim, 0);
  const at = (over) => { const f = { round: 1, diff: 4, runners: [{ ...ra, cover: 'half' }, { ...rb, cover: 'half' }], lead: null, enemies: [], ...over }; return aimChance(f, f.runners[1]); };
  const plain = at({ round: 2 });
  assert.ok(Math.abs(plain - at({}) - 0.15) < 1e-9, `${plain} ${at({})}`);
  assert.equal(at({ runners: [{ ...ra, cover: 'half', down: true }, { ...rb, cover: 'half' }] }), plain);
  assert.ok(Math.abs(plain - at({ runners: [{ ...ra, cover: 'half' }, { ...rb, cover: 'half', openAim: 3 }] }) - 0.15) < 1e-9, 'two add nothing more');
});

test('the traits are read by the first of them on the job; a runner without gives nothing', () => {
  const s = game(); const [a, b] = s.crew; assert.equal(titleOn([a, b], 'mainstay'), null);
  earn(s, b, 'mainstay'); assert.deepEqual([titleOn([a, b], 'mainstay').op, titleOn([a, b], 'mainstay').fatigue], [b, 5]);
});

/** The same job without the trait, with it on the second runner, and on the first two, seed by seed: how many `find` counted. */
function sameJob(trait, find, stats = {}, job = 'container409') {
  let seen = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const run = (on, twice = false) => {
      let s = createNewGame({ seed }); s.jobs = []; addOffer(s, job);
      s.crew.forEach((o, i) => { Object.assign(o.stats, stats); o.traits = []; o.earned = on && (i === 1 || (twice && i === 0)) ? [{ id: trait, day: 1 }] : []; });
      const ids = s.crew.slice(0, 3).map((o) => o.id);
      s = M.startMission(s, s.jobs[0].id, ids, 'stealth');
      return playMission(s, carefulPolicy).state;
    };
    if (find(run(false), run(true), run(true, true))) seen++;
  }
  return seen;
}

test('The Mainstay: everyone else 5 less tired, not the Mainstay; two of them no more for the rest', () => {
  const seen = sameJob('mainstay', (plain, one, two) => {
    const f = (s) => s.crew.slice(0, 3).map((o) => o.condition.fatigue);
    if (plain.crew.length !== one.crew.length) return false;
    const [a, b, c] = f(plain);
    assert.deepEqual(f(one), [a - 5, b, c - 5]); assert.equal(f(two)[2], c - 5);
    return true;
  });
  assert.ok(seen > 20, `${seen}`);
});

test('The Shadow: the first failed Stealth roll of the job leaves the alert alone, once', () => {
  const seen = sameJob('shadow', (plain, one, two) => {
    const am = one.activeMission; if (!am.shaded) return false;
    const said = (s) => s.activeMission.report.filter((r) => /The Shadow/.test(r)).length;
    assert.equal(said(plain), 0); assert.equal(said(one), 1); assert.equal(said(two), 1);
    const at = am.events.findIndex((e) => /The Shadow/.test(e.report ?? '')); const e = am.events[at], p = plain.activeMission.events[at];
    assert.equal(e.stat, 'stealth'); assert.equal(e.die, p.die); assert.equal(e.alert, p.alert - 1);
    return true;
  }, { stealth: 1 }, 'kidnap');
  assert.ok(seen >= 5, `${seen}`);
});
