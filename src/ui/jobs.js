// Jobs: the board and its cards, heists, side work and its picker, clients.
import { keyBtn } from './keybtn.js';
import { openingFor } from '../core/halls.js';
import { jobGrudge, GANGS } from '../core/gangs.js';
import { crewStandard } from '../core/week.js';
import { heistFor, heistCard } from '../core/heists.js';
import { NAMES } from '../config/names.js';
import { statIcon, statGlyph, crewIcons } from './icons.js';
import { calendar } from '../core/time.js';
import { LEGEND_TEXT } from '../data/legend.js';
import { NAMED_OFFER, NAMED_TEXT } from '../data/fame.js';
import { nextUnlock, JOB_GATES, jobView, templateById } from '../core/jobs.js';
import { trustOf, trustLabel } from '../core/clients.js';
import { CLIENTS } from '../data/clients.js';
import { availability } from '../core/crew.js';
import { activeRumour } from '../core/rumours.js';
import { money } from '../core/money.js';
import { jobRead, readKey, keptRead } from '../core/squad.js';
import { canWork, ask, hurry, NOW, LATER } from './boardwork.js';
import { intelFor, SIDE_TRUST, sideReward, sideTaskById, sideOdds, sidePitch, sideCost } from '../core/sidetasks.js';
import { ROLL_STATS } from '../core/development.js';
import { renderNinesCard, renderNinesPlan } from './ninesWatch.js';
import { contractsOf, contractOdds, slotTotal, postsOut, kindOf, CONTRACT } from '../core/contracts.js';
import { clientRival } from '../core/rivals.js';
import { renderExpeditions, renderExpeditionPlan } from './expeditions.js';
import { clientRivalLine } from '../data/rivals.js';
import { esc, infoButton, infoHtml, cityName, face, statName, riskWord, subTabs, infoText, districtName, statusChip, riskBadge, daysLeft } from './shared.js';
import { state, backLabel, V } from './view.js';
import { districtArt } from './districtArt.js';
import { STAKES_TEXT } from '../data/pyramid.js';

// --- jobs and planning -----------------------------------------------------
// The board in Today's dispatcher look (owner's pick C, 2026-12-01; docs/mockups/2026-12-01-jobs-board/): the sub-tabs drawn
// like Today's week row, the board an instrument panel of cards that scrolls inside itself on a wide screen, and a side column
// (street talk as a feed panel, the runners as Today's rows, the climb). Each card has three small pieces of hardware from the
// owner's picks G1, G2 and G6: the pay in a recessed readout, a status light before its label, a block cursor on the open one.

/** Street talk as a feed panel: the district's picture, the rumour's headline, its line, and a way to the district. */
function streetTalk() {
  const r = activeRumour(state);
  if (!r) return '';
  const where = NAMES.districts[r.district] ?? r.district;
  return `<section class="jx-panel jx-talk" aria-label="Street talk">
      <div class="jx-ph"><p class="jx-ph__t"><span aria-hidden="true" class="jx-ph__pre">Street // </span><span class="sr-only">Street talk, </span>${esc(where)}</p></div>
      <div class="jx-talk__art" aria-hidden="true">${districtArt(r.district) ?? ''}</div>
      ${r.tag ? `<p class="jx-talk__h">${esc(r.tag)}</p>` : ''}
      <p class="jx-talk__text">${esc(r.text)}</p>
      <button class="jx-link" data-action="district-open" data-id="${esc(r.district)}">Open ${esc(where.replace(/^The /, ''))} ›</button>
    </section>`;
}

// The climb: how far the crew's name has to travel before bigger work is offered.
function climbLine() {
  const next = nextUnlock(state);
  if (!next) return '';
  // A label, a segmented gauge to the next unlock (ten steps, whatever the gap), the number, and the rest behind an (i).
  // The (i) also holds the key to the stat icons on job cards (2026-10-28).
  const rep = state.reputation ?? 0;
  const lit = Math.round(Math.min(1, rep / next.rep) * 10);
  const ladder = Object.entries(JOB_GATES).map(([threat, need]) => `${need} (threat ${threat})`).join(', ');
  return `<div class="climb infoline">
    <span class="climb__label">Rep</span>
    <span class="jx-gauge climb__gauge" role="progressbar" aria-label="Reputation towards the next unlock" aria-valuenow="${Math.floor(rep)}" aria-valuemin="0" aria-valuemax="${next.rep}">${Array.from({ length: 10 }, (_, i) => `<i class="${i < lit ? 'on' : ''}"></i>`).join('')}</span>
    <strong class="climb__value">${Math.floor(rep)}/${next.rep}</strong>
    ${infoButton('reputation', 'About reputation and job cards')}
    <span class="climb__next">Bigger jobs open at ${next.rep} rep</span>
  </div>
  ${infoHtml('reputation', `<p class="infotext small">${esc(`Bigger work opens up once people know your name. Finished jobs build it; aborts cost it. Rookie jobs are open from the start; the rest open at ${ladder}.`)}</p>
  <p class="infotext small">On job cards, the bars are Joss's read of the risk (more and redder is riskier). The faces are the runners Joss would send. Side work, posts and journeys show the stats they test: ${ROLL_STATS.map(statIcon).join(' ')}</p>`)}`;
}

