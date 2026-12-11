// Mockup (2026-12-11): a recruit's page with tabs, in the instrument look (owner: "mockup the recruit page tabs in the new look", after a
// runner's Skills, Gear and Career tabs went to three columns). The real game on a day-41 save (seed 11); Roster › Leads, the first
// lead, staged to bring their role's kit so Gear has something in it. `looks.mjs` adds the tabs and builds each from the game's own
// pieces (ui/skills.js renderSkills on the recruit, ui/gear.js renderLoadout on what they bring) and the save's numbers (Compare).
// Nothing here is in the game. Run: node docs/mockups/2026-12-11-recruit-tabs/capture.mjs [only-this-prefix]
import { createNewGame } from '../../../src/core/state.js';
import { advanceDay, isBlocked } from '../../../src/core/time.js';
import { sendOff } from '../../../src/core/autorun.js';
import { availability } from '../../../src/core/crew.js';
import { RECRUIT_GEAR } from '../../../src/data/gear.js';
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
const s = structuredClone(state);
const r = s.recruits[0];
r.brings = (RECRUIT_GEAR[r.role] ?? []).map(([, type]) => type).slice(0, 2);
console.log('lead', r.handle, r.role, r.quality, 'brings', r.brings, 'crew', s.crew.map((o) => `${o.handle} ${o.role}`).join(', '));

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5206', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
const SIZES = [['', 1440, 900, 2], ['-1180', 1180, 760, 1], ['-phone', 390, 844, 1]];
try {
  for (const [name, css, variant] of LOOKS) {
    if (!name.startsWith(only)) continue;
    for (const [suffix, width, height, dpr] of SIZES) {
      const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: dpr });
      p.on('pageerror', (e) => console.log('PAGE ERROR', name, e.message));
      await p.goto('http://localhost:5206/');
      await p.emulateMedia({ reducedMotion: 'reduce' });
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
      await p.reload(); await p.waitForTimeout(800);
      for (let k = 0; k < 3; k++) { const l = p.locator('button[data-action="raid-call"]').filter({ hasText: /later/i }).first(); if (await l.count()) { await l.click(); await p.waitForTimeout(300); } }
      await p.locator('[data-action="nav"][data-id="crew"]').filter({ visible: true }).first().click(); await p.waitForTimeout(300);
      await p.locator('[data-action="crew-tab"][data-id="leads"]').filter({ visible: true }).first().click(); await p.waitForTimeout(300);
      await p.locator(`[data-action="open-recruit"][data-id="${r.id}"]`).first().click(); await p.waitForTimeout(500);
      if (css) await p.addStyleTag({ content: css });
      if (variant) { await p.evaluate(BUILD, variant); await p.waitForTimeout(400); }
      await p.mouse.move(1, 1); await p.waitForTimeout(200);
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) console.log(`${name}${suffix}: scrolls sideways`);
      if (suffix !== '-phone') {
        const fit = await p.evaluate(() => Math.round(document.querySelector('.oppage').getBoundingClientRect().bottom - innerHeight));
        console.log(`${name}${suffix}: ${fit <= 0 ? `fits, ${-fit}px spare` : `${fit}px below the first screen`}`);
      }
      await p.screenshot({ path: `${out}${name}${suffix}.png`, fullPage: suffix === '-phone' }); await p.close();
    }
  }
} finally { await b.close(); process.kill(-srv.pid); }
console.log('done');
