// Mockup (2026-12-01): a job in two steps (owner: "Should this be a two screen thing, one with the actual mission and the
// information ... the recommended approach and setup with a overview ... so you can quickly send them off, But then if you want
// to manually do it ... click an arrow ... for the actual setup where you pick approach the team and the what theyll likely meet
// so thats all available on one screen instead of scrolling up and down"). Built on the job-plan mockup's look (D: the dossier,
// no fight panel; its CSS and job sheet are reused from ../2026-12-01-job-plan/capture.mjs, copied here). The real game on the
// day-15 save, Mahjong Ledger opened from the board; nothing here is in the game.
//   1-briefing  the job sheet, then Joss's plan in one panel: the approach, who goes and what each covers, the risk, what they'll
//               meet as a summary, the orders and the chance of losing someone, Send them / Watch live, and Set it up yourself ›
//   2-setup     the board list steps aside; a strip with ‹ Briefing and the job; three columns on one screen: approach and the
//               call (the plan bar in Needs you's frame), the squad board, what they'll likely meet (scrolling inside its panel)
// Each at 1440x900, 1180x820 and on a phone.
// Run: node docs/mockups/2026-12-01-job-two-step/capture.mjs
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
@media (max-width: 1399px) { .mk-bar-h { display: none !important; } .jobsplit__side .planbar { padding: 10px 12px !important; } .mk-r3 .mk-callframe .mk-bar-h { display: flex !important; } }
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


const CSS2 = `
/* Step 1, the briefing: Joss's plan in one panel */
.mk-jplan { margin-top: 16px; padding: 0 16px 16px; }
.mk-jplan > .mk-h { margin: 0 -16px 14px; }
.mk-jp { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 18px 32px; }
.mk-lbl { display: block; margin: 0 0 8px; font: 600 0.6rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.12em; text-transform: uppercase; color: #6a6470; }
.mk-lbl i { font-style: normal; color: var(--dsp-teal); margin-left: 6px; }
.mk-jp__col > .mk-lbl ~ .mk-lbl { margin-top: 18px; }
.mk-apcard { display: grid; gap: 3px; padding: 10px 12px; border: 1px solid color-mix(in srgb, var(--dsp-teal) 60%, #2c2a30); box-shadow: inset 3px 0 0 var(--dsp-teal);
  clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%);
  background: radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.035) 1px, transparent 1.2px) 0 0 / 12px 12px, linear-gradient(180deg, #1f2426, #151719); }
.mk-apcard strong { font: 700 0.95rem var(--display); letter-spacing: 0.1em; text-transform: uppercase; color: #d9e6e4; }
.mk-apcard span { font-size: 0.85rem; color: var(--muted); }
.mk-team { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 14px; }
.mk-team li { display: grid; gap: 2px; }
.mk-team b { font: 700 0.9rem var(--display); letter-spacing: 0.08em; text-transform: uppercase; }
.mk-team span { font-size: 0.8rem; color: var(--muted); }
.mk-jp__risk p { margin: 6px 0 0; font-size: 0.88rem; color: var(--muted); }
.mk-meetsum { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; }
.mk-meetsum li { --rc: #6d7787; display: flex; justify-content: space-between; gap: 8px; padding: 5px 0; border-bottom: 1px dashed #2c2a30; font-size: 0.85rem; }
.mk-meetsum em { font: 600 0.62rem var(--display); font-style: normal; letter-spacing: 0.14em; text-transform: uppercase; color: var(--rc); white-space: nowrap; }
.mk-meetsum .mk-r-low, .mk-meetsum .mk-r-safe { --rc: #86c9a2; } .mk-meetsum .mk-r-moderate { --rc: #d9b84a; } .mk-meetsum .mk-r-high { --rc: #e08a4f; } .mk-meetsum .mk-r-extreme { --rc: #e8766b; }
.mk-meetsum .is-danger span::after { content: ' ⚠'; color: #e8766b; }
.mk-ord { margin: 0; font-size: 0.88rem; }
.mk-jp__go { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 20px; padding-top: 16px; border-top: 1px solid #2c2a30; }
.mk-jp__go .planbar__go { display: flex; gap: 10px; }
.mk-jp__go .btn--primary { min-width: 220px; background: var(--dsp-red); border-color: var(--dsp-red); clip-path: polygon(0 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%); }
.mk-setupbtn { margin-left: auto; min-height: 44px; padding: 0 16px; background: none; border: 1px solid color-mix(in srgb, var(--dsp-teal) 50%, transparent); color: var(--dsp-teal);
  font: 600 0.78rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.12em; text-transform: uppercase; cursor: pointer; }
.mk-briefmode .planbar, .mk-briefmode .mk-callframe { display: none !important; }
@media (max-width: 699px) { .mk-jp { grid-template-columns: minmax(0, 1fr); } .mk-jp__go .planbar__go { flex: 1 1 100%; } .mk-jp__go .btn--primary { flex: 1; min-width: 0; } .mk-setupbtn { margin: 0; width: 100%; } }

/* Step 2, the setup: everything on one screen */
.mk-setupmode .jobsplit__list { display: none !important; }
@media (min-width: 1400px) { .mk-setupmode { grid-template-columns: minmax(0, 1fr) !important; } .mk-setupmode .jobsplit__plan { grid-column: 1; } .mk-setupmode > .jobsplit__side { display: none !important; } }
.mk-sgrid .plangrid__approach, .mk-sgrid .plangrid__crew { grid-area: auto; }
.mk-scol.jobsplit__side { position: static; max-height: none; display: grid; gap: 16px; align-content: start; }
/* The briefing fits one screen: a shorter picture, the brief folded to two lines */
.mk-briefmode .mk-hero { height: 120px; }
.mk-briefmode .mk-brief .muted.small { display: none; }
.mk-briefmode .mk-brief .body { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.mk-strip { display: flex; align-items: center; gap: 14px; padding: 8px 16px 8px 8px; }
.mk-strip h1 { margin: 0; font: 700 1.3rem var(--display); letter-spacing: 0.08em; text-transform: uppercase; }
.mk-strip .mk-ph__t { flex: 1; min-width: 0; }
.mk-strip .mk-pay b, .mk-strip .mk-pay i { font-size: 1.1rem; }
.mk-backbtn { flex: none; min-height: 40px; padding: 0 12px; background: none; border: 1px solid #34313a; color: var(--dsp-teal); font: 600 0.72rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.12em; text-transform: uppercase; cursor: pointer; }
.mk-sgrid { display: grid; gap: 16px; margin-top: 14px; }
.mk-scol { display: grid; gap: 16px; align-content: start; min-height: 0; }
.mk-sgrid .plangrid__approach .segmented { gap: 8px; }
.mk-sgrid .plangrid__approach .seg { min-height: 0; padding: 8px 10px; }
@media (min-width: 900px) {
  .mk-sgrid { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); grid-template-areas: 'ap sq' 'meet sq'; }
  .mk-scol--ap { grid-area: ap; } .mk-scol--sq { grid-area: sq; } .mk-scol--meet { grid-area: meet; }
}
@media (min-width: 1400px) {
  .mk-sgrid { grid-template-columns: 380px minmax(0, 1fr) 400px; grid-template-areas: 'ap sq meet'; }
}
.mk-sgrid.is-fit > .mk-scol { overflow-y: auto; overscroll-behavior: contain; }
.mk-sgrid.is-fit .mk-meet { max-height: 100%; overflow-y: auto; }
@media (max-width: 899px) { .mk-strip h1 { font-size: 1rem; } .mk-strip .mk-ph__t { display: none; } }
`;


