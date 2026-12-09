import { createRequire } from 'module'; const { chromium } = createRequire(process.cwd() + '/')('playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1180, height: 780 }, deviceScaleFactor: 2 });
await p.goto('file://' + new URL('./why.html', import.meta.url).pathname); await p.screenshot({ path: new URL('./why.png', import.meta.url).pathname, fullPage: true }); await b.close();
