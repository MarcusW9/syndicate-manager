// Mockup (2026-12-07): Tong (Halls · Armoury · Elders' Table) in the instrument look that Today, Jobs and City already wear
// (owner: "Tongs design looks on old UI to me"; "mock up Tong"). Loads the real game on the day-15 save (seed 11), filled out to
// a second hall, a fuller stash and one seat taken, opens Tong, and swaps the panel for mockup markup built in the page from the
// game's own modules and the instrument classes (.jx-*, .dsp-*, .cx-*). Nothing here is in the game.
//   A  as it is now
//   B  cards: each hall a card led by its district's street, like City › Districts; the stash as item cards; the seats as cards
//   C  the ledger: each hall a row in one panel (landmark, beds, level, rent, heat, what's built), Football Manager style; the
//      stash and the seats as rows in the same panel
// Both share the head (the sub-tabs as Today's week row, the status line, Rename) and a side column (the tong's rank as steps and
// what the next one needs, the week's costs, a bed gauge, and Needs you). Each tab at 1440x900; Halls also on a phone (390x844)
// and a phone held sideways (844x390).
// Run: node docs/mockups/2026-12-07-tong/capture.mjs
import { createNewGame } from '../../../src/core/state.js';
import { advanceDay, isBlocked } from '../../../src/core/time.js';
import { sendOff } from '../../../src/core/autorun.js';
import { availability } from '../../../src/core/crew.js';
import { syncHalls } from '../../../src/core/halls.js';
import { makeItem, makeApex } from '../../../src/core/gear.js';
import { takeSeat } from '../../../src/core/backroom.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';

const out = new URL('.', import.meta.url).pathname;
let state = createNewGame({ seed: 11, startCrew: 'fresh' });
for (let d = 0; d < 14; d++) {
  const free = state.crew.filter((o) => availability(state, o).ok);
  if (d < 10 && state.jobs.length && free.length >= 2) state = sendOff(state, state.jobs[0].id, free.slice(0, 2).map((o) => o.id), 'stealth', 'steady', { callIn: 'never' });
  if (isBlocked(state)) break; state = advanceDay(state); if (isBlocked(state)) break;
}
// A tong a few weeks on, like the owner's: a second hall (the Night Market, level 2, bunks and two posts), more runners, gear in the
// stash, an old hand in the Medic's seat and another ready for a seat.
state = structuredClone(state);
state.tongName = 'Dark Legion';
state.cash = Math.max(state.cash, 24000);
const home = state.halls[0];
home.build = [...(home.build ?? []), { piece: 'workboard', x: 1, y: 1, rot: 0 }];
state.halls.push({ district: 'nightMarket', beds: 4, rent: 1500, level: 2, opened: state.day - 9, owned: false,
  build: [{ piece: 'bunks', x: 2, y: 2, rot: 0 }, { piece: 'window', x: 0, y: 0, rot: 0 }, { piece: 'gate', x: 4, y: 0, rot: 0 }] });
home.rent = 1500;
[['Ana Ruiz', 'Brass', 0], ['Kofi Mensah', 'Static', 1], ['Lin Yao', 'Thimble', 2], ['Dev Rao', 'Ledger', 3], ['Mei Ho', 'Kettle', 4], ['Sol Tan', 'Rivet', 0], ['Ari Wong', 'Sparrow', 1]].forEach(([name, handle, i]) => {
  const op = structuredClone(state.crew[i % state.crew.length]);
  op.id = `mk-${handle.toLowerCase()}`; op.name = name; op.handle = handle; op.age = 22 + i * 4; op.gear = { ...op.gear };
  if (['Thimble', 'Ledger', 'Rivet', 'Sparrow'].includes(handle)) op.hall = 'nightMarket';
  state.crew.push(op);
});
const old = state.crew.find((o) => o.id === 'mk-kettle'); old.age = 41; old.hall = 'oldTown';
const old2 = state.crew.find((o) => o.id === 'mk-ledger'); old2.age = 39;
syncHalls(state);
state = takeSeat(state, 'mk-kettle', 'medic');
for (const [type, tier] of [['rifle', 'custom'], ['pistol', 'verified'], ['pistol', 'standard'], ['vest', 'premium'], ['drone', 'verified'], ['deck', 'standard'], ['medkit', 'standard']]) {
  const item = makeItem(state, type, tier); if (tier !== 'standard') item.unseen = true; (state.stash ??= []).push(item);
}
const apex = makeApex(state, Object.keys((await import('../../../src/data/apexGear.js')).APEX_GEAR)[0]); apex.unseen = true; state.stash.push(apex);
(state.heatBy ??= {}).oldTown = 2;