/** Joss's read of one job for the board (core/squad.js jobRead), worked out once per state. */
const readCache = new WeakMap();
/**
 * Kept reads (2026-11-14): a job's read by core/squad.js readKey, so a read survives a new state (a day passing, a change
 * elsewhere) while nothing it reads has changed. Never saved; cleared when it gets big.
 */
const kept = new Map();
export function keepRead(key, read) {
  if (kept.size > 300) kept.clear();
  kept.set(key, read);
}
let warmTimer = null;
/** The board's order: ending soonest first, then the better pay. */
export const boardOrder = () => [...state.jobs].sort((a, b) => a.expiresDay - b.expiresDay || jobView(state, b).pay - jobView(state, a).pay);
/**
 * Get the board's reads ready before they are needed. Reading the board plays practice fights (core/fight.js), slow the
 * first time after a change. With a worker (ui/boardwork.js, 2026-11-14) every job not yet known is read off the main
 * thread, in the board's order, and its card fills in when it lands. Without one (Node, an old webview), the old way:
 * one job per tick on the page. Safe to call on every render.
 */
export function warmBoard() {
  clearTimeout(warmTimer);
  if (state.founding || state.activeMission) return;
  if (canWork()) {
    for (const j of boardOrder()) if (!knownRead(j)) readOffThread(j);
    return;
  }
  const queue = boardOrder();
  const step = () => {
    const j = queue.shift();
    if (!j) return;
    try { boardRead(j); } catch { /* the real draw will report it */ }
    warmTimer = setTimeout(step, 30);
  };
  warmTimer = setTimeout(step, 150);
}
/** The read if it is already known for this state (worked out, or kept from an earlier state under the same key), else null. */
export function knownRead(job) {
  let reads = readCache.get(state);
  if (!reads) readCache.set(state, (reads = new Map()));
  if (reads.has(job.id)) return reads.get(job.id);
  const key = readKey(state, job);
  if (!kept.has(key)) return null;
  const r = keptRead(kept.get(key), state);
  reads.set(job.id, r);
  return r;
}
/** The read now, worked out on the page if it isn't known yet (the plan screen and anything else that can't wait). */
export function boardRead(job) {
  const known = knownRead(job);
  if (known) return known;
  const r = jobRead(state, job);
  keepRead(readKey(state, job), r);
  readCache.get(state).set(job.id, r);
  return r;
}
/** Joss's picks for this approach if the board's read already has them (jobRead's picks are leanPicks' for its approach). */
export function knownPicks(st, job, approach) {
  if (st !== state) return null;
  const r = knownRead(job);
  return r && r.approach === approach ? r.picks : null;
}

const asking = new Map(); // read key -> the ask out with the worker (a promise of the read, or null if it failed)
/**
 * Ask the worker for a job's read; when it lands it is kept and the job's card fills in. Resolves with the read, or null when
 * the ask failed (a newer state, a broken worker: the board asks again or reads here). `urgency` (ui/boardwork.js): a plan
 * waiting on this read asks NOW, which also hurries a background ask already held for it.
 */
function readOffThread(job, urgency = LATER) {
  const key = readKey(state, job);
  if (asking.has(key)) {
    if (urgency > LATER) hurry({ kind: 'board', jobId: job.id }, urgency);
    return asking.get(key);
  }
  const p = ask(state, { kind: 'board', jobId: job.id }, urgency).then(
    (r) => { asking.delete(key); keepRead(key, r); fillCards(); return r; },
    (why) => {
      asking.delete(key);
      if (why?.error) console.error(`board read: ${why.error}`);
      // A newer state went to the worker first: ask again for whatever the board still lacks. A broken worker: read here.
      if (why?.stale) warmBoard(); else fillCards();
      return null;
    },
  );
  asking.set(key, p);
  return p;
}
/**
 * A job's read for a plan that is waiting on it (2026-12-09): off the main thread and ahead of the board's other reads.
 * Resolves with the read, or null if it couldn't be had off the main thread (the caller tries again or reads on the page).
 */
export function readNow(job) {
  const known = knownRead(job);
  if (known) return Promise.resolve(known);
  if (!canWork()) return Promise.resolve(null);
  return readOffThread(job, NOW);
}
/** Fill in every card still waiting for its read, once the read is known (or, with no worker any more, read it here). */
function fillCards() {
  if (typeof document === 'undefined') return;
  for (const el of document.querySelectorAll('.jobcard.is-reading')) {
    const job = state.jobs.find((j) => j.id === el.dataset.id);
    if (!job || (!knownRead(job) && canWork())) continue;
    const focused = document.activeElement === el;
    const li = el.closest('li');
    li.outerHTML = jobCard(job);
    if (focused) document.querySelector(`.jobcard[data-id="${CSS.escape(job.id)}"]`)?.focus({ preventScroll: true });
  }
}

