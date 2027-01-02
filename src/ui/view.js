// The UI's own state (never saved): which screen and sub-tab is open, what is being planned, what to
// scroll to after the next draw. Every screen module reads and writes it as V.<name>. The game state is
// `state`, a live binding set only through setGame (called by app.js setState and mountApp).
// The Back stack's helpers (ui/nav.js) live here too, because they only touch this state.
import { FULL_VIEW } from './citymap.js';
import { CLIENTS } from '../data/clients.js';
import { createNav, rootOf, pageKind, homeOf, homeSub, placeLabel, TAB_NAMES } from './nav.js';

export let state;
export const setGame = (next) => (state = next);
export let root;
export const setRoot = (next) => (root = next);

/** The wide layout's media query (the desktop chrome): 900px and up, or a phone on its side. Keep in step with the `@media` lists in styles.css. */
export const WIDE_QUERY = '(min-width: 900px), (min-width: 640px) and (max-height: 520px)';

export const V = {
  screen: 'inbox',
  cityDistrict: null, // the district picked on the City map (the map zooms onto it), or the district page open on City › Districts
  mapView: FULL_VIEW, // where the City map was looking when last drawn ([x, y, w, h]); it eases from here to the next view
  mapTo: null, // the view the map is heading for, set while drawing it
  mapAspect: null, // the map box's width / height when last measured (ui/city.js refitCityMap); null = the map's own shape
  outOpen: null, // the crew-out row opened in place (ui/outrows.js), by its key
  cityTab: 'map', // City's sub-tab: 'map' | 'districts' | 'tongs' | 'runners' (the Anchor's list)
  loreTab: 'factions', // which Book section is showing (LORE_TABS)
  jobsTab: 'board', // Jobs' sub-tab: 'board' | 'side' | 'expeditions' | 'clients'
  nameTab: null, // a name's page tab: null (the page's first: Overview from City, Deal from Leads) | 'overview' | 'deal' | 'career' (2026-12-16)
  leadName: null, // a name opened in Crew › Leads (scouting, what it would take, Sign): a card id
  clientPage: null, // a client's page on Jobs › Clients: a client id
  roomDue: false, // on a small screen, bring the picked room (or locked building) and its details into view after drawing
  cityMapDue: false, // scroll the map into view after drawing (a crew's district picked in the list)
  pyramidTableDue: false, // under 900px the divisions sit under the table: a division picked there scrolls up to its table (2026-12-17)
  openMessageId: null,
  journey: null, // a journey's own screen on Jobs › Journeys: a trip id (ui/journey.js, 2026-12-25)
  road: null, // a long job's days on the street: its jobId (ui/jobroad.js, 2026-12-26)
  sidePlan: null, // { taskId, crew: [] } while planning a side task (Jobs tab)
  billsOpen: false, // Tong's "How we stand": the bills line opened to wages and rent
  billPop: false, // the top bar's date, tapped: Sunday's bills under it (2026-12-29)
  reportPage: 0, // the report's people block: 0 The crew, 1 The numbers (2026-11-29)
  lootRevealId: null, // a report opened for the first time: its loot drops in once (ui/gear.js spoilsCard, 2026-12-03)
  playReportId: null, // a hands-off report playing out on its first open (renderReportTimeline)
  openOperativeId: null,
  openRecruitId: null,
  tongNaming: null, // the draft while the Tong screen's name is being edited (null when it isn't)
  foundingTongName: '', // what's typed in the founder pick's name field
  tongTab: 'halls', // Tong's sub-tab: 'halls' | 'armoury' (ui/gear.js draws the Armoury) | 'office' (the Elders' Table, ui/backoffice.js)
  crewFilter: 'all', // the roster's filter: 'all' | 'ready' | 'out'
  statDetail: false, // the runner page's Stats panel: false = the glance (layout B), true = every stat with its notes (2026-11-30)
  needsPage: 0, // Roster › Leads and Wall: which page of Needs you shows, five to a page (2026-12-12)
  statTip: null, // the crew list's tapped stat box, '<opId>|<stat>' (2026-11-24)
  rankOpen: null, // whose rank is being explained (an id), opened by a tap on the letter in their header (2026-12-31)
  sShown: null, // whose S moment has played, so a redraw doesn't start it again
  condDue: false, // the next draw scrolls to the runner's condition
  scoutKeyOpen: false, // the key to our scout's letters, opened by a tap on a letter or the Book's link (2026-12-13)
  lookOpen: null, // Save › Look's bigger pictures: { kind, id, still } (ui/lookpreviews.js)
  cashOpen: false, // the top bar's change, opened into what made it up (2026-11-26)
  crewTab: 'roster', // Crew's sub-tab: 'roster' | 'leads' | 'wall'
  hallTab: 'overview', // a hall page's tab (2026-11-21): 'overview' | 'crew' | 'build'; kept across halls
  hallInside: null, // inside one building of the open hall (a part's id), or null for the compound (2026-11-09; UI only, never saved)
  roomPick: null, // the slot picked in that building (ui/hallinside.js): { district, part, slot: number | 'floor' }, or null
  buildView: null, // the hall build screen, from a hall's page (ui/hallbuild.js): { district, cell, piece, rot, picked }
  bookBands: [1], // the Anchor's list: which bands of ten are open, by their first rank (2026-12-13)
  bookFilter: 'all', // the Anchor's slate's filter: 'all' | 'ours' | 'free' | a tong id (ui/tongs.js)
  pyramidOpen: null, // City › Tongs: the division whose table shows (null: ours; ui/pyramid.js)
  tongsView: null, // City › Tongs: null (the list), a tong's id or `name:<id>` (a name's profile) (ui/tongs.js)
  hallPage: null, // a hall's own page (2026-11-07), by district: from Tong › Halls, a district page or a raid card; always on Tong
  gearSlot: null, // the place being filled on a runner's page: 'armour', 'implant:0', 'bag:2,1'
  gearFor: null, // the runner whose gear sheet is open from the planning board (else the open runner's page)
  bagPick: null, // the bag item picked up on a runner's page, to move or take off
  newGameSlot: null, // slot number while picking a difficulty
  plan: null, // { jobId, crew: [...ids], approach, orders, callIn, overwatch: id|null, kit, wheels: id|null, standby: id|null } (core/mission.js startMission)
  pickSlot: null,
  pickSort: 'fit', // the picker's sort: best fit, or one of the job's key stats (2026-11-06)
  continueRestUntil: 0,
  dayCue: null, // what the day that just started brought; shown once, on the next render
  sendOffCue: null, // the crew that just left (the send-off card); shown once, on the next render
  importInput: null, // the hidden save-file picker (see mountApp)
  focusNext: null, // { action, id }: the control to focus after the next render (going back to a list)
  choicePick: null, // 'messageId|optionId': the lit row of a decision's picture card (ui/choicecard.js; 2026-12-16)
  pieceTip: null, // 'messageId|pieceId': the build piece whose explanation is open in an offer
  sellPick: null, // the armoury's sell mode (2026-11-22): null, or the uids ticked to sell
  stashOpen: null, // the stash item whose sheet is open on Tong › Armoury › Stash (2026-11-21)
  armouryTab: 'stash', // Tong › Armoury's sub-tab (2026-11-21): 'stash' | 'carried' | 'shop'
  opTab: 'overview', // a runner's page tab (2026-11-21): 'overview' | 'skills' | 'gear' | 'career'; kept across runners
  recordOpen: null, // a runner's id: their full record is open on Career (ui/crew.js recordParts)
  levelOpen: null, // whose level is being explained (an id), opened by a tap on it in their header (2027-01-01)
  fameOpen: null, // whose reputation is being explained (an id), opened by a tap on it on Career
  historyAll: null, // a runner's id: their Career tab shows all their history, not just the newest ten (ui/crew.js careerCols)
  skillTerm: null, // 'chilled' | 'frozen': the status word tapped in an opened skill's text, whose box is open
  skillOpen: null, // 'opId|skillId': the skill row whose full text is open (one at a time)
  partnersAll: null, // id of the runner whose full partner list is shown (the row shows two and a +N chip)
  traitTip: null, // 'pageId|key': the trait chip or synergy whose card is open (one at a time)
  traitsAll: null, // a runner's id: their page shows every trait, not just the first six (ui/crew.js traitBadges)
  raidCardDue: null, // scroll to this district's raid card after the next render (heat chip, Today, the map)
  scrollDue: null, // scroll to this after the next render (Back restores where you were)
  founderPick: [], // candidate ids picked so far on a new game's first screen (renderFounding)
  clientOpen: false, // the plan's client background, shown on tap (owner, 2026-11-04: the same on every job they offer)
  planTryList: [], // the plan bar's "Try" changes as last drawn (core/squad.js planTries), applied by index
  ordersOpen: false, // the plan's How / Call me in / When they decide, folded to one line until tapped (2026-11-05)
  fightAdviceOpen: false, // Joss's build advice on the plan screen, closed to start (2026-11-17)
  boardRulesOpen: false, // the squad board's rules line, behind an i
  briefOpen: true, // the open job's brief in full, or two lines and "Read more"
  threatNoteOpen: false, // the open job's "Hotter/Quieter than usual" in words, under its Threat tag (2026-12-15)
  readMemo: null, // the plan read as last drawn: { jobId, sig, rows: Map(row key → effective risk), level }
  readBefore: null, // the read before the last change to the plan, for "was low" (2026-11-05)
  readFresh: false, // this draw is the first since the plan changed: flash what moved
  jossSig: null, // the plan as Joss picked it (on opening a job, or Joss's picks); their reason shows while it's unchanged
  whyOpen: false, // the plan bar's notes, all of them, on tap
  buzzStage: null, // the direct buzz (a heist's call): null ringing, 'open' picked up (playtest, 2026-11-07)
  inboxUnread: false, // Today's list: only unread messages (playtest, 2026-11-07)
  deskWeekDay: null, // the desk's week track: the day tapped open (2026-11-24)
  feedSlide: null, feedPaused: false, // the dispatcher's feed: the slide showing, and whether a tap has held it (2026-11-28)
  deskAllNews: false, // the desk's news log shows every day, not the last three (2026-11-24)
  mailFilter: 'all', // the Inbox tab's chip on (all, todo, crew, street, money, jobs; 2026-12-16)
  newsFilter: 'all', // the dispatcher's All news: the filter chip on (all, crew, street, money, jobs; 2026-11-30)
  newsUnread: false, // ...and the Unread only toggle, which works with any chip (2026-12-09)
  jossFoldedDay: null, // Joss's line folded to one line for this day; a new day opens it again (owner, 2026-11-11)
  upcomingDue: false, // scroll to Coming up after the next render (Today's "next up" line on a phone)
  planBarHtml: '', // the plan bar as renderPlan last drew it; the jobs screen places it (under the list on wide screens)
  meetHidden: null, // the plan's "What they might meet" read folded away; null until first shown (folded on phones)
};
export const openInfo = new Set(); // which (i) explanations are open (infoButton) // the squad-board slot being filled ('in:<n>' or 'over'), while its picker is open
// Continue rests briefly after each new day, so a double click can't skip one.
export const CONTINUE_REST_MS = 800;
export const backPlayed = new Set(); // back cards whose faces have already slid home: they play once, not on every redraw
export const nav = createNav(); // the Back stack (ui/nav.js): views to return to, never game state
export const briefSeen = new Set(); // jobs whose brief has been shown in full once this session (2026-11-05)
export const buzzLater = new Set(); // calls let ring out this session: they ring again next time

