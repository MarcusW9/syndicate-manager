// The four heading bars' close-ups on one sheet. Run after `node capture.mjs r5`.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;
const items = [['H1-id-and-readouts', 'H1 · Back, the label over the name, readouts, pay'], ['H2-street-band', "H2 · H1 over the district's street"],
  ['H3-two-steps', 'H3 · The two steps as tabs (Briefing ✓, Setup)'], ['H4-one-line', 'H4 · One line: name, readouts with the risk now, pay']];
const html = `<body style="margin:0;padding:24px;background:#050607;color:#c9ced8;font:16px system-ui;display:grid;gap:26px">
${items.map(([f, c]) => `<figure style="margin:0"><figcaption style="margin:0 0 8px;font-weight:600">${c}</figcaption><img src="data:image/png;base64,${readFileSync(`${dir}${f}-closeup.png`).toString('base64')}" style="width:100%;display:block;border:1px solid #222"></figure>`).join('')}</body>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1500, height: 800 } });
await p.setContent(html); await p.waitForTimeout(400);
await p.screenshot({ path: `${dir}H-sheet.png`, fullPage: true }); await b.close();
