// Mockup (2026-12-22): Roster with portraits on lighter grounds, nobody dimmed, and no side column. Drawn by the real game with small
// swaps to src/ui/art.js and src/ui/crew.js as the page loads (nothing in src/ changes).
//   now = the game as it is; a, b = flat grounds, softer and brighter (round 1);
//   c, d, e = neon light on the dark ground (round 2): a glow, two neons, the city. At 1210x834 (the owner's iPad) and 390 wide.
//   node docs/mockups/2026-12-22-roster-faces/build.mjs
import { createNewGame } from '../../../src/core/state.js';
import { makeItem } from '../../../src/core/gear.js';
import { levelUpOpen } from '../../../src/core/levelup.js';
import { ART, faceOf, portrait } from '../../../src/ui/art.js';
import { swapGround, swapNeon } from './backdrops.mjs';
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
s.raids = []; s.inbox = [];

// --- The proposed screen -----------------------------------------------------------------------------------------------------
const once = (src, from, to) => { if (src.split(from).length !== 2) throw new Error(`crew.js: not found once: ${from.slice(0, 60)}`); return src.replace(from, to); };
function swapCrew(src) {
  // the level-up arrow leaves the face and sits after the name
  src = once(src, '${rowFace(op)}', '${face(op)}');
  src = once(src, '<span class="rx-name">${esc(op.handle)}</span><span class="rx-sub">', '<span class="mk-name"><span class="rx-name">${esc(op.handle)}</span>${levelUpOpen(op) ? `<span class="lvltab" role="img" aria-label="Level up waiting">${LEVELUP_CHEVRON}</span>` : ""}</span><span class="rx-sub">');
  // every stat in its own column where the panel is wide enough; the best three otherwise, as now
  src = once(src, '${rxStats(op)}', '${rxStats(op)}<span class="rx-stats mk-all">${ROLL_STATS.map((k) => { const v = ratedStat(op, k); const m = k === primaryStat(op); return `<span class="rx-stat ${m ? "is-main" : ""}"><b class="${m ? "" : `is-${statBand(v)}`}">${v}</b></span>`; }).join("")}</span>');
  src = once(src, '<span>Stats</span>', '<span class="mk-three">Stats</span><span class="mk-heads">${ROLL_STATS.map((k) => `<span>${statGlyph(k)}${statShort(k)}</span>`).join("")}</span>');
  // no side column: wages join the line at the top
  src = once(src, '${rosterSide(order, cap, free)}', '${tab === "roster" ? "" : rosterSide(order, cap, free)}');
  return once(src, '<b>${state.crew.length}/${cap}</b> beds</p>', '<b>${state.crew.length}/${cap}</b> beds · <b>${esc(money(state.crew.reduce((n, o) => n + (o.wage ?? 0), 0)))}</b>/wk</p>');
}
const CSS = `
.rx--roster .jx-cols { grid-template-columns: minmax(0, 1fr) !important; }
.rx-row.is-out .face { opacity: 1 !important; }
.mk-name { display: flex; align-items: center; gap: 8px; min-width: 0; }
.rx-row .mk-name .lvltab { position: static; flex: none; width: 20px; height: 20px; }
.mk-all, .mk-heads { display: none; }
@container (min-width: 900px) {
  .rx-th, .rx-row { grid-template-columns: 52px minmax(170px, 1fr) 140px 92px 392px; gap: 16px; }
  .rx-th span:last-child, .rx-row > .rx-end { display: none; }
  .rx-th .mk-heads > span:last-child { display: flex; }
  .rx-row > .rx-stats:not(.mk-all), .mk-three { display: none !important; }
  .mk-all, .mk-heads { display: grid; grid-template-columns: repeat(7, 1fr); }
  .mk-all .rx-stat { min-width: 0; justify-items: center; padding: 6px 0; } .mk-all .rx-stat b { font-size: 1.12rem; }
  .mk-heads > span { display: flex; justify-content: center; align-items: center; gap: 4px; letter-spacing: .08em; text-align: center; } .mk-heads svg { width: 12px; height: 12px; }
}
@container (min-width: 1040px) { /* the menu folded, or a desktop: Wage too */
  .rx-th, .rx-row { grid-template-columns: 52px minmax(170px, 1fr) 140px 92px 392px 76px; }
  .rx-th > span:last-child { display: block; } .rx-row > .rx-end { display: grid; }
}
`;

