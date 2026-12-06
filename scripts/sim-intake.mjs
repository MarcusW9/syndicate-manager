// The recruit intake over ten years (2026-12-06): by division, the average age, the young names (25 or under), names a house and
// average rating; the city's card count, and how the intake went (new names, signed by the houses, left free).
// Usage: node scripts/sim-intake.mjs [seeds=4] [years=10]
import { createNewGame } from '../src/core/state.js';
import { weeklyRivals } from '../src/core/rivals.js';
import { rosterOf } from '../src/core/houses.js';
import { cardRating } from '../src/core/rating.js';
const seeds = Number(process.argv[2] ?? 4); const years = Number(process.argv[3] ?? 10);
const rows = {}; let posted = 0; let signed = 0; let topYoung = 0; const cardsAt = [];
for (let seed = 1; seed <= seeds; seed++) {
  const s = createNewGame({ seed, startCrew: 'fresh' }); const r = s.rivals; const seen = new Set(r.cards.map((c) => c.id));
  for (let w = 0; w < 52 * years; w++) {
    s.day = 7 * (w + 1); weeklyRivals(s);
    for (const c of r.cards) if (!seen.has(c.id)) { seen.add(c.id); if (c.debut != null) posted++; }
    signed += r.word.filter((x) => x.day === s.day && (x.kind === 'rookie_signed')).length;
    if ((w + 1) % 104 === 0) {
      const y = (w + 1) / 52; cardsAt.push(`${y}:${r.cards.length}`);
      for (let d = 0; d < 6; d++) {
        const ts = r.tongs.filter((t) => t.status === 'active' && t.division === d); const cs = ts.flatMap((t) => rosterOf(r, t));
        const k = `${y}`; rows[k] ??= Array.from({ length: 6 }, () => [0, 0, 0, 0, 0]);
        const row = rows[k][d];
        row[0] += cs.reduce((a, c) => a + c.age, 0) / cs.length / seeds; row[1] += cs.filter((c) => c.age <= 25).length / seeds;
        row[2] += cs.length / ts.length / seeds; row[3] += cs.reduce((a, c) => a + cardRating(c), 0) / cs.length / seeds;
        row[4] += cs.filter((c) => c.debut != null).length / seeds;
      }
    }
  }
}
console.log('year  division: age / young / a house / rating / from the intake');
for (const [y, ds] of Object.entries(rows)) console.log(`y${y.padEnd(3)}`, ds.map((v, d) => `${d}: ${v[0].toFixed(0)}/${v[1].toFixed(1)}/${v[2].toFixed(1)}/${v[3].toFixed(0)}/${v[4].toFixed(1)}`).join('  '));
console.log('new names a seed a year', (posted / seeds / years).toFixed(1), '· signed with talk', (signed / seeds / years).toFixed(1), '· cards', cardsAt.join(' '));
