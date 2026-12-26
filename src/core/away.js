// Away jobs, day by day (DESIGN.md 2026-11-04, "away-crew call-ins"). Pure logic.
//
// A crew sent away (autorun.js sendOff) plays its job a share at a time: each day it takes the
// steps up to that day's stopping point, a story beat (`stopAt`). Days with no beat to reach are
// quiet: casing the place or lying low. On the last day the job ends and the report comes back.
//
// When a step needs the player (needsPlayer: a crisis under "risky" or "every", a critical, a
// call-in like death's door), the crew waits and a blocking message asks for the call. Taking the
// call (takeCall) puts the job on the watch screen, where the usual call-in cards decide it. From
// there the player hands it back (letThemRun) or takes command and plays the rest now (takeCommand).
// One job can be live at a time (state.activeMission); time can't move while it is.
//
// The death rule holds: a critical on an away job is a call-in, so death still only follows a choice
// the player made; crews on "never" extract on their own, as hands-off crews always have.

import { templateById } from './jobs.js';
import { closeMission, resolvePending } from './mission.js';
import { expiryAnswer } from './runfight.js';
import { autoStep, needsPlayer, dayDone, beatsByDay, fightCallDue } from './autorun.js';

export { dayDone };
import { QUIET_LINES } from '../data/away.js';
import { jobDayLine, startFacts, capLog } from './advlog.js';
import { mapsOf, stopOf, runSite, MULTI_MAP } from './multimap.js';
import { copyState } from './copy.js';

const crewOf = (s, am) => [...new Set([...am.crewIds, am.overwatch?.id, am.wheels, am.standby?.id])].filter(Boolean).map((id) => s.crew.find((o) => o.id === id)).filter(Boolean);
const names = (ops) => (ops.length > 1 ? `${ops.slice(0, -1).map((o) => o.handle).join(', ')} and ${ops.at(-1).handle}` : ops[0]?.handle ?? 'The crew');
const firstSentence = (text = '') => (/^.*?[.!?](?=\s|$)/.exec(text)?.[0] ?? text);

/**
 * One or two lines for what the crew did today (the crew-out card): the day's log line (core/advlog.js)
 * first, then what the job's own story said (a report or a beat); a quiet placeholder if there's neither.
 */
function dayLines(s, am, fromEvent, logLine = null) {
  const today = (am.events ?? []).slice(fromEvent);
  const said = today.filter((e) => e.report).map((e) => e.report);
  const beat = today.filter((e) => e.kind === 'beat').at(-1);
  const story = said.length ? said.slice(-2) : beat ? [firstSentence(beat.text)] : [];
  if (logLine) return { lines: [logLine.text, ...story.slice(-1)], quiet: !story.length };
  if (story.length) return { lines: story, quiet: false };
  const lead = crewOf(s, am)[0];
  const line = QUIET_LINES[(s.day + am.jobId.length) % QUIET_LINES.length];
  return { lines: [line.replace('{lead}', lead?.handle ?? 'The crew')], quiet: true };
}

/**
 * The day's log line for a crew out (the adventure log, slice 1): one a day, kept on the job's own
 * state (am.advlog: the trip's facts and its last LOG_KEEP lines) so the report can show the days out.
 * Once per day: a job waiting on a call doesn't write the same day twice.
 */
function writeLog(s, am, d) {
  if (templateById(am.templateId).maps) return null; // a multi-map job's stops are its log (core/multimap.js)
  am.advlog ??= { facts: startFacts(s.seed, am.jobId, templateById(am.templateId).district), log: [] };
  if (am.advlog.log.some((l) => l.day === d)) return am.advlog.log.find((l) => l.day === d);
  const line = jobDayLine({ seed: s.seed, tripId: am.jobId, day: d, crew: crewOf(s, am), district: templateById(am.templateId).district, facts: am.advlog.facts });
  if (!line) return null;
  am.advlog.log.push(line);
  capLog(am.advlog.log);
  return line;
}

/**
 * The fight call (2026-12-14, "Call me to watch fights"): a crew about to start a fight calls so the player can watch it.
 * Never blocking: watching is the player's choice, and a call nobody answers by the next day is a fight the crew fights on its own
 * (advanceAway). payload.fight marks it, so the cards offer Watch the fight and Let them fight it.
 */
