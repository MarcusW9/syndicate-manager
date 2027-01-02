// Runner levels (2027-01-01): the roster, a runner (and one with a long name), the sheet behind the level, a job report with someone who levelled up, and
// the New skill banner, at 390x844, 360x780, 844x390 and 1280x800. Fails if a page is wider than the screen.
//   node scripts/capture-levels.mjs <out dir>
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { playWeeks } from '../tests/play.js';
import { advanceDay } from '../src/core/time.js';
import { levelOf } from '../src/core/runnerLevel.js';

const out = process.argv[2]; if (!out) throw new Error('say where to');
mkdirSync(out, { recursive: true });
let { state: s } = playWeeks(40, 3); for (let i = 0; i < 2; i++) s = advanceDay(s);
const report = s.inbox.find((m) => m.timeline?.people?.people?.some((p) => p.grew.some((g) => /^Level \d/.test(g.text))));
if (!report) throw new Error('nobody levelled up in a report');
for (const m of s.inbox) m.read = true;
report.read = false; report.day = s.day; s.inbox = [report, ...s.inbox.filter((m) => m !== report)];
const op = [...s.crew].sort((a, b) => levelOf(b) - levelOf(a))[0], long = s.crew.find((o) => o !== op); long.handle = 'Clutch Plate';
s.crew.forEach((o, i) => { o.levelUp = i ? null : { day: s.day }; });
const srv = spawn('node_modules/.bin/vite', ['--port', '5978', '--strictPort']);
await new Promise((ok) => srv.stdout.on('data', (d) => String(d).includes('Local') && ok()));
const b = await chromium.launch(); let bad = 0;
try {
  await Promise.all([[390, 844, 'phone'], [360, 780, 'small'], [844, 390, 'side'], [1280, 800, 'wide']].map(async ([width, height, tag]) => {
    const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    p.on('pageerror', (e) => { bad++; console.error(tag, e.message); });
    await p.goto('http://localhost:5978/'); await p.evaluate((j) => { localStorage.clear(); localStorage.setItem('syndicate-slot-1', j); localStorage.setItem('syndicate-active-slot', '1'); }, JSON.stringify(s)); await p.reload(); await p.waitForSelector('#app *');
    const tap = async (q) => { await p.locator(q).filter({ visible: true }).first().click({ timeout: 10000 }); await p.waitForTimeout(350); };
    const snap = async (n) => { if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) { bad++; console.error(tag, n, 'wider than the screen'); } await p.screenshot({ path: `${out}/${n}-${tag}.png` }); };
    const roster = () => tap('[data-action="nav"][data-id="crew"]');
    await roster(); await snap('80-roster');
    await tap(`[data-action="crew-pick"][data-id="${op.id}"]`); await snap('81-runner');
    const box = await p.evaluate(() => { const r = document.querySelector('.ophd__lv').getBoundingClientRect(), a = getComputedStyle(document.querySelector('.ophd__lv'), '::after'); return parseFloat(a.height) || r.height; }); if (box < 44) { bad++; console.error(tag, 'level tap target', box); }
    await tap('[data-action="level-why"]'); await snap('82-level-sheet'); await tap('button[data-action="level-close"]');
    await tap('[data-action="op-tab"][data-id="skills"]'); await roster(); await tap(`[data-action="crew-pick"][data-id="${s.crew[0].id}"]`); await tap('[data-action="op-tab"][data-id="skills"]'); await snap('83-new-skill');
    await roster(); await tap(`[data-action="crew-pick"][data-id="${long.id}"]`); await tap('[data-action="op-tab"][data-id="overview"]'); await snap('84-long-name');
    await tap('[data-action="nav"][data-id="inbox"]'); await tap(`[data-action="open-message"][data-id="${report.id}"]`); await p.waitForSelector('.rpages');
    await p.evaluate(() => [...document.querySelectorAll('.rgrew li')].find((l) => /^Level/.test(l.textContent))?.scrollIntoView({ block: 'center' })); await p.waitForTimeout(700); await snap('85-report');
    await p.close();
  }));
} finally { await b.close(); srv.kill(); }
if (bad) process.exit(1);
