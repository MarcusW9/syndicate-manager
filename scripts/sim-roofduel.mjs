// The one against one on a roof (core/roofduel.js): who wins by the gap in rating, how long it lasts, how often it is close, by what each
// holds and by the call. Random runners of the game's own rival cards against each other, the first one as ours.
//   node scripts/sim-roofduel.mjs [pairs=3000]
import { createNewGame } from '../src/core/state.js';
import { dossierOf } from '../src/core/dossier.js';
import { cardRating } from '../src/core/rating.js';
import { playDuel, rivalFighter, CALLS } from '../src/core/roofduel.js';
import { hashRng } from '../src/core/rng.js';

const N = Number(process.argv[2] ?? 3000); const rng = hashRng(1, 'sim-roofduel');
const games = [1, 2, 3, 4].map((seed) => { const s = createNewGame({ seed, startCrew: 'fresh', pyramid: true }); return s.rivals.cards.map((c) => ({ r: cardRating(c), f: rivalFighter(s, c, dossierOf(s, c)) })); });
const add = (t, k, x) => { const o = (t[k] ??= { n: 0, won: 0, near: 0, beats: 0 }); o.n++; o.won += x.won; o.near += x.near; o.beats += x.beats.length; };
const gap = {}, call = {}, held = {}, best = {}, spread = []; let longest = 0;
for (let i = 0; i < N; i++) {
  const g = games[Math.floor(rng() * games.length)]; const a = g[Math.floor(rng() * g.length)], b = g[Math.floor(rng() * g.length)]; if (a === b) continue;
 
  for (const c of CALLS) { let w = 0; for (let k = 0; k < 10; k++) { const x = playDuel(a.f, b.f, c, 5, i, k); w += x.won; add(call, c, x); if (c === 'read') { add(gap, Math.round((a.r - b.r) / 10) * 10, x); add(held, x.held.join(' v '), x); longest = Math.max(longest, x.beats.length); } } void w; }
  if (i % 10 === 0) { // the best call for this pair, over 400 fights each: only a clear one counts
    const w = Object.fromEntries(CALLS.map((c) => { let n = 0; for (let k = 0; k < 400; k++) n += playDuel(a.f, b.f, c, 6, i, k).won; return [c, n / 400]; }));
    const [x, y] = CALLS.toSorted((p, q) => w[q] - w[p]); const who = w.read < 0.4 ? 'behind' : w.read > 0.6 ? 'ahead' : 'even'; const key = `${who}: ${w[x] - w[y] > 0.04 ? x : 'no clear best'}`;
    best[key] = (best[key] ?? 0) + 1; spread.push(w[x] - Math.min(...CALLS.map((c) => w[c])));
  }
}
const show = (t, sort) => console.table(Object.fromEntries(Object.entries(t).filter(([, o]) => o.n >= 60).sort(sort).map(([k, o]) => [` ${k}`, { fights: o.n, 'we win %': +(100 * o.won / o.n).toFixed(1), 'close %': +(100 * o.near / o.n).toFixed(1), beats: +(o.beats / o.n).toFixed(1) }])));
show(gap, (x, y) => x[0] - y[0]); show(call); show(held); console.log('longest', longest, 'best call by pair', best, 'best against worst call, points:', (100 * spread.reduce((n, x) => n + x, 0) / spread.length).toFixed(1));
