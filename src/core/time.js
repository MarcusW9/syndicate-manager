// Calendar and the daily tick. Pure logic: takes state, returns new state.

import { refreshContracts, tickContracts, payContracts } from './contracts.js';
import { fadeGrudges } from './gangs.js';
import { checkRaids } from './raids.js';
import { introduceHalls } from './halls.js';
import { introduceHeists, tickHeists } from './heists.js';
import { tickJobs } from './jobs.js';
import { legendTick } from './legend.js';
import { trimInbox } from './inbox.js';
import { driftTrust } from './clients.js';
import { scoutWeek } from './recruits.js';
import { refreshFreelancers } from './freelance.js';
import { ageCrew, noteVeterans } from './development.js';
import { dailyRanks } from './rank.js';
import { nextRng } from './random.js';
import { expireStatuses } from './statuses.js';
import { checkRenewal } from './renewals.js';
import { HEAT_COOL_WEEKLY, checkHeatNotice, coolHeat, hottest } from './heat.js';
import { NAMES } from '../config/names.js';
import { rollRumour } from './rumours.js';
import { moveCash, startCashDay, money } from './money.js';
import { advanceAway } from './away.js';
import { billDue, weekSummary, weekStartOf } from './week.js';
import { refreshSideBoard, returnSideTasks } from './sidetasks.js';
import { tickExpeditions, placeOpen } from './expeditions.js';
import { shipAsks } from './luckyTide.js';
import { tickNines } from './nines.js';
import { dailyTraits } from './earned.js';
import { weeklyRecord } from './record.js';
import { weeklyLoyalty } from './loyalty.js';
import { weeklyFame } from './fame.js';
import { checkRetirement } from './retirement.js';
import { weeklyFeuds, tickFeuds } from './feuds.js';
import { tickTongDuels } from './tongduel.js';
import { weeklyPoach } from './mobility.js';
import { weeklyOath } from './oath.js';
import { weeklyRivals } from './rivals.js';
import { neuralFloor } from './gear.js';
import { checkLevelUps } from './levelup.js';
import { refreshArmoury } from './looks.js';
import { homeOf, hasRoom, sleepersOf } from './halls.js';
import { ROOM_EFFECT, DORM_TIERS } from '../data/hallBuild.js';
import { brokerWeek } from './broker.js';
import { medicExtra, seatedOps } from './seats.js';
import { isAway, HURT } from './crew.js';
import { returnLastJobs, backroomWages } from './backroom.js';
import { copyState } from './copy.js';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAYS_PER_SEASON = 364; // 52 weeks

export function calendar(day) {
  const d = day - 1;
  return {
    weekday: WEEKDAYS[d % 7],
    week: Math.floor((d % DAYS_PER_SEASON) / 7) + 1,
    season: Math.floor(d / DAYS_PER_SEASON) + 1,
    isSunday: d % 7 === 6,
    isMonday: d % 7 === 0,
  };
}

/** First day of the season that `day` falls in (the window for "this season" growth). */
export const seasonStartDay = (day) => Math.floor((day - 1) / DAYS_PER_SEASON) * DAYS_PER_SEASON + 1;

/** True when a blocking message is waiting, so Continue should not tick. */
export function isBlocked(state) {
  // A new game waits for the founder pick (state.js chooseFounders).
  return Boolean(state.activeMission) || Boolean(state.founding) || state.inbox.some((m) => m.blocking && !m.resolved);
}

/** Each sleeper's dorm tier, by id (core/halls.js sleepersOf). */
function bedTiers(state) {
  const out = new Map();
  for (const hall of state.halls ?? []) {
    const tiers = new Map((hall.rooms ?? []).map((r) => [r.id, r.tier ?? 0]));
    for (const [id, ops] of sleepersOf(state, hall)) for (const op of ops) out.set(op.id, tiers.get(id) ?? 0);
  }
  return out;
}

/**
 * A fractional extra a day (Pods: a quarter more healing), paid in whole days on a fixed rhythm: on day d, the whole days
 * of rate x d not yet paid by day d - 1. No randomness; at a rate of 0.25, one day in every four.
 */
export const podDays = (rate, day) => (rate > 0 ? Math.floor(day * rate) - Math.floor((day - 1) * rate) : 0);

