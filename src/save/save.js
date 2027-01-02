// The ONLY module that touches storage. On iOS, swap the three
// storage functions below for Capacitor Preferences or Filesystem;
// nothing else in the game needs to change.
//
// Layout:
//   syndicate-active-slot          '1' | '2' | '3'
//   syndicate-slot-N               the save in slot N
//   syndicate-slot-N-backup        automatic weekly backup of slot N (not for Ironman)
//   syndicate-slot-N-backup-meta   { day, seed } of that backup, so a save can check it without parsing it
//   syndicate-slot-N-unreadable    a save in slot N that couldn't be opened, kept aside with its backup
//   syndicate-ironman-progress     { [ironmanId]: highest save counter seen }
//   syndicate-save-v1              legacy single save, moved into slot 1 on first load
//   syndicate-pref-<name>          a viewing preference ('1' or '0'): how the game looks, never part of a save

import { syncHeat } from '../core/heat.js';
import { syncHalls } from '../core/halls.js';
import { roomsFromFloor } from '../core/hallrooms.js';
import { hallMap, partAt } from '../core/hallbuild.js';
import { refreshSideBoard } from '../core/sidetasks.js';
import { SAVE_VERSION } from '../core/state.js';
import { startXp, oldVeterans } from '../core/runnerLevel.js';
import { towerFloor } from '../core/towerfloor.js';
import { NAMES } from '../config/names.js';
import { pickHabit } from '../core/houses.js';
import { TATTOO_JOBS } from '../core/marks.js';
import { seedRecord } from '../core/record.js';
import { seedMilestones } from '../core/milestones.js';
import { seedFame, fameOf } from '../core/fame.js';
import { startDivisionFor } from '../core/pyramid.js';
import { nameLook, refreshArmoury, stockShelf, partsFor } from '../core/looks.js';
import { PIECES } from '../data/hallBuild.js';
import { money } from '../core/money.js';
import { addOffer, templateById } from '../core/jobs.js';
import { STARTING_ROSTER_CAP, rollEndurance } from '../core/recruits.js';
import { prepareOperative, rollPotential, rollScoutError, scoutFor, potentialRead, promoteVeteran } from '../core/development.js';
import { nextRng } from '../core/random.js';
import { refreshFreelancers } from '../core/freelance.js';
import { GEAR, makeItem, rollPerks, carried } from '../core/gear.js';
import { specialLook } from '../core/fightmap.js';
import { FIGHT, FIGHTS } from '../data/fights.js';
import { CELLS, TIERS } from '../data/gear.js';
import { trimInbox } from '../core/inbox.js';
import { newFeuds, peopleOf, rooftopOptions } from '../core/feuds.js';
import { seatedOps } from '../core/seats.js';
import { seedRivals, offerGapFor, joinPyramid } from '../core/rivals.js';
import { chooseStars } from '../core/stars.js';
import { rankFor } from '../core/rank.js';
import { hashRng } from '../core/rng.js';
import { newNines } from '../core/nines.js';
import { newShip, shipOf } from '../core/luckyTide.js';
import { fillStatLine } from '../core/statline.js';
import { fightStage } from '../core/runfight.js';
import { hitOf, maxHp } from '../core/fight.js';
import { weaponOf } from '../core/battle.js';

// The one-item-per-slot gear of saves before v45, for the migrations written against it.
const slotLoadout = () => ({ weapon: null, armour: null, tool: null, implant: null });
const slotItem = (state, type) => makeItem(state, type, 'standard');

export const SLOT_COUNT = 3;
export const BACKUP_REMINDER_DAYS = 28;
const LEGACY_KEY = 'syndicate-save-v1';
const ACTIVE_KEY = 'syndicate-active-slot';
const IRONMAN_KEY = 'syndicate-ironman-progress';
const slotKey = (n) => `syndicate-slot-${n}`;
const backupKey = (n) => `syndicate-slot-${n}-backup`;
const unreadableKey = (n) => `syndicate-slot-${n}-unreadable`;

