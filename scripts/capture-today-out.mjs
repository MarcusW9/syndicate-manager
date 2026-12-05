// Capture (2026-12-04, Today's crews out as rows, quiet days as filler, the report's days out as a rail):
// Today with a job calling in, an expedition and side work out (ui/dispatch.js outPanel), one row opened; then a
// finished expedition's report and a hands-off job's report with the rail (ui/messages.js renderDaysOut); at phone
// width, phone landscape and a desktop. Builds the state with the game's own core and loads it into the page.
// Run: node scripts/capture-today-out.mjs <out dir> [prefix]
import { createNewGame } from '../src/core/state.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { sendOff } from '../src/core/autorun.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition, expeditionsOut } from '../src/core/expeditions.js';
import { sendOnSideTask } from '../src/core/sidetasks.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out, prefix = ''] = process.argv.slice(2);
mkdirSync(out, { recursive: true });

function crewOut(seed) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.crew.push(...structuredClone(s.crew).map((o, i) => ({ ...o, id: `${o.id}-b`, handle: `${o.handle}${i}` })));
  s.jobs = [];
  addOffer(s, 'clinic');
  s = sendOff(s, s.jobs[0].id, s.crew.slice(0, templateById('clinic').crewSize).map((o) => o.id), 'stealth', 'steady', { callIn: 'every' });
  const free = () => s.crew.filter((o) => !o.condition.awayUntil || o.condition.awayUntil <= s.day).map((o) => o.id);
  s = sendExpedition(s, { goal: 'weapon', district: 'nightMarket', crewIds: free().slice(0, 2) });
  if ((s.sideBoard ?? [])[0]) s = sendOnSideTask(s, s.sideBoard[0], free().slice(0, 1));
  return s;
}

// Today: a few days in, a call waiting.
let today = crewOut(3);
for (let i = 0; i < 3; i++) {
  today = advanceDay(today);
  if (today.inbox.some((m) => m.kind === 'callin' && !m.resolved)) break;
}
const tripId = expeditionsOut(today)[0]?.id;

// A finished trip with a quiet day in its report: the first seed that has one.
let done = null;
for (let seed = 1; seed < 60 && !done; seed++) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s = sendExpedition(s, { goal: 'weapon', district: 'nightMarket', crewIds: s.crew.slice(0, 2).map((o) => o.id) });
  for (let i = 0; i < 9 && !s.inbox.some((m) => m.timeline?.expedition); i++) {
    s = advanceDay(s);
    for (const m of s.inbox) if (m.blocking && !m.resolved && m.kind !== 'expedition') m.blocking = false;
  }
  const rep = s.inbox.find((m) => m.timeline?.expedition);
  if (rep?.timeline.days.some((d) => d.mark === 'quiet')) {
    // Only the trip's report waits, so it is the one row to open.
    s.inbox = s.inbox.filter((m) => m === rep || m.type === 'report').map((m) => (m === rep ? m : { ...m, read: true }));
    done = { s, id: rep.id };
  }
}
if (!done) throw new Error('no trip report with a quiet day');

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5192', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const load = async (p, s) => {
  await p.goto('http://localhost:5192/');
  await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
  await p.reload(); await p.waitForTimeout(600);
};
const shot = (p, name, opts = {}) => p.screenshot({ path: `${out}/${prefix}${name}.png`, ...opts });
const toPanel = (p) => p.evaluate(() => document.querySelector('.dsp-out')?.scrollIntoView({ block: 'start' }));
const openReport = async (p, id) => {
  await p.locator(`[data-action="read-message"][data-id="${id}"], [data-action="open-message"][data-id="${id}"]`).first().click();
  await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('.advrail')?.closest('.advlog')?.scrollIntoView({ block: 'start' }));
  await p.waitForTimeout(200);
};
try {
  const phone = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await load(phone, today); await toPanel(phone); await phone.waitForTimeout(200);
  await shot(phone, '01-phone-today-out');
  await phone.locator(`.dsp-out [data-action="out-open"][data-id="trip-${tripId}"]`).click(); await phone.waitForTimeout(300);
  await phone.evaluate(() => document.querySelector('.dsp-out .outrow.is-open')?.scrollIntoView({ block: 'start' })); await phone.waitForTimeout(200);
  await shot(phone, '02-phone-today-trip-open');
  await load(phone, done.s); await openReport(phone, done.id);
  await shot(phone, '03-phone-trip-report-rail');

  const land = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
  await load(land, today); await toPanel(land); await land.waitForTimeout(200);
  await shot(land, '04-landscape-today-out');

  const desk = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await load(desk, today);
  await shot(desk, '05-desktop-today-out');
  await load(desk, done.s); await openReport(desk, done.id);
  await shot(desk, '06-desktop-trip-report-rail');
} finally {
  await b.close();
  process.kill(-srv.pid);
}
