// The watch screen (PLAN-CORE-LOOP.md, slice 2): the run plays out on its own, one step at a
// time on a timer (core/autorun.js autoStep), as a feed of cards with headlines over a site plan
// (ui/siteplan.js). It stops when the crew calls you in (needsPlayer); the call-in card sits in
// the feed. Pause holds the clock; Faster speeds it up.
//
// app.js re-renders the whole page on every change, which would restart every animation, so
// while a job runs it hands the new state to syncWatch instead: new feed items are appended,
// the rest of the page stays put.
//
// Wide screens put the map and the feed side by side, the feed scrolling in its own column; on
// phones the feed runs under the map. Either way the feed follows new moments until you scroll up
// yourself; then it stays put, with a "↓ N new" button, until you're back at the bottom (owner,
// 2026-10-28). Its own smooth scrolling never counts as you scrolling away (2026-11-03: it
// sometimes stopped following when a new moment arrived mid-scroll).

import { lookOfJob, slowNote, timeFight } from './fightlook.js';
import { runPlace, runSite, stopOf, DEFAULT_HEADING, mapsOf } from '../core/multimap.js';
import { feedItems } from '../core/feed.js';
import { moodFor } from './sitemood.js';
import { cityFor } from './tiltCity.js';
import { needsPlayer, dayDone } from '../core/autorun.js';
import { playSound } from './sound.js';
import { ALERT_MAX, ALERT_FIGHT, OVERWATCH_KIT, ZONES } from '../core/incidents.js';
import { neighbour } from '../core/ninesMood.js';
import { sitePlanSvg, bindSitePlan, floorTag } from './siteplan.js';
import { face } from './shared.js';
import { FLOOR_WORDS } from '../data/towers.js';
import { templateById } from '../core/jobs.js';
import { guardPosts } from '../core/battle.js';
import { currentStep } from '../core/mission.js';
import { commandView } from './fightorders.js';
import { foesOf } from './runscenes.js';
import { duelFor, playDuel, skipDuel, DUEL_MS } from './duel.js';
import { fightView, enemiesLeft, stageOf } from '../core/runfight.js';
import { editingOrders, fightPace } from './fightscreen.js';
import { createSides } from './fightsides.js';

/** Is a fight waiting for the player's orders (command fights: the panel and the map's overlay)? */
const fightWaiting = (state) => { const am = state.activeMission; return !!am?.battle && !am.done && !am.pending && !am.critical && currentStep(am)?.type === 'battle' && needsPlayer(state); };

// The live battle view's pace (ui/fightscreen.js fightPace): Fast is the watched path plus a timer, the next round
// played on the orders as they stand once the round's picture is done. Call-ins still stop it (am.pending).
const FAST_HOLD = 900; // ms after a round's picture before Fast plays the next one

const FAST = 0.35;
const SPEEDS = [['0.5×', 2], ['1×', 1], ['2×', 0.5], ['4×', 0.25]]; // label, the multiplier on every wait
// How long each kind of moment stays before the next step (ms at normal speed): routine moments
// pass quickly, failures and saves linger, call-ins wait for you.
const PACE = { quick: 150, phase: 1000, beat: 2000, note: 1300, card: 1300, result: 1000, bad: 700 };

let lastKey = null; // the key of the watch before this one, so a new stop of the same job can fade in (mountWatch)
let carried = null; // { job, shown }: the watch this render replaces and how much of the feed it had shown; null when the page before wasn't the job (a call just taken)
let live = null; // { key, el, plan, shown, timer, chain, onAuto, ui, callKey, unseen }
let paused = false;
let speed = 1;

const opsOf = (state, ids) => ids.map((id) => state.crew.find((o) => o.id === id) ?? state.memorial?.find((o) => o.id === id) ?? neighbour(id)).filter(Boolean);

/** The live header, the feed and the controls. Done jobs show the same feed, still. */
export function renderWatch(ui, state, end = '') {
  const am = state.activeMission;
  const done = !!am.done;
  return `
    <div class="watch ${done ? 'is-done' : ''}" data-mission="${ui.esc(am.jobId)}">
      <div class="watch__live">
        <div class="watch__map">${sitePlanSvg({ kit: am.overwatch?.kit ?? null, site: placeSite(am), tilt: lookOfJob(am.jobId) === 'new', ...placeMood(am) })}
          <span class="watch__phase" aria-live="polite"></span>
          <span class="watch__caption" aria-live="polite" hidden></span>
          <div class="watch__uncalled" aria-live="polite" hidden></div>
          <span class="watch__alert" role="img"></span>
          ${(() => { const tag = floorTag(placeSite(am)); return tag ? `<span class="watch__floortag">${ui.esc(tag)}</span>` : ''; })()}
        </div>
        <p class="watch__slow" aria-live="polite" ${slowNote(am.jobId) ? '' : 'hidden'}>${ui.esc(slowNote(am.jobId))}</p>
        <p class="watch__strip" aria-live="polite" hidden></p>
        <div class="watch__sides fsd" hidden></div>
        <details class="watch__log" hidden><summary>Commentary</summary><ol></ol></details>
        <div class="watch__tally"></div>
      </div>
      <div class="watch__side">
        <details class="watch__key"><summary>What these mean</summary><p><b>Alert</b> is how much attention the crew has drawn. Each step makes the rest of the job harder; from ${ALERT_FIGHT}, any enemy they meet means a fight; and at the top they have to go loud or get out. <b>Rescues</b> counts the times someone got a teammate out of trouble. <b>Hurt</b> is how many have been injured so far.</p></details>
        <div class="watch__feed" aria-live="polite"></div>
        <div class="watch__callin"></div>
        ${end ? `<div class="watch__end">${end}</div>` : ''}
        <button class="btn watch__new" data-action="watch-latest" hidden></button>
      </div>
      ${done ? '' : `
      <div class="watch__bar">
        <button class="btn btn--ghost watch__btn" data-action="watch-pause" aria-pressed="${paused}">${paused ? 'Resume' : 'Pause'}</button>
        <span class="watch__speeds" role="group" aria-label="Speed">${SPEEDS.map(([label, k]) => `<button class="btn btn--ghost watch__btn watch__speed" data-action="watch-speed" data-id="${k}" aria-pressed="${speed === k}">${label}</button>`).join('')}</span>
        <button class="btn btn--ghost watch__btn" data-action="step" ${paused ? '' : 'hidden'}>Next</button>
      </div>`}
    </div>`;
}

