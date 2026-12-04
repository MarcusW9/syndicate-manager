// The nunchaku measured (2026-12-02; docs/sims/nunchaku-2026-12-02.md): engine-2 fights (core/fight.js playFight, hands-off on the
// crew's default orders) with a crew of three all carrying the same weapon, nunchaku against a sidearm and bare hands, for a brawler
// (Close combat above Shooting) and a shooter. Win rate, rounds, HP lost per runner, downs and deaths, per risk level and approach.
//
//   node scripts/sim-nunchaku.mjs [fights=600]
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';

const N = Number(process.argv[2] ?? 600);
const PROFILES = {
  brawler: { closeCombat: 12, combat: 8, strength: 14, marksmanship: 8 },
  'mild brawler': { closeCombat: 10, combat: 9, strength: 11, marksmanship: 9 },
  shooter: { closeCombat: 7, combat: 12, strength: 10, marksmanship: 12 },
};
const KITS = { nunchaku: 'nunchaku', sidearm: 'pistol', bare: null };
const pct = (n, d) => `${Math.round((n / d) * 100)}%`.padStart(4);

function crew(seed, profile, kit) {
  const ops = createNewGame({ seed }).crew.slice(0, 3);
  for (const op of ops) {
    Object.assign(op.stats, { endurance: 12, agility: 10, speed: 10, ...PROFILES[profile] });
    op.gear = { weapon: kit ? { uid: `w-${op.id}`, type: kit, tier: 'standard' } : null, armour: null, tool: null, implant: null };
    op.condition = { injury: null };
  }
  return ops;
}

function run({ profile, kit, risk, approach, threat }) {
  const t = { won: 0, rounds: 0, hpLost: 0, down: 0, dead: 0, fights: 0, weapon: null };
  for (let i = 1; i <= N; i++) {
    const b = F.buildFight({ type: 'holdYard', diff: 10 + threat * 2, threat, site: 'docks', crew: crew(i, profile, KITS[kit]), approach, risk }, makeRng(1000 + i));
    t.weapon = b.runners[0].weapon + (b.runners[0].melee ? ' (close)' : '');
    F.playFight(b, makeRng(5000 + i));
    t.fights++;
    if (b.end?.result === 'won') t.won++;
    t.rounds += b.round;
    for (const r of b.runners) { t.hpLost += Math.max(0, r.max - Math.max(0, r.hp)); if (r.down || r.dead || r.downRound != null) t.down++; if (r.dead) t.dead++; }
  }
  return t;
}

console.log(`${N} holdYard fights per row, crew of three, all carrying the same weapon.\n`);
for (const threat of [2, 3, 4, 5]) for (const approach of ['loud', 'stealth']) for (const risk of ['cautious', 'steady', 'committed']) {
  console.log(`threat ${threat} · ${approach} · ${risk}`);
  for (const profile of Object.keys(PROFILES)) for (const kit of Object.keys(KITS)) {
    const t = run({ profile, kit, risk, approach, threat });
    const R = t.fights * 3;
    console.log(`  ${profile.padEnd(12)} ${kit.padEnd(9)} ${t.weapon.padEnd(20)} won ${pct(t.won, t.fights)}  rounds ${(t.rounds / t.fights).toFixed(1)}  HP lost/runner ${(t.hpLost / R).toFixed(1).padStart(5)}  downed ${pct(t.down, R)}  dead ${t.dead}`);
  }
}
