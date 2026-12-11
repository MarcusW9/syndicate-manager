// Mockup (2026-12-09): every addition to a hall is a room (owner: "Instead of individual beds should it be rooms that are being
// added", then "Design each addition as a room in mockup"). The real game on the filled save of scripts/capture-hall-page.mjs (two
// halls, eleven runners, a police raid warned on Old Town), on the hall page as built the same day; panels are swapped for mockup
// markup in the page, with the runners' faces lifted from the real Crew tab. Nothing here is in the game.
// Shared: sleeping is a room you add (Bunks sleeps 2, Dorm 4, Bunk hall 6); beds are only the count of places in them. Status's
// building cards list their rooms; Crew groups the sleepers by room, a free place dashed in its room; Grow is "Add a room" beside
// Expand (a building is floor, and comes with one sleeping room) and Buy.
//   A  rooms on the floor: rooms keep their sizes (2×1, 2×2, 3×2) and are placed on the building's floor grid, as now
//   B  room slots: no grid inside; each building has a number of slots (the Room 4, the Flat 4, the Kitchen 2), any room fills one
// Desktop 1440x900 (fits one screen, the owner's rule), phone 390x844 (full page).
// Run: node docs/mockups/2026-12-09-hall-rooms/capture.mjs
import { createNewGame } from '../../../src/core/state.js';
import { advanceDay, isBlocked } from '../../../src/core/time.js';
import { sendOff } from '../../../src/core/autorun.js';
import { availability } from '../../../src/core/crew.js';
import { syncHalls } from '../../../src/core/halls.js';
import { makeItem, makeApex, equip } from '../../../src/core/gear.js';
import { takeSeat } from '../../../src/core/backroom.js';
import { followHome } from '../../../src/core/raids.js';
import { APEX_GEAR } from '../../../src/data/apexGear.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';

const out = new URL('./', import.meta.url).pathname;
let state = createNewGame({ seed: 11, startCrew: 'fresh' });
for (let d = 0; d < 14; d++) {
  const free = state.crew.filter((o) => availability(state, o).ok);
  if (d < 10 && state.jobs.length && free.length >= 2) state = sendOff(state, state.jobs[0].id, free.slice(0, 2).map((o) => o.id), 'stealth', 'steady', { callIn: 'never' });
  if (isBlocked(state)) break; state = advanceDay(state); if (isBlocked(state)) break;
}
state = structuredClone(state);
state.tongName = 'Dark Legion';
state.cash = Math.max(state.cash, 24000);
const home = state.halls[0];
home.rent = 1500;
home.build = [...(home.build ?? []), { piece: 'workboard', x: 1, y: 1, rot: 0 }];
state.halls.push({ district: 'nightMarket', beds: 4, rent: 1500, level: 2, opened: state.day - 9, owned: false,
  build: [{ piece: 'bunks', x: 2, y: 2, rot: 0 }, { piece: 'window', x: 0, y: 0, rot: 0 }, { piece: 'gate', x: 4, y: 0, rot: 0 }] });
[['Ana Ruiz', 'Brass', 0], ['Kofi Mensah', 'Static', 1], ['Lin Yao', 'Thimble', 2], ['Dev Rao', 'Ledger', 3], ['Mei Ho', 'Kettle', 4], ['Sol Tan', 'Rivet', 0], ['Ari Wong', 'Sparrow', 1]].forEach(([name, handle, i]) => {
  const op = structuredClone(state.crew[i % state.crew.length]);
  op.id = `mk-${handle.toLowerCase()}`; op.name = name; op.handle = handle; op.age = 22 + i * 4; op.gear = { ...op.gear };
  if (['Thimble', 'Ledger', 'Rivet', 'Sparrow'].includes(handle)) op.hall = 'nightMarket';
  state.crew.push(op);
});
state.crew.find((o) => o.id === 'mk-kettle').age = 41;
state.crew.find((o) => o.id === 'mk-ledger').age = 39;
syncHalls(state);
state = takeSeat(state, 'mk-kettle', 'medic');
for (const [type, tier] of [['rifle', 'custom'], ['pistol', 'verified'], ['pistol', 'standard'], ['vest', 'premium'], ['drone', 'verified'], ['deck', 'standard'], ['medkit', 'standard']]) {
  const item = makeItem(state, type, tier); if (tier !== 'standard') item.unseen = true; (state.stash ??= []).push(item);
}
const apex = makeApex(state, Object.keys(APEX_GEAR)[0]); apex.unseen = true; state.stash.push(apex);
(state.heatBy ??= {}).oldTown = 2;
// Two runners carry something, so Carried has rows.
for (const [type, tier, who] of [['vest', 'verified', 0], ['rifle', 'standard', 1], ['medkit', 'standard', 1]]) {
  const item = makeItem(state, type, tier); state.stash.push(item); state = equip(state, item.uid, state.crew[who].id);
}

