// The Night Market picture as redrawn here, 1600 wide: node docs/mockups/2026-12-25-night-market-picture/bake.mjs <out.png>
import { chromium } from 'playwright'; import { nightMarketScene } from './nightMarketArt.js';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 800 } });
await p.setContent(`<style>body{margin:0;background:#07070c}svg.scene{width:1600px;height:800px;display:block}.da-neon{font-family:'Noto Sans CJK TC','Noto Sans TC','WenQuanYi Zen Hei',sans-serif;font-weight:700}</style>${nightMarketScene()}`);
await p.waitForTimeout(200); await p.screenshot({ path: process.argv[2] }); await b.close();
