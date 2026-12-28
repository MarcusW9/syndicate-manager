// Keeping order in the Nines, two runners for eight weeks (core/nines.js). MEASURES ONLY: chance of a good day, pay, finds, their wages, days with a light wound
// and stat points gained (part-way points counted), a week. node scripts/sim-nines-watch.mjs [seeds=60]
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { availability } from '../src/core/crew.js';
import { setWatch, watchOdds } from '../src/core/nines.js';
import { pointCost } from '../src/core/development.js';
import { sellPrice } from '../src/core/gear.js';
/** Every stat, with how far along the next point is (core/development.js pointCost). */
const points = (o) => (o ? Object.entries(o.stats).reduce((n, [k, v]) => n + v + (o.progress?.[k] ?? 0) / pointCost(v, o.potential?.[k] ?? v), 0) : 0);
const SEEDS = Number(process.argv[2] ?? 60), WEEKS = 8;
for (const [crew, up] of [['fresh', 0], ['seasoned', 4]]) for (const size of [1, 2]) {
  const t = { pay: 0, finds: 0, worth: 0, hurt: 0, grew: 0, wage: 0, odds: 0 };
  for (let seed = 1; seed <= SEEDS; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' }); while (s.day < 8) s = advanceDay(s);
    for (const o of s.crew) for (const k of Object.keys(o.stats)) o.stats[k] = Math.min(20, o.stats[k] + up);
    const ids = s.crew.filter((o) => availability(s, o).ok).slice(0, size).map((o) => o.id), sum = () => ids.reduce((n, id) => n + points(s.crew.find((o) => o.id === id)), 0);
    const before = sum(); t.odds += watchOdds(s, ids).chance; s = setWatch(s, ids);
    for (let d = 0; d < WEEKS * 7; d++) { s = advanceDay(s); t.pay += s.cashToday.find((x) => x.what === 'Keeping order in the Nines')?.amount ?? 0; t.hurt += ids.filter((id) => s.crew.find((o) => o.id === id)?.condition.injury === 'light').length; t.wage += ids.reduce((n, id) => n + (s.crew.find((o) => o.id === id)?.wage ?? 0), 0) / 7; }
    const found = (s.stash ?? []).filter((x) => x.from === 'the Nines'); t.finds += found.length; t.worth += found.reduce((n, x) => n + sellPrice(x), 0); t.grew += sum() - before;
  }
  const a = (k) => t[k] / SEEDS / WEEKS;
  console.log(`| ${crew} | ${size} | ${Math.round(100 * t.odds / SEEDS)}% | ¥${Math.round(a('pay'))} | ${a('finds').toFixed(2)} (¥${Math.round(a('worth'))}) | ¥${Math.round(a('wage'))} | ${a('hurt').toFixed(1)} | ${a('grew').toFixed(2)} |`);
}
