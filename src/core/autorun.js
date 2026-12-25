// Hands-off runs: the crew does the job without the player, under standing orders, and
// the player reads the report. Pure logic. Same engine, same dice, same consequences as a
// played job (mission.js); the orders only decide which choice to take.
//
// Death rule: a hands-off crew never pushes on. At any critical state it extracts, and at death's
// door in a fight it pulls back, or (steady once a fight, committed every time; 2026-12-15) drags the
// runner into cover, stable, and fights on one short, so a hands-off job can't kill anyone (DESIGN.md, 2026-10-26).
// A crew out that calls you in (callIn 'risky' or 'every') brings a critical to you instead.
//
// Timing: sendOff starts the job and sets it aside (state.awayJobs, save v17) with the crew
// away; core/away.js plays it a share a day and stops for a call-in when needsPlayer says so
// (save v35). Pay, heat and injuries land with the report when the job ends.
//
// Live runs (PLAN-CORE-LOOP.md) use the same stepper: autoStep takes one step the crew can take
// on its own; needsPlayer says when the run waits for the player (a call-in).

import { templateById } from './jobs.js';
import { fightAnswer, clearedIn } from './runfight.js';
import { crisisOdds, chooseOption, revealBeat, resolveCritical, currentStep, startMission, enterZone, runIncident, runBattle, followStops, resolvePending, describePending, RISKY_BELOW, dyingIds } from './mission.js';
import { ordersDecision } from './incidents.js';
import { statLabel, judgementWord } from '../data/stats.js';
import { judgementOf, misread } from './judgement.js';
import { copyState } from './copy.js';

const pct = (n) => `${Math.round(n * 100)}%`;

/**
 * Standing orders. Weights price each downside in "share of the pay": heat per point, an
 * injury by severity, trust per point lost. minChance: below it a roll isn't attempted.
 */
export const ORDERS = {
  cautious: {
    name: 'Cautious', desc: 'Takes the safest way through, and walks away early.',
    minChance: 0.65, heat: 0.25, trust: 0.03, injury: { light: 0.5, serious: 2, critical: 5 },
  },
  steady: {
    name: 'Steady', desc: 'Weighs the pay against the risk.',
    minChance: 0.45, heat: 0.15, trust: 0.02, injury: { light: 0.25, serious: 1, critical: 3 },
  },
  committed: {
    name: 'Committed', desc: 'Takes more risk to finish the job and earn more. Never pushes on with a critical wound.',
    minChance: 0.25, heat: 0.08, trust: 0.01, injury: { light: 0.1, serious: 0.5, critical: 1.5 },
  },
};

/** A cost object ({ payCut, heat, cash, clientTrust }) in share-of-pay, under these orders. */
function price(cost = {}, orders, basePay) {
  return (cost.payCut ?? 0) + (cost.heat ?? 0) * orders.heat
    - (cost.cash ?? 0) / Math.max(1, basePay) - (cost.clientTrust ?? 0) * orders.trust;
}

/** Expected loss of taking a choice (lower is better). */
function expectedLoss({ choice, chance }, orders, basePay) {
  const fail = price(choice.failureCost, orders, basePay) + (orders.injury[choice.failureInjury] ?? 0);
  return price(choice.cost, orders, basePay) + chance * price(choice.successCost, orders, basePay) + (1 - chance) * fail;
}