const CSS3 = `
/* Round 2: the approach as structured cards, and both steps fitted to a laptop's first screen (about 1440x760) */
.mk-ap { --rc: #6d7787; position: relative; display: grid; gap: 7px; align-content: start; width: 100%; padding: 9px 11px 10px; text-align: left; color: var(--text); font: inherit; cursor: pointer;
  border: 1px solid #2c2a30; clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%);
  background: radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.035) 1px, transparent 1.2px) 0 0 / 12px 12px, linear-gradient(180deg, #1e1c21, #151418); }
.mk-ap.is-on { border-color: color-mix(in srgb, var(--dsp-teal) 60%, #2c2a30); box-shadow: inset 3px 0 0 var(--dsp-teal); background: radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.035) 1px, transparent 1.2px) 0 0 / 12px 12px, linear-gradient(180deg, #1f2426, #151719); }
.mk-ap__top { display: flex; align-items: center; gap: 8px; }
.mk-ap__top strong { flex: 1; font: 700 0.95rem var(--display); letter-spacing: 0.1em; text-transform: uppercase; color: #d9e6e4; }
.mk-ap.is-on .mk-ap__top strong::after { content: ''; display: inline-block; width: 0.5em; height: 0.85em; margin-left: 6px; vertical-align: -0.05em; background: var(--dsp-teal); opacity: 0.85; }
.mk-ap__risk { display: inline-flex; align-items: center; gap: 6px; font: 600 0.62rem var(--display); letter-spacing: 0.14em; text-transform: uppercase; color: var(--rc); white-space: nowrap; }
.mk-ap__risk .mk-gauge i { width: 4px; height: 10px; } .mk-ap__risk .mk-gauge i.on { background: var(--rc); }
.mk-ap--low { --rc: #86c9a2; } .mk-ap--moderate { --rc: #d9b84a; } .mk-ap--high { --rc: #e08a4f; } .mk-ap--extreme { --rc: #e8766b; }
.mk-ap__fx { display: flex; flex-wrap: wrap; gap: 4px; }
.mk-fx { display: inline-flex; align-items: center; gap: 4px; padding: 1px 6px; border: 1px solid currentColor; font: 600 0.64rem var(--display); letter-spacing: 0.1em; text-transform: uppercase; white-space: nowrap; }
.mk-fx svg { width: 12px; height: 12px; } .mk-fx--good { color: var(--dsp-teal); } .mk-fx--cost { color: var(--dsp-amber); }
.mk-ap__fit { font-size: 0.74rem; color: var(--dsp-faint); line-height: 1.3; } .mk-ap__fit b { color: var(--muted); font-weight: 500; }
.mk-apgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.mk-apalt { margin: 6px 0 0; font-size: 0.78rem; color: var(--dsp-faint); } .mk-apalt b { font-weight: 600; }
.mk-apalt .mk-r-low { color: #86c9a2; } .mk-apalt .mk-r-moderate { color: #d9b84a; } .mk-apalt .mk-r-high { color: #e08a4f; } .mk-apalt .mk-r-extreme { color: #e8766b; }

/* The briefing, fitted: a shorter picture, the plan in three columns, smaller faces with their stat beside them */
.mk-f2.mk-briefmode .mk-hero { height: 92px; } .mk-f2 .mk-hero .mk-top h1 { font-size: 1.6rem; } .mk-f2 .mk-hero .mk-top { padding-bottom: 8px; }
.mk-f2 .mk-read { padding: 5px 14px 5px 10px; } .mk-f2 .mk-reads { margin-top: 6px; }
.mk-f2 .mk-brief { padding-top: 8px; } .mk-f2 .mk-brief .body { margin: 0; font-size: 0.92rem; }
.mk-f2 .mk-brief [data-action="brief-more"] { min-height: 0; padding: 2px 0 6px; font-size: 0.85rem; }
.mk-f2 .mk-jplan { margin-top: 12px; padding-bottom: 12px; } .mk-f2 .mk-jplan > .mk-h { margin-bottom: 10px; }
.mk-f2 .mk-jp { grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr) minmax(0, 0.9fr); gap: 12px 24px; }
.mk-f2 .mk-jp__col > .mk-lbl ~ .mk-lbl { margin-top: 12px; }
.mk-f2 .mk-team { gap: 18px; flex-wrap: nowrap; } .mk-f2 .mk-team li { flex: none; grid-template-columns: 48px auto; grid-template-rows: auto auto; column-gap: 8px; align-items: center; }
.mk-f2 .mk-team li .face { grid-row: 1 / 3; } .mk-f2 .mk-team b { align-self: end; } .mk-f2 .mk-team span { align-self: start; }
.mk-f2 .mk-meetsum { grid-template-columns: 1fr; } .mk-f2 .mk-meetsum li { padding: 4px 0; }
.mk-f2 .mk-jp__go { margin-top: 12px; padding-top: 12px; }
@media (max-width: 1099px) { .mk-f2 .mk-jp { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } .mk-f2 .mk-jp__col--meet { grid-column: 1 / -1; } .mk-f2 .mk-jp__col--meet .mk-meetsum { grid-template-columns: 1fr 1fr; } }
@media (max-width: 699px) { .mk-f2 .mk-jp { grid-template-columns: minmax(0, 1fr); } .mk-f2 .mk-jp__col--meet .mk-meetsum { grid-template-columns: 1fr 1fr; } }

/* The setup, fitted: approach, squad, meet across the top; the call as one wide bar in Needs you's frame along the foot */
.mk-f2 .mk-strip { padding-top: 4px; padding-bottom: 4px; }
.mk-f2 .mk-sgrid { margin-top: 10px; gap: 14px; }
@media (min-width: 1100px) {
  .mk-f2 .mk-sgrid { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr) minmax(0, 0.95fr); grid-template-rows: minmax(0, 1fr) auto; grid-template-areas: 'ap sq meet' 'call call call'; }
}
.mk-scol--call { grid-area: call; }
.mk-f2 .plangrid__approach, .mk-f2 .plangrid__crew, .mk-f2 .mk-meet { height: 100%; }
.mk-f2 .plangrid__crew .sizebadge, .mk-f2 .plangrid__crew > p.muted.small { display: none; }
.mk-f2 .plangrid__crew h2 .mk-sz { margin-left: auto; color: #86c9a2; font-size: 0.66rem; }
.mk-f2 .board__mat { --cell: 38px; padding-top: 8px; gap: 6px; }
.mk-f2 .plangrid__crew h2 { margin-bottom: 8px; }
.mk-f2 .jossline { margin: 8px 0 0; font-size: 0.85rem; }
.mk-f2 .cover__row { padding-top: 6px !important; padding-bottom: 6px !important; }
.mk-callbar { margin: 0 -6px 0 -12px; padding: 5px 6px 0 12px; }
.mk-callbar .dsp-frame__card { padding: 10px 14px 12px; }
.mk-callbar .planbar { display: grid !important; grid-template-columns: minmax(0, 1fr) minmax(0, 2.1fr) auto; align-items: end; gap: 0 22px; margin: 0; padding: 0 !important; background: none !important; border: 0 !important; clip-path: none !important; position: static !important; box-shadow: none; }
.mk-callbar .mk-bar-h { grid-column: 1 / -1; margin: 0 0 6px; padding: 0; min-height: 0; background: none; border: 0; font-size: 0.62rem; letter-spacing: 0.14em; color: color-mix(in srgb, var(--dsp-red) 80%, #fff); opacity: 0.85; }
.mk-callbar .mk-bar-h i { color: inherit; }
.mk-callbar .planbar__read { grid-column: 1; grid-row: 2; align-self: center; }
.mk-callbar .qorders { grid-column: 2; grid-row: 2; display: grid !important; grid-template-columns: 1fr 1fr; gap: 0 16px; padding: 0; border: 0; }
.mk-callbar .planbar__go { grid-column: 3; grid-row: 2; display: grid; gap: 6px; align-self: center; }
.mk-callbar .planbar__go .btn { min-width: 210px; }
.mk-callbar .planbar__go .btn--primary { background: var(--dsp-red); border-color: var(--dsp-red); clip-path: polygon(0 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%); }
.mk-callbar .planbar__tries { grid-column: 1 / -1; }
.mk-callbar .qchip { min-height: 38px; position: relative; border: 0; border-right: 1px solid #2c2a30; background: none; border-radius: 0; color: var(--muted); }
.mk-callbar .qorders__chips { gap: 0; border: 1px solid #2c2a30; border-right: 0; }
.mk-callbar .qchip.is-on { color: var(--dsp-teal); background: rgba(111, 184, 176, 0.06); }
.mk-callbar .qchip.is-on::before { content: ''; position: absolute; left: 0; right: 0; top: -1px; height: 3px; background: var(--dsp-teal); }
.mk-callbar .mk-loss { grid-column: 2; grid-row: 3; margin: 2px 0 0; font-size: 0.76rem; }
.mk-callbar .planbar__level .mk-risk { font-size: 0.95rem; }
`;

