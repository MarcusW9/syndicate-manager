// Capture (2026-12-27, the Nines as a place a journey can go; data/nines.js): the plan with the Nines picked, the call before the big fight, and
// that fight in the yard on both looks, phone (390x844) and on its side (844x390). Builds the state with the game's own core and loads it in.
// Run: node scripts/capture-nines.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition, nextFight, expeditionById } from '../src/core/expeditions.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const start = createNewGame({ seed: 5, startCrew: 'fresh' });
start.nines.trouble = { until: 7 }; // a journey goes there only while the Silver Fan pushes back (core/nines.js)
let s = sendExpedition(start, { goal: 'cash', district: 'oldTown', place: 'nines', crewIds: start.crew.slice(0, 3).map((o) => o.id) });
const id = s.expeditions.active[0].id;
while (!expeditionById(s, id).waiting) s = advanceDay(s);
if (!nextFight(expeditionById(s, id)).last) throw new Error('not the big fight');

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5193', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 3000));
const b = await chromium.launch();
async function open(viewport, state, look = false) {
  const c = await b.newContext({ viewport, deviceScaleFactor: 2, hasTouch: true }), p = await c.newPage();
  p.on('pageerror', (e) => console.log('page error:', e.message));
  await p.goto('http://localhost:5193/');
  await p.evaluate(([x, on]) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); localStorage.setItem('syndicate-pref-fight-look', on ? '1' : '0'); }, [state, look ? 'on' : '']);
  await p.reload(); await p.waitForTimeout(700);
  return p;
}
try {
  await Promise.all([[{ width: 390, height: 844 }, 'phone'], [{ width: 844, height: 390 }, 'side']].map(async ([v, name]) => {
    const shot = (p, n) => p.screenshot({ path: `${out}/${n}-${name}.png` });
    let p = await open(v, start);
    await p.evaluate(() => document.querySelector('[data-action="nav"][data-id="jobs"]').click()); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector('[data-action="jobs-tab"][data-id="expeditions"]').click()); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector('[data-action="exp-open"][data-id="cash"]').click()); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector('[data-action="exp-district"][data-id="nines"]').click());
    for (let i = 0; i < 3; i++) await p.evaluate(() => document.querySelector('[data-action="exp-add"]:not([disabled])').click());
    await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('.expwhere').scrollIntoView({ block: 'center' })); await shot(p, '50-plan'); await p.context().close();
    for (const look of [false, true]) {
      p = await open(v, s, look);
      await p.evaluate(() => document.querySelector('[data-action="nav"][data-id="jobs"]').click()); await p.waitForTimeout(300);
      await p.evaluate(() => document.querySelector('[data-action="jobs-tab"][data-id="expeditions"]').click()); await p.waitForTimeout(300);
      await p.evaluate(() => document.querySelector('[data-action="journey-open"]').click()); await p.waitForTimeout(1200);
      if (!look) await shot(p, '51-call');
      const n = look ? '53-yard-new' : '52-yard-old';
      await p.locator('button', { hasText: 'Go in and watch' }).first().click(); await p.waitForTimeout(300);
      await p.locator('button:visible', { hasText: 'Confirm' }).first().click(); await p.waitForTimeout(600);
      if (!(await p.$('.watch__map'))) console.log('no fight on screen', name, await p.evaluate(() => [...document.querySelectorAll('button')].map((x) => x.textContent.trim().slice(0, 24)).join(' | ')));
      await p.waitForTimeout(6500); await shot(p, n); await p.context().close();
    }
  }));
} finally { await b.close(); process.kill(-srv.pid); }