/** Pick a choice for the current crisis under these orders: { id, why }. */
export function decide(state, ordersId) {
  const orders = ORDERS[ordersId] ?? ORDERS.steady;
  const basePay = state.activeMission.pay ?? templateById(state.activeMission.templateId).pay;
  const odds = crisisOdds(state);
  const exits = odds.filter((o) => o.exit).sort((a, b) => expectedLoss(a, orders, basePay) - expectedLoss(b, orders, basePay));
  const tries = odds.filter((o) => !o.exit);
  const worthTrying = tries.filter((o) => o.chance >= orders.minChance)
    .sort((a, b) => expectedLoss(a, orders, basePay) - expectedLoss(b, orders, basePay));
  const pick = worthTrying[0];
  const out = exits[0];

  if (!pick || (out && expectedLoss(out, orders, basePay) < expectedLoss(pick, orders, basePay))) {
    if (!out) return { id: (pick ?? tries[0]).choice.id, why: 'No way out but through.' }; // every crisis has an exit; a guard only
    return { id: out.choice.id, why: tries.length && !pick ? 'Nothing on the table had good enough odds, so they pulled out.' : 'Pulling out cost less than the risk of staying.' };
  }
  const c = pick.choice;
  if (!pick.roller) return { id: c.id, why: 'No roll needed.' };
  const who = pick.named ? `It was on ${pick.roller.op.handle} to handle (${statLabel(c.stat).toLowerCase()} ${pick.roller.value}).`
    : `${pick.roller.op.handle} took it: the best ${statLabel(c.stat).toLowerCase()} on the crew (${pick.roller.value}).`;
  const bestOdds = Math.max(...tries.map((o) => o.chance));
  const reason = pick.chance >= bestOdds ? 'The best odds of the options.'
    : (c.successCost?.payCut ?? 0) < 0 ? 'Worth the risk for the extra pay.'
      : 'Less to lose if it went wrong.';
  const paid = (c.cost?.payCut ?? 0) > 0 ? ` It cost ${pct(c.cost.payCut)} of the pay either way.` : '';
  return { id: c.id, why: `${who} ${reason}${paid}` };
}

/**
 * A hard call the inside leader takes (leadTakes) follows their Judgement, not the run's orders (the stat line's slice 4, owner 2026-12-01):
 * they weigh the options that go on (never a way out: pulling out is always yours) by the Steady orders' prices, with each option's odds as
 * their Judgement reads them (core/judgement.js misread: off by up to JUDGE.blur at Judgement 1, exact from JUDGE.clear). { id, why }.
 */
export function leadDecide(state) {
  const am = state.activeMission;
  const lead = state.crew.find((o) => o.id === am.lead?.id);
  const j = judgementOf(lead);
  const basePay = am.pay ?? templateById(am.templateId).pay;
  const tries = crisisOdds(state).filter((o) => !o.exit)
    .map((o) => ({ ...o, read: o.roller ? misread(o.chance, j, state.seed, am.jobId, am.step, o.choice.id) : o.chance }));
  const loss = (o) => expectedLoss({ choice: o.choice, chance: o.read }, ORDERS.steady, basePay);
  const pick = [...tries].sort((a, b) => loss(a) - loss(b))[0];
  // What the true odds would have picked: the stat count's measure of whether their Judgement changed the call (am.nextLead, on the event).
  const exact = [...tries].sort((a, b) => expectedLoss({ choice: a.choice, chance: a.chance }, ORDERS.steady, basePay) - expectedLoss({ choice: b.choice, chance: b.chance }, ORDERS.steady, basePay))[0];
  am.nextLead = { id: lead?.id ?? null, judgement: j, misread: exact.choice.id !== pick.choice.id };
  const c = pick.choice;
  const how = `On ${judgementWord(j).toLowerCase()} judgement`;
  if (!pick.roller) return { id: c.id, why: `${how}: no roll needed.` };
  const sure = Math.abs(pick.read - pick.chance) < 0.1 ? 'the lead read the odds right' : pick.read > pick.chance ? 'the lead thought the odds were better than they were' : 'the lead thought the odds were worse than they were';
  return { id: c.id, why: `${how}, ${sure}: ${pick.roller.op.handle} on ${statLabel(c.stat).toLowerCase()} (${pick.roller.value}).` };
}

/**
 * Does the run wait for the player now? A critical always does on a live run (the player's call;
 * the death rule). A crisis or a decision does unless the call-in rule says the crew decides:
 * 'every' calls you at every crisis; 'risky' when the best roll on offer is under even odds, or at any twist;
 * 'never' never (hands-off).
 */
