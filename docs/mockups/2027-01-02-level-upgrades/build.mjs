// Mockup (2027-01-02): what levels give, drawn on the real game's screens after 40 played weeks (nothing in src/ changes). The upgrades are the DRAFTS in
// docs/sims/level-gives-2027-01-02/upgrades.mjs; how many picks wait is a sample; every word is a draft for the writer and the judge.
//   node docs/mockups/2027-01-02-level-upgrades/build.mjs   (about 30 seconds)
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { playWeeks } from '../../../tests/play.js';
import { advanceDay } from '../../../src/core/time.js';
import { levelOf } from '../../../src/core/runnerLevel.js';
import { buildPieces } from '../../../src/core/builds.js';
import { UPGRADES } from '../../sims/level-gives-2027-01-02/upgrades.mjs';

const here = fileURLToPath(new URL('.', import.meta.url)), root = fileURLToPath(new URL('../../../', import.meta.url));
mkdirSync(`${here}shots`, { recursive: true });
let { state: s } = playWeeks(40, 3); for (let i = 0; i < 2; i++) s = advanceDay(s);
for (const m of s.inbox) m.read = true; for (const o of s.crew) o.levelUp = null;
const op = [...s.crew].sort((a, b) => levelOf(b) - levelOf(a))[0];
op.build = { moves: ['ricochet', 'fragGrenade', 'counter', 'stareDown'], payload: 'incendiary', passives: [] }; // a full runner, to test the fit
const DONE = { ricochet: 1, fragGrenade: 1 }, rows = buildPieces(op).map((p) => ({ id: p.id, name: p.name, n: DONE[p.id] ?? 0, next: UPGRADES[p.id][DONE[p.id] ?? 0][0] }));
console.log(op.handle, 'level', levelOf(op), '|', rows.map((r) => `${r.name}: ${r.next}`).join('; '));

const CSS = `
.up-ban { display: flex; gap: 12px; align-items: center; justify-content: space-between; padding: 10px 16px; border-top: 1px solid var(--dsp-hair); background: color-mix(in srgb, var(--warn) 12%, transparent); }
.up-ban strong { display: block; font: 700 .95rem var(--display); text-transform: uppercase; letter-spacing: .08em; color: var(--warn); } .up-ban span { font-size: .9rem; }
.up-go { flex: none; min-height: 44px; padding: 0 18px; border: 0; background: var(--warn); color: #14120a; font: 700 1rem var(--display); letter-spacing: .06em; text-transform: uppercase; clip-path: polygon(0 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%); }
.up-pips { display: flex; gap: 4px; justify-content: center; } .up-pips i { width: 12px; height: 5px; background: #2f3a40; } .up-pips i.on { background: var(--warn); }
.skillslots--five .skillslot { grid-template-rows: 12px 36px auto 7px !important; } .skillslots--five .skillslot .up-pips { align-self: end; }
.up-list { list-style: none; margin: 12px 0; padding: 0; } .up-row { display: grid; grid-template-columns: 40px minmax(0, 1fr) auto; gap: 12px; align-items: center; min-height: 62px; border-bottom: 1px solid #2a303b; }
.up-row svg { width: 40px; height: 40px; } .up-row b { display: flex; gap: 8px; align-items: center; font: 700 1rem var(--display); text-transform: uppercase; letter-spacing: .03em; } .up-row p { margin: 2px 0 0; font-size: .9rem; line-height: 1.3; }
.up-row .up-go { padding: 0 12px; font-size: .88rem; background: none; border: 1px solid var(--warn); color: var(--warn); clip-path: none; }
.up-me { width: 100%; min-height: 48px; background: none; border: 1px solid #6fb8b0; color: #9fe0d8; font: 700 1rem var(--display); letter-spacing: .06em; text-transform: uppercase; }
.up-next { margin: 12px 0 0; padding: 10px 0 0; border-top: 1px solid #2a303b; display: grid; grid-template-columns: 1fr auto; gap: 6px 12px; } .up-next b { font: 700 1rem var(--display); color: var(--warn); }
.up-msg { margin: 0 0 14px; padding: 14px 16px; background: #17161b; border-left: 3px solid var(--warn); } .up-msg h3 { margin: 0 0 6px; font: 700 1.15rem var(--display); text-transform: uppercase; letter-spacing: .04em; } .up-msg p { margin: 0 0 12px; line-height: 1.4; font-size: .95rem; } .up-msg div { display: flex; gap: 10px; } .up-msg .up-go { flex: 1; } .up-msg .up-me { width: auto; flex: 1; min-height: 44px; }
.vet .smom__txt h2 { display: block; } .vet .smom__rays { filter: hue-rotate(120deg) saturate(.5); } .vet .smom__face { background: #6fb8b0; } .vet h2 em { color: #6fe0d2 !important; } .vet .smom__bars { position: absolute; z-index: 2; left: calc(50% + 62px); top: calc(38% - 132px); width: 74px; }
@media (orientation: landscape) and (max-height: 500px) { .vet .smom__bars { left: calc(27% + 62px); top: calc(54% - 132px); } .up-sheet { max-height: 92vh; overflow: auto; } }`;