const PORT = 5197;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(PORT), '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const br = await chromium.launch();
try {
  const draw = async (tag, vp, mode, { slim = true } = {}) => {
    const p = await br.newPage({ viewport: vp, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => { throw e; });
    if (mode !== 'now') {
      const swap = (glob, fn) => p.route(glob, async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: fn(await res.text()) }); });
      await swap(/\/src\/ui\/art\.js/, (t) => ('ab'.includes(mode) ? swapGround : swapNeon)(t, mode)); await swap(/\/src\/ui\/crew\.js/, swapCrew);
    }
    await p.goto(`http://localhost:${PORT}/`); await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
    await p.reload(); await p.waitForTimeout(900);
    if (mode !== 'now') await p.addStyleTag({ content: CSS });
    if (slim && await p.locator('[data-action="nav-fold"]').filter({ visible: true }).count()) await p.locator('[data-action="nav-fold"]').filter({ visible: true }).click(); // the owner keeps the menu folded
    await p.locator('[data-action="nav"][data-id="crew"]').filter({ visible: true }).first().click();
    await p.waitForSelector('.rx-row'); await p.waitForTimeout(400);
    const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (wide > 0) throw new Error(`${tag} ${mode}: ${wide}px too wide: ${await p.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1).slice(0, 5).map((e) => e.className?.baseVal ?? e.className).join(' / '))}`);
    await p.screenshot({ path: `${here}shots/${tag}-${mode}.png` });
    console.log(tag, mode, 'rows', await p.locator('.rx-row').count());
    await p.close();
  };
  const IPAD = { width: 1210, height: 834 };
  await draw('ipad', IPAD, 'now'); // the first load warms vite; the rest go three at a time
  const rest = [['ipad', IPAD, 'a'], ['ipad', IPAD, 'b'], ...['c', 'd', 'e'].map((m) => ['ipad', IPAD, m]), ...['now', 'a', 'b', 'c', 'd', 'e'].map((m) => ['phone', { width: 390, height: 844 }, m]),
    ['landscape', { width: 844, height: 390 }, 'a'], ['menu-open', IPAD, 'a', { slim: false }]]; // the last two are checks: a phone on its side, the menu open
  await Promise.all([0, 1, 2].map(async (k) => { for (let n = k; n < rest.length; n += 3) await draw(...rest[n]); }));
  const CAPS = { now: 'Now', a: 'A · Softer', b: 'B · Brighter', c: 'C · Neon glow', d: 'D · Two neons', e: 'E · City' };
  const sheet = async (name, modes, cell) => {
    const p = await br.newPage({ viewport: { width: 1200, height: 600 }, deviceScaleFactor: 2 });
    await p.setContent(`<style>body{margin:0;padding:24px;background:#050608;color:#e8e4e6;font:600 18px system-ui;display:inline-flex;gap:24px}figure{margin:0}figcaption{margin:0 0 10px}div{overflow:hidden}img{display:block}</style>${modes.map((m) => `<figure><figcaption>${CAPS[m]}</figcaption>${cell(m)}</figure>`).join('')}`);
    await p.locator('body').screenshot({ path: `${here}${name}.png` });
    await p.close();
  };
  const img = (f, st, w) => `<div style="${st}"><img style="${w}" src="data:image/png;base64,${readFileSync(`${here}shots/${f}.png`).toString('base64')}"></div>`;
  await sheet('sheet-phone', ['now', 'a', 'b'], (m) => img(`phone-${m}`, '', 'width:390px'));
  await sheet('sheet-phone-2', ['now', 'c', 'd', 'e'], (m) => img(`phone-${m}`, '', 'width:390px'));
  await sheet('sheet-faces-2', ['now', 'c', 'd', 'e'], (m) => img(`ipad-${m}`, 'width:270px;height:545px', `width:1210px;margin:-${m === 'now' ? 256 : 225}px 0 0 -95px`)); // the first eight runners, close up
} finally { await br.close(); process.kill(-srv.pid); }