const CSS4 = `
/* Round 3: the approach as a compact list (name and its impact), the call back under it, the squad board given room */
@media (min-width: 1100px) { .mk-r3 .mk-sgrid { grid-template-columns: 300px minmax(0, 1fr) 290px; grid-template-rows: minmax(0, 1fr); grid-template-areas: 'ap sq meet'; } }
@media (min-width: 1400px) { .mk-r3 .mk-sgrid { grid-template-columns: 340px minmax(0, 1fr) 360px; } }
/* the call in the left column at any width from 1100px (the game's side-column rules start at 1400px) */
.mk-r3 .mk-scol--ap .planbar { position: static !important; display: flex; flex-direction: column; align-items: stretch; margin: 0; box-shadow: none; }
.mk-r3 .mk-scol--ap .planbar .btn { width: 100%; }
.mk-r3 .mk-scol--ap .planbar__go { display: grid; grid-template-columns: 1fr auto; gap: 8px; }
.mk-r3 .mk-scol--ap .planbar__go .planbar__alt { width: auto; padding: 0 14px; }
.mk-r3 .mk-scol--ap .qorders { display: grid; gap: 6px; }
.mk-r3 .mk-scol--ap .qchip { position: relative; min-height: 36px; border: 0; border-right: 1px solid #2c2a30; background: none; border-radius: 0; color: var(--muted); }
.mk-r3 .mk-scol--ap .qorders__chips { gap: 0; border: 1px solid #2c2a30; border-right: 0; }
.mk-r3 .mk-scol--ap .qchip.is-on { color: var(--dsp-teal); background: rgba(111, 184, 176, 0.06); }
.mk-r3 .mk-scol--ap .qchip.is-on::before { content: ''; position: absolute; left: 0; right: 0; top: -1px; height: 3px; background: var(--dsp-teal); }
/* Round 4: the left column compacted (owner: "close is there any wiggle room to compact this side to fit it in") */
.mk-r3 .mk-scol--ap .planbar__read { position: relative; }
.mk-r3 .mk-scol--ap .planbar__why--more b { position: absolute; top: 2px; right: 0; font-size: 0.85rem; } /* 1 to try beside the risk, not under it */
.mk-r3 .mk-scol--ap .planbar__why--more { display: block; padding: 0; }
@media (max-width: 1399px) {
  .mk-r3 .mk-scol--ap .mk-callframe .mk-bar-h { display: none !important; } /* the red frame already says it */
  .mk-r3 .mk-ap--row { min-height: 34px; padding: 3px 8px; gap: 8px; } .mk-r3 .mk-apgrid--rows { gap: 4px; }
  .mk-r3 .mk-ap--row strong { font-size: 0.85rem; letter-spacing: 0.08em; }
  .mk-r3 .mk-ap--row .mk-ap__fx { flex-wrap: nowrap; gap: 3px; }
  .mk-r3 .mk-ap--row .mk-fx { font-size: 0.58rem; letter-spacing: 0.05em; padding: 1px 4px; gap: 3px; } .mk-r3 .mk-ap--row .mk-fx svg { width: 10px; height: 10px; }
  .mk-r3 .plangrid__approach { padding-bottom: 10px; }
  .mk-r3 .mk-scol--ap { gap: 10px; }
  .mk-r3 .mk-scol--ap .planbar { gap: 5px; }
  .mk-r3 .mk-scol--ap .qorders { gap: 3px; } .mk-r3 .mk-scol--ap .qorders__row { gap: 2px; }
  .mk-r3 .mk-scol--ap .mk-loss { margin-top: 0; font-size: 0.72rem; }
}
@media (max-width: 1399px) { .mk-r3 .mk-scol--ap .plangrid__approach h2 { min-height: 34px; margin-bottom: 6px; } .mk-r3 .mk-scol--ap .mk-callframe .dsp-frame__card { padding: 8px 12px 10px; } .mk-r3 .mk-scol--ap .planbar { gap: 6px; } .mk-r3 .mk-scol--ap .planbar__go .btn { font-size: 0.85rem; letter-spacing: 0.1em; white-space: nowrap; padding: 0 10px; } .mk-r3 .mk-scol--ap .qchip { font-size: 0.72rem; } .mk-r3 .mk-ap--row { padding: 4px 8px; } }
.mk-r3 .mk-scol--ap .planbar__why, .mk-r3 .mk-scol--ap .planbar__line { display: block; overflow: visible; -webkit-line-clamp: unset; }
.mk-apgrid--rows { grid-template-columns: minmax(0, 1fr); gap: 6px; }
.mk-ap--row { grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 10px; padding: 9px 10px; min-height: 44px; }
.mk-ap--row .mk-ap__fx { justify-content: flex-end; }
.mk-ap--row strong { font: 700 0.92rem var(--display); letter-spacing: 0.1em; text-transform: uppercase; color: #d9e6e4; white-space: nowrap; }
.mk-ap--row.is-on strong::after { content: ''; display: inline-block; width: 0.5em; height: 0.85em; margin-left: 6px; vertical-align: -0.05em; background: var(--dsp-teal); opacity: 0.85; }
.mk-r3 .plangrid__approach { height: auto; padding-bottom: 12px; }
.mk-r3 .mk-scol--ap { gap: 14px; }
.mk-r3 .board__mat { --cell: 49px; padding: 14px 12px 12px; gap: 12px; }
.mk-r3 .plangrid__crew > p.muted.small { display: block; }
.mk-r3 .mk-callframe .dsp-frame__card { padding: 10px 14px 12px; }
.mk-r3 .mk-callframe .planbar__go .btn { min-height: 44px; }
.mk-r3 .mk-ap--row { min-height: 38px; padding: 5px 10px; } .mk-r3 .mk-apgrid--rows { gap: 5px; }
.mk-r3 .plangrid__approach h2 { margin-bottom: 8px; }
.mk-r3 .mk-callframe .qchip { min-height: 36px; } .mk-r3 .mk-callframe .qorders { gap: 6px; padding-top: 2px; }
.mk-r3 .mk-callframe .planbar__read { margin-bottom: 2px; } .mk-r3 .mk-callframe .planbar .mk-risk { font-size: 0.92rem; }
.mk-r3 .mk-callframe .planbar { gap: 8px; } .mk-r3 .mk-callframe .mk-loss { margin-top: 2px; font-size: 0.76rem; }
`;

