// Job board: new work trickles in through the week and each offer stays a week. Pure logic.
//
// An offer is a mission template plus variations: a client, pay +/-25%,
// threat +/-1, and sometimes a hidden twist (usually hinted on the board).

import { titleOn } from './earned.js';
import { BIG_SCORE_THREAT } from './record.js';
import { mapsFor } from '../data/sites.js';
import { fixerJobs } from './seats.js';
import { raidTemplate } from '../data/raids.js';
import { postTemplate } from '../data/contracts.js';
import { expeditionTemplate } from '../data/expeditions.js';
import { MISSIONS, RETIRED_MISSIONS } from '../data/missions.js';
import { TWISTS } from '../data/twists.js';
import { CLIENTS } from '../data/clients.js';
import { isOpeningJob } from '../data/halls.js';
import { pick, makeRng, hashRng } from './rng.js';
import { NAMED_OFFER, NAMED_TEXT } from '../data/fame.js';
import { nextRng } from './random.js';
import { callingClients, trustOf, trustPay } from './clients.js';
import { rumourFor } from './rumours.js';
import { pickPrep } from './prep.js';
import { pickVariant, jobTitle } from './variants.js';
import { DISTRICT_CARDS } from '../data/city.js';
import { payStep, workWeight, clientWeight } from './stakes.js';
import { bornFx } from './crew.js';

// A raid on a hall runs as a job of its own ('raid:<district>', data/raids.js), never on the board.
export const templateById = (id) => MISSIONS.find((m) => m.id === id) ?? (String(id).startsWith('raid:') ? raidTemplate(id.slice(5)) : String(id).startsWith('post:') ? postTemplate(...String(id).slice(5).split(':')) : String(id).startsWith('exp:') ? expeditionTemplate(...String(id).slice(4).split(':')) : RETIRED_MISSIONS.find((m) => m.id === id));
export const twistById = (id) => TWISTS.find((t) => t.id === id) ?? null;

// A busier board of smaller work (PLAN-PROGRESSION.md step 0: rookies need ~3 jobs a week).
export const MAX_OFFERS = 5;

// New work trickles in rather than landing all at once: one offer in each window
// (Mon-Tue, Wed-Thu, Fri-Sun), on a day picked from the save's seed and the week, so
// it's the same on reload without storing anything and never uses up the game's rng.
export const ARRIVAL_WINDOWS = [[0, 1], [2, 3], [4, 5, 6]];
export const NEW_PER_WEEK = ARRIVAL_WINDOWS.length;

// A bigger tong gets more work (DESIGN.md 2026-11-04, the tong direction; retuned 2026-11-21): one more offer a week
// for every `per` runners past `over`, and the board holds `room` more than a week's arrivals.
// Exported as one object so scripts/sim-tong.mjs can compare settings.
// routine: of the extra offers past the usual three a week, the share that are routine work.
export const ARRIVALS = { over: 4, per: 2, room: 2, routine: 0.75 }; // 2026-11-21: was over 5, per 2.5 (docs/sims/crew-income-2026-11-21.md)

/** The tong's own runners (not freelancers, not the dead): what the board's size follows. */
const rosterSize = (state) => state.crew.filter((o) => !o.freelance && o.condition?.injury !== 'dead').length;

/** How many new offers come in a week: three, plus one for every two runners past four. */
export const arrivalsPerWeek = (state) => NEW_PER_WEEK + Math.floor(Math.max(0, rosterSize(state) - ARRIVALS.over) / ARRIVALS.per) + fixerJobs(state); // the back room's Fixer hears of one more

/** How many offers the board holds. */
export const maxOffers = (state) => Math.max(MAX_OFFERS, arrivalsPerWeek(state) + ARRIVALS.room);

/** The week's windows for k arrivals: the week split evenly (k = 3 gives ARRIVAL_WINDOWS). */
export function arrivalWindows(k) {
  return Array.from({ length: k }, (_, i) => {
    const start = Math.floor((i * 7) / k);
    const end = Math.max(start, Math.floor(((i + 1) * 7) / k) - 1);
    return Array.from({ length: end - start + 1 }, (_, d) => start + d);
  });
}