export function needsPlayer(state) {
  const am = state.activeMission;
  if (!am || am.done) return false;
  if (dayDone(am)) return true; // an away job has done today's share: it waits for tomorrow (or for you to hand it back)
  // A long job you chose to watch (2026-11-24, watchOff): the crew calls you at each stop and at the job itself, on its day.
  if (am.watch && am.away && !am.away.command && currentStep(am)?.type === 'stop' && am.away.calledAt !== am.step) return true;
  // A fight starting on a crew that calls you to watch fights (2026-12-14): it waits until you watch it or let them fight it.
  if (fightCallDue(am)) return true;
  // A fight you took the call for waits for your orders each round, as a fight under your command does (Auto fight hands it back).
  if (currentStep(am)?.type === 'battle' && am.battle?.watch && !am.battle.auto && !am.pending && !am.critical) return true;
  if (am.callIn === 'never') return false;
  if (am.critical || am.pending) return true;
  // Command fights (2026-10-30): a fight waits for your orders each round, unless you left it to the
  // crew. An away crew fights on its own unless you've taken command (core/away.js).
  // An engine-2 fight (the five jobs of the battle rework) waits the same way: its screen (ui/fightscreen.js) takes the
  // orders and risk each round; "Auto fight" hands the rest of it to the crew, and its call-ins are am.pending above.
  if (currentStep(am)?.type === 'battle') return !!am.battle && !am.battle.auto && !(am.away && !am.away.command);
  if (currentStep(am)?.type !== 'crisis') return false;
  return wouldCall(state) && !leadTakes(state);
}

/**
 * Does an away crew want to call you to watch the fight they are about to start (2026-12-14)? Only a crew sent with
 * watchFights, only a fight nobody has answered for yet, and never one already under your command or on auto.
 */
export const fightCallDue = (am) => Boolean(am?.watchFights && am.away && !am.away.command && !am.done && !am.pending && !am.critical
  && currentStep(am)?.type === 'battle' && am.battle && !am.battle.end && !am.battle.asked && !am.battle.auto);

/** Would this crisis go to the player under the call-in rule (before any lead takes it)? */
function wouldCall(state) {
  const am = state.activeMission;
  if (am.callIn !== 'risky') return true;
  if (currentStep(am)?.twist) return true; // a twist is the job changing under them: always yours, never the odds' or the lead's (owner, 2026-11-21)
  if (dyingIds(am).length) return true; // someone is bleeding out: every call is yours until they're out (owner playtest, 2026-11-28)
  if (pullsOut(state)) return true;
  const tries = (crisisOdds(state) ?? []).filter((o) => !o.exit);
  return !tries.length || Math.max(...tries.map((o) => o.chance)) < RISKY_BELOW;
}

/**
 * Would the crew's orders pull out here? Pulling out ends the job: under "when it's risky" that is always
 * yours, never the crew's or the lead's (owner playtest, 2026-11-28: a lead aborted on a bad-odds crisis
 * and the player never got the chance to push on).
 */
function pullsOut(state) {
  const odds = crisisOdds(state);
  return !!odds && !!odds.find((o) => o.choice.id === decide(state, state.activeMission.orders).id)?.exit;
}

/** A crew lead (core/lead.js) takes a risky call themselves while they have one left ('risky' only: 'every' means every), never one that pulls out. */
export function leadTakes(state) {
  const am = state.activeMission;
  return am.callIn === 'risky' && (am.lead?.calls ?? 0) > 0 && !am.critical && !am.pending && !am.done && !dayDone(am)
    && currentStep(am)?.type === 'crisis' && !currentStep(am).twist && !dyingIds(am).length && !pullsOut(state) && wouldCall(state);
}

// --- away jobs, day by day (core/away.js) ----------------------------------

/** How many of the job's beats it has reached by the end of day d (1-based) of its days. */
export function beatsByDay(beats, days, d) {
  if (d >= days) return beats;
  return Math.floor((d * beats) / days); // quiet days fall early: casing the place first
}

/** Queue position where an away job's work stops today: its next unreached beat, or the end. */
function stopIndex(am) {
  // A route's stops: once today's share of them is played (core/away.js am.away.stops), the next stop waits.
  // The job itself (the `finale` stop) waits for the last day.
  if (am.maps && am.maps.at !== 'finale') {
    const at = am.queue.findIndex((q, i) => i >= am.step && q.type === 'stop');
    if (at >= 0 && ((am.queue[at].id === 'finale' && am.away.last === false) || am.maps.path.length >= (am.away.stops ?? Infinity))) return at;
  }
  const beats = templateById(am.templateId).beats.length;
  if (am.away.beats >= beats) return am.queue.length;
  const at = am.queue.findIndex((q) => q.type === 'beat' && q.index === am.away.beats);
  return at < 0 ? am.queue.length : at;
}