// --- storage backend (replace for iOS) ---------------------------------
function storageGet(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function storageSet(key, value) {
  try { localStorage.setItem(key, value); return true; } catch { return false; }
}
function storageRemove(key) {
  try { localStorage.removeItem(key); } catch { /* ignore */ }
}
// -----------------------------------------------------------------------

const readJson = (key) => {
  const raw = storageGet(key);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
};

/**
 * A viewing preference (2026-11-09: the hall art layer): how the game looks on this device, not
 * part of any save and not in the state, so no SAVE_VERSION. `fallback` when nothing is stored.
 */
export const getPref = (name, fallback = false) => { const v = storageGet(`syndicate-pref-${name}`); return v === null ? fallback : v === '1'; };
export const setPref = (name, on) => { storageSet(`syndicate-pref-${name}`, on ? '1' : '0'); };

/** Move the pre-slots single save into slot 1, once. */
function migrateLegacy() {
  const legacy = storageGet(LEGACY_KEY);
  if (legacy && !storageGet(slotKey(1))) storageSet(slotKey(1), legacy);
  if (legacy) storageRemove(LEGACY_KEY);
}

export function getActiveSlot() {
  migrateLegacy();
  const n = Number(storageGet(ACTIVE_KEY));
  return n >= 1 && n <= SLOT_COUNT ? n : 1;
}

export function setActiveSlot(n) {
  storageSet(ACTIVE_KEY, String(n));
}

/** Short description of every slot, for the Save screen. */
export function listSlots() {
  migrateLegacy();
  return Array.from({ length: SLOT_COUNT }, (_, i) => {
    const n = i + 1;
    const s = readJson(slotKey(n));
    const backup = readJson(backupKey(n));
    return {
      slot: n,
      empty: !s,
      day: s?.day ?? null,
      cash: s?.cash ?? null,
      crew: s?.crew?.length ?? null,
      difficulty: s?.difficulty ?? null,
      backupDay: backup?.day ?? null,
    };
  });
}

// --- Ironman: saves only ever move forward ------------------------------

const newIronmanId = () => `im-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;

function ironmanProgress() {
  return readJson(IRONMAN_KEY) ?? {};
}

function recordIronman(state) {
  if (state.difficulty !== 'ironman') return;
  if (!state.ironman) state.ironman = { id: newIronmanId(), seq: 0 };
  state.ironman.seq += 1;
  const progress = ironmanProgress();
  progress[state.ironman.id] = Math.max(progress[state.ironman.id] ?? 0, state.ironman.seq);
  storageSet(IRONMAN_KEY, JSON.stringify(progress));
}

/** Refuse loading an Ironman save that is older than one this browser has already seen. */
function checkIronman(state) {
  if (state.difficulty !== 'ironman' || !state.ironman) return;
  const seen = ironmanProgress()[state.ironman.id] ?? 0;
  if (state.ironman.seq < seen) {
    throw new Error('This is an older copy of an Ironman run that has already moved on. Ironman runs can\'t be rolled back.');
  }
}

// --- save / load ---------------------------------------------------------

// --- whether saving works --------------------------------------------------
// A failed write (storage full, private browsing, blocked site data) used to pass unnoticed: play went on and nothing
// was kept (review 2026-11-13, finding 1). saveGame now reports it, and the UI shows saveTrouble() as a banner on every
// screen until a save goes through (drafts/BRIEF-save-failures.md). In memory only: never part of a save.
let failing = false;
let lastSavedDay = null; // the day of the last save that was written, or that was loaded

/** Null while saving works; else { sinceDay }: the day of the last good save (null if this game was never saved). */
export function saveTrouble() {
  return failing ? { sinceDay: lastSavedDay } : null;
}

// The weekly backup's day and seed, kept beside it in a small key, so a save need not read and parse the whole backup
// (about 270,000 characters on a year-old save) to compare two numbers (review finding 7). In storage, not memory, so
// it stays right when storage changes under the game (another tab, cleared site data). A backup written before this
// key existed is read once and the key written then.
const backupMetaKey = (n) => `syndicate-slot-${n}-backup-meta`;
function backupInfo(slot) {
  const meta = readJson(backupMetaKey(slot));
  if (meta) return meta;
  const b = readJson(backupKey(slot));
  if (!b) return null;
  const info = { day: b.day, seed: b.seed };
  storageSet(backupMetaKey(slot), JSON.stringify(info));
  return info;
}

/** Save to the active slot. Also keeps the weekly backup fresh (not for Ironman). False if any write failed. */
export function saveGame(state) {
  const slot = getActiveSlot();
  recordIronman(state);
  let ok = storageSet(slotKey(slot), JSON.stringify(state));
  if (state.difficulty !== 'ironman') {
    const week = Math.floor((state.day - 1) / 7);
    const backup = backupInfo(slot);
    if (!backup || Math.floor((backup.day - 1) / 7) < week || backup.seed !== state.seed) {
      const wrote = storageSet(backupKey(slot), JSON.stringify(state));
      if (wrote) storageSet(backupMetaKey(slot), JSON.stringify({ day: state.day, seed: state.seed }));
      else storageRemove(backupMetaKey(slot)); // what is stored now is unknown: read the backup next time
      ok = ok && wrote;
    }
  }
  failing = !ok;
  if (ok) lastSavedDay = state.day;
  return ok;
}

export function loadGame(slot = getActiveSlot()) {
  const raw = storageGet(slotKey(slot));
  if (!raw) return null;
  try {
    const state = migrate(JSON.parse(raw));
    failing = false;
    lastSavedDay = state.day;
    return state;
  } catch (err) { keepUnreadable(slot, raw, err); return null; }
}

// --- unreadable saves: kept aside, never lost -----------------------------
// When a slot's save can't be opened (a newer version than this copy of the game, which can
// happen for one launch after an update while the offline copy catches up; or damaged data),
// the game starts afresh and that fresh game saves over the slot. So first the save and the
// slot's backup are copied aside here, and the Save screen offers them back (owner's report,
// 2026-10-30: a reset game).

function keepUnreadable(slot, raw, err) {
  if (readJson(unreadableKey(slot))?.raw === raw) return;
  let parsed = null;
  try { parsed = JSON.parse(raw); } catch { /* damaged: keep the text as it is */ }
  storageSet(unreadableKey(slot), JSON.stringify({
    raw,
    backupRaw: storageGet(backupKey(slot)),
    newer: typeof parsed?.version === 'number' && parsed.version > SAVE_VERSION,
    reason: err.message,
    day: typeof parsed?.day === 'number' ? parsed.day : null,
  }));
}

/** The save kept aside for a slot, or null: { day, newer, reason }. */
export function unreadableSave(slot = getActiveSlot()) {
  const kept = readJson(unreadableKey(slot));
  return kept ? { day: kept.day, newer: kept.newer, reason: kept.reason } : null;
}

/**
 * Open the kept save, put it (and its backup) back in the slot and stop keeping it aside.
 * Returns the state, or throws the same errors as loading a file (still too new, damaged,
 * an older copy of an Ironman run).
 */
export function restoreUnreadable(slot = getActiveSlot()) {
  const kept = readJson(unreadableKey(slot));
  if (!kept) throw new Error('Nothing kept for this slot');
  const state = migrate(JSON.parse(kept.raw));
  checkIronman(state);
  if (kept.backupRaw) storageSet(backupKey(slot), kept.backupRaw);
  storageRemove(backupMetaKey(slot));
  storageRemove(unreadableKey(slot));
  return state;
}

/** Download the kept save exactly as it was, so it's safe outside the browser. */
export function exportUnreadable(slot = getActiveSlot()) {
  const kept = readJson(unreadableKey(slot));
  if (!kept) return;
  const url = URL.createObjectURL(new Blob([kept.raw], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `syndicate-slot${slot}-${kept.day ? `day${kept.day}-` : ''}kept.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function discardUnreadable(slot = getActiveSlot()) {
  storageRemove(unreadableKey(slot));
}

export function deleteSlot(slot) {
  storageRemove(slotKey(slot));
  storageRemove(backupKey(slot));
  storageRemove(backupMetaKey(slot));
}

/** The automatic backup for a slot, or null. Ironman slots never have one. */
export function loadBackup(slot = getActiveSlot()) {
  const state = readJson(backupKey(slot));
  if (!state || state.difficulty === 'ironman') return null;
  try { return migrate(state); } catch { return null; }
}

/** Download the save as a file (backup against browser storage being wiped). */
export function exportSave(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `syndicate-${state.difficulty}-day${state.day}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Read a save file the player picked. Resolves to state or rejects. */
export function importSave(file) {
  return file.text().then((text) => {
    const state = migrate(JSON.parse(text));
    checkIronman(state);
    return state;
  });
}

export function backupDue(state) {
  return state.day - (state.lastBackupDay ?? 0) >= BACKUP_REMINDER_DAYS;
}

/** Save v51: the stat key driving became piloting everywhere it was stored (stats, potential, progress, growth logs, a job's key stats, a mission in play). */
function drivingToPiloting(state) {
  const walk = (v) => {
    if (Array.isArray(v)) { v.forEach((x, i) => { if (x === 'driving') v[i] = 'piloting'; else walk(x); }); return; }
    if (!v || typeof v !== 'object') return;
    for (const k of Object.keys(v)) {
      if (k === 'driving') { v.piloting = v.driving; delete v.driving; }
    }
    for (const k of Object.keys(v)) {
      if (v[k] === 'driving') v[k] = 'piloting'; else walk(v[k]);
    }
  };
  walk(state);
}

// Upgrade old save formats when SAVE_VERSION changes.
function migrate(state) {
  if (typeof state?.version !== 'number') throw new Error('Not a save file');
  if (state.version > SAVE_VERSION) throw new Error('This save is from a newer version of the game. Reload the page to update, then try again.');
  if (state.version === 1) {
    // v2 added the job board and missions.
    state.jobs = state.jobs ?? [];
    state.jobSeq = state.jobSeq ?? 0;
    state.rngCounter = state.rngCounter ?? 0;
    state.activeMission = null;
    if (!state.jobs.length) for (const id of ['courier', 'data_pull', 'warehouse']) addOffer(state, id);
    state.version = 2;
  }
  if (state.version === 2) {
    // v3 added recruiting and safehouse expansion.
    state.recruits = state.recruits ?? [];
    state.recruitSeq = state.recruitSeq ?? 0;
    state.rosterCap = state.rosterCap ?? STARTING_ROSTER_CAP;
    state.safehouseLevel = state.safehouseLevel ?? 1;
    state.version = 3;
  }
  if (state.version === 3) {
    // v4 added development: tier, hidden potential, growth progress.
    for (const op of state.crew) prepareOperative(op);
    for (const r of state.recruits) {
      const rng = nextRng(state);
      r.potential = rollPotential(rng, r.stats, r.quality, r.role);
      r.scoutError = rollScoutError(rng);
      r.scoutReport = potentialRead(r, scoutFor(state.crew, r.role)?.handle, r.name.split(' ')[0]);
    }
    state.version = 4;
  }
  if (state.version === 4) {
    // v5 added clients (trust) and job variations. Old offers have no client,
    // no variation and no twist, which the code treats as plain jobs.
    state.clients = state.clients ?? {};
    state.version = 5;
  }
  if (state.version === 5) {
    // v6 added a growth log per operative (this season's rises and declines).
    for (const op of state.crew) op.growthLog = op.growthLog ?? [];
    state.version = 6;
  }
  if (state.version === 6) {
    // v7 added freelancers: a board of guns for hire, refreshed every Monday.
    if (!state.freelancers) refreshFreelancers(state);
    state.version = 7;
  }
  if (state.version === 7) {
    // v8 added statuses and contract fields (jobs with the crew, main stat at last pay deal, last notice).
    for (const op of state.crew) prepareOperative(op);
    state.version = 8;
  }
  if (state.version === 8) {
    // v9 added renewal notices (decision messages) and op.renewalAgain after a refused raise.
    for (const op of state.crew) prepareOperative(op);
    state.version = 9;
  }
  if (state.version === 9) {
    // v10 added the heat fixer notice: when it last fired, and whether the next job starts watched.
    state.heatNoticeDay = state.heatNoticeDay ?? null;
    state.heatWatched = state.heatWatched ?? false;
    state.version = 10;
  }
  if (state.version === 10) {
    // v11 added street talk: this week's rumour ({ id, until }), rolled every Monday.
    state.rumour = state.rumour ?? null;
    state.version = 11;
  }
  if (state.version === 11) {
    // v12 added job gates for the rookie start: jobs unlock by reputation. Games started
    // before keep an open board.
    state.jobGates = state.jobGates ?? false;
    state.version = 12;
  }
  if (state.version === 12) {
    // v13 added dayStartCash: cash at the start of the day, for the top bar's daily change.
    state.dayStartCash = state.dayStartCash ?? state.cash;
    state.version = 13;
  }
  if (state.version === 13) {
    // v14 records age on memorial entries (portraits use it for grey hair). Older entries
    // have no age; their portraits draw as if under 45.
    state.version = 14;
  }
  if (state.version === 14) {
    // v15 gives new job reports a timeline ({ result, steps, outcome }) so the message reads
    // top to bottom. Older reports keep their single paragraph; the screen splits it into lines.
    state.version = 15;
  }
  if (state.version === 15) {
    // v16 records each job as events ({ kind, actor, stat, die, need, success, costs, why })
    // for the report's full log, and hands-off runs keep their standing orders. A job saved
    // mid-way starts its record now; older reports have no full log and show without one.
    if (state.activeMission) state.activeMission.events ??= [];
    state.version = 16;
  }
  if (state.version === 16) {
    // v17: hands-off jobs come back when the crew does (state.awayJobs), not the moment they're sent.
    state.awayJobs ??= [];
    state.version = 17;
  }
  if (state.version === 17) {
    // v18 added side tasks: this week's board, people out on them, and intel on districts.
    state.sideOut ??= [];
    state.intel ??= {};
    if (!state.sideBoard) refreshSideBoard(state);
    state.version = 18;
  }
  if (state.version === 18) {
    // v19 added earned traits (core/earned.js): op.earned (what they've become) and op.track
    // (hidden counters). Everyone starts with none; history from before can't be replayed.
    for (const op of state.crew) { op.earned ??= []; op.track ??= {}; }
    state.version = 19;
  }
  if (state.version === 19) {
    // v20: two crises shared the id 'collector'; The Favourite's is now collector1 and Last
    // Ticket's collector2. A job saved mid-way (played or hands-off) keeps its place.
    const renamed = { favourite: 'collector1', last_ticket: 'collector2' };
    const fix = (am) => {
      const to = am && renamed[am.templateId];
      if (!to) return;
      for (const q of am.queue ?? []) if (q.type === 'crisis' && q.id === 'collector') q.id = to;
      for (const e of am.events ?? []) if (e.crisis === 'collector') e.crisis = to;
    };
    fix(state.activeMission);
    for (const j of state.awayJobs ?? []) fix(j.mission);
    state.version = 20;
  }
  if (state.version === 20) {
    // v21: the squad run (PLAN-CORE-LOOP.md). The social approach is now con; a job saved mid-way
    // keeps today's flow (no incidents in its queue) and gets the run's new fields: a played job
    // calls the player at every crisis, as before; a hands-off job never does.
    const fix = (am, callIn) => {
      if (!am) return;
      if (am.approach === 'social') am.approach = 'con';
      am.callIn = am.callIn ?? callIn;
      am.alert = am.alert ?? 0;
      am.out = am.out ?? [];
      am.pending = am.pending ?? null;
      am.overwatch = am.overwatch ?? null;
      am.wentLoud = am.wentLoud ?? false;
    };
    fix(state.activeMission, 'every');
    for (const j of state.awayJobs ?? []) fix(j.mission, 'never');
    state.version = 21;
  }
  if (state.version === 21) {
    // v22: Wheels and standby (PLAN-CORE-LOOP.md, slice 3). A job saved mid-way had neither.
    for (const am of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)]) {
      if (!am) continue;
      am.wheels = am.wheels ?? null;
      am.standby = am.standby ?? null;
    }
    state.version = 22;
  }
  if (state.version === 22) {
    // v23: gear (PLAN-CORE-LOOP.md, slice 5). The safehouse's shared rifle and drone become two
    // items: whoever has one on overwatch in a job saved mid-way carries it; the rest go to the stash.
    state.stash = state.stash ?? [];
    for (const op of state.crew) op.gear = op.gear ?? slotLoadout();
    const kits = new Set(['rifle', 'drone']);
    for (const am of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)]) {
      const ow = am?.overwatch && state.crew.find((o) => o.id === am.overwatch.id);
      if (!ow || !GEAR[am.overwatch.kit]) continue;
      const slot = GEAR[am.overwatch.kit].slot;
      if (!ow.gear[slot]) ow.gear[slot] = slotItem(state, am.overwatch.kit);
      kits.delete(am.overwatch.kit);
    }
    for (const kit of kits) state.stash.push(slotItem(state, kit));
    state.version = 23;
  }
  if (state.version === 23) {
    // v24: inbox messages open by id, and two traits earned the same way on the same day (Crew
    // Anchor with two partners) shared one, so the second couldn't be opened. Give each its own.
    const seen = new Set();
    for (const m of state.inbox ?? []) {
      let id = m.id;
      for (let n = 2; seen.has(id); n++) id = `${m.id}-${n}`;
      m.id = id;
      seen.add(id);
      // Old Crew Anchor messages: name the partner in the subject, as new ones do.
      const partner = /crew_anchor/.test(m.id) && !/ with /.test(m.subject ?? '') ? /on jobs with ([^;]+);/.exec(m.body ?? '')?.[1] : null;
      if (partner) m.subject = `${m.subject} with ${partner}`;
    }
    state.version = 24;
  }
  if (state.version === 24) {
    // v25: a new game picks its founders before day 1 (state.js chooseFounders). Saves already
    // have their crew.
    state.founding = state.founding ?? null;
    state.version = 25;
  }
  if (state.version === 25) {
    // v26: fights (PLAN-CORE-LOOP.md, slice 6). A job keeps its fight in am.battle while one is on;
    // jobs saved before fights existed have none.
    for (const am of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)]) if (am) am.battle = am.battle ?? null;
    state.version = 26;
  }
  if (state.version === 26) {
    // v27: a loud run's first guard is always a fight (am.fought: has this run had one yet). A job
    // saved mid-way has fought if its record shows a fight.
    for (const am of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)]) {
      if (am) am.fought = am.fought ?? (am.events ?? []).some((e) => e.kind === 'battle' && e.phase === 'start');
    }
    state.version = 27;
  }
  if (state.version === 27) {
    // v28: command fights. Everyone in a fight stands in cover (cover; now: this round's, if an order
    // changed it; spot: where on the site map's spots, if the fight has any), the guards' next move is
    // rolled ahead (intents; none yet means the round rolls it), and a fight can be left to the crew (auto).
    for (const am of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)]) {
      for (const x of am?.battle ? [...am.battle.guards, ...am.battle.runners] : []) { x.cover = x.cover ?? 'half'; x.now = x.now ?? null; }
      if (am?.battle) Object.assign(am.battle, { intents: am.battle.intents ?? null, spots: am.battle.spots ?? null, auto: am.battle.auto ?? false });
      for (const x of am?.battle ? [...am.battle.guards, ...am.battle.runners] : []) x.spot = x.spot ?? null;
    }
    state.version = 28;
  }
  if (state.version === 28) {
    // v29: career marks and gun looks (brought in 2026-10-30 from the branch where they were made,
    // as its v25-v27). Career marks (core/marks.js): nobody has scars or chrome on record yet;
    // anyone who has already worked ten jobs with the crew gets the crew's mark now, with a line
    // saying so. Rifles already owned keep the look they had (gunmetal and wood, or carbon for pro)
    // and get a name; sidearms already owned become plain blued compact pistols with a name; the
    // armoury stocks its first rifles and sidearms. A sidearm may carry a rolled quirk (item.quirk);
    // none means the plain sidearm's numbers (core/gear.js sidearmStats).
    for (const op of state.crew) {
      op.marks = op.marks ?? [];
      if (!op.freelance && (op.jobsWithCrew ?? 0) >= TATTOO_JOBS && !op.marks.some((m) => m.kind === 'tattoo')) {
        op.marks.push({ kind: 'tattoo', day: state.day });
        op.history = [...(op.history ?? []), `Day ${state.day}: got the crew's mark (${TATTOO_JOBS} jobs together)`];
      }
    }
    for (const entry of state.memorial ?? []) entry.marks = entry.marks ?? [];
    const owned = [...(state.stash ?? []), ...state.crew.flatMap((op) => Object.values(op.gear ?? {}))];
    for (const item of owned.filter((i) => i?.type === 'rifle' && !i.look)) {
      item.look = { frame: 'marksman', finish: item.tier === 'pro' ? 'carbon' : 'street', engraving: null, charm: null };
      item.name = nameLook(state, `item|${item.uid}`, item.look);
    }
    for (const item of owned.filter((i) => i?.type === 'pistol' && !i.look)) {
      item.look = { frame: 'compact', finish: 'blued', mod: null, charm: null };
      item.name = nameLook(state, `item|${item.uid}`, item.look, 'pistol');
    }
    if (!state.armoury) refreshArmoury(state);
    else if (!state.armoury.offers.some((o) => o.type === 'pistol')) state.armoury.offers.push(...stockShelf(state, 'pistol'));
    state.version = 29;
  }
  if (state.version === 29) {
    // v30: runner record (core/record.js). Everyone who has worked gets one, guessed from the jobs they've
    // done (marked estimated); the memorial keeps no record for people who were lost before it began.
    for (const op of state.crew) seedRecord(op, { today: state.day });
    for (const m of state.memorial ?? []) m.record = m.record ?? null;
    state.version = 30;
  }
  if (state.version === 30) {
    // v31: milestones and highlights on the record (core/milestones.js). What a record has already
    // reached counts as earned, so an old crew doesn't get a flood of milestones on its next job.
    for (const op of state.crew) { if (op.record) delete op.record.milestones; seedMilestones(op); }
    state.version = 31;
  }
  if (state.version === 31) {
    // v32: fame and standing (core/fame.js). Everyone with a record gets standing from their jobs
    // (3 a job, at most 50) and the fame their record reaches, capped at respected: nobody starts
    // as Elite (it comes with its message once standing and the record back it up). The record
    // gains lowWeeks and wasElite (Elite lapsing). Memorial entries are unchanged.
    for (const op of state.crew) seedFame(op);
    state.version = 32;
  }
  if (state.version === 32) {
    // v33: fame's payoffs (renown slice 4). An offer can ask for a runner by name (job.askedFor,
    // carried onto the run as am.askedFor), at most one a week (state.namedOfferWeek). None yet on
    // an old save. Pay-rise messages gain payload.reason ('growth' or 'fame'); old ones are growth.
    for (const job of state.jobs ?? []) job.askedFor = job.askedFor ?? null;
    for (const am of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)]) if (am) am.askedFor = am.askedFor ?? null;
    state.namedOfferWeek = state.namedOfferWeek ?? null;
    for (const m of state.inbox ?? []) if (m.kind === 'renewal' && m.payload) m.payload.reason = m.payload.reason ?? 'growth';
    state.version = 33;
  }
  if (state.version === 33) {
    // v34: the tong's rank replaces tier (DESIGN.md 2026-11-04). Tier never moved off 'street' and
    // nothing read it, and ranks have no gates yet, so every tong starts at the first rank.
    delete state.tier;
    state.rank = 'backroom'; // the first rank then (v111 drops the field)
    state.version = 34;
  }
  if (state.version === 34) {
    // v35: away jobs play a share a day and can call in (core/away.js). A job already out gets its
    // beat count (none reached yet: it plays from where it is) and isn't waiting on a call.
    for (const j of state.awayJobs ?? []) { j.mission.away = j.mission.away ?? { beats: 0 }; j.waiting = false; j.today = null; }
    state.version = 35;
  }
  if (state.version === 35) {
    // v36: an offer has its own days (core/jobs.js daysRange); offers already on the board keep
    // the template's, as before.
    for (const job of state.jobs ?? []) job.days = job.days ?? templateById(job.templateId)?.days ?? 1;
    state.version = 36;
  }
  if (state.version === 36) {
    // v37: the week's start for the Sunday summary (core/week.js), measured from today on an old
    // save; and a crew lead on a job (core/lead.js): none on jobs already running.
    state.weekStart = state.weekStart ?? { day: state.day, cash: state.cash, reputation: state.reputation ?? 0 };
    for (const am of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)]) if (am) am.lead = am.lead ?? null;
    state.version = 37;
  }
  if (state.version === 37) {
    // v38: halls (core/halls.js). The safehouse becomes the Old Town hall with its beds, rent and
    // level; everyone lives there; the rank follows the halls (one hall: Back Room).
    // The hall as v38 had it (its beds a count): v117 lays them as dorms on the level it had.
    state.halls = [{ district: 'oldTown', beds: state.rosterCap ?? STARTING_ROSTER_CAP, rent: state.rent ?? 0, level: state.safehouseLevel ?? 1, opened: 1, build: [], owned: false }];
    delete state.safehouseLevel;
    state.hallOffers = state.hallOffers ?? [];
    for (const op of state.crew) if (!op.freelance) op.hall = op.hall ?? 'oldTown';
    syncHalls(state);
    state.version = 38;
  }
  if (state.version === 38) {
    // v39: heat per district (core/heat.js). The old city-wide heat goes to the home district (it
    // followed the tong home); a ride already in place stays true (the next job, wherever it is).
    if (!state.heatBy || !Object.keys(state.heatBy).length) state.heatBy = { oldTown: state.heat ?? 0 };
    syncHeat(state);
    state.version = 39;
  }
  if (state.version === 39) {
    // v40: raids on the halls (core/raids.js). Nobody has been raided yet; no hall is shut.
    state.raids = state.raids ?? [];
    state.version = 40;
  }
  if (state.version === 40) {
    // v41: gangs' grudges (core/gangs.js), and raids that say who's coming. No gang has a quarrel
    // with us yet; every raid so far was the police.
    state.grudges = state.grudges ?? { redLanterns: 0, silverFan: 0 };
    for (const r of state.raids ?? []) r.by = r.by ?? 'police';
    state.version = 41;
  }
  if (state.version === 41) {
    // v42: building up a hall (core/hallbuild.js): nothing built in any hall yet.
    for (const h of state.halls ?? []) h.build = h.build ?? [];
    state.version = 42;
  }
  if (state.version === 42) {
    // v43: opening jobs (core/halls.js). A hall already offered or opened needs no favour now.
    state.openings = state.openings ?? {};
    for (const d of [...(state.hallOffers ?? []), ...(state.halls ?? []).map((h) => h.district)]) state.openings[d] = { status: 'done', jobId: null };
    state.version = 43;
  }
  if (state.version === 43) {
    // v44: a hall can be bought outright (core/halls.js buyHall): none is yet.
    for (const h of state.halls ?? []) h.owned = h.owned ?? false;
    state.version = 44;
  }
  if (state.version === 44) {
    // v45: the carry grid (DESIGN.md 2026-11-06). Armour stays worn, the implant goes in the first
    // socket, and the weapon and tool go in the bag: the weapon at the top left, the tool on the next
    // row if it's long (3 cells), else beside the weapon. A 4×2 bag always holds both.
    for (const op of [...state.crew, ...(state.memorial ?? [])]) {
      const g = op.gear;
      if (!g || Array.isArray(g.bag)) continue;
      const bag = [];
      if (g.weapon) bag.push({ item: g.weapon, x: 0, y: 0 });
      if (g.tool) bag.push((CELLS[g.tool.type] ?? 1) > 1 || !g.weapon ? { item: g.tool, x: 0, y: g.weapon ? 1 : 0 } : { item: g.tool, x: CELLS[g.weapon.type] ?? 1, y: 0 });
      op.gear = { armour: g.armour ?? null, implants: g.implant ? [g.implant] : [], bag };
    }
    state.version = 45;
  }
  if (state.version === 45) {
    // v46: the inbox is kept bounded (core/inbox.js, DESIGN.md 2026-11-06). Long saves had every
    // message since day 1; trim them now as the daily tick does. Nothing still waiting is dropped.
    trimInbox(state);
    state.version = 46;
  }
  if (state.version === 46) {
    // v47: heists (core/heists.js, DESIGN.md 2026-11-07). No heist has been offered in an older save;
    // the first Monday that meets a heist's gate offers it.
    state.heists = state.heists ?? {};
    state.version = 47;
  }
  if (state.version === 47) {
    // v48: the Old Town hall is a compound that grows with Expand (data/sites.js HALLS.oldTown
    // `parts`, DESIGN.md 2026-11-07), drawn anew, so its squares are not where they were. What was
    // built there is paid back in full, with a note; the beds and the level stay as they are.
    const hall = (state.halls ?? []).find((h) => h.district === 'oldTown');
    const built = hall?.build ?? [];
    if (built.length) {
      const back = built.reduce((n, b) => n + (PIECES[b.piece]?.cost ?? 0), 0);
      state.cash = (state.cash ?? 0) + back;
      hall.build = [];
      state.inbox = state.inbox ?? [];
      state.inbox.unshift({
        id: `hall-redrawn-oldTown-${state.day ?? 1}`, type: 'finance', day: state.day ?? 1,
        subject: 'The Old Town hall has room to grow',
        body: `The hall is a block of its own now: the room, the lane beside it, and the flat, the yard and the back kitchen to take as it grows. What we'd built there is cleared and paid back in full: ${money(back)}. Build it again on the new plan.`,
        blocking: false, read: false,
      });
    }
    state.version = 48;
  }
  if (state.version === 48) {
    // v49: the other four halls are compounds too (DESIGN.md 2026-11-07), drawn anew: what was built
    // in each is paid back in full, with a note, as Old Town's was at v48.
    for (const hall of state.halls ?? []) {
      if (hall.district === 'oldTown' || !hall.build?.length) continue;
      const back = hall.build.reduce((n, b) => n + (PIECES[b.piece]?.cost ?? 0), 0);
      state.cash = (state.cash ?? 0) + back;
      hall.build = [];
      state.inbox = state.inbox ?? [];
      state.inbox.unshift({
        id: `hall-redrawn-${hall.district}-${state.day ?? 1}`, type: 'finance', day: state.day ?? 1,
        subject: 'A hall with room to grow',
        body: `Our hall in ${hall.district === 'nightMarket' ? 'the Night Market' : hall.district === 'docks' ? 'the Docks' : hall.district === 'basin' ? 'the Basin' : 'Glass Heights'} is a block of its own now, with more of it to take as it grows. What we'd built there is cleared and paid back in full: ${money(back)}. Build it again on the new plan.`,
        blocking: false, read: false,
      });
    }
    state.version = 49;
  }
  if (state.version === 49) {
    // v50: Glass Heights' opening favour is Still on the Books, asked by Forewoman Tse (DESIGN.md
    // 2026-11-07); There Is No Forty-First Floor is retired. An offer of it on the board becomes the
    // new job, Tse's; a run already under way finishes as it was (data/missions.js RETIRED_MISSIONS).
    // The Night Market's favour stays back_rent, now Mrs. Ip's: an offer of it moves to her too.
    for (const job of state.jobs ?? []) {
      if (job.templateId === 'there_is_no_forty_first_floor') { job.templateId = 'still_on_the_books'; job.clientId = 'tse'; }
      if (job.templateId === 'back_rent') job.clientId = 'ip';
    }
    state.version = 50;
  }
  if (state.version === 50) {
    // v51: driving is piloting (drafts/PROPOSAL-piloting.md, DESIGN.md 2026-11-08). The stat key moves
    // everywhere it was stored: stats, potential, progress, growth logs, a job's key stats, a mission in
    // play. Done as a walk so no copy of the old name is left behind.
    drivingToPiloting(state);
    state.version = 51;
  }
  if (state.version === 51) {
    // v52: the other tongs (DESIGN.md 2026-11-08). hashRng only, so nothing else in the save moves. (A save
    // made on the branch where this was v51 skipped the piloting walk above: run it again, it is harmless.)
    drivingToPiloting(state);
    state.rivals = seedRivals(state);
    state.version = 52;
  }
  if (state.version === 52) {
    // v53: the Legend defining job (DESIGN.md 2026-11-08): runners gain `legend` and `legendCall`, offers
    // `defining`. Nobody is a Legend yet on an old save; the first call comes when someone is ready.
    for (const op of state.crew ?? []) { op.legend ??= null; op.legendCall ??= null; }
    state.version = 53;
  }
  if (state.version === 53) {
    // v54: C3 (DESIGN.md 2026-11-08 "C3 designed"): a tong's `grudge` becomes `regard`; tongs gain poorWeeks, splitDay
    // and foldedDay; rivals gain the free name's `offer`, `scouted`, `lastScout`, `offerSeq` and `nextOfferDay`.
    const r = state.rivals;
    if (r) {
      for (const t of r.tongs ?? []) { delete t.grudge; t.regard ??= 0; t.poorWeeks ??= 0; t.splitDay ??= 0; t.foldedDay ??= null; }
      r.offer ??= null; r.scouted ??= {}; r.lastScout ??= null; r.offerSeq ??= 0;
      if (r.nextOfferDay == null) r.nextOfferDay = state.day + offerGapFor(state, r);
    }
    state.version = 54;
  }
  if (state.version === 54) {
    // v55: retirement and the Hall of Legends (DESIGN.md 2026-11-09): `state.hall`, empty until someone retires.
    state.hall ??= [];
    state.version = 55;
  }
  if (state.version === 55) {
    // v56: loyalty becomes `op.loyalty` 0-100 (DESIGN.md 2026-11-09). Seeded from jobs together at 4 points
    // a job, the old rule exactly, so no renewal changes on upgrade.
    for (const op of state.crew ?? []) if (!op.freelance && op.loyalty == null) op.loyalty = Math.min(100, Math.round((op.jobsWithCrew ?? 0) * 4));
    state.version = 56;
  }
  if (state.version === 56) {
    // v57: sworn runners (DESIGN.md 2026-11-09): `op.sworn` (the day, or null) and `op.oathNotified`. A runner already
    // eligible is marked notified, so an old save is not met with a notice.
    for (const op of state.crew ?? []) { op.sworn ??= null; op.oathNotified ??= !op.freelance && (op.record?.activeWeeks ?? 0) >= 26 && (op.loyalty ?? 0) >= 80; }
    state.version = 57;
  }
  if (state.version === 57) {
    // v58: raid warnings get a stated plan (`raid.plan`: 'hold' | 'clear' | null) and the one-off fixer call
    // is remembered (`raidCallSeen`). A save that already has raids has been through the warnings: skip the call.
    for (const r of state.raids ?? []) r.plan ??= null;
    state.raidCallSeen ??= (state.raids ?? []).length > 0;
    state.version = 58;
  }
  if (state.version === 58) {
    // v59: C4, rivals feel alive (DESIGN.md 2026-11-09). `state.rivals.threads` (stories told in beats), every card gains
    // `runnerId` and `formerOf`, every runner gains `runnerId`. A card made when a runner of ours left (its id starts
    // 'op:') is marked as theirs; the rest are null. One stable id per person: drop the 'op:' and 'x' prefixes
    // that signing and leaving add ('xc12' is the runner signed from card 'c12').
    const base = (id) => { let x = String(id); for (;;) { const y = x.replace(/^op:/, '').replace(/^x(?=c\d|op:)/, ''); if (y === x) return x; x = y; } };
    for (const op of state.crew ?? []) op.runnerId ??= base(op.id);
    if (state.rivals) {
      state.rivals.threads ??= [];
      for (const c of state.rivals.cards ?? []) { c.runnerId ??= base(c.id); c.formerOf ??= String(c.id).startsWith('op:') ? 'player' : null; }
    }
    state.version = 59;
  }
  if (state.version === 59) {
    // v60: C5, the Anchor's Book (DESIGN.md 2026-11-09): `state.rivals.book`, null until the first slate goes up.
    if (state.rivals) state.rivals.book ??= null;
    state.version = 60;
  }
  if (state.version === 60) {
    // v61: endurance, the eighth stat (battle rework slice 1; spec section 10a). Every stored runner (crew, the
    // fallen, freelancers, leads, founder candidates) gets one rolled the way their other stats were, from a
    // hash of the save's seed and their id, so no saved roll moves and no other stat changes. Rival names need
    // nothing: their runner is built from a hash on demand (core/dossier.js). A fight in progress is tagged
    // `engine: 1` and finishes on the old fight code.
    const people = [...(state.crew ?? []), ...(state.memorial ?? []), ...(state.hall ?? []), ...(state.freelancers ?? []),
      ...(state.recruits ?? []), ...(state.founding?.candidates ?? [])];
    for (const op of people) {
      if (!op?.stats || op.stats.endurance != null) continue;
      const tier = op.tier ?? op.quality ?? 'pro';
      const { value, ceiling } = rollEndurance(hashRng(state.seed, 'endurance-v61', op.runnerId ?? op.id), { role: op.role, tier, founder: !!state.founding?.candidates?.includes(op) });
      op.stats.endurance = value;
      if (op.potential) op.potential.endurance = ceiling;
      if (op.startStats) op.startStats.endurance = value;
    }
    for (const am of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)]) if (am?.battle) am.battle.engine ??= 1;
    state.version = 61;
  }
  if (state.version === 61) {
    // v62: posts on a hall (DESIGN.md 2026-11-12). A hall's posts are `hall.build` entries with a `slot`, so
    // nothing to move; a warned raid gains `raid.posts` (who stands on which post: slot id -> runner id or null).
    for (const r of state.raids ?? []) r.posts ??= {};
    state.version = 62;
  }
  if (state.version === 62) {
    // v63: the live battle view (DESIGN.md 2026-11-12). An engine-2 fight carries its staging on the site map
    // (`b.spots`, core/fightmap.js stageSpots): a fight in progress gets it now, from its job's site and the zone the
    // fight started in. Staging only; no rule reads it, so nothing in the fight moves.
    for (const am of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)]) {
      const b = am?.battle;
      if (b?.engine !== 2 || b.spots !== undefined) continue;
      const start = [...(am.events ?? [])].reverse().find((e) => e.kind === 'battle' && e.phase === 'start');
      const district = templateById(am.templateId)?.district;
      b.spots = district && start?.zone ? fightStage(district, am, start.zone, b.runners.length) : null;
    }
    state.version = 63;
  }
  if (state.version === 63) {
    // v64: our tong has a name (core/tongname.js). A running game gets the default; the Tong screen's pencil changes it.
    state.tongName ??= NAMES.defaultTong;
    state.version = 64;
  }
  if (state.version === 64) {
    // v65: the gear rarity ladder (DESIGN.md 2026-11-13). An item's tier `street` is now `standard` and `pro` is
    // `verified`: the stash, everything worn or carried (the fallen's and a retired runner's too), the armoury's
    // offers, and any copy inside a job in progress. Only gear is touched: an item (or offer) is an object with a
    // gear `type` and a `uid` or `oid`; a tong's rank `street` and a runner's tier `pro` are left alone.
    const renamed = { street: 'standard', pro: 'verified' };
    const walk = (v) => {
      if (!v || typeof v !== 'object') return;
      if (Array.isArray(v)) { v.forEach(walk); return; }
      if (GEAR[v.type] && (typeof v.uid === 'string' || typeof v.oid === 'string') && renamed[v.tier]) v.tier = renamed[v.tier];
      Object.values(v).forEach(walk);
    };
    walk(state);
    state.version = 65;
  }
  if (state.version === 65) {
    // v66: gear perks (DESIGN.md 2026-11-14). A Custom or Premium item carries `perks` (ids from data/gearPerks.js).
    // Nothing in a v65 save has a Custom or Premium tier (they were not live), so nothing is normally rewritten; an
    // item of one of those tiers that somehow has no perks (a hand-made save) is given the ones its own hash rolls.
    const walkPerks = (v) => {
      if (!v || typeof v !== 'object') return;
      if (Array.isArray(v)) { v.forEach(walkPerks); return; }
      const n = TIERS[v.tier]?.perks ?? 0;
      if (n && GEAR[v.type] && typeof v.uid === 'string' && !Array.isArray(v.perks)) v.perks = rollPerks(state.seed, v.uid, v.type, n);
      Object.values(v).forEach(walkPerks);
    };
    walkPerks(state);
    state.version = 66;
  }
  if (state.version === 66) {
    // v67: houses have habits (core/houses.js, DESIGN.md 2026-11-14 "E1"). Each tong gets the habit its own hash draws (the
    // same rule as a new game, in order, so a running game gets the same spread); each card remembers its best rating
    // (today's), the day it last rose, and its last house if it is between tongs. Nothing moves on screen until the Sundays.
    const r = state.rivals;
    if (r) {
      const seen = { ...r, tongs: [] };
      for (const t of r.tongs) {
        t.habit ??= pickHabit(state.seed, seen, t.id);
        seen.tongs.push(t);
        t.releasedDay ??= null; t.signedSeason ??= null;
      }
      for (const c of r.cards) {
        c.best ??= c.rating; c.bestDay ??= state.day;
        c.path ??= c.fromTong ? [{ tongId: c.fromTong, day: state.day }] : [];
      }
      r.keptSeason ??= null;
    }
    state.version = 67;
  }
  if (state.version === 67) {
    // v68: a repair, no new shape. Routine offers were given the whole client record as `clientId` instead of its
    // id (core/jobs.js), so their trust went to a key "[object Object]" and a Client's Favourite earned on one read
    // "[object Object]" for the client. Every `clientId`, and every earned entry's `client`, is an id again; the
    // text already written (crew notes, a runner's history) gets the client's name; the stray trust key and job
    // counts are dropped (they cannot be told apart by client).
    const BAD = '[object Object]';
    const idOf = (v) => (v && typeof v === 'object' ? v.id ?? null : v);
    const fixIds = (v) => {
      if (!v || typeof v !== 'object') return;
      if (Array.isArray(v)) { v.forEach(fixIds); return; }
      if ('clientId' in v) v.clientId = idOf(v.clientId);
      Object.values(v).forEach(fixIds);
    };
    for (const op of [...(state.crew ?? []), ...(state.memorial ?? []), ...(state.hall ?? [])]) {
      for (const e of op.earned ?? []) {
        if (e.id !== 'client_favourite' || !e.client || typeof e.client !== 'object') continue;
        const name = e.client.name ?? 'the client';
        e.client = idOf(e.client);
        op.history = (op.history ?? []).map((h) => (h.startsWith(`Day ${e.day}: `) ? h.replaceAll(BAD, name) : h));
        for (const m of (state.inbox ?? []).filter((x) => x.kind === 'crewnotes' && x.day === e.day)) {
          for (const l of m.payload?.lines ?? []) {
            if (!l.key?.startsWith(`client_favourite:${op.id}:`)) continue;
            l.subject = l.subject.replaceAll(BAD, name);
            l.body = l.body.replaceAll(BAD, name);
            if (m.payload.lines.length === 1) { m.subject = l.subject; m.body = l.body; }
          }
        }
      }
      if (op.track?.clientJobs) delete op.track.clientJobs[BAD];
    }
    fixIds(state);
    if (state.clients) delete state.clients[BAD];
    state.version = 68;
  }
  if (state.version === 68) {
    // v69: Apex gear (DESIGN.md 2026-11-14). `apexFound` lists the named pieces (data/apexGear.js) the save has found. Apex was not
    // live before, so none could have dropped: an old save starts with an empty list.
    state.apexFound ??= [];
    state.version = 69;
  }
  if (state.version === 69) {
    // v70: the live battle view's special moves (DESIGN.md 2026-11-14). An engine-2 runner carries `look`, how the stage
    // draws their special move (core/fightmap.js specialLook, from their gear and role). A fight in progress gets it now
    // from the runner as they are; someone no longer on the roster gets the default. Picture only; no rule reads it.
    for (const am of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)]) {
      const b = am?.battle;
      if (b?.engine !== 2) continue;
      for (const r of b.runners ?? []) r.look ??= specialLook((state.crew ?? []).find((o) => o.id === r.id) ?? { id: r.id, role: r.role });
    }
    state.version = 70;
  }
  if (state.version === 70) {
    // v71: overreach (core/overreach.js, DESIGN.md 2026-11-14 "E2"). Each tong gets a wage ledger (four-Sunday rings of bills and
    // income, empty until the Sundays fill them), no strain and no shopping yet; the rivals gain no sale. Zeros and nulls: a house
    // cannot strain until it has four Sundays of books, so nothing happens on the day it is loaded.
    const r = state.rivals;
    if (r) {
      for (const t of r.tongs) { t.strain ??= 0; t.bills ??= []; t.income ??= []; t.shoppedDay ??= null; }
      r.sale ??= null;
    }
    state.version = 71;
  }
  if (state.version === 71) {
    // v72: what we know goes stale (core/reads.js, DESIGN.md 2026-11-14 "E3"). A read of a name was a level 0-3; it is now
    // { level, day, band, tongId }, dated today (an old read starts fresh and ages from the day it is loaded) with the name's band and tong as they are now.
    // Tongs gain a read of their own (`houseRead`, none yet). No card is kept quiet on an old save: `quietSince` is the day it loaded, and only a name who joins a house after it is looked at.
    const r = state.rivals;
    if (r) {
      const bandOf = (c) => { const x = c.rating; return x < 30 ? 'rookie' : x < 55 ? 'pro' : 'veteran'; };
      const old = r.scouted ?? {};
      r.scouted = {};
      for (const [id, level] of Object.entries(old)) {
        if (typeof level !== 'number') { r.scouted[id] = level; continue; }
        const c = (r.cards ?? []).find((x) => x.id === id);
        if (c && level > 0) r.scouted[id] = { level, day: state.day, band: bandOf(c), tongId: c.tongId ?? null };
      }
      r.houseRead ??= {};
      r.quietSince ??= state.day; // nobody already at a house is looked at for a quiet name (a save seeded afresh above keeps 0)
    }
    state.version = 72;
  }
  if (state.version === 72) {
    // v73: slice 3-i of watchable combat (DESIGN.md 2026-11-15). An engine-2 fight in progress gets the defaults: every enemy
    // in group 0 and not approaching, `hiredTotal` per group ({ 0: n }), the reinforcement cap from data, no recipe waves
    // (a fight already going keeps the fight it had).
    for (const am of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)]) {
      const b = am?.battle;
      if (b?.engine !== 2) continue;
      for (const e of b.enemies ?? []) { e.group ??= 0; e.approaching ??= false; }
      if (typeof b.hiredTotal === 'number') b.hiredTotal = { 0: b.hiredTotal };
      b.hiredTotal ??= {};
      b.nextGroup ??= 1;
      b.maxExtra ??= FIGHTS[b.type]?.maxExtraEnemies ?? FIGHT.maxExtraEnemies;
      b.recipe ??= null;
    }
    state.version = 73;
  }
  if (state.version === 73) {
    // v74: builds slice 3-ii-a (DESIGN.md 2026-11-16). An engine-2 fight in progress gets the defaults: no enemy infected, no runner
    // with a build or a spent move (a fight already going keeps the fight it had). Nothing else is stored: a build lives on the
    // operative as `build`, which no real operative has yet (the sims and tests give it).
    for (const am of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)]) {
      const b = am?.battle;
      if (b?.engine !== 2) continue;
      for (const e of b.enemies ?? []) e.infected ??= null;
      for (const r of [...(b.runners ?? []), ...(b.standby ? [b.standby] : [])]) { r.build ??= null; r.moved ??= false; }
    }
    state.version = 74;
  }
  if (state.version === 74) {
    // v75: builds slice 3-ii-b (DESIGN.md 2026-11-17). A runner may carry `build { move, payload }`, earned by Joss's offers: `buildAt` (their
    // jobs with the crew when they last took a piece) and `buildSnooze` (a "not yet" waits until this day). Everyone on the roster starts with
    // nothing and no wait; the first offer comes at the data's job count, so a veteran may be offered one the day the save loads.
    for (const op of state.crew ?? []) { op.build ??= null; op.buildAt ??= null; op.buildSnooze ??= 0; }
    state.version = 75;
  }
  if (state.version === 75) {
    // v76: the way out of a hack (DESIGN.md 2026-11-17). A hack fight now carries `wayOut` (the kinds that come in when the work is done) and its
    // orders a stage plan. A fight already in progress has neither and still ends with the hack, so nothing is rewritten: its run finishes
    // the way it began, and the next fight is built with the way out.
    state.version = 76;
  }
  if (state.version === 76) {
    // v77: engine 2 moves from pips to HP (DESIGN.md 2026-11-18): one pip is FIGHT.hpUnit (10) HP. An engine-2 fight in progress is
    // converted where it still counts in pips (a runner or an enemy with `pips`): health and max, a kept-in point, the HP lost, a
    // vector's tick and the shots drawn; a pull-out call already answered keeps its key, which carries the runners' health.
    const b = state.activeMission?.battle;
    const old = b?.engine === 2 && [...(b.runners ?? []), ...(b.enemies ?? [])].some((x) => x.pips != null);
    if (old) {
      const U = 10;
      for (const x of [...(b.runners ?? []), ...(b.enemies ?? [])]) {
        if (x.pips != null) { x.hp = x.pips * U; delete x.pips; }
        if (x.max != null) x.max *= U;
        if (x.stayPips != null) x.stayHp = x.stayPips * U;
        delete x.stayPips;
        if (x.infected?.tick != null) x.infected.tick *= U;
      }
      if (b.pipsLost != null) { b.hpLost = b.pipsLost * U; delete b.pipsLost; }
      for (const t of b.threats ?? []) if (t.hit != null) t.hit *= U;
      if (b.dilemmasFired) {
        b.dilemmasFired = Object.fromEntries(Object.entries(b.dilemmasFired).map(([k, v]) => {
          const parts = k.split(':');
          return [parts[0] === 'pullOutPoint' && parts.length > 2 ? [...parts.slice(0, -1), parts.at(-1).split(',').map((n) => String(Number(n) * U)).join(',')].join(':') : k, v];
        }));
      }
    }
    state.version = 77;
  }
  if (state.version === 77) {
    // v78: a weapon sets its hit's size and every hit is strong on one margin (DESIGN.md 2026-11-18). An engine-2 fight in progress
    // gives each runner the hit of the weapon they carry (10 if they are no longer on the roster) and the one margin.
    const b = state.activeMission?.battle;
    if (b?.engine === 2) {
      for (const r of b.runners ?? []) {
        if (r.hit == null) { const op = (state.crew ?? []).find((o) => o.id === r.id); r.hit = op ? hitOf(weaponOf(op).damage) : FIGHT.hit; }
        r.strong = FIGHT.strongMargin;
      }
    }
    state.version = 78;
  }
  if (state.version === 78) {
    // v79: enemies grow with the job's threat (DESIGN.md 2026-11-18). A fight in progress was built without it: toughness 0, so
    // whoever arrives later is as tough as the ones already there.
    const b = state.activeMission?.battle;
    if (b?.engine === 2 && b.toughness == null) b.toughness = 0;
    state.version = 79;
  }
  if (state.version === 79) {
    // v80: runner armour is a flat soak (DESIGN.md 2026-11-19). A fight in progress keeps the plates it was built with (absorb as it
    // stands, soak 0), so it plays out under the old rule; the next fight reads the vest afresh.
    const b = state.activeMission?.battle;
    if (b?.engine === 2) for (const r of b.runners ?? []) if (r.soak == null) r.soak = 0;
    state.version = 80;
  }
  if (state.version === 80) {
    // v81: the build vocabulary's first new statuses (DESIGN.md 2026-11-19, part B). An enemy in a fight in progress carries none of them.
    const b = state.activeMission?.battle;
    if (b?.engine === 2) for (const e of b.enemies ?? []) for (const st of ['burning', 'marked', 'exposed', 'shaken']) e[st] ??= null;
    state.version = 81;
  }
  if (state.version === 81) {
    // v82: a training focus per runner (DESIGN.md 2026-11-20, runner shaping step 3). Nobody has one yet.
    for (const op of [...(state.crew ?? []), ...(state.recruits ?? [])]) if (!Array.isArray(op.focus)) op.focus = [];
    state.version = 82;
  }
  if (state.version === 82) {
    // v83: level-ups replace Joss's offers (DESIGN.md 2026-11-20, runner shaping step 4). The last pick counts from the last piece
    // taken (a specialisation alone: from now); an offer still open in the mail is closed with a note, and the snoozes go.
    for (const op of [...(state.crew ?? []), ...(state.recruits ?? [])]) {
      op.pickAt ??= op.buildAt ?? (op.spec ? op.jobsWithCrew ?? 0 : null);
      op.levelUp ??= null;
      delete op.buildAt; delete op.buildSnooze; delete op.specSnooze;
    }
    for (const m of state.inbox ?? []) {
      if (!['spec', 'build'].includes(m.kind) || m.resolved) continue;
      m.resolved = true;
      m.payload = { ...m.payload, outcome: 'Skills are learned at a level-up now: pick them on the runner\'s page, under Skills.' };
    }
    state.version = 83;
  }
  if (state.version === 83) {
    // v84: security contracts (DESIGN.md 2026-11-21, drafts/PROPOSAL-security-contracts.md). Nobody is on a post yet;
    // the first offers go up next Monday.
    state.contracts ??= { offers: [], active: [], seq: 0 };
    state.version = 84;
  }
  if (state.version === 84) {
    // v85: a hit post is a fight (DESIGN.md 2026-11-21). A call still open gets the new answers (watch it, let them
    // fight it, give it up) and an empty help list; a fight in progress has none (posts had no fights before this).
    for (const m of state.inbox ?? []) {
      if (m.kind !== 'contract' || m.resolved) continue;
      m.options = [{ id: 'fight', label: 'Watch the fight' }, { id: 'auto', label: 'Let them fight it' }, { id: 'give', label: 'Give it up and come home' }];
      m.payload = { ...m.payload, help: m.payload?.help ?? [] };
    }
    state.version = 85;
  }
  if (state.version === 85) {
    // v86: the adventure log, slice 1 (DESIGN.md 2026-11-22). Side tasks out keep a day log (sidetasks.js
    // logSideDay); a hands-off job's (am.advlog) and its facts start on its next day out (away.js writeLog).
    for (const s of state.sideOut ?? []) if (s.taskId) s.log ??= [];
    state.version = 86;
  }
  if (state.version === 86) {
    // v87: expeditions (the adventure log, slice 2; DESIGN.md 2026-11-22). Nobody is out on one yet.
    state.expeditions ??= { active: [], seq: 0 };
    state.version = 87;
  }
  if (state.version === 87) {
    // v88: a job can follow a trail (core/trail.js; DESIGN.md 2026-11-22): a run may carry `trail` and `finale`. A run
    // saved before has neither and plays on as it was built (its queue holds no stops), so nothing to change.
    state.version = 88;
  }
  if (state.version === 88) {
    // v89: "trail" renamed (core/multimap.js; DESIGN.md 2026-11-23): a run's `trail` is now `maps`, and the last map is
    // `finale`, not `held` (its position, its path, the stop a wrong lead returns to, the run's stop events).
    const fin = (id) => (id === 'held' ? 'finale' : id);
    for (const am of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)]) {
      if (!am?.trail) continue;
      am.maps = { ...am.trail, at: am.trail.at == null ? null : fin(am.trail.at), path: (am.trail.path ?? []).map(fin), then: am.trail.then == null ? null : fin(am.trail.then) };
      delete am.trail;
      for (const q of am.queue ?? []) if (q.type === 'stop' || q.type === 'clue') q.id = fin(q.id);
      for (const e of am.events ?? []) if (e.kind === 'stop' && e.held) { e.stop = 'finale'; e.finale = true; e.place ??= 'the night'; delete e.held; }
    }
    state.version = 89;
  }
  if (state.version === 89) {
    // v90: longer jobs and rewards you can see (DESIGN.md 2026-11-24). New offers can carry `prep` (core/prep.js) and a
    // run `route`; stash items dropped from now on carry `unseen` and `from`. Offers already on the board keep the days
    // and pay they were made with and have no prep stops; a run in progress plays on as it was built; gear already in
    // the stash counts as seen. Nothing to change.
    state.version = 90;
  }
  if (state.version === 90) {
    // v91: the top bar's change can be opened (first-run walkthrough, DESIGN.md 2026-11-26): core/money.js moveCash keeps
    // today's movements in cashToday. A save from before starts the list empty; whatever already moved today shows as "Other".
    state.cashToday = state.cashToday ?? [];
    state.version = 91;
  }
  if (state.version === 91) {
    // v92: an earned trait remembers the job it came from (op.earned[].job, a template id; DESIGN.md 2026-11-27,
    // drafts/PROPOSAL-traits.md 3c). Traits earned before then have no job: the runner's page shows the day alone.
    state.version = 92;
  }
  if (state.version === 92) {
    // v93: a memorial entry's record keeps fights won (core/record.js recordSummary, for the report's wall panel; DESIGN.md
    // 2026-11-28). The fallen before then fought uncounted: 0. A report's `timeline.fallen` is new and optional (old reports have none).
    for (const m of state.memorial ?? []) if (m.record) m.record.fightsWon ??= 0;
    state.version = 93;
  }
  if (state.version === 93) {
    // v94: the stat line (drafts/PROPOSAL-stats.md; DESIGN.md 2026-11-30). Ten stats join the eight: Close combat,
    // Marksmanship, Demolitions, Strength, Agility, Speed, Awareness, Judgement, Teamwork, Leadership. Each comes from
    // the runner's old stats within a point (core/statline.js), from a hash of the save's seed and their id, so no saved
    // roll moves and no old stat changes. combat, tech and cool keep their keys and now read Shooting, Hacking and Nerve.
    // Rival names need nothing: their runner is built on demand (core/dossier.js).
    const lists = [state.crew, state.memorial, state.hall, state.freelancers, state.recruits, state.founding?.candidates];
    for (const list of lists) {
      if (!Array.isArray(list)) continue;
      for (let i = 0; i < list.length; i++) {
        const op = list[i];
        if (op?.stats) list[i] = fillStatLine(op, hashRng(state.seed, 'statline-v94', op.runnerId ?? op.id));
      }
    }
    state.version = 94;
  }
  if (state.version === 94) {
    // v95: fights read the new stats (drafts/PROPOSAL-stats.md section 11; DESIGN.md 2026-12-01). An engine-2 fight in progress was
    // built without them and plays on as it began: its runners shoot (no close weapon, nobody close), no trait adds to an attack, and
    // a shot reads Nerve alone (their stats carry no Agility: core/fight.js dodgeOf). The Counter is a new move nobody holds yet; a
    // runner's `background` (a Cloud Stair monk) is new and optional, and nobody already in a save has one.
    const b = state.activeMission?.battle;
    if (b?.engine === 2) {
      for (const r of [...(b.runners ?? []), ...(b.standby ? [b.standby] : []), ...(b.reinforce ?? []).map((h) => h.runner)]) {
        if (!r) continue;
        r.melee ??= false; r.close ??= null; r.closeRoll ??= 0; r.closeHit ??= r.hit ?? FIGHT.hit; r.fuse ??= 0; r.corner ??= 0;
      }
    }
    state.version = 95;
  }
  if (state.version === 95) {
    // v96: leaders (the stat line's slice 3; drafts/PROPOSAL-stats.md section 12; core/lead.js). A run carries `leaders` { inside, chair }
    // (ids or null) and `steady` (near-misses the inside leader can still steady); an engine-2 fight carries `lead` (null: nobody leads). A run
    // already out was started without leaders: it keeps the fame lead it had (`am.lead`, its calls taken as before), nobody steadies, and its
    // fight has no leader. A runner's record may carry `led`, `ledHome`, `ledClean` (read with ?? 0).
    for (const am of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)]) {
      if (!am) continue;
      am.leaders ??= { inside: null, chair: null };
      am.steady ??= 0;
      if (am.battle?.engine === 2) am.battle.lead ??= null;
    }
    state.version = 96;
  }
  if (state.version === 96) {
    // v97: the job's new stats (the stat line's slice 4; drafts/PROPOSAL-stats.md section 13; data/jobStats.js). A run carries `blasted`
    // (breaching charges were used: the job's one extra heat is paid) and `spotted` ({ id, at, by }: a twist Awareness saw coming, or null).
    // A run already out has thrown no charges and spotted nothing. Breaching charges are a new gear type nobody carries yet.
    for (const am of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)]) {
      if (!am) continue;
      am.blasted ??= false;
      am.spotted ??= null;
    }
    state.version = 97;
  }
  if (state.version === 97) {
    // v98: a read of a name remembers the scout's Judgement (2026-12-02; core/reads.js raisedRead, core/dossier.js scoutErrorAt: a sharp
    // scout's read errs less). A read made before it was made by nobody in particular: Judgement 0, the error as it was.
    for (const read of Object.values(state.rivals?.scouted ?? {})) if (read && typeof read === 'object') read.judgement ??= 0;
    state.version = 98;
  }
  if (state.version === 98) {
    // v99: the back room (the stat line's slice 5; core/backroom.js, core/seats.js): four empty seats, nobody out for a last job.
    state.backroom ??= { seats: { scout: null, trainer: null, medic: null, fixer: null }, reserved: {} };
    state.version = 99;
  }
  if (state.version === 99) {
    // v100 (2026-12-02): rifles fight inside and the nunchaku has its own blow. An engine-2 fight carries `closed` (it is in a closed zone: a
    // rifle's close range) and each runner `aim`, `closeRange` (a rifle's stat and penalty) and `blow` (the stage's close-weapon look). A fight
    // already going was built with the old rules: open ground, nobody shooting a rifle (the street piece it had), the plain close blow.
    for (const am of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)]) {
      const b = am?.battle;
      if (!b || b.engine !== 2) continue;
      b.closed ??= false;
      for (const r of [...(b.runners ?? []), ...(b.standby ? [b.standby] : []), ...(b.reinforce ?? []).map((x) => x.runner)]) {
        if (!r) continue;
        r.aim ??= null; r.closeRange ??= 0; r.blow ??= null;
      }
    }
    state.version = 100;
  }
  if (state.version === 100) {
    // v101 (2026-12-03): an engine-2 fight carries `ride`, what the crew boards on an extraction (a job's `pickup`: Last Tether's launch).
    // A fight already going reads as the van, as it did when it was built.
    for (const am of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)]) {
      const b = am?.battle;
      if (b?.engine === 2) b.ride ??= null;
    }
    state.version = 101;
  }
  if (state.version === 101) {
    // v102: job variants (core/variants.js, owner 2026-12-02). An offer and a run can carry `variant` ({ beats, title }: a
    // version per beat and the offer's title). Optional: an offer or run without one tells each beat's first version under
    // the job's own name, which is what it was posted as, so nothing already on the board or out changes.
    state.version = 102;
  }
  if (state.version === 102) {
    // v103 (2026-12-04): a trip and a post keep who grew (`grew`: [{ opId, handle, stat, from, to }], core/development.js
    // growAway) for the trip's report and the week's pay lines. One already out starts an empty list: its earlier rises
    // stay on the runner's page, unreported.
    for (const e of state.expeditions?.active ?? []) e.grew ??= [];
    for (const c of state.contracts?.active ?? []) c.grew ??= [];
    state.version = 103;
  }
  if (state.version === 103) {
    // v104 (2026-12-04): a log day can carry `quiet` (a quiet day told as a short filler line, core/advlog.js asQuiet),
    // an expedition's close line `close` (the outcome), and a report's days out `mark` and `word` (the rail, markDays).
    // All optional: a log or report from before reads every day as a plain day, in full, as it was written.
    state.version = 104;
  }
  if (state.version === 104) {
    // v105 (2026-12-05): the city pyramid goes live (step 2; docs/RIVAL-TONGS.md, drafts/PROPOSAL-city-pyramid.md).
    // `state.pyramid` ({ division, standing, half, lift, history, months }) and each tong's `division` arrive. A game made
    // before it is placed by its rank and fame (core/pyramid.js startDivisionFor: never the Great Houses), the tongs it
    // knows spread by prestige and the rest of the 72 drawn for their divisions (core/rivals.js joinPyramid). A step-1
    // save made with the pyramid on (tests and the sim) keeps its own; `months` fills in.
    if (state.pyramid) state.pyramid.months ??= [];
    else if (state.rivals) joinPyramid(state, startDivisionFor(state, fameOf));
    state.version = 105;
  }
  if (state.version === 105) {
    // v106 (2026-12-06): the recruit intake (core/intake.js). `rivals.intake` ({ target, carry }) arrives on the first Sunday
    // (the city's signed names then are its size to keep). A card can carry `debut` (the day it went up) and `origin` (where
    // they come from); a tong `rookieSeason` (the season it last took a new name). All optional: a card or a tong from before
    // is an ordinary one, and nothing on the street is new until the next month's names go up.
    // Nothing to write here: core/intake.js sets `rivals.intake` itself on its first Sunday.
    state.version = 106;
  }
  if (state.version === 106) {
    // v107: more than one house may sell at once (2026-12-06; core/overreach.js). The one sale `rivals.sale` (or null) becomes a list,
    // `rivals.sales`, one entry a house; a house's `soldDay` (when it last started selling) is absent until it next sells.
    const r = state.rivals;
    if (r) { r.sales = r.sale ? [r.sale] : (r.sales ?? []); delete r.sale; }
    state.version = 107;
  }
  if (state.version === 107) {
    // v108: the folding bow (2026-12-06; data/gear.js GEAR.bow, data/gearLooks.js BOW_LOOKS). The armoury's shelf gains this week's
    // bows at once, as the sidearms came in at v29, rather than at the next Monday. A fight saved mid-round has no `pinned` on its
    // enemies; the engine reads a missing one as none.
    if (state.armoury && !state.armoury.offers?.some((o) => o.type === 'bow')) (state.armoury.offers ??= []).push(...stockShelf(state, 'bow'));
    state.version = 108;
  }
  if (state.version === 108) {
    // v109: the Stringer (2026-12-07; data/specialisations.js). A runner's `track.bow` counts jobs on the inside team carrying a folding bow,
    // from the next job on: no past job is counted, as the overwatch counts began at nothing. A fight saved mid-round has no `quiet`,
    // `bowDrops` or `firstArrow`: it is never a ghost fight (core/runfight.js ghostOf) and looses no free arrow. Nothing to write.
    state.version = 109;
  }
  if (state.version === 109) {
    // v110: the Silt opens through the Ferryman's leads (core/jobs.js postSiltLead). `siltProgress` arrives as null;
    // a tong already at District rank (three halls; read off the hall count since v111) gets the Ferryman's first offer on its next job tick.
    state.siltProgress = null;
    state.version = 110;
  }
  if (state.version === 110) {
    // v111 (2026-12-09): the rank is the division (drafts/PROPOSAL-rank-from-division.md). `state.rank` (a hall count's rung)
    // goes: core/tong.js rankOf reads `state.pyramid.division`, and the halls are still the halls. The rivals' `playerRank`
    // (the old your_tier line's memory) goes with the line; a your_tier entry still in the talk goes too. A rival house's rung
    // for where its names may go is now its division: a let-go name's `fromTier` becomes its old house's division where that
    // house has one; a `capTier` (a rung held after signing again) is kept as it is (the old hall rungs and the divisions
    // count up from the same 0, as startDivisionFor placed old games), and runs out inside the season.
    delete state.rank;
    const r = state.rivals;
    if (r) {
      delete r.playerRank;
      r.word = (r.word ?? []).filter((w) => w.kind !== 'your_tier');
      for (const c of r.cards ?? []) {
        const from = c.fromTier != null && r.tongs.find((t) => t.id === c.fromTong);
        if (from && from.division != null) c.fromTier = from.division;
      }
    }
    state.version = 111;
  }
  if (state.version === 111) {
    // v112 (2026-12-09): the founders may be sworn from day one, for a week's wage (core/oath.js). `op.founder` marks them,
    // read off their first history line ('Day 1: one of the founding crew', which every founder got). No notice for an old
    // game: the runner's page offers the ceremony.
    for (const op of state.crew ?? []) if (op.history?.[0] === 'Day 1: one of the founding crew') op.founder = true;
    state.version = 112;
  }
  if (state.version === 112) {
    // v113 (2026-12-09): Lone Wolf, a born trait (data/traits.js). A fight runner carries `lone` ({ hit, nerve } or null; core/fight.js
    // aloneIn). A fight in progress was built without it and plays on as it began: nobody in it is a Lone Wolf yet.
    const b = state.activeMission?.battle;
    if (b?.engine === 2) {
      for (const r of [...(b.runners ?? []), ...(b.standby ? [b.standby] : []), ...(b.reinforce ?? []).map((h) => h.runner)]) if (r) r.lone ??= null;
    }
    state.version = 113;
  }
  if (state.version === 113) {
    // v114: the Liner, the laser blaster (2026-12-10; data/gear.js GEAR.liner, data/gearLooks.js LINER_LOOKS). The armoury's shelf gains
    // this week's Liners at once, as the bows came in at v108. A runner's `track.liner` (jobs carrying one) starts missing, read as 0. A
    // fight saved mid-round has no Liner on it: its runners' missing `liner`, `bankHit`, `overHit` and `vent` read as none.
    if (state.armoury && !state.armoury.offers?.some((o) => o.type === 'liner')) (state.armoury.offers ??= []).push(...stockShelf(state, 'liner'));
    state.version = 114;
  }
  if (state.version === 114) {
    // v115 (2026-12-10): a Liner is built from parts (core/looks.js linerParts; owner: "Build from parts, add the Spine, looks only").
    // Every Liner already in the game (the stash, a runner's gear, the shelf, anywhere else an item sits) gets parts rolled from its
    // frame and its own key, so it keeps its name, finish and beam. Looks only: nothing in a fight reads them.
    const seen = new Set();
    const walk = (v) => {
      if (!v || typeof v !== 'object' || seen.has(v)) return;
      seen.add(v);
      if (v.type === 'liner' && v.look && !v.look.parts) v.look.parts = partsFor(state, v.uid ?? v.oid ?? v.name ?? 'liner', v.look);
      for (const x of Array.isArray(v) ? v : Object.values(v)) walk(x);
    };
    walk(state);
    state.version = 115;
  }
  if (state.version === 115) {
    // v116 (2026-12-10): rifles and sidearms are built from parts too (core/looks.js gunParts; owner: "Do the same parts idea for rifles
    // and sidearms"). This week's shelf gets its parts now; a gun anyone already owns keeps its look (no parts: every slot is its
    // frame's own, drawn as before), so nothing a player has changes under them. Looks only.
    for (const o of state.armoury?.offers ?? []) if ((o.type === 'rifle' || o.type === 'pistol') && o.look && !o.look.parts) o.look.parts = partsFor(state, o.oid ?? o.name ?? o.type, o.look, o.type);
    state.version = 116;
  }
  if (state.version === 116) {
    // v117 (2026-12-09; v113 on its branch, renumbered as main took v113-v116 first): a hall's rooms are slots on its
    // buildings' floors (core/hallrooms.js; docs/mockups/2026-12-09-hall-rooms/).
    // `hall.beds` becomes dorms (each building's share of the beds, as the floor laid them: 8 = two dorms of 4, 2 = a dorm of 2);
    // a bunk room becomes the extra bunks (`hall.extraBeds`, its two beds in a dorm); every other room placed on the floor's
    // squares moves to a slot in the building it stood in, kept as built (a building short of slots gets a floor, free).
    // Defences and posts stay where they are. The bed count, and so the roster limit, comes out the same.
    for (const hall of state.halls ?? []) {
      if (hall.rooms) continue;
      const site = hallMap(hall.district);
      roomsFromFloor(hall, (id) => id === 'bunks' || PIECES[id]?.kind === 'room', (b) => partAt(site, b.x, b.y)?.id ?? null);
    }
    syncHalls(state);
    state.version = 117;
  }
  if (state.version === 117) {
    // v118 (v111 on its branch, renumbered as main took v111-v117 first): the sniper (2026-12-09; docs/BATTLES.md "The sniper every
    // round"). A fight in progress whose overwatch is a rifle gets the sniper's HP on the perch (b.overwatch.hp/max, as core/runfight.js
    // sets them at a fight's start: maxHp less a light wound). Their shots since they last moved (`shots`), `loud`, `down`, their `order`
    // and the run's `am.overwatch.off` arrive missing and read as none: no shot counted yet, not loud, on the perch, picking off.
    const b = state.activeMission?.battle;
    const ow = b?.engine === 2 ? b.overwatch : null;
    if (ow && ow.kit === 'rifle' && ow.max == null) {
      const op = (state.crew ?? []).find((o) => o.id === ow.id);
      ow.max = op ? maxHp(op) : FIGHT.minHp;
      ow.hp = Math.max(1, ow.max - (op?.condition?.injury === 'light' ? FIGHT.lightWoundHp : 0));
    }
    state.version = 118;
  }
  if (state.version === 118) {
    // v119 (v112 on its branch): the two rifles (owner, 2026-12-10; docs/mockups/2026-12-10-two-rifles/). The frame decides: a rifle on a
    // carbine or bullpup frame becomes an assault rifle (type `assault`, the inside gun, no overwatch), the rest stay `rifle`, now the long
    // rifle. Its look (parts included, v116), name, tier and perks are kept; the bag's cell stays where it was (the assault rifle takes two
    // cells, so it still fits). A rifle carried by someone on overwatch with a rifle on a job in progress (here or away) stays a long rifle,
    // so the perch they hold keeps its kit.
    const onPerch = new Set([state.activeMission, ...(state.awayJobs ?? []).map((j) => j?.mission)].filter((am) => am?.overwatch?.kit === 'rifle').map((am) => am.overwatch.id));
    const short = (i) => i?.type === 'rifle' && ['carbine', 'bullpup'].includes(i.look?.frame);
    const people = [...(state.crew ?? []), ...(state.freelancers ?? [])].filter((op) => op && !onPerch.has(op.id));
    for (const item of [...(state.stash ?? []), ...people.flatMap((op) => carried(op))].filter(short)) item.type = 'assault';
    for (const o of (state.armoury?.offers ?? []).filter(short)) o.type = 'assault';
    state.version = 119;
  }
  if (state.version === 119) {
    // v120 (v113 on its branch): Suppress (owner, 2026-12-10; docs/BATTLES.md "Suppress"). A fight runner gains `suppressUsed` (magazines
    // spent this fight) and `suppressing` (in the open this round); a fight saved before reads both missing as 0 and false, so nothing to fill.
    state.version = 120;
  }
  if (state.version === 120) {
    // v121 (2026-12-10): the born traits after Lone Wolf and the Duelist (data/traits.js, data/specialisations.js). A fight runner carries
    // `born` (Pack Animal, Machine Hater, Finisher: core/fight.js bornFight) and `duel` (the Duelist, fighting close). A fight in progress was
    // built without them and plays on as it began: null on everyone. Overwatch's `lookout` reads missing as false; `op.track.close` starts at 0.
    for (const b of [state.activeMission?.battle, ...(state.awayJobs ?? []).map((j) => j?.mission?.battle)]) {
      if (b?.engine !== 2) continue;
      for (const r of [...(b.runners ?? []), ...(b.standby ? [b.standby] : []), ...(b.reinforce ?? []).map((h) => h.runner)]) if (r) { r.born ??= null; r.duel ??= null; }
    }
    state.version = 121;
  }
  if (state.version === 121) {
    // v122 (v121 on its branch): a Wall or Hall of Legends entry keeps `page`, a copy of the whole runner on the day they died or retired (core/record.js
    // pageCopy), for their page (owner, 2026-12-11). What was thrown away before cannot come back: an older entry has none, and its
    // page shows the short record it kept.
    state.version = 122;
  }
  if (state.version === 122) {
    // v123 (v122 on its branch, renumbered as main took v122 first; 2026-12-11): the second born batch, the Sapper and the Firestarter
    // (data/traits.js, data/specialisations.js). A fight runner carries `sapper` (a breaching charge to throw in round 1) and `fire` (the
    // Firestarter's longer burning); a fight in progress was built
    // without them and plays on as it began: null on everyone. `born` gains keys for Opener, Crowd Fighter and Plate Reader that read
    // missing as 0, a burning status's `fire` reads missing as false, and `op.track.charges` / `op.track.incendiary` start at 0.
    for (const b of [state.activeMission?.battle, ...(state.awayJobs ?? []).map((j) => j?.mission?.battle)]) {
      if (b?.engine !== 2) continue;
      for (const r of [...(b.runners ?? []), ...(b.standby ? [b.standby] : []), ...(b.reinforce ?? []).map((h) => h.runner)]) if (r) { r.sapper ??= null; r.fire ??= null; }
    }
    state.version = 123;
  }
  if (state.version === 123) {
    // v124 (v121 on its branch, then v122, v123): a raid's raiders are fixed when its call is posted (2026-12-11, `raid.kinds`, core/raids.js raidKinds), so the call says who is on
    // the stairs and the fight brings exactly them. A raid called before has none; its fight works them out from the threat, as it did.
    state.version = 124;
  }
  if (state.version === 124) {
    // v125 (v121 on its branch, renumbered as main took v121-v124 first): Ice Rounds (2026-12-11; docs/BATTLES.md "Cryo: chilled and frozen").
    // A fight's enemies gain `chilled` and `frozen`, and a threat may carry `late` or `held`; a fight saved before has none of them and the
    // engine reads a missing one as none. Nothing to write.
    state.version = 125;
  }
  if (state.version === 125) {
    // v126 (v122 on its branch; 2026-12-11): Grenadier, a born trait (data/traits.js). A fight runner carries `grenadier` (core/fight.js
    // runnerOf; the 'throw' case reads it). A fight in progress was built without it and plays on as it began: nobody in it is a Grenadier yet.
    for (const b of [state.activeMission?.battle, ...(state.awayJobs ?? []).map((j) => j?.mission?.battle)]) {
      if (b?.engine !== 2) continue;
      for (const r of [...(b.runners ?? []), ...(b.standby ? [b.standby] : []), ...(b.reinforce ?? []).map((h) => h?.runner)]) if (r) r.grenadier ??= false;
    }
    state.version = 126;
  }
  if (state.version === 126) {
    // v127 (v123 on its branch; 2026-12-12; DESIGN.md 2026-12-12 "Five shared ability slots"): a build is { moves, payload, passives }
    // (data/builds.js), five shared slots, in place of { move, payload }; a held move becomes the first of `moves`. A fight runner's `moved`
    // (its one move spent) becomes `used`, each move's uses spent by id: a fight in progress whose move was spent keeps it spent.
    const slots = (bd) => (bd && typeof bd === 'object' && !Array.isArray(bd.moves) ? { moves: bd.move ? [bd.move] : [], payload: bd.payload ?? null, passives: [] } : bd);
    for (const op of [...(state.crew ?? []), ...(state.memorial ?? [])]) if (op?.build) op.build = slots(op.build);
    for (const e of [...(state.memorial ?? []), ...(state.hall ?? [])]) if (e?.page?.build) e.page.build = slots(e.page.build); // the page a Wall or Hall entry keeps (v122)
    for (const am of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j?.mission)]) {
      const b = am?.battle;
      if (b?.engine !== 2) continue;
      for (const r of [...(b.runners ?? []), ...(b.standby ? [b.standby] : []), ...(b.reinforce ?? []).map((h) => h?.runner)]) {
        if (!r) continue;
        const was = r.build?.move;
        r.build = slots(r.build ?? null);
        r.used ??= r.moved && was ? { [was]: 1 } : {};
        delete r.moved;
      }
    }
    state.version = 127;
  }
  if (state.version === 127) {
    // v128 (v121 on its branch, renumbered as main took v121-v127 first): the Anchor's Book becomes the city's top fifty (2026-12-13; DESIGN.md "the top fifty"). A stored list's entries carried a
    // grade S to D in order (best grade first); each becomes a rank, its place in that order, with no move to show (`by` 0). The kept
    // street scores (`base`) were on the old scale, so they are dropped and next month's Ones to watch start fresh.
    const toRank = (list) => (list ?? []).map((e, i) => { const { grade, ...rest } = e; return { ...rest, rank: e.rank ?? i + 1, by: e.by ?? 0 }; });
    const book = state.rivals?.book;
    if (book) {
      book.entries = toRank(book.entries).map((e) => ({ ...e, move: ['up', 'down'].includes(e.move) ? 'steady' : e.move }));
      if (book.prev) book.prev.entries = toRank(book.prev.entries).map(({ by, ...e }) => e);
      book.base = {};
    }
    state.version = 128;
  }
  if (state.version === 128) {
    // v129 (2026-12-14; DESIGN.md "Call me to watch fights"): a crew sent away may call you to watch its fights (`watchFights`, core/autorun.js
    // sendOff). Jobs already out were sent before the choice existed, so they keep fighting on their own: off, not the plan's default.
    for (const j of state.awayJobs ?? []) if (j?.mission && j.mission.watchFights === undefined) j.mission.watchFights = false;
    if (state.activeMission?.away && state.activeMission.watchFights === undefined) state.activeMission.watchFights = false;
    state.version = 129;
  }
  if (state.version === 129) {
    // v130 (2026-12-15; DESIGN.md "Raids in waves, built"): a raid called on the day keeps its waves (`raid.waves`, core/raids.js raidWaves) and a
    // raid fight its wave state (`battle.waves`). Nothing to fill: a raid called before this has `kinds` and no `waves`, so it comes all at once
    // as it was called (core/raids.js startRaidFight), and a raid fight in progress has no `waves` and ends the old way.
    state.version = 130;
  }
  if (state.version === 130) {
    // v131 (2026-12-15; DESIGN.md "Help arrives in a raid"): a big raid's fight may hold `battle.help` (who could be sent for, and when they
    // were) and help in `battle.reinforce` marked `help`. Nothing to fill: a fight saved before this has no `help`, so it offers none.
    state.version = 131;
  }
  if (state.version === 131) {
    // v132 (2026-12-16; DESIGN.md "The shotgun's picks"): the shotgun (data/gear.js GEAR.shotgun, data/gearLooks.js SHOTGUN_LOOKS,
    // built from parts). The armoury's shelf gains this week's shotguns at once, as the Liners came in at v114. A fight saved mid-round
    // has no shotgun on it: its runners' missing `shotgun` and the fight's missing `shotgunHeard` read as none.
    if (state.armoury && !state.armoury.offers?.some((o) => o.type === 'shotgun')) (state.armoury.offers ??= []).push(...stockShelf(state, 'shotgun'));
    state.version = 132;
  }
  if (state.version === 132) {
    // v133 (2026-12-16; DESIGN.md "The shotgun's cone, built"): a fight may hold `battle.stepCall` (the player's word on a shotgun's stance) and a
    // runner `stepOut` (the group they stepped out to) and `inOpen` (in the open this round). Nothing to fill: missing reads as none, so a
    // fight saved before this has everyone in cover and every shotgun on its own call.
    state.version = 133;
  }
  if (state.version === 133) {
    // v134 (2026-12-17; DESIGN.md "The shotgun's pieces, built"): a runner's `track.shotgun` counts jobs on the inside team carrying a shotgun
    // (the gate for Slug, Knocked Back and Both Barrels), and an enemy in a fight may hold `knocked` (the round its cover is a step worse).
    // Nothing to fill: a missing count reads as 0 and a missing `knocked` as not knocked back.
    state.version = 134;
  }
  if (state.version === 134) {
    // v135 (2026-12-19; DESIGN.md "The way out, built"): a job may wait on `pending.kind: 'wayout'` (how to fight out after going loud); a fight
    // may hold `run` (Run and gun), `helpShot`/`helpShotDone` (Dig in's arrival shot), and a runner `runSteps`, `downBy`, `carriedBy` and
    // `carrying`. Nothing to fill: missing reads as none, so a fight saved before this plays as it did. A loud job saved with its breakout
    // queued after the way-out marker still runs it there.
    state.version = 135;
  }
  if (state.version === 135) {
    // v136 (2026-12-19; DESIGN.md "Inside floors, slice 2"): a job may hold `insideFloor` ({ tower, floor }: its fight is on a tower floor,
    // core/towerfloor.js), and a fight's `spots` may hold `helpDoor` (the way the runner sent for comes in). Nothing to fill: a fight saved
    // before this has no helpDoor, so its help still comes in from behind the crew, and a job without insideFloor stays on its own map.
    state.version = 136;
  }
  if (state.version === 136) {
    // v137 (2026-12-19; DESIGN.md "Inside floors, slice 4"): a fight on a tower floor holds `inside` ({ floor, way }: its floor's number and
    // the way the help comes in), read for the floor's own words; the root holds `insideSeen` (the once-only line about the dark has been
    // said). A fight saved mid-round on a floor gets its `inside` from the job's `insideFloor`. A save that has watched a fight on a floor
    // already counts as having seen the line; any other starts unseen.
    const fill = (am) => {
      if (!am?.insideFloor || !am.battle || am.battle.inside) return false;
      const f = am.insideFloor;
      am.battle.inside = { floor: f.floor, way: towerFloor(f.tower, f.floor).fight.helpWay };
      return true;
    };
    const watched = fill(state.activeMission);
    for (const j of state.awayJobs ?? []) fill(j?.mission);
    state.insideSeen = state.insideSeen ?? watched;
    state.version = 137;
  }
  if (state.version === 137) {
    // v138 (2026-12-20; DESIGN.md "Inside floors: the target room"): a job may fight round a room other than the server room
    // (data/towers.js INSIDE_FIGHTS `room`), held on its floor (`am.insideFloor.room`) and its fight (`b.inside.room`). A floor already
    // made has neither: it keeps its server room (the floor round another room would be laid out afresh, and the fight's spots with it).
    state.version = 138;
  }
  if (state.version === 138) {
    // v139 (2026-12-20; DESIGN.md "Inside floors: the floor is the job's"): an inside job's floor is set as the crew reaches the zone
    // inside (`am.insideFloor.lay` 2: the target away from the lift, the ground reaching it), with a `floor` event in the log, and a fight on
    // a floor rides the lift (`b.ride` 'lift'). A floor already made has no `lay` and is laid out as it was (lay 1), its fight's spots with
    // it; a run saved mid-walk without a floor stays on the street until its way-out fight, as before.
    state.version = 139;
  }
  if (state.version === 139) {
    // v140 (2026-12-20; DESIGN.md "Enemy spots off the crew's lift"): a job's floor is now laid out as `lay` 3, which keeps the enemies' spots
    // 40 or more from the passenger lift's doors (`site.fight.keepOff`). A floor already made keeps the `lay` it was saved with (2, or none for
    // 1), so a walk or a fight under way stands where it stood; nothing to change.
    state.version = 140;
  }
  if (state.version === 140) {
    // v141 (2026-12-20; DESIGN.md "Glass as cover, step 1: spots at the glass"): a job's floor is now laid out as `lay` 4, which puts hidden
    // panes just inside the glass rooms on the fight's ground (half cover; a spot there carries `pane`). A floor already made keeps the `lay`
    // it was saved with, and a fight under way keeps its spots (`b.spots`), so a walk or a fight stands where it stood; nothing to change.
    state.version = 141;
  }
  if (state.version === 141) {
    // v142 (2026-12-21; DESIGN.md "Glass as cover, step 3: a shot breaks a pane"): a landed shot on someone at a pane shoots it out
    // (`b.panes`, the panes broken). A fight under way starts with none broken.
    for (const m of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j?.mission)]) if (m?.battle?.engine === 2) m.battle.panes ??= [];
    state.version = 142;
  }
  if (state.version === 142) {
    // v143 (2026-12-22; DESIGN.md "Traits and a skill that draw fire"): a runner in a fight may hold `notice` (Loudmouth, Over Here, Quiet
    // Company: core/fight.js noticeOf), and `build.passives` holds real ids. A fight under way has none and plays on as it was.
    for (const op of state.crew ?? []) if (op?.build) op.build.passives ??= [];
    state.version = 143;
  }
  if (state.version === 143) {
    // v144 (2026-12-22; DESIGN.md "Settling it on a roof, slice 1"): `state.feuds`, what stands between our runners and other tongs'
    // (core/feuds.js). Nobody has any history yet.
    state.feuds ??= newFeuds();
    state.version = 144;
  }
  if (state.version === 144) {
    // v145 (2026-12-23; DESIGN.md "Rooftop maps"): two Old Town jobs are now on the roofs (data/rooftops.js). A fight of theirs under way was
    // laid out on the street it had; everyone gets a place on the roof for the same part of the job, or they would be drawn over the drop.
    for (const am of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j?.mission)]) {
      const b = am?.battle;
      if (!['eviction', 'before_the_fault'].includes(am?.templateId) || !b?.spots?.zone) continue;
      b.spots = fightStage(templateById(am.templateId).district, am, b.spots.zone, b.runners.length);
      delete b.places; // this round's places, kept by number on the old list
    }
    state.version = 145;
  }
  if (state.version === 145) {
    // v146 (2026-12-23; DESIGN.md "The one against one, watched"): a challenge has four answers (how to fight, or drop it), and one that was
    // fought keeps its fight on the message (`payload.duel`, core/roofduel.js). An open one gets the new answers; an old one has no fight to show.
    for (const m of state.inbox ?? []) {
      if (m?.kind !== 'rooftop' || m.resolved) continue;
      const p = state.feuds?.pairs?.find((x) => x.id === m.payload?.pairId); const who = p && peopleOf(state, p);
      if (who) m.options = rooftopOptions({ runner: who.op.handle, rival: who.card.name });
    }
    state.version = 146;
  }
  if (state.version === 146) {
    // v147 (2026-12-23; DESIGN.md "Traits do what their cards say"): a runner in a fight may hold `steady` (Steady Hands: core/fight.js mend).
    // A fight under way has none and plays on as it was; nothing to change.
    state.version = 147;
  }
  if (state.version === 147) {
    // v148 (2026-12-24; DESIGN.md "Journeys"): an expedition holds its fights, the next one's terms and what the crew carries. A crew already
    // out was sent on the old terms (no fights on the way), so it plays its days out and brings the goal home; a call it had waiting is closed.
    for (const e of state.expeditions?.active ?? []) {
      if (!e || e.fights) continue;
      Object.assign(e, { fights: [], edge: 0, haul: { cash: 0, items: [] }, waiting: false });
      for (const m of state.inbox ?? []) if (m?.kind === 'expedition' && !m.resolved && m.payload?.expeditionId === e.id) Object.assign(m, { resolved: true, blocking: false, read: true });
    }
    state.version = 148;
  }
  if (state.version === 148) {
    // v149 (2026-12-25; DESIGN.md "Small fights on the street"): a journey's fights before the last happen on the day with nothing to answer,
    // and keep `replay` (and `through` when they were got past, not won). A call waiting on one is closed; they fight it the next day. A
    // small fight already on screen is played out on the terms it started on.
    for (const e of state.expeditions?.active ?? []) {
      const fight = Array.isArray(e?.fights) ? e.fights.find((f) => !f.done) : null;
      if (!e?.waiting || !fight || fight.last || state.activeMission?.expedition === e.id) continue;
      e.waiting = false;
      for (const m of state.inbox ?? []) if (m?.kind === 'expedition' && !m.resolved && m.payload?.expeditionId === e.id) Object.assign(m, { resolved: true, blocking: false, read: true });
      // Their day is already in the log as a call: it is told again when they fight it.
      e.log = (e.log ?? []).filter((l) => !(l.day === fight.day && l.tone === 'bad'));
    }
    state.version = 149;
  }
  if (state.version === 149) {
    // v150 (2026-12-25; DESIGN.md "Playing hurt"): a runner near the end of a serious wound is patched up (`condition.patched`, set by the next
    // day's tick), and a job keeps who went out like that (`patched`) and which of them went down (`patchedDown`). Nobody out now was sent hurt.
    for (const m of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j?.mission)].filter(Boolean)) { m.patched ??= []; m.patchedDown ??= []; }
    state.version = 150;
  }
  if (state.version === 150) {
    // v151 (2026-12-25; DESIGN.md "A runner nobody sent for"): a job may keep who turned up uncalled in one of its fights (`uncalled`), and a
    // fight's runner may be one of them (`guest`). Nothing to fill: a job or a fight saved before this has had nobody turn up.
    state.version = 151;
  }
  if (state.version === 151) {
    // v152 (2026-12-27; DESIGN.md "The Nines"): a journey may have gone to a place by name (`place`, data/expeditions.js EXPEDITION_PLACES).
    // Nothing to fill: every journey out before this is on its district's streets.
    // Also v152 (2026-12-28; DESIGN.md "Nobody runs back on a run and gun", built side by side): a runner in a fight may hold `runFrom`, `runWas` and `runAt` (the places
    // they reached on the run to the van). Nothing to fill: a run saved before this is placed the old way until its next round.
    state.version = 152;
  }
  if (state.version === 152) {
    // v153 (2026-12-28; DESIGN.md "Keeping order in the Nines"): who is there, their log and pay (core/nines.js). Nobody is there yet;
    // Auntie Fung asks on the next day's tick. A crew already on a journey there carries on.
    state.nines ??= newNines();
    state.version = 153;
  }
  if (state.version === 153) {
    // v154 (2026-12-29; DESIGN.md "The Nines is always open"): no more waiting for trouble, so its days and its warnings go; `open` is now `asked`.
    const { open, trouble, ...kept } = state.nines ?? newNines();
    state.nines = { ...newNines(), ...kept, ...(open == null ? {} : { asked: open }) };
    state.inbox = state.inbox.filter((m) => !m.id.startsWith('nines-trouble-'));
    state.version = 154;
  }
  if (state.version === 154) {
    // v155 (2026-12-29; DESIGN.md "More floors for the two jobs with a named one"): a job on a floor its brief names holds which layout of it
    // (`am.insideFloor.plan`). Nothing to fill: a floor already made has none and is laid out as it was.
    state.version = 155;
  }
  if (state.version === 155) {
    // v156 (2026-12-29; DESIGN.md "The way through the Nines"): a journey there may hold `turns` ({ day: 'on' | 'up' | 'down' }), the ways the player
    // said to take (core/ninesMaze.js). Absent until they do, so nothing to fill; a journey already there gets its maze from the seed.
    state.version = 156;
  }
  if (state.version === 156) {
    // v157 (2026-12-29; DESIGN.md "Gangs and neighbours in the Nines"): how the Nines feels (`nines.mood`), in the middle to begin with. A journey may hold
    // `favour` ({ day, ask }) and `answers` ({ day: choice }), and a fight `gang`, `plain` and `past`; one already out has none and goes on as it was.
    state.nines = { ...newNines(), ...(state.nines ?? {}) };
    state.version = 157;
  }
  if (state.version === 157) {
    // v158 (2026-12-31; DESIGN.md "Exploring the Nines"): keeping order became a run that goes deeper every day. Whoever was there sets out from today,
    // staying until called as before, with this week's pay in the bag.
    const { owed = 0, crewIds = [], ...kept } = state.nines ?? {};
    const fresh = newNines();
    state.nines = { ...fresh, ...kept, crewIds, ...(crewIds.length ? { since: state.day, back: 'call', bag: { ...fresh.bag, cash: owed } } : {}) };
    if (!crewIds.length && owed) state.cash += owed;
    state.version = 158;
  }
  if (state.version === 158) {
    // v159 (2026-12-31; DESIGN.md "Ranks, D to S"): a runner's highest rank (`op.rankBest`; S is for life), set quietly to what they are today so an old
    // save opens with no news of it; S-ranks waiting for their moment (`state.sRanks`); and the other tongs' S-ranks (`card.star`, core/stars.js).
    for (const op of [...(state.crew ?? []), ...seatedOps(state)]) op.rankBest ??= rankFor(op.stats);
    state.sRanks ??= [];
    chooseStars(state);
    state.version = 159;
  }
  if (state.version === 159) {
    // v160 (2026-12-30; DESIGN.md "The Lucky Tide"): which of the ship's rooms have been seen (`luckyTide.found`). Nobody has been aboard yet. A journey
    // there may hold `tide` ('low' | 'high') and always `turns`; one already out is somewhere else.
    state.luckyTide ??= newShip();
    state.version = 160;
  }
  if (state.version === 160) {
    // v161 (2026-12-31; DESIGN.md "The even climb to S"): a job keeps what it has taught each runner (`learned`: runner id -> stat -> points,
    // core/development.js JOB_CAP). One already out starts from nothing. Nobody's stats or banked progress change.
    for (const m of [state.activeMission, ...(state.awayJobs ?? []).map((j) => j?.mission)].filter(Boolean)) m.learned ??= {};
    state.version = 161;
  }
  if (state.version === 161) {
    // v162 (2026-12-31; DESIGN.md "Rooftops, slice 3"): `state.feuds.shown`, the ability a rival has used on a roof, by their runnerId. Nobody had one before.
    if (state.feuds) state.feuds.shown ??= {};
    state.version = 162;
  }
  if (state.version === 162) {
    // v163 (2026-12-31; DESIGN.md "The people aboard the Lucky Tide"): a journey there may hold `meets` (who or what is in its way, by day), `met` (what was
    // done about it) and `rise` (how the water stands). One already aboard goes on without any, as it was sent, so there is nothing to fill in.
    state.version = 163;
  }
  if (state.version === 163) {
    // v164 (2027-01-02; DESIGN.md "Rooftops, three against three"): `state.feuds.teamAsked`, the day of the last duel between tongs. Nobody has asked for one yet.
    if (state.feuds) state.feuds.teamAsked ??= 0;
    state.version = 164;
  }
  if (state.version === 164) {
    // v165 (2027-01-01; DESIGN.md "Runner levels"): `op.xp`, all the work a runner has done (core/runnerLevel.js). Counted from their jobs with
    // us, a pro from level 4 and a veteran from 12 at least; no messages. Hired help has none. A waiting "levelled up" message takes the new words.
    for (const op of state.crew ?? []) if (!op.freelance) op.xp = Math.max(op.xp ?? 0, startXp(op));
    for (const m of state.inbox ?? []) if (m?.kind === 'levelup') m.subject = (m.subject ?? '').replace(/ levelled up$/, ' can learn a new skill');
    state.version = 165;
  }
  if (state.version === 165) {
    // v166 (2027-01-02; DESIGN.md "Rooms worth finding"): the Lucky Tide counts how often its boss has been beaten (`wins`) and when the tong was thanked for
    // seeing it all (`coat`). Its five special rooms give something the day they are found, so one a crew has already been past is there to find again. A
    // journey there may hold `ladder`, `bow` and `rooms`; one already aboard goes on without.
    state.luckyTide = { ...newShip(), ...state.luckyTide, found: { ...(state.luckyTide?.found ?? {}) } };
    for (const q of Object.values(shipOf(state.seed).special)) delete state.luckyTide.found[q];
    state.version = 166;
  }
  if (state.version === 166) {
    // v167 (2027-01-02; DESIGN.md "Veteran at level 10"): `state.newVeterans`, whose veteran moment is waiting. A pro already past level 10 becomes one
    // now, with one message for all of them and no moment; nobody loses the title.
    state.newVeterans ??= [];
    const made = (state.crew ?? []).filter((op) => op?.stats && promoteVeteran(op));
    for (const op of made) op.history = [...(op.history ?? []), `Day ${state.day}: became a veteran`];
    if (made.length) state.inbox?.unshift({ id: `veterans-${state.day}`, type: 'crew', day: state.day, ...oldVeterans(made.map((o) => o.handle)), blocking: false, read: false });
    state.version = 167;
  }
  repairCrewsOut(state);
  return state;
}