/** Is this page already showing this job's watch? Then app.js syncs instead of re-rendering. */
// A multi-map job (core/multimap.js) changes map at each stop: the stop is part of the key, so a new stop mounts the watch afresh on its map.
// A fight that goes inside a tower (core/runfight.js startFight, am.insideFloor) mounts the watch afresh on the floor.
const watchKey = (am) => `${am.jobId}|${am.maps?.at ?? ''}${am.insideFloor ? `|floor${am.insideFloor.floor}` : ''}`;
/** The map's lighting mood (ui/sitemood.js): from the place's key, so a job (or a stop) always looks the same; never rain on a tower
 *  floor (it's indoors). Picture only. */
const placeMood = (am) => { const p = runPlace(am, templateById(am.templateId)); return { mood: p.inside ? 'plain' : moodFor(p.key), district: p.district, city: cityFor(p.key, p.district) }; };
const placeSite = (am) => runSite(am, templateById(am.templateId));
/** The street an inside job came up from (its own map, as before the floor): where the walk out ends (2026-12-20). */
const streetOf = (am) => ({ ...am, insideFloor: null });

const STAMP_MS = 1800; // styles.css .watch__stamp
/**
 * The floor's stamp over the map (2026-12-20, the inside-next mockup's part c): UP TO FLOOR 42 as the watch moves onto an inside job's floor,
 * DOWN TO THE STREET as it leaves. Gone after about a second and a half, or on a tap. Returns when it will be gone (performance.now() ms).
 */
function floorStamp(el, text) {
  const map = el.querySelector('.watch__map');
  if (!map) return 0;
  map.querySelector('.watch__stamp')?.remove();
  const card = document.createElement('div');
  card.className = 'watch__stamp';
  card.setAttribute('role', 'status');
  card.textContent = text;
  card.addEventListener('click', (e) => { e.stopPropagation(); card.remove(); });
  card.addEventListener('animationend', () => card.remove(), { once: true });
  setTimeout(() => card.remove(), STAMP_MS + 400); // no animation: never leave it up
  map.append(card);
  return performance.now() + STAMP_MS;
}
/** Is this watch the one moving onto an inside job's floor from the same job's street (the watch before it)? */
const arrivingOnFloor = (am, before) => !!am.insideFloor && !am.done && !!before && before === watchKey(streetOf(am));
export const isWatching = (root, am) => !!live && !am.done && live.key === watchKey(am) && root.contains(live.el);

/**
 * The job on screen has just finished (this render is its last step): where its map last was, so
 * the redraw can walk the crew out from there instead of snapping them to the van. Call before stopWatch.
 */
export function justFinished(am) {
  return live && am?.done && live.key === watchKey(am) ? { zone: live.zone ?? am.zone } : null;
}

/**
 * Is the watch on screen about to move this job from one stop to the next? Then app.js fades the map out to
 * black first (fadeOutStop) and draws the new stop after, which fades in from the same black (2026-12-09).
 * Not before the first stop: the map is already under the held black card (travelCard).
 */
export function leavingStop(root, am) {
  if (!live || live.faded || !am?.maps?.at || am.done || !root.contains(live.el)) return false;
  const [job, at] = live.key.split('|');
  return job === am.jobId && at !== '' && at !== am.maps.at;
}

let leaving = null; // the fade-out's timer (fadeOutStop)
const FADE_OUT_MS = 600; // styles.css .watch__travel--out

/** Fade the map out to black under the next stop's time and place, then call then() (app.js: render). */
export function fadeOutStop(am, then) {
  if (leaving || !live) return; // already fading: the draw at its end shows the newest state
  if (live.timer) clearTimeout(live.timer);
  live.timer = null;
  const tpl = templateById(am.templateId);
  travelCover(live.el, stopOf(tpl, am.maps.at, am), 'out');
  const me = live;
  leaving = setTimeout(() => { leaving = null; me.faded = true; then(); }, FADE_OUT_MS);
}

/** Stop the clock (the job ended, or the page changed). */
export function stopWatch() {
  if (leaving) { clearTimeout(leaving); leaving = null; }
  if (live) lastKey = live.key;
  carried = live ? { job: live.key.split('|')[0], shown: live.shown } : null;
  if (live?.timer) clearTimeout(live.timer);
  if (live?.fastTimer) clearTimeout(live.fastTimer);
  live?.unlisten?.();
  live = null;
}

