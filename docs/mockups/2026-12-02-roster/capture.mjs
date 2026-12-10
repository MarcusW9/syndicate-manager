// Mockup (2026-12-02): Roster › Crew in Today's dispatcher look, after Jobs (owner: "mockup the roster screen next"). Loads the
// real game on the day-15 save (seed 11), opens Roster, and swaps the Crew list for mockup markup built in the page from the
// game's own modules and the Jobs instrument classes (.jx-*). Nothing here is in the game.
//   A  as it is now
//   B  the squad list: one instrument panel, a row per runner (face, name, role and age, status light and word, fatigue and
//      morale gauges, the three stats as readouts, fame and wage), Football Manager style
//   C  personnel cards: each runner a card like the Jobs board's (label line, face, name, status, stat readouts, gauges)
// Both share the head (sub-tabs as Today's week row, the filter as cells with counts, beds and free on the right) and the side
// column (the roster's numbers, Needs you: level-ups and who comes back when, Leads). Each at 1440x900, with a bigger roster (four
// more runners cloned in the save), and on a phone.
// Run: node docs/mockups/2026-12-02-roster/capture.mjs
import { createNewGame } from '../../../src/core/state.js';
import { advanceDay, isBlocked } from '../../../src/core/time.js';
import { sendOff } from '../../../src/core/autorun.js';
import { availability } from '../../../src/core/crew.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';

const out = new URL('.', import.meta.url).pathname;
let state = createNewGame({ seed: 11, startCrew: 'fresh' });
for (let d = 0; d < 14; d++) {
  const free = state.crew.filter((o) => availability(state, o).ok);
  if (d < 10 && state.jobs.length && free.length >= 2) state = sendOff(state, state.jobs[0].id, free.slice(0, 2).map((o) => o.id), 'stealth', 'steady', { callIn: 'never' });
  if (isBlocked(state)) break; state = advanceDay(state); if (isBlocked(state)) break;
}
// A bigger roster: four more runners cloned from ours with new names (their faces come from id and name), one tired, one away,
// one with a level-up waiting.
const busy = structuredClone(state);
busy.rosterCap = Math.max(busy.rosterCap ?? 8, 12);
[['Ana Ruiz', 'Brass', 0], ['Kofi Mensah', 'Static', 1], ['Lin Yao', 'Thimble', 2], ['Dev Rao', 'Ledger', 3]].forEach(([name, handle, i]) => {
  const op = structuredClone(busy.crew[i % busy.crew.length]);
  op.id = `mk-${handle.toLowerCase()}`; op.name = name; op.handle = handle; op.age = 22 + i * 4;
  if (i === 0) op.condition.fatigue = 72;
  if (i === 1) op.condition.awayUntil = busy.day + 2;
  if (i === 2) op.levelUp = { at: busy.day };
  if (i === 3) op.condition.morale = 38;
  busy.crew.push(op);
});