const CSS = `
.main--wide:has(.mk-tong) { max-width: 1440px; }
.mk-tong .jx-head .mk-rename { min-height: 44px; padding: 0 12px; background: none; border: 1px solid color-mix(in srgb, var(--dsp-teal) 55%, transparent); color: var(--dsp-teal); font: 600 0.66rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.14em; text-transform: uppercase; clip-path: polygon(0 0, 100% 0, 100% calc(100% - 7px), calc(100% - 7px) 100%, 0 100%); cursor: pointer; }
.mk-cols { display: grid; grid-template-columns: minmax(0, 1.75fr) minmax(0, 1fr); gap: 20px; align-items: start; }
.mk-main { display: grid; gap: 16px; min-width: 0; }
.mk-side { display: grid; gap: 14px; position: sticky; top: 12px; }
.mono { font: 600 0.6rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.12em; text-transform: uppercase; color: #6a6470; }
.mk-steps { display: inline-flex; gap: 2px; vertical-align: middle; } .mk-steps i { width: 5px; height: 12px; background: #2c2a30; } .mk-steps i.on { background: var(--dsp-teal); }
.mk-steps--heat i.on { background: #86c9a2; } .mk-steps--heat.is-warm i.on { background: var(--dsp-amber); } .mk-steps--heat.is-hot i.on { background: #e8766b; }
.mk-beds { display: inline-flex; gap: 2px; vertical-align: middle; } .mk-beds i { width: 9px; height: 12px; background: #2c2a30; } .mk-beds i.on { background: var(--dsp-teal); }
.mk-amber { color: #e2b257; font-variant-numeric: tabular-nums; }
.mk-cap { font: 700 1.15rem var(--display); letter-spacing: 0.08em; text-transform: uppercase; color: #d9e6e4; }
.mk-home { display: inline-block; margin-left: 8px; padding: 0 6px; border: 1px solid var(--dsp-amber); color: var(--dsp-amber); font: 600 0.6rem var(--display); letter-spacing: 0.14em; vertical-align: 3px; }
.mk-chip { display: inline-block; padding: 1px 6px; border: 1px solid #3a373f; color: var(--muted); font: 600 0.62rem var(--display); letter-spacing: 0.12em; text-transform: uppercase; white-space: nowrap; }
.mk-chip--teal { border-color: color-mix(in srgb, var(--dsp-teal) 60%, transparent); color: var(--dsp-teal); }
.mk-chip--amber { border-color: color-mix(in srgb, var(--dsp-amber) 60%, transparent); color: var(--dsp-amber); }
.mk-chip--dim { border-style: dashed; color: #6a6470; }
.mk-chips { display: flex; flex-wrap: wrap; gap: 5px; }
.mk-faces { display: flex; } .mk-faces > * { margin-right: -6px; }
.mk-go { font: 600 0.66rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.14em; text-transform: uppercase; color: var(--dsp-teal); white-space: nowrap; }
.mk-btn { min-height: 44px; padding: 0 16px; background: none; border: 1px solid color-mix(in srgb, var(--dsp-teal) 60%, transparent); color: var(--dsp-teal); font: 600 0.74rem var(--display); letter-spacing: 0.14em; text-transform: uppercase; cursor: pointer; clip-path: polygon(0 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%); white-space: nowrap; }
.mk-btn--red { background: var(--dsp-red, #cf5450); border-color: transparent; color: #fff; }
.mk-btn--ghost { border-color: #3a373f; color: var(--muted); }
.mk-why { font-size: 0.8rem; color: var(--dsp-amber); }
.mk-intro { margin: 0; padding: 12px 16px 4px; font-size: 0.86rem; color: var(--muted); max-width: 70ch; }
.mk-filter { display: flex; flex-wrap: wrap; border-top: 1px solid var(--dsp-hair); border-bottom: 1px solid var(--dsp-hair); margin: 0 0 0 auto; }
.mk-filter button { position: relative; min-height: 40px; padding: 0 12px; background: none; border: 0; border-right: 1px solid var(--dsp-hair); color: var(--muted); font: 600 0.74rem var(--display); letter-spacing: 0.12em; text-transform: uppercase; cursor: pointer; }
.mk-filter button:first-child { border-left: 1px solid var(--dsp-hair); }
.mk-filter button.on { color: var(--dsp-teal); background: rgba(111, 184, 176, 0.06); }
.mk-filter button.on::before { content: ''; position: absolute; left: 0; right: 0; top: -1px; height: 3px; background: var(--dsp-teal); }
.mk-filter small { margin-left: 6px; color: var(--dsp-faint); font-size: 0.7rem; }
.mk-new { margin-left: 6px; padding: 0 5px; border: 1px solid #e8766b; color: #e8766b; font: 600 0.56rem var(--display); letter-spacing: 0.14em; vertical-align: 2px; }
.mk-tier { border-left: 3px solid var(--tc, #6d7787); }
.mk-t-grey { --tc: #8a8f99; } .mk-t-green { --tc: #86c9a2; } .mk-t-blue { --tc: #6aa9e8; } .mk-t-purple { --tc: #b48ae8; } .mk-t-gold { --tc: #e2b257; }
.mk-tiername { color: var(--tc); }
/* the card, as the Jobs board's */
.mk-card { position: relative; display: grid; gap: 10px; align-content: start; width: 100%; padding: 12px 14px 14px; text-align: left; color: var(--text); font: inherit;
  background: radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.035) 1px, transparent 1.2px) 0 0 / 12px 12px, linear-gradient(180deg, #1e1c21, #151418);
  border: 1px solid #2c2a30; clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%); }
.mk-card::before { content: ''; position: absolute; left: 12px; right: 26px; top: 0; height: 4px; background: repeating-linear-gradient(90deg, rgba(111, 184, 176, 0.35) 0 1px, transparent 1px 8px); z-index: 1; }
.mk-card.is-closed { background: repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.025) 0 6px, transparent 6px 12px), #141317; }
.mk-cards { list-style: none; margin: 0; padding: 14px; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 12px; }
.mk-cards--3 { grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr)); }
.mk-art { position: relative; display: flex; align-items: flex-end; margin: -12px -14px 0; height: 120px; overflow: hidden; line-height: 0; }
.mk-art .scene, .mk-art svg { display: block; width: 100%; height: auto; }
.mk-art::after { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.18) 0 1px, transparent 1px 3px), linear-gradient(180deg, transparent 40%, #1a191e); }
.mk-card.is-closed .mk-art { height: 70px; filter: grayscale(0.85) brightness(0.55); }
.mk-reads { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border-top: 1px solid var(--dsp-hair); border-bottom: 1px solid var(--dsp-hair); }
.mk-reads > span { display: grid; gap: 4px; padding: 7px 8px; border-left: 1px solid var(--dsp-hair); } .mk-reads > span:first-child { border-left: 0; padding-left: 0; }
.mk-reads b { font: 700 1rem var(--display); font-variant-numeric: tabular-nums; color: var(--text); white-space: nowrap; }
.mk-cardfoot { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-top: 8px; border-top: 1px dashed #2a282e; }
.mk-sub { display: block; font-size: 0.8rem; color: var(--muted); }
.mk-item { gap: 8px; }
.mk-item .mk-pic { display: grid; place-items: center; margin: -12px -14px 0; height: 92px; background: #0f0e12; border-bottom: 1px solid #2a282e; }
.mk-item .mk-pic { overflow: hidden; } .mk-item .mk-pic svg, .mk-item .mk-pic img { max-width: 90%; max-height: 74px; width: auto; height: auto; }
.mk-item .mk-pic .gearrow__art { display: contents; }
.mk-item .mk-cap { font-size: 0.98rem; }
.mk-item .mk-eff { font-size: 0.8rem; color: color-mix(in srgb, var(--dsp-teal) 85%, #fff); }
.mk-seat { gap: 9px; }
.mk-seat .mk-who { display: flex; align-items: center; gap: 12px; }
.mk-seat .mk-does { margin: 0; font-size: 0.82rem; color: var(--muted); }
.mk-seat.is-empty { border-style: dashed; }
.mk-seat .mk-btns { display: flex; gap: 8px; flex-wrap: wrap; }
.mk-strength { display: inline-flex; align-items: center; gap: 6px; font: 600 0.7rem var(--display); letter-spacing: 0.12em; text-transform: uppercase; color: var(--dsp-teal); }
/* C: the ledger */
.mk-tbl { list-style: none; margin: 0; padding: 0; }
.mk-th, .mk-tr { display: grid; grid-template-columns: 60px minmax(0, 1fr) 112px 40px 96px 110px 16px; align-items: center; gap: 12px; }
.mk-th { padding: 10px 16px 8px; font: 600 0.62rem var(--display); letter-spacing: 0.18em; text-transform: uppercase; color: #5f7a77; border-bottom: 1px solid #222a2e; }
.mk-tr { width: 100%; min-height: 72px; padding: 8px 16px; border: 0; border-bottom: 1px dashed #24282d; background: none; color: var(--text); font: inherit; text-align: left; cursor: pointer; }
.mk-tr:hover { background: rgba(111, 184, 176, 0.06); }
.mk-tr.is-open { background: rgba(111, 184, 176, 0.1); box-shadow: inset 3px 0 0 var(--dsp-teal); }
.mk-tr .mk-cap { font-size: 1.02rem; }
.mk-tr .lmk { width: 56px; height: 51px; align-self: start; }
.mk-tr--open { grid-template-columns: 60px minmax(0, 1fr) 84px 84px 40px 168px; cursor: default; }
.mk-tr--open .mk-why { font-size: 0.78rem; }
.mk-tr--open .mk-cap { color: #9aa3a8; }
.mk-th--open { grid-template-columns: 60px minmax(0, 1fr) 84px 84px 40px 168px; }
.mk-num { font: 700 1rem var(--display); font-variant-numeric: tabular-nums; white-space: nowrap; }
.mk-grp { margin: 0; padding: 12px 16px 6px; border-bottom: 1px solid #222a2e; }
.mk-grp b { color: var(--dsp-teal); font-weight: 600; }
.mk-irow { display: grid; grid-template-columns: 76px minmax(0, 1fr) 96px 80px 22px; align-items: center; gap: 14px; width: 100%; min-height: 64px; padding: 6px 16px; border: 0; border-bottom: 1px dashed #24282d; background: none; color: var(--text); font: inherit; text-align: left; cursor: pointer; }
.mk-irow .mk-pic { display: grid; place-items: center; height: 48px; background: #0f0e12; border: 1px solid #2a282e; }
.mk-irow .mk-pic { overflow: hidden; } .mk-irow .mk-pic svg, .mk-irow .mk-pic img { max-width: 100%; max-height: 40px; width: auto; height: auto; }
.mk-irow.mk-tier { border-left: 3px solid var(--tc, #6d7787); } .mk-irow .mk-pic .gearrow__art { display: contents; }
.mk-irow .mk-cap { font-size: 0.95rem; } .mk-irow .mk-eff { font-size: 0.8rem; color: color-mix(in srgb, var(--dsp-teal) 85%, #fff); }
.mk-srow { display: grid; grid-template-columns: 150px minmax(0, 1fr) auto; align-items: center; gap: 16px; padding: 12px 16px; border-bottom: 1px dashed #24282d; }
.mk-srow .mk-who { display: flex; align-items: center; gap: 10px; }
.mk-srow .mk-btns { display: flex; gap: 8px; }
.mk-srow.is-empty .mk-cap { color: #9aa3a8; }
/* the side column */
.mk-ladder { list-style: none; margin: 0; padding: 12px 16px 6px; display: grid; gap: 3px; }
.mk-ladder li { display: flex; align-items: center; gap: 10px; min-height: 30px; padding: 0 10px; background: #0f0e12; font: 600 0.66rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.14em; text-transform: uppercase; color: #6a6470; }
.mk-ladder li.is-ours { color: var(--dsp-teal); background: rgba(111, 184, 176, 0.08); box-shadow: inset 3px 0 0 var(--dsp-teal); }
.mk-ladder li.is-done { color: #9aa3a8; }
.mk-ladder li small { margin-left: auto; color: #6a6470; letter-spacing: 0.08em; }
.mk-next { margin: 4px 16px 12px; font-size: 0.84rem; color: var(--muted); }
.mk-nums { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); padding: 12px 16px 14px; gap: 12px; }
.mk-nums span { display: grid; gap: 3px; } .mk-nums b { font: 700 1.2rem var(--display); font-variant-numeric: tabular-nums; }
.mk-bedbar { padding: 0 16px 14px; } .mk-bedbar .jx-gauge { display: flex; gap: 2px; } .mk-bedbar .jx-gauge i { flex: 1; height: 10px; } .mk-bedbar .jx-gauge i.on { background: var(--dsp-teal); }
.mk-bedbar p { margin: 6px 0 0; font-size: 0.78rem; color: var(--dsp-faint); }
.mk-need .dsp-row { min-height: 50px; } .mk-need .dsp-row__stamp { color: var(--dsp-teal); } .mk-need .lmk { width: 34px; height: 31px; flex: none; }
.mk-need .mk-ic { display: grid; place-items: center; width: 34px; height: 34px; flex: none; border: 1px solid #2c2a30; color: var(--dsp-teal); font: 700 0.9rem var(--display); }
@media (max-width: 1099px) {
  .mk-th, .mk-th--open { display: none; }
  .mk-tr, .mk-tr--open { grid-template-columns: 56px minmax(0, 1fr) auto; grid-template-areas: 'm n go' 'm r r' 'm b b'; gap: 4px 12px; padding: 10px 14px; }
  .mk-tr > :nth-child(1) { grid-area: m; align-self: start; } .mk-tr > :nth-child(2) { grid-area: n; }
  .mk-tr > .mk-rd { grid-area: auto; } .mk-tr .mk-rdline { grid-area: r; display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; } .mk-tr .mk-rdline .mk-rd { display: inline-flex !important; align-items: center; gap: 6px; }
  .mk-tr > .mk-go, .mk-tr > .mk-act { grid-area: go; } .mk-tr--open > .mk-act { grid-area: b; }
  .mk-irow { grid-template-columns: 64px minmax(0, 1fr) 22px; } .mk-irow > .mk-tiercell, .mk-irow > .mk-price { display: none; }
  .mk-srow { grid-template-columns: minmax(0, 1fr); gap: 8px; }
}
@media (min-width: 1100px) { .mk-rdline { display: contents; } .mk-lbl { display: none; } }
.mk-lbl { margin-right: 4px; }
@media (max-width: 899px) {
  .mk-cols { grid-template-columns: minmax(0, 1fr); } .mk-side { position: static; }
  .mk-filter { margin: 0; width: 100%; overflow-x: auto; flex-wrap: nowrap; } .mk-filter button { flex: none; }
  .mk-cols .jx-panel > .jx-ph { flex-wrap: wrap; } .mk-cols .jx-panel > .jx-ph .mk-filter { order: 3; flex-basis: 100%; }
  .mk-art { height: 96px; }
  .mk-tong .jx-head .jx-status { flex: 1 1 auto; margin: 0; font-size: 0.86rem; }
  .mk-tong .jx-head .mk-rename { min-height: 36px; }
}
@media (max-height: 500px) and (orientation: landscape) { .mk-art { height: 72px; } }
`;