function fightCallMessage(s, am) {
  const tpl = templateById(am.templateId);
  const b = am.battle;
  const n = b.enemies?.length ?? 0;
  return {
    id: `callin-${am.jobId}-${s.day}-${am.step}-fight`, type: 'job', kind: 'callin', day: s.day,
    subject: `It's a fight: ${am.variant?.title ?? tpl.name}`,
    body: `${names(crewOf(s, am))} ${am.crewIds.length > 1 ? 'are' : 'is'} about to fight ${n === 1 ? 'one enemy' : `${n} enemies`}. Watch it and give the orders yourself, or let them fight it on their orders. If you carry on without answering, they fight it anyway.`,
    blocking: false, resolved: false, read: false, payload: { jobId: am.jobId, fight: true },
  };
}

/** The blocking message that asks the player to take a crew's call. */
function callMessage(s, am) {
  if (fightCallDue(am)) return fightCallMessage(s, am);
  const tpl = templateById(am.templateId);
  const step = am.queue?.[am.step];
  if (am.watch && step?.type === 'stop') { // a watched long job reaching a stop, or the job itself (2026-11-24)
    const place = step.id === 'finale' ? null : stopOf(tpl, step.id, am).place; // stopOf: a generated place's label, not the { kind, label } object
    return {
      id: `callin-${am.jobId}-${s.day}-${am.step}`, type: 'job', kind: 'callin', day: s.day,
      subject: `${am.variant?.title ?? tpl.name}: day ${am.away?.day ?? 1}`,
      body: place ? `${names(crewOf(s, am))} ${am.crewIds.length > 1 ? 'are' : 'is'} at ${place}. You asked to watch this one.` : `${names(crewOf(s, am))} ${am.crewIds.length > 1 ? 'are' : 'is'} ready to do the job. You asked to watch this one.`,
      blocking: true, resolved: false, read: false, payload: { jobId: am.jobId },
    };
  }
  return {
    id: `callin-${am.jobId}-${s.day}-${am.step}`, type: 'job', kind: 'callin', day: s.day,
    subject: `We need a call: ${am.variant?.title ?? tpl.name}`,
    body: `${names(crewOf(s, am))} ${am.crewIds.length > 1 ? 'are' : 'is'} on the line. Something's come up that's beyond their orders, and they'd like your call. They'll hold until we answer.`,
    blocking: true, resolved: false, read: false, payload: { jobId: am.jobId },
  };
}

/**
 * The day tick for crews out (time.js advanceDay, after the rest of the day). Each away job that
 * isn't waiting on a call takes today's share; a job that ends files its report; a job that needs
 * the player waits with a blocking message. Returns the new state.
 */
export function advanceAway(prev) {
  if (!(prev.awayJobs ?? []).length || prev.activeMission) return prev;
  let s = copyState(prev);
  const keep = [];
  for (const j of s.awayJobs) {
    // An engine-2 dilemma (core/runfight.js) is open until the end of the day it came in; then the crew carries on with its orders (spec 30).
    if (j.waiting && j.mission.pending?.kind === 'dilemma' && (j.mission.pending.day ?? s.day) < s.day) {
      j.waiting = false;
      for (const m of s.inbox) if (m.kind === 'callin' && m.payload?.jobId === j.mission.jobId) { m.resolved = true; m.read = true; }
      s.activeMission = j.mission;
      s = resolvePending(s, expiryAnswer(j.mission.pending));
      j.mission = s.activeMission;
      s.activeMission = null;
    }
    // A fight call nobody answered by the next day (2026-12-14): the crew fought it on their own orders, as if let go.
    if (j.waiting && fightCallDue(j.mission) && callDay(s, j.mission) < s.day) { letGo(s, j); }
    if (j.waiting) { keep.push(j); continue; }
    const am = j.mission;
    if (!am.away) am.away = { beats: 0 }; // a job sent before v35 (save.js) gets one on its first day
    const days = am.days ?? templateById(am.templateId).days;
    const d = s.day - (am.startedDay ?? s.day);
    if (d < 1) { keep.push(j); continue; }
    // A multi-map job (core/multimap.js) plays its stops on the days before the last and its finale on the last:
    // its day's share stops at the finale's first beat, which only joins the queue when the route gets there.
    // One stop a day (2026-11-24, long jobs): a stop past today's share waits for tomorrow; any left play on the last day.
    const tplNow = templateById(am.templateId);
    const routed = !!mapsOf(tplNow, am);
    am.away.beats = Math.max(am.away.beats, routed ? (d >= days ? tplNow.beats.length : 0) : beatsByDay(tplNow.beats.length, days, d));
    if (routed) { am.away.stops = d >= days ? MULTI_MAP.maxStops + 1 : d; am.away.last = d >= days; } // the job itself waits for the last day
    am.away.day = d;
    const logLine = writeLog(s, am, d);
    s = playShare(s, j, keep, logLine);
  }
  s.awayJobs = keep;
  return s;
}