/**
 * Crews out (hands-off jobs and expeditions) are the state most likely to be half-written: a save interrupted while
 * a crew was being sent, or a field a later version added. Runs on every load, whatever the version, and only fills
 * what is missing; a well-formed save comes out unchanged. An entry that can't be played on (no mission, no id, no
 * crew list) is dropped and its crew come home. Research, 2026-11-26: Guild Management Simulator broke saves three
 * times on exactly this (docs/research/management-games-comparators.md).
 */
function repairCrewsOut(state) {
  // A dropped entry's crew come home today. Crew away for any other reason (scouting, contracts, missing after a fight)
  // are left alone; anyone whose entry was lost without a crew list comes home on their own return day as usual.
  const home = (ids) => {
    for (const id of ids) {
      const op = (state.crew ?? []).find((o) => o?.id === id);
      if (op?.condition && (op.condition.awayUntil ?? 0) > state.day) op.condition.awayUntil = state.day;
    }
  };
  if (!Array.isArray(state.awayJobs)) state.awayJobs = [];
  // Nobody inside is on the crew any more: they were let go while out on it (possible until 2026-12-25), and every Continue threw.
  const gone = (ids) => ids.length > 0 && !ids.some((id) => (state.crew ?? []).some((o) => o?.id === id));
  state.awayJobs = state.awayJobs.filter((j) => {
    if (j?.mission && typeof j.mission === 'object' && Array.isArray(j.mission.crewIds) && !gone(j.mission.crewIds)) return true;
    if (Array.isArray(j?.mission?.crewIds) && gone(j.mission.crewIds)) lostJob(state, j.mission);
    if (j?.mission && typeof j.mission === 'object') home(crewOfRun(j.mission));
    return false;
  });
  for (const j of state.awayJobs) {
    j.mission.away ??= { beats: 0 };
    j.waiting ??= false;
  }
  if (!state.expeditions || typeof state.expeditions !== 'object') state.expeditions = { active: [], seq: 0 };
  const ex = state.expeditions;
  if (!Array.isArray(ex.active)) ex.active = [];
  ex.active = ex.active.filter((e) => {
    if (e && typeof e.id === 'string' && typeof e.goal === 'string' && Array.isArray(e.crewIds)) return true;
    if (Array.isArray(e?.crewIds)) home(e.crewIds);
    return false;
  });
  for (const e of ex.active) {
    e.startDay ??= state.day;
    e.days ??= Math.max(1, (e.endDay ?? state.day + 1) - e.startDay);
    e.endDay ??= e.startDay + e.days;
    e.progress ??= 0;
    e.prize ??= {};
    e.facts ??= {};
    e.log = Array.isArray(e.log) ? e.log : [];
    e.finds = Array.isArray(e.finds) ? e.finds : [];
    e.waiting ??= false;
    if (!Array.isArray(e.fights)) e.fights = [];
    e.edge ??= 0;
    e.haul = { cash: e.haul?.cash ?? 0, items: Array.isArray(e.haul?.items) ? e.haul.items : [] };
  }
  const highest = Math.max(0, ...ex.active.map((e) => Number(String(e.id).replace(/\D/g, '')) || 0));
  ex.seq = Math.max(Number.isFinite(ex.seq) ? ex.seq : 0, highest);

  // A call from a crew that is no longer out can never be answered, and it blocks the day: close it.
  const jobs = new Set([...state.awayJobs.map((j) => j.mission.jobId), state.activeMission?.jobId].filter(Boolean));
  const trips = new Set(ex.active.map((e) => e.id));
  for (const m of state.inbox ?? []) {
    if (!m || m.resolved) continue;
    const orphan = (m.kind === 'callin' && !jobs.has(m.payload?.jobId)) || (m.kind === 'expedition' && !trips.has(m.payload?.expeditionId));
    if (orphan) { m.resolved = true; m.read = true; }
  }
}

/** Everyone a run has out: the inside team and whoever is on overwatch, the wheels or standby. */
/** The job the repair dropped because its crew had all been let go: say so, or it just vanishes from Today (2026-12-27). */
function lostJob(state, m) {
  const name = m.variant?.title ?? templateById(m.jobId)?.name ?? 'A job';
  state.inbox = [{
    id: `job-lost-${m.jobId}-${state.day}`, type: 'job', day: state.day, subject: `${name} is called off`,
    body: 'Every runner on this job has left your tong, so there is nobody to finish it. The job pays nothing, and there will be no report.',
    blocking: false, read: false,
  }, ...(Array.isArray(state.inbox) ? state.inbox : [])];
}

function crewOfRun(m) {
  return [...(m.crewIds ?? []), m.overwatch?.id, m.wheels, m.standby?.id].filter(Boolean);
}
