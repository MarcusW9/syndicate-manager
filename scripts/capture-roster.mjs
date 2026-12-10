// Capture (2026-12-09, Roster › Crew in the instrument look, B of docs/mockups/2026-12-02-roster/): the day-15 save (seed 11) with
// four more runners cloned in (one tired, one away, one with a level-up waiting, one low on morale). The list with the first runner's
// card, another runner picked with a stat box tapped open, the filter on Away or hurt, Leads and Wall on a wide screen; 1180x760;
// phones at 390 and 360 (full page); a phone on its side. Checks the text for unfilled slots, every button for a 44px tap target,
// sideways scroll, and that wide screens fit one screen.
// Run: node scripts/capture-roster.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { advanceDay, isBlocked } from '../src/core/time.js';
import { sendOff } from '../src/core/autorun.js';
import { availability } from '../src/core/crew.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

let state = createNewGame({ seed: 11, startCrew: 'fresh' });
for (let d = 0; d < 14; d++) {
  const free = state.crew.filter((o) => availability(state, o).ok);
  if (d < 10 && state.jobs.length && free.length >= 2) state = sendOff(state, state.jobs[0].id, free.slice(0, 2).map((o) => o.id), 'stealth', 'steady', { callIn: 'never' });
  if (isBlocked(state)) break; state = advanceDay(state); if (isBlocked(state)) break;
}
// A bigger roster: four more runners cloned from ours with new names (their faces come from id and name), one tired, one away,
// one with a level-up waiting.
const busy = structuredClone(state);
busy.rosterCap = Math.max(busy.rosterCap ?? 8, 12);
[['Ana Ruiz', 'Brass', 0], ['Kofi Mensah', 'Static', 1], ['Lin Yao', 'Thimble', 2], ['Dev Rao', 'Ledger', 3]].forEach(([name, handle, i]) => {
  const op = structuredClone(busy.crew[i % busy.crew.length]);
  op.id = `mk-${handle.toLowerCase()}`; op.name = name; op.handle = handle; op.age = 22 + i * 4;
  if (i === 0) op.condition.fatigue = 72;
  if (i === 1) op.condition.awayUntil = busy.day + 2;
  if (i === 2) op.levelUp = { at: busy.day };
  if (i === 3) op.condition.morale = 38;
  busy.crew.push(op);
});

const [outArg] = process.argv.slice(2);
const out = `${outArg ?? 'docs/screenshots/roster'}/`.replace(/\/+$/, '/');
mkdirSync(out, { recursive: true });
const root = new URL('../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5197', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const problems = [];
const vis = (p, sel) => p.locator(sel).filter({ visible: true }).first();
try {
  const shot = async (vp, name, steps = [], full = false) => {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
    await p.goto('http://localhost:5197/');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, busy);
    await p.reload(); await p.waitForTimeout(800);
    await vis(p, '[data-action="nav"][data-id="crew"]').click(); await p.waitForTimeout(300);
    for (const sel of steps) { await vis(p, sel).click(); await p.waitForTimeout(300); }
    await p.mouse.move(1, 1);
    const text = await p.evaluate(() => document.querySelector('.rx')?.innerText ?? '');
    if (!text) problems.push(`${name}: no roster`);
    if (/undefined|NaN|\[object|\{\w+\}/.test(text)) problems.push(`${name}: an unfilled slot`);
    const short = await p.evaluate(() => [...document.querySelectorAll('.rx button')].filter((el) => el.offsetParent && el.getBoundingClientRect().height < 43.5 && !el.classList.contains('infobtn')).map((el) => `${el.textContent.trim().slice(0, 24)} ${Math.round(el.getBoundingClientRect().height)}px`));
    if (short.length) problems.push(`${name}: short tap targets: ${short.join(', ')}`);
    if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) problems.push(`${name}: the page scrolls sideways`);
    if (vp.width >= 1100) {
      const over = await p.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - window.innerHeight);
      if (over > 1) problems.push(`${name}: runs ${over}px past one screen`);
    }
    await p.screenshot({ path: `${out}${name}.png`, fullPage: full }); await p.close();
  };
  const desk = { width: 1440, height: 900 };
  await shot(desk, '65-01-desktop-list');
  await shot(desk, '65-02-desktop-pick', ['.rx-row:has-text("Static")', '.rx-card .statstrip__cell']);
  await shot(desk, '65-03-desktop-away-or-hurt', ['[data-action="crew-filter"][data-id="out"]']);
  await shot(desk, '65-04-desktop-leads', ['[data-action="crew-tab"][data-id="leads"]']);
  await shot(desk, '65-05-desktop-wall', ['[data-action="crew-tab"][data-id="wall"]']);
  await shot({ width: 1180, height: 760 }, '65-06-small-desk');
  await shot({ width: 390, height: 844 }, '65-11-phone', [], true);
  await shot({ width: 360, height: 780 }, '65-12-phone-360', [], true);
  await shot({ width: 844, height: 390 }, '65-21-landscape');
} finally { await b.close(); process.kill(-srv.pid); }
console.log(problems.length ? problems.join('\n') : 'no problems');