/** Advance one day. Returns a new state; never mutates the input. */
export function advanceDay(prev) {
  const state = copyState(prev);
  state.day += 1;
  startCashDay(state); // the top bar shows today's change against this, and what made it up (cashToday)

  const medicDays = medicExtra(state);
  const beds = bedTiers(state); // who sleeps in what (a dorm's tier: Bunks, Capsules, Pods)
  for (const op of state.crew) {
    expireStatuses(op, state.day);
    const c = op.condition;
    const home = homeOf(state, op); // their hall's rooms help while they're home (core/hallbuild.js)
    // Resting recovers; a canteen at home more, and a better dorm more again for whoever is home to sleep in it.
    const tier = isAway(state, op) ? DORM_TIERS[0] : DORM_TIERS[beds.get(op.id) ?? 0] ?? DORM_TIERS[0];
    c.fatigue = Math.max(0, c.fatigue - Math.round((hasRoom(home, 'canteen') ? ROOM_EFFECT.canteenRest : ROOM_EFFECT.baseRest) * tier.rest));
    c.neuralLoad = Math.max(neuralFloor(op), c.neuralLoad - 3); // implants keep a floor (core/gear.js)
    if (c.injuryDays > 0) {
      // The Elders' Table's Medic (core/seats.js): extra days off for anyone at home.
      const medic = isAway(state, op) ? 0 : medicDays;
      const heal = hasRoom(home, 'clinic') ? ROOM_EFFECT.clinicHeal : 1;
      c.injuryDays = Math.max(0, c.injuryDays - heal - medic - podDays(heal * tier.heal, state.day));
      // The last days of a serious wound: patched up (core/crew.js HURT), a light wound's penalties and a real risk if they are sent.
      if (['serious', 'critical'].includes(c.injury) && c.injuryDays <= HURT.window) { c.injury = 'light'; c.patched = true; }
      if (c.injuryDays === 0 && c.injury !== 'dead') {
        c.injury = 'healthy';
        // Healed on the road: the old wound can't open any more, so the job they are on carries no risk of it.
        if (c.patched) for (const j of state.awayJobs ?? []) if (j.mission.patched?.includes(op.id)) j.mission.patched = j.mission.patched.filter((id) => id !== op.id);
        delete c.patched;
      }
    }
  }

  dailyTraits(state); // scars set once a critical wound, or a third bad one, heals; idle spells end temporary traits
  returnLastJobs(state); // the back room: anyone home from their one last job takes their seat again
  checkLevelUps(state); // side tasks grow stats too, so a skill can come ready between jobs

  // Someone who was refused a raise asks again once they've cooled off.
  for (const op of state.crew) if (op.renewalAgain) checkRenewal(state, op);

  // Expire old optional messages
  state.inbox = state.inbox.filter((m) => !m.expiresDay || m.expiresDay >= state.day);
  trimInbox(state); // old news goes; anything still waiting on the player stays (core/inbox.js)

  if (calendar(state.day).isSunday) settleWeek(state);
  if (calendar(state.day).isMonday && calendar(state.day).week === 1) newSeason(state);
  if (calendar(state.day).isMonday) driftTrust(state); // clients drift back towards neutral
  if (calendar(state.day).isMonday) refreshFreelancers(state);
  if (calendar(state.day).isMonday) refreshSideBoard(state); // a fresh board of side tasks
  if (calendar(state.day).isMonday) refreshContracts(state); // this week's security posts (core/contracts.js)
  if (calendar(state.day).isMonday) refreshArmoury(state); // new rifles in the armoury
  if (calendar(state.day).isMonday) rollRumour(state);
  if (calendar(state.day).isMonday) introduceHalls(state); // a contact offers a place once we're welcome (core/halls.js)
  if (calendar(state.day).isMonday) introduceHeists(state); // a contact offers a heist once the tong is ready (core/heists.js)
  tickJobs(state); // offers expire; new work trickles in through the week
  tickHeists(state); // prep left undone is asked again; the finale goes up in its week (core/heists.js)
  legendTick(state); // a ready runner's defining job goes on the board (core/legend.js)
  if (calendar(state.day).weekday === 'Wed') scoutWeek(state);
  state.recruits = (state.recruits ?? []).filter((r) => r.expiresDay >= state.day);

  returnSideTasks(state); // side tasks whose crew is back today resolve
  tickContracts(state); // runners on a post play their day; a hit post calls in (core/contracts.js)
  tickNines(state); // whoever is exploring the Nines plays their day, and may come home (core/nines.js)
  shipAsks(state, placeOpen(state, 'luckyTide')); // once: somebody aboard the Lucky Tide asks for help (core/luckyTide.js)
  tickExpeditions(state); // crews on an expedition play their day; a deal gone wrong calls in (core/expeditions.js)
  tickFeuds(state); // someone may ask for a roof; an unanswered ask is dropped (core/feuds.js)
  tickTongDuels(state); // another tong may ask for three against three (core/tongduel.js)
  const after = advanceAway(state); // crews out take today's share; one that needs a call waits (core/away.js)
  noteVeterans(after); // whoever reached level 10 away from a main job (core/development.js)
  dailyRanks(after); // whoever grew into a higher rank away from a main job (core/rank.js)
  checkRaids(after); // a raid due today knocks (after the crews due back are home); a hot district with a hall may draw a warning (core/raids.js)
  return after;
}