state.raidCallSeen = true;
followHome(state, 'oldTown', 'police', 1);

import { buyPrice } from '../../../src/core/halls.js';
import { planArt, cutawayArt, sectionArt } from './roomart.mjs';
import { planHifi, cutawayHifi, sectionHifi } from './roomhifi.mjs';
import { runLife } from './life.mjs';
import { runSide } from './side.mjs';
import { runFigures } from './figures.mjs';
import { runBuild } from './build.mjs';
import { runCompound } from './compound.mjs';

// ---- The rooms (mockup numbers). Sleeping rooms are new; the rest are the game's rooms (data/hallBuild.js PIECES) as they are.
const money = (n) => `¥${n.toLocaleString('en-US')}`;
const ROOMS = {
  bunks: { name: 'Bunks', sleeps: 2, size: [2, 1], cost: 6000, about: 'Two bunks behind a curtain.' },
  dorm: { name: 'Dorm', sleeps: 4, size: [2, 2], cost: 12000, about: 'Four cots, a locker each.' },
  bunkhall: { name: 'Bunk hall', sleeps: 6, size: [3, 2], cost: 18000, about: 'Six bunks, two high. No quiet.' },
  clinic: { name: 'Clinic', what: 'heals ×2', size: [2, 2], cost: 18000 },
  lookout: { name: 'Lookout', what: 'warned 4 days', size: [2, 2], cost: 12000 },
  stash: { name: 'Stash', what: 'walk out: lose half', size: [2, 2], cost: 10000 },
  canteen: { name: 'Canteen', what: 'rest faster', size: [3, 2], cost: 10000 },
  den: { name: 'Den', what: 'loyalty', size: [3, 2], cost: 14000 },
  workboard: { name: 'Work board', what: 'brokers work', size: [2, 2], cost: 8000 },
};
const SLEEP = ['bunks', 'dorm', 'bunkhall'];
const OTHER = ['clinic', 'lookout', 'stash', 'canteen', 'den', 'workboard'];
// Old Town's Room (4×4): two dorms, the work board, and a free 2×2. B: the same three rooms in three of four slots.
const ROOM_FLOOR = [{ id: 'dorm1', kind: 'dorm', label: 'Dorm 1', x: 1, y: 1, who: [0, 1, 2, 3] }, { id: 'dorm2', kind: 'dorm', label: 'Dorm 2', x: 3, y: 1, who: [4, 5, 6] },
  { id: 'wb', kind: 'workboard', label: 'Work board', x: 1, y: 3 }];
const FREE = { x: 3, y: 3, w: 2, h: 2 };
const CASH = 24000;

