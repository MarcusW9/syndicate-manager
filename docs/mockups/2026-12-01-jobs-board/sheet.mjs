// The round-3 flair close-ups on one sheet (G1-G6 and the combination H), each with its caption. Run after capture.mjs.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;
const items = [['G1-led-pay', 'G1 · Pay in a recessed readout, unlit segments behind'], ['G2-status-light', 'G2 · A status light before the label (teal new, amber ending, grey open)'],
  ['G3-signal-risk', 'G3 · Risk as rising signal bars'], ['G4-days-spine', 'G4 · The offer\'s days down the left edge, lit for days left'],
  ['G5-corner-marks', 'G5 · Registration marks in the bottom corners'], ['G6-cursor', 'G6 · A block cursor after the open card\'s name'],
  ['H-flair', 'H · G1 + G2 + G3 + G4 together']];
const html = `<body style="margin:0;padding:24px;background:#050607;color:#c9ced8;font:15px system-ui;display:grid;grid-template-columns:1fr 1fr;gap:22px 24px">
${items.map(([f, c]) => `<figure style="margin:0"><figcaption style="margin:0 0 8px;font-weight:600">${c}</figcaption><img src="data:image/png;base64,${readFileSync(`${dir}${f}-closeup.png`).toString('base64')}" style="width:100%;display:block;border:1px solid #222"></figure>`).join('')}</body>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1400, height: 800 }, deviceScaleFactor: 1 });
await p.setContent(html); await p.waitForTimeout(500);
await p.screenshot({ path: `${dir}G-sheet.png`, fullPage: true }); await b.close();