/**
 * What's unusual about an offer, most important first, at most two. Usual facts (district, threat,
 * client mood, days left) stay on the planning screen: the card only speaks up when there's news.
 */
export const namedHandle = (v) => (v.askedFor ? state.crew.find((o) => o.id === v.askedFor)?.handle ?? null : null);
/** A defining job's runner (core/legend.js): the city is asking for them by name. */
export const definingHandle = (v) => (v.defining ? state.crew.find((o) => o.id === v.defining)?.handle ?? null : null);
/** A client's passing remark that another tong wanted this job (core/rivals.js clientRival; flavour only). */
export function rivalRemark(v) {
  const job = state.jobs.find((j) => j.id === v.jobId);
  const rv = job && v.client ? clientRival(state, job, v.tpl) : null;
  return rv ? `<p class="small muted clientrival">${esc(clientRivalLine({ client: v.client.name, tong: rv.tong, jobId: v.jobId, mood: rv.mood }))}</p>` : '';
}
const namedVars = (v) => ({ op: namedHandle(v), pct: Math.round(NAMED_OFFER.payBonus * 100) });
export const fillNamed = (text, v) => text.replace(/\{(\w+)\}/g, (m, k) => namedVars(v)[k] ?? m);

function jobFlags(v) {
  const flags = [];
  const hz = heistFor(state, v.jobId); // a heist's prep or finale (core/heists.js)
  if (hz) flags.push(['named', hz.step ? `Prep · ${hz.def.name}` : `${hz.def.name} · finale`]);
  if (definingHandle(v)) flags.push(['named', LEGEND_TEXT.chip.replace('{op}', definingHandle(v))]); // their moment (core/legend.js)
  if (namedHandle(v)) flags.push(['named', fillNamed(NAMED_TEXT.chip, v)]); // a client asked for an Elite by name (renown slice 4)
  const g = jobGrudge(v.tpl, v.threat);
  if (g) flags.push(['hot', `Against ${GANGS[g.gang].short}`]); // a job that hurts a gang (core/gangs.js)
  const opens = openingFor(state, v.jobId);
  if (opens) flags.push(['named', `Opens the ${cityName(opens).replace(/^The /, '')} hall`]); // a contact's opening favour (core/halls.js)
  if (v.hinted) flags.push(['bad', 'Intel unreliable']);
  if (v.rumour) flags.push([v.threatDelta > 0 ? 'hot' : v.threatDelta < 0 ? 'good' : 'info', `Street talk: ${v.rumour.tag}`]);
  else if (v.threatDelta > 0) flags.push(['hot', 'Hotter than usual']);
  else if (v.threatDelta < 0) flags.push(['good', 'Quieter than usual']);
  if (intelFor(state, v.tpl.district, v.inside)) flags.push(['good', 'Intel here']);
  if (v.days > 1) flags.push(['info', `${v.days}-day job`]);
  return flags.slice(0, 2);
}

/** A runner's tile word: free, tired or hurt (but able), or when they're back. */
function runnerWord(a) {
  if (a.ok) return a.reason === 'fatigued' ? 'Tired' : a.reason === 'light injury' ? 'Hurt' : 'Free';
  const back = /^away until day (\d+)$/.exec(a.reason);
  if (back) return `Out · ${calendar(Number(back[1])).weekday}`;
  return a.reason[0].toUpperCase() + a.reason.slice(1);
}

/** Who is on the roster (not freelancers), free people first, with each one's availability. */
const rosterNow = () => state.crew.filter((o) => !o.freelance).map((op) => ({ op, a: availability(state, op) }))
  .sort((x, y) => Number(y.a.ok) - Number(x.a.ok));

/** The runners as Today's rows: face, name, role, and free (teal) or when they're back. Each opens the runner's page. */
function renderRunners(people) {
  const free = people.filter((x) => x.a.ok).length;
  return `<section class="jx-runners" aria-label="Runners">
      <h2 class="dsp-h">Runners <span class="dsp-h__n">${free} of ${people.length} free</span></h2>
      <ul class="dsp-rows">${people.map(({ op, a }) => `<li><button class="dsp-row" data-action="op-link" data-id="${esc(op.id)}" aria-label="${esc(op.handle)}, ${esc(runnerWord(a))}: open their page">${face(op, 'sm')}<span class="dsp-row__text"><span class="dsp-row__title">${esc(op.handle)}</span><span class="dsp-row__sub">${esc(op.role ?? '')}</span></span><span class="dsp-row__stamp ${a.ok ? (a.reason === 'ready' ? 'is-free' : 'is-worn') : ''}">${esc(runnerWord(a))}</span></button></li>`).join('')}</ul>
    </section>`;
}

