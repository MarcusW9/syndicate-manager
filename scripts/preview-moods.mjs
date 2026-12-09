// The map moods (src/ui/sitemood.js) on one page: one map of each district in plain, lit night and
// rain, drawn by the game's own sitePlanSvg. Writes <out>.html, <out>.png (desktop) and
// <out>-phone.png (390 wide, 2x).
//
//   node scripts/preview-moods.mjs docs/screenshots/<folder>/60-moods
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { allSites } from '../src/data/sites.js';
import { sitePlanSvg } from '../src/ui/siteplan.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const out = resolve(process.argv[2] ?? 'moods-preview');
const css = readFileSync(new URL('../src/ui/styles.css', import.meta.url), 'utf8');
const all = allSites();
const DISTRICTS = ['docks', 'oldTown', 'nightMarket', 'heights', 'basin', 'silt'];
const MOODS = [['plain', 'Plain'], ['night', 'Lit night'], ['rain', 'Rain']];

const rows = DISTRICTS.map((d) => {
  const s = all.find((x) => x.key === d);
  return `<h2>${d} <small>${s.variant ?? ''}</small></h2><div class="row">${MOODS.map(([m, t]) => `<figure><figcaption>${t}</figcaption>${sitePlanSvg({ site: s.site, mood: m, district: d })}</figure>`).join('')}</div>`;
}).join('');
writeFileSync(`${out}.html`, `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}
  body { margin: 0; padding: 12px; background: #0a0c0f; color: #d8deea; font-family: Inter, system-ui, sans-serif; }
  h2 { font-family: Rajdhani, sans-serif; color: #3ee6d4; letter-spacing: .14em; text-transform: uppercase; font-size: 15px; margin: 16px 0 8px; }
  h2 small { color: #8a93a6; font-size: 11px; letter-spacing: .08em; }
  .row { display: grid; grid-template-columns: 1fr; gap: 10px; }
  @media (min-width: 900px) { .row { grid-template-columns: repeat(3, 1fr); } }
  figure { margin: 0; } figcaption { font: 700 12px Rajdhani, sans-serif; letter-spacing: .1em; text-transform: uppercase; color: #8a93a6; margin-bottom: 4px; }
  .siteplan { width: 100%; height: auto; display: block; }
</style></head><body>${rows}</body></html>`);

const browser = await chromium.launch();
for (const [w, h, scale, sfx] of [[1440, 900, 1, ''], [390, 844, 2, '-phone']]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale, reducedMotion: 'reduce' });
  await page.goto(`file://${out}.html`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}${sfx}.png`, fullPage: true });
}
await browser.close();
console.log(`wrote ${out}.html, ${out}.png, ${out}-phone.png`);
