// Persuasion after the rank became the division (2026-12-09; drafts/PROPOSAL-rank-from-division.md 5.3): how big momentum
// runs in pyramid games, month by month, against the old rank part (7.5 a hall rung). The sim player never buys a hall or
// builds a room, so rooms are read off fixed build-outs (docs/sims/persuasion-2026-12-09.md). Usage:
//   node scripts/sim-persuasion.mjs [seeds=8] [weeks=104]
import { playWeeks } from '../tests/play.js';
import { momentumOf } from '../src/core/dossier.js';
import { ourPlace } from '../src/core/pyramid.js';

const seeds = Number(process.argv[2] ?? 8); const weeks = Number(process.argv[3] ?? 104);
const byMonth = new Map(); const places = [];
for (let seed = 1; seed <= seeds; seed++) {
  playWeeks(weeks, seed, undefined, { pyramid: true, onDay: (s) => {
    if (s.day % 28 !== 0 || !s.pyramid) return;
    const m = Math.round(s.day / 28); const row = byMonth.get(m) ?? []; row.push(momentumOf(s)); byMonth.set(m, row);
    places.push(ourPlace(s).place);
  } });
}
const mean = (a) => a.reduce((n, v) => n + v, 0) / Math.max(1, a.length);
console.log('month  momentum mean  share > 0');
for (const [m, row] of [...byMonth].sort((a, b) => a[0] - b[0])) console.log(String(m).padStart(5), mean(row).toFixed(1).padStart(14), (100 * row.filter((v) => v > 0).length / row.length).toFixed(0).padStart(9) + '%');
const all = [...byMonth.values()].flat();
console.log(`all: momentum mean ${mean(all).toFixed(2)}, ${all.length} samples; top-two share ${(100 * places.filter((p) => p <= 2).length / places.length).toFixed(0)}%`);