const CSS = `
.main--wide:has(.mk-ros) { max-width: 1440px; }
.mk-cols { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); gap: 20px; align-items: start; }
.mk-side { display: grid; gap: 14px; position: sticky; top: 12px; }
.mk-filter { display: flex; flex-wrap: wrap; border-top: 1px solid var(--dsp-hair); border-bottom: 1px solid var(--dsp-hair); margin: 0 0 0 auto; }
.mk-filter button { position: relative; min-height: 40px; padding: 0 12px; background: none; border: 0; border-right: 1px solid var(--dsp-hair); color: var(--muted); font: 600 0.74rem var(--display); letter-spacing: 0.12em; text-transform: uppercase; cursor: pointer; }
.mk-filter button:first-child { border-left: 1px solid var(--dsp-hair); }
.mk-filter button.on { color: var(--dsp-teal); background: rgba(111, 184, 176, 0.06); }
.mk-filter button.on::before { content: ''; position: absolute; left: 0; right: 0; top: -1px; height: 3px; background: var(--dsp-teal); }
.mk-filter small { margin-left: 6px; color: var(--dsp-faint); font-size: 0.7rem; }
.mk-light { display: inline-block; width: 6px; height: 6px; margin-right: 7px; vertical-align: 1px; background: #4a4650; flex: none; }
.mk-light--free { background: var(--dsp-teal); } .mk-light--worn { background: var(--dsp-amber); } .mk-light--out { background: #6d7787; } .mk-light--hurt { background: #e8766b; }
.mk-st { display: inline-flex; align-items: center; font-size: 0.82rem; white-space: nowrap; }
.mk-st--free { color: var(--dsp-teal); } .mk-st--worn { color: var(--dsp-amber); } .mk-st--out { color: var(--muted); } .mk-st--hurt { color: #e8766b; }
.mk-g { display: grid; gap: 3px; font: 600 0.56rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.1em; text-transform: uppercase; color: #6a6470; }
.mk-g .jx-gauge i { width: 5px; height: 8px; } .mk-g--fatigue .jx-gauge i.on { background: var(--dsp-amber); } .mk-g--morale .jx-gauge i.on { background: var(--dsp-teal); }
.mk-g--fatigue.is-high .jx-gauge i.on { background: #e8766b; } .mk-g--morale.is-low .jx-gauge i.on { background: #e8766b; }
.mk-stats { display: flex; }
.mk-stat { display: grid; gap: 1px; min-width: 42px; padding: 2px 8px; border-left: 1px solid var(--dsp-hair); }
.mk-stat:last-child { border-right: 1px solid var(--dsp-hair); }
.mk-stat small { display: flex; align-items: center; gap: 4px; font: 600 0.56rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.1em; text-transform: uppercase; color: #6a6470; }
.mk-stat small svg { width: 11px; height: 11px; }
.mk-stat b { font: 700 1.05rem var(--display); font-variant-numeric: tabular-nums; color: var(--text); }
.mk-stat.is-main b { color: #e2b257; }
.mk-stat b.good { color: #86c9a2; } .mk-stat b.great { color: #9fd6ff; }
.mk-chg { margin-left: 3px; font-size: 0.7rem; color: #86c9a2; } .mk-chg.is-down { color: #e8766b; }
.mk-name { display: block; font: 700 1rem var(--display); letter-spacing: 0.08em; text-transform: uppercase; color: #d9e6e4; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mk-sub { display: block; margin-top: 1px; font-size: 0.8rem; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mk-lvl { display: inline-flex; align-items: center; gap: 4px; padding: 0 5px; margin-left: 6px; border: 1px solid var(--dsp-teal); color: var(--dsp-teal); font: 600 0.58rem var(--display); letter-spacing: 0.12em; vertical-align: 2px; }
.mk-fame { font: 600 0.62rem var(--display); letter-spacing: 0.14em; text-transform: uppercase; color: #6d7787; }
.mk-fame.is-elite { color: #e2b257; }
.mk-wage { font: 600 0.9rem var(--display); font-variant-numeric: tabular-nums; color: var(--muted); white-space: nowrap; }
.mk-wage small { font-size: 0.7rem; color: var(--dsp-faint); }
.mk-face { position: relative; flex: none; display: block; line-height: 0; }
.mk-face .lvltab { position: absolute; right: -4px; bottom: -4px; }
/* B: the squad list */
.mk-list ul { list-style: none; margin: 0; padding: 0; }
.mk-list__head, .mk-row { display: grid; grid-template-columns: 52px minmax(120px, 1fr) 112px 84px auto 64px; align-items: center; gap: 12px; }
.mk-list__head { padding: 10px 16px 8px; font: 600 0.62rem var(--display); letter-spacing: 0.18em; text-transform: uppercase; color: #5f7a77; border-bottom: 1px solid #222a2e; }
.mk-list__head span:last-child { text-align: right; }
.mk-row { width: 100%; min-height: 64px; padding: 7px 16px; border: 0; border-bottom: 1px dashed #24282d; background: none; color: var(--text); font: inherit; text-align: left; cursor: pointer; }
.mk-row:hover { background: rgba(111, 184, 176, 0.06); }
.mk-row.is-open { background: rgba(111, 184, 176, 0.12); box-shadow: inset 3px 0 0 var(--dsp-teal); }
.mk-row.is-out { opacity: 0.7; }
.mk-row .mk-end { display: grid; justify-items: end; gap: 3px; }
.mk-row .mk-gs { display: grid; gap: 4px; }
/* C: personnel cards */
.mk-cards { list-style: none; margin: 0; padding: 14px 14px 18px; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); gap: 12px; }
.mk-card { position: relative; display: grid; gap: 10px; width: 100%; padding: 12px 14px; text-align: left; color: var(--text); font: inherit; cursor: pointer;
  background: radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.035) 1px, transparent 1.2px) 0 0 / 12px 12px, linear-gradient(180deg, #1e1c21, #151418);
  border: 1px solid #2c2a30; clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%); }
.mk-card::before { content: ''; position: absolute; left: 12px; right: 26px; top: 0; height: 4px; background: repeating-linear-gradient(90deg, rgba(111, 184, 176, 0.35) 0 1px, transparent 1px 8px); }
.mk-card.is-out { opacity: 0.72; }
.mk-card__ch { margin: 0; font: 600 0.6rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.12em; text-transform: uppercase; color: #6a6470; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mk-card__ch b { color: color-mix(in srgb, var(--dsp-teal) 80%, #fff); font-weight: 600; }
.mk-card__top { display: flex; align-items: center; gap: 12px; }
.mk-card__top > span:nth-child(2) { flex: 1; min-width: 0; }
.mk-card__top .mk-name { font-size: 1.12rem; }
.mk-card__mid { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.mk-card__mid .mk-stats .mk-stat:first-child { border-left: 0; padding-left: 0; }
.mk-card__bot { display: flex; align-items: center; gap: 14px; padding-top: 9px; border-top: 1px solid #2a282e; }
.mk-card__bot .mk-wage { margin-left: auto; }
/* the side column */
.mk-nums { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); padding: 12px 16px 14px; gap: 12px; }
.mk-nums span { display: grid; gap: 3px; } .mk-nums small { font: 600 0.58rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.12em; text-transform: uppercase; color: #6a6470; }
.mk-nums b { font: 700 1.2rem var(--display); font-variant-numeric: tabular-nums; } .mk-nums b.pay { color: #e2b257; }
.mk-beds { padding: 0 16px 14px; } .mk-beds .jx-gauge { display: flex; gap: 2px; } .mk-beds .jx-gauge i { flex: 1; height: 10px; } .mk-beds .jx-gauge i.on { background: var(--dsp-teal); }
.mk-beds p { margin: 6px 0 0; font-size: 0.78rem; color: var(--dsp-faint); }
.mk-need .dsp-row { min-height: 50px; } .mk-need .dsp-row__stamp.is-lvl { color: var(--dsp-teal); } .mk-need .dsp-row__stamp.is-back { color: var(--muted); }
.mk-leads { padding: 12px 16px 6px; display: flex; align-items: center; gap: 12px; font-size: 0.88rem; color: var(--muted); }
.mk-leads b { color: var(--text); }
@media (max-width: 899px) {
  .mk-cols > .jx-panel > .jx-ph { flex-wrap: wrap; padding-bottom: 8px; } .mk-cols > .jx-panel > .jx-ph .mk-filter { order: 3; flex-basis: 100%; }
  .mk-cols { grid-template-columns: minmax(0, 1fr); } .mk-side { position: static; }
  .mk-filter { margin: 0; width: 100%; overflow-x: auto; flex-wrap: nowrap; } .mk-filter button { flex: none; }
  .mk-list__head { display: none; }
  .mk-row { grid-template-columns: 44px minmax(0, 1fr) auto; grid-template-areas: 'f n s' 'f st st'; gap: 4px 12px; padding: 10px 14px; }
  .mk-row > .mk-face { grid-area: f; align-self: start; } .mk-row > .mk-who { grid-area: n; } .mk-row > .mk-stcell { grid-area: s; }
  .mk-row > .mk-stats { grid-area: st; } .mk-row > .mk-gs, .mk-row > .mk-end { display: none; }
  .mk-stat { min-width: 44px; padding: 1px 8px; } .mk-stat b { font-size: 0.95rem; }
}
`;

