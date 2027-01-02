// Every tap in the game: onClick finds the [data-action] under the tap and switches on it.
// The one place UI state (V) and the game state change in answer to the player.
import { takeSeat, oneLastJob, letSeatGo } from '../core/backroom.js';
import { SEATS } from '../data/backroom.js';
import { NAMES } from '../config/names.js';
import { ninesOf, sendRun, setBack, callHome, canExplore } from '../core/nines.js';
import { RUN, BACKS } from '../data/ninesRun.js';
import { contractsOf, takeContract, pullOff, toggleHelp } from '../core/contracts.js';
import { sendExpedition, pullOutExpedition, expeditionById } from '../core/expeditions.js';
import { chooseTurn } from '../core/ninesMaze.js';
import { aboard, chooseWay } from '../core/luckyTide.js';
import { answerShip } from '../core/shipPeople.js';
import { TIDES } from '../data/luckyTide.js';
import { answerMeeting } from '../core/ninesMood.js';
import { lookNow, pickLook } from './lookpreviews.js';
import { seeAgain, leaveJourney, toYard } from './journey.js';
import { seeStopAgain, leaveRoad } from './jobroad.js';
import { EXPEDITION, EXPEDITION_DISTRICTS, EXPEDITION_PLACES } from '../data/expeditions.js';
import { nextHallExpansion, expandHall, openHall, hallIn, buyPrice, buyHall, moveToHall } from '../core/halls.js';
import { raidOn, cycleRaidPost, setRaidPlan, markRaidCallSeen, payOffRaid } from '../core/raids.js';
import { HALL_SITES } from '../data/halls.js';
import { heistCard, buyStep } from '../core/heists.js';
import { pieceAt, placePost, placePiece, turnPiece, canRemove, refundOf, removePiece, buildRoom, removeRoom, canRemoveRoom, addFloor, canAddFloor, hallMap, addBeds, upgradeDorm } from '../core/hallbuild.js';
import { floorName, floorUp } from './hallinside.js';
import { PIECES, ROOMS } from '../data/hallBuild.js';
import { floorsOf } from '../core/hallrooms.js';
import { isBlocked, advanceDay } from '../core/time.js';
import { chooseFounders, createNewGame } from '../core/state.js';
import { tongNameOf, cleanTongName, tongNameProblem, setTongName } from '../core/tongname.js';
import { templateById } from '../core/jobs.js';
import { resolveDecision } from '../core/decisions.js';
import { haveWord } from '../core/feuds.js';
import { seenS } from '../core/rank.js';
import { swearIn } from '../core/oath.js';
import { money } from '../core/money.js';
import { startMission, resolvePending, runBattle, handOffFight, pullBack, sendHelp, chooseOption, resolveCritical, closeMission } from '../core/mission.js';
import { fightTap, takeOrders } from './fightorders.js';
import { fightScreenTap, takeFightChange } from './fightscreen.js';
import { withBackupRead } from './backupread.js';
import { sendOff, autoStep, watchOff, watchByDay } from '../core/autorun.js';
import { takeCall, letThemRun, takeCommand, letThemFight } from '../core/away.js';
import { assignSlot, planKit, planLeaders } from './board.js';
import { askFirst, hurtOn, slotOf } from './hurt.js';
import { startPlan, jossPicks } from './plan.js';
import { gearPlace } from './gear.js';
import { buyGear, buyOffer, itemName, sellPrice, sellGear, sellMany, equip, unequip, markSeen } from '../core/gear.js';
import { togglePause, toggleSpeed, showLatest, paceChanged, closeFinale } from './watch.js';
import { sideTaskById, sendOnSideTask } from '../core/sidetasks.js';
import { markRead } from '../core/inbox.js';
import { setPref, getPref, exportSave, getActiveSlot, loadGame, unreadableSave, setActiveSlot, listSlots, deleteSlot, restoreUnreadable, exportUnreadable, discardUnreadable, loadBackup, importSave } from '../save/save.js';
import { FOUNDERS_TO_PICK, hire, haggle, passRecruit } from '../core/recruits.js';
import { findCard, sendScout, sendWatch, signCard } from '../core/dossier.js';
import { homeOf, homeSub, rootOf } from './nav.js';
import { FOUNDING_TABS, dayCueFor, wakeContinue, setState, render } from './app.js';
import { wideHall, newBuildView } from './hallscreens.js';
import { cityName } from './shared.js';
import { inboxView } from './today.js';
import { pickForDuel, watchDuel } from './messages.js';
import { state, nav, CONTINUE_REST_MS, remember, goHome, restoreView, toRoot, viewNow, setSub, briefSeen, buzzLater, openInfo, V, WIDE_QUERY } from './view.js';
import { freshSeed } from './seed.js';
import { toggleFocus } from '../core/development.js';
import { learnSkill } from '../core/levelup.js';
import { previewSound } from './sound.js';
import { musicChanged } from './music.js';

/** A journey's own screen (ui/journey.js). */
function openJourney(id) { goHome('journey'); V.plan = null; V.sidePlan = null; V.clientPage = null; V.road = null; V.journey = id; }
/** On a journey's or a long job's own screen when it ends: their report opens in its place. */
function journeyHome(next) {
  if (V.screen !== 'jobs') return next;
  const gone = V.journey && !expeditionById(next, V.journey), done = V.road && !next.awayJobs?.some((j) => j.mission.jobId === V.road);
  if (!gone && !done) return next;
  const report = next.inbox.find((m) => (gone ? m.id.startsWith(`exp-${V.journey}-`) && m.timeline?.expedition : m.id.startsWith('report-') && m.id.endsWith(`-${V.road}`)));
  V.journey = null; V.road = null;
  if (report) { nav.clear(); V.screen = 'inbox'; V.openMessageId = report.id; V.scrollDue = 0; next.inbox = next.inbox.map((m) => (m === report ? { ...m, read: true } : m)); }
  return next;
}