/** The days new work comes in during the week that `day` falls in (a day can come up twice on a big tong). */
export function arrivalDays(state, day) {
  const monday = day - ((day - 1) % 7);
  const rng = makeRng((state.seed ^ Math.imul(monday, 2654435761)) >>> 0);
  return arrivalWindows(arrivalsPerWeek(state)).map((w) => monday + pick(rng, w));
}

// How long a job takes (DESIGN.md 2026-11-04): each offer rolls its days in the template's range,
// and every day past the template's own adds EXTRA_DAY_PAY of its pay (the crew is tied up longer).
// Rookie work stays as written; bigger jobs can run a day longer, threat 3 and up two.
//
// Longer jobs (owner, 2026-11-24, drafts/PROPOSAL-longer-jobs.md): harder work runs like an expedition. A job that
// is not rookie or routine work (heist prep included since 2026-12-04) takes at least its threat in days (LONG_JOB_DAYS), the offer can add one,
// and each day it gains over the days it was written with pays LONG_JOB_DAY_PAY of its pay (the income sim,
// scripts/sim-longer-jobs.mjs: +50% keeps a 5-7 crew's margin where it was). The days between hold its prep stops
// (core/prep.js) and a log line each day (core/advlog.js).
export const EXTRA_DAY_PAY = 0.05;
export const MAX_JOB_DAYS = 6;
export const LONG_JOB_DAYS = { 2: 2, 3: 3, 4: 4, 5: 5 };
export const LONG_JOB_DAY_PAY = 0.5;

/** Does this template run long (several days, with prep stops)? Rookie and routine work stays quick. Heist prep runs long like
 *  any other job since 2026-12-04 (heists are ordinary jobs; decision log). */
export const isLongJob = (tpl) => Boolean(tpl && !tpl.rookie && !tpl.routine && LONG_JOB_DAYS[tpl.threat]);

/** The days a template's offers start from: as written, or its threat in days for a long job. */
export const baseDays = (tpl) => (isLongJob(tpl) ? Math.max(tpl.days, LONG_JOB_DAYS[tpl.threat]) : tpl.days);

/** [shortest, longest] days an offer of this template can take. */
export function daysRange(tpl) {
  if (tpl.daysRange) return tpl.daysRange;
  if (tpl.rookie) return [tpl.days, tpl.days];
  const base = baseDays(tpl);
  if (isLongJob(tpl)) return [base, Math.min(MAX_JOB_DAYS, base + 1)];
  return [base, Math.min(4, base + (tpl.threat >= 3 ? 2 : 1))];
}

/** An offer's pay before its pay roll and trust: the written pay, raised for the days it gained by running long and for extra days. */
export function payForDays(tpl, days) {
  const base = baseDays(tpl);
  const gained = Math.max(0, Math.min(days, base) - tpl.days);
  return tpl.pay * (1 + LONG_JOB_DAY_PAY * gained) * (1 + EXTRA_DAY_PAY * Math.max(0, days - base));
}

// Reputation needed before a job of this (template) threat is offered; rookie jobs are
// always open. Even threat-1 work outside the rookie jobs (the courier run) waits a few
// weeks: its crises are aimed at pros. New games only: state.jobGates is set by
// createNewGame; older saves keep an open board.
export const JOB_GATES = { 1: 10, 2: 15, 3: 35, 4: 60, 5: 80 };

/** Reputation a crew needs before this kind of job is offered. */
export const jobGate = (templateId) => {
  const tpl = templateById(templateId);
  return tpl.rookie ? 0 : JOB_GATES[tpl.threat] ?? 0;
};

/** The Silt opens with the tong's third hall (2026-12-05; held to the hall count when the rank became the division, 2026-12-09). */
export const SILT_HALLS = 3;
const SILT_LEADS = [
  { stage: 'filters', job: 'above_the_waterline', client: 'ferryman',
    subject: 'The Ferryman: a way into the Silt', body: '“I’ll take you to the Tide Steps. Bring the pump people their filters. Let them decide what to make of you.”' },
  { stage: 'survey', job: 'before_the_survey', client: 'okonkwo',
    subject: 'Ruth Okonkwo: a moved marker', body: '“The pump people say you can find your way around. I need you to look at a survey line. What you see, not what the file tells you to see.”' },
  { stage: 'deeds', job: 'land_under_water', client: 'fung',
    subject: 'Auntie Fung: the old pier papers', body: '“Now we know where they put the fence. Venn House may still have the papers from before the piers went under. See what the survey left out.”' },
];