// --- navigation (ui/nav.js) --------------------------------------------
/** The view as it is now: everything Back has to put back. Plan objects are kept by reference (the plan is UI, not game state). */
export function viewNow() {
  return { armouryTab: V.armouryTab, opTab: V.opTab, hallTab: V.hallTab, screen: V.screen, openMessageId: V.openMessageId, openOperativeId: V.openOperativeId, openRecruitId: V.openRecruitId, leadName: V.leadName, nameTab: V.nameTab, tongTab: V.tongTab, crewTab: V.crewTab, jobsTab: V.jobsTab, hallPage: V.hallPage, buildView: V.buildView, tongsView: V.tongsView, cityDistrict: V.cityDistrict, cityTab: V.cityTab, loreTab: V.loreTab, clientPage: V.clientPage, inboxUnread: V.inboxUnread, plan: V.plan, sidePlan: V.sidePlan, journey: V.journey, road: V.road };
}

/** A link to a page: remember this view (and the control that was tapped) so Back can return to it. */
export function remember(action, id) {
  nav.push({ ...viewNow(), via: { action, id }, scrollY: window.scrollY ?? 0 });
  V.scrollDue = 0;
}

/** Put a remembered view back. Pages that have gone since (a lead hired, a job taken) fall back to their list. */
export function restoreView(v) {
  ({ armouryTab: V.armouryTab = 'stash', opTab: V.opTab = 'overview', hallTab: V.hallTab = 'overview', screen: V.screen, openMessageId: V.openMessageId, openOperativeId: V.openOperativeId, openRecruitId: V.openRecruitId, leadName: V.leadName, nameTab: V.nameTab, tongTab: V.tongTab, crewTab: V.crewTab, jobsTab: V.jobsTab, hallPage: V.hallPage, buildView: V.buildView, tongsView: V.tongsView, cityDistrict: V.cityDistrict, cityTab: V.cityTab, loreTab: V.loreTab, clientPage: V.clientPage, inboxUnread: V.inboxUnread, plan: V.plan, sidePlan: V.sidePlan, journey: V.journey = null, road: V.road = null } = v);
  if (V.journey && !state.expeditions?.active?.some((e) => e.id === V.journey)) V.journey = null;
  if (V.road && !state.awayJobs?.some((j) => j.mission.jobId === V.road)) V.road = null;
  if (V.openMessageId && !state.inbox.some((m) => m.id === V.openMessageId)) V.openMessageId = null;
  if (V.openOperativeId && ![...state.crew, ...state.memorial].some((o) => o.id === V.openOperativeId)) V.openOperativeId = null;
  if (V.openRecruitId && !(state.recruits ?? []).some((r) => r.id === V.openRecruitId)) V.openRecruitId = null;
  if (V.plan && !state.jobs.some((j) => j.id === V.plan.jobId)) V.plan = null;
  if (V.clientPage && !CLIENTS.some((c) => c.id === V.clientPage)) V.clientPage = null;
  V.gearSlot = null; V.gearFor = null; V.bagPick = null; V.pickSlot = null;
}

/** Back with nothing to go back to (a direct link, a fresh load): the root of the page's home tab, no page opened. */
export function toRoot() {
  restoreView(rootOf(viewNow()));
  V.scrollDue = 0;
}

/** Is Back showing on this view? On any opened page, never at a root view (a district only picked on the map is not a page: it has "Whole city"). */
export const canGoBack = () => !!pageKind(viewNow());

export function setSub(tab, sub) {
  if (tab === 'city') V.cityTab = sub; else if (tab === 'tong') V.tongTab = sub; else if (tab === 'crew') V.crewTab = sub; else if (tab === 'jobs') V.jobsTab = sub;
}

/** Open a kind of page on its home tab and sub-tab (ui/nav.js HOMES). */
export function goHome(kind) {
  V.screen = homeOf(kind);
  const sub = homeSub(kind);
  if (sub) setSub(V.screen, sub);
}

/** The Back control's words: where it will land. */
export function backLabel() {
  const top = nav.peek();
  if (top) { const l = placeLabel(top); return /^[A-Z]/.test(l) ? l : `Back to ${l}`; }
  return TAB_NAMES[homeOf(pageKind(viewNow())) ?? V.screen] ?? 'Back';
}
