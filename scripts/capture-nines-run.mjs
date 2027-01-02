// Capture (2026-12-31, core/nines.js, ui/ninesRun.js): exploring the Nines at 390x844 (-phone) and 844x390 (-side): the card with nobody there, the page with
// three picked, the card and the run after nine days with its log open, home again with its message, Today's line, Auntie Fung's message, and a
// journey's plan with the Nines picked. Taps through it all as a player would and prints anything wrong. Run: node scripts/capture-nines-run.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { availability } from '../src/core/crew.js';
import { sendRun } from '../src/core/nines.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2); mkdirSync(out, { recursive: true });
let start = createNewGame({ seed: 5, startCrew: 'fresh' }); while (start.day < 8) start = advanceDay(start);
const vet = start.crew[0]; vet.tier = 'veteran'; vet.traits = ['veteran'];
let on = sendRun(start, start.crew.filter((o) => availability(start, o).ok).slice(0, 3).map((o) => o.id), 'call');
for (let i = 0; i < 9; i++) on = advanceDay(on);
const root = new URL('..', import.meta.url).pathname, bad = [];
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5196', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
const b = await chromium.launch();
try {
  for (let i = 0; i < 40; i++) { if (await fetch('http://localhost:5196/').then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 250)); }
  await Promise.all([[390, 844, 'phone'], [844, 390, 'side'], [360, 740, 'small']].map(async ([width, height, name]) => {
    const p = await (await b.newContext({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: true })).newPage(), say = (m) => bad.push(`${name}: ${m}`);
    p.on('pageerror', (e) => say(e.message));
    const load = async (s) => { await p.goto('http://localhost:5196/'); await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s); await p.reload(); await p.waitForTimeout(700); };
    const tap = async (sel) => { await p.locator(sel).filter({ visible: true }).first().click(); await p.waitForTimeout(250); };
    const shot = async (n) => {
      if (name !== 'small') await p.screenshot({ path: `${out}/${n}-${name}.png` });
      const f = await p.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll('[data-action^="nines"]')].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 44).map((e) => e.textContent.trim()) }));
      if (f.wide > 0 || f.small.length) say(`${n} ${JSON.stringify(f)}`);
    };
    const side = async () => { await tap('[data-action="nav"][data-id="jobs"]'); await tap('[data-action="jobs-tab"][data-id="side"]'); };
    const top = () => p.evaluate(() => window.scrollTo(0, 0)), low = () => p.evaluate(() => window.scrollTo(0, 9999));
    await load(start); await side(); await shot('60-nobody');
    await tap('[data-action="nines-open"]'); for (let i = 0; i < 3; i++) await tap('[data-action="nines-add"]:not([disabled])'); await top(); await shot('61-pick'); await low(); await shot('61b-pick-low');
    await tap('[data-action="nines-back"][data-id="full"]'); if (!(await p.locator('[data-action="nines-back"][data-id="full"].is-on').count())) say('the order was not picked');
    await tap('[data-action="nines-send"]'); if (!(await p.locator('text=View squad').count())) say('sending did not put them there');
    await load(on); await side(); await shot('62-there');
    await tap('[data-action="nines-open"]'); await shot('63-run'); await p.evaluate(() => document.querySelector('.ninesrun details')?.setAttribute('open', '')); await low(); await shot('63b-run-low');
    await tap('[data-action="nines-home"]'); const was = p.locator('.whowas'); if (!(await was.count())) say('calling them home did not bring them back'); await shot('66-home');
    if (await p.locator('.whowas__names').count()) say('the names show before a tap');
    const hit = await was.evaluate((e) => { e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(), at = (y) => document.elementFromPoint(r.left + 20, r.top + r.height / 2 + y) === e; return at(-20) && at(20); }); if (!hit) say('"Your last squad" is less than 44px to tap');
    await was.click(); await p.waitForTimeout(250); if ((await p.locator('.whowas__names > span').count()) !== 3) say('a tap does not show the three who went'); await shot('66b-home-names');
    await tap('[data-action="nines-open"]'); if ((await p.locator('.slotchip--on').count()) < 2) say('the last crew was not picked again');
    await tap('[data-action="back"]'); await tap('[data-action="jobs-tab"][data-id="expeditions"]'); await tap('[data-action="exp-open"]'); await tap('[data-action="exp-district"][data-id="nines"]'); await p.evaluate(() => document.querySelector('.expwhere').scrollIntoView({ block: 'center' })); await shot('64-journey');
    await load(on); await shot('67-today');
    for (const [n, s, re] of [['65-first-message', start, 'nines-ask']]) {
      const m = s.inbox.find((x) => x.id.startsWith(re)); if (!m) { say(`no ${re}`); continue; }
      await load({ ...s, inbox: [m, ...s.inbox.filter((x) => x !== m)] });
      await p.evaluate((id) => { const t = document.querySelector(`[data-action="open-message"][data-id="${id}"]`); t?.click(); }, m.id); await p.waitForTimeout(400); await shot(n);
    }
  }));
} finally { await b.close(); try { process.kill(-srv.pid); } catch { /* already gone */ } }
console.log(bad.length ? bad.join('\n') : 'All sizes fine');
