// Mockup (2026-12-11): a runner's Skills, Gear and Career tabs in the instrument look (owner: "mockup the skills gear and career tabs
// in the new look", after the page's Overview went to one panel, pick D of ../2026-12-11-runner-page/). The real game on a day-41 save
// (seed 11); the first runner (Spool, a medic) staged with gear (a vest, a reflex implant, a pistol, a medkit, a drone) and one payload
// held, so the tabs have something in them. `looks.mjs` moves the game's own pieces of each tab into ruled columns. Nothing here is in
// the game. Run: node docs/mockups/2026-12-11-person-tabs/capture.mjs [only-this-prefix]
import { createNewGame } from '../../../src/core/state.js';
import { advanceDay, isBlocked } from '../../../src/core/time.js';
import { sendOff } from '../../../src/core/autorun.js';
import { availability } from '../../../src/core/crew.js';
import { makeItem, equip } from '../../../src/core/gear.js';
import { skillMenu } from '../../../src/core/abilities.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { LOOKS, BUILD } from './looks.mjs';

const out = new URL('.', import.meta.url).pathname;
const only = process.argv[2] ?? '';
let state = createNewGame({ seed: 11, startCrew: 'fresh' });
for (let d = 0; d < 40; d++) {
  const free = state.crew.filter((o) => availability(state, o).ok);
  if (state.jobs.length && free.length >= 2) state = sendOff(state, state.jobs[0].id, free.slice(0, 2).map((o) => o.id), 'stealth', 'steady', { callIn: 'never' });
  if (isBlocked(state)) break; state = advanceDay(state); if (isBlocked(state)) break;
}
let s = structuredClone(state);
const id = s.crew[0].id;
for (const [type, tier] of [['vest', 'verified'], ['reflex', 'standard'], ['pistol', 'custom'], ['medkit', 'standard'], ['drone', 'standard']]) {
  const it = makeItem(s, type, tier); s.stash.push(it); s = equip(s, it.uid, id);
}
const op = s.crew.find((o) => o.id === id);
const pay = skillMenu(op).items.find((i) => i.slot === 'payload' && i.state === 'ready');
op.build = { ...(op.build ?? {}), payload: pay.id };
console.log('runner', op.handle, 'gear', op.gear.armour?.type, op.gear.implants.map((i) => i.type), op.gear.bag.map((b) => b.item.type), 'payload', pay.name);

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5205', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const SIZES = [['', 1440, 900, 2], ['-1180', 1180, 760, 1], ['-phone', 390, 844, 1]];
try {
  for (const [name, css, variant, tab] of LOOKS) {
    if (!name.startsWith(only)) continue;
    for (const [suffix, width, height, dpr] of SIZES) {
      const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: dpr });
      p.on('pageerror', (e) => console.log('PAGE ERROR', name, e.message));
      await p.goto('http://localhost:5205/');
      await p.emulateMedia({ reducedMotion: 'reduce' });
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
      await p.reload(); await p.waitForTimeout(800);
      for (let k = 0; k < 3; k++) { const l = p.locator('button[data-action="raid-call"]').filter({ hasText: /later/i }).first(); if (await l.count()) { await l.click(); await p.waitForTimeout(300); } }
      await p.locator('[data-action="nav"][data-id="crew"]').filter({ visible: true }).first().click(); await p.waitForTimeout(300);
      // a tap on their row picks them (wide) or opens the page; a second tap opens it
      await p.locator(`.rx-row[data-id="${id}"]`).first().click(); await p.waitForTimeout(300);
      if (!(await p.locator('.oppage').count())) await p.locator(`.rx-row[data-id="${id}"]`).first().click();
      await p.waitForTimeout(400);
      await p.locator(`[data-action="op-tab"][data-id="${tab}"]`).filter({ visible: true }).first().click(); await p.waitForTimeout(300);
      if (css) await p.addStyleTag({ content: css });
      if (variant) { await p.evaluate(BUILD, variant); await p.waitForTimeout(300); }
      await p.mouse.move(1, 1); await p.waitForTimeout(200);
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) console.log(`${name}${suffix}: scrolls sideways`);
      if (suffix !== '-phone') {
        const fit = await p.evaluate(() => Math.round(document.querySelector('.oppage').getBoundingClientRect().bottom - innerHeight));
        console.log(`${name}${suffix}: ${fit <= 0 ? `fits, ${-fit}px spare` : `${fit}px below the first screen`}`);
      }
      await p.screenshot({ path: `${out}${name}${suffix}.png`, fullPage: suffix === '-phone' || !variant }); await p.close();
    }
  }
} finally { await b.close(); process.kill(-srv.pid); }
console.log('done');