/**
 * Play a crew's share of today from where it stands: up to the day's stopping point, the job's end, or a step that needs
 * the player (then the crew waits, with its call in the inbox). A job that ends files its report; any other goes into `keep`.
 * Returns the new state. Used by the day tick and by letThemFight (the rest of the day after a fight call let go).
 */
function playShare(prev, j, keep, logLine = null, earlier = null) {
  let s = prev;
  const from = (j.mission.events ?? []).length;
  s.activeMission = j.mission;
  for (let guard = 0; guard < 200; guard++) {
    if (s.activeMission.done || dayDone(s.activeMission) || needsPlayer(s)) break;
    const next = autoStep(s);
    if (next === s) break;
    s = next;
  }
  const now = s.activeMission;
  s.activeMission = null;
  if (now.done) {
    // The job ended (the last day, or the crew walked away): the report and pay land now.
    s.activeMission = now;
    return closeMission(s);
  }
  j.mission = now;
  const today = dayLines(s, now, from, logLine);
  j.today = { day: s.day, ...today, ...(earlier?.day === s.day && today.quiet ? { lines: earlier.lines, quiet: earlier.quiet } : {}) };
  if (!dayDone(now)) { // it stopped for the player, not for the night
    j.waiting = true;
    // They're out until the call is answered, and it may be their last day: without this the roster read them as home, and a crew holding
    // on the line could be sent on a second job (2026-12-25). The job's end sets the day they're really back (mission.js finish).
    for (const op of crewOf(s, now)) op.condition.awayUntil = Math.max(op.condition.awayUntil ?? 0, s.day + 1);
    s.inbox.unshift(callMessage(s, now));
  }
  keep.push(j);
  return s;
}

/** The day a crew's open call came in (its message), for the fight call's expiry; today if there is no message. */
function callDay(s, am) {
  return s.inbox.find((m) => m.kind === 'callin' && !m.resolved && m.payload?.jobId === am.jobId)?.day ?? s.day;
}

/** A fight call answered "let them fight it" (or left unanswered): the fight is theirs, on their orders, and the call is closed. Mutates. */
function letGo(s, j) {
  j.waiting = false;
  j.mission.battle.asked = true;
  for (const m of s.inbox) if (m.kind === 'callin' && !m.resolved && m.payload?.jobId === j.mission.jobId) { m.resolved = true; m.read = true; }
}

/** Is this crew out waiting on a fight call (2026-12-14)? The cards offer Watch the fight and Let them fight it. */
export const fightCallOpen = (s, jobId) => {
  const j = (s.awayJobs ?? []).find((x) => x.mission.jobId === jobId);
  return Boolean(j?.waiting && fightCallDue(j.mission));
};

/**
 * Let them fight it (2026-12-14): the crew fights on their own orders, exactly as a crew that never called would, and carries
 * on with the rest of today's share now. Nothing else changes: the same seed gives the same fight whether or not they called.
 */
export function letThemFight(prev, jobId) {
  if (prev.activeMission || !fightCallOpen(prev, jobId)) return prev;
  let s = copyState(prev);
  const j = s.awayJobs.find((x) => x.mission.jobId === jobId);
  letGo(s, j);
  const keep = s.awayJobs.filter((x) => x !== j);
  s = playShare(s, j, keep, null, j.today);
  s.awayJobs = keep;
  return s;
}

