// Mockup (2026-12-08): a hall's own page in the instrument look Tong now wears (owner: "work on the halls own page", after Tong was
// built with C for Halls and the Armoury, B for the Elders' Table). Loads the real game on the filled save of scripts/capture-tong.mjs
// (two halls, eleven runners) with a police raid warned on Old Town, opens a hall and swaps the page for mockup markup built in the
// page from the game's own modules and the instrument classes (.jx-*, .cx-*, .tx-*); the plan, the raid card and the posts are the
// game's own, lifted from the real page. Nothing here is in the game.
//   A  as it is now (four tabs: Overview · Crew · Build · Grow)
//   B  the district file: the four tabs kept; the hall led by its district's street like City's district page, six readouts, then each
//      tab in panels (buildings as cards, who sleeps here as cards with free beds dashed, Expand and Buy as two offers with numbers)
//   C  the ledger with a side column, like Tong › Halls: two tabs (Overview · Build); the hall's landmark and readouts, the buildings
//      and the ground outside as rows; who sleeps here and Grow always in the side column, so Crew and Grow need no tab of their own
// Desktop 1440x900, phone 390x844 (full page), phone on its side 844x390.
// Run: node docs/mockups/2026-12-08-hall-page/capture.mjs
import { createNewGame } from '../../../src/core/state.js';
import { advanceDay, isBlocked } from '../../../src/core/time.js';
import { sendOff } from '../../../src/core/autorun.js';
import { availability } from '../../../src/core/crew.js';
import { syncHalls } from '../../../src/core/halls.js';
import { makeItem, makeApex, equip } from '../../../src/core/gear.js';
import { takeSeat } from '../../../src/core/backroom.js';
import { APEX_GEAR } from '../../../src/data/apexGear.js';
import { followHome } from '../../../src/core/raids.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';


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

