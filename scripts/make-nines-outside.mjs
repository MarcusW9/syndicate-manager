// The picture of the Nines from outside on the page that sends runners in (ui/ninesRun.js): the aerial view in the owner's mockup "How big the Nines is"
// (2026-12-27), with its labels, measuring lines and red box taken off its traffic caught mid-flight, and close enough that the block runs off the edges (whole, it looked like an island). Needs a saved copy of that page, and Pillow for the webp.
// Run: node scripts/make-nines-outside.mjs <the page.html> [out png], then look at it; it writes src/ui/art/block/look-nines-outside.webp.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [page, png = '/tmp/look-nines.png'] = process.argv.slice(2), root = new URL('..', import.meta.url).pathname;
const b = await chromium.launch();
try {
  const p = await (await b.newContext({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 3 })).newPage();
  await p.route('**/*', (r) => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.goto(`file://${page}`); await p.waitForTimeout(2500);
  await p.addStyleTag({ content: '.city .tag,.city .slice,.city circle[fill="#fff"][r="3"],.city path[stroke="#fff"][stroke-width="1.6"]{display:none!important} main{max-width:none!important;padding:0!important} .city{width:1200px!important;position:fixed!important;inset:0 auto auto 0;z-index:9;background:#10131f}' });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: png, clip: { x: 280, y: 165, width: 680, height: 320 } });
} finally { await b.close(); }
mkdirSync(`${root}src/ui/art/block`, { recursive: true });
execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],quality=72,method=6)', png, `${root}src/ui/art/block/look-nines-outside.webp`]);
