// UI layer: the only code that touches the DOM. Reads state, calls core
// functions, re-renders. Tap/click only; nothing depends on hover.

import { hottest, HEAT_MAX } from '../core/heat.js';
import { navGlyph } from './icons.js';
import { whenScenesLoad } from './districtArt.js';
import { whenRoomsLoad } from './roomArt.js';
import { whenCompoundsLoad } from './compoundArt.js';
import { hallIn } from '../core/halls.js';
import { openRaids } from '../core/raids.js';
import { billDue } from '../core/week.js';
import { backroomWages } from '../core/backroom.js';
import { RAID } from '../data/raids.js';
import { PARTNER } from '../data/partner.js';
import { animateMap } from './citymap.js';
import { renderHallBuild } from './hallbuild.js';
import { isBlocked, calendar, seasonStartDay } from '../core/time.js';
import { money, cashLines } from '../core/money.js';
import { runBattle } from '../core/mission.js';
import { takeFightChange } from './fightscreen.js';
import { autoStep } from '../core/autorun.js';
import { withBackupRead } from './backupread.js';
import { fitGearArt, fitSlots } from './board.js';
import { isWatching, syncWatch, justFinished, stopWatch, mountWatch, leavingStop, fadeOutStop } from './watch.js';
import { saveGame, unreadableSave, backupDue, saveTrouble, getPref } from '../save/save.js';
import { renderLeadName, wordLines, scoutKeySheet } from './tongs.js';
import { tabBadges, tabOf, decisionCount, dispatchPrimary } from './nav.js';
import { onClick, onImportFile } from './actions.js';
import { renderCity, renderLore, refitCityMap, fitCity } from './city.js';
import { renderRecruit, renderOperative, renderCrew, fitRoster, rankSheet, levelSheet, fameSheet, sMomentScreen, vetMomentScreen } from './crew.js';
import { sMoment } from '../core/rank.js';
import { vetMoment } from '../core/development.js';
import { wideHall, renderHallPage, renderTong, fitHall } from './hallscreens.js';
import { mountSideView } from './sideview.js';
import { journeyCall, jobCall } from './messages.js';
import { renderJourney, mountJourney, journeyOf } from './journey.js';
import { mountNines } from './ninesRun.js';
import { renderJobRoad, mountJobRoad, roadOf } from './jobroad.js';
import { renderJobs, renderSidePlan, renderClientPage, warmBoard, fitBoard } from './jobs.js';
import { renderMission, renderBuzz, watchUi } from './jobscreen.js';
import { renderPlan, fitPlan, whenJossReads } from './plan.js';
import { renderRaidCallSheet } from './raidcards.js';
import { renderFounding, renderSettings } from './settings.js';
import { lookSheet } from './lookpreviews.js';
import { esc, districtName, hallLabel, fillLine, pickLine, face, rootBack, cityName } from './shared.js';
import { NAMES } from '../config/names.js';
import { renderInbox, renderDesk, workWaiting } from './today.js';
import { renderDispatch, mountFeed, fitReader } from './dispatch.js';
import { renderMail } from './mail.js';
import { root, setRoot, state, setGame, backLabel, V, WIDE_QUERY } from './view.js';
import { armSound, loadSounds } from './sound.js';
import { musicScene, sceneOf } from './music.js';