/**
 * A multi-map job's new stop: the map fades in from black under a card with the time and the place,
 * so the crew's step from one map to the next reads as a journey, not a jump (2026-11-24). Only when
 * the watch before this one was the same job's earlier stop.
 * Before the first stop (am.maps.at still null) the watch would draw the job's own map, then cut to black
 * when the stop lands: instead the map starts under a black card that holds, naming the stop to come, and the
 * stop's own card takes over from it and fades in (2026-12-09). Not when the crew is done for the day.
 * Joining a crew on its way to its next stop (a call taken, 2026-12-22): the same held card, so the stop they have already left never shows.
 * Returns when a fading card will be gone (performance.now() ms), so the clock waits for the map to show (schedule).
 */
function travelCard(el, am, before, joining) {
  if (am.done || !am.maps) return;
  const tpl = templateById(am.templateId);
  if (!mapsOf(tpl, am)) return;
  const at = am.maps.at;
  const step = currentStep(am);
  const leavingNow = step?.type === 'stop' && !dayDone(am);
  if (!at || (joining && leavingNow)) {
    if (leavingNow) travelCover(el, stopOf(tpl, step.id, am), 'hold');
    return;
  }
  if (!before || before === watchKey(am) || before.split('|')[0] !== am.jobId) return;
  return travelCover(el, stopOf(tpl, at, am), 'in');
}

/** The black card over the map: 'hold' (stays until the next draw replaces it), 'out' (fades up to black: the map
 * leaving a stop) or 'in' (black, then fades away: the new stop's map arriving). */
function travelCover(el, stop, kind) {
  const map = el.querySelector('.watch__map');
  if (!map) return;
  const card = document.createElement('div');
  card.className = `watch__travel${kind === 'in' ? '' : ` watch__travel--${kind}`}`;
  card.setAttribute('role', 'status');
  card.innerHTML = `<b class="watch__travel-time">${stop.time ?? ''}</b><span class="watch__travel-place">${stop.place ?? ''}</span>`;
  map.append(card);
  if (kind !== 'in') return;
  card.addEventListener('animationend', () => card.remove(), { once: true });
  setTimeout(() => card.remove(), 3000); // reduced motion or no animation: never leave it up
  return performance.now() + Math.min(3000, (parseFloat(getComputedStyle(card).animationDuration) || 0) * 1000);
}

/**
 * Bind a freshly drawn watch (renderWatch) to the state: draw the plan and what has happened so
 * far without animation, then carry on. onAuto: take the next step (app.js: setState(autoStep)).
 */
