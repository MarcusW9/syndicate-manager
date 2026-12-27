// Mockup (2026-12-27): a level and a combat power on a runner, drawn by changing the real game's pages (nothing in src/ changes).
//   now = the game as it is; a = level and grade; b = combat power leads, with level and grade; c = combat power and grade, no level.
//   Levels, powers and the veteran's letter are SAMPLES: the game has no level or power yet.
//   node docs/mockups/2026-12-27-runner-power/build.mjs
import { createNewGame } from '../../../src/core/state.js';
import { ensureRecord } from '../../../src/core/record.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url)); const root = fileURLToPath(new URL('../../../', import.meta.url));
mkdirSync(`${here}shots`, { recursive: true });

const s = createNewGame({ seed: 1234, startCrew: 'fresh' });
s.day = 211; s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
const [rookie, vet] = s.crew;
s.crew.forEach(ensureRecord);
for (const k of Object.keys(vet.stats)) vet.stats[k] = Math.min(19, vet.stats[k] + 7);
Object.assign(vet, { tier: 'veteran', age: 38, wage: 2400, fame: 'elite', sworn: 24, jobsWithCrew: 164 });
Object.assign(vet.record, { jobs: 164, wins: 150, clean: 88, fights: 70, fightsWon: 66 });
vet.condition = { ...vet.condition, fatigue: 30, morale: 82, neuralLoad: 20, burnout: 10 };

// Samples by place on the roster: [level, how far to the next (0-1), combat power, grade, what a job just added]
const SAMPLE = [[1, 0.35, 412, 'D'], [40, 0.6, 10480, 'A'], [6, 0.8, 1130, 'D'], [14, 0.2, 2760, 'C'], [23, 0.5, 5215, 'B']];

const CSS = `
.mk-id { display: grid; gap: 7px; margin-top: 10px; }
.mk-row { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
.mk-lv { font: 600 .86rem/1 var(--display); letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
.mk-lv b { font: 700 1.5rem/1 var(--display); letter-spacing: 0; color: #e9eef2; margin-left: 5px; }
.mk-lv--s b { font-size: 1.05rem; }
.mk-bar { display: block; height: 5px; background: #2a2930; } .mk-bar i { display: block; height: 100%; background: #6fb8b0; }
.mk-cp { display: grid; gap: 3px; } .mk-cp small { font: 600 .74rem/1 var(--display); letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }
.mk-cp b { font: 700 2.3rem/.95 var(--display); color: #f2d541; font-variant-numeric: tabular-nums; }
.mk-g { display: inline-flex; align-items: center; min-height: 44px; } .mk-g .rgrade { width: auto; }
.mk-rr { display: block; margin-top: 3px; font: 600 .82rem/1.1 var(--display); letter-spacing: .06em; color: var(--muted); white-space: nowrap; }
.mk-rr b { font-size: 1.12rem; color: #e9eef2; } .mk-rr b.cp { color: #f2d541; font-variant-numeric: tabular-nums; }
.mk .rx-who--graded > .rgrade { grid-row: 1 / 4; }
.mk-x { padding: 18px 16px; display: grid; gap: 26px; }
.mk-x h3 { margin: 0 0 10px; font: 600 .86rem var(--display); letter-spacing: .14em; text-transform: uppercase; color: #6fb8b0; }
.mk-line { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 12px; align-items: baseline; padding: 11px 0; border-bottom: 1px dashed #2a2930; }
.mk-line > span { font: 700 1.05rem var(--display); letter-spacing: .06em; text-transform: uppercase; } .mk-line b { font: 700 1.35rem/1 var(--display); color: #f2d541; font-variant-numeric: tabular-nums; }
.mk-line em { font: 600 .95rem var(--display); color: #6fb8b0; } .mk-line small { grid-column: 1 / -1; color: var(--muted); font-size: .86rem; }
.mk-vs { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 10px; padding: 14px 12px; background: #0f0e12; border: 1px solid #2a2930; }
.mk-vs div:last-child { text-align: right; } .mk-vs small { display: block; font: 600 .74rem var(--display); letter-spacing: .12em; text-transform: uppercase; color: var(--muted); }
.mk-vs b { font: 700 1.9rem/1 var(--display); color: #f2d541; } .mk-vs div:last-child b { color: #e9eef2; } .mk-vs > span { color: var(--muted); font: 600 .9rem var(--display); }
.mk-vs + p { margin: 10px 0 18px; font-size: .95rem; }
`;
const patch = ({ mode, page, sample, at }) => {
  document.body.classList.add('mk');
  const n = (x) => x.toLocaleString('en-GB');
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  const grade = (g) => `<span class="rgrade rgrade--${g}">${g}</span>`;
  const bar = (x) => `<span class="mk-bar"><i style="width:${x * 100}%"></i></span>`;
  if (page === 'crew') document.querySelectorAll('.rx-row').forEach((row, i) => {
    const [lv, , cp, g] = sample[i % sample.length]; const who = row.querySelector('.rx-who');
    who.querySelector('.rgrade')?.replaceWith(el(grade(g)));
    who.append(el(`<span class="mk-rr">${{ a: `LV <b>${lv}</b>`, b: `<b class="cp">${n(cp)}</b> · LV ${lv}`, c: `<b class="cp">${n(cp)}</b>` }[mode]}</span>`));
  });
  if (page === 'rookie' || page === 'vet') {
    const [lv, to, cp, g] = sample[at]; const line = document.querySelector('.ophd__line');
    line.textContent = line.textContent.replace(/^\s*(rookie|pro|veteran) /, '');
    document.querySelectorAll('.ophd__tags .famebadge, .ophd__tags .gradetag').forEach((x) => x.remove());
    const G = `<span class="mk-g">${grade(g)}</span>`; const P = `<span class="mk-cp"><small>Combat power</small><b>${n(cp)}</b></span>`;
    line.after(el({
      a: `<div class="mk-id"><div class="mk-row"><span class="mk-lv">Level<b>${lv}</b></span>${G}</div>${bar(to)}</div>`,
      b: `<div class="mk-id"><div class="mk-row">${P}${G}</div><span class="mk-lv mk-lv--s">Level<b>${lv}</b></span>${bar(to)}</div>`,
      c: `<div class="mk-id"><div class="mk-row">${P}${G}</div></div>`,
    }[mode]));
  }
  if (page === 'use') {
    const panel = document.querySelector('.oppanel'); panel.querySelectorAll(':scope > :not(.oppanel__ph)').forEach((x) => x.remove());
    panel.querySelector('.jx-ph__t').textContent = 'Combat power in use';
    const names = [...at];
    panel.append(el(`<div class="mk-x">
      <div><h3>After a job</h3>
        <div class="mk-line"><span>${names[1]}</span><span><b>10,480</b> <em>▲ 85</em></span><small>Shooting went up to 19</small></div>
        <div class="mk-line"><span>${names[3]}</span><span><b>2,760</b> <em>▲ 310</em></span><small>Level 14, and a new pistol</small></div>
        <div class="mk-line"><span>${names[0]}</span><span><b>412</b> <em>▲ 46</em></span><small>First job</small></div></div>
      <div><h3>Before a fight</h3>
        <div class="mk-vs"><div><small>Your runners</small><b>13,650</b></div><span>vs</span><div><small>Red Lanterns</small><b>9,200</b></div></div><p>Your runners are stronger. Win chance 94%.</p>
        <div class="mk-vs"><div><small>Your runners</small><b>4,300</b></div><span>vs</span><div><small>Red Lanterns</small><b>9,200</b></div></div><p>Your runners are outmatched. Win chance 11%.</p></div>
    </div>`));
  }
};