async function build(variant) {
  const imp = (u) => import(u);
  const [VW, SH, CR, DV, LU, FM, HL, ST, IC, RC, MO] = await Promise.all(['/src/ui/view.js', '/src/ui/shared.js', '/src/core/crew.js', '/src/core/development.js', '/src/core/levelup.js',
    '/src/core/fame.js', '/src/core/halls.js', '/src/data/stats.js', '/src/ui/icons.js', '/src/core/recruits.js', '/src/core/money.js'].map(imp));
  const [TM, FD] = await Promise.all(['/src/core/time.js', '/src/data/fame.js'].map(imp));
  const st = VW.state; const { esc, face, cityName } = SH;
  const cap = st.rosterCap ?? RC.STARTING_ROSTER_CAP;
  const crew = st.crew.filter((o) => !o.freelance);
  const statusOf = (op) => {
    const a = CR.availability(st, op);
    if (a.ok) return a.reason === 'fatigued' ? ['worn', 'Tired'] : a.reason === 'light injury' ? ['worn', 'Hurt'] : ['free', 'Free'];
    const back = /^away until day (\d+)$/.exec(a.reason);
    if (back) return ['out', `Out · back ${TM.calendar(Number(back[1])).weekday}`];
    return [/injur/.test(a.reason) ? 'hurt' : 'out', a.reason[0].toUpperCase() + a.reason.slice(1)];
  };
  const band = (v) => (v >= 16 ? 'great' : v >= 10 ? 'good' : '');
  const stats = (op) => {
    const main = DV.primaryStat(op);
    const rest = DV.ROLL_STATS.filter((k) => k !== main).sort((a, b) => CR.ratedStat(op, b) - CR.ratedStat(op, a)).slice(0, 2);
    return `<span class="mk-stats">${[main, ...rest].map((k, i) => `<span class="mk-stat ${i === 0 ? 'is-main' : ''}"><small>${IC.statGlyph(k)}${esc(ST.statShort(k))}</small><b class="${i ? band(CR.ratedStat(op, k)) : ''}">${CR.ratedStat(op, k)}</b></span>`).join('')}</span>`;
  };
  const g = (label, v, k, bad) => `<span class="mk-g mk-g--${k} ${bad ? (k === 'fatigue' ? 'is-high' : 'is-low') : ''}">${label}<span class="jx-gauge">${Array.from({ length: 10 }, (_, i) => `<i class="${i < Math.round(v / 10) ? 'on' : ''}"></i>`).join('')}</span></span>`;
  const gauges = (op) => `${g('Fatigue', op.condition.fatigue, 'fatigue', op.condition.fatigue >= 60)}${g('Morale', op.condition.morale, 'morale', op.condition.morale < 45)}`;
  const fame = (op) => { const f = FM.fameOf(op); return FD.FAME_TIERS.indexOf(f) > 0 ? `<span class="mk-fame ${f === 'elite' ? 'is-elite' : ''}">${esc(FM.fameName(f))}</span>` : ''; }; // only once they have a name
  const wage = (op) => `<span class="mk-wage">${esc(MO.money(op.wage ?? 0))}<small>/wk</small></span>`;
  const lvl = (op) => (LU.levelUpOpen(op) ? '<span class="mk-lvl">▲ Level up</span>' : '');
  const hall = (op) => { const h = HL.homeOf(st, op); return h ? cityName(h.district) : 'Away'; };
  const order = [...crew.filter(LU.levelUpOpen), ...crew.filter((o) => !LU.levelUpOpen(o))];
  const rows = order.map((op, i) => ({ op, s: statusOf(op), i }));
  const free = rows.filter((r) => r.s[0] === 'free' || r.s[0] === 'worn').length;
  const body = variant === 'B' ? `
      <div class="mk-list">
        <div class="mk-list__head"><span></span><span>Runner</span><span>Status</span><span>Condition</span><span>Stats</span><span>Wage</span></div>
        <ul>${rows.map(({ op, s, i }) => `<li><button class="mk-row ${i === 1 ? 'is-open' : ''} ${s[0] === 'out' || s[0] === 'hurt' ? 'is-out' : ''}">
          <span class="mk-face">${face(op)}${LU.levelUpOpen(op) ? '<span class="lvltab" role="img" aria-label="Level up waiting"><svg viewBox="0 0 14 14" width="14" height="14"><path d="M2 9.5 7 4.5l5 5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/></svg></span>' : ''}</span>
          <span class="mk-who"><span class="mk-name">${esc(op.handle)}</span><span class="mk-sub">${esc(op.name)} · ${esc(op.role)} · ${op.age}</span></span>
          <span class="mk-stcell"><span class="mk-st mk-st--${s[0]}"><i class="mk-light mk-light--${s[0]}"></i>${esc(s[1])}</span></span>
          <span class="mk-gs">${gauges(op)}</span>
          ${stats(op)}
          <span class="mk-end">${wage(op)}${fame(op)}</span>
        </button></li>`).join('')}</ul>
      </div>` : `
      <ul class="mk-cards">${rows.map(({ op, s, i }) => `<li><button class="mk-card ${s[0] === 'out' || s[0] === 'hurt' ? 'is-out' : ''}">
        <p class="mk-card__ch"><i class="mk-light mk-light--${s[0]}"></i>Runner.${String(i + 1).padStart(2, '0')} // <b>${esc(op.role)}</b> // ${esc(hall(op))}</p>
        <span class="mk-card__top"><span class="mk-face">${face(op)}</span><span><span class="mk-name">${esc(op.handle)}${lvl(op)}</span><span class="mk-sub">${esc(op.name)} · ${op.age}</span></span>${fame(op)}</span>
        <span class="mk-card__mid">${stats(op)}<span class="mk-st mk-st--${s[0]}">${esc(s[1])}</span></span>
        <span class="mk-card__bot">${gauges(op)}${wage(op)}</span>
      </button></li>`).join('')}</ul>`;
  const wages = crew.reduce((n, o) => n + (o.wage ?? 0), 0);
  // one row per runner, everything that wants them on it
  const needs = order.map((op) => {
    const s = statusOf(op); const bits = [];
    if (LU.levelUpOpen(op)) bits.push('Pick a skill');
    if (s[0] === 'out' || s[0] === 'hurt') bits.push(s[1]);
    if (op.condition.morale < 45) bits.push(`Morale ${op.condition.morale}`);
    return bits.length ? [op, bits.join(' · '), LU.levelUpOpen(op) ? 'is-lvl' : 'is-back', LU.levelUpOpen(op) ? 'Level up' : s[0] === 'free' || s[0] === 'worn' ? 'Low' : 'Out'] : null;
  }).filter(Boolean);
  const recruits = st.recruits ?? [];
  const side = `
    <aside class="mk-side">
      <section class="jx-panel">
        <div class="jx-ph"><p class="jx-ph__t"><span class="jx-ph__pre">Roster // </span>${crew.length} of ${cap} beds</p></div>
        <div class="mk-nums"><span><small>Free today</small><b>${free}</b></span><span><small>Out or hurt</small><b>${crew.length - free}</b></span><span><small>Wages / wk</small><b class="pay">${esc(MO.money(wages))}</b></span></div>
        <div class="mk-beds"><span class="jx-gauge">${Array.from({ length: cap }, (_, i) => `<i class="${i < crew.length ? 'on' : ''}"></i>`).join('')}</span><p>${cap - crew.length} beds free across your halls</p></div>
      </section>
      ${needs.length ? `<section class="mk-need"><h2 class="dsp-h">Needs you <span class="dsp-h__n">${needs.length}</span></h2>
        <ul class="dsp-rows">${needs.map(([op, what, cls, tag]) => `<li><button class="dsp-row">${face(op, 'sm')}<span class="dsp-row__text"><span class="dsp-row__title">${esc(op.handle)}</span><span class="dsp-row__sub">${esc(what)}</span></span><span class="dsp-row__stamp ${cls}">${esc(tag)}</span></button></li>`).join('')}</ul></section>` : ''}
      <section class="jx-panel">
        <div class="jx-ph"><p class="jx-ph__t"><span class="jx-ph__pre">Leads // </span>${recruits.length} to look at</p></div>
        <div class="mk-leads">${recruits.slice(0, 3).map((r) => face(r, 'sm')).join('')}<span>${recruits.length ? `<b>${recruits.length}</b> recruits this week` : 'Scouts report on Wednesday'}</span></div>
        <button class="jx-link">Open Leads ›</button>
      </section>
    </aside>`;
  const filters = [['All', crew.length], ['Level up', crew.filter(LU.levelUpOpen).length], ['Ready', free], ['Away or hurt', crew.length - free], [FM.fameName('elite'), crew.filter((o) => FM.fameOf(o) === 'elite').length]];
  const html = `
    <div class="jx mk-ros">
      <div class="jx-head">
        <h1 class="sr-only">Roster</h1>
        <div class="subtabs"><button class="subtab is-on">Crew</button><button class="subtab">Leads${recruits.length ? ` <span class="pill">${recruits.length}</span>` : ''}</button><button class="subtab">Wall</button></div>
        <p class="jx-status">Crew <b>${free} of ${crew.length}</b> free · <b>${crew.length}/${cap}</b> beds</p>
      </div>
      <div class="mk-cols">
        <section class="jx-panel">
          <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre">Crew // </span>${crew.length} on the roster</h2>
            <nav class="mk-filter">${filters.map(([l, n], i) => `<button class="${i === 0 ? 'on' : ''}">${esc(l)}<small>${n}</small></button>`).join('')}</nav></div>
          ${body}
          <button class="jx-foot">The Wall ›<span>The fallen, the legends, the ones who left</span></button>
        </section>
        ${side}
      </div>
    </div>`;
  document.querySelector('.panel--crew').outerHTML = html;
}

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5193', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  const shot = async (save, vp, name, variant) => {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
    await p.goto('http://localhost:5193/');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, save);
    await p.reload(); await p.waitForTimeout(800);
    await p.click('[data-action="nav"][data-id="crew"]'); await p.waitForTimeout(600);
    if (variant) { await p.addStyleTag({ content: CSS }); await p.evaluate(build, variant); await p.waitForTimeout(300); }
    await p.screenshot({ path: `${out}${name}.png` }); await p.close();
  };
  const wide = { width: 1440, height: 900 }; const phone = { width: 390, height: 844 };
  await shot(state, wide, 'A-now', null);
  await shot(busy, wide, 'A-now-busy', null);
  await shot(busy, phone, 'A-now-phone', null);
  for (const [v, tag] of [['B', 'B-squad-list'], ['C', 'C-personnel-cards']]) {
    await shot(state, wide, tag, v);
    await shot(busy, wide, `${tag}-busy`, v);
    await shot(busy, phone, `${tag}-phone`, v);
  }
} finally { await b.close(); process.kill(-srv.pid); }