/** Season turn: everyone a year older; past 40, stats start to slip. */
function newSeason(state) {
  const { season } = calendar(state.day);
  const lines = ageCrew([...state.crew, ...seatedOps(state)], nextRng(state), state.day); // the back room ages too (its head keeps growing)
  state.inbox.unshift({
    id: `season-${season}`, type: 'crew', day: state.day,
    subject: `Season ${season} begins`,
    body: 'Another year in the city. Everyone is a year older.' + (lines.length ? ' ' + lines.join(' ') : ''),
    blocking: false, read: false,
  });
}

/** What Sunday will cost: the same sum the screens show (core/week.js billDue). */
export const weeklyBill = (state) => billDue(state);

function settleWeek(state) {
  const brokered = brokerWeek(state); // the work boards' week, before the bills (core/broker.js)
  const posts = payContracts(state); // the security posts' pay, before the bills (core/contracts.js)
  const summary = weekSummary(state); // the week's jobs and money, before the bills (core/week.js)
  const { wages, total } = weeklyBill(state);
  moveCash(state, -total, 'Bills: wages and rent');

  const broke = state.cash < 0;

  weeklyRecord(state); // a week they worked counts towards their record
  weeklyLoyalty(state); // loyalty drifts with work, pay and losses (core/loyalty.js)
  weeklyFame(state); // standing slips on the bench, Elite can lapse, fame may climb (core/fame.js)
  weeklyRivals(state); // the other tongs' week, on its own key: no roll moves (core/rivals.js)
  weeklyFeuds(state); // our runners and other tongs' may have a moment off screen; hashed, no roll moves (core/feuds.js)
  weeklyOath(state); // one notice when a runner could be sworn (core/oath.js)
  weeklyPoach(state); // a rival may make an offer for a runner; unanswered offers take effect (core/mobility.js)
  checkRetirement(state); // at most one long-serving runner asks to retire; hashed, no roll moves (core/retirement.js)

  // Heat cools the same every week, job or no job (core/heat.js).
  const cooled = coolHeat(state); // every district cools the same (heat per district, save v39)
  fadeGrudges(state); // the gangs' grudges ease a little (core/gangs.js)
  const hot = hottest(state);
  const heatLine = cooled ? ` Heat cooled by ${HEAT_COOL_WEEKLY} everywhere${hot ? `; it's highest in ${NAMES.districtsInText[hot.district]}, at ${hot.heat}/10` : '; nowhere is hot'}.` : '';

  state.inbox.unshift({
    id: `week-${state.day}`,
    type: 'finance',
    day: state.day,
    subject: broke ? 'You missed payments this week' : `Week ${calendar(state.day).week}, season ${calendar(state.day).season} settled: ${summary.net >= 0 ? '+' : '−'}${money(Math.abs(summary.net))} after the bills`,
    body: `${summary.lines.join(' ')} Wages ${money(wages)}, rent ${money(state.rent)}. Paid ${money(total)}. Cash now ${money(state.cash)}.` + heatLine +
      (brokered.lines.length ? ` Work boards: ${brokered.lines.join(' ')}` : '') +
      (posts.lines.length ? ` Posts: ${posts.lines.join(' ')}` : '') +
      (broke ? ' The crew noticed. Morale will drop until you are back in the black.' : ''),
    kind: 'week', payload: { lines: summary.lines, net: summary.net, paid: total, wages, rent: state.rent, cash: state.cash, broker: brokered.lines.length ? brokered : null, posts: posts.lines.length ? posts : null },
    blocking: false,
    read: false,
  });
  state.weekStart = weekStartOf(state); // next week is measured from here

  if (broke) {
    for (const op of state.crew) op.condition.morale = Math.max(0, op.condition.morale - 10);
  }

  // Still hot after cooling: a fixer gets in touch (never a lockout; see core/heat.js).
  checkHeatNotice(state);
}