/** District access stays open after the Ferryman's introduction, independent of reputation. */
export const districtOpen = (state, district) => district === 'silt' ? !!state.siltProgress : !DISTRICT_CARDS[district]?.locked;

/** Story and district gates apply even where ordinary threat gates don't. */
export function jobAvailable(state, tpl) {
  if (!tpl || !districtOpen(state, tpl.district)) return false;
  const lead = SILT_LEADS.findIndex((l) => l.job === tpl.id);
  if (lead < 0) return tpl.district !== 'silt' || state.siltProgress !== 'filters'; // the Silt's other work waits until the pump people know the crew
  const stage = state.siltProgress === 'open' ? SILT_LEADS.length : SILT_LEADS.findIndex((l) => l.stage === state.siltProgress);
  return lead < SILT_LEADS.length - 1 && stage > lead;
}

/** Can this crew be dealt this kind of job as ordinary board work? */
export const jobUnlocked = (state, templateId) => jobAvailable(state, templateById(templateId))
  && (!state.jobGates || jobGate(templateId) <= (state.reputation ?? 0));
/** The next job tier still locked: { threat, rep } or null. For the board's teaser. */
export function nextUnlock(state) {
  if (!state.jobGates) return null;
  const next = Object.entries(JOB_GATES).find(([, rep]) => rep > (state.reputation ?? 0));
  return next ? { threat: Number(next[0]), rep: next[1] } : null;
}
export const TWIST_CHANCE = 0.25;
export const HINT_IF_TWIST = 0.8; // a real twist is hinted 80% of the time
export const HINT_IF_CLEAN = 0.1; // a clean job is wrongly hinted 10% of the time

const round50 = (n) => Math.round(n / 50) * 50;
// A multi-map job (core/multimap.js) comes up this many times as often as another job from the same client,
// so a crew that has unlocked one sees it every few weeks (owner, 2026-11-23).
export const MULTI_MAP_WEIGHT = 8;
// The city pyramid (step 3): the division leans the board's threat mix (core/stakes.js workWeight; 1 without it).
const offerWeight = (id, state = null) => (templateById(id)?.maps ? MULTI_MAP_WEIGHT : 1) * workWeight(state, templateById(id)?.threat);
const weighted = (rng, items) => {
  let r = rng() * items.reduce((n, i) => n + i.weight, 0);
  for (const i of items) { r -= i.weight; if (r < 0) return i; }
  return items.at(-1);
};

/** Add an offer. With no rng, it's a plain offer: no variation, no twist (used for the opening board). */
export function addOffer(state, templateId, { rng = null, clientId = null, lead = false } = {}) {
  const n = (state.jobSeq = (state.jobSeq ?? 0) + 1), id = `job-${n}${mapsFor(templateById(templateId)?.district, { lead })}`; // mapsFor: which maps it may be fought on (data/sites.js)
  const tpl = templateById(templateId);
  const client = clientId ?? CLIENTS.find((c) => c.jobs.includes(templateId))?.id ?? null;
  let payMult = 1, threatDelta = 0, twist = null, hinted = false;
  if (rng) {
    payMult = 0.75 + Math.floor(rng() * 11) * 0.05; // 0.75 .. 1.25 in 5% steps
    const r = rng();
    threatDelta = r < 0.25 ? -1 : r < 0.75 ? 0 : 1;
    if (tpl.threat + threatDelta < 1 || tpl.threat + threatDelta > 5) threatDelta = 0;
    // Routine work never has a twist, and 'Unexpected score' only turns up on a break-in (2026-11-24).
    // The rolls are still made, so no other roll moves.
    const pool = TWISTS.filter((t) => !t.breakInOnly || tpl.breakIn);
    twist = rng() < TWIST_CHANCE ? pick(rng, pool).id : null;
    if (tpl.routine) twist = null;
    hinted = rng() < (twist ? HINT_IF_TWIST : HINT_IF_CLEAN);
    if (tpl.routine) hinted = false; // no twist can be there, so no hint either
  }
  // Its days roll from a hash of the seed and the offer, so no other roll moves.
  const [lo, hi] = daysRange(tpl);
  const days = rng ? lo + Math.floor(hashRng(state.seed, 'job-days', n)() * (hi - lo + 1)) : baseDays(tpl);
  // A long job's prep stops (core/prep.js), picked now so the board can show the route. Like a twist, they are a
  // variation: a plain offer (the opening board) has none. A heist's prep job is posted plain (core/heists.js askStep) but gets
  // its stops like any long job (2026-12-04); they come from a hash, so no roll moves.
  const prep = (rng || tpl.heistOnly) && isLongJob(tpl) ? pickPrep(state.seed, id, tpl, days) : [];
  // Its beat versions and title (core/variants.js, save v102), a variation too, picked now so the board shows the title.
  const variant = rng ? pickVariant(state.seed, id, tpl) : null;
  state.jobs.push({
    id, templateId, clientId: client, days, ...(prep.length ? { prep } : {}), ...(variant ? { variant } : {}),
    payMult: Math.round(payMult * 100) / 100, threatDelta, twist, hinted,
    offeredDay: state.day, expiresDay: state.day + 6,
  });
}

