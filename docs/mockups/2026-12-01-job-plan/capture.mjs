// Mockup (2026-12-01): a job's plan screen in Today's dispatcher look (owner: "please mockup the actual job layout itself",
// after Jobs › Board was built in that look). Loads the real game on the day-15 save (seed 11), opens Mahjong Ledger from the
// board, then restyles the plan in the page (CSS, and a header built from the game's own modules). Nothing here is in the game.
//   A  as it is now
//   B  in line: a job sheet at the top (status light and label, name, pay readout, threat, crew away, days left, standard,
//      spoils, the brief); each section an instrument panel with a monospace head; approach choices as the board's cards;
//      risk as the board draws it; the plan bar an instrument panel with its chips drawn like Today's week row
//   C  dossier: B, with the district's picture as a banner behind the job's name, and the plan bar in Needs you's red frame
//      (the one decision on the screen)
// Each at 1440x900 (the board list beside the plan), full page, and on a phone.
// Run: node docs/mockups/2026-12-01-job-plan/capture.mjs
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

const CSS = `
.mk-plan, .jobsplit__side { --dsp-card: #17161a; --dsp-hair: #2c2a30; --dsp-panel: #34313a; --dsp-teal: #6fb8b0; --dsp-amber: #e2a23f; --dsp-faint: #8a828b; --dsp-red: #cf5450; }
.mk-plan > .panel { background: none; border: 0; clip-path: none; padding: 0; box-shadow: none; }
.mk-plan > .panel::before, .mk-plan > .panel::after { display: none; }
.mk-plan > .panel > [data-action="back"] { display: none; }
/* The instrument panel (the feed's), for the sheet and every section */
.mk-panel, .mk-plan .plangrid__client, .mk-plan .plangrid__approach, .mk-plan .plangrid__crew, .mk-plan .plangrid__orders, .mk-plan .plangrid__risk > .fs, .mk-plan .mk-meet, .jobsplit__side .planbar {
  position: relative; background: linear-gradient(180deg, #1c1b20, #141317); border: 1px solid #34313a; border-radius: 0;
  clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px)); }
.mk-plan .plangrid__client, .mk-plan .plangrid__approach, .mk-plan .plangrid__crew, .mk-plan .plangrid__risk > .fs, .mk-plan .mk-meet, .mk-plan .plangrid__orders { padding: 0 14px 14px; }
.mk-plan .mk-meet .cover { background: none; border: 0; border-radius: 0; margin: 0 -14px; } .mk-plan .mk-meet > .foldh2 { margin-bottom: 0; }
.mk-plan .plangrid__orders .orderline { border: 0; padding: 0; background: none; }
.mk-plan .plangrid { gap: 16px; margin-top: 16px; }
.mk-plan .plangrid__risk { display: grid; gap: 16px; align-content: start; }
/* Section heads: the feed's monospace head bar */
.mk-plan .plangrid h2, .mk-plan .foldh2, .mk-plan .fs-title, .mk-h { display: flex; align-items: center; gap: 8px; margin: 0 -14px 12px; padding: 0 14px; min-height: 40px; background: #0f0e12;
  border-bottom: 1px solid #2c2a30; font: 600 0.72rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.12em; text-transform: uppercase; color: var(--dsp-teal); }
.mk-plan .plangrid h2::after { display: none; }
.mk-plan .plangrid h2 i, .mk-h i { font-style: normal; color: #6a6470; }
.mk-plan .foldh2 { width: auto; } .mk-plan .foldh2__line { display: none; }
/* Approach choices: the board's cards */
.mk-plan .seg { position: relative; border-radius: 0; border: 1px solid #2c2a30; clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%);
  background: radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.035) 1px, transparent 1.2px) 0 0 / 12px 12px, linear-gradient(180deg, #1e1c21, #151418); }
.mk-plan .seg strong { font: 700 0.95rem var(--display); letter-spacing: 0.1em; text-transform: uppercase; color: #d9e6e4; }
.mk-plan .seg span { color: var(--muted); }
.mk-plan .seg.is-on { border-color: color-mix(in srgb, var(--dsp-teal) 60%, #2c2a30); box-shadow: inset 3px 0 0 var(--dsp-teal); background: radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.035) 1px, transparent 1.2px) 0 0 / 12px 12px, linear-gradient(180deg, #1f2426, #151719); }
.mk-plan .seg.is-on strong::after { content: ''; display: inline-block; width: 0.5em; height: 0.85em; margin-left: 6px; vertical-align: -0.05em; background: var(--dsp-teal); opacity: 0.85; }
/* Tags and risk: outlined words, the board's colours */
.mk-plan .risk, .jobsplit__side .risk { background: none; border: 1px solid currentColor; border-radius: 0; font: 600 0.66rem var(--display); letter-spacing: 0.14em; padding: 1px 6px; }
.mk-plan .risk--low, .mk-plan .risk--safe, .jobsplit__side .risk--low { color: #86c9a2; } .mk-plan .risk--moderate, .jobsplit__side .risk--moderate { color: #d9b84a; }
.mk-plan .risk--high, .jobsplit__side .risk--high { color: #e08a4f; } .mk-plan .risk--extreme, .jobsplit__side .risk--extreme { color: #e8766b; }
.mk-plan .sizebadge { background: none; border: 1px solid color-mix(in srgb, var(--dsp-teal) 60%, transparent); color: var(--dsp-teal); border-radius: 0; font: 600 0.72rem var(--display); letter-spacing: 0.12em; text-transform: uppercase; padding: 3px 8px; }
.mk-plan .board__mat { background-color: #131216; background-image: radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.04) 1px, transparent 1.2px), linear-gradient(rgba(111, 184, 176, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(111, 184, 176, 0.05) 1px, transparent 1px);
  background-size: 12px 12px, calc(var(--cell) * 4) calc(var(--cell) * 4), calc(var(--cell) * 4) calc(var(--cell) * 4); border: 1px solid #2c2a30; box-shadow: none; }
.mk-plan .jossline b { color: var(--dsp-teal); }
.mk-plan .riskcard p strong { font-weight: 600; }
.mk-plan .cover__group { border-color: #2c2a30; }
.mk-plan .cover__row { border-color: #2c2a30 !important; }
.mk-plan .fs { gap: 10px; }
.mk-plan .fs-title { margin-bottom: 0; }
/* Chips (call me in, if it goes badly): cells between hairlines like Today's week row, the picked one a teal bar over it */
.jobsplit__side .qchip, .mk-plan .fs-segbtn { position: relative; border: 0; border-right: 1px solid #2c2a30; background: none; border-radius: 0; color: var(--muted); }
.jobsplit__side .qorders__chips, .mk-plan .fs-seg { gap: 0; border-top: 1px solid #2c2a30; border-bottom: 1px solid #2c2a30; border-left: 1px solid #2c2a30; }
.jobsplit__side .qchip.is-on, .mk-plan .fs-segbtn.is-on { color: var(--dsp-teal); background: rgba(111, 184, 176, 0.06); }
.jobsplit__side .qchip.is-on::before, .mk-plan .fs-segbtn.is-on::before { content: ''; position: absolute; left: 0; right: 0; top: -1px; height: 3px; background: var(--dsp-teal); }
/* The plan bar keeps its own placement (pinned to the foot under 1400px, in the side column above) */
.jobsplit__side .planbar { position: sticky; }
@media (min-width: 1400px) { .jobsplit__side .planbar { position: static; } }
@media (max-width: 1399px) { .mk-bar-h { display: none !important; } .jobsplit__side .planbar { padding: 10px 12px !important; } }
/* The plan bar */
.jobsplit__side .planbar { padding: 0 16px 16px !important; }
.mk-bar-h { margin: 0 -16px 12px; }
.mk-risk { --rc: #6d7787; display: inline-flex; align-items: center; gap: 10px; font: 700 1rem var(--display); letter-spacing: 0.14em; text-transform: uppercase; color: var(--rc); }
.mk-risk--low { --rc: #86c9a2; } .mk-risk--moderate { --rc: #d9b84a; } .mk-risk--high { --rc: #e08a4f; } .mk-risk--extreme { --rc: #e8766b; }
.mk-gauge { display: inline-flex; gap: 2px; } .mk-gauge i { width: 7px; height: 16px; background: #2c2a30; } .mk-risk .mk-gauge i.on { background: var(--rc); }
.jobsplit__side .planbar .btn--primary { background: var(--dsp-red); border-color: var(--dsp-red); clip-path: polygon(0 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%); }
/* The job sheet */
.mk-sheet { padding: 0 0 4px; }
.mk-ph { display: flex; align-items: center; gap: 10px; min-height: 40px; padding: 0 16px; background: #0f0e12; border-bottom: 1px solid #2c2a30; }
.mk-ph__t { margin: 0; font: 600 0.68rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.12em; text-transform: uppercase; color: #6a6470; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mk-ph__t b { color: color-mix(in srgb, var(--dsp-teal) 80%, #fff); font-weight: 600; }
.mk-ph__r { margin-left: auto; font-size: 0.8rem; color: var(--muted); white-space: nowrap; }
.mk-light { display: inline-block; width: 6px; height: 6px; margin-right: 8px; vertical-align: 1px; background: #4a4650; } .mk-light--new { background: var(--dsp-teal); } .mk-light--warn { background: var(--dsp-amber); }
.mk-top { display: flex; align-items: center; gap: 14px; padding: 14px 16px 6px; }
.mk-top h1 { flex: 1; margin: 0; font: 700 1.7rem var(--display); letter-spacing: 0.08em; text-transform: uppercase; color: #e6eeec; }
.mk-pay { position: relative; flex: none; padding: 4px 10px 3px; border: 1px solid #2a282e; box-shadow: inset 0 1px 0 rgba(0, 0, 0, 0.6); background: repeating-linear-gradient(0deg, rgba(226, 178, 87, 0.035) 0 1px, transparent 1px 3px), #0b0a0d; }
.mk-pay b, .mk-pay i { font: 700 1.35rem var(--display); font-style: normal; font-variant-numeric: tabular-nums; letter-spacing: 0.06em; color: #e2b257; }
.mk-pay i { position: absolute; right: 10px; top: 4px; opacity: 0.08; } .mk-pay b { position: relative; }
.mk-reads { display: flex; flex-wrap: wrap; margin: 8px 16px 0; border-top: 1px solid #2c2a30; border-bottom: 1px solid #2c2a30; }
.mk-read { display: grid; gap: 2px; padding: 8px 16px 8px 12px; border-right: 1px solid #2c2a30; min-width: 0; }
.mk-read:first-child { border-left: 1px solid #2c2a30; }
.mk-read small { font: 600 0.6rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.12em; text-transform: uppercase; color: #6a6470; }
.mk-read b { font: 600 0.95rem var(--display); letter-spacing: 0.06em; color: var(--text); white-space: nowrap; display: inline-flex; align-items: center; gap: 8px; }
.mk-read b.is-met { color: #86c9a2; } .mk-read b.is-short { color: #e8766b; }
.mk-read .mk-gauge i { width: 6px; height: 12px; } .mk-read .mk-gauge i.on { background: #d9b84a; }
.mk-brief { padding: 12px 16px 0; } .mk-brief .body { margin: 0 0 6px; } .mk-brief .muted.small { margin: 0 0 8px; }
.mk-notes { padding: 4px 16px 10px; display: grid; gap: 4px; } .mk-notes > * { margin: 0; }
/* D: no fight panel; the chance of losing someone sits under the risk choice it belongs to */
.mk-loss { margin: 6px 0 0; font-size: 0.82rem; color: var(--muted); } .mk-loss b { color: var(--text); font-weight: 600; }
.mk-plan .plangrid__orders .mk-loss { margin-top: 8px; }
/* C: the district's picture behind the name */
.mk-hero { position: relative; height: 170px; overflow: hidden; display: flex; align-items: flex-end; line-height: 0; }
.mk-hero .scene { display: block; width: 100%; height: auto; }
.mk-hero::after { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.18) 0 1px, transparent 1px 3px), linear-gradient(180deg, rgba(20, 19, 23, 0.1) 30%, #141317 96%); }
.mk-hero .mk-top { position: absolute; left: 0; right: 0; bottom: 0; z-index: 2; line-height: 1.2; padding-bottom: 12px; }
.mk-hero .mk-top h1 { font-size: 2rem; text-shadow: 0 2px 0 rgba(0, 0, 0, 0.6); }
.mk-hero .mk-top h1::before { content: '▌'; color: var(--dsp-teal); margin-right: 8px; text-shadow: none; }
/* C: the plan bar in Needs you's frame */
.mk-callframe { flex: none; margin: 0 -6px 0 -12px; padding: 5px 6px 0 12px; }
.mk-callframe .dsp-frame__card { padding: 12px 14px 14px; }
.mk-callframe .planbar { background: none !important; border: 0 !important; clip-path: none !important; padding: 0 !important; margin: 0; box-shadow: none; }
.mk-callframe .mk-bar-h { margin: 0 0 8px; padding: 0; min-height: 0; background: none; border: 0; font-size: 0.62rem; letter-spacing: 0.14em; color: color-mix(in srgb, var(--dsp-red) 80%, #fff); opacity: 0.85; }
.mk-callframe .mk-bar-h i { color: inherit; }
.mk-callframe .dsp-frame__card::after { background: repeating-linear-gradient(90deg, rgba(207, 84, 80, 0.45) 0 1px, transparent 1px 8px); }
@media (max-width: 699px) {
  .mk-top h1 { font-size: 1.3rem; } .mk-pay b, .mk-pay i { font-size: 1.1rem; }
  .mk-read { padding: 6px 10px 6px 8px; } .mk-hero { height: 130px; } .mk-hero .mk-top h1 { font-size: 1.4rem; }
  .mk-ph__r { display: none; }
}
`;

