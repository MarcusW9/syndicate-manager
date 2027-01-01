// Creating a new game. Pure logic: no DOM, no storage.

import { emptyBackroom } from './seats.js';
import { homeHall, syncHalls } from './halls.js';
import { weekStartOf } from './week.js';
import { STARTING_CREW, STARTING_TRUST } from '../data/operatives.js';
import { NAMES } from '../config/names.js';
import { addOffer } from './jobs.js';
import { STARTING_ROSTER_CAP, generateStartingCrew, generateFounderCandidates, recruitToOperative, FOUNDERS_TO_PICK } from './recruits.js';
import { prepareOperative } from './development.js';
import { fillStatLine } from './statline.js';
import { hashRng } from './rng.js';
import { refreshFreelancers } from './freelance.js';
import { ECONOMY } from '../data/economy.js';
import { refreshSideBoard } from './sidetasks.js';
import { refreshContracts } from './contracts.js';
import { newNines } from './nines.js';
import { newShip } from './luckyTide.js';
import { refreshArmoury } from './looks.js';
import { seedRivals } from './rivals.js';
import { newPyramid } from './pyramid.js';
import { PYRAMID } from '../data/pyramid.js';
import { cleanTongName, tongNameProblem } from './tongname.js';
import { startCashDay } from './money.js';
import { copyState } from './copy.js';
import { newFeuds } from './feuds.js';
import { foundersOath } from './oath.js';

export const SAVE_VERSION = 163;

// A rookie crew's first board: small work only.
export const FRESH_OPENING_BOARD = ['clinic', 'ledger', 'container409'];

const freshCondition = () => ({
  fatigue: 10,
  morale: 65,
  neuralLoad: 0,
  burnout: 0,
  injury: 'healthy',
  injuryDays: 0,
});

/** @returns {import('./types.js').GameState} */
/**
 * seed: the game's seed (every roll comes from it, through core/rng.js). The core never reads the clock for it: the game
 * passes ui/seed.js freshSeed(); without one a game is seed 1, the same every time (2026-11-18, the purity pass).
 * startCrew: 'pick' (what every new game uses: six generated rookie candidates in a cheap
 * first safehouse, and the player picks three with chooseFounders before day 1 starts),
 * 'fresh' (five generated rookies, one per core role: the start before 2026-10-28, kept as
 * the fixed crew most rule tests use; see generateStartingCrew and PLAN-PROGRESSION.md)
 * or 'classic' (the authored Lantern Bay Five: no longer offered in the game, kept as
 * the fixed crew the rule tests are written against).
 */
