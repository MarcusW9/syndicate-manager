// Mockup (2026-12-05): the city pyramid on City › Tongs (drafts/PROPOSAL-city-pyramid.md section 6; step 2). Owner: "mock up
// the pyramid and table". Loads the real game at City › Tongs and puts each look in place of the ladder; the data is a
// real pyramid game (core/pyramid.js, seed 1234, 20 weeks into the first half), with our standing set to third in the Back
// Rooms. The form pips (last five months) are made up for the mockup: the core does not keep them yet. None of this is in the game.
//   A  Stacked bars: six bars, narrow at the top, ours washed teal with our place; the division's table under it
//   B  A pyramid of seals: every tong a small seal on its division's row, so the foot is visibly crowded; ours solid teal
//   C  Ladder with standing: the five-rung ladder grown to six, each rung its leader, our place, and a mark for where the line is
// Every look opens the same table (ours: the Back Rooms); B also shows the Great Houses' table (looking up the pyramid).
// Phone 390 (the pyramid, then the table), phone landscape 844x390, desktop 1440x900 (pyramid and table side by side).
// Run: node docs/mockups/2026-12-05-city-pyramid/capture.mjs
import { createNewGame } from '../../../src/core/state.js';
import { weeklyRivals } from '../../../src/core/rivals.js';
import { tableOf, YOU } from '../../../src/core/pyramid.js';
import { cardRating } from '../../../src/core/rating.js';
import { hashRng } from '../../../src/core/rng.js';
import { DIVISIONS } from '../../../src/data/pyramid.js';
import { NAMES } from '../../../src/config/names.js';
import { SEAL_COLOUR } from '../../../src/ui/seal.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';

const out = new URL('.', import.meta.url).pathname;

// --- The data: a pyramid game 20 weeks in, ours third in the Back Rooms ---
const g = createNewGame({ seed: 1234, startCrew: 'fresh', pyramid: true });
for (let w = 1; w <= 20; w++) { g.day = 7 * w; weeklyRivals(g); }
const t0 = tableOf(g, 0);
g.pyramid.standing[YOU] = t0[2].standing + 1;
const r = g.rivals;
const letters = (name) => name.replace(/&/g, ' ').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const gradeOf = new Map((r.book?.entries ?? []).map((e) => [e.runnerId, e.grade]));
const form = (id) => { const rng = hashRng(1, 'mock-form:' + id); return Array.from({ length: 5 }, () => { const x = rng(); return x < 0.3 ? 'up' : x < 0.75 ? 'steady' : 'down'; }); };
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const divisions = DIVISIONS.map((d, i) => {
  const rows = tableOf(g, i).map((x, n) => {
    if (x.you) return { place: n + 1, name: NAMES.defaultTong ?? 'Our tong', letters: 'US', colour: '#3de8d8', ours: true, standing: x.standing, halls: x.halls, form: ['up', 'up', 'steady', 'up', 'up'], best: 'Mei “Wire” Lam', grade: 'C' };
    const t = r.tongs.find((y) => y.id === x.id);
    const cards = r.cards.filter((c) => c.tongId === t.id).sort((a, b) => cardRating(b) - cardRating(a));
    const best = cards[0];
    return { place: n + 1, name: t.name, letters: letters(t.name), colour: SEAL_COLOUR[t.style] ?? '#8a93a6', ours: false, standing: x.standing, halls: x.halls, form: form(t.id), best: best?.name ?? '—', grade: (best && gradeOf.get(best.runnerId ?? best.id)) ?? null };
  });
  return { id: d.id, name: NAMES.divisions[d.id], roman: ROMAN[i], size: d.size, level: d.level, light: d.light, rows, top: i === DIVISIONS.length - 1, foot: i === 0 };
});
const MOCK = { divisions, ours: 0, week: 20, half: 1, weeks: 26 };

// --- The game page: a plain game at City › Tongs (the ladder is replaced) ---
const s = createNewGame({ seed: 1234, startCrew: 'fresh' });
for (let w = 1; w <= 4; w++) { s.day = 7 * w; weeklyRivals(s); }
s.day += 1;

