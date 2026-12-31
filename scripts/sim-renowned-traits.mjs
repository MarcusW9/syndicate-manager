// What the five traits that come with Renowned are worth (2026-12-31, data/earnedTraits.js hammer, shadow, rainmaker, survivor, mainstay).
// MEASURES ONLY. Jobs of threat 3 and up, the same seeds with and without the trait on the first runner; and fights on their own for The Hammer.
//
//   node scripts/sim-renowned-traits.mjs [seeds=12]      (about a minute; the rows run four at once)
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import { MISSIONS } from '../src/data/missions.js';
import { addOffer } from '../src/core/jobs.js';
import * as M from '../src/core/mission.js';
import * as F from '../src/core/fight.js';
import { playMission, carefulPolicy } from '../tests/play.js';

const N = Number(process.argv[2] ?? 12);
const pct = (a, b) => (b ? `${(100 * a / b).toFixed(1)}%` : '-');
const ROWS = ['none', 'shadow', 'rainmaker', 'survivor', 'mainstay'].map((t) => ['job', t]).concat([['fight', 'none'], ['fight', 'hammer']]);

function jobs(trait) {
  const t = { runs: 0, done: 0, alert: 0, loud: 0, pay: 0, bigPay: 0, days: 0, wounds: 0, tired: 0, heat: 0 };
  for (const tpl of MISSIONS.filter((m) => m.threat >= 3 && !m.opening)) for (let seed = 1; seed <= N; seed++) {
    try {
      let s = createNewGame({ seed }); s.jobs = []; addOffer(s, tpl.id);
      s.crew.forEach((o, i) => { o.traits = []; o.earned = i === 0 && trait !== 'none' ? [{ id: trait, day: 1 }] : []; });
      const ids = s.crew.slice(0, tpl.crewSize).map((o) => o.id);
      s = M.startMission(s, s.jobs[0].id, ids, 'stealth');
      s = playMission(s, carefulPolicy).state;
      const am = s.activeMission; const crew = s.crew.filter((o) => ids.includes(o.id));
      t.runs++; if (am.result.outcome === 'completed') t.done++;
      t.alert += am.alert ?? 0; if (am.wentLoud) t.loud++; t.pay += am.result.pay; if (tpl.threat >= 4) t.bigPay += am.result.pay; t.heat += am.result.heatGain ?? 0;
      const first = crew.find((o) => o.id === ids[0]);
      if (first && first.condition.injury !== 'healthy') { t.wounds++; t.days += first.condition.injuryDays; }
      t.tired += crew.reduce((n, o) => n + o.condition.fatigue, 0) / Math.max(1, crew.length);
    } catch (e) { t.skipped = (t.skipped ?? 0) + 1; t.why = e.message; }
  }
  return `job    ${trait.padEnd(10)} runs ${t.runs}${t.skipped ? ` (${t.skipped} skipped: ${t.why})` : ''} | completed ${pct(t.done, t.runs)} | alert ${(t.alert / t.runs).toFixed(2)} | went loud ${pct(t.loud, t.runs)} | pay ${Math.round(t.pay / t.runs)} (threat 4+ total ${t.bigPay}) | first runner hurt ${t.wounds}, ${(t.days / Math.max(1, t.wounds)).toFixed(1)} days each | fatigue ${(t.tired / t.runs).toFixed(1)}`;
}

function fights(trait) {
  const t = { n: 0, won: 0, crew: 0, down: 0, dead: 0, hp: 0, max: 0 };
  for (const type of ['holdYard', 'holdHack', 'holdExtract']) for (const threat of [3, 4, 5]) for (let i = 1; i <= N * 25; i++) {
    const ops = createNewGame({ seed: i }).crew.slice(0, 3);
    ops.forEach((op, k) => {
      const item = (kind) => ({ uid: `${kind}-${op.id}`, type: kind, tier: 'custom', perks: [] });
      op.gear = { weapon: item('pistol'), armour: item('vest'), tool: null, implant: null, bag: [] };
      op.condition = { ...op.condition, injury: null }; op.traits = []; op.earned = k === 0 && trait !== 'none' ? [{ id: trait, day: 1 }] : [];
    });
    const b = F.buildFight({ type, diff: 10 + threat * 2, threat, site: type === 'holdHack' ? 'heights' : 'docks', crew: ops, approach: 'loud', risk: 'steady' }, makeRng(1000 + i));
    const rng = makeRng(5000 + i);
    while (!b.end && b.round < 30) F.playRound(b, rng);
    t.n++; if (b.end?.result === 'won') t.won++;
    for (const r of b.runners) { t.crew++; t.max += r.max; t.hp += Math.max(0, r.hp); if (r.dead) t.dead++; else if (r.down) t.down++; }
  }
  return `fight  ${trait.padEnd(10)} ${t.n} fights | won ${pct(t.won, t.n)} | down ${pct(t.down, t.crew)} | dead ${pct(t.dead, t.crew)} | health left ${pct(t.hp, t.max)}`;
}

if (!isMainThread) parentPort.postMessage(workerData[0] === 'job' ? jobs(workerData[1]) : fights(workerData[1]));
else {
  const out = []; let next = 0;
  const lane = async () => { for (let i = next++; i < ROWS.length; i = next++) out[i] = await new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: ROWS[i], argv: process.argv.slice(2) }).once('message', ok).once('error', no)); };
  await Promise.all(Array.from({ length: 4 }, lane));
  console.log(out.join('\n'));
}
