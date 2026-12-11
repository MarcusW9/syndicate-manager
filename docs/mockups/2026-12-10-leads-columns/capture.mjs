// Mockup (2026-12-10): Roster › Leads with its cards three across (owner: "make the mockups with three columns", after the cards
// went two across). Loads the real game on a day-41 save (seed 11) with four recruits (three cloned from the first with new
// names) and this month's free name, opens Roster › Leads and lays a mockup style over the page. Nothing here is in the game.
//   A  three across in today's panel: a compact card (face and name, then wage and days, then the strip and the line under it)
//   B  three across with Leads taking the side column's width (the numbers and Needs you stay on Crew); the card as it is now
//   C  three across in today's panel: a portrait card (the face large on top, name, the strip, then wage and days along its foot)
// Each at 1440x900 (2x), 1180x760 and a phone on its side (844x390). A phone keeps one column in all three.
// Run: node docs/mockups/2026-12-10-leads-columns/capture.mjs
import { createNewGame } from '../../../src/core/state.js';
import { advanceDay, isBlocked } from '../../../src/core/time.js';
import { sendOff } from '../../../src/core/autorun.js';
import { availability } from '../../../src/core/crew.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';

const out = new URL('.', import.meta.url).pathname;
let state = createNewGame({ seed: 11, startCrew: 'fresh' });
for (let d = 0; d < 40; d++) {
  const free = state.crew.filter((o) => availability(state, o).ok);
  if (state.jobs.length && free.length >= 2) state = sendOff(state, state.jobs[0].id, free.slice(0, 2).map((o) => o.id), 'stealth', 'steady', { callIn: 'never' });
  if (isBlocked(state)) break; state = advanceDay(state); if (isBlocked(state)) break;
}
const s = structuredClone(state);
const base = s.recruits[0];
[['Zara Sharma', 'Relay', 'tech', 26, 850], ['Kwame Osei', 'Lamp', 'medic', 31, 700], ['Mei Tan', 'Fishball', 'driver', 19, 300]].forEach(([name, handle, role, age, wage], i) => {
  const r = structuredClone(base); r.id = `mk-${i}`; r.name = name; r.handle = handle; r.role = role; r.age = age; r.wage = wage; r.expiresDay = s.day + 2 + i * 2;
  s.recruits.push(r);
});

