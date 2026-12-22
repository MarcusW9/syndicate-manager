// How long the way-out call holds up the page (2026-12-22): opens it from a save, six runners free, in Chromium with the CPU slowed 4x
// (a mid-range phone), and says the longest the page was busy as it opened and when the call and its risks showed. Also taps through it.
// Run: npx vite build --outDir <dir>, then node scripts/time-backup.mjs <dir> [screenshot dir]
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer } from '../src/core/jobs.js';
import { autoStep } from '../src/core/autorun.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';

const [dir, shots] = process.argv.slice(2);
const root = new URL('..', import.meta.url).pathname;
function staged(callIn, orders) {
  for (let seed = 1; seed < 40; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' });
    for (let i = 0; i < 4; i++) { const c = structuredClone(s.crew.at(-1)); Object.assign(c, { id: `x${i}`, handle: `Extra ${i + 1}` }); s.crew.push(c); }
    for (const op of s.crew) for (const k of Object.keys(op.stats)) op.stats[k] = Math.min(20, op.stats[k] + 4);
    s.inbox = s.inbox.filter((m) => m.id !== 'welcome'); s.jobs = [];
    addOffer(s, 'relay_courier');
    s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth');
    const target = s.activeMission.queue.findIndex((q) => q.type === 'incident' && q.zone === 'target');
    for (let g = 0; g < 300 && !s.activeMission.done && !s.activeMission.critical && !s.activeMission.battle && s.activeMission.step <= target; g++) s = autoStep(s, { force: true });
    if (s.activeMission.done || s.activeMission.critical || s.activeMission.battle) continue;
    s.activeMission.pending = { kind: 'alert' }; s = M.resolvePending(s, 'loud');
    for (let g = 0; g < 60 && !s.activeMission.pending && !s.activeMission.done && !s.activeMission.critical; g++) s = autoStep(s, { force: true });
    if (s.activeMission.pending?.kind !== 'wayout') continue;
    Object.assign(s.activeMission, { callIn, orders });
    return s;
  }
  throw new Error('no way-out call staged');
}
const srv = spawn(`${root}node_modules/.bin/vite`, ['preview', '--outDir', dir, '--port', '5198', '--strictPort', '--base', '/'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 2500));
const b = await chromium.launch();
try {
  // held: the worker answers late, to see the call while it reads; broken: it can't load, so the page works the risks out itself.
  for (const [name, callIn, net] of [['asked', 'every'], ['asked, worker held 4 s', 'every', 'held'], ['asked, no worker', 'every', 'broken'], ['on their own orders, worker held 4 s', 'never', 'held']]) {
    const s = staged(callIn, 'steady');
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => console.error('page error:', e.message));
    p.on('console', (m) => m.type() === 'error' && console.error('console:', m.text()));
    await p.goto('http://localhost:5198/');
    await p.evaluate((st) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(st)); }, s);
    await p.addInitScript(() => {
      window.t = { long: [] };
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.t.long.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true });
      const look = () => {
        const bk = document.querySelector('.bk');
        if (bk && !t.open) t.open = Math.round(performance.now());
        if (bk && !t.risks && document.querySelector('.bk-row .bk-risk')?.textContent.trim().length > 1) t.risks = Math.round(performance.now());
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    await p.addInitScript((how) => {
      const Real = window.Worker;
      if (how === 'held') window.Worker = class extends Real { postMessage(m) { setTimeout(() => super.postMessage(m), 4000); } };
      if (how === 'broken') window.Worker = class { constructor() { setTimeout(() => this.onerror?.(new Event('error')), 200); } postMessage() {} };
    }, net);
    await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.reload();
    if (callIn === 'every') {
      await p.waitForSelector('.bk');
      if (await p.locator('.bk.is-reading').count()) { // picking a runner while the risks are still out, and what waits for them
        await p.locator('.bk-row[data-id^="hold:"]').first().click();
        console.log('  while reading: locked', await p.locator('.bk button:disabled').count(), '| Drop it open', await p.locator('.bk [data-id="out"]').first().isEnabled(), '| key', await p.locator('.bk__go').first().innerText());
        if (shots && net === 'held') await p.locator('.bk').first().screenshot({ path: `${shots}/04-calculating.png` });
      }
      await p.waitForFunction(() => window.t.risks);
      await p.waitForTimeout(500);
      console.log('  then: locked', await p.locator('.bk button:disabled').count(), '| picked', await p.locator('.bk-row.is-on').first().getAttribute('data-id'), '| key', await p.locator('.bk__go').first().innerText(), '| risks', (await p.locator('.bk .bk-risk').allInnerTexts()).join(' '));
      if (shots && net === 'held') await p.locator('.bk').first().screenshot({ path: `${shots}/05-risks-in.png` });
    } else { // Next pressed while the worker still reads: the crew waits for the read, then decides
      await p.waitForSelector('.bk');
      const wasReading = await p.locator('.bk.is-reading').count() > 0;
      await p.evaluate(() => document.querySelector('.watch__bar [data-action="step"]').click()); // (hidden unless paused)
      await p.waitForFunction(() => !document.querySelector('.bk'), null, { timeout: 15000 });
      console.log('  Next pressed while reading:', wasReading, '| the crew decided:', await p.evaluate(() => JSON.parse(localStorage.getItem('syndicate-slot-1')).activeMission.report.find((l) => /dug in|made a run/.test(l))));
    }
    const t = await p.evaluate(() => window.t);
    console.log(`${name}: call open at ${t.open} ms, risks at ${t.risks} ms; page busy (over 50 ms):`, t.long.map(([a, d]) => `${d}@${a}`).join(' '));
    await p.close();
  }
} finally {
  await b.close();
  try { process.kill(-srv.pid); } catch { /* gone */ }
}
