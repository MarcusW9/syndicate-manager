// Mockup (2027-01-01): a level beside the rank, drawn on the real game's screens after 40 played weeks (nothing in src/ changes).
// Levels are worked out from each runner's real jobs by the proposal's numbers; who levelled up in the report is a SAMPLE.
//   node docs/mockups/2027-01-01-levels/build.mjs
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { playWeeks } from '../../../tests/play.js';
import { readySkills } from '../../../src/core/levelup.js';
import { ownRank } from '../../../src/core/rank.js';
import { advanceDay } from '../../../src/core/time.js';

const here = fileURLToPath(new URL('.', import.meta.url)), root = fileURLToPath(new URL('../../../', import.meta.url));
mkdirSync(`${here}shots`, { recursive: true });
let { state: s } = playWeeks(40, 3);
for (let i = 0; i < 2; i++) s = advanceDay(s); // everyone home from their last job
const cost = (n) => Math.min(6, 4 + (n - 1) * 0.1); // main jobs from level n to n+1
const levelAt = (jobs) => { let n = 1, left = jobs; while (left >= cost(n)) left -= cost(n++); return { n, pct: Math.round((left / cost(n)) * 100), jobs, left: Math.max(1, Math.ceil(cost(n) - left)) }; };
const LV = Object.fromEntries(s.crew.map((o) => [o.id, levelAt(o.jobsWithCrew ?? 0)]));
const report = s.inbox.filter((m) => m.type === 'report' && m.timeline?.people?.standout && m.timeline.people.people.every((p) => LV[p.id])).sort((a, b) => b.timeline.people.people.length - a.timeline.people.people.length)[0];
for (const m of s.inbox) m.read = true;
report.read = false; report.day = s.day; s.inbox = [report, ...s.inbox.filter((m) => m !== report)];
const byLevel = [...s.crew].sort((a, b) => LV[b.id].n - LV[a.id].n);
const op = byLevel[0], long = s.crew.find((o) => o.id !== op.id && /\w{4,} \w{4,}/.test(o.handle)) ?? s.crew[1];
if (long.handle.length < 11) long.handle = 'Clutch Plate'; // the longest kind of name, to test the fit
const learner = s.crew.find((o) => readySkills(o).length) ?? null; for (const o of s.crew) o.levelUp = null; // one waiting is enough to show it
if (learner) learner.levelUp = { day: s.day };
console.log('runners', s.crew.map((o) => `${o.handle} ${ownRank(o)} Lv ${LV[o.id].n} (${o.jobsWithCrew} jobs)`).join(', '), '| learner', learner?.handle);

const CSS = `

.ophd { height: 232px; } .ophd.is-s { height: 256px; } @media (min-width: 700px) { .ophd, .ophd.is-s { height: 142px; } }
.lv-tall .rx-row { height: 156px !important; } .lv-line { display: block; margin-top: 3px; font: 600 .84rem/1.1 var(--display); color: #e9eef2; }
.lv-p { display: block; width: 138px; margin-top: 7px; padding: 0; border: 0; background: none; text-align: left; font: 600 1.16rem/1 var(--display); letter-spacing: .03em; color: #e9eef2; text-shadow: 0 1px 6px #0b0a0e; }
.lv-bar { display: block; height: 4px; margin-top: 6px; background: #2f3a40; } .lv-bar::before { content: ''; display: block; height: 100%; width: var(--w); background: #6fb8b0; }
.lv-rep { margin-top: 8px; display: grid; grid-template-columns: auto 1fr; gap: 8px; align-items: center; font: 600 .78rem/1 var(--display); color: #cfd6dc; } .lv-rep .lv-bar { margin: 0; }
.lv-scrim { position: fixed; inset: 0; z-index: 60; background: #050608c4; } .lv-sheet { position: fixed; z-index: 61; left: 0; right: 0; bottom: 0; padding: 18px 18px 26px; background: #17161b; border-top: 2px solid #6fb8b0; }
.lv-sheet h2 { margin: 0 0 8px; font: 700 1.5rem/1 var(--display); text-transform: uppercase; letter-spacing: .05em; } .lv-sheet p { margin: 12px 0 0; line-height: 1.45; } .lv-sheet .lv-bar { height: 7px; }`;

