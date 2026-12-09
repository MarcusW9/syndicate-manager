// Renders the higher-fidelity room art on its own, large (mockup helper): node docs/mockups/2026-12-09-hall-rooms/render-hifi.mjs [which]
import { chromium } from 'playwright';
import * as H from './roomhifi.mjs';
const out = new URL('.', import.meta.url).pathname;
const which = process.argv[2];
const all = [['H3-section-art', H.sectionHifi], ['H1-plan-art', H.planHifi], ['H2-cutaway-art', H.cutawayHifi], ['L-home-art', () => H.planHifi('rh1', { empty: true, clinic: true, stairs: true })], ['S-side-art', H.sectionLife], ['T-tiers-art', H.dormTiers], ['T-build-art', () => H.sectionLife('rb', { d1Tier: 2, d2Tier: 3 })]].filter(([k, fn]) => fn && (!which || k.includes(which)));
const b = await chromium.launch();
for (const [name, fn] of all) {
  const art = fn();
  const p = await b.newPage({ viewport: { width: art.w, height: art.h }, deviceScaleFactor: Number(process.env.DSF ?? 1) });
  const t0 = Date.now();
  await p.setContent(`<body style="margin:0;background:#000"><svg width="${art.w}" height="${art.h}" viewBox="0 0 ${art.w} ${art.h}">${art.svg}</svg></body>`);
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}${name}.png` });
  console.log(name, art.w, art.h, `${Math.round(art.svg.length / 1024)} KB`, `${Date.now() - t0} ms`);
  await p.close();
}
await b.close();
