// Does healing pay in a fight? (2026-12-22; drafts/PLAN-healing.md.) MEASURES ONLY. Engine-2 fights, hands-off on the crew's own orders, three
// runners with a sidearm and a vest: no healer, a trauma kit on a non-medic, or a medic; with and without Suture strips. Same seeds a row.
// 900 fights a row and risk: about 1.3 points of noise on a win rate.
//
//   node scripts/sim-healing.mjs [fights=100] [src folder, to run another checkout's code]
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const N = Number(process.argv[2] ?? 100);
const SRC = pathToFileURL(`${resolve(process.argv[3] ?? new URL('../src', import.meta.url).pathname)}/`).href;
const { createNewGame } = await import(`${SRC}core/state.js`);
const { makeRng } = await import(`${SRC}core/rng.js`);
const F = await import(`${SRC}core/fight.js`);
const pct = (a, b) => `${(100 * a / b).toFixed(1)}%`;

console.log('| crew | risk | won | down | dead | serious | light | HP left | patches | stabilised |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const [name, who, perks] of [['no healer', 'none', []], ['kit', 'kit', []], ['kit, sutures', 'kit', ['sutures']], ['medic', 'medic', []], ['medic, sutures', 'medic', ['sutures']]]) for (const risk of ['steady', 'committed']) {
  const t = { fights: 0, won: 0, crew: 0, down: 0, dead: 0, serious: 0, light: 0, hp: 0, max: 0, patch: 0, patchTry: 0, stab: 0, stabTry: 0 };
  for (const type of ['holdYard', 'holdHack', 'holdExtract']) for (const threat of [3, 4, 5]) for (let i = 1; i <= N; i++) {
    const all = createNewGame({ seed: i }).crew;
    const medic = all.find((o) => o.role === 'medic'); const rest = all.filter((o) => o !== medic);
    const ops = who === 'medic' ? [medic, rest[0], rest[1]] : rest.slice(0, 3);
    for (const [k, op] of ops.entries()) {
      const item = (kind, p = []) => ({ uid: `${kind}-${op.id}`, type: kind, tier: 'custom', perks: p });
      op.gear = { weapon: item('pistol'), armour: item('vest', perks), tool: null, implant: null, bag: who === 'kit' && k === 0 ? [{ uid: 'b', item: item('medkit'), n: 1 }] : [] };
      op.condition = { ...op.condition, injury: null };
    }
    const b = F.buildFight({ type, diff: 10 + threat * 2, threat, site: type === 'holdHack' ? 'heights' : 'docks', crew: ops, approach: 'loud', risk }, makeRng(1000 + i));
    const rng = makeRng(5000 + i);
    while (!b.end && b.round < 30) for (const l of F.playRound(b, rng).lines) {
      if (l.key === 'patch' || l.key === 'patchFail') { t.patchTry++; if (l.key === 'patch') t.patch++; }
      if (l.key === 'stabilise' || l.key === 'stabiliseFail') { t.stabTry++; if (l.key === 'stabilise') t.stab++; }
    }
    t.fights++; if (b.end?.result === 'won') t.won++;
    for (const r of b.runners) {
      t.crew++; t.max += r.max; t.hp += Math.max(0, r.hp);
      if (r.dead) t.dead++; else if (r.down) t.down++; else { const j = F.injuryFromHp(r); if (j !== 'none') t[j]++; }
    }
  }
  console.log(`| ${name} | ${risk} | ${pct(t.won, t.fights)} | ${pct(t.down, t.crew)} | ${pct(t.dead, t.crew)} | ${pct(t.serious, t.crew)} | ${pct(t.light, t.crew)} | ${pct(t.hp, t.max)} | ${t.patch} of ${t.patchTry} | ${t.stab} of ${t.stabTry} |`);
}