export function mountWatch(el, state, { onAuto, onFightNext = null, ui, finishing = null }) {
  if (!el) return;
  const am = state.activeMission;
  const from = finishing?.zone ?? null;
  const out = am.out ?? [];
  // Up to an inside job's floor (2026-12-20): the crew steps out of the lift, under the stamp, and walks on from there (not mid-fight).
  const arriving = !finishing && arrivingOnFloor(am, lastKey) && !am.battle;
  // A big raid's help on its way is on the job but not here yet: no token until they come in (fightstage's enter draws it).
  const coming = new Set((am.battle?.reinforce ?? []).filter((h) => h.help && !am.battle.runners.some((r) => r.id === h.runner.id)).map((h) => h.runner.id));
  const team = opsOf(state, am.crewIds.filter((id) => !out.includes(id) && !coming.has(id)));
  const ow = am.overwatch ? { op: state.crew.find((o) => o.id === am.overwatch.id), kit: am.overwatch.kit } : null;
  const plan = bindSitePlan(el.querySelector('.siteplan'), {
    // a finished job stays where the crew ended up (am.zone)
    team, overwatch: ow?.op ? ow : null, zone: arriving ? 'in' : from ?? am.zone ?? 'start',
    speed: () => speed, site: placeSite(am),
    wheels: am.wheels ? opsOf(state, [am.wheels])[0] : null,
    // One token at the van when the same person drives and stands by (the In the van seat, 2026-12-04).
    standby: am.standby && !am.standby.joined && am.standby.id !== am.wheels ? opsOf(state, [am.standby.id])[0] : null,
    out: opsOf(state, out),
    pace: () => fightPace(live?.state?.activeMission ?? state.activeMission),
    caption: (text, tier) => showCaption(el, text, tier),
    banner: (x) => showBanner(el, x, opsOf(live?.state ?? state, [x.id])[0]),
    say: (entry) => commentary(el, entry),
    crew: (id) => opsOf(live?.state ?? state, [id])[0] ?? null,
    foes: am.insideFloor ? null : foesOf(templateById(am.templateId), am.jobId),
    sides: createSides(el.querySelector('.watch__sides'), { crew: (id) => opsOf(live?.state ?? state, [id])[0] ?? null }),
  });
  timeFight(el.querySelector('.siteplan'), am.jobId, () => { const note = el.querySelector('.watch__slow'); if (note) { note.textContent = slowNote(am.jobId); note.hidden = false; } }); // small people only on a device that keeps up (ui/fightlook.js)
  live?.unlisten?.();
  const seen = carried?.job === String(am.jobId) ? carried.shown : null; // null: the job wasn't on screen before this
  const arriveUntil = (arriving ? floorStamp(el, FLOOR_WORDS.up.replace('{floor}', am.insideFloor.floor)) : travelCard(el, am, lastKey, seen === null)) ?? 0; // the clock waits for the new stop's map to fade in (schedule), or the floor's stamp
  live = { key: watchKey(am), el, plan, arriveUntil, shown: 0, timer: null, chain: Promise.resolve(), onAuto, onFightNext, ui, callKey: null, unseen: 0, pinned: true, autoUntil: 0, state, fastTimer: null,
    faded: !!el.querySelector('.watch__travel--hold') }; // already black: the next stop is drawn at once, with no fade out first (leavingStop)
  // Following: pinned to the newest moment until the reader scrolls. Scroll events while our own
  // scroll is still moving don't count; a wheel, a touch or a key means the reader took over.
  const me = live;
  el.querySelector('.watch__map')?.addEventListener('click', (e) => skipWait(me, e));
  const onScroll = () => {
    if (live !== me || performance.now() < me.autoUntil) return;
    me.pinned = atBottom(el);
    if (me.pinned) markSeen();
  };
  const takeOver = () => { me.autoUntil = 0; };
  const side = el.querySelector('.watch__side');
  side.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  for (const ev of ['wheel', 'touchmove', 'keydown']) window.addEventListener(ev, takeOver, { passive: true });
  me.unlisten = () => {
    window.removeEventListener('scroll', onScroll);
    for (const ev of ['wheel', 'touchmove', 'keydown']) window.removeEventListener(ev, takeOver);
  };
  // The plan sticks just under the top bar (its height changes with the screen width).
  el.style.setProperty('--live-top', `${document.querySelector('.topbar')?.offsetHeight ?? 0}px`);
  // Side by side, the feed column is as tall as the map column beside it, so both end together
  // with a gap above the screen's edge (owner, 2026-11-03: the fight orders ran to the bottom).
  const liveCol = el.querySelector('.watch__live');
  if (liveCol && typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(() => el.style.setProperty('--live-h', `${liveCol.offsetHeight}px`));
    ro.observe(liveCol);
    const off = me.unlisten;
    me.unlisten = () => { off(); ro.disconnect(); };
  }
  plan.moments((am.queue ?? []).flatMap((q, step) => (q.type === 'incident' && (q.zone === 'inside' || (q.zone === 'in' && !am.insideFloor)) ? [{ step, incident: q.id, zone: q.zone }] : [])), am.jobId); // where on the walk each will happen (a tower floor, the streets of the Docks and Old Town)
  if (am.battle) plan.syncFight({ ...fightView(am.battle), ...(am.battle.engine === 2 && am.battle.spots ? { stage: stageOf(am.battle) } : {}) }); // a page opened mid-fight draws it as it stands
  sync(state, { animate: false, seen });
  if (arriving && am.zone && am.zone !== 'in') { const walk = plan.next({ zone: am.zone, at: am.step }); live.arriveUntil = Math.max(live.arriveUntil, performance.now()) + (walk?.ms ?? plan.walkMs(am.zone)) * speed; live.chain = live.chain.then(() => plan.enter(am.zone, walk?.way)).catch(() => {}); } // off the lift, on to where they are, or to the first moment on the way
  // A job just finished: the page redraws in the same layout, with the summary at the end of the
  // feed (owner, 2026-11-03: "it can stay in the same view with the summary there"). Show it.
  // Just finished here (playtest, 2026-11-07): walk out from where they were, then the end of the
  // job gets its moment (ui.finale: the result and the team) before the summary in the feed.
  if (am.done && finishing) {
    const me = live;
    (async () => {
      if (from !== am.zone && am.zone) await plan.enter(am.zone);
      // An inside job (2026-12-20): the walk out ends at the lift's doors on the floor; then the map goes back down to the street.
      if (live === me && am.insideFloor) await downToStreet(el, state, me);
      if (live !== me || !ui.finale) return;
      // Drawn on the app, not in the job's panel: the panel's cut corner (a clip-path) clipped this full-screen card to the panel, under the
      // top bar (2026-12-10).
      (el.closest('#app') ?? el).insertAdjacentHTML('beforeend', ui.finale(state));
      const box = document.querySelector('.finale');
      box?.querySelector('.finale__go')?.focus({ preventScroll: true });
      countUp(box?.querySelector('[data-count]'));
    })().catch(() => {});
    return;
  }
  if (am.done) autoScroll(el.querySelector('.watch__end'), false);
}

/**
 * Down to the street at the end of an inside job (2026-12-20): the floor's map gives way to the job's own street map, the crew at the van,
 * under DOWN TO THE STREET. Picture only: the job is already done. The redraw keeps the watch's other parts (the feed, the end).
 */
async function downToStreet(el, state, me) {
  const am = state.activeMission;
  const map = el.querySelector('.watch__map');
  const old = map?.querySelector('.siteplan');
  if (!old) return;
  const street = streetOf(am);
  const tpl = templateById(am.templateId);
  const p = runPlace(street, tpl), place = runSite(street, tpl);
  old.outerHTML = sitePlanSvg({ kit: am.overwatch?.kit ?? null, site: place, mood: moodFor(p.key), district: p.district, city: cityFor(p.key, p.district), tilt: lookOfJob(am.jobId) === 'new' });
  map.querySelector('.watch__floortag')?.remove();
  const out = am.out ?? [];
  me.plan = bindSitePlan(map.querySelector('.siteplan'), {
    team: opsOf(state, am.crewIds.filter((id) => !out.includes(id))), zone: 'out', speed: () => speed, site: place,
    wheels: am.wheels ? opsOf(state, [am.wheels])[0] : null, out: opsOf(state, out),
  });
  const until = floorStamp(el, FLOOR_WORDS.down);
  await new Promise((r) => setTimeout(r, Math.max(0, until - performance.now())));
}

