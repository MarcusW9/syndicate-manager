// Capture (2026-12-10, the Skills tab's layout; Gear, Career and a recruit's page since the panels the same day): a runner's Skills tab with a level-up waiting (slots, filter, the list) at a 360 and a 390 phone,
// a phone on its side and a desktop, plus the Overview tab and the Roster at the desktop width to compare the page's outer gap.
// Checks each for sideways overflow and for a panel head or readout cut off. Run: node scripts/capture-skills.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { generateRecruit } from '../src/core/recruits.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });

const s = createNewGame({ seed: 23, startCrew: 'fresh' });
s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
const op = s.crew[0];
Object.assign(op.stats, { marksmanship: 11, cool: 10, tech: 9, nerve: 10 });
op.build = { move: null, payload: null };
op.levelUp = { day: s.day };
// The longest words a head can carry: a veteran infiltrator living in Glass Heights.
Object.assign(op, { role: 'infiltrator', tier: 'veteran', hall: 'heights' });
const rec = generateRecruit(s, { role: 'infiltrator', quality: 'veteran' }); rec.scoutReport = rec.scoutReport ?? 'Spectre reckons they will grow into the hard jobs.'; s.recruits = [rec];

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5197', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const load = async (p, st) => { await p.goto('http://localhost:5197/'); await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st); await p.reload(); await p.waitForTimeout(600); };
const tap = (p, sel) => p.locator(sel).filter({ visible: true }).first().click();
const problems = [];
const audit = async (p, label) => {
  const scroll = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (scroll > 0) problems.push(`${label}: overflow ${scroll}px`);
  // A panel head or readout cut off (2026-12-10): the "…" is a last resort, so any head that needs it fails the capture.
  const cut = await p.evaluate(() => [...document.querySelectorAll('.jx-ph__t, .jx-ph__r, .opx-read__v')]
    .filter((el) => el.offsetParent && el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent.trim().replace(/\s+/g, ' ')));
  for (const t of cut) problems.push(`${label}: cut off "${t}"`);
};
try {
  for (const [w, h, name] of [[360, 740, 'narrow'], [390, 844, 'phone'], [844, 390, 'side'], [1280, 900, 'wide'], [1680, 1000, 'xwide']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => problems.push(e.message));
    await load(p, s);
    await tap(p, '[data-action="nav"][data-id="crew"]'); await p.waitForTimeout(400);
    if (name === 'wide' || name === 'xwide') await p.screenshot({ path: `${out}/70-roster-${name}.png` });
    await p.evaluate((id) => { const el = document.querySelector(`[data-action="open-op"][data-id="${id}"]`); if (el) el.click(); }, op.id);
    await p.waitForTimeout(300);
    if (!(await p.locator('.ophead').count())) { await tap(p, `[data-action="crew-pick"][data-id="${op.id}"]`); await p.waitForTimeout(300); if (!(await p.locator('.ophead').count())) { await tap(p, `[data-action="crew-pick"][data-id="${op.id}"]`); await p.waitForTimeout(300); } }
    if (!(await p.locator('.ophead').count())) await tap(p, `[data-action="open-op"][data-id="${op.id}"]`);
    await p.waitForTimeout(400);
    await tap(p, '[data-action="op-tab"][data-id="overview"]'); await p.waitForTimeout(300);
    await audit(p, `${name} overview`);
    await p.screenshot({ path: `${out}/71-overview-${name}.png`, fullPage: true });
    await tap(p, '[data-action="focus-open"]'); await p.waitForTimeout(300); // Training focus, unfolded (2026-12-11)
    await audit(p, `${name} overview, focus open`);
    await p.screenshot({ path: `${out}/71-overview-focus-open-${name}.png`, fullPage: true });
    await tap(p, '[data-action="stat-detail"][data-id="detail"]'); await p.waitForTimeout(300);
    await audit(p, `${name} overview, stat detail`);
    await tap(p, '[data-action="stat-detail"][data-id="glance"]'); await p.waitForTimeout(300);
    await tap(p, '[data-action="op-tab"][data-id="skills"]'); await p.waitForTimeout(400);
    await p.screenshot({ path: `${out}/72-skills-${name}.png`, fullPage: true });
    await audit(p, `${name} skills`);
    await p.locator('.skillrow--ready .skillrow__btn').first().click(); await p.waitForTimeout(300);
    await p.screenshot({ path: `${out}/73-skills-open-${name}.png`, fullPage: true });
    await audit(p, `${name} skills open`);
    for (const [n, t] of [['74', 'gear'], ['75', 'career']]) {
      await tap(p, `[data-action="op-tab"][data-id="${t}"]`); await p.waitForTimeout(300);
      await p.screenshot({ path: `${out}/${n}-${t}-${name}.png`, fullPage: true });
      await audit(p, `${name} ${t}`);
    }
    // A recruit's page (2026-12-10, the same panels): opened straight from its action.
    await p.evaluate((id) => { const b = document.createElement('button'); b.dataset.action = 'open-recruit'; b.dataset.id = id; document.querySelector('.main').append(b); b.click(); }, rec.id);
    await p.waitForTimeout(400);
    await p.screenshot({ path: `${out}/76-recruit-${name}.png`, fullPage: true });
    await audit(p, `${name} recruit`);
    await p.close();
  }
  console.log(problems.length ? `PROBLEMS: ${problems.join('; ')}` : 'no overflow, no page errors');
} finally {
  await b.close();
  process.kill(-srv.pid);
}
