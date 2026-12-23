// The wound and patch perks measured (2026-12-22; docs/sims/wound-perks-2026-12-22.md): engine-2 fights (core/fight.js playFight, hands-off),
// a crew of three, with a medic and without, everyone in a vest, with no perk, Shock padding, or a Suture strip. The same seeds for every row.
//
//   node scripts/sim-wound-perks.mjs [fights=300] [src folder, to run another checkout's code]
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const N = Number(process.argv[2] ?? 300);
const SRC = pathToFileURL(`${resolve(process.argv[3] ?? new URL('../src', import.meta.url).pathname)}/`).href;
const { createNewGame } = await import(`${SRC}core/state.js`);
const { makeRng } = await import(`${SRC}core/rng.js`);
const F = await import(`${SRC}core/fight.js`);

const KITS = { none: [[], []], shockpad: [['shockpad'], []], sutures: [[], ['sutures']] };
const pct = (n, d) => `${(100 * n / d).toFixed(1)}%`;
console.log(`${N} fights a cell, 3 types, threats 3 to 5.\n\n| crew | risk | perk | won | down | dead | serious (standing) | light |\n| --- | --- | --- | --- | --- | --- | --- | --- |`);
for (const withMedic of [true, false]) for (const risk of ['cautious', 'steady', 'committed']) for (const [kit, [gun, vest]] of Object.entries(KITS)) {
  const t = { won: 0, fights: 0, crew: 0, down: 0, dead: 0, serious: 0, light: 0 };
  for (const type of ['holdYard', 'holdHack', 'holdExtract']) for (const threat of [3, 4, 5]) for (let i = 1; i <= N; i++) {
    const all = createNewGame({ seed: i }).crew;
    const medic = all.find((o) => o.role === 'medic'); const rest = all.filter((o) => o !== medic);
    const ops = withMedic ? [medic, rest[0], rest[1]] : rest.slice(0, 3);
    for (const op of ops) {
      const item = (type, perks) => ({ uid: `${type}-${op.id}`, type, tier: 'custom', perks });
      op.gear = { ...op.gear, weapon: item('pistol', gun), armour: item('vest', vest) };
      op.condition = { ...op.condition, injury: null };
    }
    const b = F.buildFight({ type, diff: 10 + threat * 2, threat, site: type === 'holdHack' ? 'heights' : 'docks', crew: ops, approach: 'loud', risk }, makeRng(1000 + i));
    F.playFight(b, makeRng(5000 + i));
    t.fights++; if (b.end?.result === 'won') t.won++;
    for (const o of F.outcomeOf(b)) { t.crew++; if (o.dead) t.dead++; else if (o.down) t.down++; else if (o.injury === 'serious') t.serious++; else if (o.injury === 'light') t.light++; }
  }
  console.log(`| ${withMedic ? 'medic' : 'no medic'} | ${risk} | ${kit} | ${pct(t.won, t.fights)} | ${pct(t.down, t.crew)} | ${pct(t.dead, t.crew)} | ${pct(t.serious, t.crew)} | ${pct(t.light, t.crew)} |`);
}
