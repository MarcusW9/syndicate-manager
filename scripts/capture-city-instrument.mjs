// Capture (2026-12-04, City as an instrument, ui/city.js): City › Map with crews out, a job calling and work on the board;
// the map with a district picked; Districts; a district's page; Tongs; the Book. At phone (390x844), landscape phone
// (844x390) and desktop (1440x900). Builds the state with the game's own core and loads it into the page.
// Run: node scripts/capture-city-instrument.mjs <out dir> [phone,landscape,desktop]
import { createNewGame } from '../src/core/state.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { sendOff } from '../src/core/autorun.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition } from '../src/core/expeditions.js';
import { sendOnSideTask } from '../src/core/sidetasks.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out, only = 'phone,landscape,desktop'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });

let s = createNewGame({ seed: 3, startCrew: 'fresh' });
s.crew.push(...structuredClone(s.crew).map((o, i) => ({ ...o, id: `${o.id}-b`, handle: `${o.handle}${i}` })));
s.jobs = [];
addOffer(s, 'clinic');
s = sendOff(s, s.jobs[0].id, s.crew.slice(0, templateById('clinic').crewSize).map((o) => o.id), 'stealth', 'steady', { callIn: 'every' });
const free = () => s.crew.filter((o) => !o.condition.awayUntil || o.condition.awayUntil <= s.day).map((o) => o.id);
s = sendExpedition(s, { goal: 'weapon', district: 'nightMarket', crewIds: free().slice(0, 2) });
if ((s.sideBoard ?? [])[0]) s = sendOnSideTask(s, s.sideBoard[0], free().slice(0, 1));
for (let i = 0; i < 3; i++) {
  s = advanceDay(s);
  if (s.inbox.some((m) => m.kind === 'callin' && !m.resolved)) break;
}

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5193', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const sizes = { phone: [390, 844], landscape: [844, 390], tablet: [820, 1180], tabletwide: [1180, 820], desktop: [1440, 900] };
try {
  for (const name of only.split(',')) {
    const [w, h] = sizes[name];
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.goto('http://localhost:5193/');
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
    await p.reload(); await p.waitForTimeout(500);
    const click = async (sel) => { await p.locator(sel).filter({ visible: true }).first().click(); await p.waitForTimeout(700); };
    const shot = async (file, full = true) => p.screenshot({ path: `${out}/${name}-${file}.png`, fullPage: full });
    await click('[data-action="nav"][data-id="city"]');
    await shot('1-map');
    await click('.cm-label[data-id="oldTown"]');
    await shot('2-map-picked', false);
    await click('.mapframe__out');
    await click('[data-action="city-tab"][data-id="districts"]');
    await shot('3-districts');
    await click('[data-action="district-open"][data-id="oldTown"]');
    await shot('4-district-page');
    await click('[data-action="back"]');
    await click('[data-action="city-tab"][data-id="tongs"]');
    await shot('5-tongs', false);
    await click('[data-action="book"]');
    await shot('6-book', false);
    await p.close();
  }
} finally {
  await b.close();
  process.kill(-srv.pid);
}