const CSS = `
.rm-tiles { display: flex; flex-wrap: wrap; gap: 6px; }
.rm-tile { display: inline-flex; align-items: baseline; gap: 6px; padding: 5px 9px; border: 1px solid #2f5551; background: rgba(61, 232, 216, 0.05); font: 600 0.68rem var(--display); letter-spacing: 0.12em; text-transform: uppercase; color: var(--dsp-teal); }
.rm-tile b { font: 700 0.78rem var(--display); color: var(--text); letter-spacing: 0.04em; }
.rm-tile--room { border-color: #5a4a26; background: rgba(226, 178, 87, 0.05); color: var(--dsp-amber); }
.rm-tile--free { border-style: dashed; border-color: #3a4446; background: none; color: #7d8a8c; }
.rm-group { padding: 12px 14px 2px; }
.rm-group + .rm-group { border-top: 1px dashed #24282d; }
.rm-group__h { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin: 0 0 8px; }
.rm-group__h .tx-cap { color: var(--dsp-teal); }
.rm-group .hx-cards { padding: 0 0 12px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr)); gap: 10px; }
.rm-group .hx-card { padding: 10px 12px; gap: 6px; }
.rm-place { border: 1px dashed #3a4446; display: grid; place-items: center; min-height: 64px; color: #7d8a8c; font-size: 0.84rem; }
.rm-cat { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr)); gap: 10px; padding: 0 14px 14px; list-style: none; margin: 0; }
.rm-cat__h { margin: 12px 14px 8px; font: 600 0.62rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.16em; text-transform: uppercase; color: #9aa3a8; }
.rm-offer { display: grid; gap: 6px; padding: 10px 12px; border: 1px solid #2c2a30; background: linear-gradient(180deg, #1e1c21, #151418); clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%); }
.rm-offer.is-sleep { border-color: #2a4a46; }
.rm-offer.is-out { opacity: 0.55; }
.rm-offer__top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.rm-offer__what { font-size: 0.82rem; color: var(--muted); margin: 0; }
.rm-offer__what b { color: var(--dsp-teal); font-weight: 600; }
.rm-offer__act { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.rm-offer__act .tx-btn { min-height: 44px; }
.rm-size { font: 600 0.66rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.1em; color: #9aa3a8; border: 1px solid #34363c; padding: 2px 6px; }
.rm-side { display: grid; gap: 12px; align-content: start; min-height: 0; }
.hx.is-fit .rm-side { overflow-y: auto; }
/* A: the floor */
.rm-floorwrap { display: grid; gap: 8px; justify-items: center; height: 100%; min-height: 0; grid-template-rows: minmax(0, 1fr) auto; }
.rm-floor { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-rows: repeat(4, minmax(0, 1fr)); gap: 6px; aspect-ratio: 1 / 1; height: 100%; max-width: 100%; padding: 10px; background: repeating-linear-gradient(0deg, rgba(255,255,255,0.02) 0 1px, transparent 1px 24px), #0f1114; border: 1px solid var(--dsp-hair); box-sizing: border-box; }
.hx:not(.is-fit) .rm-floor { height: auto; width: 100%; }
.rm-block { position: relative; display: flex; flex-direction: column; justify-content: space-between; gap: 6px; padding: 10px 12px; min-width: 0; border: 2px solid #2f7d75; background: linear-gradient(180deg, rgba(61, 232, 216, 0.09), rgba(61, 232, 216, 0.02)); }
.rm-block--room { border-color: #8a6a2a; background: linear-gradient(180deg, rgba(226, 178, 87, 0.09), rgba(226, 178, 87, 0.02)); }
.rm-block__name { font: 700 0.82rem var(--display); letter-spacing: 0.12em; text-transform: uppercase; }
.rm-block--room .rm-block__name { color: var(--dsp-amber); }
.rm-block__sub { font-size: 0.76rem; color: var(--muted); }
.rm-block .hx-faces { gap: 3px; min-height: 0; }
.rm-block .hx-faces > * { width: 30px; height: 30px; }
.rm-empty { display: inline-block; width: 30px; height: 30px; border: 1px dashed #4b5a5c; box-sizing: border-box; }
.rm-free { position: relative; display: grid; place-items: center; align-content: center; gap: 4px; text-align: center; border: 2px dashed #3d5a57; color: #8fb3ae; font-size: 0.8rem; padding: 8px; }
.rm-free b { font: 700 1.4rem var(--display); color: var(--dsp-teal); }
.rm-key { display: flex; gap: 16px; flex-wrap: wrap; font-size: 0.78rem; color: var(--muted); }
.rm-key i { display: inline-block; width: 12px; height: 12px; margin-right: 6px; vertical-align: -1px; border: 2px solid #2f7d75; }
.rm-key i.r { border-color: #8a6a2a; } .rm-key i.f { border: 2px dashed #3d5a57; }
/* B: the slots */
.rm-slots { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: minmax(150px, 1fr); gap: 10px; height: 100%; min-height: 0; }
.rm-slots .rm-block, .rm-slots .rm-free { min-height: 150px; }
.rm-slotnum { position: absolute; top: 8px; right: 10px; font: 600 0.6rem ui-monospace, monospace; letter-spacing: 0.14em; color: #5f7a77; }
.rm-head { padding: 12px 16px 10px; display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 16px; border-bottom: 1px solid var(--dsp-hair); }
.rm-head h2 { margin: 0; font: 700 1.1rem var(--display); letter-spacing: 0.12em; text-transform: uppercase; color: var(--dsp-teal); }
.rm-head .cx-back { min-height: 44px; background: none; border: 0; padding: 0 8px 0 0; color: var(--dsp-teal); font: 600 0.74rem ui-monospace, monospace; letter-spacing: 0.14em; text-transform: uppercase; }
.rm-head p { margin: 0; font-size: 0.84rem; color: var(--muted); }
.rm-sel { outline: 2px solid var(--dsp-teal); outline-offset: 2px; }
.rm-mock { position: fixed; right: 10px; bottom: 10px; z-index: 50; padding: 4px 10px; background: #e2b257; color: #111; font: 700 0.7rem var(--display); letter-spacing: 0.14em; text-transform: uppercase; }
.rm-cots { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; flex: 1 1 auto; min-height: 0; align-content: end; }
.rm-cot { position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 8px; min-height: 52px; padding: 6px 8px; border: 1px solid #2f5551; background: #131a1b; box-shadow: inset 4px 0 0 #3b4a56; }
.rm-cot .tx-cap { font-size: 0.78rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rm-cot.is-free { border-style: dashed; background: none; box-shadow: none; color: #7d8a8c; font-size: 0.78rem; grid-template-columns: 1fr; text-align: center; }
.rm-cot > :first-child { width: 36px; height: 36px; }
.rm-list { list-style: none; margin: 0; padding: 0; }
.rm-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 10px; min-height: 56px; padding: 8px 14px; border-bottom: 1px dashed #24282d; }
.rm-row.is-out { opacity: 0.5; }
.rm-row__n { display: grid; gap: 2px; min-width: 0; }
.rm-row__n > span:first-child { display: flex; align-items: center; gap: 8px; }
.rm-row__n small { font-size: 0.78rem; color: var(--muted); }
.rm-row__n small b { color: var(--dsp-teal); font-weight: 600; }
.rm-row .tx-btn { min-height: 44px; white-space: nowrap; }
.rm-row.is-sleep { box-shadow: inset 3px 0 0 #2f7d75; }
.rm-mini { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 4px 10px; width: 100%; min-height: 64px; padding: 8px 10px; text-align: left; color: var(--text); font: inherit; background: linear-gradient(180deg, #1e1c21, #151418); border: 1px solid #2c2a30; clip-path: polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 0 100%); }
.rm-mini > :first-child { grid-row: 1 / 3; }
.rm-mini .tx-sub { font-size: 0.76rem; }
.rm-mini .status { justify-self: start; }
.rm-quad { list-style: none; margin: 0; padding: 0 0 12px; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr)); gap: 8px; }
@media (min-width: 1100px) { .rm-quad { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
.rm-quad .rm-place { min-height: 64px; }
/* A1-A3: the Room drawn (roomart.mjs), name chips with the real portraits over each bed */
.hx.is-fit .hx-build .hallpage__map { container-type: size; }
.ra-wrap { display: grid; justify-items: center; gap: 8px; }
.ra-scene { position: relative; width: 100%; border: 1px solid var(--dsp-hair); box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5); }
.hx.is-fit .ra-scene { width: min(100cqw, calc((100cqh - 44px) * var(--ar))); }
.ra-scene svg { display: block; width: 100%; height: auto; }
.ra-tag { position: absolute; transform: translate(-50%, -50%); display: inline-flex; align-items: center; gap: 5px; padding: 2px 7px 2px 2px; background: rgba(9, 11, 15, 0.84); border: 1px solid #2f5551; font: 700 0.6rem var(--display); letter-spacing: 0.1em; text-transform: uppercase; color: #e9eef2; white-space: nowrap; pointer-events: none; clip-path: polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 0 100%); }
.ra-tag > :first-child { width: 22px !important; height: 22px !important; }
.ra-tag.is-free { border-style: dashed; color: #8fb3ae; padding: 4px 7px; }
.ra-free { position: absolute; transform: translate(-50%, 0); padding: 3px 9px; background: rgba(9, 11, 15, 0.78); font: 600 0.66rem var(--display); letter-spacing: 0.12em; text-transform: uppercase; color: var(--dsp-teal); white-space: nowrap; }
@media (max-width: 699px) {
  .ra-tag { font-size: 0.46rem; gap: 3px; padding: 1px 4px 1px 1px; } .ra-tag > :first-child { width: 14px !important; height: 14px !important; } .ra-tag.is-free { padding: 2px 4px; }
  .ra-free { font-size: 0.52rem; }
}
@media (max-width: 699px) {
  .rm-floor { gap: 4px; padding: 6px; }
  .rm-floor .rm-block { padding: 6px; gap: 4px; }
  .rm-floor .rm-block__name { font-size: 0.66rem; letter-spacing: 0.08em; }
  .rm-floor .rm-block__sub { display: none; }
  .rm-floor .rm-cots { gap: 3px; }
  .rm-floor .rm-cot { grid-template-columns: 1fr; justify-items: center; min-height: 0; padding: 3px; box-shadow: none; }
  .rm-floor .rm-cot .tx-cap { display: none; }
  .rm-floor .rm-cot > :first-child { width: 28px; height: 28px; }
  .rm-floor .rm-cot.is-free { font-size: 0; min-height: 34px; }
  .rm-free { font-size: 0.72rem; }
}
@media (max-width: 699px) { .rm-slots { grid-auto-rows: minmax(120px, auto); } .rm-slots .rm-block, .rm-slots .rm-free { min-height: 120px; } .rm-mock { bottom: 150px; } }
`;

