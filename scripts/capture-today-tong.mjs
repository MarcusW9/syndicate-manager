// Capture (2026-12-22, one main thing a screen): Today on a quiet day, with a raid, short of the bill, a message open and all news; Tong's
// tabs, a planned raid, an elder on the bill and the rename box, at six sizes. Checks for sideways overflow, buttons under 44px and text
// off the edge. Run: node scripts/capture-today-tong.mjs <out dir> [tablet,phone,...]
import { createNewGame } from '../src/core/state.js';
import { makeItem } from '../src/core/gear.js';
import { levelUpOpen } from '../src/core/levelup.js';
import { ART, faceOf, portrait } from '../src/ui/art.js';
import { takeSeat } from '../src/core/backroom.js';
import { followHome } from '../src/core/raids.js';
import { cardNames } from '../src/core/rivals.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const here = `${process.argv[2] ?? 'docs/screenshots/today-tong'}/`.replace(/\/+$/, '/');
const root = new URL('../', import.meta.url).pathname;
mkdirSync(here, { recursive: true });

// --- A crew like the one in the owner's screenshot: name, handle, role, skin tone, light, then state ---------------------------
const LIGHT = { cyan: '#3de8d8', red: '#ff3d5f', amber: '#f2b544', violet: '#9b8cff' };
const CREW = [
  ['Sunita Singh', 'Salted Fish', 'face', 9, 'violet', { out: 3, lvl: 1 }], ['Vincent Ma', 'Chrome', 'muscle', 4, 'amber', { out: 3, lvl: 1, gun: 1 }],
  ['Bikram Khan', 'Abacus', 'medic', 10, 'amber', { hurt: 10, lvl: 1 }], ['Paolo Bautista', 'Stamp', 'driver', 6, 'red', { fatigue: 30, lvl: 1, gun: 1 }],
  ['Luc Fischer', 'Monorail', 'infiltrator', 1, 'red', { fatigue: 30 }], ['Aisha Sharma', 'Padlock', 'driver', 8, 'cyan', { hurt: 10 }],
  ['Kwame Mensah', 'Chassis', 'muscle', 11, 'violet', { fatigue: 60, morale: 40 }], ['Mei Lam', 'Ledger', 'tech', 2, 'cyan', {}],
  ['Anil Kapoor', 'Tram', 'infiltrator', 7, 'amber', { out: 2 }], ['Somchai Rahman', 'Anvil', 'medic', 5, 'violet', { out: 2 }],
];
let s = createNewGame({ seed: 11, startCrew: 'fresh' });
const pool = [11, 29, 47, 63].flatMap((seed) => structuredClone(createNewGame({ seed, startCrew: 'fresh' }).crew));
const recruit = structuredClone(pool.at(-1));
const used = new Set();
s = structuredClone(s);
s.day = 207; s.cash = 40160; s.dayStartCash = 39110; s.rosterCap = 10; s.halls[0].beds = 10; s.raidCallSeen = true;
s.crew = CREW.map(([name, handle, role, tone, light, st], i) => {
  let id;
  for (let k = 100; !id; k++) { // the same person every run: the first id whose face has this skin and light, with nothing over it
    const o = { id: `r${k}`, name, age: 28 }; const f = faceOf(o);
    if (!used.has(o.id) && ART.skin.indexOf(f.skin) === tone && !f.mask && !f.headwear && !f.monk && !f.visor && portrait(o).includes(`stop-color="${LIGHT[light]}"`)) id = o.id;
  }
  used.add(id);
  const from = pool.find((o) => o.role === role && !o.taken) ?? pool.find((o) => !o.taken); from.taken = true;
  const op = { ...structuredClone(from), id, runnerId: id, name, handle, role, age: 28, wage: 350 + 25 * (i % 5), traits: [], levelUp: null };
  delete op.taken;
  for (const k of Object.keys(op.stats)) op.stats[k] = Math.min(16, op.stats[k] + (i * 3 + k.length) % 4);
  const main = { face: 'social', muscle: 'combat', medic: 'medical', driver: 'piloting', infiltrator: 'stealth', tech: 'tech' }[role]; op.stats[main] = 12 + (i % 4);
  op.condition = { ...op.condition, fatigue: st.fatigue ?? 0, morale: st.morale ?? 95, injury: st.hurt ? 'serious' : 'healthy', injuryDays: st.hurt ?? 0, ...(st.out ? { awayUntil: s.day + st.out } : {}) };
  if (st.lvl) { op.jobsWithCrew = 20; op.levelUp = { day: s.day }; if (!levelUpOpen(op)) throw new Error(`${handle}: no level-up to show`); }
  if (st.gun) op.gear = { ...op.gear, weapon: makeItem(s, 'rifle', 'standard') };
  return op;
});
s.recruits = [{ ...recruit, id: 'lead1', quality: 'Promising', expiresDay: s.day + 5 }];
s.raids = []; s.reputation = 30; s.lastBackupDay = s.day - 1; s.tongName = 'Salt Lantern';
s.halls = [s.halls[0], { ...structuredClone(s.halls[0]), district: 'nightMarket', beds: 4, rent: 500, build: [], openedDay: 150 }];
s.crew.slice(6).forEach((o) => { o.hall = 'nightMarket'; });
s.rent = s.halls.reduce((n, h) => n + h.rent, 0);
s.halls[0].beds = 8; s.rosterCap = 12;
const news = (id, type, subject, body, day = s.day, read = true) => ({ id, type, day, subject, body, read });
s.inbox = [news('n1', 'rumour', 'The Red Lantern is hiring', 'Two of their runners walked last week and nobody on the street will say where they went or who is paying them now', s.day, false), news('n2', 'finance', 'Side work paid', 'Ledger and Anvil brought in ¥1,050.'), news('n3', 'crew', 'Padlock is on the mend', 'Ten more days in bed, the medic says.', s.day - 1), news('n4', 'rumour', 'Quiet on the Docks', 'Nobody has seen a patrol there since Monday.', s.day - 1), news('n5', 'finance', 'Side work paid', 'Tram brought in ¥400.', s.day - 2)];
for (const [t, tier] of [['vest', 'verified'], ['medkit', 'standard'], ['picks', 'standard']]) { const it = makeItem(s, t, tier); it.uid ??= `mock-${t}`; if (t === 'vest') it.unseen = true; s.stash = [...(s.stash ?? []), it]; }
const quiet = structuredClone(s);
followHome(s, 'nightMarket', undefined, 'bad');
const busy = s;
const planned = structuredClone(busy); planned.raids[0].plan = 'hold'; planned.inbox = planned.inbox.filter((m) => m.kind !== 'raid-warning');
let elders = structuredClone(quiet); // short of the bill, an elder seated, a runner ready for a seat, a hall ready to open
elders.crew[7].age = 45; elders.crew[8].age = 45; elders.crew[7].condition.awayUntil = elders.crew[8].condition.awayUntil = null;
elders = structuredClone(takeSeat(elders, elders.crew[7].id, 'medic')); if (!elders.backroom?.seats?.medic) console.log('NO ELDER SEATED');
elders.cash = 2500; elders.reputation = 80;

