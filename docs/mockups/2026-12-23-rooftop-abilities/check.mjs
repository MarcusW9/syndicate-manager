// Plays every look in a real browser: fails on a page error or a look that never ends. Saves frames.  node check.mjs <out dir> [390x844]
import { chromium } from 'playwright'; import { mkdirSync } from 'node:fs';
const out = process.argv[2], [w, h] = (process.argv[3] ?? '390x844').split('x').map(Number); mkdirSync(out, { recursive: true }); const b = await chromium.launch(); let bad = 0;
await Promise.all([0, 1, 2, 3].map(async (i) => { const p = await b.newPage({ viewport: { width: w, height: h } }), errs = []; p.on('pageerror', (e) => errs.push(e.message)); await p.route(/fonts\.g/, (r) => r.abort()); await p.goto(new URL('index.html', import.meta.url).href);
  for (let j = 0; j < 3; j++) { await p.evaluate(([x, y]) => window.lab.show(x, y), [i, j]); const t0 = Date.now(); let n = 0, said = false, done = false;
    while (Date.now() - t0 < 15000 && !done) { await p.locator('#stage').screenshot({ path: `${out}/${i}${j}-${String(n++).padStart(2, '0')}.png` }); const t = await p.locator('.rd-line').innerText(); if (t && !t.startsWith('Knockout')) said = true; done = said && !t; await p.waitForTimeout(110); }
    if (!done || errs.length) bad++; console.log(done && !errs.length ? 'ok ' : 'BAD', i, j, `${((Date.now() - t0) / 1000).toFixed(1)} s`, n, 'frames', errs.splice(0).join('; ').slice(0, 300)); }
  if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) { bad++; console.log('BAD sideways', w); } await p.screenshot({ path: `${out}/page-${i}.png`, fullPage: true }); }));
await b.close(); process.exit(bad ? 1 : 0);
