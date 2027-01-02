// Reads the lines year.mjs prints: node read.mjs <file...> (instant).
import { readFileSync } from 'node:fs';
const all = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f, 'utf8')));
const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0), med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
for (const mode of ['best', 'spread']) {
  const G = all.filter((g) => g.mode === mode); if (!G.length) continue;
  const rs = G.flatMap((g) => g.runners), W = G.reduce((a, g) => a + g.weeks, 0);
  console.log(`\n== ${mode}: ${G.length} years, jobs ${G.map((g) => g.jobs)}; level at the end ${G.map((g) => g.runners.filter((r) => r.last > 360).map((r) => r.level).sort((a, b) => b - a).join(' ')).join(' | ')}`);
  const ups = rs.flatMap((r) => r.levels), q = (lo, hi) => G.map((g) => { const c = Array(4).fill(0); for (const r of g.runners) for (const [d, n] of r.levels) if (n >= 8 && n <= 26 && n % 2 === 0) c[Math.min(3, Math.floor((d - 1) / 91))]++; return c; });
  console.log('levels gained a week, whole tong', (ups.length / W).toFixed(2), '| upgrade levels (8 to 26, even) a week', (ups.filter(([, n]) => n >= 8 && n <= 26 && n % 2 === 0).length / W).toFixed(2), 'by quarter', [0, 1, 2, 3].map((i) => (avg(q().map((c) => c[i])) / 13).toFixed(2)).join(' '));
  const per = {}; for (const g of G) for (const r of g.runners) for (const [d, n] of r.levels) if (n >= 8 && n <= 26 && n % 2 === 0) { const k = `${g.seed}-${Math.floor(d / 7)}`; per[k] = (per[k] ?? 0) + 1; }
  console.log('most upgrade picks in one week', Math.max(...Object.values(per)));
  const ten = rs.filter((r) => r.ten);
  console.log(`reached level 10: ${ten.length}; tier then`, JSON.stringify(ten.reduce((a, r) => ({ ...a, [r.ten.tier]: (a[r.ten.tier] ?? 0) + 1 }), {})), '| main stat then (not already veteran)', ten.filter((r) => r.ten.tier !== 'veteran').map((r) => r.ten.main).sort((a, b) => a - b).join(' '));
  const grew = rs.filter((r) => r.vetAt && r.tier0 !== 'veteran'); console.log('became veteran by today\'s rule', grew.length, 'at level', grew.map((r) => r.vetLevel).sort((a, b) => a - b).join(' '), 'weeks', grew.map((r) => Math.round(r.vetAt / 7)).join(' '), '| week they reached level 10', grew.map((r) => Math.round(r.tenAt / 7)).join(' '));
}
console.log('\n== abilities, by role (every seed and mode)');
const rs = all.flatMap((g) => g.runners).filter((r) => r.last - r.joined > 180), roles = [...new Set(rs.map((r) => r.role))];
for (const role of roles) { const x = rs.filter((r) => r.role === role);
  console.log(role.padEnd(12), String(x.length).padStart(3), 'runners | ready the day they joined', avg(x.map((r) => r.held0)).toFixed(1), '| held at the end', avg(x.map((r) => r.held)).toFixed(1), '| none', x.filter((r) => !r.held).length, '| fewer than 5', x.filter((r) => r.held < 5).length, '| full at the day they joined', x.filter((r) => r.held0 >= 5).length); }
const L = rs.flatMap((r) => r.learned); console.log('level when learned', JSON.stringify(L.reduce((a, [, n]) => ({ ...a, [n]: (a[n] ?? 0) + 1 }), {})));
console.log('abilities ready at joining, all:', JSON.stringify(rs.reduce((a, r) => ({ ...a, [Math.min(r.held0, 9)]: (a[Math.min(r.held0, 9)] ?? 0) + 1 }), {})), 'by tier', ['rookie', 'pro', 'veteran'].map((t) => `${t} ${avg(rs.filter((r) => r.tier0 === t).map((r) => Math.min(5, r.held0))).toFixed(1)} (${rs.filter((r) => r.tier0 === t).length})`).join(', '));