async function build(variant, tab) {
  const imp = (u) => import(u);
  const [VW, SH, HL, HT, RC, TG, TD, HB, DA, MO, GR, GD, BR, SE, BD, STT, TN, GUI] = await Promise.all([
    '/src/ui/view.js', '/src/ui/shared.js', '/src/core/halls.js', '/src/core/heat.js', '/src/ui/raidcards.js', '/src/core/tong.js', '/src/data/tong.js',
    '/src/ui/hallbuild.js', '/src/ui/districtArt.js', '/src/core/money.js', '/src/core/gear.js', '/src/data/gear.js', '/src/data/backroom.js',
    '/src/core/seats.js', '/src/core/backroom.js', '/src/data/stats.js', '/src/core/tongname.js', '/src/ui/gear.js'].map(imp));
  const [ART, CITY] = await Promise.all(['/src/ui/art.js', '/src/data/city.js'].map(imp));
  const st = VW.state; const { esc, face, cityName } = SH; const money = MO.money;
  const halls = st.halls ?? [];
  const sites = Object.entries((await imp('/src/data/halls.js')).HALL_SITES).filter(([d, s]) => s.deposit != null && !HL.hallIn(st, d));
  const rank = TG.rankOf(st); const ri = TD.TONG_RANKS.findIndex((r) => r.id === rank.id); const next = TD.TONG_RANKS[ri + 1];
  const beds = halls.reduce((n, h) => n + HL.bedsOf(h), 0);
  const living = halls.reduce((n, h) => n + HL.residents(st, h.district).length, 0);
  const rent = halls.reduce((n, h) => n + (h.owned ? 0 : h.rent), 0);
  const elders = BD.backroomWages(st);
  const name = TN.tongNameOf(st);
  const steps = (n, max, cls = '') => `<span class="mk-steps ${cls}">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  const heatSteps = (h) => steps(h, 10, `mk-steps--heat ${h >= 6 ? 'is-hot' : h >= 3 ? 'is-warm' : ''}`);
  const bedBar = (n, max) => `<span class="mk-beds">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  const sideOf = (d) => (CITY.DISTRICT_CARDS?.[d]?.side ?? '').split(',')[0];
  const builtChips = (h) => {
    const n = {}; for (const b of h.build ?? []) n[b.piece] = (n[b.piece] ?? 0) + 1;
    const pieces = (await0.PIECES);
    const list = Object.entries(n).map(([id, k]) => `<span class="mk-chip ${pieces[id]?.kind === 'room' ? 'mk-chip--teal' : ''}">${k > 1 ? `${k} ` : ''}${esc(pieces[id]?.name ?? id)}</span>`);
    return list.length ? list.join('') : '<span class="mk-chip mk-chip--dim">Nothing built</span>';
  };
  const await0 = { PIECES: (await imp('/src/data/hallBuild.js')).PIECES };
  const floorLine = (h) => { const m = /floor (\d+)\/(\d+)/.exec(HB.hallBuildLine(h)); return m ? [Number(m[1]), Number(m[2])] : [0, 0]; };

  // ---- the shared head and side column ----
  const tabs = [['halls', 'Halls'], ['armoury', 'Armoury'], ['office', "Elders' Table"]];
  const head = `<div class="jx-head">
      <h1 class="sr-only">Tong</h1>
      ${SH.subTabs('Tong sections', 'tong-tab', tabs, tab)}
      <p class="jx-status"><b>${esc(name)}</b> · ${esc(rank.name)} tong · <b>${halls.length}</b> halls · <b>${living}/${beds}</b> beds</p>
      <button class="mk-rename">Rename ✎</button>
    </div>`;
  const unseen = (st.stash ?? []).filter((i) => i.unseen).length;
  const ready = st.crew.filter((op) => BD.canOfferSeat(st, op).ok);
  const openSeats = BD.openSeats(st);
  const needs = [
    unseen ? [`<span class="mk-ic">${unseen}</span>`, 'New in the stash', `${unseen} pieces nobody has looked at`, 'Armoury'] : null,
    ready.length && openSeats.length ? [face(ready[0], 'sm'), `${ready[0].handle} could take a seat`, `${openSeats.length} seats empty at the table`, 'Table'] : null,
    ...halls.filter((h) => HL.freeBeds(st, h.district) > 0).map((h) => [RC.hallMark(h.district), `A bed free in ${cityName(h.district)}`, `${HL.residents(st, h.district).length} of ${HL.bedsOf(h)} filled`, 'Hall']),
  ].filter(Boolean);
  const side = `<aside class="mk-side">
      <section class="jx-panel">
        <div class="jx-ph"><p class="jx-ph__t"><span class="jx-ph__pre">Tong // </span>${esc(name)}</p><span class="jx-ph__r">${esc(rank.name)}</span></div>
        <ol class="mk-ladder">${TD.TONG_RANKS.map((r, i) => `<li class="${i === ri ? 'is-ours' : i < ri ? 'is-done' : ''}">${i <= ri ? '■' : '□'} ${esc(r.name)}<small>${i === ri ? 'we are here' : `${i + 1} hall${i ? 's' : ''}`}</small></li>`).reverse().join('')}</ol>
        <p class="mk-next">${next ? `Another hall makes us a <b>${esc(next.name)}</b> tong.` : 'We are as high as a tong goes.'}</p>
      </section>
      <section class="jx-panel">
        <div class="jx-ph"><p class="jx-ph__t"><span class="jx-ph__pre">Week // </span>what the tong costs</p></div>
        <div class="mk-nums"><span><small class="mono">Rent / wk</small><b class="mk-amber">${esc(money(rent))}</b></span><span><small class="mono">Elders / wk</small><b class="mk-amber">${esc(money(elders))}</b></span><span><small class="mono">In hand</small><b>${esc(money(st.cash))}</b></span></div>
        <div class="mk-bedbar"><span class="jx-gauge">${Array.from({ length: beds }, (_, i) => `<i class="${i < living ? 'on' : ''}"></i>`).join('')}</span><p>${living} of ${beds} beds filled across ${halls.length} halls</p></div>
      </section>
      ${needs.length ? `<section class="mk-need"><h2 class="dsp-h">Needs you <span class="dsp-h__n">${needs.length}</span></h2>
        <ul class="dsp-rows">${needs.map(([pic, t, s, tag]) => `<li><button class="dsp-row">${pic}<span class="dsp-row__text"><span class="dsp-row__title">${esc(t)}</span><span class="dsp-row__sub">${esc(s)}</span></span><span class="dsp-row__stamp">${esc(tag)}</span></button></li>`).join('')}</ul></section>` : ''}
    </aside>`;

  // ---- Halls ----
  const hallCards = () => `
    <section class="jx-panel">
      <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre">Halls // </span>${halls.length} of ${halls.length + sites.length} districts</h2><span class="jx-ph__r">${living}/${beds} beds</span></div>
      <ul class="mk-cards">${halls.map((h, i) => {
        const who = HL.residents(st, h.district); const heat = HT.heatIn(st, h.district); const [fu, fo] = floorLine(h);
        return `<li><button class="mk-card">
          <span class="mk-art" aria-hidden="true">${DA.districtArt(h.district) ?? ''}</span>
          <span class="mono"><i class="jx-light" style="background:var(--dsp-teal)"></i> Hall.${String(i + 1).padStart(2, '0')} // <b style="color:var(--dsp-teal)">${esc(sideOf(h.district))}</b> // level ${h.level}</span>
          <span class="mk-cap">${esc(cityName(h.district))}${i === 0 ? '<span class="mk-home">Home</span>' : ''}</span>
          <span class="mk-reads">
            <span><small class="mono">Beds</small><b>${who.length}/${HL.bedsOf(h)}</b>${bedBar(who.length, HL.bedsOf(h))}</span>
            <span><small class="mono">Rent</small><b class="mk-amber">${h.owned ? 'Ours' : esc(money(h.rent))}</b></span>
            <span><small class="mono">Heat</small><b>${heat}/10</b>${heatSteps(heat)}</span>
            <span><small class="mono">Floor</small><b>${fu}/${fo}</b>${steps(Math.round((fu / Math.max(1, fo)) * 8), 8)}</span>
          </span>
          <span class="mk-chips">${builtChips(h)}</span>
          <span class="mk-cardfoot"><span class="mk-faces">${who.slice(0, 8).map((op) => face(op, 'sm')).join('')}</span><span class="mk-go">Manage ›</span></span>
        </button></li>`;
      }).join('')}</ul>
    </section>
    ${sites.length ? `<section class="jx-panel">
      <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre">Open a hall // </span>${sites.length} districts</h2></div>
      <p class="mk-intro">A hall in another district: people of ours living there, more rent, more to look after.</p>
      <ul class="mk-cards mk-cards--3">${sites.map(([d, s]) => {
        const can = HL.canOpenHall(st, d);
        return `<li><div class="mk-card is-closed">
          <span class="mk-art" aria-hidden="true">${DA.districtArt(d) ?? ''}</span>
          <span class="mono">${esc(sideOf(d))} // ${s.beds} beds</span>
          <span class="mk-cap">${esc(cityName(d))}</span>
          <span class="mk-reads" style="grid-template-columns:1fr 1fr"><span><small class="mono">Down</small><b class="mk-amber">${esc(money(s.deposit))}</b></span><span><small class="mono">Rent / wk</small><b class="mk-amber">${esc(money(s.rent))}</b></span></span>
          ${can.ok ? '<button class="mk-btn">Open the hall</button>' : `<span class="mk-why">▲ ${esc(can.reason)}</span>`}
        </div></li>`;
      }).join('')}</ul>
    </section>` : ''}`;
  const hallLedger = () => `
    <section class="jx-panel">
      <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre">Halls // </span>${halls.length} of ${halls.length + sites.length} districts</h2><span class="jx-ph__r">${living}/${beds} beds</span></div>
      <div class="mk-th"><span></span><span>Hall · built</span><span>Beds</span><span>Lv</span><span>Rent</span><span>Heat</span><span></span></div>
      <ul class="mk-tbl">${halls.map((h, i) => {
        const who = HL.residents(st, h.district); const heat = HT.heatIn(st, h.district); const [fu, fo] = floorLine(h);
        return `<li><button class="mk-tr ${i === 0 ? 'is-open' : ''}">
          ${RC.hallMark(h.district)}
          <span style="display:grid;gap:5px"><span class="mk-cap">${esc(cityName(h.district))}${i === 0 ? '<span class="mk-home">Home</span>' : ''}</span><span class="mk-sub">${esc(sideOf(h.district))} · floor ${fu}/${fo}</span><span class="mk-chips mk-built">${builtChips(h)}</span></span>
          <span class="mk-rdline">
            <span class="mk-rd" style="display:grid;gap:4px"><span><small class="mono mk-lbl">Beds</small><span class="mk-num">${who.length}/${HL.bedsOf(h)}</span></span>${bedBar(who.length, HL.bedsOf(h))}</span>
            <span class="mk-rd"><small class="mono mk-lbl">Lv</small><span class="mk-num">${h.level}</span></span>
            <span class="mk-rd mk-num mk-amber">${h.owned ? 'Ours' : `${esc(money(h.rent))}<small class="mono">/wk</small>`}</span>
            <span class="mk-rd"><small class="mono mk-lbl">Heat</small>${heatSteps(heat)} <span class="mono">${heat}</span></span>
          </span>
          <span class="mk-go">›</span>
        </button></li>`;
      }).join('')}</ul>
    </section>
    ${sites.length ? `<section class="jx-panel">
      <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre">Open a hall // </span>${sites.length} districts</h2></div>
      <div class="mk-th mk-th--open"><span></span><span>District</span><span>Down</span><span>Rent</span><span>Beds</span><span></span></div>
      <ul class="mk-tbl">${sites.map(([d, s]) => {
        const can = HL.canOpenHall(st, d);
        return `<li><div class="mk-tr mk-tr--open">
          ${RC.hallMark(d, { dim: true })}
          <span><span class="mk-cap">${esc(cityName(d))}</span><span class="mk-sub">${esc(s.place)}</span></span>
          <span class="mk-rdline"><span class="mk-rd"><small class="mono mk-lbl">Down</small><span class="mk-num mk-amber">${esc(money(s.deposit))}</span></span><span class="mk-rd mk-num mk-amber">${esc(money(s.rent))}<small class="mono">/wk</small></span><span class="mk-rd"><span class="mk-num">${s.beds}</span><small class="mono mk-lbl">beds</small></span></span>
          <span class="mk-act">${can.ok ? '<button class="mk-btn">Open the hall</button>' : `<span class="mk-why">▲ ${esc(can.reason)}</span>`}</span>
        </div></li>`;
      }).join('')}</ul>
    </section>` : ''}`;

  // ---- Armoury ----
  const stash = st.stash ?? [];
  const tierOf = (i) => GD.TIERS[i.tier] ?? GD.TIERS[GD.BASE_TIER];
  const pic = (i) => ART.gearArt(i, { width: 120 }) ?? '';
  const groups = [['Rifles', (i) => i.type === 'rifle'], ['Sidearms', (i) => ['pistol', 'nunchaku'].includes(i.type)], ['Armour', (i) => i.type === 'vest'], ['Tools and kit', () => true]];
  const grouped = []; const seen = new Set();
  for (const [g, test] of groups) { const l = stash.filter((i) => !seen.has(i) && test(i)); l.forEach((i) => seen.add(i)); if (l.length) grouped.push([g, l]); }
  const worn = st.crew.reduce((n, op) => n + GR.carried(op).length, 0);
  const armFilter = `<nav class="mk-filter"><button class="on">Stash<small>${stash.length}</small></button><button>Carried<small>${worn}</small></button><button>Shop</button></nav>`;
  const armHead = (t) => `<div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre">Armoury // </span>${t}</h2>${armFilter}</div>`;
  const perksN = (i) => GR.perksOf(i).length;
  const itemCards = () => `<section class="jx-panel">${armHead(`${stash.length} in the stash`)}
      <p class="mk-intro">Nobody is carrying these. Tap one to give it to someone or sell it. <button class="mk-btn mk-btn--ghost" style="min-height:32px;margin-left:8px">Sell…</button></p>
      ${grouped.map(([g, l]) => `<p class="mk-grp mono"><b>${esc(g)}</b> // ${l.length}</p>
      <ul class="mk-cards mk-cards--3">${l.map((i) => `<li><button class="mk-card mk-item mk-tier mk-t-${tierOf(i).colour}">
        <span class="mk-pic" aria-hidden="true">${pic(i)}</span>
        <span class="mono"><b class="mk-tiername">${esc(tierOf(i).name)}</b>${perksN(i) ? ` // ${perksN(i)} perk${perksN(i) > 1 ? 's' : ''}` : ''}</span>
        <span class="mk-cap">${esc(GR.itemTitle(i))}${i.unseen ? '<span class="mk-new">NEW</span>' : ''}</span>
        <span class="mk-eff">${esc(GUI.itemEffect(i))}</span>
        <span class="mk-cardfoot"><span class="mono">Fence pays <b class="mk-amber">${esc(money(GR.sellPrice(i)))}</b></span><span class="mk-go">Give ›</span></span>
      </button></li>`).join('')}</ul>`).join('')}
    </section>`;
  const itemRows = () => `<section class="jx-panel">${armHead(`${stash.length} in the stash`)}
      <p class="mk-intro">Nobody is carrying these. Tap one to give it to someone or sell it. <button class="mk-btn mk-btn--ghost" style="min-height:32px;margin-left:8px">Sell…</button></p>
      ${grouped.map(([g, l]) => `<p class="mk-grp mono"><b>${esc(g)}</b> // ${l.length}</p>
      <ul class="mk-tbl">${l.map((i) => `<li><button class="mk-irow mk-tier mk-t-${tierOf(i).colour}">
        <span class="mk-pic" aria-hidden="true">${pic(i)}</span>
        <span><span class="mk-cap">${esc(GR.itemTitle(i))}${i.unseen ? '<span class="mk-new">NEW</span>' : ''}</span><span class="mk-sub mk-eff">${esc(GUI.itemEffect(i))}</span></span>
        <span class="mk-tiercell mono"><b class="mk-tiername">${esc(tierOf(i).name)}</b>${perksN(i) ? `<br>${perksN(i)} perk${perksN(i) > 1 ? 's' : ''}` : ''}</span>
        <span class="mk-price mk-num mk-amber">${esc(money(GR.sellPrice(i)))}</span>
        <span class="mk-go">›</span>
      </button></li>`).join('')}</ul>`).join('')}
    </section>`;

  // ---- Elders' Table ----
  const readsText = (seat) => BR.SEATS[seat].reads.map((k) => (k === 'best' ? 'their best skill' : STT.statLabel(k))).join(' + ');
  const gives = (seat) => {
    const n = SE.seatSteps(st, seat); if (!n) return '';
    if (seat === 'scout') return SE.scoutCut(st) >= 2 ? 'Reads a ceiling right.' : 'Reads a ceiling a step closer.';
    if (seat === 'trainer') return `Training focus grows ${Math.round((SE.trainerRate(st) - 1) * 100)}% faster.`;
    if (seat === 'medic') return `Injuries heal ${1 + SE.medicRate(st)}× as fast at home.`;
    return `Bribes, the fixer and buyouts ${Math.round(BR.BACKROOM.fixerPerStep * n * 100)}% cheaper; one more job a week.`;
  };
  const seats = BR.SEAT_IDS.map((k, i) => ({ k, i, op: SE.seated(st, k) }));
  const filled = seats.filter((s) => s.op).length;
  const tblHead = `<div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre">Elders' Table // </span>${filled} of ${seats.length} seats</h2><span class="jx-ph__r">${esc(money(elders))}/wk</span></div>
      <p class="mk-intro">Old hands keep working here: no jobs, a quarter of their wage, and each seat helps the whole crew. A seat opens to a runner at ${BR.BACKROOM.offer.age}, after a year with us, or once injuries have worn them down.</p>`;
  const strength = (op, k) => `<span class="mk-strength">${steps(SE.seatSteps(st, k) || 0, 3)} ${esc(SE.seatWord(SE.seatPower(op, k)))}</span>`;
  const seatCards = () => `<section class="jx-panel">${tblHead}
      <ul class="mk-cards">${seats.map(({ k, i, op }) => `<li><div class="mk-card mk-seat ${op ? '' : 'is-empty'}">
        <span class="mono"><i class="jx-light" style="background:${op ? 'var(--dsp-teal)' : '#4a4650'}"></i> Seat.${String(i + 1).padStart(2, '0')} // <b style="color:var(--dsp-teal)">${esc(readsText(k))}</b></span>
        <span class="mk-cap">${esc(BR.SEATS[k].name)}</span>
        <p class="mk-does">${esc(BR.SEATS[k].does)}</p>
        ${op ? `<span class="mk-who">${face(op)}<span><span class="mk-cap" style="font-size:1rem">${esc(op.handle)}</span><span class="mk-sub">${op.age} · ${esc(money(Math.round(op.wage * BR.BACKROOM.wageShare)))}/wk</span>${strength(op, k)}</span></span>
          <span class="mk-sub" style="color:var(--dsp-teal)">▌ ${esc(gives(k))}</span>
          <span class="mk-btns"><button class="mk-btn">One last job</button><button class="mk-btn mk-btn--ghost">Let go</button></span>`
          : ready.length ? `<span class="mk-who">${ready.map((r) => face(r, 'sm')).join('')}<span class="mk-sub">${ready.map((r) => `${esc(r.handle)}: ${esc(SE.seatWord(SE.seatPower(r, k)))}`).join(' · ')}</span></span><span class="mk-btns"><button class="mk-btn">Seat ${esc(ready[0].handle)}</button></span>`
            : '<span class="mk-sub">Empty. Nobody is ready for a seat yet.</span>'}
      </div></li>`).join('')}</ul>
    </section>`;
  const seatRows = () => `<section class="jx-panel">${tblHead}
      <ul class="mk-tbl">${seats.map(({ k, op }) => `<li class="mk-srow ${op ? '' : 'is-empty'}">
        <span><span class="mk-cap" style="font-size:1rem">${esc(BR.SEATS[k].name)}</span><span class="mk-sub mono">${esc(readsText(k))}</span></span>
        ${op ? `<span class="mk-who">${face(op, 'sm')}<span><b>${esc(op.handle)}</b> <span class="mk-sub" style="display:inline">${op.age}</span> ${strength(op, k)}<span class="mk-sub" style="color:var(--dsp-teal)">${esc(gives(k))} · ${esc(money(Math.round(op.wage * BR.BACKROOM.wageShare)))}/wk</span></span></span>
          <span class="mk-btns"><button class="mk-btn">One last job</button><button class="mk-btn mk-btn--ghost">Let go</button></span>`
          : ready.length ? `<span class="mk-who">${face(ready[0], 'sm')}<span><b>${esc(ready[0].handle)}</b> <span class="mk-sub" style="display:inline">could sit here: ${esc(SE.seatWord(SE.seatPower(ready[0], k)))}</span><span class="mk-sub">${esc(BR.SEATS[k].does)}</span></span></span><span class="mk-btns"><button class="mk-btn">Seat them</button></span>`
            : `<span class="mk-sub">Empty. ${esc(BR.SEATS[k].does)}</span><span></span>`}
      </li>`).join('')}</ul>
    </section>`;

  const body = { halls: variant === 'B' ? hallCards : hallLedger, armoury: variant === 'B' ? itemCards : itemRows, office: variant === 'B' ? seatCards : seatRows }[tab]();
  document.querySelector('.main > .panel:last-of-type, .main section.panel').outerHTML = `<div class="jx mk-tong">${head}<div class="mk-cols"><div class="mk-main">${body}</div>${side}</div></div>`;
}

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5194', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  const shot = async (vp, name, variant, tab) => {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => console.error(name, e.message));
    await p.goto('http://localhost:5194/');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, state);
    await p.reload(); await p.waitForTimeout(800);
    await p.click('[data-action="nav"][data-id="tong"]'); await p.waitForTimeout(400);
    if (tab !== 'halls') { await p.click(`[data-action="tong-tab"][data-id="${tab}"]`); await p.waitForTimeout(400); }
    if (variant) { await p.addStyleTag({ content: CSS }); await p.evaluate(([v, t]) => window.__mkBuild(v, t), [variant, tab]); await p.waitForTimeout(400); }
    await p.screenshot({ path: `${out}${name}.png` }); await p.close();
  };
  // build() is handed to the page as source, so it runs there with the page's own modules.
  const wrap = async (vp, name, variant, tab) => shot(vp, name, variant, tab);
  b.newPage = ((orig) => async (...a) => { const p = await orig.apply(b, a); await p.addInitScript(`window.__mkBuild = ${build.toString()};`); return p; })(b.newPage);
  const wide = { width: 1440, height: 900 }; const phone = { width: 390, height: 844 }; const land = { width: 844, height: 390 };
  for (const [v, tag] of [[null, 'A-now'], ['B', 'B-cards'], ['C', 'C-ledger']]) {
    await wrap(wide, `${tag}-halls`, v, 'halls');
    await wrap(wide, `${tag}-armoury`, v, 'armoury');
    await wrap(wide, `${tag}-elders`, v, 'office');
    await wrap(phone, `${tag}-halls-phone`, v, 'halls');
    await wrap(land, `${tag}-halls-landscape`, v, 'halls');
  }
} finally { await b.close(); process.kill(-srv.pid); }