const BASE_CSS = `
  .mk ~ * { display: none !important; }
  .tongs > p.small.muted:first-of-type { display: none; }
  .mk { --teal: #6fb8b0; --amber: #e2a23f; --red: #cf5450; --hair: #2c2a30; --panelE: #34313a; margin: 8px 0 14px; display: grid; gap: 14px; }
  @media (min-width: 900px) { .mk { grid-template-columns: minmax(300px, 0.9fr) 1.3fr; align-items: start; } }
  .mk-panel { position: relative; background: linear-gradient(180deg, #1a191e, #121115); border: 1px solid var(--panelE); clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px)); }
  .mk-ph { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 14px; background: #0f0e12; border-bottom: 1px solid var(--hair); font: 600 0.68rem ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: 0.14em; text-transform: uppercase; color: #8a93a6; }
  .mk-ph b { color: var(--teal); font-weight: 600; }
  .mk-ph i { font-style: normal; color: #8a93a6; }
  .mk-sub { padding: 10px 14px 0; color: #8a93a6; font-size: 0.86rem; line-height: 1.4; }
  .mk-sub b { color: #e9ecf1; font-weight: 600; }
  .mk-seal { display: inline-grid; place-items: center; flex: none; width: 24px; height: 24px; border: 1.5px solid var(--c); color: var(--c); background: color-mix(in srgb, var(--c) 12%, #0f0e12); font: 700 0.62rem var(--display); letter-spacing: 0.04em; clip-path: polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 0 100%); }
  .mk-seal.is-ours { background: #3de8d8; color: #0a0c0f; border-color: #3de8d8; }
  /* The table */
  .mk-table { list-style: none; margin: 0; padding: 4px 0 6px; }
  .mk-row { display: grid; grid-template-columns: 26px 24px 1fr auto; align-items: center; gap: 10px; min-height: 52px; padding: 6px 14px 6px 11px; border-left: 3px solid transparent; border-bottom: 1px solid var(--hair); }
  .mk-row__p { font: 700 1rem var(--display); color: #8a93a6; text-align: right; font-variant-numeric: tabular-nums; }
  .mk-row__n { min-width: 0; }
  .mk-row__n strong { display: block; font: 700 0.98rem var(--display); letter-spacing: 0.06em; text-transform: uppercase; color: #e9ecf1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mk-row__n small { display: flex; align-items: center; gap: 8px; margin-top: 2px; color: #8a93a6; font-size: 0.74rem; white-space: nowrap; overflow: hidden; }
  .mk-row__s { font: 700 1.15rem var(--display); color: #e9ecf1; font-variant-numeric: tabular-nums; text-align: right; }
  .mk-row__s small { display: block; font: 600 0.56rem ui-monospace, Menlo, monospace; letter-spacing: 0.12em; color: #6b7280; }
  .mk-row.is-up { border-left-color: var(--teal); }
  .mk-row.is-down { border-left-color: var(--red); }
  .mk-row.is-risk { border-left-color: var(--amber); }
  .mk-row.is-ours { background: linear-gradient(90deg, rgba(61,232,216,0.14), rgba(61,232,216,0.03)); }
  .mk-row.is-ours .mk-row__n strong, .mk-row.is-ours .mk-row__p { color: #3de8d8; }
  .mk-tag { font: 600 0.56rem ui-monospace, Menlo, monospace; letter-spacing: 0.12em; padding: 1px 5px; border: 1px solid currentColor; text-transform: uppercase; }
  .mk-line { display: flex; align-items: center; gap: 8px; padding: 3px 14px; font: 600 0.56rem ui-monospace, Menlo, monospace; letter-spacing: 0.16em; text-transform: uppercase; }
  .mk-line::after { content: ''; flex: 1; border-top: 1px dashed currentColor; opacity: 0.6; }
  .mk-line.is-up { color: var(--teal); } .mk-line.is-down { color: var(--red); } .mk-line.is-risk { color: var(--amber); }
  .mk-form { display: inline-flex; gap: 2px; }
  .mk-form i { width: 6px; height: 6px; background: #4a4650; }
  .mk-form i.up { background: var(--teal); clip-path: polygon(50% 0, 100% 100%, 0 100%); width: 7px; height: 7px; }
  .mk-form i.down { background: var(--red); clip-path: polygon(0 0, 100% 0, 50% 100%); width: 7px; height: 7px; }
  .mk-grade { display: inline-grid; place-items: center; width: 15px; height: 15px; font: 700 0.62rem var(--display); color: #0a0c0f; background: #8a93a6; }
  .mk-grade.S { background: #f2d541; } .mk-grade.A { background: #3de8d8; } .mk-grade.B { background: #d8dde6; }
  .mk-foot { padding: 10px 14px 12px; color: #8a93a6; font-size: 0.78rem; line-height: 1.4; border-top: 1px solid var(--hair); }
  .mk-foot b { color: #e9ecf1; font-weight: 600; }
  @media (min-width: 640px) {
    .mk-row { grid-template-columns: 26px 24px minmax(0, 1.6fr) 44px 64px minmax(0, 1.2fr) 56px; }
    .mk-row__n small { display: none; }
    .mk-col { color: #8a93a6; font-size: 0.8rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .mk-col--h { font: 700 0.95rem var(--display); color: #c9cfda; text-align: center; }
    .mk-head { display: grid; grid-template-columns: 26px 24px minmax(0, 1.6fr) 44px 64px minmax(0, 1.2fr) 56px; gap: 10px; padding: 8px 14px 6px 14px; font: 600 0.56rem ui-monospace, Menlo, monospace; letter-spacing: 0.14em; color: #6b7280; text-transform: uppercase; border-bottom: 1px solid var(--hair); }
    .mk-head span:last-child { text-align: right; }
  }
  @media (max-width: 639px) { .mk-col, .mk-head { display: none; } }
`;

