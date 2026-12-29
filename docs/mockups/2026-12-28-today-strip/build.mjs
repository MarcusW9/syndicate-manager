// Mockup (2026-12-28): Today without its banner, drawn by the real game with styles and markup swapped as the page loads.
//   node docs/mockups/2026-12-28-today-strip/build.mjs   (on commit 1752184 or before 2026-12-29's change)
import { createNewGame } from '../../../src/core/state.js';
import { makeItem } from '../../../src/core/gear.js';
import { levelUpOpen } from '../../../src/core/levelup.js';
import { ART, faceOf, portrait } from '../../../src/ui/art.js';
import { followHome } from '../../../src/core/raids.js';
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

const st = quiet;
st.day = 230; st.cash = 37490; st.dayStartCash = 37490;
st.crew.forEach((o, i) => { delete o.condition.awayUntil; o.levelUp = null; o.condition.injury = i === 2 ? 'serious' : 'healthy'; o.condition.injuryDays = i === 2 ? 10 : 0; });
st.recruits = [{ ...recruit, id: 'lead1', name: 'Bruiser', handle: 'Bruiser', quality: 'Promising', expiresDay: 234 }];
st.inbox = st.inbox.map((m) => ({ ...m, day: 230 }));
st.inbox.unshift(news('look', 'crew', 'Padlock is back: a better look at Chun-hei Ma', 'Padlock came back with a better look at Chun-hei Ma. It is on their page now.', 230, false));
const BASE = `
.dsp-sky__place { display: none !important; }
.has-mk .dsp-sky { min-height: 0; padding: 0 0 0 16px; gap: 16px; grid-template-columns: auto minmax(0, 1fr); align-content: center; align-items: center; }
.dispatch .dsp-sky .dsp-head { display: grid; gap: 0; }
.dispatch .dsp-sky .dsp-status { font-size: .95rem; color: #ece7ec; white-space: nowrap; }
.dispatch .dsp-sky .dsp-status:has(.is-short) { display: grid; }
.dispatch .dsp-sky .dsp-head__caption { margin: 0; max-width: 190px; text-align: left; font-size: .78rem; }
.dsp-sky .dsp-days { border: 0; border-left: 1px solid #ffffff24; }
.dsp-sky .dsp-day { padding: 11px 0 8px; }
@media (max-width: 699px) { .has-mk .dsp-sky { grid-template-columns: 1fr; gap: 4px; padding: 8px 8px 0; } .dsp-sky .dsp-days { border-left: 0; border-top: 1px solid #ffffff24; } .dsp-sky .dsp-day { padding: 7px 0 6px; } }
`;
const CSS = {
  c: `.dsp-sky { display: none !important; } .mk-soon { display: block; width: 100%; padding: 10px 2px; background: none; border: 0; border-top: 1px solid var(--dsp-hair); color: var(--dsp-amber); font: inherit; font-size: .95rem; text-align: left; min-height: 44px; } .topbar { overflow: visible !important; } .topbar__when { position: relative; } .week__note { text-decoration: underline dotted; text-underline-offset: 3px; } .topbar__when .dsp-billpop { left: 0; right: auto; top: calc(100% + 4px); z-index: 60; min-width: 230px; text-transform: none; letter-spacing: 0; }`,
  now: '',
  a: BASE + `.dsp-sky .dsp-sky__art { display: block; inset: 0; height: auto; } .dsp-sky .dsp-sky__art > * { height: 100%; object-position: 50% 22%; filter: brightness(1.7) saturate(1.2); }
    .dsp-sky::after { bottom: 0; height: auto; background: linear-gradient(90deg, #0a0b0ef5 0%, #0a0b0edb 40%, #0a0b0ed4 100%); }`,
  b: BASE + `.dsp-sky .dsp-sky__art, .dsp-sky::after { display: none; } .dsp-sky { background: #131216; }`,
};
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5197', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 5000));
const br = await chromium.launch();
try {
  for (const [tag, vp] of [['ipad', { width: 1210, height: 834 }], ['phone', { width: 390, height: 844 }]]) for (const mode of ['c']) {
    const p = await br.newPage({ viewport: vp, deviceScaleFactor: 2 }); p.setDefaultTimeout(15000);
    p.on('pageerror', (e) => console.log('page error', e.message.slice(0, 200)));
    await p.route(/\/src\/ui\/app\.js/, async (r) => { const res = await r.fetch(); const t = await res.text(); if (!/const own = /.test(t)) throw new Error('no own'); await r.fulfill({ response: res, body: t.replace(/const own = [^;]+;/, 'const own = false;') }); });
    await p.goto('http://localhost:5197/'); await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-pref-nav-slim', '1'); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st);
    await p.reload(); await p.waitForSelector('.dsp-sky'); await p.waitForTimeout(1200);
    if (CSS[mode]) await p.addStyleTag({ content: CSS[mode] });
    await p.evaluate(() => document.body.classList.add('has-mk'));
    for (const v of ['quiet', 'bill', 'open']) {
      if (v === 'open') { await p.evaluate(() => { const b = document.querySelector('.dsp-sky .dsp-day__bills'); if (b?.getAttribute('aria-expanded') === 'true') b.click(); }); await p.locator('[data-action="open-message"]').filter({ visible: true }).first().click(); }
      if (v === 'bill') await p.evaluate(() => document.querySelector('.dsp-day__bills').click());
      if (v === 'open') await p.evaluate(() => { if (document.querySelector('.dsp-billpop')) throw new Error('bill still open'); });
      await p.evaluate(() => { const h = document.querySelector('.dsp-needs__head'); if (h && !document.querySelector('.mk-soon')) h.insertAdjacentHTML('afterend', '<button class="mk-soon">◆ Bruiser walks on Wednesday ›</button>');
        const t = document.querySelector('.dsp-needs__h'); if (t) t.textContent = 'Nothing urgent';
        const b = document.querySelector('.dsp-sky .dsp-billpop'); if (b) document.querySelector('.topbar__when').append(b);
        const r = document.querySelector('.reader__body'); if (r && !r.querySelector('.reader__key')) {
          r.insertAdjacentHTML('beforeend', '<button class="btn btn--key reader__key">See Chun-hei Ma<span class="btn__arr" aria-hidden="true">›</span></button>');
          document.querySelector('.reader__head .jx-ph__pre').textContent = 'Scouting // ';
          for (const e of r.querySelectorAll('h1, p.body')) e.innerHTML = e.innerHTML.replace('Chun-hei Ma', '<button class="namelink">Chun-hei Ma</button>'); } });
      await p.waitForTimeout(500);
      const m = await p.evaluate(() => ({ sky: Math.round(document.querySelector('.dsp-sky').getBoundingClientRect().height), wide: document.documentElement.scrollWidth - innerWidth }));
      await p.screenshot({ path: `${here}shots/${tag}-${v}-${mode}.jpg`, type: 'jpeg', quality: 88 });
      console.log(tag, v, mode, JSON.stringify(m));
    }
    await p.close();
  }
} finally { await br.close(); process.kill(-srv.pid); }
