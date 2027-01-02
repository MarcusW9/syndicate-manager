// How many upgrade picks a schedule of levels hands the player: node picks.mjs <lines from year.mjs> (instant).
import { readFileSync } from 'node:fs';
const all = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f, 'utf8'))), span = (a, b, k) => Array.from({ length: Math.floor((b - a) / k) + 1 }, (_, i) => a + i * k);
const PLANS = { 'proposal: 8 to 26, every 2nd': [span(8, 26, 2), 2], 'every 3rd, 3 to 30': [span(3, 30, 3), 2], 'every 3rd, 3 to 15 (first upgrades only)': [span(3, 15, 3), 1] };
for (const [name, [at, each]] of Object.entries(PLANS)) for (const mode of ['best', 'spread']) {
  const G = all.filter((g) => g.mode === mode); const owed = (r) => Math.min(at.filter((n) => n <= r.level).length, each * r.held);
  const weeks = G.reduce((a, g) => a + g.weeks, 0), got = G.flatMap((g) => g.runners.flatMap((r) => r.levels.filter(([, n]) => at.includes(n)).slice(0, each * r.held)));
  const old = G.map((g) => g.runners.filter((r) => r.last > g.weeks * 7 - 3).reduce((a, r) => a + owed(r), 0));
  const idle = G.flatMap((g) => g.runners).filter((r) => at.filter((n) => n <= r.level).length > each * r.held).length;
  const join = (t) => { const x = G.flatMap((g) => g.runners).filter((r) => r.tier0 === t && r.joined > 1); return x.length ? (x.reduce((a, r) => a + at.filter((n) => n <= r.level0).length, 0) / x.length).toFixed(1) : '-'; };
  console.log(`${name} | ${mode} | picks a week ${(got.length / weeks).toFixed(2)} | an old save after a year would open owing ${old.join(', ')} | runners with more picks than abilities to upgrade ${idle} | a pro joins with ${join('pro')}, a veteran ${join('veteran')}`);
}
