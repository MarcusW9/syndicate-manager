// Route as stops, mockup (2026-12-05): the route line today against dots for each stop.
// Rebuild: node docs/mockups/2026-12-05-route-stops/build.mjs
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { allSites } from '../../../src/data/sites.js';
import { sitePlanSvg } from '../../../src/ui/siteplan.js';
import { gridSite, cutCorners } from '../../../src/ui/route.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const DIR = new URL('.', import.meta.url).pathname;
const css = readFileSync(new URL('../../../src/ui/styles.css', import.meta.url), 'utf8');

/** Points every `gap` units along a polyline. */
function along(path, gap) {
  const out = [];
  let carry = 0;
  for (let i = 1; i < path.length; i++) {
    const [ax, ay] = path[i - 1]; const [bx, by] = path[i];
    const len = Math.hypot(bx - ax, by - ay);
    for (let d = carry; d < len; d += gap) out.push([ax + ((bx - ax) * d) / len, ay + ((by - ay) * d) / len]);
    carry = (carry - len) % gap; if (carry < 0) carry += gap;
  }
  return out;
}

function look(site, mood, district, kind) {
  let svg = sitePlanSvg({ site, mood, district });
  if (kind === 'a') return svg;
  const g = gridSite(site);
  const P = g.points;
  const stops = [P.van, g.paths.in.at(-1), g.paths.inside.at(-1), P.target];
  // strip today's line and nodes
  svg = svg.replace(/<path class="sp-route-case"[^>]*\/><path class="sp-route"[^>]*\/>/, '').replace(/<circle class="sp-node"[^>]*\/>/g, '').replace(/<circle class="sp-node sp-node--target"[^>]*\/>/, '');
  const ring = ([x, y], i, last) => `<g><circle cx="${x}" cy="${y}" r="${last ? 6.5 : 5.5}" fill="#0b0d11" stroke="${last ? '#ff3d5f' : '#3de8d8'}" stroke-width="1.4"/><text x="${x}" y="${y + 2.3}" text-anchor="middle" font-family="Rajdhani, sans-serif" font-weight="700" font-size="6.5" fill="${last ? '#ff3d5f' : '#3de8d8'}">${i + 1}</text></g>`;
  const pts = [...g.paths.in, ...g.paths.inside.slice(1), ...g.paths.target.slice(1)];
  let extra = '';
  if (kind === 'b') extra = stops.map((p, i) => ring(p, i, i === stops.length - 1)).join('');
  if (kind === 'c') extra = along(pts, 6).map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="0.9" fill="#3de8d8" opacity=".7"/>`).join('') + stops.map((p, i) => ring(p, i, i === stops.length - 1)).join('');
  return svg.replace('<text class="sp-label', extra + '<text class="sp-label');
}

const all = allSites();
const maps = [['docks', 'night'], ['nightMarket', 'rain'], ['oldTown', 'plain']];
const LOOKS = [['a', 'A · Now', 'The route as a line, small rings at the gate and the hub.'], ['b', 'B · Stops only', 'No line: a numbered dot at each stop (the van, the way in, the middle, the target in red). The crew still walk between them.'], ['c', 'C · Stops on a dotted trail', 'The numbered stops, joined by a faint dotted trail so the way between still reads.']];
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Route as stops</title><style>${css}
body{margin:0;padding:14px;background:#0a0c0f;color:#d8deea;font-family:Inter,system-ui,sans-serif}
h1{font-family:Rajdhani,sans-serif;letter-spacing:.12em;text-transform:uppercase;font-size:20px;margin:0 0 12px}
.row{display:grid;grid-template-columns:1fr;gap:12px;margin-bottom:18px}@media(min-width:900px){.row{grid-template-columns:repeat(3,1fr)}}
figure{margin:0}figcaption{font-size:12px;color:#8a93a6;margin-bottom:6px;min-height:3em}figcaption b{display:block;color:#e8ecf4;font-family:Rajdhani,sans-serif;letter-spacing:.1em;text-transform:uppercase;font-size:13px}
.siteplan{width:100%;height:auto;display:block}</style></head><body><h1>Route as stops · mockup</h1>
${maps.map(([d, m]) => { const s = all.find((x) => x.key === d).site; return `<div class="row">${LOOKS.map(([k, t, why]) => `<figure><figcaption><b>${t} · ${d}, ${m}</b>${why}</figcaption>${look(s, m, d, k)}</figure>`).join('')}</div>`; }).join('')}</body></html>`;
writeFileSync(`${DIR}index.html`, html);
const b = await chromium.launch();
for (const [w, h, sc, name] of [[1440, 900, 1, 'desktop'], [390, 844, 2, 'phone']]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: sc, reducedMotion: 'reduce' });
  await p.goto(`file://${DIR}index.html`); await p.waitForTimeout(300);
  await p.screenshot({ path: `${DIR}${name}.png`, fullPage: true });
}
await b.close(); console.log('ok');