// ---- Markup. P: the Old Town sleepers as the real Crew tab draws them ({ id, face, sm, handle, sub, chip }).
const faces = (who, P, n) => `<span class="hx-faces">${who.map((i) => P[i].sm).join('')}${Array.from({ length: Math.max(0, n - who.length) }, () => '<span class="rm-empty" title=""></span>').join('')}</span>`;
const cots = (who, P, n) => `<span class="rm-cots">${who.map((i) => `<span class="rm-cot">${P[i].sm}<span class="tx-cap">${P[i].handle}</span></span>`).join('')}${Array.from({ length: n - who.length }, () => '<span class="rm-cot is-free">Free place</span>').join('')}</span>`;
const panel = (pre, t, body, r = '', cls = '') => `<section class="jx-panel ${cls}"><div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">${pre} // </span>${t}</h2>${r ? `<span class="jx-ph__r">${r}</span>` : ''}</div><div class="hx-body">${body}</div></section>`;
const tilesOf = (slots) => `<span class="rm-tiles">${ROOM_FLOOR.map((r) => (ROOMS[r.kind].sleeps
  ? `<span class="rm-tile">${r.label} <b>${r.who.length}/${ROOMS[r.kind].sleeps}</b></span>` : `<span class="rm-tile rm-tile--room">${r.label}</span>`)).join('')}<span class="rm-tile rm-tile--free">+ ${slots ? '1 slot free' : '2×2 free'}</span></span>`;

