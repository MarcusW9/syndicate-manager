// Renders the compound art alone (mockup helper): node docs/mockups/2026-12-09-hall-rooms/render-compound.mjs
import { chromium } from 'playwright';
import { compoundHifi } from './compoundart.mjs';
const out = new URL('.', import.meta.url).pathname;
const b = await chromium.launch();
for (const [name, art] of [['C-compound-art', compoundHifi('cp')], ['C-compound-grown-art', compoundHifi('cg', { own: { flat: true, yard: true, kitchen: true }, defences: [{ piece: 'barricade', at: [120, 240] }, { piece: 'barricade', at: [210, 240] }, { piece: 'turret', at: [165, 214] }, { piece: 'plate', at: [60, 250] }] })]]) {
  const p = await b.newPage({ viewport: { width: art.w / 2, height: art.h / 2 }, deviceScaleFactor: 2 });
  await p.setContent(`<body style="margin:0;background:#000"><svg width="${art.w / 2}" height="${art.h / 2}" viewBox="0 0 ${art.w} ${art.h}">${art.svg}</svg></body>`);
  await p.waitForTimeout(300); await p.screenshot({ path: `${out}${name}.png` }); await p.close();
  console.log(name, Math.round(art.svg.length / 1024), 'KB');
}
await b.close();
