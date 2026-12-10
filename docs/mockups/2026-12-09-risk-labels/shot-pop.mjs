import { createRequire } from 'module'; const { chromium } = createRequire(process.cwd() + '/')('playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1060, height: 700 }, deviceScaleFactor: 2 });
await p.goto('file://' + new URL('./pop.html', import.meta.url).pathname); await p.screenshot({ path: new URL('./pop.png', import.meta.url).pathname, fullPage: true }); await b.close();