/** Runs in the page: puts the level where option `k` says. */
const patch = ({ k, LV, id, name, up }) => {
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstElementChild; };
  if (k.card && k.card !== 'none') { document.querySelectorAll('.rx-row').forEach((r) => { const l = LV[r.dataset.id];  r.querySelector('.rx-who').append(el(`<span class="lv-line">Level ${l.n}</span>`)); }); if (k.card === 'line') document.querySelector('.rx-rows').classList.add('lv-tall'); }
  if (k.page) { const l = LV[id]; document.querySelector('.ophd__who h1').after(el(`<button class="lv-p">Level ${l.n}${k.page === 'bar' ? `<i class="lv-bar" style="--w:${l.pct}%"></i>` : ''}</button>`)); }
  if (k.sheet) { const l = LV[id]; document.body.append(el('<div class="lv-scrim"></div>'), el(`<div class="lv-sheet"><h2>Level ${l.n}</h2><i class="lv-bar" style="--w:${l.pct}%"></i><p>About ${l.left} more job${l.left === 1 ? '' : 's'} to level ${l.n + 1}.</p><p class="muted">A level shows how much work ${name} has done. Every kind of work counts, and it never goes down. A rank shows how good they are.</p></div>`)); }
  if (k.report) { document.querySelectorAll('.rstar, .rcard').forEach((c) => { const pid = c.dataset.id ?? c.querySelector('.rstar__who').dataset.id, l = LV[pid];
    if (k.report === 'chip') { if (!up.includes(pid)) return; let g = c.querySelector('.rgrew'); if (!g) { g = el('<ul class="rgrew"></ul>'); c.querySelector('.rstar__line, .rcard__line').after(g); } g.prepend(el(`<li>Level ${l.n}</li>`)); }
    else c.querySelector('.rstar__line, .rcard__line').after(el(`<span class="lv-rep"><span>Level ${l.n}</span><i class="lv-bar" style="--w:${up.includes(pid) ? 6 : l.pct}%"></i></span>`)); }); }
  if (k.words) { const w = document.createTreeWalker(document.querySelector('#app'), 4); while (w.nextNode()) { const n = w.currentNode; if (/^level up$/i.test(n.data.trim())) n.data = 'New skill'; } }
};
const PHONE = [390, 844], SIDE = [844, 390], SMALL = [360, 780];
const people = report.timeline.people, up = [people.standout, people.people.find((p) => p.id !== people.standout)?.id];
const PICK = { card: 'line', words: true };
const SHOTS = [ // file, title, size, screen, options
  ['1-roster', 'Roster', PHONE, 'roster', PICK], ['2-page', 'Runner', PHONE, op, { page: 'bar', words: true }], ['3-sheet', 'Tap the level', PHONE, op, { page: 'bar', sheet: true }], ['4-report', 'Job report: two levelled up', PHONE, 'report', { report: 'chip' }],
  ...(learner ? [['5-skill', 'Was "Level up", now "New skill"', PHONE, { ...learner, tab: 'skills' }, { page: 'bar', words: true }]] : []),
  ['6-roster-plain', 'Roster B: rank only', PHONE, 'roster', { card: 'none', words: true }], ['7-page-plain', 'Runner B: no bar', PHONE, op, { page: 'plain' }], ['8-report-bars', 'Report B: a bar for everyone', PHONE, 'report', { report: 'bars' }],
  ...(learner ? [['9-clash', 'Both called level (why rename)', PHONE, { ...learner, tab: 'skills' }, { page: 'bar' }]] : []),
  ['10-small-roster', 'Small phone', SMALL, 'roster', PICK], ['11-small-long', 'Small phone, long name', SMALL, long, { page: 'bar' }],
  ['12-side-roster', 'Roster, sideways', SIDE, 'roster', PICK], ['13-side-page', 'Runner, sideways', SIDE, op, { page: 'bar' }], ['14-side-report', 'Report, sideways', SIDE, 'report', { report: 'chip' }],
];
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5977', '--strictPort'], { cwd: root });
await new Promise((ok) => srv.stdout.on('data', (d) => String(d).includes('Local') && ok()));
const b = await chromium.launch();
try {
  const shoot = async ([file, , [width, height], where, k]) => {
    const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: 2, reducedMotion: 'reduce' }); p.on('pageerror', (e) => console.error(file, e.message));
    await p.goto('http://localhost:5977/'); await p.evaluate((j) => { localStorage.clear(); localStorage.setItem('syndicate-slot-1', j); localStorage.setItem('syndicate-active-slot', '1'); }, JSON.stringify(s)); await p.reload(); await p.waitForSelector('#app *');
    const tap = async (q) => { await p.locator(q).filter({ visible: true }).first().click({ timeout: 8000 }); await p.waitForTimeout(350); };
    if (where === 'report') { await tap(`[data-action="open-message"][data-id="${report.id}"]`); await p.waitForSelector('.rpages'); await p.waitForTimeout(700); }
    else { await tap('[data-action="nav"][data-id="crew"]'); if (where.id) await tap(`[data-action="crew-pick"][data-id="${where.id}"]`); if (where.tab) await tap(`[data-action="op-tab"][data-id="${where.tab}"]`); }
    await p.addStyleTag({ content: CSS }); await p.evaluate(patch, { k, LV, id: where.id, name: where.handle, up });
    await p.evaluate((r) => { if (r) { document.querySelector(innerWidth > 700 ? '.rstar' : '.rhead')?.scrollIntoView({ block: 'start' }); if (innerWidth <= 700) scrollBy(0, -90); } else scrollTo(0, 0); }, where === 'report'); await p.waitForTimeout(250);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) console.error(file, 'wider than the screen by', over);
    await p.screenshot({ path: `${here}shots/${file}.png` }); await p.close();
  };
  for (let i = 0; i < SHOTS.length; i += 4) await Promise.all(SHOTS.slice(i, i + 4).map(shoot));
  const fig = ([f, t, [w]], width) => `<figure style="width:${width ?? w}px"><figcaption>${t}</figcaption><img src="data:image/png;base64,${readFileSync(`${here}shots/${f}.png`).toString('base64')}"></figure>`;
  const sheet = async (name, groups) => { const p = await b.newPage({ viewport: { width: 2100, height: 900 }, deviceScaleFactor: 1 });
    await p.setContent(`<style>body{margin:0;padding:30px;background:#050608;color:#6fdccf;font:600 24px Inter,system-ui;width:max-content}h2{color:#fff;margin:0 0 16px}section{display:flex;gap:24px;margin-bottom:36px}figure{margin:0}figcaption{margin-bottom:10px}img{width:100%;display:block}</style>${groups.map(([t, l, w]) => `<h2>${t}</h2><section>${l.map((x) => fig(x, w)).join('')}</section>`).join('')}`);
    await p.waitForTimeout(300); const box = await p.evaluate(() => [document.body.scrollWidth, document.body.scrollHeight]); await p.setViewportSize({ width: box[0], height: box[1] }); await p.screenshot({ path: `${here}${name}.png` }); await p.close(); };
  const at = (...ns) => SHOTS.filter(([f]) => ns.includes(parseInt(f, 10)));
  await sheet('sheet-pick', [['Recommended', at(1, 2, 3, 4, 5)]]);
  await sheet('sheet-other', [['The other way', at(6, 7, 8, 9)]]);
  await sheet('sheet-fit', [['Small phone', at(10, 11)], ['Sideways', at(12, 13, 14), 700]]);
} finally { await b.close(); srv.kill(); }