const CSS = `
.hx .cx-back { min-height: 44px; padding: 0 14px 0 0; background: none; border: 0; color: var(--dsp-teal); font: 600 0.74rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.14em; text-transform: uppercase; cursor: pointer; }
.hx-main { display: grid; gap: 16px; min-width: 0; align-content: start; }
.hx .tx-cols { align-items: start; }
.hx-file .cx-hero { min-height: 170px; }
.hx-file .cx-hero h2.nomargin { font-size: 1.5rem; }
.hx-reads { grid-template-columns: repeat(6, minmax(0, 1fr)); }
.hx-reads .cx-read__v { font-size: 1.05rem; }
.hx-reads .cx-read__v.is-amber { color: var(--dsp-amber); } .hx-reads .cx-read__v.is-bad { color: #e8766b; }
/* B's head (owner, 2026-12-09: "Does this need to take the whole length of the page"): from 900px the street and the readouts
   sat side by side; owner, later: "I think this layout looked a tad better": full width again, side by side only on a phone held sideways,
   where the street alone filled the screen. The street is shorter (130px) so a hall's Overview fits the first screen at 1440x900 */
.hx-file .cx-hero, .hx-file .cx-hero:has(.cx-hero__art) { min-height: 130px; padding-top: 10px; padding-bottom: 8px; }
.hx-file .hx-reads .cx-read { padding-top: 8px; padding-bottom: 8px; }
.hx--b .hx-main { gap: 12px; }
.hx-pair { display: grid; gap: 12px; align-items: start; }
@media (min-width: 1100px) { .hx-pair { grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); } }
.hx-out { list-style: none; margin: 0; padding: 4px 0; }
.hx-out li { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 44px; padding: 6px 16px; border-bottom: 1px dashed #24282d; }
.hx-out li.is-locked .tx-cap { color: #8a8590; }
.hx-out .tx-cap { font-size: 0.92rem; }
.hx-pair .hx-cards { grid-template-columns: repeat(auto-fill, minmax(min(100%, 210px), 1fr)); }
.hx-pair .hx-def { padding-top: 8px; font-size: 0.8rem; }
@media (min-width: 640px) and (max-height: 520px) {
  .hx-file { display: grid; grid-template-columns: minmax(0, 560px) minmax(0, 1fr); }
  .hx-file > .jx-ph { grid-column: 1 / -1; }
  .hx-file .hx-reads { grid-template-columns: repeat(3, minmax(0, 1fr)); border-top: 0; border-bottom: 0; border-left: 1px solid var(--dsp-hair); align-content: stretch; }
  .hx-file .hx-reads .cx-read { border-left: 1px solid var(--dsp-hair); align-content: center; }
  .hx-file .hx-reads .cx-read:nth-child(3n + 1) { border-left: 0; }
  .hx-file .hx-reads .cx-read:nth-child(n + 4) { border-top: 1px solid var(--dsp-hair); }
}
@media (max-height: 520px) and (orientation: landscape) { .hx-file .cx-hero { min-height: 104px; padding-top: 8px; } .hx-file .cx-hero h2.nomargin { font-size: 1.15rem; } .hx-file .cx-hero__side { display: none; } .hx-file .hx-reads .cx-read { padding: 6px 10px; } .hx-file { grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); } .hx-file .hx-reads .tx-beds, .hx-file .hx-reads .tx-steps { display: none; } }
@media (max-width: 699px) { .hx-reads { grid-template-columns: repeat(3, minmax(0, 1fr)); } .hx-reads .cx-read:nth-child(4) { border-left: 0; } .hx-reads .cx-read:nth-child(n + 4) { border-top: 1px solid var(--dsp-hair); } }
.hx-alarm { border-color: #5a2a2c; box-shadow: inset 3px 0 0 #cf5450; }
.hx-alarm .jx-ph__t { color: #e8766b; } .hx-alarm .jx-ph__pre { color: #a3524f; }
.hx-alarm .crewsout { margin: 0; padding: 4px 12px 12px; list-style: none; }
.hx-alarm .crewsout > li { background: none; border: 0; box-shadow: none; padding: 0; }
.hx-alarm .postlist { margin: 0 16px 14px; }
.hx-alarm h2 { margin: 6px 16px; font: 600 0.62rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.16em; text-transform: uppercase; color: var(--dsp-teal); }
.hx-raid .jx-ph { padding-top: 8px; padding-bottom: 8px; }
.hx-main > * { min-width: 0; }
@media (max-width: 699px) { .hx-raid .jx-ph__t { white-space: normal; min-width: 0; } .hx-raid .jx-ph__r { flex: none; } }
.hx-raid__dot { display: inline-block; width: 8px; height: 8px; margin-right: 8px; border-radius: 50%; background: #e8766b; box-shadow: 0 0 8px #e8766b; vertical-align: 1px; }
.hx-raid__n { font: 700 1rem var(--display); color: #e8766b; }
.hx-raid__row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 10px 16px 6px; }
.hx-raid__faces { display: flex; } .hx-raid__faces > * { margin-right: -4px; }
.hx-raid__meta { font-size: 0.84rem; color: var(--muted); } .hx-raid__meta b { color: var(--text); }
.hx-raid__plans { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.1fr); gap: 8px; align-items: center; padding: 6px 16px 12px; }
.hx-raid__plan { display: grid; gap: 1px; min-height: 44px; padding: 6px 12px; text-align: left; background: #19181c; border: 1px solid #3a2a2c; color: var(--text); font: inherit; cursor: pointer; clip-path: polygon(0 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%); }
.hx-raid__plan b { font: 700 0.8rem var(--display); letter-spacing: 0.12em; text-transform: uppercase; }
.hx-raid__plan small { font-size: 0.76rem; color: var(--muted); }
.hx-raid__plan:hover, .hx-raid__plan.is-on { border-color: #cf5450; background: rgba(207, 84, 80, 0.08); }
.hx-raid__note { margin: 0; font-size: 0.78rem; color: var(--dsp-faint); }
@media (max-width: 699px) { .hx-raid__plans { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } .hx-raid__note { grid-column: 1 / -1; } }
.hx-cards { list-style: none; margin: 0; padding: 14px; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr)); gap: 12px; }
.hx-card { position: relative; display: grid; gap: 10px; align-content: start; width: 100%; min-height: 44px; padding: 12px 14px 14px; text-align: left; color: var(--text); font: inherit; cursor: pointer;
  background: radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.035) 1px, transparent 1.2px) 0 0 / 12px 12px, linear-gradient(180deg, #1e1c21, #151418);
  border: 1px solid #2c2a30; clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%); }
.hx-card::before { content: ''; position: absolute; left: 12px; right: 26px; top: 0; height: 4px; background: repeating-linear-gradient(90deg, rgba(111, 184, 176, 0.35) 0 1px, transparent 1px 8px); }
.hx-card.is-locked { cursor: default; background: repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.025) 0 6px, transparent 6px 12px), #141317; border-style: dashed; }
.hx-card.is-locked .tx-cap { color: #8a8590; }
.hx-card.is-free { cursor: default; border-style: dashed; place-items: center; min-height: 64px; color: #6a6470; background: #141317; }
.hx-card__top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.hx-card__about { margin: 0; font-size: 0.8rem; color: var(--muted); }
.hx-faces { display: flex; flex-wrap: wrap; gap: 4px; min-height: 36px; }
.hx-who { display: flex; align-items: center; gap: 12px; }
.hx-dot { display: inline-block; width: 8px; height: 8px; margin-right: 6px; background: #86c9a2; box-shadow: 0 0 6px currentColor; vertical-align: 1px; }
.hx-dot--worn { background: var(--dsp-amber); } .hx-dot--away { background: #7d8790; } .hx-dot--out { background: #e8766b; }
.hx-st { font: 600 0.66rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.12em; text-transform: uppercase; color: #9aa3a8; }
.hx-rows { list-style: none; margin: 0; padding: 0; }
.hx-row { display: grid; grid-template-columns: minmax(0, 1.2fr) 120px minmax(0, 1fr) auto; align-items: center; gap: 14px; width: 100%; min-height: 60px; padding: 10px 16px; border: 0; border-bottom: 1px dashed #24282d; background: none; color: var(--text); font: inherit; text-align: left; cursor: pointer; }
.hx-row:hover { background: rgba(111, 184, 176, 0.06); }
.hx-row.is-locked { cursor: default; } .hx-row.is-locked .tx-cap { color: #8a8590; }
.hx-row--out { grid-template-columns: minmax(0, 1fr) 110px auto; cursor: default; }
.hx-th { display: grid; grid-template-columns: minmax(0, 1.2fr) 120px minmax(0, 1fr) auto; gap: 14px; padding: 10px 16px 8px; font: 600 0.62rem var(--display); letter-spacing: 0.18em; text-transform: uppercase; color: #5f7a77; border-bottom: 1px solid #222a2e; }
.hx-def { margin: 0; padding: 10px 16px 12px; font-size: 0.84rem; color: var(--muted); }
.hx-headrow { display: grid; grid-template-columns: 84px minmax(0, 1fr); gap: 14px; align-items: center; padding: 14px 16px; }
.hx-headrow .lmk { width: 84px; height: 77px; }
.hx-offer .tx-nums { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.hx-offer__act { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 0 16px 14px; }
.hx-offer__act p { margin: 0; font-size: 0.84rem; color: var(--muted); max-width: 46ch; }
.hx-offers { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 360px), 1fr)); gap: 16px; }
.hx-side .dsp-row { min-height: 52px; }
.hx-side .dsp-row .face { flex: none; }
.hx-side .dsp-row.is-free { border-style: dashed; color: #6a6470; }
.hx-grow { display: grid; gap: 0; }
.hx-grow > div { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 12px; align-items: center; padding: 12px 16px; border-bottom: 1px dashed #24282d; }
.hx-grow > div:last-child { border-bottom: 0; }
.hx-grow .tx-sub { grid-column: 1; }
.hx-grow .tx-btn, .hx-grow .tx-why { grid-column: 2; grid-row: 1 / span 2; }
.hx-plan { padding: 0 0 12px; }
.hx-plan .hallpage__plan { margin: 0; }
.hx-plan .bkey { margin: 10px 16px 0; }
.hx-plan .hallpage__start, .hx-plan p.small { margin: 10px 16px 0; }
.hx-buildcols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(300px, 380px); gap: 16px; align-items: start; }
@media (max-width: 1099px) { .hx-buildcols { grid-template-columns: minmax(0, 1fr); } .hx-row, .hx-th { grid-template-columns: minmax(0, 1fr) auto; } .hx-row > :nth-child(2), .hx-row > :nth-child(3) { grid-column: 1; } .hx-th { display: none; } }
@media (max-width: 699px) { .hx-headrow { grid-template-columns: 56px minmax(0, 1fr); } .hx-headrow .lmk { width: 56px; height: 51px; } .hx-cards { padding: 10px; } }
`;

