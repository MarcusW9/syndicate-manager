// Capture (2027-01-01, ui/ninesRun.js mountNines, ui/cutaway.js `roam`): runners exploring the Nines, watched. A calm day, a scuffle won and one lost, at
// 390x844, 844x390, 1280x860 and 360x740, with three, two and one runner, and with reduced motion. Waits for what the day brought to show, and prints
// anything wrong. Run: node scripts/capture-nines-watch.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { availability } from '../src/core/crew.js';
import { ninesOf, newsOf, sendRun } from '../src/core/nines.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2); mkdirSync(out, { recursive: true });
/** The first day of a run by `size` runners that `want` says yes to. */
function day(size, want) {
  for (let seed = 1; seed < 200; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' }); while (s.day < 8) s = advanceDay(s);
    Object.assign(s.crew[0], { tier: 'veteran', traits: ['veteran'] });
    s = sendRun(s, s.crew.filter((o) => availability(s, o).ok).slice(0, size).map((o) => o.id), 'call');
    for (let i = 0; i < 14 && ninesOf(s).crewIds.length; i++) { s = advanceDay(s); if (ninesOf(s).crewIds.length && want(newsOf(s))) return s; }
  }
  throw new Error('no such day');
}
const calm = (n) => n.got && !n.fight, won = (n) => n.fight === 'won', lost = (n) => n.fight === 'lost';
const SHOTS = [['phone', 390, 844, 3, calm], ['phone-won', 390, 844, 3, won], ['side-won', 844, 390, 3, won], ["side-lost", 844, 390, 2, lost], ['desk-won', 1280, 860, 3, won], ['desk-lost', 1280, 860, 3, lost],
  ['small-two', 360, 740, 2, won], ['one-won', 390, 844, 1, won], ['one-lost', 390, 844, 1, lost], ['still', 390, 844, 3, won, 'reduce']];
const root = new URL('..', import.meta.url).pathname, bad = [];
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5195', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
const b = await chromium.launch();
async function one([name, width, height, size, want, reducedMotion]) {
  const s = day(size, want), p = await (await b.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion })).newPage(), say = (m) => bad.push(`${name}: ${m}`);
  p.on('pageerror', (e) => say(e.message));
  await p.goto('http://localhost:5195/'); await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s); await p.reload();
  const tap = async (sel) => { await p.locator(sel).filter({ visible: true }).first().click(); await p.waitForTimeout(150); };
  await tap('[data-action="nav"][data-id="jobs"]'); await tap('[data-action="jobs-tab"][data-id="side"]'); await tap('[data-action="nines-open"]');
  await p.waitForSelector('.ninesview .nz.is-in', { timeout: 20000 });
  await p.evaluate(() => { window.stage = document.querySelector('.ninesview .nz'); });
  await tap('[data-action="nines-back"][data-id="full"]'); if (!(await p.evaluate(() => document.querySelector('.ninesview .nz') === window.stage))) say('a redraw started the scene again');
  await p.evaluate(() => window.scrollTo(0, 0));
  if (newsOf(s).fight && !reducedMotion) { await p.waitForFunction(() => document.querySelector('.nz .rd-fig.is-shut'), null, { timeout: 30000 }).catch(() => say('nobody went down')); await p.screenshot({ path: `${out}/${name}-1.png` }); }
  await p.waitForSelector(newsOf(s).got ? '.nz__talk.is-got:not([hidden])' : '.nz__talk.is-hurt:not([hidden])', { timeout: 30000 }).catch(() => say('the day’s news never came'));
  await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${name}-2.png` });
  const f = await p.evaluate(() => { const v = document.querySelector('.ninesview').getBoundingClientRect(), t = document.querySelector('.nz__talk').getBoundingClientRect(); return { wide: document.documentElement.scrollWidth - innerWidth, out: t.left < v.left - 1 || t.right > v.right + 1 || t.top < v.top - 1 || t.bottom > v.bottom + 1, down: document.querySelectorAll('.nz .rd-fig.is-shut').length }; });
  if (f.wide > 0 || f.out || f.down) say(JSON.stringify(f));
  await p.close();
}
try {
  for (let i = 0; i < 40; i++) { if (await fetch('http://localhost:5195/').then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 250)); }
  for (let i = 0; i < SHOTS.length; i += 4) await Promise.all(SHOTS.slice(i, i + 4).map(one));
} finally { await b.close(); try { process.kill(-srv.pid); } catch { /* already gone */ } }
console.log(bad.length ? bad.join('\n') : 'All fine');