const RISK_STEPS = { low: 1, moderate: 2, high: 3, extreme: 4 };
/** Joss's read of the risk as a four-step gauge with its word; dim while the read is on its way. */
function riskGauge(level) {
  const n = level ? RISK_STEPS[level] ?? 0 : 0;
  const word = level ? riskWord(level) : null;
  return `<span class="jx-risk ${level ? `jx-risk--${esc(level)}` : 'is-reading'}" role="img" aria-label="${level ? `${esc(word)} risk` : 'Joss is still reading the risk'}"><span class="jx-gauge" aria-hidden="true">${[1, 2, 3, 4].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span><span aria-hidden="true">${level ? esc(word) : '…'}</span></span>`;
}

/** A job's status in words (new, last day, ends tomorrow, wants N, days left) and its light's tone. */
export function jobStatus(j, size, short) {
  const left = j.expiresDay - state.day;
  if (left <= 0) return ['Last day', 'warn'];
  if (left === 1) return ['Ends tomorrow', 'warn'];
  if (short) return [`Needs ${size}`, 'dim'];
  if (j.offeredDay === state.day) return ['New', 'new'];
  return [`${left} days`, 'dim'];
}

function jobCard(j) {
  const v = jobView(state, j);
  const t = v.tpl;
  // With a worker the read may not be in yet: the card draws at once, quiet, and fills in when it lands (warmBoard).
  const r = knownRead(j) ?? (canWork() ? (readOffThread(j), null) : boardRead(j));
  const flags = jobFlags(v);
  // A note only when Joss's squad has a catch: someone missing, or someone tired or hurt.
  const worn = r?.crew.map((op) => ({ op, a: availability(state, op) })).find((x) => x.a.reason === 'fatigued' || x.a.reason === 'light injury');
  const note = !r ? '' : r.short ? `short ${r.short}` : worn ? `${worn.op.handle} is ${worn.a.reason === 'fatigued' ? 'tired' : 'hurt'}` : '';
  // The job's key skills, each an icon with its name (2026-11-05: the icons alone didn't say what they were).
  const size = r ? r.size || t.crewSize : null;
  const [status, tone] = jobStatus(j, size ?? t.crewSize, Boolean(r?.short));
  const n = boardOrder().findIndex((x) => x.id === j.id) + 1;
  const pay = money(v.pay);
  return `
      <li>
        <button class="jobcard jx-card ${V.plan?.jobId === j.id ? 'is-selected' : ''} ${r ? '' : 'is-reading'} ${r?.short ? 'is-short' : ''}" data-action="open-job" data-id="${esc(j.id)}">
          <span class="jx-card__ch"><i class="jx-light jx-light--${tone}" aria-hidden="true"></i><span aria-hidden="true">Job.${String(n).padStart(2, '0')} // </span><b>${esc(cityName(t.district))}</b> <span aria-hidden="true">//</span><span class="sr-only">,</span> <span class="jobcard__client">${esc(v.client?.name ?? 'Walk-in')}</span></span>
          <span class="jx-card__top"><strong class="jobcard__name">${esc(v.title)}</strong><span class="jx-pay"><span class="jx-pay__ghost" aria-hidden="true">${esc(pay.replace(/\d/g, '8'))}</span><strong class="jobcard__pay">${esc(pay)}</strong></span></span>
          <span class="jx-card__mid">
            <span class="jx-crew">${r?.crew.length ? `<span class="dsp-faces" aria-hidden="true">${r.crew.slice(0, 4).map((op) => face(op, 'sm')).join('')}</span>` : ''}<span>${r ? `<span class="jobcard__n">${size}</span> ${size === 1 ? 'runner' : 'runners'}` : '<span class="jobcard__n jobcard__wait" aria-label="Joss is still counting">–</span> runners'} · ${esc(crewStandard(v.threat).label)}${note ? ` · <span class="jobcard__note">${esc(note)}</span>` : ''}</span></span>
          </span>
          <span class="jx-card__bot">${riskGauge(r?.level)}${flags.map(([ftone, text]) => `<span class="flag flag--${ftone}">${esc(text)}</span>`).join('')}<span class="jx-tag jx-tag--${tone}">${esc(status)}</span></span>
        </button>
      </li>`;
}

/** The board's panel: its head (how many open, who is free), the cards, and Side work at its foot. */
function renderBoard(jobs, people) {
  const freeOps = people.filter((x) => x.a.ok).map((x) => x.op);
  return `<section class="jx-panel jx-board" aria-label="The job board">
      <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Board // </span>${jobs.length} open</h2>
        <span class="jx-ph__r">${freeOps.length ? `<span class="dsp-faces" aria-hidden="true">${freeOps.slice(0, 5).map((op) => face(op, 'sm')).join('')}</span>` : ''}<span>${freeOps.length} free today</span></span></div>
      ${jobs.length ? `<ul class="jx-cards scrollbox">${jobs.map(jobCard).join('')}</ul>` : '<p class="jx-empty muted">No work on the board. New work comes in through the week.</p>'}
      <button class="jx-foot" data-action="jobs-tab" data-id="side">Side work ›<span>Quick jobs for whoever is free</span></button>
    </section>`;
}