function statusBuildings(P, slots) {
  const room = `<li><button class="hx-card"><span class="hx-card__top"><span class="tx-cap">The Room</span><span class="tx-go" aria-hidden="true">Open ›</span></span>
    ${tilesOf(slots)}
    <span class="tx-sub">Sleeps <b class="tx-num">7/8</b> · ${slots ? '3 of 4 rooms' : '12 of 16 squares'}</span></button></li>`;
  const locked = (name, word, about) => `<li><div class="hx-card is-locked"><div class="hx-card__top"><span class="tx-cap">${name}</span><span class="tx-why">${word}</span></div><p class="hx-card__about">${about}</p></div></li>`;
  return `<ul class="hx-cards">${room}${locked('The Flat', `Next · ${money(20000)}`, `Across the lane. ${slots ? 'Room for 4 rooms' : 'A 4×4 floor'}; comes with a Dorm (sleeps 4).`)}${locked('The Kitchen', 'Opens at level 4', `Behind the yard. ${slots ? 'Room for 2 rooms' : 'A 3×2 floor'}; comes with Bunks (sleeps 2).`)}</ul>`;
}

function crewPanel(P) {
  const card = (i) => `<li><button class="rm-mini">${P[i].sm.replace(/36px/g, '44px')}<span><span class="tx-cap">${P[i].handle}</span> <span class="tx-sub">${P[i].sub.split(' · ').slice(1).join(' · ')}</span></span>${P[i].chip}</button></li>`;
  const group = (r) => `<div class="rm-group"><p class="rm-group__h"><span class="tx-cap">${r.label} <span class="hx-st">· The Room</span></span><span class="hx-st">${r.who.length} of ${ROOMS[r.kind].sleeps} places</span></p>
    <ul class="rm-quad">${r.who.map(card).join('')}${Array.from({ length: ROOMS[r.kind].sleeps - r.who.length }, () => '<li><div class="rm-place">A place free</div></li>').join('')}</ul></div>`;
  return panel('Who sleeps here', '7 of 8 places', ROOM_FLOOR.filter((r) => ROOMS[r.kind].sleeps).map(group).join(''));
}