// Shared: the Leads grid three across from 640px wide (a phone keeps one column).
const THREE = `@media (min-width: 640px) { .rx-leadgrid { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; } }`;
const COMPACT = `${THREE}
@media (min-width: 640px) {
  .rx-leadgrid .row.leadrow { grid-template-columns: auto minmax(0, 1fr); grid-template-areas: "face main" "meta meta" "strip strip"; row-gap: 8px; align-content: start; padding: 12px; }
  .rx-leadgrid .leadrow > .face { width: 44px; height: 44px; align-self: start; }
  .rx-leadgrid .leadrow .row__main { line-height: 1.25; }
  .rx-leadgrid .leadrow .row__main strong { display: block; font-size: 1.02rem; }
  .rx-leadgrid .leadrow > .row__meta { display: flex; justify-content: flex-start; gap: 3px; align-items: baseline; text-align: left; padding: 6px 0 0; border-top: 1px solid var(--dsp-hair, #2a282e); color: var(--muted); font-size: 0.86rem; }
  .rx-leadgrid .leadrow > .row__meta strong { color: #e2b257; font-size: 1rem; }
  .rx-leadgrid .leadrow .statstrip { max-width: none; }
  .rx-leadgrid .statstrip__vs { font-size: 0.82rem; line-height: 1.3; }
}`;
const WIDE = `${THREE}
@media (min-width: 640px) {
  .rx--leads .rx-cols { grid-template-columns: minmax(0, 1fr) !important; }
  .rx--leads .rx-side { display: none !important; }
  .rx-leadgrid .leadrow .statstrip { max-width: none; }
}`;
const PORTRAIT = `${THREE}
@media (min-width: 640px) {
  .rx-leadgrid .row.leadrow { grid-template-columns: minmax(0, 1fr); grid-template-areas: "face" "main" "strip" "meta"; justify-items: center; text-align: center; row-gap: 10px; align-content: start; padding: 16px 12px 12px; }
  .rx-leadgrid .leadrow > .face { width: 88px; height: 88px; clip-path: polygon(0 0, calc(100% - 11px) 0, 100% 11px, 100% 100%, 0 100%); }
  .rx-leadgrid .leadrow .row__main { line-height: 1.25; }
  .rx-leadgrid .leadrow .row__main strong { display: block; font-size: 1.08rem; }
  .rx-leadgrid .leadrow__strip { width: 100%; }
  .rx-leadgrid .leadrow .statstrip { max-width: none; text-align: left; }
  .rx-leadgrid .statstrip__vs { display: block; font-size: 0.82rem; line-height: 1.3; margin-top: 6px; }
  .rx-leadgrid .leadrow > .row__meta { width: 100%; display: flex; justify-content: flex-start; gap: 3px; align-items: baseline; text-align: left; padding-top: 8px; border-top: 1px solid var(--dsp-hair, #2a282e); color: var(--muted); font-size: 0.86rem; }
  .rx-leadgrid .leadrow > .row__meta strong { color: #e2b257; font-size: 1rem; }
  .rx-leadgrid .tongcard { flex-direction: column; flex-wrap: nowrap !important; text-align: center; padding: 14px 12px; }
  .rx-leadgrid .tongcard .tongcard__what { flex: none !important; }
  .rx-leadgrid .tongcard .tongcard__go { align-self: stretch; text-align: center !important; }
  .rx-leadgrid .tongcard > .face { width: 72px; height: 72px; }
}`;
// a free name's card in a column: the face and the name, the tag ("Free name ›") on a line of its own at the foot
const NAMECARD = `@media (min-width: 640px) {
  .rx-leadgrid .tongcard { flex-wrap: wrap; align-content: start; }
  .rx-leadgrid .tongcard .tongcard__what { flex: 1 1 0; min-width: 0; }
  .rx-leadgrid .tongcard .tongcard__go { flex: 1 0 100%; text-align: right; padding-top: 6px; border-top: 1px solid var(--dsp-hair, #2a282e); }
  .mk-gap { flex: 1; }
}`;
const LOOKS = [['A-compact', COMPACT + NAMECARD], ['B-wide', WIDE], ['C-portrait', PORTRAIT + NAMECARD]];
const SIZES = [['', 1440, 900, 2], ['-1180', 1180, 760, 1], ['-side', 844, 390, 1]];

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5199', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  for (const [look, css] of LOOKS) {
    for (const [suffix, width, height, dpr] of SIZES) {
      const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: dpr });
      await p.goto('http://localhost:5199/');
      await p.emulateMedia({ reducedMotion: 'reduce' });
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
      await p.reload(); await p.waitForTimeout(800);
      for (let k = 0; k < 3; k++) { const l = p.locator('button[data-action="raid-call"]').filter({ hasText: /later/i }).first(); if (await l.count()) { await l.click(); await p.waitForTimeout(300); } }
      await p.locator('[data-action="nav"][data-id="crew"]').filter({ visible: true }).first().click(); await p.waitForTimeout(300);
      await p.locator('[data-action="crew-tab"][data-id="leads"]').filter({ visible: true }).first().click(); await p.waitForTimeout(300);
      await p.addStyleTag({ content: css });
      // the wage and the days on one line in the compact and portrait cards (the game puts a line break between them)
      if (look !== 'B-wide' && width >= 640) await p.evaluate(() => document.querySelectorAll('.leadrow .row__meta br').forEach((br) => { const g = document.createElement('span'); g.className = 'mk-gap'; br.replaceWith(g); }));
      await p.mouse.move(1, 1); await p.waitForTimeout(200);
      const wide = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
      if (wide) console.log(`${look}${suffix}: scrolls sideways`);
      await p.screenshot({ path: `${out}${look}${suffix}.png` }); await p.close();
    }
  }
} finally { await b.close(); process.kill(-srv.pid); }
console.log('done');
