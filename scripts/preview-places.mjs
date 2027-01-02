// Draw three examples of each generated stop in every mood. Writes <out>.png and <out>-phone.png.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { placeSite } from '../src/data/places.js';
import { sitePlanSvg } from '../src/ui/siteplan.js';
import { MOODS } from '../src/ui/sitemood.js';

const out = process.argv[2] ?? 'places-preview';
const css = readFileSync(new URL('../src/ui/styles.css', import.meta.url), 'utf8');
const districts = { lockup: 'docks', parlour: 'nightMarket', stairwell: 'oldTown', alley: 'oldTown', shop: 'nightMarket', warehouse: 'docks', canteen: 'docks', freightOffice: 'docks', receivingBay: 'docks', lighter: 'docks' };
const sections = Object.entries(districts).map(([kind, district]) => {
  const examples = ['job-2', 'job-18', 'job-47'].map((id) => {
    const site = placeSite(kind, `${id}:${kind}`, district);
    return `<div class="row">${MOODS.map(([mood]) => `<figure><figcaption>${id} · ${mood}</figcaption>${sitePlanSvg({ site, mood, district })}</figure>`).join('')}</div>`;
  });
  return `<section><h2>${kind} · ${district}</h2>${examples.join('')}</section>`;
});
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Generated places</title><style>${css}
  body { margin: 0; padding: 10px; background: #0a0c0f; color: #d8deea; font-family: system-ui, sans-serif; }
  h2 { color: #3de8d8; text-transform: uppercase; font-size: 15px; letter-spacing: .12em; }
  .row { display: grid; grid-template-columns: 1fr; gap: 8px; margin-bottom: 12px; }
  @media (min-width: 900px) { .row { grid-template-columns: repeat(3, 1fr); } }
  figure { margin: 0; } figcaption { color: #8a93a6; font-size: 11px; margin-bottom: 4px; }
  .siteplan { width: 100%; height: auto; display: block; }
</style><body>${sections.join('')}</body></html>`;

const browser = await chromium.launch();
try {
  for (const [width, height, suffix] of [[1320, 900, ''], [390, 844, '-phone']]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    await page.setContent(html);
    await page.screenshot({ path: `${out}${suffix}.png`, fullPage: true });
    await page.close();
  }
} finally {
  await browser.close();
}
console.log(`wrote ${out}.png and ${out}-phone.png`);