/** Jobs: what work there is. Sub-tabs Board · Side · Journeys · Clients (heists are ordinary jobs since 2026-12-04; the card is on the contact's page). `tab` overrides the sub-tab (the list beside a plan). */
export function renderJobs(tab = V.jobsTab) {
  const which = ['board', 'side', 'expeditions', 'clients'].includes(tab) ? tab : 'board';
  const people = rosterNow();
  const free = people.filter((x) => x.a.ok).length;
  const head = `<div class="jx-head">
      <h1 class="sr-only">Jobs</h1>
      ${subTabs('Jobs sections', 'jobs-tab', [['board', 'Board'], ['side', 'Side'], ['expeditions', 'Journeys'], ['clients', 'Clients']], which)}
      <p class="jx-status">Crew <b>${free} of ${people.length}</b> free</p>
    </div>`;
  if (which === 'board') {
    return `<div class="jx">${head}
      <div class="jx-cols">
        ${renderBoard(boardOrder(), people)}
        <aside class="jx-side">${streetTalk()}${renderRunners(people)}${climbLine()}</aside>
      </div></div>`;
  }
  const body = {
    side: () => renderNinesCard() + renderPosts() + renderSideBoard(),
    expeditions: () => renderExpeditions(),
    clients: () => renderClientList(),
  }[which]();
  return `<div class="jx">${head}<section class="panel jobsboard">${body}</section></div>`;
}

/**
 * The board fits the window from where it starts on a wide screen (as Today's open message, ui/dispatch.js fitReader): CSS caps
 * it at the window under the sticky top bar and this lowers the cap by whatever sits above it, so the cards scroll inside the
 * panel and the page doesn't. Only when that leaves most of the window; on a short screen the page scrolls. A no-op elsewhere.
 */
export function fitBoard(rootEl) {
  const box = rootEl?.querySelector?.('.jx-cols > .jx-board');
  if (!box || box.closest('.jobsplit') || typeof window === 'undefined') return; // beside a plan the whole list scrolls instead
  const top = box.getBoundingClientRect().top + (window.scrollY ?? 0);
  const fits = window.innerHeight - top >= window.innerHeight * 0.6;
  box.style.setProperty('--board-top', `${fits ? Math.max(84, Math.round(top)) : 84}px`);
}

const PURPOSE = { money: 'Money', training: 'Training', trust: 'Client trust', info: 'Intel' };

/** A side task's headline is its reward; an intel task names the board jobs it would help. */
function sideHeadline(t) {
  if (t.purpose === 'training') return `Trains ${statName(t.stat)}`;
  if (t.purpose === 'trust') return `${CLIENTS.find((c) => c.id === t.client)?.name ?? t.client} trusts us more (+${SIDE_TRUST})`;
  if (t.purpose === 'money') return sideReward(t);
  const helped = state.jobs.map((j) => templateById(j.templateId)).filter((tpl) => tpl.district === t.district).map((tpl) => tpl.name);
  return helped.length ? `Intel for ${helped.join(', ')}` : 'Intel (no job on the board needs it yet)';
}

/** This week's side tasks, under the job board: compact rows, the reward first. */
function renderSideBoard() {
  const board = (state.sideBoard ?? []).map(sideTaskById).filter(Boolean);
  return `
      <h2>Side work this week</h2>
      <div class="infoline"><p class="muted small">Small jobs for whoever's free.</p>${infoButton('side-work', 'About side work')}</div>
      ${infoText('side-work', 'One-off jobs for whoever isn\'t on the main work. They\'re away for the days shown, and the result comes back with them. A new board every Monday.')}
      ${board.length ? `<ul class="list list--cols sidelist">
        ${board.map((t) => `
          <li>
            <button class="row siderow" data-action="open-side" data-id="${esc(t.id)}">
              <strong class="siderow__reward siderow__reward--${esc(t.purpose)}">${esc(sideHeadline(t))}</strong>
              <span class="siderow__meta">${t.days} ${t.days === 1 ? 'day' : 'days'} · ${crewIcons(t.crew)}</span>
              <span class="siderow__sub">${esc(t.name)} · ${esc(districtName(t.district))} · ${statIcon(t.stat)}</span>
            </button>
          </li>`).join('')}
      </ul>` : '<p class="muted">Nothing left this week. More on Monday.</p>'}
`;
}

// --- security posts (core/contracts.js, 2026-11-21) -------------------------------------------
const clientOf = (id) => CLIENTS.find((c) => c.id === id)?.name ?? 'A client';