/** A story lead is extra to the normal board and can be retried if it expires or is abandoned. */
export function postSiltLead(state, announce = false) {
  if (!state.siltProgress) {
    // The third hall opens it (was District rank, three halls, until the rank became the division, 2026-12-09).
    if ((state.halls ?? []).length < SILT_HALLS) return;
    state.siltProgress = 'filters';
    announce = true;
  }
  const lead = SILT_LEADS.find((l) => l.stage === state.siltProgress);
  if (!lead || state.jobs.some((j) => j.templateId === lead.job)
    || [state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)].some((m) => m?.templateId === lead.job && !m.done)) return;
  addOffer(state, lead.job, { clientId: lead.client, lead: true });
  state.inbox.unshift({
    id: `silt-${state.jobs.at(-1).id}`, type: 'job', day: state.day, blocking: false, read: false,
    subject: announce ? lead.subject : `${templateById(lead.job).name} is back on the board`,
    body: announce ? lead.body : 'The work is still there if you want another go.',
  });
}

export function finishSiltLead(state, templateId, outcome) {
  if (outcome !== 'completed') return;
  const index = SILT_LEADS.findIndex((l) => l.stage === state.siltProgress && l.job === templateId);
  if (index < 0) return;
  state.siltProgress = SILT_LEADS[index + 1]?.stage ?? 'open';
  postSiltLead(state, true);
}

/** What the board and planning screen show for an offer: template + variations + client trust. */
export function jobView(state, job) {
  const tpl = templateById(job.templateId);
  // This week's street talk can make every job in a district a step hotter or quieter (always true, always shown).
  const rumour = rumourFor(state, tpl.district);
  const delta = Math.max(1 - tpl.threat, Math.min(5 - tpl.threat, (job.threatDelta ?? 0) + (rumour?.threat ?? 0)));
  const trust = job.clientId ? trustOf(state, job.clientId) : null;
  const days = job.days ?? tpl.days;
  const { title, kind, titled } = jobTitle(tpl, job.variant);
  return {
    tpl,
    jobId: job.id,
    title, // the offer's title (core/variants.js), or the job's name
    kind, // the job's name, shown as a tag under a title
    titled,
    client: CLIENTS.find((c) => c.id === job.clientId) ?? null,
    trust,
    days,
    // A heist finale names its own price (core/heists.js finaleFields, as a share of the written pay); other work by its days.
    pay: round50((job.heist ? tpl.pay : payForDays(tpl, days)) * (job.payMult ?? 1) * (trust == null ? 1 : trustPay(trust)) * payStep(state)), // the city pyramid: a step a division (core/stakes.js)
    threat: tpl.threat + delta,
    threatDelta: delta,
    hinted: Boolean(job.hinted),
    rumour,
    defining: job.defining ?? null, // a runner's defining job (core/legend.js): done with them on the crew, they become a Legend
    askedFor: job.askedFor ?? null, // an Elite the client asked for by name (+NAMED_OFFER.payBonus if they go)
    // A heist (core/heists.js): the finale carries what its prep changed; a prep job names its step.
    heist: job.heist ?? null,
    heistStep: job.heistStep ?? null,
    drop: job.drop ?? [],
    inside: job.inside ?? null,
    prep: job.prep ?? [], // a long job's prep stops (core/prep.js)
  };
}

