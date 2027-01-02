// How often another tong asks for three against three, and how it goes for a careful player who sends their best three the better way (core/tongduel.js).
//   node scripts/sim-tong-duels.mjs [seeds=6] [weeks=52] [first seed=1]
import { playWeeks } from '../tests/play.js';
import { TONG_DUEL_RESOLVER, readyOnes, teamChance, theirsOf } from '../src/core/tongduel.js';
import { ROOFTOP_RESOLVER } from '../src/core/feuds.js';

const seeds = Number(process.argv[2] ?? 6), weeks = Number(process.argv[3] ?? 52), from = Number(process.argv[4] ?? 1);
const n = { asks: 0, fought: 0, won: 0, hurt: 0, beats: 0, each: 0, gang: 0, dead: 0 }, odds = [], first = [], ten = Array(10).fill(0);
for (let seed = from; seed < from + seeds; seed++) {
  let day = null; const seen = new Set();
  playWeeks(weeks, seed, undefined, { startCrew: 'fresh', hireAbove: 3000, pyramid: true, onDay: (s) => {
    for (const m of s.inbox) {
      if (m.kind === 'rooftop' && !m.resolved) ROOFTOP_RESOLVER(s, m, 'go');
      if (m.kind !== 'tong-duel') continue;
      if (!seen.has(m.id)) { seen.add(m.id); n.asks++; day ??= m.day; }
      const ops = readyOnes(s).slice(0, 3); if (m.resolved || ops.length < 3 || !theirsOf(s, m)) continue;
      const c = { each: teamChance(s, m, ops, 'each'), gang: teamChance(s, m, ops, 'gang') }, call = c.gang > c.each ? 'gang' : 'each';
      TONG_DUEL_RESOLVER(s, m, `${call}@${ops.map((o) => o.id)}`); const d = m.payload.duel;
      n.fought++; n[call]++; n.won += d.won; n.beats += d.beats.length; n.hurt += d.hp.slice(0, 3).filter((h) => !h).length; n.dead += ops.filter((o) => o.condition.injury === 'dead').length; odds.push(c[call]); ten[Math.min(9, Math.floor(c[call] * 10))]++;
    }
  } });
  first.push(day);
}
console.log(`${seeds} games of ${weeks} weeks: ${(n.asks / seeds / (weeks / 52)).toFixed(1)} a year, the first on day ${first.join(', ')}.`);
console.log(`Fought ${n.fought}: won ${n.won}, odds ${(odds.reduce((a, b) => a + b, 0) / odds.length).toFixed(2)} on average, by tenths ${ten.join(' ')}; one each ${n.each}, two on one ${n.gang}; ${(n.beats / n.fought).toFixed(1)} blows, ${(n.hurt / n.fought).toFixed(1)} of ours knocked out, ${n.dead} dead.`);
