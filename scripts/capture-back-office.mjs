// Capture (2026-12-02, the stat line's slice 5): Tong › Elders' Table with a Fixer seated, a Medic out for one last job, and runners who could
// take the other seats; at phone width, landscape on a phone and a wide screen. Checks the text for unfilled slots and the buttons' height.
// Run: node scripts/capture-back-office.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { freshRecord } from '../src/core/record.js';
import { takeSeat, oneLastJob } from '../src/core/backroom.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });

const stage = () => {
  let s = createNewGame({ seed: 21, startCrew: 'fresh' });
  s.inbox = [];
  const [a, b, c] = s.crew;
  a.age = 44; a.record = { ...freshRecord(), activeWeeks: 70, jobs: 120 }; a.stats.social = 15;
  b.age = 39; b.record = { ...freshRecord(), activeWeeks: 40, jobs: 50 }; b.stats.medical = 13;
  c.age = 41; c.record = { ...freshRecord(), activeWeeks: 30, jobs: 40 };
  s = takeSeat(s, a.id, 'fixer');
  s = takeSeat(s, b.id, 'medic');
  s = oneLastJob(s, 'medic');
  return s;
};

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5196', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  for (const [name, w, h] of [['70-back-office-390', 390, 1700], ['71-back-office-landscape', 844, 390], ['72-back-office-desktop', 1280, 800]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => console.error('page error', e.message));
    await p.goto('http://localhost:5196/');
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, stage());
    await p.reload(); await p.waitForTimeout(600);
    await p.locator('[data-action="nav"][data-id="tong"]').filter({ visible: true }).first().click(); await p.waitForTimeout(300);
    await p.locator('[data-action="tong-tab"][data-id="office"]').filter({ visible: true }).first().click(); await p.waitForTimeout(400);
    const text = await p.locator('main').innerText();
    if (/\[object|undefined|NaN|\{\w+\}/.test(text)) throw new Error(`bad text in ${name}: ${text}`);
    const short = await p.$$eval('.seatrow button', (bs) => bs.map((x) => x.getBoundingClientRect().height).filter((hh) => hh < 44));
    if (short.length) console.warn(`${name}: ${short.length} buttons under 44px`);
    await p.screenshot({ path: `${out}/${name}.png` });
    await p.close();
  }
} finally {
  await b.close();
  process.kill(-srv.pid);
}
