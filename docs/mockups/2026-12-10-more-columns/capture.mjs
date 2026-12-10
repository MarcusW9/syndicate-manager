// Mockup (2026-12-10): after Leads went three across (owner: "Can you suggest the changes and mockup"). The real game on a day-41
// save (seed 11) with a filled Wall (three fallen, two legends, cloned from the crew) and four recruits; capture.mjs opens a screen
// and lays a mockup style over it. Nothing here is in the game. LOOK=now captures the screens as they are.
//   wall-*    Roster › Wall: the fallen and the legends as cards in columns
//   tongs-*   City › Tongs' Free names and New on the street
//   card-*    the compact lead card's name lines (the role and age wrapping at 1180)
// Run: node docs/mockups/2026-12-10-more-columns/capture.mjs [only-this-prefix]
import { createNewGame } from '../../../src/core/state.js';
import { advanceDay, isBlocked } from '../../../src/core/time.js';
import { sendOff } from '../../../src/core/autorun.js';
import { availability } from '../../../src/core/crew.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { LOOKS, PAGE_FNS } from './looks.mjs';

const out = new URL('.', import.meta.url).pathname;
const only = process.argv[2] ?? '';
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
// the Wall: three fallen and two legends, from the crew's own records (new ids and names, so new faces)
const rec = (op) => ({ jobs: 14, activeWeeks: 9 });
[['Ana Ruiz', 'Brass', 'Died on a job in the Docks', 12], ['Kofi Mensah', 'Static', 'Shot holding the hall in Old Town', 27], ['Dev Rao', 'Ledger', 'Died on an expedition in the Night Market', 36]].forEach(([name, handle, cause, day], i) => {
  const op = s.crew[i % s.crew.length];
  s.memorial.push({ id: `mf-${i}`, name, handle, role: op.role, color: op.color, age: 24 + i * 5, marks: [], day, cause, record: rec(op), legend: i === 1 });
});
s.hall = [['Lin Yao', 'Thimble', 'Kept the Docks quiet for a season and walked away whole.'], ['Rosa Chen', 'Pilot', 'Never lost a car, never lost a passenger.']].map(([name, handle, epitaph], i) => {
  const op = s.crew[(i + 2) % s.crew.length];
  return { id: `mh-${i}`, name, handle, role: op.role, color: op.color, day: 30 + i * 5, legend: i === 0, epitaph, record: rec(op), highlights: [i ? 'Drove the Harbour run in under four minutes.' : 'Took the Golden Mile vault with nobody hurt.'] };
});

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5201', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const go = async (p, steps) => { for (const sel of steps) { await p.locator(sel).filter({ visible: true }).first().click(); await p.waitForTimeout(300); } };
const SCREENS = {
  wall: ['[data-action="nav"][data-id="crew"]', '[data-action="crew-tab"][data-id="wall"]'],
  tongs: ['[data-action="nav"][data-id="city"]', '[data-action="city-tab"][data-id="tongs"]'],
  card: ['[data-action="nav"][data-id="crew"]', '[data-action="crew-tab"][data-id="leads"]'],
};
const SIZES = [['', 1440, 900, 2], ['-1180', 1180, 760, 1], ['-phone', 390, 844, 1]];
try {
  for (const [name, screen, css, scrollTo, dom] of LOOKS) {
    if (!name.startsWith(only)) continue;
    for (const [suffix, width, height, dpr] of SIZES) {
      const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: dpr });
      await p.goto('http://localhost:5201/');
      await p.emulateMedia({ reducedMotion: 'reduce' });
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
      await p.reload(); await p.waitForTimeout(800);
      for (let k = 0; k < 3; k++) { const l = p.locator('button[data-action="raid-call"]').filter({ hasText: /later/i }).first(); if (await l.count()) { await l.click(); await p.waitForTimeout(300); } }
      await go(p, SCREENS[screen]);
      if (dom) { await p.addScriptTag({ content: PAGE_FNS }); await p.evaluate(dom); }
      if (css) await p.addStyleTag({ content: css });
      if (scrollTo) await p.evaluate((sel) => { const el = [...document.querySelectorAll('h2')].find((h) => h.textContent.trim() === sel); el?.scrollIntoView({ block: 'start' }); }, scrollTo);
      await p.mouse.move(1, 1); await p.waitForTimeout(200);
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) console.log(`${name}${suffix}: scrolls sideways`);
      await p.screenshot({ path: `${out}${name}${suffix}.png`, fullPage: suffix === '-phone' }); await p.close();
    }
  }
} finally { await b.close(); process.kill(-srv.pid); }
console.log('done');
