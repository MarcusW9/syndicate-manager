// Captures City › Map (2026-12-27): the tilted city, whole and with districts picked, and Today's small map, from a staged
// save with crews out, at phone, phone on its side, tablet and desktop size. Prints how long the painting took.
// Run: node scripts/capture-city-map.mjs <out dir> [--scale 1] [--slow 4 (CPU slowdown for the timing)]
import { createNewGame } from '../src/core/state.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { sendOff } from '../src/core/autorun.js';
import { advanceDay } from '../src/core/time.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';

const out = process.argv[2], arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? Number(process.argv[i + 1]) : d; };
const scale = arg('--scale', 2), slow = arg('--slow', 1), PORT = 5203;
let s = createNewGame({ seed: 3, startCrew: 'fresh' });
s.crew.push(...structuredClone(s.crew).map((o, i) => ({ ...o, id: `${o.id}-b`, handle: `${o.handle}${i}` })));
s.jobs = [];
addOffer(s, 'clinic');
s = sendOff(s, s.jobs[0].id, s.crew.slice(0, templateById('clinic').crewSize).map((o) => o.id), 'stealth', 'steady', { callIn: 'every' });
s = advanceDay(s);
for (const [k, n] of [['docks', 6], ['nightMarket', 4]]) s.heatBy = { ...s.heatBy, [k]: n };

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', `${PORT}`, '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 3500));
const b = await chromium.launch();
try {
  await Promise.all([[390, 844, 'phone', ['oldTown', 'heights', 'docks', 'silt']], [844, 390, 'side', ['nightMarket']], [667, 375, 'side-small', []], [932, 430, 'side-large', ['docks']], [820, 1180, 'tablet', []], [1440, 900, 'desktop', ['basin']]].map(async ([w, h, name, picks]) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
    p.on('pageerror', (e) => console.log(name, 'ERROR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log(name, 'console:', m.text()));
    await p.goto(`http://localhost:${PORT}/`);
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
    await p.reload(); await p.waitForTimeout(900);
    const dot = p.locator('.dfeed__map').first();
    const at = await dot.count() ? await dot.boundingBox() : null; // a clip, not the element: the feed turns by itself
    if (at) { await p.mouse.wheel(0, Math.max(0, at.y - 120)); await p.waitForTimeout(150); await p.screenshot({ path: `${out}/${name}-today.png` }); }
    if (slow > 1) { const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: slow }); }
    const t0 = Date.now();
    await p.evaluate(() => { performance.mark('tap'); });
    await p.locator('[data-action="nav"][data-id="city"]').filter({ visible: true }).first().click();
    await p.waitForSelector('.has-model');
    console.log(name, 'open City, painted:', Date.now() - t0, 'ms; page wider than the screen by', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      '; map cut off at the foot by', await p.evaluate(() => Math.max(0, Math.round(document.querySelector('.citymap__view').getBoundingClientRect().bottom - innerHeight))), 'px');
    await p.waitForTimeout(700);
    await p.screenshot({ path: `${out}/${name}-city.png` });
    for (const k of picks) {
      await p.locator(`.cm-label[data-id="${k}"]`).click(); await p.waitForTimeout(900);
      await p.locator('.cx-map').screenshot({ path: `${out}/${name}-${k}.png` });
      await p.locator('.mapframe__out').click(); await p.waitForTimeout(700);
    }
    await p.close();
  }));
} finally { await b.close(); process.kill(-srv.pid); }
