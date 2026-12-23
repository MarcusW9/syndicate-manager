// Mockup (2026-12-22): three cleaner looks for the S to D letters, drawn by changing the real game's pages (nothing in src/ changes).
//   now = the game as it is; a = solid letter on the face; b = the letter in its own column; c = a five-step gauge under the face.
//   Letters on our own runners (Roster) are SAMPLES: the game gives them none today.
//   node docs/mockups/2026-12-22-clean-ranks/build.mjs
import { createNewGame } from '../../../src/core/state.js';
import { weeklyRivals } from '../../../src/core/rivals.js';
import { bandOfCard, cityRanks, scoutGrade } from '../../../src/core/reads.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url)); const root = fileURLToPath(new URL('../../../', import.meta.url));
mkdirSync(`${here}shots`, { recursive: true });

// A game at week 31, with some names on the list scouted and one whole tong's table (the one with the widest spread of letters).
const s = createNewGame({ seed: 1234, startCrew: 'fresh' });
for (let w = 0; w < 30; w++) { s.day = 7 * (w + 1); weeklyRivals(s); }
s.day += 1;
const r = s.rivals;
const scout = (c, level) => { r.scouted[c.id] = { level, day: s.day - 3, band: bandOfCard(c), tongId: c.tongId ?? null }; };
r.cards.forEach((c) => scout(c, 1));
const city = cityRanks(s);
const spread = (t) => new Set(r.cards.filter((c) => c.tongId === t.id).map((c) => scoutGrade(s, c, city))).size;
const tong = r.tongs.filter((t) => t.status === 'active').sort((a, b) => spread(b) - spread(a))[0];
r.scouted = {};
const rank = new Map(r.book.entries.map((e) => [e.runnerId, e.rank]));
for (const c of r.cards) { const n = rank.get(c.runnerId ?? c.id); if (n && n % 3 !== 0) scout(c, 2); if (c.tongId === tong.id) scout(c, 1); }
r.houseRead = { ...(r.houseRead ?? {}), [tong.id]: { level: 2, day: s.day - 3 } }; // so the whole table shows
const top = r.cards.find((c) => rank.get(c.runnerId ?? c.id) === 1);
const slugOf = (n) => n.toLowerCase().replace(/&/g, '').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');

