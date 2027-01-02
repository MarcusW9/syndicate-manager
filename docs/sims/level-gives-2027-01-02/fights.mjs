// Do ability upgrades make fights too easy? node fights.mjs [fights a cell=600] (about 20 seconds; 4 at once). Real fight code, nothing in src/ changes.
// The set-up of docs/sims/ranks-2026-12-29/scale.mjs (a journey's last fight, four runners, body armour and a good rifle's damage), with abilities:
// two fighters hold five, the tech and the medic three. `none`: no abilities. `0`, `1`, `2`: how many upgrades each ability has.
// A letter after the number: `a` one ability each, `b` two each, `g` starting guns and no armour. The second table sweeps those at threat 5, steady.
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
const ME = fileURLToPath(import.meta.url), [job, n] = [process.argv[3], +(process.argv[2] ?? 600)];
if (!job) {
  const cells = []; for (const t of [3, 4, 5]) for (const risk of ['cautious', 'steady', 'committed']) for (const k of ['none', '0', '1', '2']) cells.push([t, risk, k, 1, 1]);
  for (const k of ['0', '1', '2']) for (const [h, d] of [[1.1, 1.1], [1.2, 1.15], [1.35, 1.3], [1.45, 1.35]]) cells.push([5, 'steady', k, h, d]);
  for (const t of [4, 5]) for (const k of ['0a', '1a', '0b', '1b', '2b', 'noneg', '0ag', '0bg', '0g', '1g', '2g']) cells.push([t, 'steady', k, 1, 1]);
  if (process.env.TOUGH) { cells.length = 0; for (const k of ['0', '1', '2']) for (const x of [1.6, 1.8, 2, 2.3]) cells.push([5, 'steady', k, x, x]); } // how tough enemies would have to be
  const out = []; let next = 0;
  await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, async () => { while (next < cells.length) { const i = next++; await new Promise((ok, no) => { const c = spawn(process.execPath, [ME, String(n), cells[i].join(',')]); let s = ''; c.stdout.on('data', (x) => { s += x; }); c.stderr.pipe(process.stderr); c.on('exit', (x) => { out[i] = s.trim(); x ? no(new Error(cells[i].join())) : ok(); }); }); } }));
  console.log(`${n} fights a row\n\n| Threat | Risk | Upgrades | Enemy health, damage | Won | Someone down | Dead | Health left |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n${out.join('\n')}`);
} else {
  const S = '../../../src/', [{ createNewGame }, Fight, { FIGHT_JOBS, ENEMIES, ENEMY_HIT, FIGHT, TOUGHNESS }, B, { makeRng }, { ROAD }, { rollTarget }, { upgradeAll }] = await Promise.all([`${S}core/state.js`, `${S}core/fight.js`, `${S}data/fights.js`, `${S}data/builds.js`, `${S}core/rng.js`, `${S}data/expeditions.js`, `${S}core/risk.js`, './upgrades.mjs'].map((f) => import(f)));
  const [t, risk, kind, h, d] = job.split(','), k = kind.replace(/[abg]+$/, ''), held = kind.includes('a') && k !== 'none' ? 1 : kind.includes('b') ? 2 : 5, poor = kind.endsWith('g'), T = +t, H = +h, D = +d;
  if (+k) upgradeAll([B.MOVES, B.PAYLOADS, B.PASSIVES], +k);
  for (const e of Object.values(ENEMIES)) e.hp *= H; TOUGHNESS.hpStep *= H; for (const x in ENEMY_HIT) ENEMY_HIT[x] = Math.round(ENEMY_HIT[x] * D); FIGHT.plateHp *= H; FIGHT.soakPerArmour *= D; FIGHT.patchHeal *= D;
  const KIT = [['frostGrenade', 'fragGrenade', 'breacher'], ['jumpStart', 'gotYou', 'contagion'], ['ricochet', 'fragGrenade', 'counter', 'stareDown', 'incendiary'], ['payback', 'rend', 'chainReaction', 'counter', 'corrosive']];
  const base = createNewGame({ seed: 1 }).crew;
  const crewOf = (seed) => { const r = makeRng(seed), span = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1)); return Array.from({ length: 4 }, (_, i) => { const op = structuredClone(base[i % base.length]); Object.assign(op, { id: `s${i}`, handle: `R${i}`, role: i === 0 ? 'tech' : i === 1 ? 'medic' : 'fighter', traits: [], earned: [] });
    for (const [s, lo, hi] of [['combat', 13, 17], ['cool', 10, 15], ['endurance', 9, 14], ['tech', i === 0 ? 13 : 8, 16], ['medical', i === 1 ? 13 : 6, 16]]) op.stats[s] = span(lo, hi); op.condition.injury = 'healthy';
    op.build = k === 'none' ? null : { moves: KIT[i].slice(0, held).filter((x) => B.MOVES[x]), payload: KIT[i].slice(0, held).find((x) => B.PAYLOADS[x]) ?? null, passives: [] }; return op; }); };
  const L = ROAD.byLevel[T], foes = () => ({ every: 3, capAfter: 0, left: [{ kinds: Array(3 + Math.ceil(L.extra / 2)).fill('enforcer') }, { kinds: [...Array(2 + Math.floor(L.extra / 2)).fill('enforcer'), 'redPole'] }], body: { hp: L.hp * H, absorb: L.absorb, hit: L.hit * D, boss: { hp: L.boss.hp * H, absorb: L.boss.absorb } } });
  const a = { n: 0, win: 0, down: 0, dead: 0, hp: 0 };
  for (let c = 0; c < 30; c++) { const crew = crewOf(9000 + c); for (let i = 0; i < n / 30; i++) {
    const b0 = Fight.buildFight({ type: 'holdYard', foes: foes(), diff: Fight.fightDiff(Math.round(rollTarget({ threat: T }))), threat: T, site: 'docks', crew, approach: 'loud', risk }, makeRng(0xabc + c * 131 + i));
    if (!poor) for (const r of b0.runners) { r.soak = Fight.soakOf(2); r.hit = Fight.hitOf(5); }
    const b = Fight.playFight(b0, makeRng(0x5eed + i * 7919));
    a.n++; a.win += b.end?.result === 'won'; a.down += b.runners.some((r) => r.down || r.dead); a.dead += b.runners.some((r) => r.dead); a.hp += b.runners.reduce((x, r) => x + Math.max(0, r.hp), 0) / b.runners.reduce((x, r) => x + r.max, 0);
  } }
  const P = (x) => `${Math.round((100 * x) / a.n)}%`; console.log(`| ${T} | ${risk} | ${kind} | ${h}, ${d} | ${P(a.win)} | ${P(a.down)} | ${P(a.dead)} | ${P(a.hp)} |`);
}