const LOOKS = {
  A: `
  .mk-pyr { padding: 14px 14px 6px; display: grid; gap: 6px; justify-items: center; }
  .mk-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 44px; padding: 0 12px; box-sizing: border-box; background: linear-gradient(180deg, #24222a, #1a191e); border: 1px solid #3a373f; clip-path: polygon(8px 0, calc(100% - 8px) 0, 100% 100%, 0 100%); }
  .mk-bar strong { font: 700 0.86rem var(--display); letter-spacing: 0.1em; text-transform: uppercase; color: #d9dde5; white-space: nowrap; }
  .mk-bar span { font: 600 0.6rem ui-monospace, Menlo, monospace; letter-spacing: 0.12em; color: #8a93a6; text-transform: uppercase; white-space: nowrap; }
  .mk-bar.is-top { border-color: #6b5a1e; background: linear-gradient(180deg, #2d2814, #1c1a12); } .mk-bar.is-top strong { color: #f2d541; }
  .mk-bar.is-ours { border-color: #3de8d8; background: linear-gradient(180deg, rgba(61,232,216,0.22), rgba(61,232,216,0.06)); } .mk-bar.is-ours strong, .mk-bar.is-ours span { color: #3de8d8; }
  .mk-bar.is-open { box-shadow: inset 0 -3px 0 #3de8d8; }
  .mk-pyr__note { padding: 4px 14px 12px; display: flex; justify-content: space-between; font: 600 0.58rem ui-monospace, Menlo, monospace; letter-spacing: 0.14em; color: #6b7280; text-transform: uppercase; }`,
  B: `
  .mk-pyr { padding: 12px 10px 4px; display: grid; gap: 4px; }
  .mk-tier { display: grid; grid-template-columns: 1fr; gap: 4px; padding: 7px 6px; min-height: 44px; box-sizing: border-box; border-bottom: 1px solid var(--hair); }
  .mk-tier__h { display: flex; justify-content: space-between; font: 600 0.6rem ui-monospace, Menlo, monospace; letter-spacing: 0.14em; text-transform: uppercase; color: #8a93a6; }
  .mk-tier__h b { color: #d9dde5; font-weight: 600; } .mk-tier.is-top .mk-tier__h b { color: #f2d541; } .mk-tier.is-ours .mk-tier__h b { color: #3de8d8; }
  .mk-seals { display: flex; justify-content: center; gap: 2px; flex-wrap: nowrap; }
  .mk-seals .mk-seal { width: var(--sz); height: var(--sz); font-size: 0; border-width: 1px; clip-path: polygon(0 0, calc(100% - 3px) 0, 100% 3px, 100% 100%, 0 100%); }
  .mk-seals .mk-seal.is-up { box-shadow: 0 -3px 0 -1px var(--teal); }
  .mk-tier.is-ours { background: rgba(61,232,216,0.07); box-shadow: inset 3px 0 0 #3de8d8; }
  .mk-tier.is-open .mk-tier__h::after { content: '▾'; color: #3de8d8; }`,
  C: `
  .mk-lad { margin: 0; padding: 0; list-style: none; }
  .mk-rung { display: grid; grid-template-columns: 30px 1fr auto; gap: 10px; align-items: center; min-height: 56px; padding: 8px 14px 8px 11px; border-left: 3px solid transparent; border-bottom: 1px solid var(--hair); }
  .mk-rung__r { font: 700 1.05rem var(--display); color: #6b7280; text-align: center; }
  .mk-rung__n strong { display: block; font: 700 0.92rem var(--display); letter-spacing: 0.1em; text-transform: uppercase; color: #d9dde5; }
  .mk-rung__n small { display: flex; align-items: center; gap: 6px; margin-top: 3px; color: #8a93a6; font-size: 0.74rem; white-space: nowrap; overflow: hidden; }
  .mk-rung__c { font: 600 0.6rem ui-monospace, Menlo, monospace; letter-spacing: 0.12em; color: #8a93a6; text-align: right; text-transform: uppercase; }
  .mk-rung__c b { display: block; font: 700 1rem var(--display); color: #c9cfda; letter-spacing: 0.04em; }
  .mk-rung.is-top .mk-rung__r, .mk-rung.is-top strong { color: #f2d541; }
  .mk-rung.is-ours { border-left-color: #3de8d8; background: linear-gradient(90deg, rgba(61,232,216,0.14), transparent); }
  .mk-rung.is-ours strong, .mk-rung.is-ours .mk-rung__r, .mk-rung.is-ours .mk-rung__c b { color: #3de8d8; }
  .mk-gauge { display: flex; gap: 1px; margin-top: 6px; }
  .mk-gauge i { flex: 1; height: 5px; background: #2c2a30; }
  .mk-gauge i.on { background: #3de8d8; } .mk-gauge i.zone { background: rgba(111,184,176,0.35); } .mk-gauge i.zone.on { background: #3de8d8; }`,
};

