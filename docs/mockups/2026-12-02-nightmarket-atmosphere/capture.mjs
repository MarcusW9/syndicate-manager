// Renders the mockup: node docs/mockups/2026-12-02-nightmarket-atmosphere/capture.mjs docs/mockups/2026-12-02-nightmarket-atmosphere
import { createRequire } from 'node:module'; import path from 'node:path';
const { chromium } = createRequire(process.cwd() + '/')('playwright');
const D = process.argv[2];
const css = `body{margin:0;background:#0d1016}svg{display:block;width:100%;height:auto}.da-stencil{font:700 6.5px Rajdhani,sans-serif;letter-spacing:.12em;fill:#e9e2cf;opacity:.85}.da-neon{font-family:'Noto Sans CJK TC','WenQuanYi Zen Hei',sans-serif;font-weight:700}`;
const ot = (await import(path.resolve(D, 'nightMarketArt.mjs'))).nightMarketScene();
const heights = (await import(path.resolve('src/ui/heightsArt.js'))).heightsScene();
const old = (await import(path.resolve('src/ui/districtArt.js'))).nightMarketScene();
const b = await chromium.launch();
const shot = async (html, w, out, dpr = 2) => { const p = await b.newPage({ viewport: { width: w, height: 100 }, deviceScaleFactor: dpr }); await p.setContent(`<html><head><style>${css}</style></head><body><div id=w>${html}</div></body></html>`); await p.waitForTimeout(300); await (await p.$('#w')).screenshot({ path: out }); await p.close(); };
await shot(ot, 1440, `${D}/nightmarket-night.png`, 1);
await shot(ot, 390, `${D}/nightmarket-night-390.png`, 3);
const lab = (t) => `<div style="font:600 14px Rajdhani,sans-serif;color:#9aa6b2;letter-spacing:.1em;padding:10px 12px 6px">${t}</div>`;
await shot(lab('GLASS HEIGHTS · NOW') + heights + lab('THE NIGHT MARKET · NOW') + old + lab('THE NIGHT MARKET · MOCKUP') + ot, 900, `${D}/compare.png`, 1);
await b.close();