/** Has an away job done today's share? Not while a call-in is in hand, and never under command. */
export function dayDone(am) {
  if (!am?.away || am.away.command || am.done) return false;
  if (am.critical || am.pending) return false;
  return am.step >= stopIndex(am);
}

/**
 * Take one step the crew can take on its own: a beat, a zone, an incident, or (when the player
 * isn't called) a crisis or decision under the standing orders. A hands-off crew always extracts
 * from a critical. Returns the same state when the run is waiting for the player or done.
 * force: decide everything (hands-off runs).
 */
export function autoStep(prev, { force = false } = {}) {
  const am0 = prev.activeMission;
  if (!am0 || am0.done || (!force && needsPlayer(prev))) return prev;
  const s = stepCopy(prev);
  const out = takeStep(s);
  if (out === null) return prev; // nothing the crew can take on its own: the same state, as before (autoRun's stuck check)
  return out === s ? structuredClone(s) : out; // a step that changed nothing: still a whole copy of its own, as before
}

/**
 * The state for autoStep to write its notes into: the active job copied, the rest shared with prev. Every step below copies
 * the whole state before it writes (or hands back what it was given, which autoStep then copies), and the job shares no
 * object with the rest of the state, so this is what a whole copy gave, without copying the city twice a step (2026-12-09:
 * the slow tests spent 71% of their time in structuredClone here).
 */
const stepCopy = (prev) => ({ ...prev, activeMission: copyState(prev.activeMission) });

function takeStep(s) {
  const am = s.activeMission;
  const orders = ORDERS[am.orders] ? am.orders : 'steady';
  if (am.critical) {
    am.nextWhy = 'Hands-off crews always get the wounded out.';
    return resolveCritical(s, 'extract');
  }
  if (am.pending) {
    const view = describePending(s, { risks: orders !== 'committed' }); // a committed crew runs whatever the risks
    const { id, why } = am.pending.kind === 'dilemma' ? fightAnswer(am) : ordersDecision(am.pending.kind, orders, { standby: !!view.standby, canClear: view.choices.some((c) => c.id === 'clear'), cleared: clearedIn(am.battle), backup: view.backup ?? null });
    am.nextWhy = why;
    return resolvePending(s, id);
  }
  const type = currentStep(am)?.type;
  if (type === 'beat') return revealBeat(s);
  if (type === 'zone') return enterZone(s);
  if (type === 'incident') return runIncident(s);
  if (type === 'battle') return runBattle(s);
  if (type === 'stop' || type === 'clue') return followStops(s); // a multi-map job's stops (core/multimap.js)
  if (type === 'crisis') {
    const led = leadTakes(s);
    const { id, why } = led ? leadDecide(s) : decide(s, orders);
    am.nextWhy = led ? `${am.lead.handle} made the call as lead. ${why}` : why;
    if (led) am.lead.calls -= 1;
    const next = chooseOption(s, id);
    // A hard call the inside leader took that held (slice 3): Judgement grows from these at the job's end (core/lead.js growLeaders).
    if (led) { const ev = next.activeMission?.events?.at(-1); if (ev?.success && next.activeMission) next.activeMission.leadHeld = (next.activeMission.leadHeld ?? 0) + 1; }
    return next;
  }
  return null;
}

/** Play the active job to the end under standing orders. Returns the new state (job done). */
export function autoRun(prev, ordersId) {
  let s = copyState(prev);
  s.activeMission.orders = ORDERS[ordersId] && !(ordersId === 'committed' && s.activeMission.patched?.length) ? ordersId : 'steady'; // committed never takes a patched-up runner
  s.activeMission.callIn = 'never'; // nobody to call: the orders decide everything
  for (let guard = 0; guard < 160 && !s.activeMission.done; guard++) {
    const next = autoStep(s, { force: true });
    if (next === s) throw new Error('Hands-off run got stuck');
    s = next;
  }
  if (!s.activeMission.done) throw new Error('Hands-off run did not finish');
  return s;
}

/** Can this job be sent hands-off? Every job can, unless its template opts out with handsOff: false (DESIGN.md, 2026-11-04). */
export const handsOffAllowed = (tpl) => Boolean(tpl && (tpl.handsOff ?? true));