async function build(variant) {
  const [VW, CJ, SH, MO, DA] = await Promise.all(['/src/ui/view.js', '/src/core/jobs.js', '/src/ui/shared.js', '/src/core/money.js', '/src/ui/districtArt.js'].map((u) => import(u)));
  const st = VW.state; const V = VW.V; const { esc, cityName } = SH;
  const job = st.jobs.find((j) => j.id === V.plan.jobId); const v = CJ.jobView(st, job); const t = v.tpl;
  const plan = document.querySelector('.jobsplit__plan'); plan.classList.add('mk-plan');
  const panel = plan.querySelector(':scope > .panel');
  const q = (s) => panel.querySelector(`:scope > ${s}`);
  const facts = q('p.muted')?.textContent ?? '';
  const turf = (facts.match(/·\s*([^·]*turf)/) ?? [])[1] ?? '';
  const std = q('p.standard'); const spoils = q('p.spoilsline');
  const left = job.expiresDay - st.day;
  const tone = left <= 1 ? 'warn' : job.offeredDay === st.day ? 'new' : 'dim';
  const order = [...st.jobs].sort((a, b) => a.expiresDay - b.expiresDay || CJ.jobView(st, b).pay - CJ.jobView(st, a).pay);
  const n = order.findIndex((j) => j.id === job.id) + 1;
  const pay = MO.money(v.pay);
  const met = std?.classList.contains('is-met'); const stdWord = (std?.querySelector('strong')?.textContent ?? '').replace('Crew standard: ', '');
  const spoilsWord = (spoils?.textContent ?? '').replace(/^Spoils:\s*/, '').replace(/.*up to /, 'up to ').replace(/\.$/, '');
  const top = `<div class="mk-top"><h1>${esc(t.name)}</h1><span class="mk-pay"><i aria-hidden="true">${esc(pay.replace(/\d/g, '8'))}</i><b>${esc(pay)}</b></span></div>`;
  const sheet = document.createElement('div');
  sheet.className = 'mk-panel mk-sheet';
  sheet.innerHTML = `
    <div class="mk-ph"><p class="mk-ph__t"><i class="mk-light mk-light--${tone}"></i>Job.${String(n).padStart(2, '0')} // <b>${esc(cityName(t.district))}</b> // ${esc(v.client?.name ?? 'Walk-in')}</p><span class="mk-ph__r">${esc(turf)}</span></div>
    ${variant !== 'B' ? `<div class="mk-hero">${DA.districtArt(t.district) ?? ''}${top}</div>` : top}
    <div class="mk-reads">
      <span class="mk-read"><small>Threat</small><b><span class="mk-gauge">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= v.threat ? 'on' : ''}"></i>`).join('')}</span>${v.threat} of 5</b></span>
      <span class="mk-read"><small>Crew away</small><b>${v.days} ${v.days === 1 ? 'day' : 'days'}</b></span>
      <span class="mk-read"><small>On the board</small><b>${left <= 0 ? 'Last day' : left === 1 ? 'Ends tomorrow' : `${left} days left`}</b></span>
      <span class="mk-read"><small>Standard</small><b class="${met ? 'is-met' : ''}">${esc(stdWord)}${met ? ' ✓' : ''}</b></span>
      ${spoilsWord ? `<span class="mk-read"><small>Spoils</small><b>${esc(spoilsWord)}</b></span>` : ''}
    </div>
    <div class="mk-brief"></div>`;
  const brief = sheet.querySelector('.mk-brief');
  for (const sel of ['p.muted.small', 'p.body', 'button.linkbtn[data-action="brief-more"]']) { const el = q(sel); if (el) brief.appendChild(el); }
  // other one-off lines (a grudge, an opening favour, a heist's step, the route) stay, under the brief
  const notes = document.createElement('div'); notes.className = 'mk-notes';
  for (const el of [...panel.children]) if (el.matches('p.grudgeline, p.openingline, .heistline, .routeplan, .route')) notes.appendChild(el);
  if (notes.children.length) sheet.appendChild(notes);
  for (const el of [q('h1'), q('p.muted'), std, spoils]) el?.remove();
  panel.insertBefore(sheet, panel.querySelector(':scope > .plangrid'));
  const mh = plan.querySelector('.plangrid__risk > .foldh2'); const cv = mh?.nextElementSibling;
  if (mh && cv) { const w = document.createElement('div'); w.className = 'mk-meet'; mh.parentNode.insertBefore(w, mh); w.append(mh, cv); }
  if (variant === 'D') { // the fight panel goes; its chance of losing someone moves under the risk choice (the plan bar's On their own, and the Orders line)
    const fs = plan.querySelector('.plangrid__risk > .fs');
    const loss = fs?.querySelector('.fs-loss')?.textContent.trim();
    fs?.remove();
    if (loss) {
      const [k, val] = loss.split(':');
      const line = `<p class="mk-loss">${esc(k)}: <b>${esc((val ?? '').trim())}</b> on Steady</p>`;
      const row = [...document.querySelectorAll('.qorders__row')].find((r) => /own/i.test(r.textContent));
      row?.insertAdjacentHTML('beforeend', line);
      plan.querySelector('.plangrid__orders')?.insertAdjacentHTML('beforeend', line);
    }
  }
  // Section heads say what is picked
  const ap = plan.querySelector('.plangrid__approach h2'); const on = plan.querySelector('.seg.is-on strong')?.textContent;
  if (ap && on) ap.innerHTML = `Approach <i>//</i> ${esc(on)}`;
  const sq = plan.querySelector('.plangrid__crew h2'); if (sq) sq.innerHTML = `Squad <i>//</i> ${V.plan.crew.length} of ${t.crewSize}`;
  const cl = plan.querySelector('.plangrid__client'); if (cl && !cl.querySelector('.mk-h')) cl.insertAdjacentHTML('afterbegin', `<p class="mk-h">Client <i>//</i> ${esc(v.client?.name ?? 'Walk-in')}</p>`);
  // The plan bar: a head, and the risk drawn as the board draws it
  const bar = document.querySelector('.jobsplit__side .planbar') ?? document.querySelector('.planbar');
  if (bar) {
    const lvlEl = bar.querySelector('.planbar__level .risk');
    const lvl = ['low', 'moderate', 'high', 'extreme'].find((k) => lvlEl?.classList.contains(`risk--${k}`));
    if (lvlEl && lvl) { const k = { low: 1, moderate: 2, high: 3, extreme: 4 }[lvl]; lvlEl.outerHTML = `<span class="mk-risk mk-risk--${lvl}"><span class="mk-gauge">${[1, 2, 3, 4].map((i) => `<i class="${i <= k ? 'on' : ''}"></i>`).join('')}</span>${lvl === 'moderate' ? 'mid' : lvl} risk</span>`; }
    bar.insertAdjacentHTML('afterbegin', variant !== 'B' ? `<p class="mk-h mk-bar-h">CH.02 <i>//</i> The call <i>//</i> ${esc(t.name)}</p>` : `<p class="mk-h mk-bar-h">The call <i>//</i> ${esc(t.name)}</p>`);
    if (variant !== 'B' && innerWidth >= 1400) { // the bar beside the board list; on a phone it stays pinned to the foot
      const wrap = document.createElement('section'); wrap.className = 'dsp-needs mk-callframe';
      wrap.innerHTML = '<span class="dsp-frame__tab dsp-frame__tab--a"></span><span class="dsp-frame__tab dsp-frame__tab--b"></span><span class="dsp-frame__side"></span><span class="dsp-frame__hazard"></span><div class="dsp-frame"><div class="dsp-frame__in"><div class="dsp-frame__line"><div class="dsp-frame__card"></div></div></div></div>';
      bar.parentNode.insertBefore(wrap, bar); wrap.querySelector('.dsp-frame__card').appendChild(bar);
    }
  }
}

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5197', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  const shot = async (vp, name, variant, full = false, scroll = 0) => {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
    await p.goto('http://localhost:5197/');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, state);
    await p.reload(); await p.waitForTimeout(800);
    await p.click('[data-action="nav"][data-id="jobs"]');
    await p.waitForFunction(() => !document.querySelector('.jobcard.is-reading'), null, { timeout: 20000 }).catch(() => {});
    await p.click('.jx-card >> nth=1'); await p.waitForTimeout(1800);
    if (variant) { await p.addStyleTag({ content: CSS }); await p.evaluate(build, variant); await p.waitForTimeout(300); }
    if (scroll) { await p.evaluate((y) => window.scrollTo(0, y), scroll); await p.waitForTimeout(200); }
    await p.screenshot({ path: `${out}${name}.png`, fullPage: full }); await p.close();
  };
  const wide = { width: 1440, height: 900 }; const phone = { width: 390, height: 844 };
  for (const [v, tag] of [[null, 'A-now'], ['B', 'B-in-line'], ['C', 'C-dossier'], ['D', 'D-dossier-no-fight']]) {
    await shot(wide, tag, v);
    await shot(wide, `${tag}-full`, v, true);
    await shot(phone, `${tag}-phone`, v);
    await shot(phone, `${tag}-phone-2`, v, false, 900);
  }
} finally { await b.close(); process.kill(-srv.pid); }
