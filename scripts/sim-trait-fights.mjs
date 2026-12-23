// What a trait is worth in a fight (2026-12-23): Veteran's and Synergy's Nerve, and Steady Hands with and without a medic. MEASURES ONLY.
// Engine-2 fights, hands-off, three runners with a sidearm and a vest, threats 3 to 5; the same seeds in every row. The rows run four at once.
//
//   node scripts/sim-trait-fights.mjs [fights=100] [src folder, to run another checkout's code]
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const N = Number(process.argv[2] ?? 100);
const SRC = pathToFileURL(`${resolve(process.argv[3] ?? new URL('../src', import.meta.url).pathname)}/`).href;
const { createNewGame } = await import(`${SRC}core/state.js`);
const { makeRng } = await import(`${SRC}core/rng.js`);
const F = await import(`${SRC}core/fight.js`);
const pct = (a, b) => `${(100 * a / b).toFixed(1)}%`;

// name, a medic in the crew?, the first runner's traits, everyone bonded?, the first runner's Medical (their own when left out)
const ROWS = [['none', false, [], false], ['Veteran', false, ['veteran'], false], ['Synergy, all three', false, [], true], ['Veteran and Synergy', false, ['veteran'], true],
  ['Steady Hands, no medic', false, ['steady_hands'], false], ['Medical 13, no medic', false, [], false, 13], ['Medical 13 and Steady Hands', false, ['steady_hands'], false, 13], ['medic', true, [], false], ['medic with Steady Hands', true, ['steady_hands'], false]]
  .flatMap((row) => ['steady', 'committed'].map((risk) => [...row.slice(0, 4), risk, row[4]]));

function rowOf([name, withMedic, traits, bonded, risk, medical]) {
  const t = { fights: 0, won: 0, crew: 0, down: 0, dead: 0, hp: 0, max: 0, stab: 0, stabTry: 0 };
  for (const type of ['holdYard', 'holdHack', 'holdExtract']) for (const threat of [3, 4, 5]) for (let i = 1; i <= N; i++) {
    const all = createNewGame({ seed: i }).crew;
    const medic = all.find((o) => o.role === 'medic'); const rest = all.filter((o) => o !== medic);
    const ops = withMedic ? [medic, rest[0], rest[1]] : rest.slice(0, 3);
    for (const [k, op] of ops.entries()) {
      const item = (kind) => ({ uid: `${kind}-${op.id}`, type: kind, tier: 'custom', perks: [] });
      op.gear = { weapon: item('pistol'), armour: item('vest'), tool: null, implant: null, bag: [] };
      op.condition = { ...op.condition, injury: null };
      if (k === 0 && medical) op.stats.medical = medical;
      op.traits = k === 0 ? traits : [];
      op.earned = bonded ? ops.filter((o) => o !== op).map((o) => ({ id: 'crew_anchor', day: 1, partner: o.id })) : [];
    }
    const b = F.buildFight({ type, diff: 10 + threat * 2, threat, site: type === 'holdHack' ? 'heights' : 'docks', crew: ops, approach: 'loud', risk }, makeRng(1000 + i));
    const rng = makeRng(5000 + i);
    while (!b.end && b.round < 30) for (const l of F.playRound(b, rng).lines) if (['stabilise', 'stabiliseWayOut', 'stabiliseFail'].includes(l.key)) { t.stabTry++; if (l.key !== 'stabiliseFail') t.stab++; }
    t.fights++; if (b.end?.result === 'won') t.won++;
    for (const r of b.runners) { t.crew++; t.max += r.max; t.hp += Math.max(0, r.hp); if (r.dead) t.dead++; else if (r.down) t.down++; }
  }
  return `| ${name} | ${risk} | ${pct(t.won, t.fights)} | ${pct(t.down, t.crew)} | ${pct(t.dead, t.crew)} | ${pct(t.hp, t.max)} | ${t.stab} of ${t.stabTry} |`;
}

if (!isMainThread) parentPort.postMessage(rowOf(workerData));
else {
  console.log('| crew | risk | won | down | dead | HP left | stabilised |\n| --- | --- | --- | --- | --- | --- | --- |');
  const out = []; let next = 0;
  const lane = async () => {
    for (let i = next++; i < ROWS.length; i = next++) out[i] = await new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: ROWS[i], argv: process.argv.slice(2) }).once('message', ok).once('error', no));
  };
  await Promise.all(Array.from({ length: 4 }, lane));
  console.log(out.join('\n'));
}
