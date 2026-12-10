import { createRequire } from 'module'; const { chromium } = createRequire(process.cwd() + '/')('playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1060, height: 420 }, deviceScaleFactor: 2 });
await p.goto('file://' + new URL('./key.html', import.meta.url).pathname); await p.screenshot({ path: new URL('./key.png', import.meta.url).pathname, fullPage: true }); await b.close();
