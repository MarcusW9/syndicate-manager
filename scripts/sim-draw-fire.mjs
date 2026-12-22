// Who enemies shoot at: Loudmouth, Over Here and Quiet Company, as the game has them (2026-12-22; docs/BATTLES.md "Who enemies shoot at"). MEASURES ONLY.
// Engine-2 fights, hands-off on the crew's own orders, three runners with sidearms: the CARRIER (seat 0) and two ordinary crewmates
// (Endurance 12, a vest: 60 HP). The carrier is `tough` (Endurance 18, a vest: 90 HP) or `fragile` (Endurance 8, no vest: 40 HP). All three
// fight types (on a hack the protected technician is a crewmate, never the carrier, unless the row says so), threats 3 to 5, the same seeds
// for every row. A fight is won only when its end is 'won'.
//
//   node scripts/sim-draw-fire.mjs [seeds=600] [--grown] [--hack]     fights per row = seeds x 9
//   --grown: every stat but Endurance 15, not 12. --hack: only the hack fights (seeds x 3).
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import { rollTarget } from '../src/core/risk.js';
import * as F from '../src/core/fight.js';

const GROWN = process.argv.includes('--grown');
const N = Number(process.argv.slice(2).find((a) => !a.startsWith('--')) ?? 600);
const TYPES = ['holdYard', 'holdHack', 'holdExtract'].filter((t) => !process.argv.includes('--hack') || t === 'holdHack');
// name, what the carrier holds, extras: mate (what a crewmate holds), tech (the carrier is the hack's technician), from (seed offset)
const L = 'loudmouth'; const Q = 'quiet_company'; const A = 'overHere';
const V = [
  ['nothing', {}], ['nothing, other seeds (noise)', {}, { from: 500000 }],
  ['Loudmouth', { traits: [L] }], ['Over Here', { ability: true }], ['Loudmouth + Over Here', { traits: [L], ability: true }],
  ['Loudmouth, and a crewmate with Over Here', { traits: [L] }, { mate: { ability: true } }],
  ['both, and a crewmate with both', { traits: [L], ability: true }, { mate: { traits: [L], ability: true } }],
  ['Quiet Company', { traits: [Q] }], ['Quiet Company, and a crewmate with both', { traits: [Q] }, { mate: { traits: [L], ability: true } }],
  ['carrier is the tech: nothing', {}, { tech: true }], ['carrier is the tech: Quiet Company', { traits: [Q] }, { tech: true }],
];
const ROWS = ['tough', 'fragile'].flatMap((body) => ['cautious', 'steady', 'committed'].flatMap((risk) => V.map((v) => [body, risk, ...v])));

// One crew a row: every number a fight reads is set here, so a new game per fight would only change their names (and take most of the time).
const give = (op, { traits = [], ability = false } = {}) => { op.traits = traits; op.build = ability ? { moves: [], payload: null, passives: [A] } : null; };
function crewOf(body, holds, { tech, mate } = {}) {
  const ops = createNewGame({ seed: 1 }).crew.slice(0, 3);
  ops.forEach((op, k) => {
    for (const s of Object.keys(op.stats)) op.stats[s] = GROWN ? 15 : 12;
    op.stats.closeCombat = 7;
    op.stats.endurance = k ? 12 : body === 'tough' ? 18 : 8;
    op.role = k === (tech ? 0 : 1) ? 'tech' : 'muscle';
    op.earned = [];
    give(op, k === 0 ? holds : k === 2 ? mate : {});
    const vest = k || body === 'tough';
    op.gear = { armour: null, implants: [], bag: [{ item: { uid: `w-${op.id}`, type: 'pistol', tier: 'standard' }, x: 0, y: 0 }, ...(vest ? [{ item: { uid: `v-${op.id}`, type: 'vest', tier: 'standard' }, x: 2, y: 0 }] : [])] };
    op.condition = { injury: null };
  });
  return ops;
}