const CSS5 = `
/* Round 5: the setup's section heads as the panel's head bar (flush with the top, like What they'll likely meet) */
.mk-r3 .mk-sgrid .plangrid__approach h2, .mk-r3 .mk-sgrid .plangrid__crew h2 { display: flex; align-items: center; gap: 8px; margin: 0 -14px 10px; padding: 0 14px; min-height: 40px;
  background: #0f0e12; border-bottom: 1px solid #2c2a30; font: 600 0.72rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.12em; text-transform: uppercase; color: var(--dsp-teal); }
.mk-r3 .mk-sgrid h2::after { display: none; }
.mk-r3 .mk-sgrid h2 i { font-style: normal; color: #6a6470; }
.mk-r3 .mk-sgrid .plangrid__crew h2 .mk-sz { margin-left: auto; font-size: 0.62rem; letter-spacing: 0.1em; }
@media (max-width: 1399px) { .mk-r3 .mk-sgrid .plangrid__approach h2, .mk-r3 .mk-sgrid .plangrid__crew h2 { min-height: 34px; margin-bottom: 8px; } }

/* The heading bar: four looks */
.mk-strip.mk-hb { padding: 0; gap: 0; min-height: 60px; align-items: stretch; }
.mk-hb h1 { margin: 0; font: 700 1.35rem var(--display); letter-spacing: 0.08em; text-transform: uppercase; color: #e6eeec; white-space: nowrap; }
.mk-hb .mk-ph__t { flex: none; font-size: 0.6rem; }
.mk-hb .mk-pay { align-self: center; margin-right: 14px; }
.mk-hb-back { flex: none; width: 52px; display: grid; place-items: center; background: #0f0e12; border: 0; border-right: 1px solid #2c2a30; color: var(--dsp-teal); font: 600 1.4rem var(--display); cursor: pointer; }
.mk-hb-id { display: grid; align-content: center; gap: 2px; padding: 0 18px; min-width: 0; }
.mk-hb-cells { display: flex; margin-left: auto; align-self: stretch; }
.mk-hb-cell { display: grid; align-content: center; gap: 2px; padding: 0 16px; border-left: 1px solid #2c2a30; }
.mk-hb-cell small { font: 600 0.56rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.12em; text-transform: uppercase; color: #6a6470; }
.mk-hb-cell b { font: 600 0.92rem var(--display); letter-spacing: 0.06em; white-space: nowrap; display: inline-flex; align-items: center; gap: 6px; }
.mk-hb-cell .mk-gauge i { width: 5px; height: 11px; } .mk-hb-cell .mk-gauge i.on { background: #d9b84a; }
.mk-hb-cell:last-child { border-right: 1px solid #2c2a30; margin-right: 14px; }
.mk-hb .mk-risk { font-size: 0.85rem; } .mk-hb .mk-risk .mk-gauge i { width: 5px; height: 11px; }
/* b: the district's street as a band behind the bar */
.mk-hb--b { position: relative; min-height: 74px; overflow: hidden; }
.mk-hb--b .mk-hb-art { position: absolute; inset: 0; display: flex; align-items: center; line-height: 0; opacity: 0.95; }
.mk-hb--b .mk-hb-art .scene { width: 100%; height: auto; }
.mk-hb--b::before { content: ''; position: absolute; inset: 0; z-index: 1; background: repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.2) 0 1px, transparent 1px 3px), linear-gradient(90deg, rgba(20, 19, 23, 0.92) 8%, rgba(20, 19, 23, 0.35) 40%, rgba(20, 19, 23, 0.2) 55%, rgba(20, 19, 23, 0.9) 78%); }
.mk-hb--b h1 { text-shadow: 0 2px 0 rgba(0, 0, 0, 0.7); }
.mk-hb--b > *:not(.mk-hb-art) { position: relative; z-index: 2; }
.mk-hb--b .mk-hb-back { background: rgba(15, 14, 18, 0.8); }
.mk-hb--b h1 { font-size: 1.6rem; } .mk-hb--b h1::before { content: '▌'; color: var(--dsp-teal); margin-right: 8px; }
/* c: the two steps as tabs */
.mk-hb-steps { display: flex; align-self: stretch; border-right: 1px solid #2c2a30; }
.mk-hb-step { position: relative; display: grid; align-content: center; gap: 1px; padding: 0 16px; background: none; border: 0; border-right: 1px solid #2c2a30; color: var(--muted); text-align: left; cursor: pointer; font: inherit; }
.mk-hb-step:last-child { border-right: 0; }
.mk-hb-step small { font: 600 0.56rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.12em; color: #6a6470; }
.mk-hb-step span { font: 600 0.82rem var(--display); letter-spacing: 0.14em; text-transform: uppercase; }
.mk-hb-step.is-done span::before { content: '✓ '; color: var(--dsp-teal); }
.mk-hb-step.is-on { color: var(--dsp-teal); background: rgba(111, 184, 176, 0.06); }
.mk-hb-step.is-on::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 3px; background: var(--dsp-teal); }
/* d: one line, the readouts between hairlines */
.mk-hb--d h1 { padding: 0 18px; align-self: center; }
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


async function step(which) {
  const [VW, SH] = await Promise.all(['/src/ui/view.js', '/src/ui/shared.js'].map((u) => import(u)));
  const st = VW.state; const V = VW.V; const { esc, face } = SH;
  const plan = document.querySelector('.jobsplit__plan'); const panel = plan.querySelector(':scope > .panel');
  const sheet = panel.querySelector('.mk-sheet'); const grid = panel.querySelector('.plangrid');
  const bar = document.querySelector('.planbar');
  const split = document.querySelector('.jobsplit');
  if (which === 'brief') {
    const ap = plan.querySelector('.seg.is-on');
    const apName = ap.querySelector('strong').textContent.trim(); const apDesc = ap.querySelector('span').textContent.trim();
    const crew = V.plan.crew.map((id) => st.crew.find((o) => o.id === id)).filter(Boolean);
    const lines = [...plan.querySelectorAll('.pcol__line')].map((e) => e.textContent.trim());
    const riskHtml = bar.querySelector('.mk-risk')?.outerHTML ?? '';
    const why = (bar.querySelector('.planbar__line') ?? bar.querySelector('.planbar__why'))?.textContent.replace(/[▾▴]/g, '').replace(/\+?\d+ (more|to try).*$/, '').trim();
    // what they'll meet, from the planner's read (core/squad.js planRead), so it is there even when the list is folded
    const SQ = await import('/src/core/squad.js');
    const job = st.jobs.find((j) => j.id === V.plan.jobId);
    const ow = st.crew.find((o) => o.id === V.plan.overwatch) ?? null; const wh = st.crew.find((o) => o.id === V.plan.wheels) ?? null;
    const { cov } = SQ.planRead(st, job, { crew, approach: V.plan.approach, overwatch: ow, kit: V.plan.kit, wheels: wh });
    const meet = cov.rows.map((r) => ({ name: r.name, danger: !!r.danger, lvl: r.effective ?? 'low' }));
    const allLow = meet.every((m) => m.lvl === 'low' || m.lvl === 'safe');
    const orders = (plan.querySelector('.orderline')?.textContent ?? '').replace(/change/i, '').replace(/^\s*Send them · /, '').replace(/\s+/g, ' ').trim();
    const loss = plan.querySelector('.plangrid__orders .mk-loss')?.innerHTML ?? '';
    const go = bar.querySelector('.planbar__go')?.outerHTML ?? '';
    grid.style.display = 'none'; split.classList.add('mk-briefmode');
    const more = panel.querySelector('[data-action="brief-more"]'); if (more) more.textContent = 'Read more';
    panel.insertAdjacentHTML('beforeend', `<section class="mk-panel mk-jplan">
      <p class="mk-h">${esc(VW.state && 'Joss')}'s plan <i>//</i> ${esc(apName)} <i>//</i> ${crew.length} ${crew.length === 1 ? 'runner' : 'runners'}</p>
      <div class="mk-jp">
        <div class="mk-jp__col">
          <small class="mk-lbl">Approach</small><div class="mk-apcard"><strong>${esc(apName)}</strong><span>${esc(apDesc)}</span></div>
          <small class="mk-lbl">Who goes</small><ul class="mk-team">${crew.map((op, i) => `<li>${face(op, 'md')}<b>${esc(op.handle)}</b><span>${esc(lines[i] ?? '')}</span></li>`).join('')}</ul>
        </div>
        <div class="mk-jp__col">
          <small class="mk-lbl">The read</small><div class="mk-jp__risk">${riskHtml}<p>${esc(why ?? '')}</p></div>
          <small class="mk-lbl">What they'll meet<i>${meet.length}${allLow ? ' · all low' : ''}</i></small>
          <ul class="mk-meetsum">${meet.map((m) => `<li class="mk-r-${m.lvl} ${m.danger ? 'is-danger' : ''}"><span>${esc(m.name)}</span><em>${m.lvl === 'moderate' ? 'mid' : m.lvl}</em></li>`).join('')}</ul>
          <small class="mk-lbl">Orders</small><p class="mk-ord">${esc(orders)}</p>${loss ? `<p class="mk-loss">${loss}</p>` : ''}
        </div>
      </div>
      <div class="mk-jp__go">${go}<button class="mk-setupbtn">Set it up yourself ›</button></div>
    </section>`);
    return;
  }
  // the setup
  split.classList.add('mk-setupmode');
  const label = sheet.querySelector('.mk-ph__t').outerHTML; const name = sheet.querySelector('h1').textContent; const pay = sheet.querySelector('.mk-pay').outerHTML;
  sheet.style.display = 'none';
  const strip = document.createElement('div'); strip.className = 'mk-panel mk-strip';
  strip.innerHTML = `<button class="mk-backbtn">‹ Briefing</button><h1>${esc(name)}</h1>${label}${pay}`;
  const g = document.createElement('div'); g.className = 'mk-sgrid';
  const col = (k) => { const c = document.createElement('div'); c.className = `mk-scol mk-scol--${k}`; g.appendChild(c); return c; };
  const cAp = col('ap'); const cSq = col('sq'); const cMeet = col('meet');
  cAp.appendChild(plan.querySelector('.plangrid__approach'));
  const frame = document.querySelector('.mk-callframe'); if (frame) { cAp.classList.add('jobsplit__side'); cAp.appendChild(frame); } // the side column's rules for the bar
  cSq.appendChild(plan.querySelector('.plangrid__crew'));
  const meet = plan.querySelector('.mk-meet'); if (meet) { meet.classList.add('scrollbox'); cMeet.appendChild(meet); }
  grid.style.display = 'none';
  panel.append(strip, g);
  if (innerWidth >= 900 && innerHeight >= 700) {
    g.classList.add('is-fit');
    g.style.height = `${innerHeight - g.getBoundingClientRect().top - 24}px`;
  }
}


// Round 2: structured approach cards, and the fitted layouts
async function fit2(arg) {
  const [which, r3] = Array.isArray(arg) ? arg : [arg, false];
  const [VW, SH, IC, MO, SQ, APm] = await Promise.all(['/src/ui/view.js', '/src/ui/shared.js', '/src/ui/icons.js', '/src/core/money.js', '/src/core/squad.js', '/src/data/approaches.js'].map((u) => import(u)));
  const st = VW.state; const V = VW.V; const { esc } = SH; const AP = APm.APPROACHES;
  const CJ = await import('/src/core/jobs.js');
  const job = st.jobs.find((j) => j.id === V.plan.jobId); const v = CJ.jobView(st, job);
  const crew = V.plan.crew.map((id) => st.crew.find((o) => o.id === id)).filter(Boolean);
  const ow = st.crew.find((o) => o.id === V.plan.overwatch) ?? null; const wh = st.crew.find((o) => o.id === V.plan.wheels) ?? null;
  const levelFor = (k) => SQ.planRead(st, job, { crew, approach: k, overwatch: ow, kit: V.plan.kit, wheels: wh }).level;
  const SUIT = { entry: 'doors', 'street-tech': 'street tech', 'corp-tech': 'corp tech', neural: 'neural', fight: 'fights', crowd: 'crowds', escape: 'getaways', threat: 'threats', law: 'police' };
  const uniq = (a) => [...new Set(a)];
  const word = (l) => (l === 'moderate' ? 'mid' : l);
  const gauge = (l) => { const n = { low: 1, moderate: 2, high: 3, extreme: 4 }[l] ?? 0; return `<span class="mk-gauge">${[1, 2, 3, 4].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`; };
  const fx = (k) => {
    const a = AP[k]; const out = [];
    for (const [stat, n] of Object.entries(a.mods ?? {})) out.push(['good', `${IC.statGlyph(stat)}+${n} ${esc(SH.statName(stat).toLowerCase())}`]);
    if (a.days < 0) out.push(['good', `${a.days} day`]);
    if (a.days > 0) out.push(['cost', `+${a.days} day`]);
    if (a.heat) out.push(['cost', `heat +${a.heat}`]);
    if (a.neural) out.push(['cost', `neural ${a.neural} a hack`]);
    if (a.bribePerThreat) out.push(['cost', `bribes ${esc(MO.money(a.bribePerThreat * v.threat))}`]);
    return out.map(([c, t]) => `<span class="mk-fx mk-fx--${c}">${t}</span>`).join('');
  };
  const levels = Object.fromEntries(Object.keys(AP).map((k) => [k, levelFor(k)]));
  const row = (k) => `<button class="mk-ap mk-ap--row ${V.plan.approach === k ? 'is-on' : ''}" data-action="approach" data-id="${k}" aria-pressed="${V.plan.approach === k}"><strong>${esc(AP[k].name)}</strong><span class="mk-ap__fx">${fx(k)}</span></button>`;
  const card = (k) => `<button class="mk-ap mk-ap--${levels[k]} ${V.plan.approach === k ? 'is-on' : ''}" data-action="approach" data-id="${k}" aria-pressed="${V.plan.approach === k}">
      <span class="mk-ap__top"><strong>${esc(AP[k].name)}</strong><span class="mk-ap__risk" title="Risk with this crew">${gauge(levels[k])}${word(levels[k])}</span></span>
      <span class="mk-ap__fx">${fx(k)}</span>
      <span class="mk-ap__fit"><b>Good on</b> ${esc(uniq(AP[k].favours.map((f) => SUIT[f] ?? f)).join(', '))} · <b>weak in</b> ${esc(uniq(AP[k].avoids.map((f) => SUIT[f] ?? f)).join(', '))}</span>
    </button>`;
  const split = document.querySelector('.jobsplit'); split.classList.add('mk-f2');
  if (which === 'brief') {
    const box = document.querySelector('.mk-apcard');
    const others = Object.keys(AP).filter((k) => k !== V.plan.approach).map((k) => `${esc(AP[k].name)} <b class="mk-r-${levels[k]}">${word(levels[k])}</b>`).join(' · ');
    box.outerHTML = `${card(V.plan.approach)}<p class="mk-apalt">With this crew: ${others}</p>`;
    const cols = document.querySelectorAll('.mk-jp__col');
    // three columns: approach and who goes | the read and the orders | what they'll meet
    const c3 = document.createElement('div'); c3.className = 'mk-jp__col mk-jp__col--meet';
    const lbl = [...cols[1].querySelectorAll('.mk-lbl')].find((e) => /meet/i.test(e.textContent)); const list = cols[1].querySelector('.mk-meetsum');
    c3.append(lbl, list); cols[1].parentNode.appendChild(c3);
    document.querySelectorAll('.mk-team .face').forEach((f) => { f.className = 'face'; f.querySelector('svg')?.setAttribute('width', '48'); f.querySelector('svg')?.setAttribute('height', '48'); });
    return;
  }
  const seg = document.querySelector('.plangrid__approach .segmented');
  if (seg) seg.outerHTML = r3 ? `<div class="mk-apgrid mk-apgrid--rows">${Object.keys(AP).map(row).join('')}</div>` : `<div class="mk-apgrid">${Object.keys(AP).map(card).join('')}</div>`;
  if (r3) {
    split.classList.add('mk-r3');
    const bar0 = document.querySelector('.planbar'); const cAp = document.querySelector('.mk-scol--ap');
    if (innerWidth >= 1100 && bar0 && cAp && !document.querySelector('.mk-callframe')) { // below 1400 the build left the bar pinned at the foot: frame it into the column too
      const wrap = document.createElement('section'); wrap.className = 'dsp-needs mk-callframe';
      wrap.innerHTML = '<span class="dsp-frame__tab dsp-frame__tab--a"></span><span class="dsp-frame__tab dsp-frame__tab--b"></span><span class="dsp-frame__side"></span><span class="dsp-frame__hazard"></span><div class="dsp-frame"><div class="dsp-frame__in"><div class="dsp-frame__line"><div class="dsp-frame__card"></div></div></div></div>';
      wrap.querySelector('.dsp-frame__card').appendChild(bar0); cAp.appendChild(wrap);
      const h = bar0.querySelector('.mk-bar-h'); if (h) { h.style.display = 'flex'; h.innerHTML = `CH.02 <i>//</i> The call`; }
      wrap.querySelector('.dsp-frame__card').style.setProperty('--x', '1');
    }
  }
  const sq = document.querySelector('.plangrid__crew h2'); const sz = document.querySelector('.plangrid__crew .sizebadge');
  if (sq && sz) sq.insertAdjacentHTML('beforeend', `<span class="mk-sz">${esc(sz.textContent.trim())}</span>`);
  // the call: one wide bar along the foot, in Needs you's frame
  const g = document.querySelector('.mk-sgrid');
  const bar = document.querySelector('.planbar');
  if (!r3 && innerWidth >= 1100 && bar) {
    const oldFrame = document.querySelector('.mk-callframe');
    const call = document.createElement('div'); call.className = 'mk-scol mk-scol--call';
    call.innerHTML = '<section class="dsp-needs mk-callbar"><span class="dsp-frame__tab dsp-frame__tab--a"></span><span class="dsp-frame__tab dsp-frame__tab--b"></span><span class="dsp-frame__side"></span><span class="dsp-frame__hazard"></span><div class="dsp-frame"><div class="dsp-frame__in"><div class="dsp-frame__line"><div class="dsp-frame__card"></div></div></div></div></section>';
    call.querySelector('.dsp-frame__card').appendChild(bar);
    g.appendChild(call); oldFrame?.remove();
    const h = bar.querySelector('.mk-bar-h'); if (h) h.innerHTML = `CH.02 <i>//</i> The call <i>//</i> ${esc(job ? CJ.jobView(st, job).tpl.name : '')}`;
    // the chance of losing someone under On their own
    const loss = bar.querySelector('.mk-loss'); if (loss) bar.appendChild(loss);
    document.querySelector('.mk-scol--ap').classList.remove('jobsplit__side');
  }
  if (innerWidth >= 900 && innerHeight >= 600) { g.classList.add('is-fit'); g.style.height = `${innerHeight - g.getBoundingClientRect().top - 16}px`; }
}

