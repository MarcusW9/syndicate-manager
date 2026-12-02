// Renders the mockup: node docs/mockups/2026-12-02-basin-atmosphere/capture.mjs docs/mockups/2026-12-02-basin-atmosphere
import { createRequire } from 'node:module'; import path from 'node:path';
const { chromium } = createRequire(process.cwd() + '/')('playwright');
const D = process.argv[2];
const css = `body{margin:0;background:#0d1016}svg{display:block;width:100%;height:auto}.da-stencil{font:700 6.5px Rajdhani,sans-serif;letter-spacing:.12em;fill:#e9e2cf;opacity:.85}.da-neon{font-family:'Noto Sans CJK TC','WenQuanYi Zen Hei',sans-serif;font-weight:700}`;
const basin = (await import(path.resolve(D, 'basinArt.mjs'))).basinScene();
const heights = (await import(path.resolve('src/ui/heightsArt.js'))).heightsScene();
const old = (await import(path.resolve('src/ui/districtArt.js'))).basinScene();
const b = await chromium.launch();
const shot = async (html, w, out, dpr = 2) => { const p = await b.newPage({ viewport: { width: w, height: 100 }, deviceScaleFactor: dpr }); await p.setContent(`<html><head><style>${css}</style></head><body><div id=w>${html}</div></body></html>`); await p.waitForTimeout(300); await (await p.$('#w')).screenshot({ path: out }); await p.close(); };
await shot(basin, 1440, `${D}/basin-race-night.png`, 1);
await shot(basin, 390, `${D}/basin-race-night-390.png`, 3);
const lab = (t) => `<div style="font:600 14px Rajdhani,sans-serif;color:#9aa6b2;letter-spacing:.1em;padding:10px 12px 6px">${t}</div>`;
await shot(lab('GLASS HEIGHTS · NOW') + heights + lab('THE BASIN · NOW') + old + lab('THE BASIN · MOCKUP') + basin, 900, `${D}/compare.png`, 1);
// paint cost: time a fresh page painting each scene, CPU throttled 6x like a phone
for (const [name, svg] of [['heights', heights], ['basin mockup', basin]]) {
  const p = await b.newPage({ viewport: { width: 720, height: 360 } }); const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await p.setContent(`<html><head><style>${css}</style></head><body><div id=h></div></body></html>`);
  const ms = await p.evaluate((svg) => new Promise((res) => { const t = performance.now(); document.getElementById('h').innerHTML = svg; requestAnimationFrame(() => requestAnimationFrame(() => res(performance.now() - t))); }), svg);
  console.log(name, Math.round(ms), 'ms at 6x throttle'); await p.close();
}
await b.close();
// The Old Stand in three shapes (round 7): each whole, and a sheet of the stand alone.
{ const mod = await import(path.resolve(D, 'basinArt.mjs')); const b2 = await chromium.launch();
  for (const v of ['A', 'B', 'C']) { const p = await b2.newPage({ viewport: { width: 1440, height: 100 } }); await p.setContent(`<html><head><style>${css}</style></head><body><div id=w>${mod.basinScene(v)}</div></body></html>`); await p.waitForTimeout(300); await (await p.$('#w')).screenshot({ path: `${D}/stand-${v}.png` }); await p.close(); }
  const crop = (v) => mod.basinScene(v).replace(/viewBox="[^"]+"/, 'viewBox="60 56 380 190"');
  const names = { A: 'A · VICTORIAN BAYS', B: 'B · SWEEP', C: 'C · STEPPED AND VAULTED' };
  const p = await b2.newPage({ viewport: { width: 1140, height: 100 } });
  await p.setContent(`<html><head><style>${css} .row{display:flex;gap:6px}.row>div{flex:1}</style></head><body><div id=w class=row>${['A', 'B', 'C'].map((v) => `<div><div style="font:600 13px Rajdhani,sans-serif;color:#9aa6b2;letter-spacing:.1em;padding:8px 6px">${names[v]}</div>${crop(v)}</div>`).join('')}</div></body></html>`);
  await p.waitForTimeout(300); await (await p.$('#w')).screenshot({ path: `${D}/stands-compare.png` }); await b2.close(); }