/** Posts this week (a client pays per runner kept on a post) and the posts running now. */
function renderPosts() {
  const offers = contractsOf(state).offers;
  const out = postsOut(state);
  const ops = (ids) => ids.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
  return `
      <h2>Posts</h2>
      <div class="infoline"><p class="muted small">A post is steady guard or escort work. The client pays by the week for each runner you keep there.</p>${infoButton('posts', 'About posts')}</div>
      ${infoText('posts', `Guard a door, escort a courier, watch a stall row. The runners are away for the days shown and the pay builds day by day, paid on Sunday. Most days are quiet; if the post is hit they call you: hold it, or give it up and come home. Posts teach a little but earn no fame. You can pull runners off early (trust ${CONTRACT.trust.pullOff}). New posts every Monday.`)}
      ${out.length ? `<ul class="list postsout" aria-label="On a post now">
        ${out.map((p) => {
          const last = p.log.at(-1);
          return `<li class="ctpost">
            <div class="ctpost__top"><strong>${esc(p.name)}</strong><span class="ctpost__faces">${ops(p.crewIds).map((o) => face(o, 'sm')).join('')}</span></div>
            <p class="small muted">${esc(districtName(p.district))} · until ${esc(calendar(p.endDay).weekday)} · ${money(p.owed)} so far</p>
            ${last ? `<p class="small ctpost__log ctpost__log--${esc(last.tone)}">${esc(last.text)}</p>` : '<p class="small muted">First day on the post.</p>'}
            <button class="btn btn--ghost btn--small" data-action="pull-post" data-id="${esc(p.id)}">Pull them off (trust ${CONTRACT.trust.pullOff})</button>
          </li>`;
        }).join('')}
      </ul>` : ''}
      ${offers.length ? `<ul class="list list--cols sidelist">
        ${offers.map((o) => `
          <li>
            <button class="row siderow" data-action="open-post" data-id="${esc(o.id)}">
              <strong class="siderow__reward siderow__reward--money">${money(slotTotal(o))} a runner</strong>
              <span class="siderow__meta">${o.days} ${o.days === 1 ? 'day' : 'days'} · ${crewIcons(o.slots)}</span>
              <span class="siderow__sub">${esc(kindOf(o).name)} · ${esc(clientOf(o.clientId))} · ${esc(districtName(o.district))} · ${kindOf(o).stats.map(statIcon).join('')}</span>
            </button>
          </li>`).join('')}
      </ul>` : '<p class="muted small">No posts left this week. More on Monday.</p>'}`;
}

/** Putting runners on a post: the slots across the top, then whoever is free, the best fit first. */
function renderPostPlan() {
  const o = contractsOf(state).offers.find((x) => x.id === V.sidePlan.postId);
  if (!o) { V.sidePlan = null; return renderJobs(); }
  const k = kindOf(o);
  const picked = V.sidePlan.crew.map((id) => state.crew.find((op) => op.id === id)).filter(Boolean);
  const odds = picked.length ? contractOdds(state, o, V.sidePlan.crew) : null;
  const fit = (op) => k.stats.reduce((n, st) => n + (op.stats[st] ?? 0), 0);
  const bench = state.crew.filter((op) => !op.freelance && !V.sidePlan.crew.includes(op.id)).sort((a, b) => fit(b) - fit(a));
  const slots = Array.from({ length: o.slots }, (_, i) => picked[i] ?? null);
  return `
    <section class="panel postplan">
      <button class="btn btn--ghost" data-action="back">← ${esc(backLabel())}</button>
      <h1>${esc(k.name)}: ${esc(clientOf(o.clientId))}</h1>
      <p class="muted">${esc(districtName(o.district))} · ${o.days} day${o.days > 1 ? 's' : ''} away · up to ${o.slots}</p>
      <p class="body">${esc(o.post)}</p>
      <div class="riskcard">
        <p><strong>Pay:</strong> ${money(slotTotal(o))} a runner for the post, ${money(slotTotal(o) * Math.max(1, picked.length))} with ${Math.max(1, picked.length)} on it, paid on Sunday as it builds.</p>
        <p><strong>If it is hit:</strong> they call you. Hold it (a runner can be badly hurt, and the post can be lost) or give it up (everyone comes home).</p>
        <p class="muted small">${esc(k.blurb)} Kept on ${k.stats.map(statName).join(' and ')}. A little experience; no fame.</p>
      </div>
      <h2>On the post</h2>
      <div class="slotchips postslots">
        ${slots.map((op, i) => (op
    ? `<button class="slotchip slotchip--on" data-action="post-remove" data-id="${esc(op.id)}" aria-label="${esc(op.handle)} on the post. Tap to take them off.">${face(op, 'sm')}<b>${esc(op.handle)}</b><small>${k.stats.map((st) => `${statName(st)} ${op.stats[st]}`).join(' · ')}</small></button>`
    : `<div class="slotchip" aria-label="Slot ${i + 1}: empty"><b>+ Slot ${i + 1}</b><small>${i === 0 ? 'Pick below' : 'Optional'}</small></div>`)).join('')}
      </div>
      <h2>Free to send</h2>
      <ul class="list postbench">
        ${bench.map((op) => {
          const a = availability(state, op);
          const full = picked.length >= o.slots;
          return `<li><button class="row postpick" data-action="post-add" data-id="${esc(op.id)}" ${a.ok && !full ? '' : 'disabled'}>
              ${face(op, 'sm')}
              <span class="row__main"><strong>${esc(op.handle)}</strong> <span class="muted">${esc(op.role)} · ${money(op.wage)}/wk</span><br><span class="small">${k.stats.map((st) => `${statName(st)} ${op.stats[st]}`).join(' · ')}</span></span>
              <span class="row__meta">${a.ok ? (full ? '<span class="muted small">Slots full</span>' : '<span class="small">Add</span>') : statusChip(a)}</span>
            </button></li>`;
        }).join('')}
      </ul>
    </section>
    <div class="planbar">
      <div class="planbar__read">
        ${odds ? riskBadge(odds.risk) : '<span class="risk risk--none">nobody yet</span>'}
        <span class="planbar__why">${esc(odds ? `${Math.round(odds.chance * 100)}% chance of a quiet day · ${odds.reads.map((r) => `${statName(r.stat)} ${r.value}`).join(', ')}` : `Pick up to ${o.slots}`)}</span>
      </div>
      ${keyBtn(picked.length ? `Put ${picked.length} on it` : 'Pick someone', 'data-action="take-post"', { disabled: !picked.length })}
    </div>`;
}