export function createNewGame({ seed = 1, difficulty = 'standard', startCrew = 'classic', pyramid = PYRAMID.live } = {}) {
  const crew = startCrew === 'fresh' || startCrew === 'pick' ? [] : STARTING_CREW.map((op) => prepareOperative({
    ...fillStatLine(structuredClone(op), hashRng(seed, 'statline', op.id)),
    condition: freshCondition(),
    trust: { ...(STARTING_TRUST[op.id] ?? {}) },
    history: [],
  }));

  const state = {
    version: SAVE_VERSION,
    seed,
    day: 1,
    cash: 8000,
    heat: 0,
    heatNoticeDay: null,
    heatWatched: false,
    heatBy: {}, // heat per district (core/heat.js); state.heat is the hottest
    rumour: null,
    reputation: 0,
    siltProgress: null,
    jobGates: false,
    weekStart: null, // where the week started (core/week.js), set below
    rent: 4000,
    difficulty,
    tongName: NAMES.defaultTong, // our tong's name (core/tongname.js, save v64)
    crew,
    stash: [], // gear bought and not on anyone (core/gear.js); a new crew starts with none
    apexFound: [], // ids of the named Apex pieces this save has found; a found piece never drops again (core/loot.js, save v68)
    inbox: [
      {
        id: 'welcome',
        type: 'crew',
        day: 1,
        subject: `Welcome to ${NAMES.city}`,
        body: '', // written below, once the crew exists
        blocking: false,
        read: false,
      },
    ],
    memorial: [],
    hall: [], // the Hall of Legends: runners who retired with a name (core/retirement.js, save v55)
    backroom: emptyBackroom(), // the back room's seats (core/backroom.js, core/seats.js; save v99)
    jobs: [],
    jobSeq: 0,
    rngCounter: 0,
    activeMission: null,
    awayJobs: [], // hands-off jobs out, finished when the crew is back (core/autorun.js)
    raidCallSeen: false, // the one-off fixer call about raids has been shown (v58, ui/app.js)
    raids: [], // raids on our halls, warned and waiting (core/raids.js; police v40, gangs v41)
    grudges: { redLanterns: 0, silverFan: 0 }, // each gang's grudge against us, 0-10 (core/gangs.js, save v41)
    sideBoard: [], sideOut: [], intel: {}, // side tasks (core/sidetasks.js)
    contracts: { offers: [], active: [], seq: 0 }, // security posts (core/contracts.js, save v84)
    expeditions: { active: [], seq: 0 }, // our own errands (core/expeditions.js, save v87)
    nines: newNines(), // who is exploring the Nines, and what they carry (core/nines.js, save v158)
    luckyTide: newShip(), // which rooms of the ship have been seen (core/luckyTide.js, save v160)
    sRanks: [], // runners who have just reached S-rank and wait for their full-screen moment (core/rank.js, save v159)
    recruits: [],
    freelancers: [],
    recruitSeq: 0,
    rosterCap: STARTING_ROSTER_CAP, // all the halls' beds (core/halls.js syncHalls)
    halls: [], // the tong's halls, one per district (core/halls.js); the home hall is set below
    hallOffers: [], // districts whose contact has offered us a place (introduceHalls)
    openings: {}, // each district's opening favour: { status, jobId, retryDay } (core/halls.js, save v43)
    rivals: null, // the other tongs (core/rivals.js, save v51); seeded below
    feuds: newFeuds(), // our runners and other tongs' runners: needle, respect, unfinished business (core/feuds.js, save v144)
    insideSeen: false, // the first fight on a tower floor the player watched has said how the dark works (core/runfight.js, save v137)
    heists: {}, // heists taken on: { status, offeredDay, finaleDay, finaleJobId, steps } (core/heists.js, save v47)
    clients: {},
    founding: null, // { candidates } while the player picks the founders (chooseFounders)
  };
  if (startCrew === 'pick') state.founding = { candidates: generateFounderCandidates(state) };
  if (startCrew === 'fresh') {
    for (const r of generateStartingCrew(state)) {
      state.crew.push(recruitToOperative(r, { condition: freshCondition(), history: ['Day 1: one of the founding crew'] }));
    }
  }
  if (startCrew === 'fresh' || startCrew === 'pick') {
    state.rent = ECONOMY.startRent;
    state.jobGates = true; // jobs unlock by reputation (core/jobs.js)
    // The welcome comes from Joss, the crew's AI partner (WORLD.md).
    state.inbox[0].body = startCrew === 'pick' ? pickWelcome() : `Five on the crew, you, me, and one damp room above a noodle shop. Rent's due Sunday. Nobody in ${NAMES.city} knows our names yet, and the board only has small work. So we take it, learn, and get noticed. I'll keep the numbers honest and wake you if anything's on fire. — ${NAMES.partner}`;
    for (const id of FRESH_OPENING_BOARD) addOffer(state, id);
    if (startCrew === 'fresh') foundersOath(state); // after the welcome (it writes inbox[0]); the pick calls it in chooseFounders
  } else {
    // The oldest hand vouches for the crew (Teo, in the classic start).
    const elder = [...state.crew].sort((a, b) => b.age - a.age)[0];
    state.inbox[0].body = `Five people, one safehouse, rent due Sunday. ${elder.handle} says the crew trusts you. Mostly. Three jobs are on the board. The courier run alone won't cover rent.`;
    // Opening board: one safe job, one mid, one dangerous (see DESIGN.md).
    for (const id of ['courier', 'data_pull', 'warehouse']) addOffer(state, id);
  }
  state.halls = [homeHall(state.rosterCap, state.rent)]; // the safehouse is the Old Town hall
  syncHalls(state);
  refreshFreelancers(state);
  refreshSideBoard(state);
  refreshContracts(state); // the first security posts (core/contracts.js)
  refreshArmoury(state);
  if (pyramid) state.pyramid = newPyramid(); // the city pyramid (core/pyramid.js): live since step 2 (2026-12-05); `pyramid: false` makes a game without it (tests)
  state.rivals = seedRivals(state); // hashRng only: no roll moves (core/rivals.js)
  startCashDay(state);
  state.weekStart = weekStartOf(state); // the Sunday summary measures from here (core/week.js)
  return state;
}

const pickWelcome = () => `Before anything else: who's in? I found six people who'd work for street wages, and the room above the noodle shop sleeps three. Pick three and we start. — ${NAMES.partner}`;

/**
 * The player's founders: FOUNDERS_TO_PICK ids from state.founding.candidates. Returns the new
 * state, or prev if the pick isn't valid. Day 1 can't start until this is done (time.js).
 */
export function chooseFounders(prev, ids, tongName) {
  const candidates = prev.founding?.candidates ?? [];
  const picked = [...new Set(ids)].map((id) => candidates.find((c) => c.id === id)).filter(Boolean);
  if (picked.length !== FOUNDERS_TO_PICK || ids.length !== FOUNDERS_TO_PICK) return prev;
  const state = copyState(prev);
  state.crew = picked.map((r) => recruitToOperative(structuredClone(r), { condition: freshCondition(), history: ['Day 1: one of the founding crew'] }));
  state.founding = null;
  foundersOath(state); // founders may be sworn from day one, for a week's wage (core/oath.js)
  if (tongName !== undefined && !tongNameProblem(state, tongName)) state.tongName = cleanTongName(tongName);
  const names = state.crew.map((o) => o.handle);
  const welcome = state.inbox.find((m) => m.id === 'welcome');
  if (welcome) welcome.body = `${names.slice(0, -1).join(', ')} and ${names.at(-1)}. Three on the crew, you, me, and one damp room above a noodle shop. Rent's due Sunday. Nobody in ${NAMES.city} knows our names yet, and the board only has small work. So we take it, learn, get noticed, and hire when we can. I'll keep the numbers honest and wake you if anything's on fire. — ${NAMES.partner}`;
  return state;
}