function catalog(slots, { fitsOnly = false } = {}) {
  const fits = (k) => slots || (ROOMS[k].size[0] <= FREE.w && ROOMS[k].size[1] <= FREE.h);
  const built = (k) => ROOM_FLOOR.some((r) => r.kind === k) && !ROOMS[k].sleeps;
  const item = (k) => {
    const r = ROOMS[k];
    if (slots && k === 'bunks') return '';
    const state = built(k) ? '<span class="tx-why">Built</span>' : !fits(k) ? `<span class="tx-why">Needs ${r.size.join('×')}</span>`
      : r.cost > CASH ? `<span class="tx-why">▲ ${money(r.cost - CASH)}</span>` : `<button class="tx-btn">${money(r.cost)}</button>`;
    const out = built(k) || !fits(k);
    if (fitsOnly && out) return '';
    return `<li class="rm-row ${r.sleeps ? 'is-sleep' : ''} ${out ? 'is-out' : ''}"><span class="rm-row__n"><span><span class="tx-cap">${r.name}</span> ${slots ? '' : `<span class="rm-size">${r.size.join('×')}</span>`}</span>
      <small>${r.sleeps ? `<b>Sleeps ${r.sleeps}</b> · ${r.about}` : r.what}</small></span>${state}</li>`;
  };
  return `<p class="rm-cat__h">Sleeping</p><ul class="rm-list">${SLEEP.map(item).join('')}</ul><p class="rm-cat__h">Rooms</p><ul class="rm-list">${OTHER.map(item).join('')}</ul>`;
}

function growTab(slots, price, rent) {
  const offer = (pre, t, nums, note, btn) => panel(pre, t, `<div class="tx-nums">${nums.map(([l, v, c = '']) => `<span><small class="tx-lbl">${l}</small><b class="${c}">${v}</b></span>`).join('')}</div><div class="hx-offer__act"><p>${note}</p>${btn}</div>`, '', 'hx-offer');
  const add = panel('Add a room', `The Room · ${slots ? '1 of 4 slots free' : '4 of 16 squares free'}`, catalog(slots), `In hand <b class="tx-amber">${money(CASH)}</b>`);
  const side = `<div class="rm-side">${offer('Expand', 'take the Flat', [['Floor', slots ? '4 rooms' : '4×4'], ['Comes with', 'Dorm · 4'], ['Costs', money(20000), 'tx-amber']],
    `The flat across the lane: an empty floor and one dorm. Rent +${money(1000)}/wk.`, `<button class="tx-btn">Expand · ${money(20000)}</button>`)}
    ${offer('Buy', 'the place', [['Costs', money(price), 'tx-amber'], ['Rent after', 'none'], ['Pays back', `${Math.ceil(price / rent)} wks`]], 'Ours for good: no more rent, and nobody can put us out.', `<span class="tx-why">▲ ${money(price - CASH)} short</span>`)}</div>`;
  return `<div class="hx-pair hx-fill">${add}${side}</div>`;
}

function insideTab(P, slots) {
  const block = (r, i) => {
    const R = ROOMS[r.kind];
    const pos = slots ? '' : `grid-column: ${r.x} / span ${R.size[0]}; grid-row: ${r.y} / span ${R.size[1]};`;
    return `<div class="rm-block ${R.sleeps ? '' : 'rm-block--room'}" style="${pos}">${slots ? `<span class="rm-slotnum">SLOT ${i + 1}</span>` : ''}<span><span class="rm-block__name">${r.label}</span><br><span class="rm-block__sub">${R.sleeps ? `Sleeps ${r.who.length}/${R.sleeps}` : R.what}</span></span>
      ${R.sleeps ? cots(r.who, P, R.sleeps) : ''}</div>`;
  };
  const free = slots ? '<div class="rm-free rm-sel"><span class="rm-slotnum">SLOT 4</span><b>+</b>Empty slot<br>pick a room</div>'
    : `<div class="rm-free rm-sel" style="grid-column: ${FREE.x} / span ${FREE.w}; grid-row: ${FREE.y} / span ${FREE.h};"><b>+</b>2×2 free<br>pick a room</div>`;
  const floor = slots ? `<div class="rm-slots">${ROOM_FLOOR.map(block).join('')}${free}</div>`
    : `<div class="rm-floorwrap"><div class="rm-floor">${ROOM_FLOOR.map(block).join('')}${free}</div><p class="rm-key"><span><i></i>Sleeping room</span><span><i class="r"></i>Room</span><span><i class="f"></i>Free floor: tap to add</span></p></div>`;
  const side = `<div class="hallpage__side">${panel('Add here', slots ? 'slot 4' : 'the free 2×2', catalog(slots, { fitsOnly: !slots }), `<b class="tx-amber">${money(CASH)}</b>`)}</div>`;
  return `${'<div class="rm-head"><button class="cx-back">‹ The compound</button><h2>The Room</h2><p>The Old Town hall · sleeps 7 of 8 · '}${slots ? '3 of 4 slots' : '12 of 16 squares'} used</p></div>
    <div class="hallpage__cols is-build"><div class="hallpage__map">${floor}</div>${side}</div>`;
}