/** Planning a side task: who goes, how likely it goes well, what it gives and costs. */
export function renderSidePlan() {
  if (V.sidePlan.postId) return renderPostPlan();
  if (V.sidePlan.nines) return renderNinesPlan();
  if (V.sidePlan.expGoal) return renderExpeditionPlan();
  const t = sideTaskById(V.sidePlan.taskId);
  if (!t || !(state.sideBoard ?? []).includes(t.id)) { V.sidePlan = null; return renderJobs(); }
  const odds = V.sidePlan.crew.length ? sideOdds(state, t, V.sidePlan.crew) : null;
  return `
    <section class="panel">
      <button class="btn btn--ghost" data-action="back">← ${esc(backLabel())}</button>
      <h1>${esc(t.name)}</h1>
      <p class="muted">${esc(districtName(t.district))} · ${esc(PURPOSE[t.purpose])} · ${t.days} day${t.days > 1 ? 's' : ''} away · up to ${t.crew}</p>
      <p class="body">${esc(sidePitch(t))}</p>
      <div class="riskcard">
        <p><strong>If it goes well:</strong> ${esc(sideReward(t, Math.max(1, V.sidePlan.crew.length)))}.</p>
        <p><strong>If it goes badly:</strong> ${esc(sideCost(t))}.</p>
        <p class="muted small">One roll on ${esc(statName(t.stat))}. Everyone sent learns a little ${esc(statName(t.stat))}${t.purpose === 'training' ? ', more if it goes well' : ''}.</p>
      </div>
      <h2>Who goes (up to ${t.crew})</h2>
      <ul class="list">
        ${state.crew.filter((op) => !op.freelance).map((op) => {
          const a = availability(state, op);
          const on = V.sidePlan.crew.includes(op.id);
          return `
          <li>
            <button class="row pick ${on ? 'is-on' : ''}" data-action="toggle-side-crew" data-id="${esc(op.id)}" ${a.ok ? '' : 'disabled'} aria-pressed="${on}">
              <span class="pick__box">${on ? '✓' : ''}</span>
              ${face(op, 'sm')}
              <span class="row__main"><strong>${esc(op.handle)}</strong> <span class="muted">${esc(op.role)}</span><br><span class="small">${esc(statName(t.stat))} ${op.stats[t.stat]}</span></span>
              <span class="row__meta">${statusChip(a)}</span>
            </button>
          </li>`;
        }).join('')}
      </ul>
    </section>
    <div class="planbar">
      <div class="planbar__read">
        ${odds ? riskBadge(odds.risk) : '<span class="risk risk--none">nobody yet</span>'}
        <span class="planbar__why">${esc(odds ? `${odds.op.handle} on ${statName(t.stat)} (${odds.value}${odds.notes.length ? ', ' + odds.notes.join(', ') : ''})` : `Pick up to ${t.crew}`)}</span>
      </div>
      ${keyBtn(V.sidePlan.crew.length ? `Send ${V.sidePlan.crew.length}` : 'Pick someone', 'data-action="send-side"', { disabled: !V.sidePlan.crew.length })}
    </div>`;
}

const trustTone = (t) => (t >= 60 ? 'good' : t >= 40 ? 'mid' : 'bad');
const TRUST_NOTE = 'Finished jobs build trust; aborts and "client unhappy" choices cost it. High trust pays up to 15% more; below 20, a client stops calling. Trust drifts back towards neutral each week.';