/** Take a waiting crew's call: their job goes on the watch screen at the call-in. */
export function takeCall(prev, jobId) {
  const j = (prev.awayJobs ?? []).find((x) => x.mission.jobId === jobId);
  if (!j || prev.activeMission) return prev;
  const s = copyState(prev);
  const job = s.awayJobs.find((x) => x.mission.jobId === jobId);
  s.awayJobs = s.awayJobs.filter((x) => x !== job);
  // calledAt: the step the call was taken at, so a watched job's stop doesn't call again once you're on the line.
  s.activeMission = { ...job.mission, away: { ...job.mission.away, returnDay: job.returnDay, calledAt: job.mission.step } };
  // A fight call taken (2026-12-14): this fight waits for your orders each round (Auto fight hands it back); the job stays theirs after it.
  if (fightCallDue(s.activeMission)) s.activeMission.battle = { ...s.activeMission.battle, asked: true, watch: true };
  for (const m of s.inbox) if (m.kind === 'callin' && m.payload?.jobId === jobId) { m.resolved = true; m.read = true; }
  return s;
}

/** Can the job on screen be handed back to its crew? Once it has done today's share. */
export const canLetRun = (s) => dayDone(s.activeMission);

/** Hand the job on screen back to its crew: it carries on from tomorrow, on their orders. */
export function letThemRun(prev) {
  if (!canLetRun(prev)) return prev;
  const s = copyState(prev);
  const am = s.activeMission;
  const { returnDay, ...away } = am.away;
  s.activeMission = null;
  s.awayJobs = [...(s.awayJobs ?? []), { returnDay, mission: { ...am, away }, today: { day: s.day, lines: ['Back on their own, following their orders.'] } }];
  return s;
}

/** Take command of the job on screen: it plays to the end now, with fights waiting for your orders. */
export function takeCommand(prev) {
  if (!prev.activeMission?.away || prev.activeMission.done) return prev;
  const s = copyState(prev);
  s.activeMission.away.command = true;
  if (s.activeMission.callIn === 'never') s.activeMission.callIn = 'risky';
  return s;
}

/** For Today: each crew out, with its day, what it did today and whether it's waiting on you. */
/** Where a crew out has got to, in a word: before the first beat they're casing the place. */
export function phaseOf(am) {
  const told = (am.events ?? []).filter((e) => e.kind === 'beat').length;
  if (!told) return 'Casing the place';
  if (am.zone === 'out') return 'Getting out';
  if (am.zone === 'inside' || am.zone === 'target') return 'On the job';
  return 'Going in';
}

/**
 * For Today (and later the command centre): each crew out, with its day, how far through its story
 * beats it is, a phase word, a status (call waiting, someone hurt, lying low today, or on the job),
 * the people on it and what they did today.
 */
export function crewsOut(s) {
  return (s.awayJobs ?? []).map((j) => {
    const am = j.mission;
    const tpl = templateById(am.templateId);
    const days = am.days ?? tpl.days;
    const today = j.today?.day === s.day ? j.today : null;
    const hurt = (am.events ?? []).some((e) => e.injury);
    return {
      jobId: am.jobId, name: am.variant?.title ?? tpl.name, district: tpl.district, crew: names(crewOf(s, am)), crewIds: crewOf(s, am).map((o) => o.id), returnDay: j.returnDay,
      day: Math.min(days, Math.max(0, s.day - (am.startedDay ?? s.day))), days,
      beats: tpl.beats.length, beatsDone: (am.events ?? []).filter((e) => e.kind === 'beat').length,
      phase: phaseOf(am),
      status: j.waiting ? 'call' : hurt ? 'hurt' : today?.quiet ? 'low' : 'on',
      lines: today?.lines ?? [], waiting: !!j.waiting, fight: !!j.waiting && fightCallDue(am), // fight: the call is a fight call (2026-12-14)
      log: am.advlog?.log ?? [], // the days out so far (core/advlog.js), for the card's full log on tap
      // Where they are on the job's site, for the card's mini map (ui/minimap.js).
      site: runSite(am, tpl), // the map they are on now: a multi-map job's stop has its own (multimap.js runSite)
      road: !!mapsOf(tpl, am), // it makes stops on the way: it has a screen of its own to watch (core/jobroad.js, 2026-12-26)
      templateId: am.templateId, zone: am.zone ?? 'start', inside: am.crewIds.length, overwatch: !!am.overwatch, wheels: !!am.wheels,
    };
  });
}