async function build(variant, tab, grabbed) {
  const imp = (u) => import(u);
  const [VW, SH, HL, HT, RC, HB, CHB, DA, MO, CR, RD, DH, DC, PC] = await Promise.all([
    '/src/ui/view.js', '/src/ui/shared.js', '/src/core/halls.js', '/src/core/heat.js', '/src/ui/raidcards.js', '/src/ui/hallbuild.js', '/src/core/hallbuild.js',
    '/src/ui/districtArt.js', '/src/core/money.js', '/src/core/crew.js', '/src/core/raids.js', '/src/data/halls.js', '/src/data/city.js', '/src/data/hallBuild.js'].map(imp));
  const st = VW.state; const { esc, face, cityName, subTabs } = SH; const money = MO.money;
  const d = VW.V.hallPage;
  const h = HL.hallIn(st, d);
  const who = HL.residents(st, d);
  const beds = HL.bedsOf(h);
  const free = HL.freeBeds(st, d);
  const heat = HT.heatIn(st, d);
  const raid = RD.raidOn(st, d);
  const live = !!raid && raid.answer !== 'paid' && !raid.done;
  const nDef = RD.defencesIn(st, d);
  const x = HL.nextHallExpansion(st, d);
  const price = HL.buyPrice(st, d);
  const site = CHB.hallMap(d);
  const buildings = HB.buildingsOf(st, d);
  const movers = st.crew.filter((o) => (o.hall ?? DH.HOME_HALL) !== d && HL.canMove(st, o.id, d).ok);
  const hurt = who.filter((op) => !['healthy', 'light'].includes(op.condition.injury ?? 'healthy')).length;
  const home = RD.defenders(st, d).length;
  const card = DC.DISTRICT_CARDS[d] ?? {};
  const name = `The ${cityName(d).replace(/^The /, '')} hall`;
  const steps = (n, max, cls = '') => `<span class="tx-steps ${cls}" aria-hidden="true">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  const heatSteps = (v) => steps(v, 10, `tx-steps--heat ${v >= 6 ? 'is-hot' : v >= 3 ? 'is-warm' : ''}`);
  const bedBar = (n, max) => `<span class="tx-beds" aria-hidden="true">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  const status = (op) => {
    const a = CR.availability(st, op);
    const tone = a.ok ? (a.reason === 'ready' ? 'ready' : 'worn') : a.reason.startsWith('away') ? 'away' : 'out';
    const back = /^away until day (\d+)$/.exec(a.reason); const n = back ? Number(back[1]) - st.day : 0;
    return `<span class="hx-st"><i class="hx-dot hx-dot--${tone}"></i>${esc(back ? (n <= 1 ? 'back tomorrow' : `back in ${n} days`) : a.reason)}</span>`;
  };
  const tags = `${d === DH.HOME_HALL ? '<span class="tx-home">Home</span>' : ''}${h.owned ? '<span class="tx-home tx-home--ours">Ours</span>' : ''}`;
  const status1 = `<b>${esc(name)}</b> · level ${h.level} · <b>${who.length}/${beds}</b> beds · ${h.owned ? 'no rent' : `${esc(money(h.rent))}/wk`}${live ? ` · <span class="tx-red" style="color:#e8766b">raid ${esc(RC.raidWhen(raid))}</span>` : ''}`;
  const tabsB = [['overview', 'Overview'], ['crew', 'Crew'], ['build', 'Build'], ['grow', 'Grow']];
  const tabsC = [['overview', 'Overview'], ['build', 'Build']];
  const headOf = (tabs) => `<div class="jx-head"><h1 class="sr-only">${esc(name)}</h1><button class="cx-back" data-action="back">‹ Halls</button>
      ${subTabs('Hall sections', 'hall-tab', tabs, tab)}<p class="jx-status">${status1}</p></div>`;
  // The raid, compact (owner, 2026-12-09: "Does this need to take so much space or can it be more compact"): the head carries who and
  // when with the threat on the right; one line of faces and facts; the two plans as slim buttons with the no-plan note beside them.
  const alarm = (() => {
    if (!live) return '';
    const i = RD.openRaids(st).findIndex((r) => r.id === raid.id);
    const who1 = (RC.raidsNow()[i]?.headline ?? 'Raid').split(' · ')[0].replace(/ raid$/i, '');
    const homeOps = RD.defenders(st, d);
    const cost = RD.withdrawCost(st, d);
    const cut = RD.defenceCut(st, d);
    const plans = [['hold', 'Hold the hall', 'A fight at the door. Someone could get hurt.'], ['clear', 'Clear out', `Shut a week. We lose ${money(cost.kept + cost.repairs)}.`]];
    return `<section class="jx-panel hx-alarm hx-raid" aria-label="Raid">
      <div class="jx-ph"><p class="jx-ph__t"><i class="hx-raid__dot" aria-hidden="true"></i><span class="jx-ph__pre">Raid // </span>${esc(who1)} · ${esc(RC.raidWhen(raid))}</p><span class="jx-ph__r">Threat <b class="hx-raid__n">${RD.raidThreat(st, d, raid)}</b>${cut ? ` <span class="hx-st">defences −${cut}</span>` : ''}</span></div>
      <div class="hx-raid__row"><span class="hx-raid__faces">${homeOps.map((op) => face(op, 'sm')).join('')}</span>
        <span class="hx-raid__meta"><b>${homeOps.length}</b> at the hall · ${esc(grabbed.cause)} · ways in red on the plan</span></div>
      <div class="hx-raid__plans" role="group" aria-label="Your plan for the raid">${plans.map(([id, t, sub]) => `<button class="hx-raid__plan ${raid.plan === id ? 'is-on' : ''}" data-action="raid-plan" data-id="${esc(`${raid.id}|${id}`)}" aria-pressed="${raid.plan === id}"><b>${t}</b><small>${esc(sub)}</small></button>`).join('')}
        <p class="hx-raid__note">${esc(grabbed.note)}</p></div>
      ${grabbed.posts}</section>`;
  })();
  // the buildings inside and the ground outside
  const inside = (site.parts ?? []).filter((p) => p.inside);
  const outside = (site.parts ?? []).filter((p) => !p.inside);
  const defOn = (p) => (h.build ?? []).filter((b) => PC.PIECES[b.piece]?.kind === 'defence' && CHB.partAt(site, b.x, b.y)?.id === p.id).length;
  const lockedWord = (p) => (x?.part === p.id ? `Next · ${money(p.cost)}` : `Opens at level ${p.lvl}`);
  const roomChips = (b) => (b.rooms.length ? b.rooms.map((r) => `<span class="tx-chip tx-chip--teal">${esc(r)}</span>`).join('') : '<span class="tx-chip tx-chip--dim">No rooms yet</span>');
  const bCards = `<ul class="hx-cards">${inside.map((p) => {
    const b = buildings.find((y) => y.id === p.id);
    if (!b) return `<li><div class="hx-card is-locked"><div class="hx-card__top"><span class="tx-cap">${esc(p.name)}</span><span class="tx-why">${esc(lockedWord(p))}</span></div><p class="hx-card__about">${esc(p.about)}</p></div></li>`;
    return `<li><button class="hx-card" data-action="hall-building" data-id="${esc(b.id)}"><span class="hx-card__top"><span class="tx-cap">${esc(b.name)}</span><span class="tx-go">Open ›</span></span>
      <span class="hx-faces">${b.who.map((op) => face(op, 'sm')).join('') || '<span class="tx-sub">Nobody sleeps here</span>'}</span>
      <span><small class="tx-lbl">Beds</small> <b class="tx-num">${b.who.length}/${b.beds}</b> ${bedBar(b.who.length, b.beds)}</span>
      <span class="tx-chips">${roomChips(b)}</span></button></li>`;
  }).join('')}</ul>`;
  const bRows = `<div class="hx-th" aria-hidden="true"><span>Building · rooms</span><span>Beds</span><span>Who sleeps there</span><span></span></div><ul class="hx-rows">${inside.map((p) => {
    const b = buildings.find((y) => y.id === p.id);
    if (!b) return `<li class="hx-row is-locked"><span><span class="tx-cap">${esc(p.name)}</span><span class="tx-sub">${esc(p.about)}</span></span><span></span><span></span><span class="tx-why">${esc(lockedWord(p))}</span></li>`;
    return `<li><button class="hx-row" data-action="hall-building" data-id="${esc(b.id)}"><span><span class="tx-cap">${esc(b.name)}</span><span class="tx-chips" style="margin-top:5px">${roomChips(b)}</span></span>
      <span><b class="tx-num">${b.who.length}/${b.beds}</b> ${bedBar(b.who.length, b.beds)}</span><span class="hx-faces">${b.who.map((op) => face(op, 'sm')).join('') || '<span class="tx-sub">Nobody</span>'}</span><span class="tx-go">Open ›</span></button></li>`;
  }).join('')}</ul>`;
  const outShort = `<ul class="hx-out">${outside.map((p) => {
    const held = p.lvl <= h.level; const n = defOn(p);
    return `<li class="${held ? '' : 'is-locked'}"><span class="tx-cap">${esc(p.name)}</span>${held ? `<span><b class="tx-num">${n}</b> <small class="hx-st">defence${n === 1 ? '' : 's'}</small></span>` : `<span class="tx-why">${esc(lockedWord(p))}</span>`}</li>`;
  }).join('')}</ul><p class="hx-def">${HB.defenceLine(st, d)}</p>`;
  const outRows = `<ul class="hx-rows">${outside.map((p) => {
    const held = p.lvl <= h.level; const n = defOn(p);
    return `<li class="hx-row hx-row--out ${held ? '' : 'is-locked'}"><span><span class="tx-cap">${esc(p.name)}</span><span class="tx-sub">${esc(p.about)}</span></span>
      <span>${held ? `<b class="tx-num">${n}</b> <small class="hx-st">defence${n === 1 ? '' : 's'}</small>` : ''}</span>${held ? '<span></span>' : `<span class="tx-why">${esc(lockedWord(p))}</span>`}</li>`;
  }).join('')}</ul><p class="hx-def">${HB.defenceLine(st, d)}</p>`;
  const panel = (pre, t, body, r = '', cls = '') => `<section class="jx-panel ${cls}"><div class="jx-ph"><p class="jx-ph__t"><span class="jx-ph__pre">${pre} // </span>${t}</p>${r ? `<span class="jx-ph__r">${r}</span>` : ''}</div>${body}</section>`;
  const read = (l, v, cls = '') => `<div class="cx-read"><span class="cx-read__l">${esc(l)}</span><span class="cx-read__v ${cls}">${v}</span></div>`;
  const expand = x ? { t: x.partName ? `take ${x.partName.replace(/^The /, 'the ')}` : 'more room', nums: [['Beds', `+${x.beds}`, ''], ['Costs', money(x.cost), 'tx-amber'], ['Rent', x.rentIncrease ? `+${money(x.rentIncrease)}/wk` : 'no change', x.rentIncrease ? 'tx-amber' : '']], ok: st.cash >= x.cost, short: x.cost - st.cash } : null;
  const buy = price == null ? null : { t: 'Buy the place', nums: [['Costs', money(price), 'tx-amber'], ['Rent after', 'none', ''], ['Pays back', `${Math.ceil(price / Math.max(1, h.rent))} wks`, '']], ok: st.cash >= price, short: price - st.cash };
  const btnOr = (o, label, action) => (o.ok ? `<button class="tx-btn" data-action="${action}" data-id="${esc(d)}">${label}</button>` : `<span class="tx-why">▲ ${esc(money(o.short))} short</span>`);

  if (variant === 'B') {
    const file = `<section class="jx-panel hx-file citycard" aria-label="${esc(name)}">
      <div class="jx-ph"><p class="jx-ph__t"><i class="jx-light" aria-hidden="true"></i><span class="jx-ph__pre">Hall // </span><b>${esc((card.side ?? '').split(',')[0])}</b></p><span class="jx-ph__r">${tags}</span></div>
      <div class="cx-hero">${DA.districtArt(d) ? `<div class="cx-hero__art" aria-hidden="true">${DA.districtArt(d)}</div>` : ''}<h2 class="nomargin">${esc(name)} <span class="muted">${esc(card.chinese ?? '')}</span></h2>
        <p class="muted small cx-hero__side">${esc(DH.HALL_SITES[d]?.place ?? '')} · floor ${CHB.floorUsed(h)}/${CHB.floorOf(h)}</p></div>
      <div class="cx-reads hx-reads">${read('Beds', `${who.length}/${beds} ${bedBar(who.length, beds)}`)}${read('Home', home)}${read('Hurt', hurt, hurt ? 'is-bad' : '')}${read('Defences', nDef)}${read('Rent', h.owned ? 'none' : `${money(h.rent)}`, 'is-amber')}${read('Heat', `${heat} ${heatSteps(heat)}`)}</div></section>`;
    let body = '';
    if (tab === 'overview') body = `${alarm}<div class="hx-pair">${panel('Buildings', `${buildings.length} of ${inside.length} open`, bCards)}${panel('Outside', `${nDef} defence${nDef === 1 ? '' : 's'}`, outShort)}</div>`;
    if (tab === 'crew') {
      const cards = who.map((op) => `<li><button class="hx-card" data-action="open-op" data-id="${esc(op.id)}"><span class="hx-who">${face(op, 'md')}<span><span class="tx-cap">${esc(op.handle)}</span><span class="tx-sub">${esc(op.name)} · ${esc(op.tier ?? '')} ${esc(op.role)} · ${op.age}</span></span></span>${status(op)}
        <span class="tx-sub">Sleeps in ${esc(buildings.find((b) => b.who.some((w) => w.id === op.id))?.name ?? 'the hall')}</span></button></li>`).join('')
        + Array.from({ length: free }, () => '<li><div class="hx-card is-free">Free bed</div></li>').join('');
      const moveRows = movers.length && free ? panel('Move someone in', `${free} free bed${free === 1 ? '' : 's'}`, `<p class="tx-intro">They settle in today and are free tomorrow.</p><ul class="hx-rows">${movers.map((op) => `<li class="hx-row hx-row--out"><span class="hx-who">${face(op, 'sm')}<span><span class="tx-cap">${esc(op.handle)}</span><span class="tx-sub">${esc(op.tier ?? '')} ${esc(op.role)} · from ${esc(cityName(op.hall ?? DH.HOME_HALL))}</span></span></span>${status(op)}<button class="tx-btn" data-action="move-hall" data-id="${esc(`${op.id}|${d}`)}">Move in</button></li>`).join('')}</ul>`) : '';
      body = `${panel('Who sleeps here', `${who.length} of ${beds} beds`, `<ul class="hx-cards">${cards}</ul>`)}${moveRows}`;
    }
    if (tab === 'build') body = `<div class="hx-buildcols">${panel('Plan', 'the compound', `<div class="hx-plan">${grabbed.plan}</div>`, `floor ${CHB.floorUsed(h)}/${CHB.floorOf(h)}`)}<div class="hx-main">${panel('Outside', `${nDef} defence${nDef === 1 ? '' : 's'}`, outRows)}</div></div>`;
    if (tab === 'grow') {
      const offer = (o, label, action, pre, note) => o ? panel(pre, o.t, `<div class="tx-nums">${o.nums.map(([l, v, c]) => `<span><small class="tx-lbl">${esc(l)}</small><b class="${c}">${esc(v)}</b></span>`).join('')}</div><div class="hx-offer__act"><p>${note}</p>${btnOr(o, label, action)}</div>`, '', 'hx-offer') : '';
      body = `<div class="hx-offers">${offer(expand, 'Expand', 'expand-hall', 'Expand', x ? esc(site.parts.find((p) => p.id === x.part)?.about ?? '') : '')}${offer(buy, 'Buy it', 'buy-hall', 'Buy', 'Ours for good: no more rent, and nobody can put us out.')}
        ${!expand ? panel('Expand', 'the whole block is ours', '<p class="tx-intro">Nothing left to take here.</p>') : ''}</div><p class="tx-intro--row tx-intro">In hand: <b>${esc(money(st.cash))}</b></p>`;
    }
    return `<div class="jx tx hx hx--b">${headOf(tabsB)}<div class="hx-main">${file}${body}</div></div>`;
  }

  // C: the ledger, with the people and growing in a side column
  const headrow = `<div class="hx-headrow">${RC.hallMark(d, { raid: live })}<div><span class="tx-cap" style="font-size:1.25rem">${esc(name)}</span> ${tags}
      <span class="tx-sub">${esc(DH.HALL_SITES[d]?.place ?? '')}</span><span class="tx-sub">${esc((card.side ?? '').split(',')[0])} · floor ${CHB.floorUsed(h)}/${CHB.floorOf(h)}</span></div></div>
    <div class="cx-reads hx-reads">${read('Beds', `${who.length}/${beds} ${bedBar(who.length, beds)}`)}${read('Home', home)}${read('Hurt', hurt, hurt ? 'is-bad' : '')}${read('Defences', nDef)}${read('Rent', h.owned ? 'none' : `${money(h.rent)}`, 'is-amber')}${read('Heat', `${heat} ${heatSteps(heat)}`)}</div>`;
  const main = tab === 'build'
    ? `${panel('Plan', 'the compound', `<div class="hx-plan">${grabbed.plan}</div>`, `floor ${CHB.floorUsed(h)}/${CHB.floorOf(h)}`)}`
    : `${alarm}${panel('Hall', esc(cityName(d)), headrow, `Level ${h.level}`)}${panel('Buildings', `${buildings.length} of ${inside.length} open`, bRows)}${panel('Outside', `${nDef} defence${nDef === 1 ? '' : 's'}`, outRows)}`;
  const people = `<section class="jx-panel"><div class="jx-ph"><p class="jx-ph__t"><span class="jx-ph__pre">Beds // </span>${who.length} of ${beds}</p><span class="jx-ph__r">${free} free</span></div>
      <ul class="dsp-rows" style="padding:6px 10px 10px">${who.map((op) => `<li><button class="dsp-row" data-action="open-op" data-id="${esc(op.id)}">${face(op, 'sm')}<span class="dsp-row__text"><span class="dsp-row__title">${esc(op.handle)}</span><span class="dsp-row__sub">${esc(op.tier ?? '')} ${esc(op.role)}</span></span><span class="dsp-row__stamp">${status(op)}</span></button></li>`).join('')}
      ${Array.from({ length: free }, () => '<li><div class="dsp-row is-free"><span class="dsp-row__text"><span class="dsp-row__title">Free bed</span></span></div></li>').join('')}</ul>
      ${movers.length && free ? `<div style="padding:0 16px 14px"><button class="tx-btn" style="width:100%">Move someone in · ${movers.length} could</button></div>` : ''}</section>`;
  const grow = `<section class="jx-panel"><div class="jx-ph"><p class="jx-ph__t"><span class="jx-ph__pre">Grow // </span>this hall</p><span class="jx-ph__r">${esc(money(st.cash))} in hand</span></div><div class="hx-grow">
      ${expand ? `<div><span class="tx-cap" style="font-size:0.95rem">Expand: ${esc(expand.t)}</span><span class="tx-sub">+${x.beds} beds · <span class="tx-amber">${esc(money(x.cost))}</span>${x.rentIncrease ? ` · rent +${esc(money(x.rentIncrease))}/wk` : ''}</span>${btnOr(expand, 'Expand', 'expand-hall')}</div>` : '<div><span class="tx-sub">The whole block is ours.</span></div>'}
      ${buy ? `<div><span class="tx-cap" style="font-size:0.95rem">Buy the place</span><span class="tx-sub"><span class="tx-amber">${esc(money(price))}</span> · then no rent</span>${btnOr(buy, 'Buy', 'buy-hall')}</div>` : ''}</div></section>`;
  return `<div class="jx tx hx hx--c">${headOf(tabsC)}<div class="jx-cols tx-cols"><div class="hx-main">${main}</div><aside class="jx-side tx-side hx-side">${people}${grow}</aside></div></div>`;
}

