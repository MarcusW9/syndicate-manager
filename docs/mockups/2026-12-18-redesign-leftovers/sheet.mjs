// Lays the shots side by side as two sheets: sheet-urgent.png and sheet-wide.png.
//   node docs/mockups/2026-12-18-redesign-leftovers/sheet.mjs   (after build.mjs)
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
const here = new URL('.', import.meta.url).pathname;
const css = `body{margin:0;background:#050607;color:#e9ecf1;font:15px/1.4 system-ui,sans-serif;padding:24px}
h1{font:700 22px Rajdhani,'Arial Narrow',sans-serif;letter-spacing:.14em;text-transform:uppercase;margin:0 0 4px}
h2{font:600 14px Rajdhani,'Arial Narrow',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#6fb8b0;margin:0 0 6px}
p.n{color:#8a93a6;font-size:13px;margin:0 0 10px;max-width:60ch}.row{display:flex;gap:20px;align-items:flex-start;margin:18px 0 30px}
.c{flex:1;min-width:0}.c img{width:100%;border:1px solid #2c2a30;display:block}.rec{color:#e2a23f}`;
const col = (t, n, src, half) => `<div class="c"${half ? ' style="flex:0 0 calc(50% - 10px)"' : ''}><h2>${t}</h2><p class="n">${n}</p><img src="shots/${src}"></div>`;
const U = [
  ['Now', 'Faces, title and two buttons on the amber strip.'],
  ['U1 · Faces strip', 'The crew as a picture: on a phone a band of faces with the job beside them; the red key under the words.'],
  ['U2 · The district behind them', 'The job\'s district picture with the crew standing in it, as the hall offer card. The most picture; 114px taller on a phone.'],
  ['U3 · The decision card itself', 'ui/choicecard.js as it is, Take the call lit from the start. Same card as every other decision, but over twice as tall.'],
  ['U4 · The picture behind', 'The job\'s district art fills the card behind the words. The kicker drops the job name (the title has it). 26px shorter than now on a phone.'],
];
const urgent = `<h1>Today's urgent card as a picture card</h1>
<div class="row">${U.map(([t, n], i) => col(t, n, `urgent-${['now', 'U1', 'U2', 'U3', 'U4'][i]}-390.png`)).join('')}</div>
<div class="row" style="flex-wrap:wrap">${U.map(([t], i) => col(t + ' · 1280 wide', '', `urgent-${['now', 'U1', 'U2', 'U3', 'U4'][i]}-1280.png`, true)).join('')}</div>`;
const W = [
  ['Now', 'Page capped at 1440 and centred; Review decisions sits at the window\'s edge. 116px off at 1920, 436px at 2560.'],
  ['W1 · The bar follows the page', 'The page stays as it is; the top bar\'s right end lines up with the page\'s right edge at every width.'],
  ['W2 · Page pinned left', 'The page starts beside the rail; the empty space all goes to the right; the bar ends with the page.'],
  ['W3 · The page grows', 'The cap rises to 1920: a 1920 screen is filled edge to edge; past that, as W1.'],
];
const wide = `<h1>Past 1680px wide: the page and the top bar</h1>
${['1920', '2560'].map((w) => `<div class="row" style="flex-wrap:wrap">${W.map(([t, n], i) => `<div class="c" style="flex:0 0 calc(50% - 10px)"><h2>${t} · ${w} wide</h2><p class="n">${n}</p><img src="shots/wide-${['now', 'W1', 'W2', 'W3'][i]}-inbox-${w}.png"><img style="margin-top:8px" src="shots/wide-${['now', 'W1', 'W2', 'W3'][i]}-jobs-${w}.png"></div>`).join('')}</div>`).join('')}`;
const b = await chromium.launch();
for (const [name, body, width] of [['urgent', urgent, 1800], ['wide', wide, 1800]]) {
  const p = await b.newPage({ viewport: { width, height: 800 }, deviceScaleFactor: 1 });
  writeFileSync(`${here}sheet-${name}.html`, `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${name}</title><style>${css}</style></head><body>${body}</body></html>`);
  await p.goto(`file://${here}sheet-${name}.html`, { waitUntil: 'load' });
  await p.screenshot({ path: `${here}sheet-${name}.png`, fullPage: true });
  await p.close();
}
await b.close();
