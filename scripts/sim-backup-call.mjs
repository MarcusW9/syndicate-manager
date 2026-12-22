// The backup call (2026-12-22; drafts/PLAN-backup-call.md): jobs stepped past their target, gone loud, and stopped at the way-out call;
// then every answer played to the end hands-off on the run's orders: Run and gun, hold alone, and hold with each runner the call offers;
// and the answer the standing orders give. A fresh tong ('fresh') and a grown one ('pick', then trained up).
//   node scripts/sim-backup-call.mjs [seeds=40]
// DECLARED BEFORE THE RUN: nobody dies or is left behind on cautious or steady, whatever the answer; the read's risk (harm: someone down,
// dead or left) tracks what happens when it is played (rows read worse do worse); help changes the read; the orders' answer is never the
// worst row. Measures per row: harm read and harm played, deaths, left behind, the pick the orders make.
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer } from '../src/core/jobs.js';
import { autoStep, autoRun } from '../src/core/autorun.js';
import { ordersDecision } from '../src/core/incidents.js';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const SEEDS = Number(process.argv[2] ?? 40);
const JOBS = ['relay_courier', 'data_pull', 'protection', 'warehouse', 'data_scrub', 'still_clocked_in'];

function toWayOut(seed, job, n, orders, grown) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  if (grown) for (const op of s.crew) for (const k of Object.keys(op.stats)) op.stats[k] = Math.min(20, op.stats[k] + 4);
  s.jobs = [];
  addOffer(s, job);
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, n).map((o) => o.id), ['stealth', 'tech', 'con'][seed % 3], { orders });
  s.activeMission.orders = orders;
  const target = s.activeMission.queue.findIndex((q) => q.type === 'incident' && q.zone === 'target');
  for (let g = 0; g < 300 && !s.activeMission.done && s.activeMission.step <= target; g++) {
    if (s.activeMission.pending || s.activeMission.battle || s.activeMission.critical) return null;
    s = autoStep(s, { force: true });
  }
  if (s.activeMission.done || s.activeMission.critical) return null;
  s.activeMission.pending = { kind: 'alert' };
  s = M.resolvePending(s, 'loud');
  for (let g = 0; g < 60 && !s.activeMission.pending && !s.activeMission.done && !s.activeMission.critical; g++) s = autoStep(s, { force: true });
  return s.activeMission.pending?.kind === 'wayout' ? s : null;
}

const rows = {};
const add = (k, read, s, t) => {
  const am = t.activeMission;
  const r = (rows[k] ??= { n: 0, read: 0, harm: 0, dead: 0, left: 0 });
  r.n += 1; r.read += read ?? 0;
  const dead = (am.fightDead ?? []).length > 0 || am.crewIds.some((id) => !t.crew.some((o) => o.id === id));
  const left = (am.missing ?? []).length > 0;
  const was = (id) => s.crew.find((o) => o.id === id)?.condition?.injury;
  const downed = am.crewIds.some((id) => { const o = t.crew.find((x) => x.id === id); return o && o.condition?.injury === 'serious' && was(id) !== 'serious'; });
  r.dead += dead ? 1 : 0; r.left += left ? 1 : 0; r.harm += dead || left || downed ? 1 : 0;
};
const picks = {};
let calls = 0; let ms = 0;
for (const grown of [false, true]) for (const orders of ['cautious', 'steady', 'committed']) for (let seed = 1; seed <= SEEDS; seed++) {
  const s = toWayOut(seed, JOBS[seed % JOBS.length], 1 + (seed % 3), orders, grown);
  if (!s) continue;
  const t0 = performance.now();
  const v = M.describePending(s);
  ms += performance.now() - t0; calls += 1;
  const tag = `${grown ? 'grown' : 'fresh'} ${orders}`;
  const dec = ordersDecision('wayout', orders, { backup: v.backup });
  const kind = dec.id === 'run' ? 'run' : dec.id === 'hold' ? 'alone' : 'send';
  (picks[tag] ??= { run: 0, alone: 0, send: 0 })[kind] += 1;
  const sends = v.choices.filter((c) => c.id.startsWith('hold:'));
  const best = sends.reduce((a, c) => (!a || c.harm < a.harm ? c : a), null);
  for (const [k, c] of [['run', v.choices.find((x) => x.id === 'run')], ['alone', v.choices.find((x) => x.id === 'hold')], ['best help', best]]) {
    if (!c) continue;
    add(`${tag} · ${k}`, c.harm, s, autoRun(M.resolvePending(s, c.id), orders));
  }
}
console.log(`calls read: ${calls}, ${(ms / calls).toFixed(0)} ms a call on average (first read)`);
console.log('\n| Crew, orders | Run | Hold alone | Send |\n| --- | --- | --- | --- |');
for (const [k, p] of Object.entries(picks)) console.log(`| ${k} | ${p.run} | ${p.alone} | ${p.send} |`);
console.log('\n| Row | Calls | Harm read | Someone hurt, dead or left (played) | Dead | Left behind |\n| --- | --- | --- | --- | --- | --- |');
for (const [k, r] of Object.entries(rows)) console.log(`| ${k} | ${r.n} | ${(100 * r.read / r.n).toFixed(0)}% | ${(100 * r.harm / r.n).toFixed(0)}% | ${r.dead} | ${r.left} |`);