/** Runs in the page: draws what option `k` says. */
const patch = ({ k, rows, name, level, op }) => {
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const pips = (n) => `<span class="up-pips"><i class="${n > 0 ? 'on' : ''}"></i><i class="${n > 1 ? 'on' : ''}"></i></span>`;
  const icon = (i) => document.querySelectorAll('.skillslots--five .skillslot svg')[i]?.outerHTML ?? '';
  if (k.skills) {
    document.querySelectorAll('.skillslots--five .skillslot').forEach((t, i) => rows[i] && t.append(el(pips(rows[i].n))));
    const at = document.querySelector('.skillfive');
    at.before(el(`<div class="up-ban"><div><strong>2 upgrades</strong><span>${name} can improve two abilities.</span></div><button class="up-go">Choose</button></div>`));
  }
  if (k.sheet) {
    const list = rows.map((r, i) => `<li class="up-row">${icon(i)}<div><b>${r.name} ${pips(r.n)}</b><p>${r.next}</p></div><button class="up-go">Pick</button></li>`).join('');
    document.body.append(el('<div class="scrim"></div>'), el(`<div class="sheet ranksheet up-sheet"><div class="sheet__head"><h2 class="sheet__title">Upgrade an ability</h2><button class="btn btn--ghost sheet__x">✕</button></div><p class="small">2 left to pick. Each ability can be upgraded twice, and an upgrade is for good.</p><ul class="up-list">${list}</ul><button class="up-me">Pick for me</button></div>`));
  }
  if (k.row) { const r = document.querySelector('.skillrow.is-open .skillrow__more'); r.prepend(el(`<div class="up-ban" style="margin:0 -8px 8px"><div><strong>Upgrade</strong><span>${rows[2].next}.</span></div><button class="up-go">Pick</button></div>`)); }
  if (k.level) { const sh = document.querySelector('.ranksheet'); sh.append(el(`<div class="up-next"><span>Next ability upgrade</span><b>Level ${Math.floor(level / 3) * 3 + 3}</b>${level < 10 ? '<span>Veteran</span><b>Level 10</b>' : ''}</div>`)); }
  if (k.today) { const m = document.querySelector('#app main') ?? document.querySelector('#app'); m.prepend(el(`<div class="up-msg"><h3>42 upgrades to pick</h3><p>Your runners have been earning these all along. Choose them on each runner's page whenever you like, or let Joss pick them all now.</p><div><button class="up-go">Pick for all</button><button class="up-me">Later</button></div></div>`)); }
  if (k.vet) { const face = document.querySelector('.ophd svg[viewBox="0 0 64 64"]') ?? [...document.querySelectorAll('.ophd svg')].sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0];
    document.body.append(el(`<div class="smom is-still vet"><div class="smom__rays"></div><svg class="smom__bars" viewBox="0 0 74 84">${[6, 32, 58].map((y) => `<path d="M4 ${y}l33 16 33-16v11l-33 16L4 ${y + 11}z" fill="#6fe0d2" stroke="#07060a" stroke-width="5" paint-order="stroke"/>`).join('')}</svg><div class="smom__face"><div>${face.outerHTML}</div></div>
      <div class="smom__txt"><h2>${name} is a <em>veteran</em></h2><p class="smom__what">Level 10 · ${op.jobs} jobs with the crew</p><p class="smom__say">Rookies in the same role now learn faster on jobs with ${name}.</p><button class="tx-btn tx-btn--red">Continue</button></div></div>`)); }
};
const PHONE = [390, 844], SIDE = [844, 390], SMALL = [360, 780];
const SHOTS = [ // file, title, size, screen, options
  ['1-skills', 'Skills: two picks waiting', PHONE, 'skills', { skills: 1 }], ['2-choose', 'Choose', PHONE, 'skills', { skills: 1, sheet: 1 }], ['3-level', 'Tap the level: what comes next', PHONE, 'level', { level: 1 }],
  ['4-old-save', 'An old save, once', PHONE, 'today', { today: 1 }], ['5-veteran', 'Level 10', PHONE, 'overview', { vet: 1 }],
  ['6-row', 'The other way: inside each ability', PHONE, 'row', { row: 1 }],
  ['7-small-choose', 'Small phone', SMALL, 'skills', { skills: 1, sheet: 1 }], ['8-small-skills', 'Small phone', SMALL, 'skills', { skills: 1 }],
  ['9-side-choose', 'Sideways', SIDE, 'skills', { skills: 1, sheet: 1 }], ['10-side-skills', 'Sideways', SIDE, 'skills', { skills: 1 }], ['11-side-veteran', 'Sideways', SIDE, 'overview', { vet: 1 }],
];
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5979', '--strictPort'], { cwd: root });
await new Promise((ok) => srv.stdout.on('data', (d) => String(d).includes('Local') && ok()));
const b = await chromium.launch();
try {
  const shoot = async ([file, , [width, height], where, k]) => {
    const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: 2, reducedMotion: 'reduce' }); p.on('pageerror', (e) => console.error(file, e.message));
    await p.goto('http://localhost:5979/'); await p.evaluate((j) => { localStorage.clear(); localStorage.setItem('syndicate-slot-1', j); localStorage.setItem('syndicate-active-slot', '1'); }, JSON.stringify(s)); await p.reload(); await p.waitForSelector('#app *');
    const tap = async (q) => { await p.locator(q).filter({ visible: true }).first().click({ timeout: 8000 }); await p.waitForTimeout(350); };
    if (where !== 'today') { await tap('[data-action="nav"][data-id="crew"]'); await tap(`[data-action="crew-pick"][data-id="${op.id}"]`); if (where === 'level') await tap('[data-action="level-why"]'); if (where === 'skills' || where === 'row') await tap('[data-action="op-tab"][data-id="skills"]'); if (where === 'row') await tap(`[data-action="skill-open"][data-id="${op.id}|${rows[2].id}"]`); }
    if (where === 'today') await p.waitForTimeout(2500); // Today draws itself again once its pictures are in
    await p.addStyleTag({ content: CSS }); await p.evaluate(patch, { k, rows, name: op.handle, level: levelOf(op), op: { jobs: 41 } });
    await p.evaluate((w) => { if (w === 'row') document.querySelector('.skillrow.is-open').scrollIntoView({ block: 'center' }); else scrollTo(0, w === 'skills' ? 260 : 0); }, where); await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, low: [...document.querySelectorAll('.up-go, .up-me')].filter((x) => x.getBoundingClientRect().height < 44).length, sheet: document.querySelector('.up-sheet')?.getBoundingClientRect().top }));
    if (r.over > 0 || r.low || r.sheet < 0) console.error(file, JSON.stringify(r));
    if (!await p.locator('.up-ban, .up-sheet, .up-next, .up-msg, .vet').count()) throw new Error(`${file}: the drawing is gone`);
    await p.screenshot({ path: `${here}shots/${file}.png` }); await p.close();
  };
  for (let i = 0; i < SHOTS.length; i += 4) await Promise.all(SHOTS.slice(i, i + 4).map(shoot));
  const fig = ([f, t, [w]], width) => `<figure style="width:${width ?? w}px"><figcaption>${t}</figcaption><img src="data:image/png;base64,${readFileSync(`${here}shots/${f}.png`).toString('base64')}"></figure>`;
  const sheet = async (name, groups) => { const p = await b.newPage({ viewport: { width: 2100, height: 900 }, deviceScaleFactor: 1 });
    await p.setContent(`<style>body{margin:0;padding:30px;background:#050608;color:#6fdccf;font:600 24px Inter,system-ui;width:max-content}h2{color:#fff;margin:0 0 16px}section{display:flex;gap:24px;margin-bottom:36px}figure{margin:0}figcaption{margin-bottom:10px}img{width:100%;display:block}</style>${groups.map(([t, l, w]) => `<h2>${t}</h2><section>${l.map((x) => fig(x, w)).join('')}</section>`).join('')}`);
    await p.waitForTimeout(300); const box = await p.evaluate(() => [document.body.scrollWidth, document.body.scrollHeight]); await p.setViewportSize({ width: box[0], height: box[1] }); await p.screenshot({ path: `${here}${name}.png` }); await p.close(); };
  const at = (...ns) => SHOTS.filter(([f]) => ns.includes(parseInt(f, 10)));
  await sheet('sheet-pick', [['Recommended', at(1, 2, 3, 4, 5)]]);
  await sheet('sheet-other', [['The other way', at(6)]]);
  await sheet('sheet-fit', [['Small phone', at(7, 8)], ['Sideways', at(9, 10, 11), 700]]);
} finally { await b.close(); srv.kill(); }