/** Jobs › Clients: a row for each client (trust and what they have on the board now), each opening the client's page. */
function renderClientList() {
  return `
      <div class="infoline"><p class="muted small">Where you stand with each.</p>${infoButton('clients', 'About client trust')}</div>
      ${infoText('clients', TRUST_NOTE)}
      <ul class="list list--cols clientlist">
        ${CLIENTS.map((c) => {
          const t = trustOf(state, c.id);
          const open = state.jobs.filter((j) => j.clientId === c.id).length;
          return `<li><button class="row clientrow" data-action="client-open" data-id="${esc(c.id)}">
            <span class="row__main"><strong>${esc(c.name)}</strong><br><span class="muted small">${open ? `${open} on the board` : 'Nothing on the board'}</span></span>
            <span class="trust trust--${trustTone(t)}">${esc(trustLabel(t))}<br><span class="small">${t}/100</span></span></button></li>`;
        }).join('')}
      </ul>`;
}

/**
 * A client's page (Jobs › Clients, the one home of a client from any link): where you stand and what they have on the
 * board now, then who they are (the line from data/clients.js, unchanged). Shown for a client with no jobs too.
 */
export function renderClientPage() {
  const c = CLIENTS.find((x) => x.id === V.clientPage);
  if (!c) { V.clientPage = null; return renderJobs(); }
  const t = trustOf(state, c.id);
  const theirs = state.jobs.filter((j) => j.clientId === c.id).map((j) => ({ j, v: jobView(state, j) }));
  return `
    <section class="panel clientpage">
      <button class="linkbtn" data-action="back">‹ ${esc(backLabel())}</button>
      <h1>${esc(c.name)}</h1>
      <p class="muted small">${esc(cityName(c.district))}</p>
      <div class="clientpage__trust"><span class="trust trust--${trustTone(t)}">${esc(trustLabel(t))}<br><span class="small">${t}/100</span></span>
        <p class="muted small">${esc(TRUST_NOTE)}</p></div>
      ${heistCard(state)?.clientId === c.id ? renderHeist() : ''}
      <h2>On the board now</h2>
      ${theirs.length ? `<div class="stack">${theirs.map(({ j, v }) => `<button class="btn" data-action="open-job" data-id="${esc(j.id)}">${esc(v.title)} · ${money(v.pay)} · ${daysLeft(j.expiresDay)}</button>`).join('')}</div>`
        : '<p class="muted small">Nothing from them on the board right now.</p>'}
      <h2>About them</h2>
      <p class="body">${esc(c.desc)}</p>
      ${state.pyramid && STAKES_TEXT.prefers[c.prefers] ? `<p class="muted small">${esc(STAKES_TEXT.prefers[c.prefers])}</p>` : ''}
    </section>`;
}

/**
 * The command centre's list (2026-11-05): everyone out, calls first, then side work. Everything can
 * be done from here without the map; picking a district (on the map or a crew's district) narrows it.
 */
/**
 * The heist on, at the top of its contact's client page (core/heists.js, 2026-11-07; on Jobs › Heists until
 * 2026-12-04, when heists became ordinary jobs): its prep steps, what each gives the finale, a Plan or Buy on
 * each, and the finale once it's up. Nothing when no heist is on.
 */
function renderHeist() {
  const c = heistCard(state);
  if (!c) return '';
  const onBoard = (id) => id && state.jobs.some((j) => j.id === id);
  const finUp = onBoard(c.finaleJobId);
  const days = c.weekStart - state.day;
  const when = finUp ? `The finale is on the board until ${calendar(c.finaleDay).weekday}.`
    : c.finaleJobId ? 'The finale is under way.'
    : `The finale goes up ${days <= 1 ? 'tomorrow' : `${calendar(c.weekStart).weekday}, in ${days} days`}.`;
  const mark = { done: '✓', bought: '✓', asked: '·', failed: '✗' };
  const go = (st) => {
    if (st.status === 'asked') return onBoard(st.jobId) ? `<button class="heist__go" data-action="open-job" data-id="${esc(st.jobId)}">Plan ›</button>` : '<span class="heist__go is-quiet">Out</span>';
    if (st.status === 'failed' && st.buy) return st.buy.ok ? `<button class="heist__go" data-action="heist-buy" data-id="${esc(c.id)}|${esc(st.id)}">Buy ${money(st.buy.price)}</button>` : `<span class="heist__go is-quiet">${esc(st.buy.reason)}</span>`;
    return '';
  };
  return `
    <section class="heist" aria-label="Heist: ${esc(c.name)}">
      <p class="heist__kicker">Heist · ${esc(c.contact)}</p>
      <h3 class="heist__name">${esc(c.name)}</h3>
      <p class="heist__when small">${when} ${c.prepared} of ${c.steps.length} prepared.</p>
      <ol class="heist__steps">
        ${c.steps.map((st) => `
        <li class="heist__step is-${st.status}">
          <span class="heist__mark" aria-hidden="true">${mark[st.status]}</span>
          <span class="heist__text"><span>${esc(st.line)}</span><span class="heist__fx">${esc(st.effect)}${st.status === 'bought' ? ' · bought' : st.status === 'failed' ? ' · not done' : ''}</span></span>
          ${go(st)}
        </li>`).join('')}
      </ol>
      ${finUp ? `<button class="btn heist__finale" data-action="open-job" data-id="${esc(c.finaleJobId)}">Plan the finale</button>` : ''}
    </section>`;
}