function rowOf([body, risk, name, holds, x = {}]) {
  const crew = crewOf(body, holds, x);
  const t = { fights: 0, won: 0, rounds: 0, aimed: 0, aimedMe: 0, round1: 0, round1Me: 0, faced: 0, facedMe: 0, downMe: 0, downMate: 0, deadMe: 0, deadMate: 0, lossMe: 0, lossMate: 0, heavy: 0, any: 0 };
  for (const type of x.tech ? ['holdHack'] : TYPES) for (const threat of [3, 4, 5]) for (let i = 1; i <= N * (x.tech ? 3 : 1); i++) {
    const s = i + (x.from ?? 0);
    const b = F.buildFight({ type, diff: F.fightDiff(Math.round(rollTarget({ threat }))), threat, site: type === 'holdHack' ? 'heights' : 'docks', crew, approach: 'loud', risk }, makeRng(1000 + s));
    if (b.runners[0].max !== (body === 'tough' ? 90 : 40) || b.runners[1].soak <= 0) throw new Error('the crew is not what the header says');
    const me = b.runners[0].id; const rng = makeRng(5000 + s);
    let mine = 0; let all = 0;
    while (!b.end && b.round < 30) {
      if (!b.drawn) F.startRound(b, rng);
      if (b.end) break;
      for (const h of b.threats) if (h.target) { all++; if (h.target === me) mine++; if (b.round === 1) { t.round1++; if (h.target === me) t.round1Me++; } }
      F.playRound(b, rng);
      for (const h of b.threats) if (h.target && h.kind === 'aim' && !h.cancelled) { t.faced++; if ((h.shieldedBy ?? h.target) === me) t.facedMe++; }
    }
    if (!b.end) throw new Error('a fight did not end');
    t.fights++; t.won += b.end.result === 'won'; t.rounds += b.round; t.aimed += all; t.aimedMe += mine;
    if (all >= 5) { t.any++; if (mine >= all * 0.8) t.heavy++; }
    b.runners.forEach((r, k) => {
      const w = k ? 'Mate' : 'Me';
      t[`loss${w}`] += r.max - Math.max(0, r.hp);
      if (r.dead) t[`dead${w}`]++;
      if (r.down || r.dead || r.downRound != null) t[`down${w}`]++;
    });
  }
  const pc = (a, b, d = 1) => `${((100 * a) / b).toFixed(d)}%`;
  const n = t.fights;
  return `| ${body} | ${risk} | ${name} | ${pc(t.round1Me, t.round1, 0)} | ${pc(t.aimedMe, t.aimed, 0)} | ${pc(t.facedMe, t.faced, 0)} | ${pc(t.heavy, t.any, 0)} | ${pc(t.won, n)} | ${(t.rounds / n).toFixed(1)} | ${(t.lossMe / n).toFixed(1)} | ${(t.lossMate / n / 2).toFixed(1)} | ${((100 * t.downMe) / n).toFixed(1)} | ${((100 * t.downMate) / n).toFixed(1)} | ${((100 * t.deadMe) / n).toFixed(1)} | ${((100 * t.deadMate) / n).toFixed(1)} |`;
}

if (!isMainThread) parentPort.on('message', (row) => (row ? parentPort.postMessage(rowOf(row)) : process.exit(0)));
else {
  console.log(`${N * 3 * TYPES.length} fights a row${GROWN ? ', stats 15' : ''}. Down and dead: per 100 fights; "mates" is both crewmates together (HP lost: each). 80%+: of fights with 5 or more shots aimed, how many aimed at least four in five at the carrier.\n`);
  console.log('| carrier | risk | holds | aimed at them, round 1 | aimed at them, whole fight | faced by them after covering | 80%+ | won | rounds | HP lost, carrier | HP lost, each mate | carrier down | mates down | carrier dead | mates dead |');
  console.log('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  const out = []; let next = 0;
  const lane = async () => { // one worker a core, kept for every row: starting one costs more than a row's fights
    const w = new Worker(new URL(import.meta.url), { argv: process.argv.slice(2) });
    for (let i = next++; i < ROWS.length; i = next++) out[i] = await new Promise((ok, no) => { w.removeAllListeners(); w.once('message', ok); w.once('error', no); w.postMessage(ROWS[i]); });
    w.postMessage(null);
  };
  await Promise.all(Array.from({ length: Math.max(2, availableParallelism()) }, lane));
  console.log(out.join('\n'));
}
