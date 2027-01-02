// Plays fights in a real browser: fails on a page error, a fight that never ends, or one that ends on other health than its plan.  node check.mjs <out dir> [390x844] [speed]
import { chromium } from 'playwright'; import { mkdirSync } from 'node:fs';
const out = process.argv[2], [w, h] = (process.argv[3] ?? '390x844').split('x').map(Number), speed = Number(process.argv[4] ?? 1); mkdirSync(out, { recursive: true }); const b = await chromium.launch(); let bad = 0;
const list = process.argv[5] ? JSON.parse(process.argv[5]) : [['all', 'each', 3], ['all', 'gang', 3], ['line', 0, 3], ['line', 2, 4]];
await Promise.all(list.map(async ([m, c, s]) => { const p = await b.newPage({ viewport: { width: w, height: h } }), errs = [], id = `${m}-${c}-${s}`; p.on('pageerror', (e) => errs.push(e.message)); await p.route(/fonts\.g/, (r) => r.abort()); await p.goto(new URL('index.html', import.meta.url).href);
  await p.evaluate((a) => window.lab.show(...a), [m, c, s, speed]); const t0 = Date.now(); let n = 0, over = false;
  while (Date.now() - t0 < 110000 && !over && !errs.length) { await p.locator('#stage').screenshot({ path: `${out}/${id}-${String(n++).padStart(3, '0')}.png` }); over = await p.evaluate(() => window.lab.run.state.over); await p.waitForTimeout(250); }
  const r = await p.evaluate(([m, c, s]) => { const f = window.lab.plan(m, c, s), st = window.lab.run.state; return { beats: f.beats.map((x) => x.do).join(' '), now: st.now, same: f.hp.every((v, i) => (v <= 0 ? st.F[i].out && st.F[i].cur.d > 0.8 : !st.F[i].out && st.F[i].cur.d < 0.2)), wide: document.documentElement.scrollWidth > innerWidth }; }, [m, c, s]);
  const ok = over && !errs.length && r.same && !r.wide; if (!ok) bad++; console.log(ok ? 'ok ' : 'BAD', id, `${r.now.toFixed(0)} s`, n, 'frames', r.same ? '' : 'WRONG PEOPLE DOWN', r.wide ? 'SIDEWAYS' : '', errs.join('; ').slice(0, 300), r.beats); await p.screenshot({ path: `${out}/page-${id}.png`, fullPage: true }); }));
await b.close(); process.exit(bad ? 1 : 0);
