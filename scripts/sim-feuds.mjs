// How often other tongs' runners and ours have a moment, ask for a roof, and how the roofs go (core/feuds.js, data/feuds.js FEUD).
// A careful player (tests/play.js) who always says "Let them go"; the job meetings are the game's own.
//   node scripts/sim-feuds.mjs [seeds=8] [weeks=52]
import { playWeeks } from '../tests/play.js';
import { ROOFTOP_RESOLVER } from '../src/core/feuds.js';

const seeds = Number(process.argv[2] ?? 8); const weeks = Number(process.argv[3] ?? 52);
const n = { talk: 0, asks: 0, won: 0, lost: 0, waited: 0, deaths: 0 }; const why = {}; const kinds = {}; const perSeed = [];
for (let seed = 1; seed <= seeds; seed++) {
  let words = new Set(); let asks = 0; const seen = new Set();
  playWeeks(weeks, seed, undefined, { startCrew: 'fresh', hireAbove: 3000, pyramid: true, onDay: (s) => {
    for (const w of s.rivals.word) if (['needle_ours', 'needle_theirs', 'respect'].includes(w.kind)) words.add(`${w.day}`);
    for (const m of s.inbox) {
      if (m.kind !== 'rooftop') continue;
      const p = s.feuds.pairs.find((x) => x.id === m.payload.pairId);
      if (!seen.has(m.id)) { seen.add(m.id); asks++; if (p) { why[p.why] = (why[p.why] ?? 0) + 1; kinds[p.kind] = (kinds[p.kind] ?? 0) + 1; } }
      if (!m.resolved) {
        const op = s.crew.find((o) => o.id === m.payload.opId); const was = op?.history.length;
        ROOFTOP_RESOLVER(s, m, 'go');
        if (!m.resolved) n.waited++;
        else if (op) { const line = op.history.slice(was).join(' '); if (/beat /.test(line)) n.won++; if (/lost to/.test(line)) n.lost++; if (op.condition.injury === 'dead') n.deaths++; }
      }
    }
  } });
  n.talk += words.size; n.asks += asks; perSeed.push(asks);
}
const yr = (x) => (x / seeds / (weeks / 52)).toFixed(1);
console.log(`${seeds} games of ${weeks} weeks. A year: ${yr(n.talk)} moments, ${yr(n.asks)} asked for a roof (each game: ${perSeed.join(' ')}).`);
console.log(`Won ${n.won}, lost ${n.lost}, days an answer had to wait ${n.waited}, deaths on a roof ${n.deaths}.`);
console.log('What was behind them:', why, 'as', kinds);