/** Daily: offers past their last day leave the board, and on an arrival day new work comes in. Mutates the (cloned) state. */
export function tickJobs(state) {
  state.jobs = state.jobs.filter((j) => j.expiresDay >= state.day);
  const days = arrivalDays(state, state.day);
  const slot = days.indexOf(state.day);
  if (slot >= 0) {
    const before = state.jobs.length;
    postJobs(state, days.filter((d) => d === state.day).length, { slot });
    nameAnOffer(state, state.jobs.slice(before));
  }
  postSiltLead(state);
}

// --- named offers (renown slice 4) -------------------------------------------------------------

const weekOf = (day) => Math.floor((day - 1) / 7);
const fillIn = (text, vars) => text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);

/** Who a client would ask for by name: an Elite or Legend of yours with standing 50+, the highest first. */
export function namedCandidate(state) {
  return state.crew
    .filter((o) => !o.freelance && (o.fame === 'elite' || o.fame === 'legend') && (o.standing ?? 0) >= NAMED_OFFER.standing)
    .sort((a, b) => b.standing - a.standing)[0] ?? null;
}

/** Is this week one where a client asks for someone by name? A hash roll: it moves no other roll. */
export const namedWeek = (state, day = state.day) => hashRng(state.seed, 'named-offer', weekOf(day))() < NAMED_OFFER.chance;

/**
 * New work just arrived: in a named week, the first new client job (not rookie work) asks for your
 * best-rated Elite by name. One a week at most. Mutates the (cloned) state.
 */
export function nameAnOffer(state, fresh) {
  const week = weekOf(state.day);
  if (state.namedOfferWeek === week || !namedWeek(state)) return null;
  const who = namedCandidate(state);
  const job = fresh.find((j) => j.clientId && !templateById(j.templateId).rookie);
  if (!who || !job) return null;
  job.askedFor = who.id;
  state.namedOfferWeek = week;
  const client = CLIENTS.find((c) => c.id === job.clientId);
  const vars = { op: who.handle, name: who.name, client: client?.name ?? 'A client', pct: Math.round(NAMED_OFFER.payBonus * 100) };
  state.inbox.unshift({ id: `named-${job.id}`, type: 'job', day: state.day,
    subject: fillIn(NAMED_TEXT.subject, vars), body: fillIn(NAMED_TEXT.body, vars), blocking: false, read: false });
  return job;
}

/** The pay bonus a finished job earns for having its named runner on it (0 if none). */
export const namedBonus = (am, onJobIds) => (am.askedFor && onJobIds.includes(am.askedFor) ? NAMED_OFFER.payBonus : 0);

/** What a Greedy runner on the job adds to its pay (2026-12-24): { op, bonus } for the first of them (two add no more than one), or null. */
export function greedyBonus(ops) {
  const op = ops.find((o) => bornFx(o, 'greedy'));
  return op ? { op, bonus: bornFx(op, 'greedy').jobPay } : null;
}

/** What a Rainmaker on the job adds to its pay (an earned trait, 2026-12-31): { op, bonus } on a job this hard, once however many are along, or null. */
export function rainBonus(ops, threat) {
  const on = threat >= BIG_SCORE_THREAT ? titleOn(ops, 'rainmaker') : null;
  return on ? { op: on.op, bonus: on.pay } : null;
}

/**
 * Add up to `count` new offers, while the board has room. `slot` is the first one's place
 * in the week's arrivals: on a gated board the week's first is always small work, and only
 * the first two can be walk-ins. Mutates the (cloned) state; returns how many were added.
 */
