// The fight's numbers over many seeds: node check.mjs
import './plan.js';
const { fight, HP } = globalThis.Rooftop3; const N = 1500; let a = 0; const len = [], n = {}; let bad = 0;
for (let i = 0; i < N; i++) { const p = fight(i * 50 + 1); a += p.win === 'a'; len.push(p.ev.length); for (const e of p.ev) n[e.do] = (n[e.do] ?? 0) + 1; const lose = p.win === 'a' ? /^e:/ : /^[^e]/; void lose; const down = Object.entries(p.hp).filter(([, h]) => h <= 0).map(([id]) => id); if (down.filter((id) => id.startsWith('e:') === (p.win === 'a')).length !== 3) bad++; }
len.sort((x, y) => x - y); console.log('ours win', (a / N).toFixed(2), 'events', len[N * 0.1 | 0], len[N / 2 | 0], len[N * 0.9 | 0], 'bad ends', bad, 'hp', HP); for (const k in n) console.log(k, (n[k] / N).toFixed(2));
