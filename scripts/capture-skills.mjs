// Capture (2026-12-10, the Skills tab's layout; Gear and Career since the page's panels the same day): a runner's Skills tab with a level-up waiting (slots, filter, the list) at a phone,
// a phone on its side and a desktop, plus the Overview tab and the Roster at the desktop width to compare the page's outer gap.
// Checks each for sideways overflow. Run: node scripts/capture-skills.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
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
};
try {
  for (const [w, h, name] of [[390, 844, 'phone'], [844, 390, 'side'], [1280, 900, 'wide'], [1680, 1000, 'xwide']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => problems.push(e.message));
    await load(p, s);
    await tap(p, '[data-action="nav"][data-id="crew"]'); await p.waitForTimeout(400);
    if (name !== 'phone' && name !== 'side') await p.screenshot({ path: `${out}/70-roster-${name}.png` });
    await p.evaluate((id) => { const el = document.querySelector(`[data-action="open-op"][data-id="${id}"]`); if (el) el.click(); }, op.id);
    await p.waitForTimeout(300);
    if (!(await p.locator('.ophead').count())) { await tap(p, `[data-action="crew-pick"][data-id="${op.id}"]`); await p.waitForTimeout(300); if (!(await p.locator('.ophead').count())) { await tap(p, `[data-action="crew-pick"][data-id="${op.id}"]`); await p.waitForTimeout(300); } }
    if (!(await p.locator('.ophead').count())) await tap(p, `[data-action="open-op"][data-id="${op.id}"]`);
    await p.waitForTimeout(400);
    await tap(p, '[data-action="op-tab"][data-id="overview"]'); await p.waitForTimeout(300);
    if (name !== 'phone' && name !== 'side') await p.screenshot({ path: `${out}/71-overview-${name}.png` });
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
    await p.close();
  }
  console.log(problems.length ? `PROBLEMS: ${problems.join('; ')}` : 'no overflow, no page errors');
} finally {
  await b.close();
  process.kill(-srv.pid);
}
