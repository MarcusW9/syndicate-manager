// The people-first report (2026-11-28, the owner's pick B of docs/mockups/2026-11-28-report-people.html): plays real weeks
// (tests/play.js playWeeks), finds a report with a standout and the most badges, loads the save and opens it on both pages
// (The crew, The numbers: 2026-11-29).
// node scripts/capture-report-people.mjs [folder under docs/screenshots] [seed] [a name for the standout]
// With a name, it is shot at 360 wide too, and the run fails if the page is wider than the screen or the name is cut
// (long names spilled off small phones until 2026-12-23).
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { playWeeks } from '../tests/play.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const repo = new URL('..', import.meta.url).pathname;
const out = join(repo, 'docs/screenshots', process.argv[2] ?? '2026-11-29-report-polished');
mkdirSync(out, { recursive: true });
const { state: s } = playWeeks(40, Number(process.argv[3] ?? 3));
const pick = (m) => m.type === 'report' && m.timeline?.people?.standout;
const report = s.inbox.filter(pick).sort((a, b) => (Math.min(4, b.timeline.people.people.length) - Math.min(4, a.timeline.people.people.length)) || ((b.timeline.people.badges?.length ?? 0) - (a.timeline.people.badges?.length ?? 0)))[0];
if (!report) throw new Error('no report with a standout in these weeks: try another seed');
for (const m of s.inbox) m.read = true; report.read = false;
s.inbox = [report, ...s.inbox.filter((m) => m !== report)]; report.day = s.day; // newest, so Today shows it
const long = process.argv[4];
if (long) report.timeline.people.people.find((x) => x.id === report.timeline.people.standout).handle = long;
let spills = 0;
const port = 5964;
const server = spawn(join(repo, 'node_modules/.bin/vite'), ['--port', String(port), '--strictPort'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok) => server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }));
const browser = await chromium.launch();
try {
  for (const [w, h, name] of [...(long ? [[360, 780, '48-report-small-phone']] : []), [390, 844, '49-report-phone'], [844, 390, '50-report-landscape'], [1440, 900, '51-report-desktop']]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    page.on('pageerror', (e) => console.error('page error', e.message));
    await page.goto(`http://localhost:${port}/`);
    await page.evaluate((json) => { localStorage.clear(); localStorage.setItem('syndicate-slot-1', json); localStorage.setItem('syndicate-active-slot', '1'); }, JSON.stringify(s));
    await page.reload();
    await page.waitForSelector('#app *');
    await page.locator(`[data-action="open-message"][data-id="${report.id}"]`).filter({ visible: true }).first().click();
    await page.waitForSelector('.rpages', { timeout: 10000 });
    await page.locator('.report').click({ position: { x: 4, y: 4 } }).catch(() => {}); // skip the report's play-in (a corner: the cards are buttons)
    await page.waitForTimeout(800);
    const fits = async (tab) => {
      const m = await page.evaluate(() => { const n = document.querySelector('.rstar__handle'), c = n.closest('.rstar, .rtile').getBoundingClientRect(), b = n.getBoundingClientRect(); return { over: document.documentElement.scrollWidth - innerWidth, cut: Math.round(b.right - c.right), lines: Math.round(b.height / parseFloat(getComputedStyle(n).lineHeight)), px: getComputedStyle(n).fontSize }; });
      if (m.over > 1 || m.cut > 0) spills += 1;
      console.log(name, tab, `page over by ${m.over}px, name ${-m.cut}px inside its card, ${m.lines} line(s) at ${m.px}`);
    };
    const top = () => page.evaluate(() => { document.querySelector('.rhead')?.scrollIntoView({ block: 'start' }); window.scrollBy(0, -90); });
    await top(); await page.waitForTimeout(300);
    await fits('crew');
    await page.screenshot({ path: join(out, `${name}-crew.png`), fullPage: false });
    await page.locator('.rpages__tab[data-id="1"]').filter({ visible: true }).first().click();
    await page.waitForSelector('.rawards, .rcounts__table');
    await top(); await page.waitForTimeout(300);
    await fits('numbers');
    await page.screenshot({ path: join(out, `${name}-numbers.png`), fullPage: false });
    console.log('saved', name);
    await page.close();
  }
} finally {
  await browser.close();
  server.kill();
}
if (long && spills) { console.error(`${spills} view(s) spill`); process.exit(1); }