const PORT = 5197;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(PORT), '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
const br = await chromium.launch();
try {
  for (let i = 0; i < 40; i++) { try { await fetch(`http://localhost:${PORT}/`); break; } catch { await new Promise((ok) => setTimeout(ok, 250)); } }
  const draw = async (mode, page, vp = { width: 390, height: 844 }, tag = '') => {
    const p = await br.newPage({ viewport: vp, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => console.log('page error', mode, page, e.message.slice(0, 200)));
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.goto(`http://localhost:${PORT}/`);
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
    await p.reload(); await p.waitForTimeout(700);
    const go = async (sel) => { await p.locator(sel).filter({ visible: true }).first().click({ timeout: 8000 }); await p.waitForTimeout(350); };
    await go('[data-action="nav"][data-id="crew"]');
    if (page !== 'crew') await go(`[data-action="crew-pick"][data-id="${page === 'vet' ? vet.id : rookie.id}"]`);
    await p.addStyleTag({ content: CSS });
    if (mode !== 'now') await p.evaluate(patch, { mode, page, sample: SAMPLE, at: page === 'use' ? s.crew.map((o) => o.handle) : page === 'vet' ? 1 : 0 });
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(150);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) console.log('sideways scroll', mode, page, over);
    await p.screenshot({ path: `${here}shots/${page}-${mode}${tag}.png` }); await p.close();
  };
  const M = ['now', 'a', 'b', 'c']; const land = { width: 844, height: 390 };
  const jobs = [...M.flatMap((m) => ['rookie', 'vet', 'crew'].map((g) => [m, g])), ['b', 'use'], ...['a', 'b', 'c'].map((m) => [m, 'vet', land, '-landscape'])];
  await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await draw(...jobs.shift()); }));
  const names = { now: 'Now', a: 'A · Level and grade', b: 'B · Combat power, level and grade', c: 'C · Combat power and grade' };
  const img = (f) => `data:image/png;base64,${readFileSync(`${here}shots/${f}.png`).toString('base64')}`;
  const sheet = async (rows, cols, w, out) => {
    const p = await br.newPage({ viewport: { width: cols * (w + 24) + 24, height: 600 }, deviceScaleFactor: 1.5 });
    await p.setContent(`<body style="margin:0;padding:24px;background:#050608;color:#e9eef2;font:16px system-ui"><style>h2{margin:22px 0 10px;font-size:20px}h2:first-child{margin-top:0}.g{display:grid;grid-template-columns:repeat(${cols},${w}px);gap:12px 24px}figcaption{margin-bottom:6px;color:#6fd6cb}figure{margin:0}img{width:100%;display:block}</style>${rows.map(([h, figs]) => `<h2>${h}</h2><div class="g">${figs.map(([c, f]) => `<figure><figcaption>${c}</figcaption><img src="${img(f)}"></figure>`).join('')}</div>`).join('')}`);
    await p.waitForTimeout(200); await p.screenshot({ path: `${here}${out}`, fullPage: true }); await p.close();
  };
  await sheet([['A new rookie', M.map((m) => [names[m], `rookie-${m}`])], ['A level 40 veteran', M.map((m) => [names[m], `vet-${m}`])]], 4, 390, 'sheet-runner.png');
  await sheet([['Roster (sample numbers)', M.map((m) => [names[m], `crew-${m}`])]], 4, 390, 'sheet-roster.png');
} finally { await br.close(); process.kill(-srv.pid); }