/** The pay on the end card counts up from nothing. */
function countUp(node) {
  if (!node) return;
  const to = Number(node.dataset.count) || 0;
  const fmt = node.dataset.fmt ?? '';
  if (!to || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const t0 = performance.now();
  const ms = 900;
  const tick = (now) => {
    const k = Math.min(1, Math.max(0, (now - t0) / ms));
    node.textContent = `${fmt}${Math.round((to * (1 - (1 - k) ** 3)) / 10) * 10}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (k < 1 && node.isConnected) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Close the end card and show the summary in the feed. */
export function closeFinale() {
  const el = live?.el ?? document.querySelector('.watch');
  document.querySelector('.finale')?.remove();
  autoScroll(el?.querySelector('.watch__end'), true);
}

/** A new state for the job on screen: append what's new and schedule the next step. */
export function syncWatch(state) {
  if (live) sync(state, { animate: true });
}

export function togglePause(state) {
  paused = !paused;
  if (live && !paused) fastFight(state);
  const b = live?.el.querySelector('[data-action="watch-pause"]');
  if (b) { b.textContent = paused ? 'Resume' : 'Pause'; b.setAttribute('aria-pressed', String(paused)); }
  live?.el.querySelector('.watch__bar [data-action="step"]')?.toggleAttribute('hidden', !paused);
  if (live) schedule(state, PACE.result);
}

/** The speed chips (2026-11-28, the two sides): 0.5x to 4x. `speed` multiplies every wait, so 4x is 0.25. */
export function toggleSpeed(state, id) {
  const k = Number(id);
  speed = SPEEDS.some(([, v]) => v === k) ? k : speed === 1 ? FAST : 1;
  for (const b of live?.el.querySelectorAll('[data-action="watch-speed"]') ?? []) b.setAttribute('aria-pressed', String(Number(b.dataset.id) === speed));
  live?.el.style.setProperty('--speed', speed);
  if (live) schedule(state, PACE.result);
}

/** Where the feed scrolls: its own column on wide screens, else the page. */
function scroller(el) {
  const side = el.querySelector('.watch__side');
  return side && getComputedStyle(side).overflowY === 'auto' ? side : null;
}

/** Is the reader at the bottom of the feed (give or take a line)? */
function atBottom(el) {
  const box = scroller(el);
  if (box) return box.scrollHeight - box.scrollTop - box.clientHeight < 48;
  const bar = el.querySelector('.watch__bar')?.offsetHeight ?? 0;
  const feed = el.querySelector('.watch__side').getBoundingClientRect();
  return feed.bottom <= window.innerHeight - bar + 48;
}

/** Take the reader to the newest moment and clear the "new" button. */
export function showLatest() {
  if (!live) return;
  const last = live.el.querySelector('.watch__feed').lastElementChild;
  live.pinned = true;
  autoScroll(last, !matchMedia('(prefers-reduced-motion: reduce)').matches);
  markSeen();
}

/** Scroll the feed ourselves, and don't let the scroll events it causes unpin the reader. */
function autoScroll(node, smooth) {
  if (!node || !live) return;
  live.autoUntil = performance.now() + (smooth ? 1000 : 150);
  node.scrollIntoView?.({ block: 'nearest', behavior: smooth ? 'smooth' : 'auto' });
}

function markSeen() {
  live.unseen = 0;
  const b = live.el.querySelector('.watch__new');
  if (b) b.hidden = true;
}

function sync(state, { animate, seen = 0 }) {
  const am = state.activeMission;
  const { el, ui } = live;
  // Follow unless they scrolled away from the newest moment (always on the first draw).
  const follow = !animate || live.pinned;
  el.style.setProperty('--speed', speed);
  // Run and gun (2026-12-19): the letterbox bars follow the picture (ui/siteplan.js runBars); a run handed off or skipped drops them here.
  if (am.battle?.auto) el.querySelector('.watch__map')?.classList.remove('fs-run');
  const items = feedItems(am.events ?? [], { kit: am.overwatch?.kit ?? null });
  const fresh = items.slice(live.shown);
  let wait = readingTime(animate ? fresh : unread(items, seen));
  live.shown = items.length;
  const feed = el.querySelector('.watch__feed');
  // Before the first step: the brief, until the run starts.
  if (!items.length) { if (!feed.childElementCount) feed.innerHTML = `<p class="wf-brief">${ui.esc(ui.brief(state))}</p>`; }
  else feed.querySelector('.wf-brief')?.remove();
  const landing = new Set(); // whose wound is part of a scene still to play: it shows when it happens there
  let nth = items.length - fresh.length; // which moment of the run this is
  for (const item of fresh) {
    nth++;
    const node = document.createElement('div');
    node.innerHTML = itemHtml(ui, item, animate);
    const child = node.firstElementChild;
    feed.append(child);
    // One person's roll gets a face-off over the map first (ui/duel.js, playtest 2026-11-07).
    const duel = animate ? duelFor(item, (id) => opsOf(state, id ? [id] : [])[0], am.jobId) : null;
    if (duel) wait += DUEL_MS;
    const walk = !animate ? null : item.type === 'phase' ? live.plan.next({ zone: item.zone, at: am.step }) : duel && item.cue?.incident && (item.cue.zone === 'inside' || (item.cue.zone === 'in' && !am.insideFloor)) ? live.plan.next() : null; // the stretch to walk before it
    if (walk && item.type !== 'phase') wait += walk.ms;
    if (animate && item.type === 'phase') wait += Math.max(0, (walk?.ms ?? live.plan.walkMs(item.zone)) - PACE.phase); // a long way on a map of small people takes longer than the line
    if (animate) {
      const plan = live.plan;
      const host = el.querySelector('.watch__map');
      const cue = item.cue?.standby ? { ...item.cue, standbyOp: opsOf(state, [item.cue.standby])[0] } : item.cue;
      const acted = duel && plan.acts(cue); // on a tower floor of small people they act it out, with the dice over whoever rolls (ui/runscenes.js)
      if (acted) {
        if (cue.hurt) landing.add(cue.actor);
        const over = () => { if (cue.hurt) plan.hurt(cue.actor, cue.hurt); };
        live.chain = live.chain.then(async () => { if (walk) await plan.stroll(walk.way); if (!(await plan.act(cue, duel, `${am.jobId}|${nth}`))) { await playDuel(host, duel, ui.esc, () => speed); await plan.play(cue); } }).then(over, over);
        continue;
      }
      if (duel) live.chain = live.chain.then(() => playDuel(host, duel, ui.esc, () => speed)).catch(() => {});
      if (item.type === 'phase') live.zone = item.zone;
      live.chain = live.chain.then(() => (item.type === 'phase' ? plan.enter(item.zone, walk?.way) : item.type === 'card' || (item.type === 'note' && item.cue) ? plan.play(cue) : null)).catch(() => {});
    }
  }
  for (const e of am.events ?? []) if (e.injury && !landing.has(e.injury.id)) live.plan.hurt(e.injury.id, e.injury.severity);
  live.plan.posts(guardPosts(am)); // the guards still ahead, on their posts
  if (fresh.length && follow) autoScroll(feed.lastElementChild, animate && speed === 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  else if (fresh.length) {
    live.unseen += fresh.length;
    const b = el.querySelector('.watch__new');
    b.textContent = `↓ ${live.unseen} new`;
    b.setAttribute('aria-label', `${live.unseen} new ${live.unseen === 1 ? 'moment' : 'moments'}: show the latest`);
    b.hidden = false;
  }
  tally(state);
  callIn(state);
  // A fight on: a bigger map; waiting for orders: the overlay, once the round's moments have played.
  el.classList.toggle('is-fighting', !!am.battle);
  el.style.setProperty('--live-h', `${el.querySelector('.watch__live')?.offsetHeight ?? 0}px`);
  const view = fightWaiting(state) && am.battle.engine !== 2 ? commandView(am) : null; // engine 2 is played on the map by the stage (ui/fightstage.js); its orders are the round screen
  live.chain = live.chain.then(() => live?.plan.command(view)).catch(() => {});
  // Orders open (ui/sound.js, 2026-12-11): once the round's picture is done and the fight waits on the player, at Watch.
  const ordersKey = fightWaiting(state) && am.battle.engine === 2 && fightPace(am) === 'watch' && !am.battle.end ? `${watchKey(am)}:${am.battle.round}` : null;
  if (ordersKey && live.ordersKey !== ordersKey) { live.ordersKey = ordersKey; const me = live; live.chain = live.chain.then(() => { if (live === me) playSound('orders'); }).catch(() => {}); }
  live.state = state;
  fastFight(state);
  // A step that shows nothing (a multi-map job's clue, which only picks the next stop) goes on almost at once, not a second of the old map
  // standing still before the fade to the next stop.
  schedule(state, wait || (currentStep(am)?.type === 'clue' ? PACE.quick : PACE.result));
}

/**
 * The commentary (the live battle view): the director's beat as it plays, one line under the map, and the fight's log with
 * the round and the fight's clock, so a fight can be followed without watching the map. null starts a new fight's log.
 */
function commentary(el, entry) {
  const strip = el.querySelector('.watch__strip');
  const log = el.querySelector('.watch__log');
  if (!strip || !log) return;
  const list = log.querySelector('ol');
  if (!entry) { list.replaceChildren(); strip.hidden = true; log.hidden = true; return; }
  strip.hidden = false;
  log.hidden = false;
  strip.dataset.tier = entry.tier ?? '';
  strip.textContent = entry.text;
  const li = document.createElement('li');
  li.dataset.tier = entry.tier ?? '';
  const when = document.createElement('time');
  when.textContent = entry.when;
  li.append(when, document.createTextNode(` ${entry.text}`));
  list.append(li);
}

/** A spotlight's or special move's line over the map, for as long as the beat holds (the director's beats, ui/fightstage.js). */
function showCaption(el, text, tier) {
  const c = el.querySelector('.watch__caption');
  if (!c || !text) return;
  c.textContent = text;
  c.dataset.tier = tier ?? '';
  c.hidden = false;
  clearTimeout(c._t);
  c._t = setTimeout(() => { c.hidden = true; }, 2600);
}

/** A runner nobody sent for (2026-12-25): a gold banner with their face and what they say, over the map for as long as the stage holds. */
function showBanner(el, { title, text, hold }, op) {
  const c = el.querySelector('.watch__uncalled');
  if (!c || !op) return;
  const part = (tag, words, cls = '') => { const n = document.createElement(tag); n.className = cls; n.textContent = words; return n; };
  const pic = part('span', '', 'watch__uncalled-face');
  pic.innerHTML = face(op, 'lg');
  c.replaceChildren(part('small', title), pic, part('strong', op.handle), part('q', text));
  c.hidden = false;
  clearTimeout(c._t);
  c._t = setTimeout(() => { c.hidden = true; }, Math.max(1200, hold * speed));
}

/**
 * Fast: once this round's picture has played, the next round plays on the orders as they stand (the same call as
 * Next round; ui/fightscreen.js takeFightChange). Not while the player has the orders open, a call-in is waiting,
 * the watch is paused, or the pace is Watch. Checked again when the timer fires, against the newest state.
 */
function fastFight(state) {
  const me = live;
  if (me.fastTimer) { clearTimeout(me.fastTimer); me.fastTimer = null; }
  const ready = (s) => {
    const am = s.activeMission;
    // Fast pace, or a run (Run and gun, 2026-12-19: no orders, so it plays on at Watch speed by itself).
    return !paused && me.onFightNext && am?.battle?.engine === 2 && (fightPace(am) === 'fast' || am.battle.run) && fightWaiting(s) && !editingOrders(am);
  };
  if (!ready(state)) return;
  const round = state.activeMission.battle.round;
  me.chain.then(() => {
    if (live !== me) return;
    me.fastTimer = setTimeout(() => {
      me.fastTimer = null;
      const now = me.state;
      if (live === me && ready(now) && now.activeMission.battle.round === round) me.onFightNext();
    }, FAST_HOLD * speed);
  });
}

/** The pace changed (a chip on the round screen): Fast starts playing on its own straight away. */
export function paceChanged(state) {
  if (live) fastFight(state);
}

function paceOf(item) {
  if (item.type !== 'card') return PACE[item.type] ?? PACE.note;
  return PACE.card + item.results.length * PACE.result + (item.results.some((r) => r.tone === 'bad') ? PACE.bad : 0);
}

/** The moments a redrawn watch still waits on: those the watch before it hadn't shown. Joining a job (seen null: a call just taken), none:
 *  what happened before the call is history, and waiting on it held the old map for seconds (owner, 2026-12-22). */
export const unread = (items, seen) => items.slice(seen ?? items.length);

/** How long these moments hold the next step (ms at normal speed). */
export const readingTime = (items) => items.reduce((ms, item) => ms + paceOf(item), 0);

function schedule(state, ms) {
  if (live.timer) clearTimeout(live.timer);
  live.timer = null;
  const am = state.activeMission;
  if (paused || !am || am.done || needsPlayer(state)) return;
  const { onAuto } = live;
  // A new stop's map still fading in (travelCard): the next step waits until it shows, whatever the speed.
  const wait = Math.max(ms * speed, live.arriveUntil - performance.now());
  live.fire = () => { if (live) { live.timer = null; live.fire = null; onAuto(); } };
  live.timer = setTimeout(live.fire, wait);
}

/** Tap to skip (owner, 2026-12-12): a tap on the map ends a face-off and the hold on a moment, and the next step comes now. The orders and
 *  decisions are never skipped: when the run waits for the player there is no timer, and a tap on a spot keeps its own action. */
function skipWait(me, e) {
  if (live !== me || e.target.closest('[data-action], button, a')) return;
  skipDuel(me.el.querySelector('.watch__map')); me.plan.skip();
  if (!me.timer || !me.fire) return;
  clearTimeout(me.timer);
  me.timer = null;
  me.arriveUntil = 0;
  me.fire();
}

function tally(state) {
  const am = state.activeMission;
  const { el, ui } = live;
  const alert = am.alert ?? 0;
  const pips = el.querySelector('.watch__alert');
  pips.innerHTML = `Alert ${Array.from({ length: ALERT_MAX }, (_, i) => `<i class="${i < alert ? 'is-on' : ''}"></i>`).join('')}`;
  pips.setAttribute('aria-label', `Alert ${alert} of ${ALERT_MAX}${am.wentLoud ? ', gone loud' : ''}`);
  el.querySelector('.watch__phase').textContent = am.maps && am.maps.at && am.maps.at !== 'finale' ? (mapsOf(templateById(am.templateId), am)?.heading ?? DEFAULT_HEADING) : am.raid ? 'Holding the hall' : am.post ? 'Holding the post' : am.expedition ? 'On the road' : am.wentLoud ? 'Gone loud' : ZONES[am.zone]?.name ?? 'Getting there';
  pips.style.display = am.raid || am.post || am.expedition ? 'none' : ''; // a raid has no alarm to raise: they're already here
  el.querySelector('.watch__key')?.toggleAttribute('hidden', !!(am.raid || am.post || am.expedition)); // its key speaks of the alert, so it goes with it
  const events = am.events ?? [];
  const saves = events.filter((e) => e.kind === 'save' && e.success && e.via !== 'patch').length;
  const hurt = new Set(events.filter((e) => e.injury).map((e) => e.injury.id)).size;
  const kit = am.overwatch ? OVERWATCH_KIT[am.overwatch.kit] : null;
  el.querySelector('.watch__tally').innerHTML = `
    <span class="${saves ? 'is-good' : ''}">Rescues ${saves}</span>
    <span class="${hurt ? 'is-bad' : ''}">Hurt ${hurt}</span>
    ${am.extraHeat ? `<span class="is-bad">Heat +${am.extraHeat}</span>` : ''}
    ${am.battle ? `<span class="is-bad">Enemies left ${enemiesLeft(am.battle)}</span>` : ''}
    ${kit ? `<span>${ui.esc(kit.name)} ${'●'.repeat(Math.max(0, am.overwatch.left))}${'○'.repeat(Math.max(0, kit.uses - am.overwatch.left))}</span>` : ''}`;
}

/** The call-in card, in the feed, when the crew needs you. Redrawn only when the question changes. */
function callIn(state) {
  const { el, ui } = live;
  const slot = el.querySelector('.watch__callin');
  const html = state.activeMission.done ? '' : ui.callIn(state);
  if (html === live.callKey) return;
  // The same question redrawn (a fight's orders as you give them): keep the place and the focus.
  const kind = (h) => /data-callin="([^"]*)"/.exec(h)?.[1] ?? h;
  const same = !!live.callKey && !!html && kind(html) === kind(live.callKey);
  const f = document.activeElement;
  const was = same && slot.contains(f) ? ['action', 'id', 'kind', 'target'].map((k) => f.dataset[k] ?? '') : null;
  live.callKey = html;
  slot.innerHTML = html;
  // While you're called in, the decision gets the screen: the plan scrolls with the page and the clock controls go.
  el.classList.toggle('is-calling', !!html);
  if (was) {
    const back = [...slot.querySelectorAll('[data-action]')].find((b) => ['action', 'id', 'kind', 'target'].every((k, i) => (b.dataset[k] ?? '') === was[i]));
    (back ?? slot.querySelector('button:not([disabled])'))?.focus({ preventScroll: true });
    return;
  }
  if (same) return;
  const first = slot.querySelector('[data-first]') ?? slot.querySelector('button:not([disabled])'); // data-first: a call whose first button would read as picked (the backup call)
  if (first) {
    first.focus({ preventScroll: true });
    slot.scrollIntoView?.({ block: 'start' });
  }
}

/** A health chip's words: the name, a dot, then the health ("Security officer 1 · 1/2": without the dot "1 1/2" read as one and a half; writer-reviewed, 2026-12-20). */
export const chipText = (name, health) => `${name} · ${health}`;

/** Everyone's health after a round, in the card's summary: the crew's, then the enemies still up, each by its own name. */
function fightChips(esc, { runners = [], guards = [] }) {
  const up = guards.filter((g) => !g.out);
  return `<span class="wf-hp" aria-label="Health after the round">${runners.map((r) => `<span class="wf-chip ${r.down ? 'is-down' : r.hp < r.max * 0.25 ? 'is-crit' : r.hp < r.max * 0.5 ? 'is-low' : ''}">${esc(chipText(r.handle, r.down ? 'down' : `${r.hp}/${r.max}`))}</span>`).join('')}${up.map((g) => `<span class="wf-chip wf-chip--guard">${esc(chipText(g.name ?? `Enemy ${g.n}`, `${g.hp}/${g.max}`))}</span>`).join('')}</span>`;
}

const TONE = { good: 'good', bad: 'bad', save: 'save', warn: 'warn' };
const ICON = { good: '✓', bad: '✗', save: '★', warn: '↩' };

function itemHtml(ui, item, animate) {
  const { esc } = ui;
  const n = animate ? 'is-new' : '';
  if (item.type === 'phase') return `<h3 class="wf-phase ${n}">${esc(item.title)}</h3>`;
  if (item.type === 'stop') return `<h3 class="wf-phase wf-stop ${n}">${esc(item.title)}</h3>`; // a multi-map job's stop (core/multimap.js)
  if (item.type === 'beat') return `<p class="wf-beat ${n}">${esc(item.text)}</p>`;
  if (item.type === 'note') return `<p class="wf-note tone--${TONE[item.tone] ?? 'plain'} ${n}">${esc(item.text)}</p>`;
  // One line per moment: an icon and the headlines, so the run can be followed at a glance; tap
  // the line for the setup, the crew's reason, the detail and the dice (owner's feedback,
  // 2026-10-27: too much text; the reason and the detail lines weren't needed as it plays).
  // What a miss costs (heat, alert, pay, reputation) stands out in red, so the core information is seen at a glance (owner, 2026-11-17).
  const costs = (html) => html.replace(/\b(Heat|Alert|Reputation|Pay)\s[+\-−]\d+%?/g, '<b class="wf-cost">$&</b>');
  const last = item.results.at(-1)?.tone;
  const icon = (t) => ICON[t] ?? '·';
  const why = item.kind !== 'incident' ? item.results.find((r) => r.why)?.why : null;
  return `
    <details class="wf-line wf-line--${esc(item.kind)} wf-line--${TONE[last] ?? 'plain'} ${n}">
      <summary>
        <span class="wf-kind">${esc(item.label)}</span>
        <span class="wf-hls">${item.results.map((r, i) => `<span class="wf-hl wf-hl--${TONE[r.tone] ?? 'plain'}" style="--d:${i}">${icon(r.tone)} ${esc(r.headline)}</span>`).join('')}</span>
        ${item.hp ? fightChips(esc, item.hp) : ''}
      </summary>
      <div class="wf-more">
        ${item.setup ? `<p class="wf-setup">${esc(item.setup)}</p>` : ''}
        ${why ? `<p class="wf-why">Crew's call: ${esc(why)}</p>` : ''}
        ${item.results.map((r) => `
        <div class="wf-res">
          ${r.detail ? `<p class="wf-det">${costs(esc(r.detail))}</p>` : ''}
          ${r.roll ? ui.dice(r.roll) : ''}
        </div>`).join('')}
      </div>
    </details>`;
}