const PORT = 5197;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(PORT), '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const br = await chromium.launch();
try {
  quiet.recruits = [{ ...quiet.recruits[0], handle: 'Bruiser', expiresDay: quiet.day + 4 }];
  const free = cardNames(quiet)[0]; // someone back from watching a name
  quiet.inbox.unshift({ id: `scout-back-${free.id}-${quiet.day}`, type: 'scouting', day: quiet.day, subject: `Padlock is back: a better look at ${free.name}`, body: `Padlock came back with a better look at ${free.name}. It is on their page now.`, blocking: false, read: false });
  const SAVES = { quiet, busy, planned, elders };
  // name, save, tab ('' is Today), what to tap once there
  const VIEWS = [['today-quiet', 'quiet', ''], ['today-raid', 'busy', ''], ['today-short-bill', 'elders', '', '[data-action="bill-pop"]'], ['today-scouting', 'quiet', '', '[data-id^="scout-back-"]'], ['today-open', 'busy', '', '.dsp-urgent [data-action="open-message"]'], ['today-news', 'quiet', '', '[data-action="desk-news-all"]'],
    ['tong-halls', 'busy', 'halls'], ['tong-elders-bill', 'elders', 'halls', '.ts [data-action="week-bills"]'], ['tong-planned', 'planned', 'halls'], ['tong-armoury', 'quiet', 'armoury'], ['tong-table', 'elders', 'office'], ['tong-rename', 'quiet', 'halls', '[data-action="tong-rename"]']];
  const SIZES = [['tablet', 1210, 834], ['desktop', 1440, 900], ['portrait', 834, 1194], ['landscape', 844, 390], ['phone', 390, 844], ['small', 360, 700]];
  const only = process.argv[3]?.split(',');
  const all = SIZES.filter(([n]) => !only || only.includes(n)).flatMap((z) => VIEWS.map((v) => [z, v]));
  const draw = async ([tag, width, height], [name, save, tab, tap]) => {
    const p = await br.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    p.setDefaultTimeout(8000); p.on('pageerror', (e) => console.log('PAGE ERROR', tag, name, e.message.slice(0, 300)));
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.addInitScript((x) => { localStorage.clear(); localStorage.setItem('syndicate-pref-nav-slim', '1'); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, SAVES[save]);
    await p.goto(`http://localhost:${PORT}/`); await p.waitForSelector('.dispatch');
    const go = async (x) => { await p.locator(x).filter({ visible: true }).first().click(); await p.waitForTimeout(200); };
    if (tab) { await go('[data-action="nav"][data-id="tong"]'); await go(`[data-action="tong-tab"][data-id="${tab}"]`); }
    if (tap) await go(tap);
    await p.waitForTimeout(200);
    const bad = await p.evaluate(() => {
      const wide = document.documentElement.scrollWidth - innerWidth;
      const seen = (e) => { const r = e.getBoundingClientRect(); return r.width && r.height; };
      const low = [...document.querySelectorAll('.topbar__when--btn, .dsp-needs button, .tx--tong button')].filter((e) => seen(e) && !e.classList.contains('infobtn') && e.getBoundingClientRect().height < 43.5).map((e) => `${e.className} ${Math.round(e.getBoundingClientRect().height)}`);
      const cut = [...document.querySelectorAll('.topbar__whenbox *, .tx-hero p, .tx-hero h1, .tx-hero span, .tx-lockrow *, .tx-bill *, .ts *')].filter((e) => seen(e) && !e.closest('[class*="__art"]') && e.getBoundingClientRect().right > innerWidth + 1).map((e) => e.className);
      return [wide > 0 ? `${wide}px too wide` : '', low.length ? `under 44px: ${[...new Set(low)].join('; ')}` : '', cut.length ? `off the edge: ${cut.join('; ')}` : ''].filter(Boolean).join(' | ');
    });
    await p.screenshot({ path: `${here}${tag}-${name}.png` });
    if (bad) console.log(tag, name, bad);
    await p.close();
  };
  await draw(...all[0]); // the first load warms vite
  await Promise.all([0, 1, 2, 3].map(async (k) => { for (let n = 1 + k; n < all.length; n += 4) await draw(...all[n]).catch((e) => console.log('FAIL', all[n][0][0], all[n][1][0], e.message.slice(0, 200))); }));
  console.log(`${all.length} drawn in ${here}`);
} finally { await br.close(); process.kill(-srv.pid); }