const root = new URL('../../..', import.meta.url).pathname.replace(/\/?$/, '/');
const out = new URL('.', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const vis = (p, sel) => p.locator(sel).filter({ visible: true }).first();
const problems = [];
try {
  const shot = async (name, variant, d, tab, vp, full = false) => {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
    await p.goto('http://localhost:5198/');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, state);
    await p.reload(); await p.waitForTimeout(700);
    await vis(p, '[data-action="nav"][data-id="tong"]').click();
    await vis(p, `[data-action="hall-page"][data-id="${d}"]`).click();
    const real = variant === 'A' ? tab : tab === 'build' ? 'build' : 'overview';
    await vis(p, `[data-action="hall-tab"][data-id="${real}"]`).click(); await p.waitForTimeout(300);
    if (variant !== 'A') {
      await p.addStyleTag({ content: CSS });
      await p.evaluate(async ([v, t, fn]) => {
        const grab = (sel) => [...document.querySelectorAll(sel)].map((n) => n.outerHTML).join('');
        const postsH = [...document.querySelectorAll('.hallpage h2')].find((n) => n.textContent.startsWith('Posts'));
        const meta = document.querySelector('.hallthreat .threat__meta')?.textContent ?? '';
        const grabbed = { cause: meta.split(' · ')[2] ?? '', note: (document.querySelector('.hallthreat .threat__plans + p')?.textContent ?? '').trim().replace('No plan: whoever is home on the day holds the hall.', 'No plan: whoever is home holds it.'), threat: grab('.hallthreat'), posts: postsH ? postsH.outerHTML + grab('.postlist') : '', plan: grab('.hallpage__plan') + grab('.hallpage .bkey') + grab('.hallpage__start') + (document.querySelector('.hallpage__start + p')?.outerHTML ?? '') };
        // eslint-disable-next-line no-new-func
        const build = new Function(`return (${fn})`)();
        const html = await build(v, t, grabbed);
        document.querySelector('section.hallpage').outerHTML = html;
      }, [variant, tab, build.toString()]);
      await p.waitForTimeout(400);
    }
    await p.mouse.move(1, 1);
    const wideEls = await p.evaluate(() => [...document.querySelectorAll('.hx *')].filter((e) => e.getBoundingClientRect().right > window.innerWidth + 1).slice(0, 5).map((e) => `${e.className} ${Math.round(e.getBoundingClientRect().right)}`));
    if (wideEls.length) problems.push(`${name}: wide ${wideEls.join(' | ')}`);
    const text = await p.evaluate(() => (document.querySelector('.hx') ?? document.querySelector('.hallpage'))?.innerText ?? '');
    if (/undefined|NaN|\[object/.test(text)) problems.push(`${name}: an unfilled slot`);
    if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) problems.push(`${name}: scrolls sideways`);
    await p.screenshot({ path: `${out}${name}.png`, fullPage: full });
    await p.close();
  };
  const desk = { width: 1440, height: 900 }; const phone = { width: 390, height: 844 }; const land = { width: 844, height: 390 };
  for (const v of ['A', 'B', 'C']) {
    const pre = { A: 'A-now', B: 'B-file', C: 'C-ledger' }[v];
    await shot(`${pre}-raid`, v, 'oldTown', 'overview', desk);
    await shot(`${pre}-overview`, v, 'nightMarket', 'overview', desk);
    if (v !== 'C') { await shot(`${pre}-crew`, v, 'nightMarket', 'crew', desk); await shot(`${pre}-grow`, v, 'nightMarket', 'grow', desk); }
    await shot(`${pre}-build`, v, 'nightMarket', 'build', desk);
    await shot(`${pre}-phone`, v, 'oldTown', 'overview', phone, true);
    if (v === 'B') await shot(`${pre}-phone-crew`, v, 'nightMarket', 'crew', phone, true);
    await shot(`${pre}-landscape`, v, 'nightMarket', 'overview', land);
  }
} finally { await b.close(); process.kill(-srv.pid); }
console.log(problems.length ? problems.join('\n') : 'no problems found');
