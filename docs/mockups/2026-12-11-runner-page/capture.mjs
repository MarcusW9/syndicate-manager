// Mockup (2026-12-11): a runner's page in the instrument look (owner: "yes mockup the runner page in the new look", after noting the
// runner, recruit and fallen pages still use the old plain panels while Roster's tabs use the new one). Loads the real game on a
// day-41 save (seed 11), opens the first runner's page, and moves the game's own pieces of the page (header, traits, stats,
// development, condition) into mockup panels built in the page (`looks.mjs`). Nothing here is in the game.
// Run: node docs/mockups/2026-12-11-runner-page/capture.mjs [only-this-prefix]
import { createNewGame } from '../../../src/core/state.js';
import { advanceDay, isBlocked } from '../../../src/core/time.js';
import { sendOff } from '../../../src/core/autorun.js';
import { availability } from '../../../src/core/crew.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { LOOKS, BUILD } from './looks.mjs';
import { LOOKS2, BUILD2 } from './looks2.mjs';

const out = new URL('.', import.meta.url).pathname;
const only = process.argv[2] ?? '';
let state = createNewGame({ seed: 11, startCrew: 'fresh' });
for (let d = 0; d < 40; d++) {
  const free = state.crew.filter((o) => availability(state, o).ok);
  if (state.jobs.length && free.length >= 2) state = sendOff(state, state.jobs[0].id, free.slice(0, 2).map((o) => o.id), 'stealth', 'steady', { callIn: 'never' });
  if (isBlocked(state)) break; state = advanceDay(state); if (isBlocked(state)) break;
}
const s = structuredClone(state);
const who = s.crew[0];
console.log('runner', who.handle, who.role, 'traits', who.traits, 'earned', (who.earned ?? []).length);

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5203', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const SIZES = [['', 1440, 900, 2], ['-1180', 1180, 760, 1], ['-phone', 390, 844, 1]];
try {
  for (const [name, css, variant, tab] of [...LOOKS, ...LOOKS2]) {
    if (!name.startsWith(only)) continue;
    for (const [suffix, width, height, dpr] of SIZES) {
      const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: dpr });
      p.on('pageerror', (e) => console.log('PAGE ERROR', name, e.message));
      await p.goto('http://localhost:5203/');
      await p.emulateMedia({ reducedMotion: 'reduce' });
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
      await p.reload(); await p.waitForTimeout(800);
      for (let k = 0; k < 3; k++) { const l = p.locator('button[data-action="raid-call"]').filter({ hasText: /later/i }).first(); if (await l.count()) { await l.click(); await p.waitForTimeout(300); } }
      await p.locator('[data-action="nav"][data-id="crew"]').filter({ visible: true }).first().click(); await p.waitForTimeout(300);
      if (width >= 1100) await p.locator(`.rx-card [data-action="open-op"]:not([data-tab])`).first().click();
      else await p.locator(`.rx-row[data-id="${who.id}"]`).first().click();
      await p.waitForTimeout(400);
      if (tab) { await p.locator(`[data-action="op-tab"][data-id="${tab}"]`).filter({ visible: true }).first().click(); await p.waitForTimeout(300); }
      if (css) await p.addStyleTag({ content: css });
      if (variant) { await p.evaluate('DEFG'.includes(variant) ? BUILD2 : BUILD, variant); await p.waitForTimeout(300); }
      if (variant && 'DEFG'.includes(variant) && suffix !== '-phone') {
        const fit = await p.evaluate(() => Math.round(document.querySelector('.mk2wrap').getBoundingClientRect().bottom - innerHeight));
        if (fit > 0) console.log('  tallest:', await p.evaluate(() => [...document.querySelectorAll('.mk2-head > *, .mk2-cols > * > :last-child')].map((e) => `${e.className.split(' ').pop()} ${Math.round(e.scrollHeight)}`).join(', ')));
        console.log(`${name}${suffix}: ${fit <= 0 ? `fits, ${-fit}px spare` : `${fit}px below the first screen`}`);
      }
      await p.mouse.move(1, 1); await p.waitForTimeout(200);
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) console.log(`${name}${suffix}: scrolls sideways`);
      await p.screenshot({ path: `${out}${name}${suffix}.png`, fullPage: suffix === '-phone' }); await p.close();
    }
  }
} finally { await b.close(); process.kill(-srv.pid); }
console.log('done');