export function mountApp(el, initialState) {
  armSound(); // the first tap makes fight sound ready and starts the music (ui/sound.js, ui/music.js)
  setRoot(el);
  setGame(initialState);
  // A district picture that wasn't baked loads its drawing later (ui/districtArt.js): draw the page again when it lands.
  whenScenesLoad(() => render());
  whenRoomsLoad(() => render());
  whenCompoundsLoad(() => render());
  whenJossReads(() => render()); // a plan that was waiting on Joss's read fills in (ui/plan.js startPlan)
  root.addEventListener('click', onClick);
  // A sideways swipe on a report's pages turns to the other one (2026-11-29; the tabs do the same). Vertical scrolling is left alone.
  let swipe = null;
  root.addEventListener('pointerdown', (e) => { swipe = e.target.closest?.('[data-swipe="report-page"]') ? { x: e.clientX, y: e.clientY } : null; });
  root.addEventListener('pointerup', (e) => {
    if (!swipe) return;
    const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const next = dx < 0 ? 1 : 0;
    if (next !== V.reportPage) { V.reportPage = next; render(); }
  });
  // City's map: the crews' faces sit off the labels by the map's width on screen, so place them again when the window
  // changes size (ui/city.js refitCityMap; a no-op off City), once a frame at most.
  let refitDue = false;
  window.addEventListener?.('resize', () => {
    if (refitDue) return;
    refitDue = true;
    requestAnimationFrame(() => { refitDue = false; refitCityMap(root); fitCity(root); fitSlots(root); fitHall(root); fitRoster(root); fitTopbar(root); });
  });
  // Map districts are SVG groups, not buttons: let Enter and Space open them too.
  // Typing in a name field keeps the draft without drawing again (a redraw would drop focus).
  root.addEventListener('input', (e) => {
    if (e.target.id === 'tongname') { if (V.tongNaming !== null) V.tongNaming = e.target.value; else V.foundingTongName = e.target.value; }
  });
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.id === 'tongname' && V.tongNaming !== null) { e.preventDefault(); root.querySelector('[data-action="tong-name-save"]')?.click(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('g[data-action]')) { e.preventDefault(); onClick(e); }
    if (e.key === 'Escape' && V.plan?.meetPop != null) { V.focusNext = { action: 'meet-pop', id: V.plan.meetPop }; V.plan.meetPop = null; render(); return; }
    if (e.key === 'Escape' && root.querySelector('.smom')) { root.querySelector('.smom button').click(); return; }
    if (e.key === 'Escape' && V.fameOpen) { V.focusNext = { action: 'fame-why', id: V.fameOpen }; V.fameOpen = null; render(); return; }
    if (e.key === 'Escape' && V.rankOpen) { V.focusNext = { action: 'rank-why', id: V.rankOpen }; V.rankOpen = null; render(); return; }
    if (e.key === 'Escape' && V.levelOpen) { V.focusNext = { action: 'level-why', id: V.levelOpen }; V.levelOpen = null; render(); return; }
    if (e.key === 'Escape' && V.scoutKeyOpen) { V.scoutKeyOpen = false; render(); return; }
    if (e.key === 'Escape' && V.lookOpen) { V.focusNext = { action: 'look-open', id: V.lookOpen.kind }; V.lookOpen = null; render(); return; }
    if (e.key === 'Escape' && V.billPop) { V.billPop = false; V.focusNext = { action: 'bill-pop' }; render(); return; }
    if (e.key === 'Escape' && V.cashOpen) { V.cashOpen = false; V.focusNext = { action: 'cash-today' }; render(); return; }
    if (e.key === 'Escape' && V.pickSlot) { V.focusNext = { action: 'pick-slot', id: V.pickSlot }; V.pickSlot = null; render(); }
    else if (e.key === 'Escape' && V.screen === 'city' && V.cityTab === 'map' && V.cityDistrict && !state.activeMission) { V.cityDistrict = null; render(); }
  });
  // The save-file picker lives outside root: render() replaces everything inside root, and the
  // Load button's own click re-renders, so a picker inside would be swapped out mid-pick and its
  // file never arrive (owner's report, 2026-10-30: "nothing happens").
  V.importInput = Object.assign(document.createElement('input'), { type: 'file', id: 'import-file', accept: 'application/json,.json', hidden: true });
  V.importInput.addEventListener('change', onImportFile);
  root.after(V.importInput);
  // The hall page changes layout at 1100px: draw it again when the window crosses that line.
  if (typeof matchMedia === 'function') matchMedia('(min-width: 1100px)').addEventListener?.('change', () => { if (V.screen === 'tong' && (V.hallPage || V.buildView)) render(); });
  render();
}

export function setState(next) {
  setGame(next);
  saveGame(state);
  render();
}
/** Heat as a small bar: green while quiet, amber, then red from the level that brings the fixer. */
/**
 * The top bar's heat (2026-11-06, mock-up drafts/prototypes/topbar.html): nothing while no district
 * is warm; from HEAT_CHIP_AT a chip naming the hottest one, amber, red from the heat that can bring
 * a raid. A tap opens that district on Ops, where every district's heat is on the map.
 */
const HEAT_CHIP_AT = 3;
function heatStat() {
  const hot = state.founding || state.heat < HEAT_CHIP_AT ? null : hottest(state);
  if (!hot) return '';
  // A raid in the offing: the chip goes to its card (2026-11-09); otherwise to the district.
  const raid = openRaids(state).find((r) => r.answer !== 'paid') ?? null;
  const [action, target] = raid ? ['raid-open', raid.district] : ['ops-district', hot.district];
  return `<button class="heatchip ${state.heat >= RAID.heatAt ? 'is-hot' : ''}" data-action="${action}" data-id="${esc(target)}" aria-label="Hottest district: ${esc(districtName(hot.district))}, heat ${state.heat} of ${HEAT_MAX}${state.heat >= RAID.heatAt ? ', hot enough for a raid' : ''}. ${raid ? `See the raid on ${esc(hallLabel(raid.district))}` : 'See it on the City map'}">
    <span class="heatchip__l">Heat</span> ${esc(districtName(hot.district).replace(/^The /, ''))} <b>${state.heat}</b></button>`;
}

/**
 * Today's layout, a device preference (Save › Look, 2026-11-24): the desk (decisions with their answers, Joss's
 * line, the crew, the news log) unless the player turns the classic inbox back on. Never in the save.
 */
export const deskOn = () => !getPref('today-classic');

/**
 * The dispatcher (2026-11-28): the desk's rules drawn as a dispatcher's screen (a framed Needs you, a plain week row,
 * a feed of The Word and the crews on the map, the main button named for what it does). On by default inside the desk;
 * Save › Look › Today picks the plain desk again (device pref "today-desk"), and flipping this line reverts it everywhere.
 */
export const dispatchOn = () => deskOn() && !getPref('today-desk');