// --- events ------------------------------------------------------------
export function onClick(e) {
  const t = e.target.closest('[data-action]');
  // The opened bill closes on the next tap anywhere outside it.
  const billWasOpen = V.billPop;
  if (!t || t.disabled) {
    if (billWasOpen && !e.target.closest('.billpop')) { V.billPop = false; render(); }
    return;
  }
  V.billPop = false;
  const { action, id } = t.dataset;
  // A perk on a report's loot line opens on its own tap: it doesn't count as the tap that ends the play-in.
  if (action === 'skip-report' && e.target.closest('.perk')) return;
  // On a wide screen the hall page builds in place (2026-11-09): its build view starts on the first tap.
  if (['nav', 'hall-page', 'halls-open', 'open-armoury', 'back'].includes(action)) V.hallInside = null;
  if (action.startsWith('build-') && action !== 'build-hall' && !V.buildView && V.hallPage && (wideHall() || V.hallInside || action === 'build-part')) V.buildView = { ...newBuildView(V.hallPage, V.hallInside ?? 'compound'), on: action !== 'build-part' };

  switch (action) {
    case 'hall-tab': V.hallTab = id; V.hallInside = null; V.buildView = null; break;
    // The hall page's switcher (2026-12-09): another hall of ours on the same tab, in place; Back still returns to where the page was opened from.
    case 'hall-switch': if (hallIn(state, id)) { V.hallPage = id; V.hallInside = null; V.buildView = null; } break;
    case 'hall-building': V.hallTab = 'build'; V.hallInside = id; V.buildView = null; V.roomPick = null; break;
    case 'hall-compound': V.hallInside = null; V.buildView = null; V.roomPick = null; break;
    // A building's rooms (save v117; ui/hallinside.js, core/hallbuild.js buildRoom).
    case 'room-pick': { const [part, slot] = id.split('|'); const pick = { district: V.hallPage, part, slot: slot === 'floor' ? 'floor' : Number(slot) }; V.roomPick = V.roomPick && V.roomPick.part === part && V.roomPick.slot === pick.slot ? null : pick; V.roomDue = !!V.roomPick; break; }
    case 'room-build': { const p = V.roomPick; if (!p || p.slot === 'floor') break; return setState(buildRoom(state, p.district, id, p.part, p.slot)); }
    case 'room-remove': {
      const p = V.roomPick; const r = hallIn(state, p?.district)?.rooms?.find((x) => x.id === id);
      if (!r || !canRemoveRoom(state, p.district, id).ok || !confirm(`Take out the ${PIECES[r.kind].name.toLowerCase()}? You get ${money(refundOf(r.kind))} back.`)) break;
      return setState(removeRoom(state, p.district, id));
    }
    // The button over the building does it, asked once as Expand is (2026-12-11, owner: "clicking add floor leads to another button
    // for add floor"); the new floor's left room is then picked, so the side column goes straight on to what can be built there.
    case 'floor-add': {
      const d = V.hallPage, h = hallIn(state, d);
      if (!h || !canAddFloor(state, d, id).ok) break;
      const bld = hallMap(d).parts?.find((p) => p.id === id)?.name ?? 'the building';
      if (!confirm(`Add a ${floorName(floorsOf(h, id) + floorUp(d, id)).toLowerCase()} to ${bld.replace(/^The /, 'the ')} for ${money(ROOMS.floorCost)}? You get two more rooms, and the rent stays the same.`)) break;
      const next = addFloor(state, d, id);
      if (next !== state) V.roomPick = { district: d, part: id, slot: (floorsOf(hallIn(next, d), id) - 1) * ROOMS.perFloor };
      return setState(next);
    }
    case 'beds-add': return setState(addBeds(state, id, V.roomPick?.district === id && V.roomPick.slot !== 'floor' ? V.roomPick : null)); // a new dorm in the room picked
    case 'dorm-up': { const p = V.roomPick; if (!p) break; return setState(upgradeDorm(state, p.district, id)); } // Bunks > Capsules > Pods (2026-12-10)
    case 'build-done': V.buildView = null; break;
    case 'today-layout': pickLook('today', id); V.openMessageId = null; break; // Save › Look (2026-11-24; the dispatcher 2026-11-28)
    case 'feed-go': V.feedSlide = Number(id); V.feedPaused = true; break; // the dispatcher's feed: a dot picks a slide and holds it
    case 'week-bills': V.billsOpen = !V.billsOpen; break; // Tong's bills line: a tap shows wages and rent
    case 'bill-pop': V.billPop = !billWasOpen; if (!V.billPop) V.focusNext = { action: 'bill-pop' }; break; // the top bar's date (2026-12-29)
    case 'feed-pause': V.feedPaused = !V.feedPaused; break;
    case 'report-page': V.reportPage = Number(id) === 1 ? 1 : 0; break; // a report's two pages, The crew and The numbers (2026-11-29)
    case 'desk-news-all': V.deskAllNews = !V.deskAllNews; V.newsFilter = 'all'; V.newsUnread = false; break;
    case 'news-filter': V.newsFilter = id; break; // Today's All news: one kind of update (2026-11-30)
    case 'news-unread': V.newsUnread = !V.newsUnread; break; // ...and only the unread ones, with any kind (2026-12-09)
    case 'desk-week-day': V.deskWeekDay = V.deskWeekDay === Number(id) ? null : Number(id); break;
    case 'theme': pickLook('colours', id); break;
    case 'fight-look': pickLook('fights', id); break; // Save › Look: small people on tilted tower floors (2026-12-22)
    case 'sound-mode': setPref('sound-off', id === 'off'); setPref('sound-big', id === 'big'); if (id !== 'off') previewSound(id === 'big' ? 'crit' : 'pistol'); break; // Save › Look: fight sound (2026-12-11, ui/sound.js)
    case 'music-mode': setPref('music-off', id === 'off'); setPref('music-quiet', id === 'quiet'); musicChanged(); break; // Save › Look: music (2026-12-24, ui/music.js)
    case 'nav-fold': setPref('nav-slim', !getPref('nav-slim')); break; // the desktop rail: words or icons (2026-11-30)
    case 'nav': if (state.founding && !FOUNDING_TABS.includes(id)) return; V.screen = id; nav.clear(); V.billsOpen = false; V.scrollDue = 0; V.buildView = null; V.tongsView = null; V.cityDistrict = null; V.leadName = null; V.clientPage = null; V.hallPage = null; V.openMessageId = null; V.openOperativeId = null; V.openRecruitId = null; V.gearSlot = null; V.bagPick = null; V.plan = null; V.sidePlan = null; V.journey = null; V.road = null; V.pickSlot = null; break;
    case 'continue': {
      if (isBlocked(state) || Date.now() < V.continueRestUntil) return;
      const next = advanceDay(state);
      V.dayCue = dayCueFor(state, next);
      V.continueRestUntil = Date.now() + CONTINUE_REST_MS;
      setTimeout(wakeContinue, CONTINUE_REST_MS);
      return setState(journeyHome(next));
    }
    // A district on the map: zoom onto it and open its card (2026-11-07). Tapping it again keeps it;
    // "× Whole city", Esc or the harbour zooms back out.
    case 'city-district': V.cityDistrict = id; if (raidOn(state, id)) V.raidCardDue = id; break;
    case 'city-whole': V.cityDistrict = null; break;
    // A district's page, from its card in Districts or from the pick on the map.
    case 'district-open': remember(action, id); goHome('district'); V.tongsView = null; V.cityDistrict = id; break;
    // A crew's district in the list: light it on the map (scrolled into view) and narrow the list to it.
    case 'out-open': e.preventDefault?.(); V.outOpen = V.outOpen === id ? null : id; break; // a crew out's row opens in place, one at a time (ui/outrows.js)
    case 'city-show': V.cityTab = 'map'; V.cityDistrict = V.cityDistrict === id ? null : id; V.cityMapDue = !!V.cityDistrict; break;
    // City's sub-tabs (the Book's own are 'lore-tab'): a different part of the tab, so no page stays open.
    case 'city-tab': V.cityTab = id; V.cityDistrict = null; V.tongsView = null; break;
    case 'jobs-tab': V.jobsTab = id; V.clientPage = null; V.journey = null; V.road = null; break;
    case 'lore-tab': V.loreTab = id; break;
    case 'book-filter': V.bookFilter = id; break;
    case 'book-band': { const n = Number(id); V.bookBands = (V.bookBands ?? [1]).includes(n) ? V.bookBands.filter((x) => x !== n) : [...(V.bookBands ?? [1]), n]; break; }
    case 'pyramid-open': V.pyramidOpen = Number(id); V.pyramidTableDue = true; break; // the city pyramid: open a division's table (ui/pyramid.js)
    case 'our-table': nav.clear(); goHome('tong'); V.tongsView = null; V.cityDistrict = null; V.pyramidOpen = null; break; // the Tong screen's rank: our division's table on City › Tongs (2026-12-09)
    // The Anchor's list is City's Runners tab (2026-12-15): a link to it ('book', from a name's page) changes tab, not a page.
    case 'tong-page': if (id === 'book') { nav.clear(); V.screen = 'city'; V.cityTab = 'runners'; V.tongsView = null; V.cityDistrict = null; break; } remember(action, id); goHome('tong'); V.tongsView = id; break;
    // A free name or a name in a tong: its page, a scout trip (two days away), and signing (core/dossier.js).
    case 'tong-name': remember(action, id); goHome('name'); V.tongsView = `name:${findCard(state, id)?.id ?? id}`; V.nameTab = t.dataset?.tab ?? null; break;
    case 'watch-send': { const [tongId, opId] = id.split('|'); return setState(sendWatch(state, tongId, opId)); } // E3: three days away, a read of a tong
    case 'scout-send': { const [name, opId] = id.split('|'); return setState(sendScout(state, name, opId)); }
    // A name in Crew › Leads (and from a message's name link): the name's page, opened on its Deal (ui/tongs.js namePage).
    case 'lead-name': remember(action, id); goHome('leadName'); V.leadName = findCard(state, id)?.id ?? id; V.nameTab = t.dataset?.tab ?? null; V.openRecruitId = null; V.openOperativeId = null; break;
    case 'name-tab': V.nameTab = id; break; // a name's page: Overview · Deal · Career (2026-12-16)
    case 'sign-name': { // signed: their page is gone, so go back to where it was opened from (past any page of theirs)
      const next = signCard(state, id);
      if (next !== state) {
        let view;
        const cid = findCard(state, id)?.id ?? id;
        while ((view = nav.pop()) && (view.leadName === cid || view.tongsView === `name:${cid}`)) { /* their own pages are gone */ }
        if (view) { restoreView(view); V.scrollDue = view.scrollY; } else { V.leadName = null; toRoot(); }
      }
      return setState(next);
    }
    case 'ops-district': // a shortcut to the district's page (the heat chip, a Book link)
      if (!(V.screen === homeOf('district') && V.cityTab === homeSub('district') && V.cityDistrict === id)) remember(action, id);
      goHome('district'); V.tongsView = null; V.cityDistrict = id; break;
    // A client's page (Jobs › Clients), from its row or from a job's plan: the same page from anywhere.
    case 'client-open': remember(action, id); goHome('client'); V.clientPage = id; V.plan = null; V.sidePlan = null; break;
    case 'read-message': // from City › Map's Tonight list
    case 'open-message': {
      // Wide screens show the list beside the message, so reading the next one must not jump to the top
      // (playtest, 2026-11-09). Narrow ones swap the list for the message, which does start at the top.
      if (V.screen === 'mail') { // read in the Inbox tab: a selection, no Back stack (the list is the way round)
        V.openMessageId = id; V.reportPage = 0;
        const m = state.inbox.find((x) => x.id === id);
        if (m?.type === 'report' && !m.read && m.timeline?.orders) V.playReportId = id;
        if (m?.type === 'report' && !m.read) V.lootRevealId = id;
        if (m && !m.read) return setState(markRead(state, id));
        break;
      }
      const sideBySide = V.screen === homeOf('message') && !!window.matchMedia?.(WIDE_QUERY).matches;
      // Another message while one is already open beside the list replaces it: Back and ✕ go to where you were before the
      // first, not through every message read (owner, 2026-11-28: "after clicking on many of them in a row it doesn't close").
      if (!(V.screen === homeOf('message') && V.openMessageId)) remember(action, id);
      if (sideBySide) V.scrollDue = null;
      V.screen = homeOf('message');
      V.openMessageId = id;
      V.reportPage = 0;
      const msg = state.inbox.find((m) => m.id === id);
      // A hands-off report you haven't read plays out once: you didn't watch that job.
      if (msg?.type === 'report' && !msg.read && msg.timeline?.orders) V.playReportId = id;
      if (msg?.type === 'report' && !msg.read) V.lootRevealId = id;
      if (msg && !msg.read) return setState(markRead(state, id));
      break;
    }
    // The reader's ‹ › (2026-11-12): the next or previous message in the list as shown, without going back to it.
    case 'msg-step': {
      const { shown } = inboxView();
      const m = shown[shown.findIndex((x) => x.id === V.openMessageId) + Number(id)];
      if (!m) return;
      V.openMessageId = m.id;
      V.reportPage = 0;
      V.scrollDue = null;
      if (m.type === 'report' && !m.read && m.timeline?.orders) V.playReportId = m.id;
      if (m.type === 'report' && !m.read) V.lootRevealId = m.id;
      if (!m.read) return setState(markRead(state, m.id));
      break;
    }
    // Back puts the view you came from back (ui/nav.js): its tab, page, filters, plan and scroll. With nothing to
    // go back to (a direct link, a fresh load) it opens the root of the page's home tab. The game is never rewound.
    // ✕ on an open message closes it (2026-11-28): back past any view that was itself a message on this screen.
    case 'msg-close': {
      let view = nav.pop();
      while (view && view.openMessageId && view.screen === V.screen) view = nav.pop();
      if (view) { restoreView(view); V.focusNext = view.via; V.scrollDue = view.scrollY; } else { toRoot(); V.openMessageId = null; }
      break;
    }
    case 'back': {
      const view = nav.pop();
      if (view) { restoreView(view); V.focusNext = view.via; V.scrollDue = view.scrollY; } else toRoot();
      break;
    }
    case 'decide': {
      const trip = t.dataset.option === 'auto' && state.inbox.find((m) => m.id === id && m.kind === 'expedition')?.payload.expeditionId, next = resolveDecision(state, id, t.dataset.option);
      if (trip && toYard(state, next, trip)) { // the big fight in the Nines plays on the journey's page, wherever it was answered
        if (V.screen !== 'jobs' || V.journey !== trip) { remember(action, id); leaveJourney(); openJourney(trip); }
        V.scrollDue = 0; return setState(next);
      }
      setState(journeyHome(next)); return watchDuel(id); // a fight on a roof plays at once (ui/roofduel.js); nothing for any other message
    }
    case 'journey-report': return setState(journeyHome({ ...state })); // beaten in the Nines, and seen: what came of it
    case 'duel-watch': return watchDuel(id);
    case 'duel-pick': pickForDuel(id); break; // who goes to a duel between tongs
    case 'feud-word': return setState(haveWord(state, id)); // Career: our runner drops it with another tong's (core/feuds.js)
    case 'swear-in': return setState(swearIn(state, id));
    // A crew member's name in a message: open their page, remembering the message to come back to.
    case 'piece-tip': V.pieceTip = V.pieceTip === id ? null : id; break;
    case 'focus': return setState(toggleFocus(state, V.openOperativeId, id));
    case 'learn': { const [slot, skill] = id.split('|'); V.skillOpen = null; return setState(learnSkill(state, V.openOperativeId, slot, skill)); }
    case 'skill-term': V.skillTerm = V.skillTerm !== id ? id : id.startsWith('roof|') ? 'roof|' : null; break; // 'roof|': closed, but the list it stands in stays unfolded (ui/messages.js roofRule)
    case 'skill-open': V.skillOpen = V.skillOpen === id ? null : id; V.skillTerm = null; break;
    case 'partners-all': V.partnersAll = V.partnersAll === id ? null : id; break;
    case 'trait-tip': V.traitTip = V.traitTip === id ? null : id; break;
    case 'op-history': V.historyAll = V.historyAll === id ? null : id; break;
    case 'traits-all': V.traitsAll = V.traitsAll === id ? null : id; V.traitTip = null; break;
    // A runner's name or face anywhere (a message, a job board strip, a hall, a district card): their page, on Crew.
    case 'armoury-tab': V.armouryTab = id; V.stashOpen = null; V.sellPick = null; break;
    // Sell mode (option C, 2026-11-22): tick several stash items and sell them in one go.
    case 'sell-mode': V.sellPick = V.sellPick ? null : []; V.stashOpen = null; break;
    case 'sell-tick': if (V.sellPick) V.sellPick = V.sellPick.includes(id) ? V.sellPick.filter((x) => x !== id) : [...V.sellPick, id]; break;
    case 'sell-picked': {
      const items = (state.stash ?? []).filter((i) => (V.sellPick ?? []).includes(i.uid));
      if (!items.length) break;
      const total = items.reduce((n, i) => n + sellPrice(i), 0);
      if (!confirm(`Sell ${items.length === 1 ? `the ${items[0].name ?? itemName(items[0]).toLowerCase()}` : `${items.length} pieces`} for ${money(total)}?`)) break;
      const uids = items.map((i) => i.uid);
      V.sellPick = null;
      return setState(sellMany(state, uids));
    }
    case 'stash-open': V.stashOpen = id; return setState(markSeen(state, [id])); // opened: no more NEW tag (2026-11-24)
    case 'gear-seen': return setState(markSeen(state)); // Today's "New in the stash" dismissed
    case 'stash-close': V.focusNext = { action: 'stash-open', id: V.stashOpen }; V.stashOpen = null; break;
    case 'stash-give': { const [uid, opId] = id.split('|'); V.stashOpen = null; return setState(equip(state, uid, opId, null)); }
    case 'rank-why': V.rankOpen = id; break;
    case 'rank-close': V.rankOpen = null; break;
    case 'level-why': V.levelOpen = id; break;
    case 'level-close': V.levelOpen = null; break;
    case 'fame-why': V.fameOpen = id; break;
    case 'fame-close': V.fameOpen = null; break;
    case 'op-record': V.recordOpen = V.recordOpen === id ? null : id; break;
    case 's-seen': return setState(seenS(state, id));
    case 'op-cond': V.opTab = 'overview'; V.condDue = true; break; // the strip under a runner's header: down to their condition
    case 'op-tab': V.opTab = id; V.gearSlot = null; V.bagPick = null; break;
    // A roster row opens the runner's page (2026-12-12: the side card it used to pick first is gone).
    case 'crew-pick': case 'open-op': case 'op-link': remember(action, id); goHome('runner'); if (t.dataset.tab) V.opTab = t.dataset.tab; V.gearSlot = null; V.gearFor = null; V.openRecruitId = null; V.leadName = null; V.openOperativeId = id; V.bagPick = null; break;
    // Gear (ui/gear.js, core/gear.js): the armoury, and a runner's slots.
    // The Armoury is a sub-tab of Tong; the squad board's link to it keeps the plan (Back returns to it).
    case 'open-armoury': remember(action, id); goHome('armoury'); if (t.dataset.tab) V.armouryTab = t.dataset.tab; V.hallPage = null; V.buildView = null; V.openOperativeId = null; V.openRecruitId = null; V.gearSlot = null; break;
    case 'spoils-open': remember(action, id); goHome('armoury'); V.armouryTab = 'stash'; V.hallPage = null; V.buildView = null; V.openOperativeId = null; V.openRecruitId = null; V.gearSlot = null; V.stashOpen = id; return setState(markSeen(state, [id])); // the report's loot, tapped: its stash sheet (2026-12-03)
    case 'tong-tab': V.tongTab = id; break;
    case 'crew-tab': V.crewTab = id; break;
    case 'needs-page': V.needsPage = Math.max(0, (V.needsPage ?? 0) + Number(id)); V.focusNext = { action: 'needs-page', id }; break;
    case 'crew-filter': V.crewFilter = id; V.focusNext = { action: 'crew-filter', id }; break;
    case 'look-open': V.lookOpen = { kind: id, id: lookNow(id), still: false }; V.focusNext = { action: 'look-show', id: V.lookOpen.id }; break; // Save › Look's bigger pictures (ui/lookpreviews.js)
    case 'look-show': if (V.lookOpen) V.lookOpen = { ...V.lookOpen, id, still: true }; break;
    case 'look-close': V.focusNext = { action: 'look-open', id: V.lookOpen?.kind }; V.lookOpen = null; break;
    case 'look-use': { const kind = V.lookOpen?.kind; if (!kind) break; pickLook(kind, id); if (kind === 'today') V.openMessageId = null; V.lookOpen = null; V.focusNext = { action: 'look-open', id: kind }; break; }
    case 'cash-today': V.cashOpen = !V.cashOpen; if (!V.cashOpen) V.focusNext = { action: 'cash-today' }; break;
    case 'scout-key': V.scoutKeyOpen = true; break;
    case 'close-scout-key': V.scoutKeyOpen = false; break;
    case 'close-cash': V.cashOpen = false; V.focusNext = { action: 'cash-today' }; break;
    case 'stat-detail': V.statDetail = !V.statDetail; V.focusNext = { action: 'stat-detail' }; break;
    case 'stat-tip': V.statTip = V.statTip === id ? null : id; V.focusNext = { action: 'stat-tip', id }; break;
    // Shortcuts to a sub-tab's home from another page (a link, not a tab choice: Back returns).
    case 'halls-open': remember(action, id); goHome('hall'); V.hallPage = null; V.buildView = null; break;
    case 'roster-open': remember(action, id); goHome('runner'); V.crewFilter = 'all'; V.openRecruitId = null; V.openOperativeId = null; V.leadName = null; break; // Tong › How we stand: everyone (2026-12-28)
    case 'leads-open': remember(action, id); goHome('recruit'); V.openRecruitId = null; V.openOperativeId = null; break;
    case 'book': remember(action, id); V.screen = 'lore'; break;
    // A shortcut to a tab's home from a card elsewhere ("tab:sub"), e.g. Today's crews-out line → City › Map. A link, not a tab choice: Back returns.
    case 'goto': {
      remember(action, id);
      const [tab, sub] = id.split(':');
      restoreView({ ...rootOf({ ...viewNow(), screen: tab }), screen: tab });
      if (sub) setSub(tab, sub);
      break;
    }
    case 'buy': return setState(buyGear(state, id, t.dataset.tier || 'standard'));
    case 'buy-offer': return setState(buyOffer(state, id));
    case 'sell': {
      const item = (state.stash ?? []).find((i) => i.uid === id);
      if (item && confirm(`Sell the ${item.name ?? itemName(item).toLowerCase()} for ${money(sellPrice(item))}?`)) { V.stashOpen = null; return setState(sellGear(state, id)); }
      break;
    }
    case 'gear-slot': V.gearSlot = id; break;
    case 'board-gear-add': V.gearFor = id; V.gearSlot = 'add'; break;
    case 'board-gear': V.gearFor = id; V.gearSlot = `item:${t.dataset.uid}`; break;
    case 'close-gear': V.focusNext = V.gearFor ? null : { action: 'gear-slot', id: V.gearSlot }; V.gearSlot = null; V.gearFor = null; break;
    case 'equip': {
      // Into the place the sheet was opened for (core/gear.js equip): a socket, or a cell in the bag.
      const place = gearPlace(V.gearSlot);
      const target = place.kind === 'implant' ? { socket: place.socket } : place.kind === 'bag' ? { x: place.x, y: place.y } : null;
      V.focusNext = place.kind === 'bag' || place.kind === 'add' ? null : { action: 'gear-slot', id: V.gearSlot }; V.gearSlot = null;
      const who = V.gearFor ?? V.openOperativeId; V.gearFor = null;
      return setState(equip(state, id, who, target));
    }
    case 'unequip': V.focusNext = { action: 'gear-slot', id: V.gearSlot }; V.gearSlot = null; const who = V.gearFor ?? V.openOperativeId; V.gearFor = null; return setState(unequip(state, who, id));
    // The bag (the carry grid, 2026-11-06): tap an item to pick it up; a free cell moves it there,
    // or, with nothing picked up, opens what fits there.
    case 'bag-pick': V.bagPick = V.bagPick === id ? null : id; break;
    case 'bag-cell': {
      if (V.bagPick) { const [x, y] = id.split(',').map(Number); const uid = V.bagPick; V.bagPick = null; return setState(equip(state, uid, V.openOperativeId, { x, y })); }
      V.gearSlot = `bag:${id}`;
      break;
    }
    case 'bag-off': { const uid = V.bagPick; V.bagPick = null; return setState(unequip(state, V.openOperativeId, uid)); }
    case 'open-recruit': remember(action, id); goHome('recruit'); V.openRecruitId = id; break;
    case 'founder-toggle':
      if (V.founderPick.includes(id)) V.founderPick = V.founderPick.filter((x) => x !== id);
      else if (V.founderPick.length < FOUNDERS_TO_PICK) V.founderPick = [...V.founderPick, id];
      V.focusNext = { action, id };
      break;
    case 'found-crew': {
      const typed = cleanTongName(V.foundingTongName);
      const problem = typed ? tongNameProblem(state, typed) : null;
      if (problem) { alert(problem); break; }
      const next = chooseFounders(state, V.founderPick, typed || undefined);
      if (next === state) return;
      V.foundingTongName = '';
      V.founderPick = []; nav.clear(); V.screen = 'inbox';
      return setState(next);
    }
    case 'tong-rename': V.tongNaming = tongNameOf(state); break;
    case 'tong-name-cancel': V.tongNaming = null; V.focusNext = { action: 'tong-rename', id: undefined }; break;
    case 'tong-name-save': {
      const problem = tongNameProblem(state, V.tongNaming);
      if (problem) { alert(problem); break; }
      const next = setTongName(state, V.tongNaming);
      V.tongNaming = null;
      return setState(next);
    }
    case 'hire': V.openRecruitId = null; return setState(hire(state, id));
    case 'haggle': return setState(haggle(state, id));
    case 'pass': V.openRecruitId = null; return setState(passRecruit(state, id));
    case 'expand-hall': { // halls (core/halls.js)
      const x = nextHallExpansion(state, id);
      if (x && confirm(`${x.partName ? `Take ${x.partName.replace(/^The /, 'the ')} for the ${cityName(id).replace(/^The /, '')} hall` : `Expand the ${cityName(id).replace(/^The /, '')} hall`} for ${money(x.cost)}? +${x.beds} beds; ${x.rentIncrease ? `its rent goes up by ${money(x.rentIncrease)} a week` : 'no rent'}.`)) {
        if (V.buildView) V.buildView = { ...V.buildView, part: null };
        return setState(expandHall(state, id));
      }
      break;
    }
    case 'open-hall': {
      const site = HALL_SITES[id];
      if (confirm(`Open a hall in ${cityName(id)}: ${site.place}? ${money(site.deposit)} down, ${site.beds} beds, ${money(site.rent)} a week.`)) return setState(openHall(state, id));
      break;
    }
    // Building up a hall (ui/hallbuild.js, core/hallbuild.js).
    // A hall's page opens on its home tab whichever tab the link was on (ui/nav.js HOMES).
    case 'hall-page': remember(action, id); goHome('hall'); V.hallTab = t.dataset?.tab ?? 'overview'; V.hallPage = id; V.openOperativeId = null; V.openRecruitId = null; V.buildView = null; break;
    case 'build-hall': V.hallTab = 'build'; if (wideHall()) { V.hallPage = id; V.buildView = { ...newBuildView(id, V.hallInside ?? 'compound'), on: true }; break; } remember(action, id); goHome('hallBuild'); V.hallPage = id; V.hallInside = null; V.openOperativeId = null; V.buildView = { ...newBuildView(id, 'compound'), screen: true }; break;
    case 'build-cell': {
      const [x, y] = id.split(',').map(Number);
      const hall = hallIn(state, V.buildView.district);
      const on = pieceAt(hall, x, y);
      V.buildView = on ? { ...V.buildView, cell: null, picked: on.id, part: null, keep: null } : { ...V.buildView, cell: [x, y], picked: null, part: null, keep: null };
      break;
    }
    case 'build-slot': { // a place for a post: pick it, or pick the post built there to remove it
      const built = hallIn(state, V.buildView.district)?.build?.find((b) => b.slot === id);
      V.buildView = built ? { ...V.buildView, slot: null, picked: built.id, cell: null, part: null, keep: null } : { ...V.buildView, slot: id, picked: null, cell: null, part: null, keep: null };
      break;
    }
    case 'build-part': V.hallTab = 'build'; V.roomDue = V.screen !== 'hallBuild'; V.buildView = { ...V.buildView, part: id, keep: null, cell: null, picked: null }; break;
    case 'build-keep': V.buildView = { ...V.buildView, keep: id, part: null, cell: null, picked: null }; break;
    case 'build-piece': V.buildView = { ...V.buildView, piece: id, picked: null, rot: 0 }; break;
    case 'build-tab': V.buildView = { ...V.buildView, tab: id, piece: null, slot: null, picked: null, cell: null }; break;
    case 'build-rot': V.buildView = { ...V.buildView, rot: V.buildView.rot ? 0 : 1 }; break;
    case 'build-place': {
      const { district, piece, cell, rot } = V.buildView;
      if (PIECES[piece]?.kind === 'post') { // a post goes in its slot, not on a square
        const next = placePost(state, district, piece, V.buildView.slot);
        if (next === state) break;
        V.buildView = { ...V.buildView, slot: null };
        return setState(next);
      }
      const next = placePiece(state, district, piece, cell[0], cell[1], rot);
      if (next === state) break;
      V.buildView = { ...V.buildView, cell: null };
      return setState(next);
    }
    case 'build-turn': return setState(turnPiece(state, V.buildView.district, id));
    case 'build-remove': {
      const b = hallIn(state, V.buildView.district)?.build?.find((x) => x.id === id);
      if (!b || !canRemove(state, V.buildView.district, id).ok || !confirm(`Remove the ${PIECES[b.piece].name.toLowerCase()}? You get ${money(refundOf(b.piece))} back.`)) break;
      V.buildView = { ...V.buildView, picked: null };
      return setState(removePiece(state, V.buildView.district, id));
    }
    // The Elders' Table (core/backroom.js; Tong's third sub-tab).
    case 'seat-take': { const [opId, seat] = id.split('|'); const op = state.crew.find((o) => o.id === opId); if (op && confirm(`Give ${op.handle} a seat at the ${NAMES.backOffice} as ${SEATS[seat].name}? They stop taking jobs, hand their gear to the stash and draw a quarter of their wage. They can come out for one last job.`)) return setState(takeSeat(state, opId, seat)); break; }
    case 'seat-last-job': { const op = state.backroom?.seats?.[id]; if (op && confirm(`Bring ${op.handle} back for one last job? The ${SEATS[id].name}'s seat waits for them, and does nothing until they are back.`)) return setState(oneLastJob(state, id)); break; }
    case 'seat-let-go': { const op = state.backroom?.seats?.[id]; if (op && confirm(`Let ${op.handle} go? They leave the tong for good.`)) return setState(letSeatGo(state, id)); break; }
    case 'buy-hall': { // buying a hall outright (core/halls.js)
      const price = buyPrice(state, id);
      if (price != null && confirm(`Buy the ${cityName(id).replace(/^The /, '')} hall for ${money(price)}? No more rent on it, and expanding it adds none.`)) return setState(buyHall(state, id));
      break;
    }
    case 'heist-buy': { // a prep step that went wrong, bought from a fixer (core/heists.js)
      const [hid, step] = id.split('|');
      const c = heistCard(state)?.steps.find((x) => x.id === step);
      if (c?.buy?.ok && confirm(c.fixer ? `${c.fixer.label}: ${money(c.buy.price)}. ${c.fixer.description} It counts as done: ${c.effect}.` : `Pay a fixer ${money(c.buy.price)} for this? It counts as done: ${c.effect}.`)) return setState(buyStep(state, hid, step));
      break;
    }
    case 'move-hall': { const [opId, d] = id.split('|'); return setState(moveToHall(state, opId, d)); }
    case 'open-job': { // also from Today's alerts
      // The plan starts as Joss's read from the board card, so the risk the card showed is the risk here. If the card's read
      // isn't in yet, the plan opens at once and waits for it, Go locked (ui/plan.js startPlan, 2026-12-09).
      if (!V.plan) remember(action, id); // choosing another job from the list beside a plan swaps the plan, not a new page
      goHome('plan');
      const job = state.jobs.find((j) => j.id === id);
      // The brief folds to two lines so the briefing fits the first screen (2026-12-01; was in full the first time this session, 2026-11-05).
      V.briefOpen = false; V.threatNoteOpen = false; briefSeen.add(id);
      V.readMemo = null; V.readBefore = null; // a fresh plan: nothing to compare with yet
      V.whyOpen = false; // the bar starts with one line on every job
      V.jossSig = null;
      V.plan = { jobId: id, crew: [], approach: 'stealth', orders: 'steady', callIn: 'risky', mode: 'away', watchFights: true, // call me to watch fights: on by default (owner, 2026-12-14)
        overwatch: null, kit: null, wheels: null, standby: null, leader: null, chairLeads: false, reading: null };
      if (job) startPlan(job);
      break;
    }
    // A job's two steps (2026-12-01): the briefing (Joss's plan, send at once) and the setup. The step is kept with the plan, so a
    // shortcut and Back (Plan › Armoury › Back) return to the step you were on.
    case 'plan-step': if (V.plan && !(id === 'setup' && V.plan.reading === 'job')) { V.plan.step = id === 'setup' ? 'setup' : 'brief'; V.plan.meetPop = null; } break;
    // The briefing (2026-12-23): a skill in What it tests opens its events; the team's gaps open under the risk.
    case 'plan-skill': if (V.plan) { V.plan.skillOpen = V.plan.skillOpen === id ? null : id; V.plan.meetPop = null; } break;
    case 'team-gaps': if (V.plan) V.plan.gapsOpen = !V.plan.gapsOpen; break;
    // Joss's plan, What it tests (2026-12-09): an event opens its box (ui/meetpop.js); the row again, ✕ or a tap outside closes it.
    case 'meet-pop': if (V.plan) {
      const was = V.plan.meetPop ?? null;
      V.plan.meetPop = id === 'close' || id === was ? null : id;
      V.focusNext = V.plan.meetPop == null ? (was == null ? null : { action: 'meet-pop', id: was }) : { action: 'meet-pop', id: 'close' };
    } break;
    case 'toggle-meet': V.meetHidden = !V.meetHidden; break;
    case 'client-info': V.clientOpen = !V.clientOpen; break;
    case 'plan-why': V.whyOpen = !V.whyOpen; break;
    case 'brief-more': V.briefOpen = !V.briefOpen; break;
    case 'threat-note': V.threatNoteOpen = !V.threatNoteOpen; break;
    case 'toggle-orders': V.ordersOpen = !V.ordersOpen; break;
    // A contact's direct buzz for a heist (playtest, 2026-11-07): pick up, then in or later. Both mark it read.
    case 'buzz-pickup': V.buzzStage = 'open'; break;
    case 'buzz-later': buzzLater.add(id); V.buzzStage = null; break;
    case 'buzz-in': case 'buzz-think': {
      V.buzzStage = null;
      nav.clear(); if (action === 'buzz-in') { V.screen = 'jobs'; V.plan = null; V.sidePlan = null; } else { V.screen = 'inbox'; V.openMessageId = id; }
      return setState(markRead(state, id));
    }
    case 'choice-pick': V.choicePick = V.choicePick === id ? `${id.split('|')[0]}|` : id; break; // light a decision's row; its button does the choice (ui/choicecard.js)
    case 'mail-filter': V.mailFilter = id; break; // the Inbox tab's chip (2026-12-16)
    case 'inbox-filter': V.inboxUnread = id === 'unread'; break;
    case 'joss-fold': V.jossFoldedDay = V.jossFoldedDay === state.day ? null : state.day; break;
    case 'next-up': V.upcomingDue = true; break;
    case 'fight-advice': V.fightAdviceOpen = !V.fightAdviceOpen; break;
    case 'board-rules': V.boardRulesOpen = !V.boardRulesOpen; break;
    // The squad board (ui/board.js): tap a card, pick who goes there; anyone already placed swaps.
    case 'info': if (openInfo.has(id)) openInfo.delete(id); else openInfo.add(id); break;
    case 'pick-slot': V.pickSlot = id; break;
    // The Command strip (slice 3): who leads inside (a row of the inside crew opens under the seat), and whether the chair leads.
    case 'lead-open': V.plan.leadOpen = !V.plan.leadOpen; break;
    case 'lead-pick': V.plan.leader = id || null; V.plan.leadOpen = false; break;
    case 'chair-toggle': V.plan.chairLeads = !V.plan.chairLeads; break;
    case 'pick-sort': V.pickSort = id; break;
    case 'close-picker': V.focusNext = { action: 'pick-slot', id: V.pickSlot }; V.pickSlot = null; break;
    case 'assign': Object.assign(V.plan, assignSlot(V.plan, V.pickSlot, id || null)); V.focusNext = { action: 'pick-slot', id: V.pickSlot }; V.pickSlot = null; break;
    // A card's × on the squad board: that slot left empty, without opening the picker.
    case 'unassign': Object.assign(V.plan, assignSlot(V.plan, id, null)); V.focusNext = { action: 'pick-slot', id }; break;
    case 'joss': {
      // The smallest squad that gets the best risk for this approach (core/squad.js leanPicks); standby is the player's call.
      // Now if Joss already has them, else once his read lands off the main thread (ui/plan.js jossPicks, 2026-12-09).
      const job = state.jobs.find((j) => j.id === V.plan.jobId);
      if (job) jossPicks(job);
      break;
    }
    case 'approach': V.plan.approach = id; break;
    case 'plan-try': {
      // One of the plan bar's "Try" changes (2026-11-05), as planTries read it.
      const tr = V.planTryList[Number(id)];
      if (!tr) break;
      if (tr.kind === 'approach') V.plan.approach = tr.approach;
      else if (tr.kind === 'swap') V.plan.crew = V.plan.crew.map((x) => (x === tr.out.id ? tr.op.id : x));
      else if (tr.kind === 'add') V.plan.crew = [...V.plan.crew, tr.op.id];
      else if (tr.kind === 'overwatch') { V.plan.overwatch = tr.op.id; V.plan.kit = tr.kit; }
      else if (tr.kind === 'wheels') V.plan.wheels = tr.op.id; // the van seat: standby is the same person (planOpts)
      else if (tr.kind === 'joss') { Object.assign(V.plan, { crew: tr.picks.crew, overwatch: tr.picks.overwatch, wheels: tr.picks.wheels }); if (tr.picks.kit) V.plan.kit = tr.picks.kit; }
      V.whyOpen = false; // back to one line: the new reason, and what moved on the rows
      break;
    }
    case 'orders': if (!(id === 'committed' && hurtOn(V.plan).length)) V.plan.orders = id; break;
    // Someone on the plan is patched up (ui/hurt.js): Go back closes the question; Replace opens their slot's picker.
    case 'hurt-back': V.plan.hurtAsk = null; V.focusNext = { action: V.plan.mode === 'live' ? 'start-job' : 'send-job' }; break;
    case 'hurt-replace': V.plan.hurtAsk = null; V.plan.meetPop = null; V.pickSlot = slotOf(V.plan, id); break;
    case 'callin': V.plan.callIn = id; break;
    case 'watchfights': V.plan.watchFights = id === 'on'; break;
    case 'mode': V.plan.mode = id; break; // send them away, or watch live (DESIGN.md 2026-11-04)
    case 'kit': V.plan.kit = id; break;
    case 'open-side': if (!V.sidePlan) remember(action, id); goHome('sidePlan'); V.sidePlan = { taskId: id, crew: [] }; break;
    // Security posts (core/contracts.js, 2026-11-21): planned on the side plan's home, with slots.
    case 'open-post': if (!V.sidePlan) remember(action, id); goHome('sidePlan'); V.sidePlan = { postId: id, crew: [] }; break;
    case 'post-add': {
      const o = contractsOf(state).offers.find((x) => x.id === V.sidePlan?.postId);
      if (o && !V.sidePlan.crew.includes(id) && V.sidePlan.crew.length < o.slots) V.sidePlan.crew = [...V.sidePlan.crew, id];
      break;
    }
    case 'post-remove': if (V.sidePlan) V.sidePlan.crew = V.sidePlan.crew.filter((x) => x !== id); break;
    case 'take-post': {
      const next = takeContract(state, V.sidePlan.postId, V.sidePlan.crew);
      V.sidePlan = null;
      nav.clear();
      V.screen = 'jobs'; V.jobsTab = 'side';
      return setState(next);
    }
    // Exploring the Nines (core/nines.js, 2026-12-31): the page starts with whoever went last, if they are free.
    case 'nines-open': {
      if (!V.sidePlan) remember(action, id);
      goHome('sidePlan');
      const { last } = ninesOf(state);
      V.sidePlan = { nines: true, crew: (last?.crewIds ?? []).filter((x) => canExplore(state, state.crew.find((o) => o.id === x))), back: last?.back ?? Object.keys(BACKS)[0] };
      break;
    }
    case 'nines-add': if (V.sidePlan?.nines && !V.sidePlan.crew.includes(id) && V.sidePlan.crew.length < RUN.slots) V.sidePlan.crew = [...V.sidePlan.crew, id]; break;
    case 'nines-remove': if (V.sidePlan?.nines) V.sidePlan.crew = V.sidePlan.crew.filter((x) => x !== id); break;
    case 'nines-back': {
      if (ninesOf(state).crewIds.length) return setState(setBack(state, id));
      if (V.sidePlan?.nines && BACKS[id]) V.sidePlan.back = id;
      break;
    }
    case 'nines-send':
    case 'nines-home': {
      const next = action === 'nines-home' ? callHome(state) : sendRun(state, V.sidePlan?.crew ?? [], V.sidePlan?.back);
      if (next === state) break;
      V.sidePlan = null;
      nav.clear();
      V.scrollDue = 0; // the card at the top says what came of it
      V.screen = 'jobs'; V.jobsTab = 'side';
      return setState(next);
    }
    case 'pull-post': return setState(pullOff(state, id));
    // Expeditions (core/expeditions.js, slice 2): planned on the side plan's home too.
    case 'exp-open': if (!V.sidePlan) remember(action, id); goHome('sidePlan'); V.sidePlan = { expGoal: id, district: EXPEDITION_DISTRICTS[0], crew: [] }; break;
    case 'exp-ship': remember(action, id); goHome('sidePlan'); V.sidePlan = { expGoal: 'cash', district: EXPEDITION_PLACES.luckyTide.district, place: 'luckyTide', crew: [] }; break; // from the message aboard (core/luckyTide.js shipAsks)
    case 'exp-district': if (V.sidePlan?.expGoal && (EXPEDITION_DISTRICTS.includes(id) || EXPEDITION_PLACES[id])) { V.sidePlan.place = EXPEDITION_PLACES[id] ? id : null; V.sidePlan.district = EXPEDITION_PLACES[id]?.district ?? id; } break;
    case 'exp-tide': if (V.sidePlan?.expGoal && TIDES[id]) V.sidePlan.tide = V.sidePlan.tide === id ? null : id; break; // aboard the Lucky Tide; the same one again leaves it to them
    case 'exp-add': if (V.sidePlan?.expGoal && !V.sidePlan.crew.includes(id) && V.sidePlan.crew.length < EXPEDITION.maxCrew) V.sidePlan.crew = [...V.sidePlan.crew, id]; break;
    case 'exp-remove': if (V.sidePlan?.expGoal) V.sidePlan.crew = V.sidePlan.crew.filter((x) => x !== id); break;
    case 'exp-send': {
      const p = V.sidePlan;
      const next = sendExpedition(state, { goal: p.expGoal, district: p.district, place: p.place ?? null, tide: p.tide ?? null, crewIds: p.crew });
      if (next === state) break;
      V.sidePlan = null;
      nav.clear();
      V.screen = 'jobs'; V.jobsTab = 'expeditions';
      return setState(next);
    }
    case 'exp-pull': return setState(journeyHome(pullOutExpedition(state, id)));
    // A journey's own screen (ui/journey.js, 2026-12-25), from its row, its news or the last fight; a small fight's day plays it again.
    case 'journey-open': remember(action, id); leaveJourney(); openJourney(id); break;
    // A long job's days on the street (ui/jobroad.js, 2026-12-26), from its row; a stop's day plays it again.
    case 'road-open': remember(action, id); leaveRoad(); goHome('road'); V.plan = null; V.sidePlan = null; V.clientPage = null; V.journey = null; V.road = id; break;
    case 'road-again': seeStopAgain(...id.split('|')); V.scrollDue = 0; break;
    case 'journey-meet': { const [trip, choice] = id.split('|'); return setState((aboard(state.expeditions?.active.find((e) => e.id === trip)) ? answerShip : answerMeeting)(state, trip, choice)); } // a gang or a neighbour in the Nines (core/ninesMood.js), or whoever they meet aboard the Lucky Tide (core/shipPeople.js)
    case 'journey-turn': { const [trip, turn] = id.split('|'); return setState((aboard(state.expeditions?.active.find((e) => e.id === trip)) ? chooseWay : chooseTurn)(state, trip, turn)); } // which way at a crossing in the Nines or aboard the ship (core/ninesMaze.js, core/luckyTide.js)
    case 'journey-again': { const [trip, d] = id.split('|'); seeAgain(trip, d); V.scrollDue = 0; break; }
    case 'post-help': { const [msgId, opId] = id.split('|'); return setState(toggleHelp(state, msgId, opId)); }
    case 'toggle-side-crew': {
      const task = sideTaskById(V.sidePlan.taskId);
      if (V.sidePlan.crew.includes(id)) V.sidePlan.crew = V.sidePlan.crew.filter((x) => x !== id);
      else if (V.sidePlan.crew.length < task.crew) V.sidePlan.crew = [...V.sidePlan.crew, id];
      else V.sidePlan.crew = [...V.sidePlan.crew.slice(1), id]; // full: swap the first pick out
      break;
    }
    case 'send-side': {
      const next = sendOnSideTask(state, V.sidePlan.taskId, V.sidePlan.crew);
      V.sidePlan = null;
      nav.clear();
      V.screen = 'inbox'; // back to Today, where the day's work is (2026-11-26); crews out are followed on City › Map
      return setState(next);
    }
    case 'send-job': {
      if (V.plan?.reading) break; // nothing goes out without Joss's read (owner, 2026-12-09; the button is locked too)
      if (askFirst(V.plan, 'send-job')) { V.focusNext = { action: 'hurt-back' }; break; }
      // Hands-off: the crew leaves now; their report comes back when they do (core/autorun.js).
      const next = sendOff(state, V.plan.jobId, V.plan.crew, V.plan.approach, V.plan.orders ?? 'steady', planOpts());
      const out = (next.awayJobs ?? []).find((j) => j.mission.jobId === V.plan.jobId);
      if (out) V.sendOffCue = { jobId: V.plan.jobId, name: templateById(out.mission.templateId).name, returnDay: out.returnDay,
        crewIds: [...new Set([...out.mission.crewIds, out.mission.overwatch?.id, out.mission.wheels, out.mission.standby?.id])].filter(Boolean) };
      V.plan = null;
      nav.clear();
      V.screen = 'inbox'; // back to Today, where the day's work is (2026-11-26); crews out are followed on City › Map
      V.openMessageId = null;
      return setState(next);
    }
    case 'skip-report': break; // tapping a report as it plays shows the end at once
    case 'start-job': {
      if (V.plan?.reading) break; // as above
      if (askFirst(V.plan, 'start-job')) { V.focusNext = { action: 'hurt-back' }; break; }
      // A long job with stops is watched day by day (2026-11-24): the crew goes out and calls you to each stop.
      if (watchByDay(state, state.jobs.find((j) => j.id === V.plan.jobId))) {
        const next = watchOff(state, V.plan.jobId, V.plan.crew, V.plan.approach, V.plan.orders ?? 'steady', planOpts());
        const out = (next.awayJobs ?? []).find((j) => j.mission.jobId === V.plan.jobId);
        if (out) V.sendOffCue = { jobId: V.plan.jobId, name: templateById(out.mission.templateId).name, returnDay: out.returnDay,
          crewIds: [...new Set([...out.mission.crewIds, out.mission.overwatch?.id, out.mission.wheels, out.mission.standby?.id])].filter(Boolean) };
        V.plan = null;
        nav.clear();
        V.screen = 'inbox'; // back to Today, where the day's work is (2026-11-26); crews out are followed on City › Map
        V.openMessageId = null;
        return setState(next);
      }
      const next = startMission(state, V.plan.jobId, V.plan.crew, V.plan.approach, planOpts());
      V.plan = null;
      return setState(next);
    }
    case 'step': return withBackupRead(state, () => state, () => setState(autoStep(state))); // the next thing the crew does on its own (core/autorun.js)
    case 'watch-pause': return togglePause(state);
    case 'watch-speed': return toggleSpeed(state, id);
    case 'watch-latest': return showLatest();
    case 'pending': return setState(resolvePending(state, id));
    case 'backup-pick': V.backup = { ...(V.backup ?? {}), pick: id }; render(); return; // the backup call's pick, a draft until its key (ui/jobscreen.js renderWayOut)
    // Command fights (ui/fightorders.js): pick, target and order are the player's draft; the rest play the round.
    case 'fight-sel': case 'fight-edit': case 'fight-target': case 'fight-clear': case 'fight-order': case 'fight-pull-ask': case 'fight-pull-no': case 'fight-rules': case 'fight-more': case 'fight-log':
      fightTap(state.activeMission, action, { id, kind: t.dataset.kind, target: t.dataset.target });
      break;
    // Engine 2's screen (ui/fightscreen.js): the draft is an order or two and a risk level; Next round plays on them.
    case 'fs-panel': case 'fs-sel': case 'fs-order': case 'fs-clear': case 'fs-step': case 'fs-risk': case 'fs-pull-ask': case 'fs-pull-no':
      fightScreenTap(state.activeMission, action, { id, duty: t.dataset.duty, target: t.dataset.target });
      break;
    // The live battle view's pace (ui/fightscreen.js fightPace): Fast or Watch, a viewing preference; Resolve is fs-handoff.
    case 'fs-pace': setPref('fight-watch', id === 'watch'); render(); return paceChanged(state);
    case 'fs-next': return setState(runBattle(state, takeFightChange(state.activeMission)));
    case 'fs-handoff': return setState(runBattle(handOffFight(state), takeFightChange(state.activeMission)));
    case 'fs-pull': takeFightChange(state.activeMission); return setState(pullBack(state));
    case 'fs-help': return setState(sendHelp(state)); // a big raid's Send for help (2026-12-15); the draft orders stay for Next round
    case 'fight-go': return setState(runBattle(state, takeOrders()));
    case 'fight-auto': takeOrders(); return setState(runBattle(state, {}));
    case 'fight-hand-off': takeOrders(); return setState(runBattle(handOffFight(state), {}));
    case 'fight-pull': takeOrders(); return setState(pullBack(state));
    case 'choose': return setState(chooseOption(state, id));
    case 'critical': return setState(resolveCritical(state, id));
    case 'close-mission': {
      const trip = state.activeMission?.expedition;
      nav.clear(); V.road = null; V.screen = 'inbox';
      if (trip && expeditionById(state, trip)) { goHome('journey'); V.journey = trip; } // the big fight is won: back to the road with them
      return setState(closeMission(state));
    }
    case 'finale-close': closeFinale(); return;
    // Away crews calling in (core/away.js): take the call, then hand it back or take command.
    case 'take-call': V.openMessageId = null; return setState(takeCall(state, id));
    case 'let-fight': V.openMessageId = null; return setState(journeyHome(letThemFight(state, id))); // a fight call let go (2026-12-14): they fight it on their orders
    // A warned raid's plan, set from its card or the one-off fixer call (the call is still made at the door).
    case 'raid-post': { const [rid, slot] = id.split('|'); return setState(cycleRaidPost(state, rid, slot)); }
    case 'raid-plan': { const [rid, plan] = id.split('|'); return setState(setRaidPlan(state, rid, plan)); }
    case 'raid-call': { // the fixer call's buttons: id = "raidId|hold" | "raidId|clear" | "|later"
      const [rid, plan] = id.split('|');
      return setState(markRaidCallSeen(plan === 'later' ? state : setRaidPlan(state, rid, plan)));
    }
    // The heat chip and Today's priority line: the raid's card, on City › Map.
    case 'raid-open': remember(action, id); goHome('district'); V.tongsView = null; V.cityDistrict = id; V.raidCardDue = id;
      // Its card is the warning's own page: seen there, the warning stops waiting on Today (ui/nav.js raidWarningWaiting).
      return setState(markRead(state, state.inbox.find((m) => m.kind === 'raid-warning' && m.payload?.district === id && !m.read)?.id));
    case 'raid-pay': return setState(payOffRaid(state, id)); // pay the police off before the day (core/raids.js)
    // A raid at the door, answered from Ops: its call is a message on Today.
    case 'raid-answer': { remember(action, id); V.screen = homeOf('message'); V.openMessageId = id; return setState(markRead(state, id)); }
    case 'let-run':
      if (!V.road || V.road !== state.activeMission?.jobId) { nav.clear(); V.screen = 'city'; V.cityTab = 'map'; V.cityDistrict = null; } // else the call was taken on their own screen: back to it
      return setState(letThemRun(state));
    case 'take-command': return setState(takeCommand(state));
    case 'sendoff-close': t.remove(); return;
    case 'export':
      setState({ ...state, lastBackupDay: state.day });
      exportSave(state);
      return;
    case 'import':
      if (confirm(`Load a save file into slot ${getActiveSlot()}? The game in this slot will be replaced.`)) { V.importInput.value = ''; V.importInput.click(); } // cleared, so the same file can be picked again
      break;
    case 'slot-load': {
      const n = Number(id);
      const loaded = loadGame(n);
      if (!loaded) {
        const kept = unreadableSave(n);
        alert(`Slot ${n} could not be opened.${kept?.newer ? ' It was saved by a newer version of the game: reload the page to update.' : ''} It's kept safe on this screen.`);
        break;
      }
      setActiveSlot(n);
      nav.clear(); V.screen = 'inbox'; V.plan = null; V.openMessageId = null; V.openOperativeId = null; V.openRecruitId = null;
      return setState(loaded);
    }
    case 'slot-new': V.newGameSlot = Number(id); break;
    case 'cancel-new': V.newGameSlot = null; break;
    case 'difficulty': {
      // Every new game starts with the founder pick: three of six generated rookies (DESIGN.md, 2026-10-28).
      const slot = V.newGameSlot;
      const difficulty = id;
      const taken = !listSlots()[slot - 1].empty;
      if (taken && !confirm(`Start a new ${difficulty} game in slot ${slot}? The game in that slot will be deleted.`)) break;
      deleteSlot(slot);
      setActiveSlot(slot);
      V.newGameSlot = null;
      nav.clear(); V.screen = 'inbox'; V.plan = null; V.openMessageId = null; V.openOperativeId = null; V.openRecruitId = null;
      V.founderPick = [];
      return setState(createNewGame({ seed: freshSeed(), difficulty, startCrew: 'pick' }));
    }
    case 'slot-delete':
      if (confirm(`Delete the game in slot ${id}? This can't be undone.`)) deleteSlot(Number(id));
      break;
    // A save that couldn't be opened, kept aside by save.js (DESIGN.md, 2026-10-30).
    case 'kept-restore': {
      const n = Number(id);
      if (!confirm(`Restore the kept game into slot ${n}? Whatever is in slot ${n} now will be replaced.`)) break;
      try {
        const restored = restoreUnreadable(n);
        setActiveSlot(n);
        nav.clear(); V.screen = 'inbox'; V.plan = null; V.openMessageId = null; V.openOperativeId = null; V.openRecruitId = null;
        return setState(restored);
      } catch (err) { alert(`Could not restore it yet: ${err.message}`); }
      break;
    }
    case 'kept-export': exportUnreadable(Number(id)); break;
    case 'kept-discard':
      if (confirm(`Throw away the kept game from slot ${id}? Download it first if you might want it. This can't be undone.`)) discardUnreadable(Number(id));
      break;
    case 'restore-backup': {
      const backup = loadBackup();
      if (backup && confirm(`Go back to the automatic backup from day ${backup.day}? Everything since then will be lost.`)) {
        nav.clear(); V.screen = 'inbox';
        return setState(backup);
      }
      break;
    }
  }
  render();
}

/** The planning screen's squad options for startMission / sendOff. */
const planOpts = () => ({ overwatch: V.plan.overwatch ? { id: V.plan.overwatch, kit: planKit(V.plan, state.crew.find((o) => o.id === V.plan.overwatch)) } : null, van: V.plan.wheels ?? null, callIn: V.plan.callIn ?? 'risky', orders: V.plan.orders ?? 'steady', watchFights: V.plan.watchFights !== false,
  ...(() => { const l = planLeaders(V.plan, state.crew); return { leader: l.inside, chair: l.chair }; })() }); // the Command strip (slice 3)

export function onImportFile() {
  if (!V.importInput.files[0]) return;
  importSave(V.importInput.files[0])
    .then((loaded) => { nav.clear(); V.screen = 'inbox'; V.plan = null; setState(loaded); })
    .catch((err) => alert(`Could not load that file: ${err.message}`));
}