// Round 5: four heading bars for the setup
async function headerBar(hv) {
  const [VW, SH, CJ, DA] = await Promise.all(['/src/ui/view.js', '/src/ui/shared.js', '/src/core/jobs.js', '/src/ui/districtArt.js'].map((u) => import(u)));
  const st = VW.state; const V = VW.V; const { esc, cityName } = SH;
  const job = st.jobs.find((j) => j.id === V.plan.jobId); const v = CJ.jobView(st, job); const t = v.tpl;
  const strip = document.querySelector('.mk-strip'); if (!strip) return;
  const label = strip.querySelector('.mk-ph__t').outerHTML; const pay = strip.querySelector('.mk-pay').outerHTML;
  const risk = document.querySelector('.planbar .mk-risk')?.outerHTML ?? '';
  const left = job.expiresDay - st.day;
  const thr = `<span class="mk-gauge">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= v.threat ? 'on' : ''}"></i>`).join('')}</span>${v.threat}/5`;
  const cell = (k, val) => `<span class="mk-hb-cell"><small>${k}</small><b>${val}</b></span>`;
  const cells = `<div class="mk-hb-cells">${cell('Threat', thr)}${cell('Crew away', `${v.days} ${v.days === 1 ? 'day' : 'days'}`)}${cell('On the board', left <= 0 ? 'Last day' : `${left} days left`)}${hv === 'd' ? cell('Risk now', risk) : ''}</div>`;
  const back = '<button class="mk-hb-back" aria-label="Back to the briefing">‹</button>';
  const id = `<div class="mk-hb-id">${label}<h1>${esc(t.name)}</h1></div>`;
  strip.className = `mk-panel mk-strip mk-hb mk-hb--${hv}`;
  strip.innerHTML = {
    a: `${back}${id}${cells}${pay}`,
    b: `<div class="mk-hb-art" aria-hidden="true">${DA.districtArt(t.district) ?? ''}</div>${back}${id}${cells}${pay}`,
    c: `<div class="mk-hb-steps"><button class="mk-hb-step is-done"><small>01</small><span>Briefing</span></button><button class="mk-hb-step is-on" aria-current="step"><small>02</small><span>Setup</span></button></div>${id}${cells}${pay}`,
    d: `${back}<h1>${esc(t.name)}</h1>${cells}${pay}`,
  }[hv];
  const g = document.querySelector('.mk-sgrid');
  if (g?.classList.contains('is-fit')) g.style.height = `${innerHeight - g.getBoundingClientRect().top - 16}px`;
}

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5196', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  const shot = async (vp, name, variant, full = false, scroll = 0, top = 0) => {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
    await p.goto('http://localhost:5196/');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, state);
    await p.reload(); await p.waitForTimeout(800);
    await p.click('[data-action="nav"][data-id="jobs"]');
    await p.waitForFunction(() => !document.querySelector('.jobcard.is-reading'), null, { timeout: 20000 }).catch(() => {});
    await p.click('.jx-card >> nth=1'); await p.waitForTimeout(1800);
    if (variant) { const [variant0, hv] = variant.split(':'); variant = variant0; const w = variant.replace(/[23]$/, ''); const r2 = /[23]$/.test(variant); const r3 = variant.endsWith('3'); await p.addStyleTag({ content: CSS + CSS2 + (r2 ? CSS3 : '') + (r3 ? CSS4 : '') }); await p.evaluate(build, 'D'); await p.evaluate(step, w); if (r2) await p.evaluate(fit2, [w, r3]); if (r3) await p.addStyleTag({ content: CSS5 }); if (hv) await p.evaluate(headerBar, hv); await p.waitForTimeout(300); }
    if (scroll) { await p.evaluate((y) => window.scrollTo(0, y), scroll); await p.waitForTimeout(200); }
    if (top) { const bx = await p.locator('.mk-strip').boundingBox(); await p.screenshot({ path: `${out}${name}.png`, clip: { x: bx.x - 8, y: bx.y - 8, width: bx.width + 16, height: top } }); }
    else await p.screenshot({ path: `${out}${name}.png`, fullPage: full });
    await p.close();
  };
  const wide = { width: 1440, height: 900 }; const tab = { width: 1180, height: 820 }; const phone = { width: 390, height: 844 };
  const laptop = { width: 1440, height: 760 }; const small = { width: 1280, height: 720 };
  if (!['r2', 'r3', 'r5'].includes(process.argv[2])) for (const which of ['brief', 'setup']) {
    const tag = which === 'brief' ? '1-briefing' : '2-setup';
    await shot(wide, tag, which);
    await shot(tab, `${tag}-tablet`, which);
    await shot(phone, `${tag}-phone`, which);
    await shot(phone, `${tag}-phone-2`, which, false, which === 'brief' ? 700 : 900);
  }
  // Round 3 (owner: "Approach is taking up way too much space ... just be the approach and a structure of what the impact is, then
  // beneath it maybe have the send them block like before and then give breathing room back to the squad planner")
  if (process.argv[2] !== 'r5') for (const [vp, n] of [[laptop, '1440x760'], [small, '1280x720'], [wide, '1440x900']]) await shot(vp, `5-setup-roomy-${n}`, 'setup3');
  if (process.argv[2] === 'r3') process.exit(0);
  // Round 5 (owner: "Padding is quite high here the title could be closer to the top. Can we see a few different polished designs for the heading bar")
  for (const hv of ['a', 'b', 'c', 'd']) {
    const name = { a: 'H1-id-and-readouts', b: 'H2-street-band', c: 'H3-two-steps', d: 'H4-one-line' }[hv];
    await shot(laptop, `${name}`, `setup3:${hv}`);
    await shot(laptop, `${name}-closeup`, `setup3:${hv}`, false, 0, 230);
    await shot(small, `${name}-1280x720`, `setup3:${hv}`);
  }
  if (process.argv[2] === 'r5') process.exit(0);
  for (const which of ['brief2', 'setup2']) {
    const tag = which === 'brief2' ? '3-briefing-fit' : '4-setup-fit';
    await shot(laptop, `${tag}-1440x760`, which);
    await shot(small, `${tag}-1280x720`, which);
    await shot(wide, `${tag}-1440x900`, which);
    await shot(phone, `${tag}-phone`, which);
  }
} finally { await b.close(); process.kill(-srv.pid); }
