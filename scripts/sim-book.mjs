// The Anchor's Book against the truth (C5.6; the top fifty since 2026-12-13, DESIGN.md "the top fifty"). Plays the rivals
// forward without a player and compares each month's list with where each listed runner truly stands in the city (the HIDDEN
// rating, every card and our crew). Owner's aim: the clear best sit near where they deserve; most names a few places out; some far
// enough out (WATCH.markGap or more) that a scouted read says the list is wrong.
// Usage: node scripts/sim-book.mjs [seeds=20]   (BOOK='{"formWeight":1}' to try numbers)
import { createNewGame } from '../src/core/state.js';
import { weeklyRivals } from '../src/core/rivals.js';
import { cityRanks } from '../src/core/reads.js';
import { cardRating, ratingOf } from '../src/core/rating.js';
import { BOOK, WATCH } from '../src/data/rivals.js';

if (process.env.BOOK) Object.assign(BOOK, JSON.parse(process.env.BOOK));
const seeds = Number(process.argv[2] ?? 20);
const gaps = []; const top5 = []; let books = 0; let moved = 0; let entries = 0;
for (let seed = 1; seed <= seeds; seed++) {
  const s = createNewGame({ seed, startCrew: 'fresh' });
  for (let w = 1; w <= 52; w++) {
    s.day = 7 * w; weeklyRivals(s);
    if (s.day % 28 || !s.rivals.book) continue;
    books++;
    const city = cityRanks(s);
    const cards = new Map(s.rivals.cards.map((c) => [c.runnerId ?? c.id, c]));
    const crew = new Map(s.crew.map((o) => [o.runnerId ?? o.id, o]));
    for (const e of s.rivals.book.entries) {
      const x = cards.has(e.runnerId) ? cardRating(cards.get(e.runnerId)) : ratingOf(crew.get(e.runnerId));
      const g = Math.abs(e.rank - (city.above(x) + 1));
      gaps.push(g); if (e.rank <= 5) top5.push(g);
      entries++; if (e.move === 'up' || e.move === 'down') moved++;
    }
  }
}
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(p * (s.length - 1))]; };
console.log(`${books} lists over ${seeds} seeds`);
console.log(`places from the true place: median ${q(gaps, 0.5)}, 90th ${q(gaps, 0.9)}, max ${Math.max(...gaps)}`);
console.log(`the top five: median ${q(top5, 0.5)}, max ${Math.max(...top5)}`);
console.log(`${(100 * gaps.filter((g) => g >= WATCH.markGap).length / gaps.length).toFixed(0)}% are ${WATCH.markGap}+ places out (a scouted read would mark them)`);
console.log(`${(100 * moved / entries).toFixed(0)}% of entries moved since last month`);
