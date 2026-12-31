// Capture (2026-12-31, the big fight aboard the Lucky Tide; data/tideDeck.js, ui/tiltTide.js): the message that asks for help and where its button goes,
// the call on the open deck, the fight on the map ("Go in and watch"), and the same fight left to them, seen from the side, on a phone
// (390x844), on its side (844x390) and on a wide screen. Says so if a page throws, scrolls sideways or a button is under 44px.
// Run: node scripts/capture-tide-deck.mjs <out dir> [phone|side|wide]
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition, expeditionById } from '../src/core/expeditions.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out, only] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
let asked = createNewGame({ seed: 7, startCrew: 'fresh' }); asked.siltProgress = 'open'; asked = advanceDay(asked); // the message is in
let call = null;
for (let seed = 1; seed < 40 && !call; seed++) {
  const start = createNewGame({ seed, startCrew: 'fresh' }); start.siltProgress = 'open';
  for (const o of start.crew) for (const k in o.stats) o.stats[k] = Math.min(99, o.stats[k] + 4);
  let s = sendExpedition(start, { goal: 'cash', district: 'silt', place: 'luckyTide', crewIds: start.crew.slice(0, 3).map((o) => o.id) });
  while (expeditionById(s, 'x1') && !expeditionById(s, 'x1').waiting) s = advanceDay(s);
  if (expeditionById(s, 'x1')) call = s;
}
const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 3000));
const b = await chromium.launch(); let bad = 0;
try {
  for (const [viewport, name] of [[{ width: 390, height: 844 }, 'phone'], [{ width: 844, height: 390 }, 'side'], [{ width: 1280, height: 800 }, 'wide']]) {
    if (only && only !== name) continue;
    const open = async (s) => {
      const c = await b.newContext({ viewport, deviceScaleFactor: name === 'wide' ? 1 : 2, hasTouch: true }), p = await c.newPage();
      p.on('pageerror', (e) => { bad += 1; console.log('page error:', name, e.message); });
      await p.goto('http://localhost:5198/');
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
      await p.reload(); await p.waitForTimeout(700); return p;
    };
    const tap = (p, q) => p.evaluate((x) => { const e = document.querySelector(x); if (!e) throw new Error(`nothing to tap: ${x}`); e.click(); }, q);
    const shot = async (p, what) => { if (/map|call/.test(what)) await p.evaluate(() => document.querySelector('.siteplan, .jny')?.scrollIntoView({ block: 'center' })); return p.screenshot({ path: `${out}/${what}-${name}.png` }); };
    const check = async (p, what) => { const w = await p.evaluate(() => [document.documentElement.scrollWidth > innerWidth ? 'scrolls sideways' : '', ...[...document.querySelectorAll('main button')].filter((x) => x.offsetParent && x.getBoundingClientRect().height < 43.5).map((x) => `small: ${x.textContent.trim().slice(0, 40)}`)].filter(Boolean)); if (w.length) { bad += 1; console.log(name, what, w.join(', ')); } };
    const mail = async () => {
      const p = await open(asked); await tap(p, '[data-action="nav"][data-id="inbox"]'); await p.waitForTimeout(250);
      await tap(p, `[data-id="${asked.inbox.find((m) => m.kind === 'ship').id}"]`); await p.waitForTimeout(400); await shot(p, '1-message'); await check(p, 'message');
      await tap(p, '[data-action="exp-ship"]'); await p.waitForTimeout(500); await shot(p, '2-plan'); await check(p, 'plan'); await p.context().close();
    };
    const journey = async (p) => { for (const q of ['[data-action="nav"][data-id="jobs"]', '[data-action="jobs-tab"][data-id="expeditions"]', '[data-action="journey-open"]']) { await tap(p, q); await p.waitForTimeout(250); } await p.waitForSelector('.nz.is-in', { timeout: 60000 }); await tap(p, '.nz__skip'); await p.waitForTimeout(1500); };
    const map = async () => {
      const p = await open(call); await journey(p); await shot(p, '3-call');
      await tap(p, '[data-action="decide"][data-option="fight"]'); await p.waitForTimeout(3500); await shot(p, '4-map'); await check(p, 'map');
      for (const i of [5, 6]) { await p.waitForTimeout(6000); await shot(p, `${i}-map`); } await p.context().close();
    };
    const side = async () => { const p = await open(call); await journey(p); await tap(p, '[data-action="decide"][data-option="auto"]'); for (const i of [7, 8]) { await p.waitForTimeout(4000); await shot(p, `${i}-side`); } await p.context().close(); };
    const done = await Promise.allSettled([mail(), map(), side()]);
    for (const d of done) if (d.status === 'rejected') { bad += 1; console.log(name, d.reason.message); }
  }
} finally { await b.close(); process.kill(-srv.pid); }
console.log(bad ? `${bad} to look at` : 'All sizes fine');
