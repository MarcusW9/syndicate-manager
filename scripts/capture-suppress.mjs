// Capture (2026-12-10, Suppress): a fresh game's first job played loud with the lead holding an assault rifle, until the fight asks
// for orders; then the order panel with Suppress picked, the round screen after a round with it, and frames of the stage while the
// round plays (the tracers, PINNED DOWN). Phone width (390x844, 2x). Run: node scripts/capture-suppress.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { makeItem } from '../src/core/gear.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5199', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
let done = false;
try {
  for (const seed of [25, 21, 22, 23, 24, 26, 27, 28, 29, 30]) {
    const s = createNewGame({ seed, startCrew: 'fresh' });
    s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
    for (const j of s.jobs) j.threatDelta = 2; // threat 3: enough shooters for a group of two
    for (const op of s.crew) {
      op.gear = { ...(op.gear ?? {}), implants: op.gear?.implants ?? [], armour: op.gear?.armour ?? null, bag: [{ item: makeItem(s, 'assault', 'standard'), x: 0, y: 0 }] };
      op.stats.marksmanship = Math.max(op.stats.marksmanship ?? 0, 12);
    }
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => console.error('page error', e.message));
    await p.goto('http://localhost:5199/');
    await p.evaluate((st) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(st)); }, s);
    await p.reload(); await p.waitForTimeout(600);
    const vis = (sel) => p.locator(sel).filter({ visible: true }).first();
    const has = async (sel) => (await p.locator(sel).filter({ visible: true }).count()) > 0;
    await vis('[data-action="nav"][data-id="jobs"]').click();
    await vis('[data-action="open-job"]').click(); await p.waitForTimeout(300);
    await vis('[data-action="plan-step"][data-id="setup"]').click(); await p.waitForTimeout(300);
    if (await has('[data-action="approach"][data-id="loud"]')) await vis('[data-action="approach"][data-id="loud"]').click();
    await vis('[data-action="joss"]').click(); await p.waitForTimeout(300);
    if (await has('[data-action="approach"][data-id="loud"]')) await vis('[data-action="approach"][data-id="loud"]').click();
    await vis('[data-action="start-job"]').click(); await p.waitForTimeout(500);
    if (await has('[data-action="watch-speed"]')) await vis('[data-action="watch-speed"]').click();
    let fight = false;
    for (let i = 0; i < 300 && !fight; i++) {
      if (await has('[data-action="fs-panel"]')) { fight = true; break; }
      if (await has('[data-action="close-mission"]')) break;
      const opts = p.locator('[data-action="choose"]:not([disabled])').filter({ visible: true });
      if (await opts.count()) { await opts.first().click(); continue; }
      const pend = p.locator('[data-action="pending"]:not([data-id="out"])').filter({ visible: true });
      if (await pend.count()) { await pend.first().click(); continue; }
      await p.waitForTimeout(400);
    }
    if (!fight) { console.log(`seed ${seed}: no fight`); await p.close(); continue; }
    await p.waitForTimeout(3000);
    // Play rounds until someone can be ordered to Suppress and a group of two aims this round.
    for (let round = 0; round < 6 && !done; round++) {
      await vis('[data-action="fs-panel"]').click(); await p.waitForTimeout(300);
      const chips = p.locator('[data-action="fs-sel"]').filter({ visible: true });
      let picked = false;
      for (let c = 0; c < (await chips.count()) && !picked; c++) {
        await chips.nth(c).click(); await p.waitForTimeout(200);
        const sup = p.locator('[data-action="fs-order"][data-duty="suppress"]').filter({ visible: true });
        if (await sup.count()) { await sup.first().click(); await p.waitForTimeout(300); picked = true; }
      }
      if (!picked) { console.log(`seed ${seed}: no Suppress offered`); break; }
      await p.screenshot({ path: `${out}/70-suppress-order.png` });
      const before = await p.evaluate(() => document.querySelectorAll('.fs-intent').length);
      // The order is for next round: play this one, then read the round screen with Suppress set, then play it and catch the stage.
      await vis('[data-action="fs-next"]').click(); await p.waitForTimeout(500);
      for (let k = 0; k < 40 && !(await has('[data-action="fs-panel"]')); k++) await p.waitForTimeout(400);
      if (!(await has('[data-action="fs-panel"]'))) break;
      await p.waitForTimeout(1500);
      const intent = await p.evaluate(() => [...document.querySelectorAll('.fs-intent, .fs-shot, .fs-runner')].map((e) => e.textContent).join(' | '));
      if (!/lays down fire/.test(intent)) { console.log(`seed ${seed} round ${round}: no group of two to suppress (${before})`); continue; }
      const runner = p.locator('.fs-runner', { hasText: 'lays down fire' }).first();
      await runner.evaluate((el) => el.scrollIntoView({ block: 'center' })); await p.waitForTimeout(400);
      console.log('card:', (await runner.innerText()).replace(/\s+/g, ' '));
      // The map stays pinned over the list on a phone: lift it for this one shot of the suppressor's card.
      await p.addStyleTag({ content: '.watch__live, .watch__side > :not(.fs-wrap):not(:has(.fs-runner)) { position: static !important; }' });
      await runner.evaluate((el) => el.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
      await runner.screenshot({ path: `${out}/71-suppress-round.png` }); // the suppressor's card: the intent and each shot if it lands
      await vis('[data-action="fs-next"]').click();
      await p.evaluate(() => document.querySelector('.siteplan')?.scrollIntoView({ block: 'start' }));
      const map = p.locator('.siteplan').filter({ visible: true }).first();
      for (let f = 0; f < 30; f++) { await p.waitForTimeout(110); await map.screenshot({ path: `${out}/72-suppress-stage-${String(f).padStart(2, '0')}.png` }); }
      done = true;
    }
    await p.close();
    if (done) break;
  }
} finally { await b.close(); try { process.kill(-srv.pid); } catch {} }
console.log(done ? 'captured' : 'not captured');
