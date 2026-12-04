// Capture (2026-12-04, heists as ordinary jobs): on a phone (390), Madam Rao's heist, The Big Table, a
// week in (one prep step done, one gone wrong twice and buyable, one on the board). Jobs with no Heists
// sub-tab and the prep job among the cards; its plan line with "The whole heist"; Madam Rao's client page
// with the heist card; the finale's plan. One desktop client page.
// Run: node scripts/capture-heists-as-jobs.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { introduceHeists, heistOf, heistResult, finaleWeekStart, tickHeists } from '../src/core/heists.js';
import { heistById } from '../src/data/heists.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const RAO = heistById('raoTable');
const s = createNewGame({ seed: 21, startCrew: 'fresh' });
s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
s.reputation = RAO.gate.rep;
s.cash = 14000;
s.jobs = [];
introduceHeists(s);
const take = (step) => { const id = heistOf(s, 'raoTable').steps[step].jobId; s.jobs = s.jobs.filter((j) => j.id !== id); return id; };
heistResult(s, take('faces'), 'completed');
heistResult(s, take('pitBoss'), 'aborted'); // asked again with another job
heistResult(s, take('pitBoss'), 'loss'); // gone wrong twice: buy it or do without
s.inbox = s.inbox.filter((m) => m.kind === 'heist').map((m) => ({ ...m, read: true })); // read, so Rao's call doesn't ring over the screens
const week1 = s;

const fin = structuredClone(s);
fin.day = finaleWeekStart(heistOf(fin, 'raoTable'));
fin.jobs = fin.jobs.filter((j) => !j.heistStep);
tickHeists(fin);
fin.inbox = fin.inbox.map((m) => (m.kind === 'heist' ? { ...m, read: true } : m));

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5203', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const load = async (p, st) => { await p.goto('http://localhost:5203/'); await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st); await p.reload(); await p.waitForTimeout(500); };
const tap = (p, sel) => p.locator(sel).filter({ visible: true }).first().click();
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => console.error('page error', e.message));
  await load(p, week1);
  await tap(p, '[data-action="nav"][data-id="jobs"]'); await p.waitForTimeout(600);
  await p.screenshot({ path: `${out}/01-jobs-no-heists-tab.png` });
  const prep = Object.values(heistOf(week1, 'raoTable').steps).find((x) => x.status === 'asked' && x.jobId)?.jobId;
  await p.evaluate((id) => document.querySelector(`[data-action="open-job"][data-id="${id}"]`)?.scrollIntoView({ block: 'center' }), prep); await p.waitForTimeout(200);
  await p.screenshot({ path: `${out}/02-board-prep-card.png` });
  await tap(p, `[data-action="open-job"][data-id="${prep}"]`); await p.waitForTimeout(700);
  await p.evaluate(() => document.querySelector('.heistline')?.scrollIntoView({ block: 'center' }));
  await p.screenshot({ path: `${out}/03-plan-prep-line.png` });
  await tap(p, '.heistline [data-action="client-open"]'); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/04-client-page-heist.png` });
  await load(p, fin);
  await tap(p, '[data-action="nav"][data-id="jobs"]'); await p.waitForTimeout(400);
  await tap(p, '[data-action="jobs-tab"][data-id="clients"]'); await p.waitForTimeout(300);
  await tap(p, '[data-action="client-open"][data-id="rao"]'); await p.waitForTimeout(400);
  await p.screenshot({ path: `${out}/05-client-page-finale-up.png` });
  await tap(p, '.heist__finale'); await p.waitForTimeout(700);
  await p.evaluate(() => document.querySelector('.heistline')?.scrollIntoView({ block: 'center' }));
  await p.screenshot({ path: `${out}/06-plan-finale.png` });
  const d = await b.newPage({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2 });
  d.on('pageerror', (e) => console.error('page error', e.message));
  await load(d, week1);
  await tap(d, '[data-action="nav"][data-id="jobs"]'); await d.waitForTimeout(400);
  await tap(d, '[data-action="jobs-tab"][data-id="clients"]'); await d.waitForTimeout(300);
  await tap(d, '[data-action="client-open"][data-id="rao"]'); await d.waitForTimeout(500);
  await d.screenshot({ path: `${out}/07-desktop-client-page.png` });
} finally {
  await b.close();
  process.kill(-srv.pid);
}