function render(look, openIdx) {
  const { divisions: D } = MOCK;
  const ours = D[MOCK.ours]; const us = ours.rows.find((x) => x.ours);
  const open = D[openIdx];
  const nth = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
  const seal = (x, cls = '') => `<span class="mk-seal${x.ours ? ' is-ours' : ''}${cls}" style="--c:${x.colour}">${x.letters}</span>`;
  const formPips = (f) => `<span class="mk-form" aria-label="Form">${f.map((k) => `<i class="${k}"></i>`).join('')}</span>`;
  const grade = (g) => (g ? `<span class="mk-grade ${g}">${g}</span>` : '');
  let pyr;
  if (look === 'A') {
    pyr = `<div class="mk-pyr">${[...D].reverse().map((d) => {
      const w = 44 + (d.size - 6) / 14 * 56;
      const isO = d === ours;
      return `<div class="mk-bar${d.top ? ' is-top' : ''}${isO ? ' is-ours' : ''}${d === open ? ' is-open' : ''}" style="width:${w}%"><strong>${d.name.replace(/^The /, '')}</strong><span>${isO ? `You · ${nth(us.place)} of ${d.rows.length}` : `${d.rows.length} tongs`}</span></div>`;
    }).join('')}</div><div class="mk-pyr__note"><span>▲ Top two go up</span><span>Bottom two go down ▼</span></div>`;
  } else if (look === 'B') {
    pyr = `<div class="mk-pyr">${[...D].reverse().map((d) => `<div class="mk-tier${d.top ? ' is-top' : ''}${d === ours ? ' is-ours' : ''}${d === open ? ' is-open' : ''}"><div class="mk-tier__h"><b>${d.roman} · ${d.name.replace(/^The /, '')}</b><span>${d === ours ? `You ${nth(us.place)} of ${d.rows.length}` : `${d.rows.length} tongs`}</span></div><div class="mk-seals" style="--sz:${[12, 14, 16, 18, 20, 22][D.indexOf(d)]}px">${d.rows.map((x, i) => seal(x, !d.top && i < 2 ? ' is-up' : '')).join('')}</div></div>`).join('')}</div>`;
  } else {
    pyr = `<ul class="mk-lad">${[...D].reverse().map((d) => {
      const lead = d.rows[0]; const isO = d === ours;
      const gauge = isO ? `<div class="mk-gauge">${d.rows.map((_, i) => `<i class="${i < 2 ? 'zone' : ''}${i === us.place - 1 ? ' on' : ''}"></i>`).join('')}</div>` : '';
      return `<li class="mk-rung${d.top ? ' is-top' : ''}${isO ? ' is-ours' : ''}"><span class="mk-rung__r">${d.roman}</span><span class="mk-rung__n"><strong>${d.name.replace(/^The /, '')}</strong><small>${isO ? `You ${nth(us.place)} of ${d.rows.length} · the line is 2nd` : `Leading: ${seal(lead)} ${lead.name}`}</small>${gauge}</span><span class="mk-rung__c">${isO ? `<b>${us.standing}</b>standing` : `<b>${d.rows.length}</b>tongs`}</span></li>`;
    }).join('')}</ul>`;
  }
  const n = open.rows.length;
  const zone = (i) => (!open.top && i < 2 ? 'up' : open.foot ? (i >= n - 4 && !open.rows[i].ours ? 'risk' : '') : i >= n - 2 ? 'down' : '');
  const rows = open.rows.map((x, i) => {
    const z = zone(i);
    const line = i === 2 && !open.top ? '<li class="mk-line is-up">Promotion line</li>' : (open.foot ? i === n - 4 : i === n - 2) ? `<li class="mk-line is-${open.foot ? 'risk' : 'down'}">${open.foot ? 'May fold at the settle' : 'The drop'}</li>` : '';
    return `${line}<li class="mk-row${z ? ' is-' + z : ''}${x.ours ? ' is-ours' : ''}"><span class="mk-row__p">${x.place}</span>${seal(x)}<span class="mk-row__n"><strong>${x.name}</strong><small>${formPips(x.form)} ${grade(x.grade)} ${x.best}</small></span><span class="mk-col mk-col--h">${x.halls}</span><span class="mk-col">${formPips(x.form)}</span><span class="mk-col">${grade(x.grade)} ${x.best}</span><span class="mk-row__s">${x.standing}<small>${x.ours ? 'OURS' : ''}</small></span></li>`;
  }).join('');
  const pyrHead = `<div class="mk-ph"><span>PYRAMID // <b>The city</b></span><i>Half ${MOCK.half} · wk ${MOCK.week}/${MOCK.weeks}</i></div>`;
  const sub = `<p class="mk-sub">Seventy-two tongs. Every half-season <b>the top two of each division go up</b> and the bottom two go down. ${open.foot ? '' : ''}</p>`;
  const foot = open === ours
    ? `<p class="mk-foot">You are <b>${nth(us.place)}</b>, ${open.rows[1].standing - us.standing > 0 ? `<b>${open.rows[1].standing - us.standing + 1}</b> behind the line` : '<b>on the line</b>'}. Six weeks to the settle. Standing: jobs by threat, halls and the Book.</p>`
    : `<p class="mk-foot">The ${open.name.replace(/^The /, '')} work at threat ${open.level}; their best names are graded on the Book. You are ${D.indexOf(open) - MOCK.ours} divisions below.</p>`;
  return `<div class="mk mk--${look}">
    <section class="mk-panel">${pyrHead}${look === 'A' ? sub : ''}${pyr}</section>
    <section class="mk-panel"><div class="mk-ph"><span>TABLE // <b>${open.name.replace(/^The /, '')}</b></span><i>${open === ours ? 'Ours · ' : ''}${n} tongs</i></div>
      <div class="mk-head"><span>#</span><span></span><span>Tong</span><span>Halls</span><span>Form</span><span>Best name</span><span>Standing</span></div>
      <ul class="mk-table">${rows}</ul>${foot}</section>
  </div>`;
}

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
const SHOTS = [['A', 0], ['B', 0], ['C', 0], ['B', 5]];
try {
  for (const [size, w, h] of [['phone', 390, 844], ['landscape', 844, 390], ['desktop', 1440, 900]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.goto('http://localhost:5198/');
    await p.evaluate((st) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(st)); }, s);
    await p.reload(); await p.waitForTimeout(500);
    for (const sel of ['[data-action="nav"][data-id="city"]', '[data-action="city-tab"][data-id="tongs"]']) {
      await p.locator(sel).filter({ visible: true }).first().click(); await p.waitForTimeout(500);
    }
    for (const [look, openIdx] of SHOTS) {
      await p.evaluate(({ css, html }) => {
        document.querySelector('#mk-style')?.remove(); document.querySelector('.mk')?.remove();
        const st = document.createElement('style'); st.id = 'mk-style'; st.textContent = css; document.head.append(st);
        const lad = document.querySelector('.ladder') ?? document.querySelector('.tongs .bookcard, .tongs > *:nth-child(3)');
        const t = document.createElement('template'); t.innerHTML = html.trim(); lad.before(t.content.firstChild);
        lad.style.display = 'none';
        document.querySelector('.mk').scrollIntoView({ block: 'start' }); window.scrollBy(0, -12);
      }, { css: BASE_CSS + LOOKS[look], html: render(look, openIdx) });
      await p.waitForTimeout(250);
      const name = `${size}-${look}${openIdx ? '-up' : ''}`;
      if (size === 'phone') {
        await p.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const pos = getComputedStyle(el).position; if ((pos === 'fixed' || pos === 'sticky') && !el.closest('.mk')) el.style.visibility = 'hidden'; } });
        await p.locator('.mk').screenshot({ path: `${out}${name}.png` });
        await p.evaluate(() => { for (const el of document.querySelectorAll('body *')) if (el.style.visibility === 'hidden') el.style.visibility = ''; });
      }
      else await p.screenshot({ path: `${out}${name}.png` });
    }
    await p.close();
  }
} finally {
  await b.close();
  process.kill(-srv.pid);
}
console.log('done');
