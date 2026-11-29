// The people-first report (2026-11-28, the owner's pick B of docs/mockups/2026-11-28-report-people.html): plays real weeks
// (tests/play.js playWeeks), finds a report with a standout and a bad night, loads the save and opens it.
// node scripts/capture-report-people.mjs [folder under docs/screenshots] [seed]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { playWeeks } from '../tests/play.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const repo = new URL('..', import.meta.url).pathname;
const out = join(repo, 'docs/screenshots', process.argv[2] ?? '2026-11-29-report-no-joss');
mkdirSync(out, { recursive: true });
const { state: s } = playWeeks(10, Number(process.argv[3] ?? 3));
const pick = (m) => m.type === 'report' && m.timeline?.people?.standout;
const report = s.inbox.find((m) => pick(m) && m.timeline.people.people.some((p) => p.word === 'badnight')) ?? s.inbox.find(pick);
if (!report) throw new Error('no report with a standout in these weeks: try another seed');
for (const m of s.inbox) m.read = true; report.read = false;
s.inbox = [report, ...s.inbox.filter((m) => m !== report)]; report.day = s.day; // newest, so Today shows it
const port = 5964;
const server = spawn(join(repo, 'node_modules/.bin/vite'), ['--port', String(port), '--strictPort'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok) => server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }));
const browser = await chromium.launch();
try {
  for (const [w, h, name] of [[390, 844, '49-report-people-phone'], [844, 390, '50-report-people-landscape'], [1440, 900, '51-report-people-desktop']]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    page.on('pageerror', (e) => console.error('page error', e.message));
    await page.goto(`http://localhost:${port}/`);
    await page.evaluate((json) => { localStorage.clear(); localStorage.setItem('syndicate-slot-1', json); localStorage.setItem('syndicate-active-slot', '1'); }, JSON.stringify(s));
    await page.reload();
    await page.waitForSelector('#app *');
    await page.locator(`[data-action="open-message"][data-id="${report.id}"]`).filter({ visible: true }).first().click();
    await page.waitForSelector('.rstar', { timeout: 10000 });
    await page.locator('.report').click({ position: { x: 4, y: 4 } }).catch(() => {}); // skip the report's play-in (a corner: the cards are buttons)
    await page.waitForTimeout(800);
    await page.evaluate(() => { const d = document.querySelector('.rcounts'); if (d) d.open = true; document.querySelector('.rstar')?.scrollIntoView({ block: 'start' }); window.scrollBy(0, -120); });
    await page.waitForTimeout(300);
    await page.screenshot({ path: join(out, `${name}.png`), fullPage: false });
    console.log('saved', name);
    await page.close();
  }
} finally {
  await browser.close();
  server.kill();
}
