// Mockup (2026-12-22): Today and Tong with one main thing a screen, red only for what needs an answer, bigger small labels and the
// home district's picture. Drawn by the real game with the swaps in proposal.mjs (nothing in src/ changes).
//   now / new, at 1210x834 (the owner's iPad) and 390 wide: Today on a quiet day and with a raid coming, Tong's three tabs.
//   node docs/mockups/2026-12-22-today-tong/build.mjs   (--new redraws only the new ones)
import { createNewGame } from '../../../src/core/state.js';
import { makeItem } from '../../../src/core/gear.js';
import { levelUpOpen } from '../../../src/core/levelup.js';
import { ART, faceOf, portrait } from '../../../src/ui/art.js';
import { followHome } from '../../../src/core/raids.js';
import { swapToday, swapTong, CSS } from './proposal.mjs';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';

const here = new URL('.', import.meta.url).pathname;
const root = new URL('../../../', import.meta.url).pathname;
mkdirSync(`${here}shots`, { recursive: true });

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
s.inbox = [news('n1', 'rumour', 'The Red Lantern is hiring', 'Two of their runners walked last week.', s.day, false), news('n2', 'finance', 'Side work paid', 'Ledger and Anvil brought in ¥1,050.'), news('n3', 'crew', 'Padlock is on the mend', 'Ten more days in bed, the medic says.', s.day - 1)];
for (const [t, tier] of [['vest', 'verified'], ['medkit', 'standard'], ['picks', 'standard']]) { const it = makeItem(s, t, tier); it.uid ??= `mock-${t}`; if (t === 'vest') it.unseen = true; s.stash = [...(s.stash ?? []), it]; }
const quiet = structuredClone(s);
followHome(s, 'nightMarket', undefined, 'bad');
const busy = s;

const PORT = 5197;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(PORT), '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const br = await chromium.launch();
try {
  const draw = async (tag, vp, mode, screen) => {
    const p = await br.newPage({ viewport: vp, deviceScaleFactor: 2 });
    p.setDefaultTimeout(10000); p.on('pageerror', (e) => console.log('page error', e.message.slice(0, 300)));
    if (mode === 'new') for (const [re, fn] of [[/\/src\/ui\/dispatch\.js/, swapToday], [/\/src\/ui\/hallscreens\.js/, swapTong]]) await p.route(re, async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: fn(await res.text()) }); });
    await p.goto(`http://localhost:${PORT}/`); await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-pref-nav-slim', '1'); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, screen === 'quiet' ? quiet : busy);
    await p.reload(); await p.waitForTimeout(900);
    if (mode === 'new') await p.addStyleTag({ content: CSS });
    const go = async (x) => { await p.locator(x).filter({ visible: true }).first().click(); await p.waitForTimeout(350); };
    if (['halls', 'armoury', 'office'].includes(screen)) { await go('[data-action="nav"][data-id="tong"]'); await go(`[data-action="tong-tab"][data-id="${screen}"]`); }
    else if (mode === 'new') await p.evaluate(() => document.body.classList.add('has-mk'));
    await p.waitForTimeout(300);
    const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await p.screenshot({ path: `${here}shots/${tag}-${screen}-${mode}.png` });
    if (screen === 'halls') { // and the whole page, as tall as it runs
      const h = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewportSize({ width: vp.width, height: Math.max(vp.height, h) }); await p.waitForTimeout(200);
      await p.screenshot({ path: `${here}shots/${tag}-${screen}-${mode}-whole.png` });
    }
    console.log(tag, screen, mode, wide > 0 ? `TOO WIDE by ${wide}` : 'ok');
    await p.close();
  };
  const I = { width: 1210, height: 834 }, P = { width: 390, height: 844 };
  if (!process.argv.includes('--new')) await draw('ipad', I, 'now', 'quiet'); // the first load warms vite; the rest go three at a time
  const rest = ['quiet', 'busy', 'halls', 'armoury', 'office'].flatMap((x) => ['now', 'new'].flatMap((m) => [['ipad', I, m, x], ['phone', P, m, x]])).filter(([t, , m, x]) => !(t === 'ipad' && m === 'now' && x === 'quiet') && (m === 'new' || !process.argv.includes('--new')));
  await Promise.all([0, 1, 2].map(async (k) => { for (let n = k; n < rest.length; n += 3) await draw(...rest[n]).catch((e) => console.log('FAIL', rest[n][0], rest[n][2], rest[n][3], e.message.slice(0, 200))); }));
  const cell = (f, w, cap) => `<figure><figcaption>${cap}</figcaption><img style="width:${w}px" src="data:image/png;base64,${readFileSync(`${here}shots/${f}.png`).toString('base64')}"></figure>`;
  const sheet = async (name, cells) => {
    const p = await br.newPage({ viewport: { width: 2500, height: 900 }, deviceScaleFactor: 1.5 });
    await p.setContent(`<style>html{background:#050608}body{margin:0;padding:24px;color:#e8e4e6;font:600 22px system-ui;display:inline-flex;gap:24px}figure{margin:0}figcaption{margin:0 0 10px}img{display:block}</style>${cells.join('')}`);
    await p.locator('body').screenshot({ path: `${here}${name}.png` }); await p.close();
  };
  for (const [x, t] of [['quiet', 'Today, a quiet day'], ['busy', 'Today, a raid coming'], ['halls', 'Tong']]) await sheet(`sheet-ipad-${x}`, [cell(`ipad-${x}-now`, 900, `${t} · Now`), cell(`ipad-${x}-new`, 900, `${t} · New`)]);
  await sheet('sheet-phone', [['quiet', 'Today, a quiet day'], ['busy', 'Today, a raid coming'], ['halls', 'Tong']].flatMap(([x, t]) => [cell(`phone-${x}-now`, 390, `${t} · Now`), cell(`phone-${x}-new`, 390, `${t} · New`)]));
} finally { await br.close(); process.kill(-srv.pid); }