export function postJobs(state, count = NEW_PER_WEEK, { slot = 0, routineOnly = false } = {}) {
  const rng = nextRng(state);
  // The week's first offer is routine work and the other two never are (DESIGN.md 2026-11-04, the
  // owner's "middle version"); a bigger tong's extra offers are mostly routine. Offers are what pay
  // the bills, so the count stays three a week: routine work changes the mix, not the amount.
  // Opening jobs are asked for by a contact (core/halls.js), never dealt at random.
  const unlocked = MISSIONS.filter((m) => !isOpeningJob(m.id) && !m.heistOnly && jobUnlocked(state, m.id)); // opening and heist jobs come only when asked
  // Routine work comes from clients still calling you, or as walk-in work.
  const calling = callingClients(state);
  // The client's id (an offer's `clientId` is always an id or null), null for walk-in work, false when nobody is calling.
  const routineClient = (m) => (m.walkIn ? null : calling.find((c) => c.jobs.includes(m.id))?.id ?? false);
  const routine = unlocked.filter((m) => m.routine && routineClient(m) !== false);
  const open = unlocked.filter((m) => !m.routine);
  const regular = (id) => !templateById(id).routine && jobUnlocked(state, id);
  // Walk-in work (walkIn: true, e.g. the market delivery) has no client and turns up on its own.
  const walkIns = open.filter((m) => m.walkIn);
  const rookieWork = open.filter((m) => m.rookie);
  // The week's first is rookie routine, so a gated board always has small work; a bigger tong's
  // extras favour the best routine tier open.
  const routineWeight = (m) => (m.rookie ? 1 : 2);
  const rookieRoutine = routine.filter((m) => m.rookie);
  let added = 0;
  while (state.jobs.length < maxOffers(state) && added < count) {
    const n = slot + added;
    const clients = callingClients(state).filter((c) => c.jobs.some(regular)).map((c) => ({ ...c, weight: c.weight * clientWeight(state, c, regular) })); // the division leans who calls (core/stakes.js)
    if (n === 0 && rookieRoutine.length) {
      const tpl = pick(rng, rookieRoutine);
      addOffer(state, tpl.id, { rng, clientId: routineClient(tpl) });
    } else if (routine.length && (routineOnly || (n >= NEW_PER_WEEK && rng() < ARRIVALS.routine))) {
      const tpl = weighted(rng, routine.map((m) => ({ ...m, weight: routineWeight(m) })));
      addOffer(state, tpl.id, { rng, clientId: routineClient(tpl) });
    } else if (state.jobGates && n === 0 && rookieWork.length) {
      // A gated board always has some small work, so a crew is never priced out of earning.
      const tpl = pick(rng, rookieWork);
      const client = clients.filter((c) => c.jobs.includes(tpl.id));
      addOffer(state, tpl.id, { rng, clientId: client.length ? weighted(rng, client).id : null });
    } else if (walkIns.length && n <= 1 && rng() < 1 / 3) {
      addOffer(state, pick(rng, walkIns).id, { rng, clientId: null });
    } else if (clients.length) {
      const client = weighted(rng, clients);
      const id = weighted(rng, client.jobs.filter(regular).map((j) => ({ id: j, weight: offerWeight(j, state) }))).id;
      addOffer(state, id, { rng, clientId: client.id });
    } else {
      addOffer(state, weighted(rng, open.map((m) => ({ id: m.id, weight: offerWeight(m.id, state) }))).id, { rng, clientId: null }); // nobody will call: walk-in work
    }
    added += 1;
  }
  if (added === 1) {
    const job = state.jobs.at(-1);
    const client = CLIENTS.find((c) => c.id === job.clientId);
    state.inbox.unshift({
      id: `jobs-${state.day}`, type: 'job', day: state.day,
      subject: `New job: ${jobTitle(templateById(job.templateId), job.variant).title}`,
      body: `${client ? `${client.name} has work for the crew.` : 'Walk-in work, no client attached.'} It's on the board for a week.`,
      blocking: false, read: false,
    });
  } else if (added) {
    state.inbox.unshift({
      id: `jobs-${state.day}`, type: 'job', day: state.day,
      subject: `${added} new jobs on the board`,
      body: 'Fresh work came in. Check the Jobs screen.',
      blocking: false, read: false,
    });
  }
  return added;
}
