// Paint cost of scenes, compared fairly: each drawn into a fresh page at 6x CPU throttle (a phone, roughly),
// alternating, nine times; prints the middle value and the range. Single runs swing by 100 ms, so never judge on one.
// node docs/mockups/2026-12-02-basin-atmosphere/bench.mjs src/ui/heightsArt.js:heightsScene src/ui/basinArt.js:basinScene
import { createRequire } from 'node:module'; import path from 'node:path';
const { chromium } = createRequire(process.cwd() + '/')('playwright');
const scenes = {};
for (const arg of process.argv.slice(2)) { const [mod, fn] = arg.split(':'); scenes[`${path.basename(mod)}:${fn}`] = (await import(path.resolve(mod)))[fn](); }
const b = await chromium.launch(); const res = Object.fromEntries(Object.keys(scenes).map((k) => [k, []]));
for (let i = 0; i < 9; i++) for (const [n, svg] of Object.entries(scenes)) {
  const p = await b.newPage({ viewport: { width: 720, height: 360 } }); const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await p.setContent('<html><body style="margin:0"><style>svg{display:block;width:720px;height:auto}</style><div id=h></div></body></html>');
  res[n].push(await p.evaluate((svg) => new Promise((r) => { const t = performance.now(); document.getElementById('h').innerHTML = svg; requestAnimationFrame(() => requestAnimationFrame(() => r(performance.now() - t))); }), svg)); await p.close(); }
for (const [n, t] of Object.entries(res)) { t.sort((x, y) => x - y); console.log(n.padEnd(32), 'median', Math.round(t[4]), 'ms  range', Math.round(t[0]), '-', Math.round(t[8])); }
await b.close();