function artInside(P, art, what) {
  const tags = art.tags.map((t) => (t.free ? `<span class="ra-tag is-free" style="left:${t.x}%;top:${t.y}%">Free place</span>`
    : `<span class="ra-tag" style="left:${t.x}%;top:${t.y}%">${P[t.i].sm}${P[t.i].handle}</span>`)).join('');
  const scene = `<div class="ra-scene" style="--ar:${art.w / art.h}"><svg viewBox="0 0 ${art.w} ${art.h}" aria-hidden="true" focusable="false">${art.svg}</svg>${tags}<span class="ra-free" style="left:${art.free.x}%;top:${art.free.y}%">2×2 free · pick a room</span></div>`;
  const side = `<div class="hallpage__side">${panel('Add here', 'the free 2×2', catalog(false, { fitsOnly: true }), `<b class="tx-amber">${money(CASH)}</b>`)}</div>`;
  return `<div class="rm-head"><button class="cx-back">‹ The compound</button><h2>The Room</h2><p>The Old Town hall · sleeps 7 of 8 · 12 of 16 squares used · ${what}</p></div>
    <div class="hallpage__cols is-build"><div class="hallpage__map"><div class="ra-wrap">${scene}<p class="rm-key"><span>Dorm 1 · Dorm 2 · Work board · 2×2 free</span><span>Tap a room to open it, the free floor to add one</span></p></div></div>${side}</div>`;
}

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const problems = [];
const vis = (p, sel) => p.locator(sel).filter({ visible: true }).first();
const tab = (id) => `[data-action="hall-tab"][data-id="${id}"]`;
const price = buyPrice(state, 'oldTown');
try {
  const open = async (vp, steps) => {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => problems.push('still: ' + e.stack.split('\n').slice(0, 3).join(' | ')));
    await p.goto('http://localhost:5198/');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, state);
    await p.reload(); await p.waitForTimeout(800);
    await vis(p, '[data-action="nav"][data-id="tong"]').click();
    await vis(p, '[data-action="hall-page"][data-id="oldTown"]').click(); await p.waitForTimeout(300);
    for (const sel of steps) { await vis(p, sel).click(); await p.waitForTimeout(300); }
    await p.addStyleTag({ content: CSS });
    return p;
  };
  // The sleepers as the real Crew tab draws them.
  const p0 = await open({ width: 1440, height: 900 }, [tab('crew')]);
  const P = await p0.evaluate(() => [...document.querySelectorAll('.hx-card[data-action="open-op"]')].map((el) => {
    const f = el.querySelector('.hx-who > :first-child');
    const sm = f.cloneNode(true); sm.style.width = '36px'; sm.style.height = '36px';
    return { face: f.outerHTML, sm: sm.outerHTML, handle: el.querySelector('.tx-cap').textContent, sub: el.querySelector('.tx-sub').textContent, chip: el.querySelector('.status')?.outerHTML ?? '' };
  }));
  await p0.close();
  if (P.length < 7) throw new Error(`only ${P.length} sleepers`);

  const shot = async (vp, name, steps, swap, full = false) => {
    const p = await open(vp, steps);
    await p.evaluate(swap);
    await p.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<span class="rm-mock">Mockup</span>'));
    await p.waitForTimeout(200); await p.mouse.move(1, 1);
    const text = await p.evaluate(() => document.querySelector('.hx')?.innerText ?? '');
    if (/undefined|NaN|\[object/.test(text)) problems.push(`${name}: an unfilled slot`);
    if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) problems.push(`${name}: the page scrolls sideways: ${await p.evaluate(() => [...document.querySelectorAll('.hx *')].filter((e) => !e.closest('svg') && e.getBoundingClientRect().right > window.innerWidth + 1).slice(0, 4).map((e) => `${e.tagName}<${e.closest('svg')?.parentElement?.className} ${e.closest('li,section')?.className} ${Math.round(e.getBoundingClientRect().right)}`).join(' | '))}`);
    if (vp.width >= 1100) { const over = await p.evaluate(() => document.documentElement.scrollHeight - window.innerHeight); if (over > 1) problems.push(`${name}: runs ${over}px past one screen`); }
    if (full === 'scene') await p.evaluate(() => { document.querySelector('.ra-scene').scrollIntoView({ block: 'center' }); });
    await p.screenshot({ path: `${out}${name}.png`, fullPage: full === true }); await p.close();
  };
  const set = (sel, html, outer = false) => new Function(`const el = document.querySelector(${JSON.stringify(sel)}); el.${outer ? 'outerHTML' : 'innerHTML'} = ${JSON.stringify(html)};`);
  const desk = { width: 1440, height: 900 }; const phone = { width: 390, height: 844 };
  const HIFI = [['H1-plan', planHifi(), 'drawn from above'], ['H2-cutaway', cutawayHifi(), 'a cutaway'], ['H3-section', sectionHifi(), 'a cross-section']];
  const ARTS = process.env.ONLY === 'hifi' ? HIFI : [['A1-plan', planArt(), 'drawn from above'], ['A2-cutaway', cutawayArt(), 'a cutaway'], ['A3-section', sectionArt(), 'a cross-section'], ...HIFI];
  if (process.env.ONLY === 'life') await runLife({ b, open, P, problems, out, panel, state, CSS, vis, tab });
  if (process.env.ONLY === 'compound') await runCompound({ open, problems, out, P, tab });
  if (process.env.ONLY === 'build') await runBuild({ open, problems, out, panel });
  if (process.env.ONLY === 'side') await runSide({ b, open, P, problems, out, panel, state, CSS, vis, tab });
  if (process.env.ONLY === 'figures') await runFigures({ b, open, P, problems, out, panel, state, CSS, vis, tab });
  if (process.env.ONLY === 'base') for (const build of ['real', 'stocky', 'chibi']) await runFigures({ b, open, P, problems, out, panel, state, CSS, vis, tab, build, baseOnly: true });
  // H (2026-12-10): the chibi with a cooler look, as it was and taller (sd), in the base close up
  if (process.env.ONLY === 'cool') for (const build of ['chibi', 'sd']) await runFigures({ b, open, P, problems, out, panel, state, CSS, vis, tab, build, baseOnly: true, style: 'cool' });
  if (process.env.ONLY === 'cool' || process.env.ONLY === 'stairs') await runFigures({ b, open, P, problems, out, panel, state, CSS, vis, tab, build: 'sd', baseOnly: true, style: 'cool', stairsCam: true });
  if (process.env.ONLY === 'builds') for (const build of ['stocky', 'chibi']) await runFigures({ b, open, P, problems, out, panel, state, CSS, vis, tab, build });
  for (const [v, art, what] of (['life', 'side', 'figures', 'builds', 'base', 'cool', 'stairs', 'build', 'compound'].includes(process.env.ONLY) ? [] : ARTS)) {
    await shot(desk, `${v}-inside`, ['[data-action="hall-building"]'], set('.hx-build', artInside(P, art, what)));
    await shot(phone, `${v}-phone-inside`, ['[data-action="hall-building"]'], set('.hx-build', artInside(P, art, what)), 'scene');
  }
  if (!process.env.ONLY) {
  for (const [v, slots] of [['A-floor', false], ['B-slots', true]]) {
    await shot(desk, `${v}-status`, [], set('.hx-pair.hx-fill > section:first-child .hx-body', statusBuildings(P, slots)));
    await shot(desk, `${v}-grow`, [tab('grow')], new Function(`const m = document.querySelector('.hx-main'); m.querySelectorAll(':scope > :not(.hx-file)').forEach((n) => n.remove()); m.insertAdjacentHTML('beforeend', ${JSON.stringify(growTab(slots, price, state.halls[0].rent))});`));
    await shot(desk, `${v}-inside`, ['[data-action="hall-building"]'], set('.hx-build', insideTab(P, slots)));
    await shot(phone, `${v}-phone-inside`, ['[data-action="hall-building"]'], set('.hx-build', insideTab(P, slots)), true);
  }
  const crewSwap = new Function(`document.querySelector('.hx-pair.hx-fill > section:first-child').outerHTML = ${JSON.stringify(crewPanel(P))}; const t = document.querySelector('.hx-pair.hx-fill > section:last-child .jx-ph__t'); if (t) t.lastChild.textContent = '1 free place';`);
  await shot(desk, 'crew', [tab('crew')], crewSwap);
  await shot(phone, 'phone-crew', [tab('crew')], crewSwap, true);
  }
} finally { await b.close(); process.kill(-srv.pid); }
console.log(problems.length ? problems.join('\n') : 'no problems found');