const crewNames = (handles) => (handles.length > 1 ? `${handles.slice(0, -1).join(', ')} and ${handles.at(-1)}` : handles[0]);

/**
 * Send a crew away on a job. They're away until it ends, playing a share each day (core/away.js
 * advanceAway); opts.callIn says when they call you ('never' unless given: fully hands-off).
 */
export function sendOff(prev, jobId, crewIds, approach, ordersId, opts = {}) {
  const job = prev.jobs.find((j) => j.id === jobId);
  if (!job || !handsOffAllowed(templateById(job.templateId))) return prev;
  const s = startMission(prev, jobId, crewIds, approach, { ...opts, callIn: opts.callIn ?? 'never', orders: ordersId });
  if (s === prev) return prev;
  const am = s.activeMission;
  const tpl = templateById(am.templateId);
  am.orders = ORDERS[ordersId] ? ordersId : 'steady';
  // Call me to watch fights (2026-12-14, save v129; DESIGN.md): when a fight starts, the crew calls and the player may watch it or let them
  // fight it. Off unless asked for here (the plan asks for it by default, ui/actions.js); a fight let go plays exactly as before.
  am.watchFights = Boolean(opts.watchFights);
  am.startedDay = s.day;
  am.away = { beats: 0 }; // beats reached so far (core/away.js)
  const days = am.days ?? tpl.days;
  const returnDay = s.day + days;
  const crew = everyoneOn(am).map((id) => s.crew.find((o) => o.id === id)).filter(Boolean);
  for (const op of crew) op.condition.awayUntil = returnDay;
  s.awayJobs = [...(s.awayJobs ?? []), { returnDay, mission: am }];
  s.activeMission = null;
  const who = crewNames(crew.map((o) => o.handle));
  s.inbox.unshift({
    id: `sent-${am.jobId}`, type: 'job', day: s.day,
    subject: `${who} ${crew.length > 1 ? 'are' : 'is'} out on ${am.variant?.title ?? tpl.name}`,
    body: `Sent on ${ORDERS[am.orders].name} orders${am.callIn === 'never' ? ', and they won\'t call' : am.callIn === 'every' ? ', calling you at every crisis' : ', calling you when it gets risky'}. The report comes back ${days === 1 ? 'tomorrow' : `in ${days} days`}, when they do.`,
    blocking: false, read: true,
  });
  return s;
}

/**
 * Can this offer be watched day by day? A job with a route (its own maps, or prep stops: core/prep.js) over more than
 * one day, that can be sent off (owner, 2026-11-24, Q2: you're called in to each stop on its day).
 */
export function watchByDay(state, job) {
  const tpl = job && templateById(job.templateId);
  return Boolean(tpl && handsOffAllowed(tpl) && (tpl.maps || job.prep?.length) && (job.days ?? tpl.days) > 1);
}

/**
 * Watch a long job day by day: the crew goes out as on a hands-off job, calling you at every crisis, and at each stop
 * and the job itself (am.watch, needsPlayer). Between calls their orders decide nothing a call would. Returns the new state.
 */
export function watchOff(prev, jobId, crewIds, approach, ordersId, opts = {}) {
  if (!watchByDay(prev, prev.jobs.find((j) => j.id === jobId))) return prev;
  const s = sendOff(prev, jobId, crewIds, approach, ordersId, { ...opts, callIn: 'every' });
  if (s === prev) return prev;
  const out = s.awayJobs.at(-1);
  out.mission.watch = true;
  const sent = s.inbox.find((m) => m.id === `sent-${jobId}`);
  if (sent) sent.body = `You're watching this one: they'll call you at each stop, and for the job itself on its day. The report comes back in ${out.mission.days} days.`;
  return s;
}

/** Hands-off jobs still out: [{ returnDay, name, crewIds }]. */
export function awayJobs(state) {
  return (state.awayJobs ?? []).map((j) => ({ returnDay: j.returnDay, name: templateById(j.mission.templateId)?.name ?? j.mission.templateId, crewIds: j.mission.crewIds, allIds: everyoneOn(j.mission) }));
}

/** Everyone out on a job: the inside team, and whoever is on overwatch, driving or standing by. */
const everyoneOn = (am) => [...new Set([...am.crewIds, am.overwatch?.id, am.wheels, am.standby?.id])].filter(Boolean);