/**
 * The street ticker (the desk's calm HUD, 2026-11-24): The Word as one line across the top of every tab, on tablets and
 * computers only (styles.css hides it on phones, where The Word sits in Today's Intercepts). Street news only: never what a
 * card on Today already says. Still, never scrolling.
 */
function renderTicker() {
  if (!deskOn() || dispatchOn() || state.activeMission || state.founding) return ''; // the dispatcher has The Word in its feed
  const lines = wordLines(state);
  if (!lines.length) return '';
  return `<p class="ticker" aria-label="Street talk"><span class="ticker__k">${esc(NAMES.city)} // street</span>${lines.map((l) => `<span class="ticker__l">${esc(l)}</span>`).join('<span class="ticker__dot" aria-hidden="true">·</span>')}</p>`;
}

// --- rendering ---------------------------------------------------------
let shownScreen = null; // the screen the last render drew (V.screen, and the founder pick apart), to start a new one at the top
export function render() {
  // The colour theme (Save › Look, 2026-11-19): a device preference, drawn as a class on <html> (styles.css "Theme: red channel").
  document.documentElement?.classList.toggle('theme-red', getPref('theme-red'));
  // Today's layout (2026-11-24): the desk unless the classic inbox is picked in Save › Look. The desk also slims the rail on tablets.
  document.documentElement?.classList.toggle('desk', deskOn());
  document.documentElement?.classList.toggle('dispatch', dispatchOn());
  // The rail's width on a desktop (owner, 2026-11-30: "a toggle to expand the icons on the left"): a device preference; CSS only acts on it from 1200px.
  document.documentElement?.classList.toggle('nav-slim', getPref('nav-slim'));
  // A running job's watch screen updates in place, so its animations and timer carry on (ui/watch.js).
  const am = state.activeMission;
  // ...unless saving has just started or stopped failing: then the whole page is drawn, so the banner shows or goes.
  if (am && isWatching(root, am) && troubleKey() === drawnTrouble) return syncWatch(state);
  // The crew moves on to the next stop of a multi-map job: the map fades out to black, then the new stop is drawn (ui/watch.js).
  if (am && leavingStop(root, am)) return fadeOutStop(am, render);
  drawnTrouble = troubleKey();
  const finishing = justFinished(am); // the job ended on this step: walk out, then the end card
  stopWatch();
  // Every render replaces the page, so put keyboard focus back on the same control if it survives.
  const focused = document.activeElement?.closest?.('[data-action]');
  const refocus = focused && root.contains(focused) ? { action: focused.dataset.action, id: focused.dataset.id } : null;
  const blocked = isBlocked(state);
  const resting = Date.now() < V.continueRestUntil;
  const unread = state.inbox.filter((m) => !m.read).length;
  const badges = tabBadges(state, { desk: deskOn() });
  const cue = V.dayCue;
  V.dayCue = null;
  const leaving = V.sendOffCue;
  V.sendOffCue = null;
  // Desktop pages use the full width; a job keeps its map and feed side by side to the end, its
  // summary in the feed (no tabs during a job: see is-onjob).
  const wide = true;
  // While a job is being planned its own Start button is the way on, so Continue steps aside
  // everywhere (owner, 2026-10-28: on desktop the top-bar Continue was easy to hit by mistake).
  const planning = !state.activeMission && V.screen === 'jobs' && !!(V.plan || V.sidePlan);
  // Phones: Continue sits above the tab bar, except while planning and during a job (nothing to continue).
  const dock = !state.activeMission && !planning && !state.founding; // the founder pick has its own bar

  // During a job the tabs can't take you anywhere, so they step aside and the job gets the room
  // (owner, 2026-11-03). They come back with "Head home" (was "Back to the safehouse").
  root.classList.toggle('is-onjob', !!state.activeMission);
  // The dispatcher's open message scrolls inside its own box on wide screens (owner, 2026-11-30): keep its place across renders
  // (a report's tabs, Give to) while the same message stays open; another message starts at the top.
  const readerBox = root.querySelector('.dsp-reader .reader__body');
  const readerKept = readerBox ? { id: readerBox.dataset.msg, top: readerBox.scrollTop } : null;
  const quiet = !(state.activeMission || state.founding || cue || leaving);
  const vetNow = quiet && !sMoment(state) ? vetMoment(state) : null; // a new veteran's moment, after any S
  const starNow = quiet ? sMoment(state) : null; // a runner of ours has reached S-rank: the moment waits for a quiet screen
  root.innerHTML = `
    <header class="topbar ${cue ? 'is-new-day' : ''}">
      ${renderWhen()}
      <div class="topbar__stats">
        <span class="stat stat--cash"><span class="stat__label">Cash</span> ${money(state.cash)}${cashDelta()}</span>
        ${heatStat()}
      </div>
      ${state.activeMission ? '' : `<button class="savebtn ${V.screen === 'settings' ? 'is-active' : ''}" data-action="nav" data-id="settings" aria-label="Save and settings" aria-pressed="${V.screen === 'settings'}"><span aria-hidden="true">☰</span><span class="savebtn__word"> Save</span></button>`}
      ${planning || state.founding ? '' : renderContinue(blocked, resting, unread, 'topbar__continue')}
    </header>

    <nav class="nav" aria-label="Main">
      <button class="nav__fold" data-action="nav-fold" aria-pressed="${!!getPref('nav-slim')}" aria-label="${getPref('nav-slim') ? 'Widen the sidebar' : 'Narrow the sidebar to icons'}"><span aria-hidden="true">${getPref('nav-slim') ? '»' : '«'}</span></button>
      ${navButton('inbox', 'Today', badges.inbox)}
      ${navButton('mail', 'Inbox', badges.mail)}
      ${navButton('city', 'City')}
      ${navButton('tong', 'Tong')}
      ${navButton('crew', 'Roster', badges.crew)}
      ${navButton('jobs', 'Jobs', badges.jobs)}
      <button class="nav__btn nav__btn--save ${V.screen === 'settings' ? 'is-active' : ''}" data-action="nav" data-id="settings" aria-pressed="${V.screen === 'settings'}"><span class="nav__ico">${navGlyph('settings')}</span><span class="nav__lbl">Save</span></button>
    </nav>

    <main class="main ${wide ? 'main--wide' : ''} ${!state.activeMission && V.screen === 'jobs' && V.plan ? 'main--split' : ''}">${renderTicker()}${saveBanner()}${state.activeMission ? renderMission() : `${keptBanner()}${renderScreen()}`}</main>
    ${dock ? `<div class="dock">${renderContinue(blocked, resting, unread, 'dock__continue')}</div>` : ''}
    ${cue ? renderDayCue(cue) : ''}
    ${leaving ? renderSendOff(leaving) : ''}
    ${renderBuzz()}
    ${renderRaidCallSheet()}
    ${cashSheet()}
    ${V.lookOpen && V.screen === 'settings' ? lookSheet(V.lookOpen) : ''}
    ${scoutKeySheet(V.scoutKeyOpen)}
    ${rankSheet(V.rankOpen)}${levelSheet(V.levelOpen)}${fameSheet(V.fameOpen)}
    ${starNow ? sMomentScreen(starNow, V.sShown === starNow.id) : ''}${vetNow ? vetMomentScreen(vetNow, V.sShown === `vet-${vetNow.id}`) : ''}
  `;
  const moment = starNow ? starNow.id : vetNow ? `vet-${vetNow.id}` : null;
  if (moment && V.sShown !== moment) { V.sShown = moment; root.querySelector('.smom button')?.focus({ preventScroll: true }); }
  if (am) mountWatch(root.querySelector('.watch'), state, { ui: watchUi, finishing, onAuto: () => withBackupRead(state, () => state, () => setState(autoStep(state))), onFightNext: () => setState(runBattle(state, takeFightChange(state.activeMission))) });
  if (readerKept) { const box = root.querySelector('.dsp-reader .reader__body'); if (box && box.dataset.msg === readerKept.id) box.scrollTop = readerKept.top; }
  musicScene(sceneOf(state)); // the music follows the player: the tabs, a job, a fight (ui/music.js)
  if (am) loadSounds(); // a crew is out: the fight sounds are fetched before the first shot
  fitTopbar(root); // the top bar's right end lines up with the page's, however wide the window
  fitReader(root); // the open message fits the window from where it starts
  fitPlan(root); // a job's setup fits the window, its columns scrolling inside (ui/plan.js); a no-op elsewhere
  fitBoard(root); // the job board fits the window too, its cards scrolling inside (ui/jobs.js); a no-op elsewhere
  fitRoster(root); // the roster is one screen on a desktop, its list and side column scrolling inside (ui/crew.js); a no-op elsewhere
  mountSideView(root); // a building's side view: its people take their poses and walk about (ui/sideview.js); a no-op elsewhere
  fitCity(root); // City › Map is one screen on a desktop, its side column scrolling inside (ui/city.js); a no-op elsewhere
  fitHall(root); // a hall's page is one screen on a desktop, its last panels scrolling inside (ui/hallscreens.js); a no-op elsewhere
  mountJourney(root); // a journey's street (ui/journey.js): the runners keep running across redraws; a no-op elsewhere
  mountNines(root); // runners exploring the Nines, to watch (ui/ninesRun.js); a no-op elsewhere
  mountJobRoad(root, render); // a long job's days on the same street (ui/jobroad.js); a no-op elsewhere
  mountFeed(root); // the dispatcher's feed turns on its own (ui/dispatch.js); a no-op elsewhere
  warmBoard(); // Joss's board reads, in the background, so the Jobs tab opens fast
  fitGearArt(root); // the squad board's gear drawings fill their cells
  fitSlots(root); // every slot on the squad board the height of its tallest card (ui/board.js)
  root.querySelector('.buzz__pick, .buzz [data-action="buzz-in"]')?.focus({ preventScroll: true }); // the call has the floor
  if (V.pickSlot) (root.querySelector('.sheet .cand.is-on') ?? root.querySelector('.sheet .cand:not([disabled])'))?.focus({ preventScroll: true });
  // A new screen starts at the top whichever action led there (Start with these three, Send them, closing a job...), unless
  // Back asked for its old place (MarcusW9/syndicate-manager#400: Today kept the last page's scroll and hid an urgent call).
  // The founder pick counts as its own screen: it shares 'inbox' with Today.
  const screenNow = `${V.screen}|${state.founding ? 'founding' : ''}`;
  if (screenNow !== shownScreen && V.scrollDue === null) V.scrollDue = 0;
  shownScreen = screenNow;
  if (V.scrollDue !== null) { window.scrollTo?.(0, V.scrollDue); V.scrollDue = null; } // Back puts the scroll back; a new page starts at the top
  if (V.condDue) { V.condDue = false; root.querySelector('#op-cond')?.scrollIntoView?.({ block: 'center' }); }
  if (V.mapTo) { animateMap(root.querySelector('.citymap__view'), V.mapView, V.mapTo); V.mapView = V.mapTo; V.mapTo = null; }
  refitCityMap(root); // the faces placed for the map's real width (ui/city.js); a no-op elsewhere
  if (V.raidCardDue) { const d = V.raidCardDue; V.raidCardDue = null; root.querySelector(`#threat-${d}`)?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  if (V.upcomingDue) { V.upcomingDue = false; root.querySelector('.upcoming--strip')?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  if (V.pyramidTableDue) { V.pyramidTableDue = false; if (window.innerWidth < 900) root.querySelector('.py-table')?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  if (V.roomDue) { V.roomDue = false; if (matchMedia('(max-width: 1099px)').matches) (root.querySelector('.hx-bph') ?? root.querySelector('.hallpage .bsheet'))?.scrollIntoView({ block: root.querySelector('.hx-bph') ? 'start' : 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  if (V.cityMapDue) { V.cityMapDue = false; root.querySelector('.mapframe')?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  if (V.tongNaming !== null) { const f = root.querySelector('#tongname'); if (f && document.activeElement !== f) f.focus({ preventScroll: true }); }
  const want = V.focusNext ?? refocus;
  V.focusNext = null;
  if (want) {
    // Continue is drawn twice (top bar and phone dock); take whichever one is showing.
    const shown = (el) => el.getClientRects().length > 0;
    const same = [...root.querySelectorAll(`[data-action="${want.action}"]`)].find((el) => el.dataset.id === want.id && shown(el));
    // The control is gone or hidden (a detail view replaced the list, as on phones):
    // start from that view's back button instead of losing focus to the top of the page.
    const back = same ? null : [...root.querySelectorAll('[data-action="back"]')].find(shown);
    (same ?? back)?.focus({ preventScroll: true });
  }
}

/** Date, a bar that fills across the week, and how long until Sunday's bills. */
/**
 * The top bar's date (2026-11-06, owner: the bar "looks packed"): weekday and week; the season
 * only on its first day (it's in Sunday's message too).
 */
function topbarDate(day) {
  const c = calendar(day);
  return `${c.weekday} · Wk ${c.week}${day === seasonStartDay(day) ? ` · S${c.season}` : ''}`;
}

function renderWhen() {
  const today = (state.day - 1) % 7; // 0 = Monday, 6 = Sunday (bills)
  const toBills = 6 - today;
  const due = money(billDue(state).total); // always in view: what Sunday will cost (core/week.js)
  const bills = toBills === 0 ? 'bills paid today' : `${due} due Sun`;
  // The seven blocks and the bills note, the same on every tab (2026-12-29: Today's banner, which drew the week again, is gone; the
  // week's seven named days left the bar on 2026-12-16: "takes up visual attention but I don't use it often").
  const cells = Array.from({ length: 7 }, (_, i) =>
    `<span class="week__day ${i < today ? 'is-done' : i === today ? 'is-today' : ''} ${i === 6 ? 'is-bills' : ''}"></span>`).join('');
  const inside = `<span class="topbar__date">${esc(topbarDate(state.day))}</span>
      <span class="week" role="img" aria-label="Day ${today + 1} of 7 this week">${cells}</span>
      <span class="week__note">${bills}</span>`;
  // A tap on the date opens what Sunday takes. Not on Sunday (paid), in a job on screen (it updates in place) or before the tong is founded.
  if (toBills === 0 || state.activeMission || state.founding) return `<div class="topbar__when">${inside}</div>`;
  const short = state.cash < billDue(state).total;
  return `<div class="topbar__whenbox">
      <button class="topbar__when topbar__when--btn ${short ? 'is-short' : ''}" data-action="bill-pop" aria-expanded="${V.billPop}">${inside}</button>
      ${V.billPop ? billsPop() : ''}
    </div>`;
}

/** Sunday's bills under the date: wages, the elders' pay if any, rent, the total, and whether the cash covers it. */
function billsPop() {
  const bill = billDue(state), elders = backroomWages(state), short = bill.total - state.cash;
  const row = (name, n, cls = '') => `<p class="${cls}"><span>${name}</span><span>${esc(money(n))}</span></p>`;
  return `<div class="billpop" role="note">
      <p class="billpop__h">Sunday's bills</p>
      ${row('Wages', bill.wages - elders)}${elders ? row('Elders', elders) : ''}${row('Rent', bill.rent)}${row('Total', bill.total, 'billpop__sum')}
      <p class="billpop__note ${short > 0 ? 'is-short' : ''}">${short > 0 ? `${esc(money(short))} short.` : 'Covered by the cash on hand.'}</p>
    </div>`;
}

/** Today's cash change, e.g. "▲¥1,050": a tap opens what made it up (cashSheet). Nothing on a day the cash hasn't moved. */
function cashDelta() {
  const d = state.cash - (state.dayStartCash ?? state.cash);
  if (!d) return '';
  return ` <button class="delta delta--btn ${d < 0 ? 'is-down' : ''}" data-action="cash-today" aria-expanded="${V.cashOpen}" aria-label="${d < 0 ? 'Down' : 'Up'} ${money(Math.abs(d))} today: what made it up">${d < 0 ? '▼' : '▲'}${money(Math.abs(d))}</button>`;
}

/** The day's cash, line by line (core/money.js cashLines), so the top bar's number can always be checked (2026-11-26). */
function cashSheet() {
  if (!V.cashOpen) return '';
  const lines = cashLines(state);
  const d = state.cash - (state.dayStartCash ?? state.cash);
  const signed = (n) => `${n < 0 ? '−' : '+'}${money(Math.abs(n))}`;
  return `
    <div class="scrim" data-action="close-cash"></div>
    <div class="sheet cashsheet" role="dialog" aria-modal="true" aria-label="Cash today">
      <div class="sheet__head">
        <h2 class="sheet__title">Cash today</h2>
        <button class="btn btn--ghost sheet__x" data-action="close-cash" aria-label="Close">✕</button>
      </div>
      <p class="muted small">Started the day on ${money(state.dayStartCash ?? state.cash)}.</p>
      ${lines.length ? `<ul class="cashsheet__list">${lines.map((l) => `<li class="${l.amount < 0 ? 'is-down' : 'is-up'}"><span>${esc(l.what)}</span><b>${signed(l.amount)}</b></li>`).join('')}</ul>` : '<p class="muted">Nothing moved today.</p>'}
      <p class="cashsheet__total"><span>Today</span><b>${signed(d)}</b></p>
      <p class="cashsheet__total"><span>Cash now</span><b>${money(state.cash)}</b></p>
    </div>`;
}

/** Continue names the next day and lists what's still waiting; it never asks for a second tap. */
/** A soft warning on Continue: a raid that comes by tomorrow with no plan set. Never blocks. */
function raidUnplanned() {
  const r = openRaids(state).find((x) => x.answer !== 'paid' && !x.called && !x.plan && x.day <= state.day + 1);
  return r ? `Raid hits ${calendar(r.day).weekday.slice(0, 3)}. No plan: whoever's home will hold.` : '';
}
function renderContinue(blocked, resting, unread, where) {
  // The dispatcher names the button for what it does (2026-11-28): review what's waiting, or advance the day.
  if (dispatchOn() && !state.activeMission && !state.founding) {
    const { answers, first } = dispatchPrimary(state);
    const tomorrow = calendar(state.day + 1).weekday;
    const label = answers ? `Review decisions (${answers})` : `Advance to ${tomorrow}`;
    const hint = answers ? '' : raidUnplanned();
    const quiet = !answers && !resting && workWaiting();
    const act = answers ? `data-action="open-message" data-id="${esc(first.id)}"` : `data-action="continue" ${blocked || resting ? 'disabled' : ''}`;
    // Review decisions is the red outline (C of docs/mockups/2026-12-16-review-button/): it leads to the decisions; the red key in
    // the reader commits one, and is the only solid red on the screen.
    return `<button class="btn ${quiet ? 'continue--quiet' : 'btn--primary'} continue continue--dispatch ${answers ? 'continue--review' : ''} ${where} ${resting && !answers ? 'is-resting' : ''}" ${act} aria-describedby="dispatch-caption">
      <span class="continue__label">${esc(label)}</span>${hint ? `<span class="continue__hint is-warn">${esc(hint)}</span>` : ''}
    </button>`;
  }
  const label = state.activeMission ? 'On a job' : state.founding ? 'Pick your crew' : blocked ? 'Decision needed'
    : `Continue → ${calendar(state.day + 1).weekday}`;
  const decisions = deskOn() ? decisionCount(state) : 0;
  const waiting = [
    deskOn() ? (decisions ? `${decisions} waiting` : '') : unread ? `${unread} unread` : '',
    state.jobs.length ? `${state.jobs.length} job${state.jobs.length === 1 ? '' : 's'} open` : '',
  ].filter(Boolean).join(' · ');
  const warn = blocked ? '' : raidUnplanned();
  const hint = warn ? `<span class="continue__hint is-warn">${esc(warn)}</span>`
    : !blocked && waiting ? `<span class="continue__hint">${esc(waiting)}</span>` : '';
  // Work waiting (someone free, a job that fits): Continue steps back so Plan it leads (2026-11-26). Still one tap.
  const quiet = !blocked && !resting && !state.activeMission && !state.founding && workWaiting();
  return `<button class="btn ${quiet ? 'continue--quiet' : 'btn--primary'} continue ${where} ${resting && !blocked ? 'is-resting' : ''}" data-action="continue" ${blocked || resting ? 'disabled' : ''}>
      <span class="continue__label">${esc(label)}</span>${hint}
    </button>`;
}

/** Re-enable Continue once its rest is over, without a full re-render. */
export function wakeContinue() {
  if (isBlocked(state) || Date.now() < V.continueRestUntil) return;
  const btns = [...root.querySelectorAll('.continue')];
  for (const btn of btns) { btn.disabled = false; btn.classList.remove('is-resting'); }
  const shown = btns.find((b) => b.getClientRects().length);
  if (shown && document.activeElement === document.body) shown.focus({ preventScroll: true }); // focus was on it before the rest
}

/** What changed overnight: new messages, new jobs, cash moved by the day's tick. */
export function dayCueFor(before, after) {
  const known = new Set(before.inbox.map((m) => m.id));
  const knownJobs = new Set(before.jobs.map((j) => j.id));
  return {
    day: after.day,
    messages: after.inbox.filter((m) => !known.has(m.id)).length,
    jobs: after.jobs.filter((j) => !knownJobs.has(j.id)).length,
    cash: after.cash - before.cash,
  };
}

/** The send-off card (2026-11-04): the crew's faces leave, a stamp says where and until when, Joss says a line. CSS plays it once and it fades; tap to dismiss. */
function renderSendOff(c) {
  const ops = c.crewIds.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
  const line = fillLine(pickLine(PARTNER.sendOff, `${c.jobId}-send`), { job: c.name });
  return `<div class="sendoff" role="status" data-action="sendoff-close">
      <div class="sendoff__faces">${ops.map((op, i) => `<span class="sendoff__face" style="--i:${i}">${face(op)}</span>`).join('')}</div>
      <p class="sendoff__stamp">Out · ${esc(c.name)} · back ${esc(calendar(c.returnDay).weekday)}</p>
      <p class="sendoff__line">${esc(line)}</p>
    </div>`;
}

function renderDayCue(cue) {
  const plural = (n, word) => `${n} new ${word}${n === 1 ? '' : 's'}`;
  const parts = [
    cue.messages ? plural(cue.messages, 'message') : '',
    cue.jobs ? plural(cue.jobs, 'job') : '',
    cue.cash ? `cash ${cue.cash < 0 ? '▼' : '▲'}${money(Math.abs(cue.cash))}` : '',
  ].filter(Boolean);
  return `<div class="daycue" role="status">
      <strong>${esc(calendar(cue.day).weekday)} · Day ${cue.day}</strong>
      <span>${esc(parts.length ? parts.join(' · ') : 'A quiet day.')}</span>
    </div>`;
}

// While the founders are being picked there's nothing to see on Crew, Jobs, City or Tong: those tabs are
// off, Today shows the pick, and Save stays open so another slot can still be loaded.
export const FOUNDING_TABS = ['inbox', 'settings']; // the tab bar has no Save button now: ☰ in the top bar is the way to 'settings'

/** A tab button. `badge` ({ count, word }) is only for the tabs that own a count (layout rule 8: Today and Jobs). */
function navButton(id, label, badge = null) {
  const off = state.founding && !FOUNDING_TABS.includes(id);
  const on = state.founding ? id === (V.screen === 'settings' ? 'settings' : 'inbox') : tabOf(V.screen) === id;
  const pill = badge?.count && !off ? ` <span class="pill ${id === 'inbox' || id === 'crew' ? 'pill--new' : ''}" aria-label="${badge.count} ${badge.word}">${badge.count}</span>` : '';
  return `<button class="nav__btn ${on ? 'is-active' : ''}" data-action="nav" data-id="${id}" ${off ? 'disabled' : ''}><span class="nav__ico">${navGlyph(id)}</span><span class="nav__lbl">${esc(label)}</span>${pill}</button>`;
}

/** The Inbox tab exists from the sidebar's width up; below it Today's own list and reader are the inbox. */
/**
 * The top bar's right end lines up with the page's (W1 of docs/mockups/2026-12-18-redesign-leftovers/, owner 2026-12-18). The page
 * is capped (1440px on most tabs, 1200px on some) and centred right of the rail, while the bar runs the whole window, so past about
 * 1680px Review decisions sat far right of the page. From 1200px wide the bar's right padding is the space from the page's content
 * edge to the window's edge; measured, so it follows each tab's cap and the folded rail. Below the cap it stays at the CSS 24px.
 * Also sets --bar-h, the bar's height, where the rail sticks (2026-12-18: a taller bar had the rail over its foot).
 */
export function fitTopbar(root) {
  const bar = root.querySelector('.topbar');
  const main = root.querySelector('main.main');
  if (!bar || !main) return;
  root.style.setProperty('--bar-h', `${bar.offsetHeight}px`); // the rail sticks just under the bar, however tall the bar is (styles.css .nav)
  bar.style.removeProperty('padding-right');
  if (typeof matchMedia !== 'function' || !matchMedia('(min-width: 1200px) and (min-height: 520.1px)').matches) return;
  const edge = main.getBoundingClientRect().right - (parseFloat(getComputedStyle(main).paddingRight) || 0);
  const gap = Math.round(document.documentElement.clientWidth - edge);
  if (gap > 24) bar.style.paddingRight = `${gap}px`;
}

const mailTab = () => typeof matchMedia === 'function' && !!matchMedia(WIDE_QUERY).matches;

function renderScreen() {
  if (state.founding && V.screen !== 'settings') return renderFounding(); // nothing else until the founders are picked
  if (V.screen === 'mail' && mailTab()) return renderMail(); // wide screens only: a phone has no Inbox tab (Today's list does it)
  if (V.screen === 'inbox' || V.screen === 'mail') return rootBack() + (dispatchOn() ? renderDispatch() : deskOn() ? renderDesk() : renderInbox());
  // A hall's page and its build screen are on their home tab (ui/nav.js HOMES): Tong › Halls.
  if (V.screen === 'tong') {
    if (V.buildView?.screen && hallIn(state, V.buildView.district) && !wideHall()) return renderHallBuild({ esc, money, cityName, backLabel: backLabel() }, state, V.buildView);
    if (V.hallPage && hallIn(state, V.hallPage)) return renderHallPage(V.hallPage);
    return rootBack() + renderTong();
  }
  if (V.screen === 'crew') return V.openRecruitId ? renderRecruit() : V.leadName ? renderLeadName(state, V.leadName, backLabel()) : V.openOperativeId ? renderOperative() : rootBack() + renderCrew();
  // Jobs: on wide screens the board stays beside the job being planned (styles.css hides it on phones).
  if (V.screen === 'jobs' && V.plan) {
    // The plan, then the job list with the plan bar under it: from 1400px wide the list and the bar
    // stand in the left column beside the plan; narrower, the list hides and the bar stays at the
    // bottom of the plan (2026-11-05). The plan comes first, so on a phone nothing moves.
    const body = renderPlan();
    if (!V.plan) return body; // the job has gone: renderPlan showed the board
    // The setup takes the whole width (2026-12-01): approach, squad and what they'll meet side by side, the call in the left column.
    if (V.plan.step === 'setup') return `<div class="jobsplit jobsplit--setup"><div class="jobsplit__plan">${body}</div></div>`;
    return `<div class="jobsplit"><div class="jobsplit__plan">${body}</div><div class="jobsplit__side"><div class="jobsplit__list">${renderJobs('board')}</div>${V.planBarHtml}</div></div>`;
  }
  if (V.journey && !journeyOf(V.journey)) V.journey = null; // they are home
  const road = V.screen === 'jobs' && !V.sidePlan ? roadOf(V.road) : null; if (!road) V.road = null; // home, or a page of its own again
  if (V.screen === 'jobs') return V.sidePlan ? renderSidePlan() : road ? renderJobRoad(road, jobCall(V.road)) : V.journey ? renderJourney(journeyOf(V.journey), journeyCall(V.journey)) : V.clientPage ? renderClientPage() : rootBack() + renderJobs();
  if (V.screen === 'city') return renderCity();
  if (V.screen === 'lore') return renderLore();
  if (V.screen === 'settings') return renderSettings();
  return '';
}

// --- a save that failed ---------------------------------------------------
// Saving has failed (save/save.js saveTrouble): on every screen, a job included, until a save goes through
// (drafts/BRIEF-save-failures.md; wording C, owner, 2026-11-16, draft until the owner writes it).
let drawnTrouble = null;
const troubleKey = () => JSON.stringify(saveTrouble());
function saveBanner() {
  const t = saveTrouble();
  if (!t) return '';
  const text = t.sinceDay != null
    ? `<strong>Not saved since day ${t.sinceDay}.</strong> If you close the game, you lose everything after that.`
    : '<strong>Not saved yet.</strong> If you close the game, you lose this game.';
  const open = state.activeMission ? '' : '<button class="btn" data-action="nav" data-id="settings">Open Save</button>';
  return `<div class="banner banner--danger" role="alert"><span>${text}</span>${open}</div>`;
}

// --- inbox -------------------------------------------------------------
/** Says a save in this slot was kept aside because it couldn't be opened, on every screen until it's dealt with. */
function keptBanner() {
  const kept = V.screen === 'settings' ? null : unreadableSave();
  if (!kept) return '';
  return `<div class="banner banner--danger"><span>${kept.newer ? 'Your saved game is from a newer version of the game.' : 'Your saved game couldn\'t be opened.'} It's kept safe.</span>
    <button class="btn" data-action="nav" data-id="settings">See Save</button></div>`;
}

export function backupBanner() {
  if (!backupDue(state)) return '';
  return `<div class="banner"><span>${state.lastBackupDay ? `No backup for ${state.day - state.lastBackupDay} days.` : 'You have never backed up this save.'}</span>
    <button class="btn" data-action="export">Export now</button></div>`;
}