const CSS = `
.mk { --S: #f2d541; --A: #6fb8b0; --B: #c9d2dc; --C: #d08f58; --D: #7f8894; }
.mk-S { --g: var(--S); } .mk-A { --g: var(--A); } .mk-B { --g: var(--B); } .mk-C { --g: var(--C); } .mk-D { --g: var(--D); } .mk-0 { --g: #4a4650; }
.mk .sgl { display: none; }
/* A: solid, on the face */
.mk-face { position: relative; display: block; line-height: 0; flex: none; }
.mk-on { position: absolute; right: 2px; bottom: 1px; font: 700 1.45rem/0.8 var(--display); color: var(--g); -webkit-text-stroke: 4px #0b0c10; paint-order: stroke fill; pointer-events: none; }
.rx-row > .mk-face { grid-area: f; align-self: start; justify-self: start; }
.namehead .mk-on { font-size: 2.6rem; right: 5px; bottom: 4px; }
/* B: a column of its own */
.mk-col { display: grid; place-items: center; width: 28px; flex: none; align-self: stretch; font: 700 1.75rem/1 var(--display); color: var(--g); }
.mk-0.mk-col { font-size: 1.1rem; }
.mk--b .rx-who { grid-template-columns: 28px minmax(0, 1fr); column-gap: 10px; } .mk--b .rx-who .mk-col { grid-row: 1 / 3; }
.mk--b .rrow { gap: 8px; }
/* C: the gauge */
.mk-gauge { display: flex; gap: 2px; width: 100%; margin-top: 4px; } .mk-gauge i { flex: 1; height: 5px; background: #2a2930; } .mk-gauge i.on { background: var(--g); }
.mk-stack { display: block; flex: none; } .mk-stack > .face, .mk-stack > .rx-face { display: block; }
.mk--c .rx-row > .mk-stack { grid-area: f; align-self: start; justify-self: start; width: 44px; }
.mk-tag { margin-left: 8px; font: 700 1.05rem/1 var(--display); color: var(--g); }
/* the readouts on a name's page (B and C) */
.mk-read { display: flex; align-items: baseline; gap: 8px; } .mk-read b { font: 700 1.7rem/1 var(--display); color: var(--g); } .mk-read small { font: 500 .82rem system-ui, sans-serif; letter-spacing: 0; text-transform: none; color: var(--muted); }
.mk-scale { display: grid; grid-template-columns: repeat(5, 1fr); gap: 3px; margin-top: 6px; }
.mk-scale span { padding-top: 5px; border-top: 5px solid #2a2930; font: 700 .85rem/1 var(--display); color: #6b6470; text-align: center; } .mk-scale span.on { border-color: var(--g); } .mk-scale span.is { color: var(--g); font-size: 1.15rem; }
`;
const patch = ({ mode, page }) => {
  const steps = { D: 1, C: 2, B: 3, A: 4, S: 5 }; const words = { S: 'top 5 in 100', A: 'top 20 in 100', B: 'top 45 in 100', C: 'top 75 in 100', D: 'bottom 25 in 100' };
  document.body.classList.add('mk', `mk--${mode}`);
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstChild; };
  const gauge = (g) => `<span class="mk-gauge mk-${g}">${[1, 2, 3, 4, 5].map((n) => `<i class="${n <= (steps[g] ?? 0) ? 'on' : ''}"></i>`).join('')}</span>`;
  const wrap = (node, cls, extra) => { const w = document.createElement('span'); w.className = cls; node.replaceWith(w); w.append(node, el(extra)); return w; };
  const gradeOf = (face) => face?.querySelector('.sgl')?.className.match(/sgl--([SABCD])\b/)?.[1] ?? '0';
  const mark = (face, g, name, before) => {
    if (mode === 'a') { if (g !== '0') wrap(face, 'mk-face', `<span class="mk-on mk-${g}">${g}</span>`); }
    if (mode === 'b') { if (page === 'crew') before.prepend(el(`<span class="mk-col mk-${g}">${g === '0' ? '–' : g}</span>`)); else before.before(el(`<span class="mk-col mk-${g}">${g === '0' ? '–' : g}</span>`)); }
    if (mode === 'c') { wrap(face, 'mk-stack', gauge(g)); if (g !== '0') name.append(el(`<span class="mk-tag mk-${g}">${g}</span>`)); }
  };
  if (page === 'crew') document.querySelectorAll('.rx-row').forEach((row, i) => mark(row.querySelector('.rx-face, .face'), 'SABCD'[i % 5], row.querySelector('.rx-name'), row.querySelector('.rx-who')));
  if (page === 'list') document.querySelectorAll('.rrow').forEach((row) => { const f = row.querySelector('.face'); mark(f, row.classList.contains('rrow--ours') ? 'C' : gradeOf(f), row.querySelector('.rrow__name'), row.querySelector('.rrow__m')); });
  if (page === 'table') document.querySelectorAll('.face--graded').forEach((f) => {
    const g = gradeOf(f);
    if (mode === 'a') wrap(f, 'mk-face', `<span class="mk-on mk-${g}">${g}</span>`);
    if (mode === 'b') { const w = wrap(f, '', `<span class="mk-col mk-${g}">${g}</span>`); w.style.cssText = 'display:flex;gap:6px;align-items:center'; }
    if (mode === 'c') { const w = wrap(f, 'mk-stack', gauge(g)); const nm = w.nextElementSibling; nm?.append(el(`<span class="mk-tag mk-${g}">${g}</span>`)); }
  });
  if (page === 'name') {
    const f = document.querySelector('.namehead .face'); const g = gradeOf(f);
    if (mode === 'a') { wrap(f, 'mk-face', `<span class="mk-on mk-${g}">${g}</span>`); return; }
    const reads = document.querySelector('.cx-name .cx-reads');
    const line = [...document.querySelectorAll('.namehead .linkbtn')].find((x) => /list/i.test(x.textContent)); const place = line?.textContent.match(/Number (\d+)/i)?.[1]; const up = line?.textContent.match(/(Up|Down) (\d+)/i); line?.remove();
    const grade = mode === 'b' ? `<span class="cx-read__v mk-read mk-${g}"><b>${g}</b><small>${words[g]}</small></span>`
      : `<span class="cx-read__v mk-scale mk-${g}">${'DCBAS'.split('').map((x, i) => `<span class="${i < steps[g] ? 'on' : ''} ${x === g ? 'is' : ''}">${x}</span>`).join('')}</span>`;
    reads.querySelectorAll('.cx-read__v').forEach((v) => { v.style.color = getComputedStyle(v).color; }); // the panel colours its readouts by place
    reads.prepend(el(`<div class="cx-read"><span class="cx-read__l">Grade</span>${grade}</div>`), el(`<div class="cx-read"><span class="cx-read__l">The Anchor's list ›</span><span class="cx-read__v mk-read mk-B"><b>${place}</b><small>${up ? `${up[1].toLowerCase()} ${up[2]} this month` : ''}</small></span></div>`));
  }
};

const PORT = 5197;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(PORT), '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((ok) => setTimeout(ok, 4000));
const br = await chromium.launch();
const MODES = ['now', 'a', 'b', 'c']; const PAGES = ['crew', 'list', 'name', 'table'];
try {
  const draw = async (mode, page, vp, tag) => {
    const p = await br.newPage({ viewport: vp, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => console.log('page error', mode, page, e.message.slice(0, 200)));
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.goto(`http://localhost:${PORT}/`);
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
    await p.reload(); await p.waitForTimeout(700);
    const go = async (sel) => { for (let i = 0; i < 4; i++) { try { await p.locator(sel).filter({ visible: true }).first().click({ timeout: 4000 }); await p.waitForTimeout(350); return; } catch (e) { if (i === 3) throw e; } } };
    if (page === 'crew') await go('[data-action="nav"][data-id="crew"]');
    else { await go('[data-action="nav"][data-id="city"]'); await go(`[data-action="city-tab"][data-id="${page === 'table' ? 'tongs' : 'runners'}"]`); }
    if (page === 'name') await go(`[data-action="tong-name"][data-id="${slugOf(top.name)}"]`);
    if (page === 'table') await p.evaluate((id) => { const b = document.createElement('button'); b.dataset.action = 'tong-page'; b.dataset.id = id; (document.querySelector('.cx-tongs') ?? document.querySelector('.jx')).append(b); b.click(); }, tong.id), await p.waitForTimeout(350);
    await p.addStyleTag({ content: CSS });
    if (mode !== 'now') await p.evaluate(patch, { mode, page });
    await p.evaluate((pg) => { const t = pg === 'list' ? document.querySelector('.bookpage .filters') : pg === 'table' ? document.querySelector('.face--graded')?.closest('section') : null; const y = t ? t.getBoundingClientRect().top + scrollY - 90 : 0; window.scrollTo(0, y); }, page);
    await p.waitForTimeout(150);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) console.log('sideways scroll', mode, page, over);
    await p.screenshot({ path: `${here}shots/${page}-${mode}${tag}.png` });
    await p.close();
  };
  const jobs = MODES.flatMap((m) => [...PAGES.map((g) => [m, g, { width: 390, height: 844 }, '']), [m, 'crew', { width: 1280, height: 720 }, '-desktop']]);
  await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await draw(...jobs.shift()); }));
  const names = { now: 'Now', a: 'A · Solid: on the face, no lines', b: 'B · Column: its own place', c: 'C · Gauge: five steps' };
  const titles = { crew: "Roster (our runners' letters are samples)", list: "City › Runners: the Anchor's list", name: "A scouted runner's page", table: "A tong's table" };
  const img = (f) => `data:image/png;base64,${readFileSync(`${here}shots/${f}.png`).toString('base64')}`;
  const sheet = async (rows, cols, w, out) => {
    const p = await br.newPage({ viewport: { width: cols * (w + 24) + 24, height: 600 }, deviceScaleFactor: 1.5 });
    await p.setContent(`<body style="margin:0;padding:24px;background:#050608;color:#e9eef2;font:16px system-ui"><style>h2{margin:22px 0 10px;font-size:20px}h2:first-child{margin-top:0}.g{display:grid;grid-template-columns:repeat(${cols},${w}px);gap:12px 24px}figcaption{margin-bottom:6px;color:#6fd6cb}figure{margin:0}img{width:100%;display:block}</style>${rows.map(([t, fs]) => `<h2>${t}</h2><div class="g">${fs.map(([c, f]) => `<figure><figcaption>${c}</figcaption><img src="${img(f)}"></figure>`).join('')}</div>`).join('')}`);
    await p.screenshot({ path: `${here}${out}`, fullPage: true }); await p.close();
  };
  await sheet(PAGES.slice(0, 2).map((g) => [titles[g], MODES.map((m) => [names[m], `${g}-${m}`])]), 4, 390, 'sheet-lists.png');
  await sheet(PAGES.slice(2).map((g) => [titles[g], MODES.map((m) => [names[m], `${g}-${m}`])]), 4, 390, 'sheet-pages.png');
  await sheet([['Roster on a computer (sample letters)', MODES.map((m) => [names[m], `crew-${m}-desktop`])]], 2, 900, 'sheet-desktop.png');
} finally { await br.close(); process.kill(-srv.pid); }
