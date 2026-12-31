// Planning a main job: the plan screen around the squad board (ui/board.js), the picker's reads,
// the plan bar and "What they might meet".
import { keyBtn } from './keybtn.js';
import { statLabel } from '../data/stats.js';
import { openingFor } from '../core/halls.js';
import { jobGrudge, grudgeOf, GANGS, GRUDGE } from '../core/gangs.js';
import { HALL_SITES } from '../data/halls.js';
import { crewAgainstStandard } from '../core/week.js';
import { heistFor, asSentence, heistEffects } from '../core/heists.js';
import { HEIST_RULES } from '../data/heists.js';
import { NAMES } from '../config/names.js';
import { DISTRICTS } from '../data/districts.js';
import { PARTNER } from '../data/partner.js';
import { statGlyph } from './icons.js';
import { LEGEND_TEXT } from '../data/legend.js';
import { NAMED_TEXT } from '../data/fame.js';
import { jobView, greedyBonus, rainBonus } from '../core/jobs.js';
import { trustLabel, clientById } from '../core/clients.js';
import { ratedStat, traitMods, availability, effectiveStat, APPROACHES, maxCrew, crewSizeRead } from '../core/crew.js';
import { rollTarget, riskLabel, successChance } from '../core/risk.js';
import { money } from '../core/money.js';
import { fillBrief, CALL_IN } from '../core/mission.js';
import { planView } from '../core/fightview.js';
import { districtArt } from './districtArt.js';
import { handsOffAllowed, ORDERS, watchByDay } from '../core/autorun.js';
import { prepPlan } from '../core/prep.js';
import { spoilsFor } from '../core/loot.js';
import { TIERS } from '../data/gear.js';
import { planRead, planTries, leanPicks as leanPicksRaw, skillRead, coversLine } from '../core/squad.js';
import { renderBoard, renderPicker, renderCoverage, planLeaders } from './board.js';
import { meetPop, meetBars, placeMeetPop } from './meetpop.js';
import { kitsFor } from '../core/gear.js';
import { renderGearSheet } from './gear.js';
import { intelFor } from '../core/sidetasks.js';
import { mentoring } from '../core/development.js';
import { freelancerAsCrew, MAX_FREELANCERS_PER_JOB, shareOf } from '../core/freelance.js';
import { renderJobs, rivalRemark, definingHandle, namedHandle, fillNamed, knownPicks, knownRead, readNow, boardRead, boardOrder, jobStatus } from './jobs.js';
import { canWork, ask, hurry, NOW, SOON } from './boardwork.js';
import { renderCallIns, ordersLine } from './jobscreen.js';
import { gearUi, esc, statName, riskBadge, riskWord, districtName, daysLeft, hallLabel, face, statusChip } from './shared.js';
import { asking, committedClosed, hurtAsk, hurtLine, hurtOdds, hurtOn, patchedTag } from './hurt.js';
import { state, backLabel, V, WIDE_QUERY } from './view.js';
import { fixerPrice } from '../core/seats.js';

const threatDots = (n) => '●'.repeat(n) + '○'.repeat(5 - n);
/** Threat with a marker when this offer is above or below the job's usual level. */
const threatHtml = (v) => `<span class="threat">${threatDots(v.threat)}</span>${v.threatDelta > 0 ? ' <span class="tag-up">hotter than usual</span>' : v.threatDelta < 0 ? ' <span class="tag-down">quieter than usual</span>' : ''}`;
const clientLine = (v) => v.client ? `${esc(v.client.name)} <span class="muted">(${esc(trustLabel(v.trust))})</span>` : '<span class="muted">Walk-in job</span>';
/** The word a risk level shows as: "moderate" reads as "mid" (shorter; owner's call, 2026-10-28). */
const RANK = ['low', 'moderate', 'high', 'extreme'];
// Why the read's roll differs from the number under Who goes (2026-12-16; wording through the writer-reviewer).
const ROLL_WHY = (own, why) => ` (${own} before ${why.join('; ')})`;
/**
 * Key stats for a job, written out ("Medical 8 · Cool 5*"), each coloured by how it
 * measures up to this job's typical roll: green good, amber shaky, red weak.
 */
function keyStatsFor(op, tpl, threat) {
  const target = rollTarget({ ...tpl, threat });
  return tpl.keyStats.map((k) => {
    const v = ratedStat(op, k);
    const fit = { low: 'good', moderate: 'shaky', high: 'weak', extreme: 'weak' }[riskLabel(successChance(v, target))];
    return `<span class="fit fit--${fit} iconword">${statGlyph(k)}${esc(statName(k))} ${v}${traitMods(op)[k] ? '*' : ''}</span>`;
  }).join(' · ');
}
const districtTurf = (key) => DISTRICTS[key]?.turf ? ` · ${esc(DISTRICTS[key].turf)}` : '';

function renderMentoring(crew) {
  const pairs = mentoring(crew);
  if (!pairs.length) return '';
  return `<p class="small mentor">${pairs.map(({ op, mentors }) => `${esc(op.handle)} learns faster with ${esc(mentors.map((m) => m.handle).join(' and '))} on the job.`).join(' ')}</p>`;
}

/**
 * Joss's squad for this job and approach, remembered per game state (2026-11-14). leanPicks tries every mix of overwatch, van and extras
 * (60 to 600 ms with a full roster), and a render asked for it every time the plan changed, so a tap on an approach froze the screen and
 * a second tap landed mid-render. The picks depend only on the state, the job and the approach, so the same three give the same answer.
 */
const leanMemo = new WeakMap();
const leanAsked = new WeakMap(); // per state, the picks out with the worker
const leanKey = (state, job, approach) => `${job.id}|${approach}|${state.day}|${state.crew.map((o) => o.id).join(',')}`;
function memoOf(state) {
  let m = leanMemo.get(state);
  if (!m) { m = new Map(); leanMemo.set(state, m); }
  return m;
}
export function leanPicks(state, job, approach) {
  const m = memoOf(state);
  const key = leanKey(state, job, approach);
  // The board's read already holds Joss's picks for its own approach (core/squad.js jobRead is leanPicks for each approach).
  if (!m.has(key)) m.set(key, knownPicks(state, job, approach) ?? leanPicksRaw(state, job, approach));
  return m.get(key);
}

/**
 * Joss's picks off the main thread (2026-12-09): one ask per state, job and approach, shared by everyone waiting on it.
 * Resolves with the picks (kept in the memo), or null when the ask failed (a newer state; the next draw asks again).
 */
function askLean(st, job, ap, urgency) {
  let out = leanAsked.get(st);
  if (!out) leanAsked.set(st, (out = new Map()));
  const key = leanKey(st, job, ap);
  if (out.has(key)) {
    if (urgency > SOON) hurry({ kind: 'lean', jobId: job.id, approach: ap }, urgency);
    return out.get(key);
  }
  const m = memoOf(st);
  const p = ask(st, { kind: 'lean', jobId: job.id, approach: ap }, urgency).then(
    (picks) => { if (!m.has(key)) m.set(key, picks); return m.get(key); },
    (why) => { out.delete(key); if (why?.error) console.error(`Joss's picks: ${why.error}`); return null; },
  );
  out.set(key, p);
  return p;
}

// The page redraws when a read the plan was waiting on lands (ui/app.js sets this; a no-op in Node).
let onJossRead = () => {};
export const whenJossReads = (fn) => { onJossRead = fn; };
const planShowing = (jobId) => !state.activeMission && V.screen === 'jobs' && V.plan?.jobId === jobId;

/**
 * Joss's picks for this approach if they are known now, else null: they are asked for off the main thread, ahead of the
 * board's reads, and the plan redraws when they land (2026-12-09: the plan's "what to try" line and the picker's marked pick
 * froze the page for up to a second while leanPicks ran here). With no worker, read here as before.
 */
function leanReady(job, approach) {
  const st = state;
  const m = memoOf(st);
  const key = leanKey(st, job, approach);
  if (m.has(key)) return m.get(key);
  const known = knownPicks(st, job, approach);
  if (known) { m.set(key, known); return known; }
  if (!canWork()) return leanPicks(st, job, approach);
  askLean(st, job, approach, NOW).then((p) => { if (p && state === st && planShowing(job.id)) onJossRead(); });
  return null;
}

/**
 * The plan's "what to try" (core/squad.js planTries), worked out once per state and plan: off the main thread where there is a
 * worker, the plan redrawing when it lands (2026-12-09: it tries every single change, 0.3 s on a desktop for a loud plan, more on
 * a phone, and ran on every switch of approach). Null until then. With no worker, read here as before.
 */
const triesMemo = new WeakMap();
function triesReady(job, plan, free) {
  const st = state;
  let m = triesMemo.get(st);
  if (!m) triesMemo.set(st, (m = new Map()));
  const ids = { crew: plan.crew.map((o) => o.id), approach: plan.approach, overwatch: plan.overwatch?.id ?? null, kit: plan.kit ?? null, wheels: plan.wheels?.id ?? null };
  const freeIds = free.map((o) => o.id);
  const key = JSON.stringify([job.id, ids, freeIds]);
  if (m.has(key)) { const v = m.get(key); return v instanceof Promise ? null : v; }
  if (!canWork()) { const v = planTries(st, job, plan, free); m.set(key, v); return v; }
  m.set(key, ask(st, { kind: 'tries', jobId: job.id, plan: ids, free: freeIds }, NOW).then(
    (v) => { m.set(key, v); if (state === st && planShowing(job.id)) onJossRead(); },
    (why) => { m.delete(key); if (why?.error) console.error(`what to try: ${why.error}`); },
  ));
  return null;
}

/** A plan's squad as Joss read it (core/squad.js jobRead), so the card's risk and the plan's agree. */
function takeJossRead(plan, r) {
  V.jossSig = JSON.stringify([r.picks.crew, r.approach, r.picks.overwatch ?? null, r.picks.kit ?? null, r.picks.wheels ?? null]);
  Object.assign(plan, { crew: r.picks.crew, approach: r.approach, overwatch: r.picks.overwatch ?? null, kit: r.picks.kit ?? null, wheels: r.picks.wheels ?? null,
    standby: r.picks.standby ?? null, leader: r.picks.leader ?? null, chairLeads: !!r.picks.chair }); // Joss names the leaders too (slice 3)
}
/** "Joss's picks" for the plan's approach (core/squad.js leanPicks); standby is the player's call. */
function takeJossPicks(plan, p) {
  Object.assign(plan, { crew: p.crew, overwatch: p.overwatch, wheels: p.wheels, standby: p.standby, leader: p.leader ?? null, chairLeads: !!p.chair }); if (p.kit) plan.kit = p.kit;
  V.jossSig = JSON.stringify([plan.crew, plan.approach, plan.overwatch, plan.kit, plan.wheels]);
}
const planSig = (plan) => JSON.stringify([plan.crew, plan.approach, plan.overwatch, plan.kit, plan.wheels, plan.leader, plan.chairLeads]);

/** Run a read on the page, but only after the waiting state has been painted (a browser without workers), so the tap visibly lands. */
function afterPaint(fn) {
  if (typeof requestAnimationFrame !== 'function') return fn(); // Node and the tests: no page to paint
  requestAnimationFrame(() => setTimeout(fn, 0));
}

// The plans with a read out for them. A plan the player stepped away from (Armoury, another tab) is kept for Back (ui/nav.js),
// so an answer goes to the plan it was asked for, wherever it is; a plan drawn as waiting with nothing out asks again (renderPlan).
const pending = new WeakSet();

/**
 * A job's plan opens at once (2026-12-09, owner: "unacceptable for a 1 second delay on starting missions"). If Joss's read of
 * the job is known (the board read it in the background), the plan starts from it. If not, the plan shows "Joss is
 * calculating…" with Go locked (owner: no going without his read), and his read is asked for ahead of the board's others;
 * when it lands the plan takes it and redraws. With no worker, the waiting state is painted first and the read runs here.
 */
export function startPlan(job, plan = V.plan) {
  const r = knownRead(job);
  if (r) { takeJossRead(plan, r); plan.reading = null; return; }
  if (V.plan === plan) V.jossSig = null;
  plan.reading = 'job';
  pending.add(plan);
  const st = state;
  let inTap = true; // a read had here while the tap is still being handled is drawn by the tap's own draw
  const land = (read) => {
    if (plan.reading !== 'job') { pending.delete(plan); return; }
    const now = state.jobs.find((j) => j.id === job.id);
    if (!read) { // the ask failed: a newer state (ask again on it), or no worker any more (read here)
      if (!now) { plan.reading = null; pending.delete(plan); if (V.plan === plan) onJossRead(); return; }
      if (canWork() && state !== st) { startPlan(now, plan); return; }
      afterPaint(() => land(boardRead(now)));
      return;
    }
    pending.delete(plan);
    takeJossRead(plan, read);
    plan.reading = null;
    if (!inTap && V.plan === plan && planShowing(job.id)) onJossRead();
  };
  if (canWork()) readNow(job).then(land);
  else afterPaint(() => land(boardRead(job)));
  inTap = false;
}

/** The "Joss's picks" button: his squad for this approach, now if known, else once his read lands (Go locked meanwhile). */
export function jossPicks(job) {
  const plan = V.plan;
  const p = leanReady(job, plan.approach);
  if (p) { takeJossPicks(plan, p); plan.reading = null; return; }
  const st = state;
  const ap = plan.approach;
  plan.reading = 'joss';
  pending.add(plan);
  const sig = planSig(plan);
  askLean(st, job, ap, NOW).then((picks) => {
    pending.delete(plan);
    if (plan.reading !== 'joss') return;
    plan.reading = null;
    // His picks only take a plan nobody has touched since the tap; otherwise the button is there to tap again.
    if (picks && state === st && plan.approach === ap && planSig(plan) === sig) takeJossPicks(plan, picks);
    if (V.plan === plan && planShowing(job.id)) onJossRead();
  });
}

/**
 * After a plan draws, get Joss's picks for the other approaches ready, so switching approach finds them: off the main thread
 * where there is a worker (ui/boardwork.js, 2026-11-14; asked SOON, ahead of the board's background reads), else one at a time
 * while the screen is idle.
 */
function warmLean(job) {
  const st = state;
  const m = memoOf(st);
  const todo = Object.keys(APPROACHES).filter((ap) => !m.has(leanKey(st, job, ap)));
  if (canWork()) {
    for (const ap of todo) askLean(st, job, ap, SOON);
    return;
  }
  const next = () => {
    if (state !== st || !V.plan || V.plan.jobId !== job.id) return;
    const ap = todo.shift();
    if (!ap) return;
    leanPicks(st, job, ap);
    setTimeout(next, 30);
  };
  setTimeout(next, 250);
}

export function renderPlan() {
  const job = state.jobs.find((j) => j.id === V.plan.jobId);
  if (!job) { V.plan = null; return renderJobs(); }
  // A plan put back (Back) while it waited, with nothing out for it any more: ask again, or let the button be tapped again.
  if (V.plan.reading && !pending.has(V.plan)) { if (V.plan.reading === 'job') startPlan(job); else V.plan.reading = null; }
  warmLean(job);
  if (V.plan.orders === 'committed' && hurtOn(V.plan).length) V.plan.orders = 'steady'; // a committed crew never takes a patched-up runner (2026-12-25)
  const v = jobView(state, job);
  const t = v.tpl;
  const freelancers = state.freelancers ?? [];
  const people = [...state.crew, ...freelancers.map(freelancerAsCrew)];
  const picked = V.plan.crew.map((id) => people.find((o) => o.id === id)).filter(Boolean);
  const intel = intelFor(state, t.district, v.inside);
  const wheelsOp = state.crew.find((o) => o.id === V.plan.wheels) ?? null;
  const owOp = state.crew.find((o) => o.id === V.plan.overwatch) ?? null;
  // The bar shows the worse of the two reads: the crises (risk read) and the incidents (coverage).
  // core/squad.js planRead is shared with the job board, so the card and this screen agree.
  const led = planLeaders(V.plan, state.crew); // the Command strip's leaders (slice 3): their effects are in the read
  const { level: toughest, read, cov } = planRead(state, job, { crew: picked, approach: V.plan.approach, overwatch: owOp, kit: V.plan.kit, wheels: wheelsOp, leader: picked.find((o) => o.id === led.inside) ?? null, chair: led.chair ? owOp : null });
  // A Greedy runner on the plan (2026-12-24): what the job will pay on top, by the rule the run pays by (core/jobs.js greedyBonus).
  const going = [...picked, owOp, wheelsOp, state.crew.find((o) => o.id === V.plan.standby)].filter(Boolean);
  const greedyOp = greedyBonus(going);
  const rainOp = rainBonus(going, v.threat); // The Rainmaker (2026-12-31), the same way
  const rainHtml = rainOp ? `<p class="named small">${esc(`${rainOp.op.handle} is The Rainmaker: finish this job with them and it pays ${Math.round(rainOp.bonus * 100)}% more.`)}</p>` : '';
  const greedyHtml = rainHtml + (greedyOp ? `<p class="named small">${esc(`${greedyOp.op.handle} is Greedy: finish this job with them and it pays ${Math.round(greedyOp.bonus * 100)}% more.`)}</p>` : '');
  // What moved since the last change to the plan (2026-11-05): each encounter's risk and the bar's.
  // The read before the change is kept until the plan changes again, so a fold or a tap elsewhere
  // doesn't lose it; the flash only plays on the first draw after a change.
  const sig = JSON.stringify([V.plan.crew, V.plan.approach, V.plan.overwatch, V.plan.kit, V.plan.wheels]);
  const rowKey = (r) => `${r.id}:${r.zone}`;
  V.readFresh = false;
  if (V.readMemo?.jobId !== V.plan.jobId) V.readBefore = null;
  else if (V.readMemo.sig !== sig) { V.readBefore = V.readMemo; V.readFresh = true; }
  V.readMemo = { jobId: V.plan.jobId, sig, rows: new Map(cov.rows.map((r) => [rowKey(r), r.effective])), level: picked.length ? toughest : null };
  // Joss's reason, while the plan is still theirs (2026-11-05): what each runner covers on this job,
  // by the stat they handle the most encounters with (else their best key stat), then overwatch, the van.
  const jossLine = (() => {
    if (sig !== V.jossSig || !picked.length) return '';
    const R = PARTNER.pickReasons;
    const parts = picked.map((op) => {
      const handled = cov.rows.filter((x) => x.handler?.op.id === op.id).map((x) => x.handler.stat);
      const stat = handled.sort((a, b) => handled.filter((x) => x === b).length - handled.filter((x) => x === a).length)[0]
        ?? [...t.keyStats].sort((a, b) => ratedStat(op, b) - ratedStat(op, a))[0];
      return R[stat] ? R[stat].replace('{name}', op.handle) : '';
    }).filter(Boolean);
    const seen = new Set(); const uniq = parts.filter((x) => { const k = x.replace(/^\S+ /, ''); if (seen.has(k)) return false; seen.add(k); return true; });
    const out = [...uniq.slice(0, 3), owOp ? R.overwatch.replace('{name}', owOp.handle) : '', wheelsOp ? R.wheels.replace('{name}', wheelsOp.handle) : ''].filter(Boolean).slice(0, 3);
    return out.length ? `“${out.join(', ')}.”` : '';
  })();
  const was = V.readBefore && picked.length && V.readBefore.level ? { rows: V.readBefore.rows, level: V.readBefore.level, key: rowKey, fresh: V.readFresh } : null;
  // The squad board's mat flashes on the same signal (2026-11-08): the bar's level or any encounter moved.
  const riskMoved = !!was?.fresh && (was.level !== toughest || cov.rows.some((r) => { const b = was.rows.get(rowKey(r)); return b && b !== r.effective; }));
  // The bar's notes (2026-11-04: the crises card folded in here; 2026-11-05: always says what sets the
  // risk). Above low risk the first note names the weakest point: the encounter at the bar's level,
  // and, when the crises' skills read is at that level too, the stat they lean on. Then the skills
  // read's warnings. "Crew matches the job well" only at low risk.
  // Short enough to read on a phone (2026-11-05): "who stat value", no roll arithmetic (that's on
  // the cards and in the read), and no line that repeats the weakest point's person and stat.
  const short = (r) => r
    .replace(/^Weak on (\w+): best is (\S+) \((\d+).*$/, 'Weak on $1 · $2 $3')
    .replace(/^(\d+) extra on the crew: .*$/, '$1 extra: more backup, more at risk')
    .replace(/^Short-handed: (\d+) of (\d+), (.*)$/, 'Short-handed ($1 of $2): $3')
    .replace(/^No medic: .*$/, 'No medic for a bad wound')
    .replace(/^Watched: .*?([-−]\d+)$/, 'Watched: first crisis roll $1');
  const warnings = read.reasons.filter((r) => r !== 'Crew matches the job well').map(short);
  // The roll named the way Who goes names the stat (2026-12-16): "Hacking 8". Who goes shows the runner's own number after the
  // approach (squad.js bestLine); the roll adds the crew's rules (backup, teamwork, born traits, short-handed, heat: core/crew.js
  // CREW_RULES). When they differ, the read says why, so the two numbers on the screen never disagree without a reason.
  const rollSaid = (h) => {
    const own = effectiveStat(h.op, h.stat, { approach: V.plan.approach });
    const why = (h.notes ?? []).filter((n) => !own.notes.includes(n));
    return `${statLabel(h.stat)} ${h.value}${h.value !== own.value && why.length ? ROLL_WHY(own.value, why) : ''}`;
  };
  const notes = [];
  if (toughest !== 'low') {
    const row = cov.rows.find((x) => x.effective === toughest);
    if (row) notes.push(`Biggest risk: the ${row.name.toLowerCase()}. ${row.handler ? `${row.handler.op.handle} handles it with ${rollSaid(row.handler)}.` : 'Nobody on the team can handle it.'}`);
    // No encounter at the plan's level: the job's own crises set it (2026-12-05: the plan read mid beside "all low"). Name them,
    // as their row in What they might meet does.
    else if (read.level === toughest && read.weakest) notes.push(`Biggest risk: the hardest crisis. ${read.weakest.op.handle} handles it with ${rollSaid(read.weakest)}.`);
    // Drop "Weak on tech · Signal 9" when the weakest point already says "Signal tech 9".
    if (row?.handler) for (let i = warnings.length - 1; i >= 0; i--) if (warnings[i].startsWith(`Weak on ${row.handler.stat} · ${row.handler.op.handle} `)) warnings.splice(i, 1);
  }
  notes.push(...warnings);
  if (!notes.length) notes.push(toughest === 'low' ? 'Crew matches the job well' : 'Some rolls on this job are close calls');
  // What to try (2026-11-05): single changes that lower the risk, read the same way as the bar; if
  // none does, Joss's squad for this approach when it's better.
  V.planTryList = [];
  if (picked.length && toughest !== 'low') {
    const free = state.crew.filter((o) => !o.freelance && o.id !== V.plan.wheels && availability(state, o).ok);
    const tries = triesReady(job, { crew: picked, approach: V.plan.approach, overwatch: owOp, kit: V.plan.kit, wheels: wheelsOp }, free);
    V.planTryList = tries ?? []; // null while the worker looks: the line fills in when it lands
    if (tries && !V.planTryList.length) {
      const picks = leanReady(job, V.plan.approach); // null while Joss is still reading off the main thread: the line fills in when he's done
      const order = ['low', 'moderate', 'high', 'extreme'];
      if (picks && order.indexOf(picks.level) < order.indexOf(toughest)) V.planTryList = [{ kind: 'joss', picks, level: picks.level }];
    }
  }
  const tryWord = (tr) => ({ approach: () => `switch to ${APPROACHES[tr.approach].name}`, swap: () => `${tr.op.handle} for ${tr.out.handle}`, add: () => `add ${tr.op.handle}`,
    overwatch: () => `${tr.op.handle} on overwatch`, wheels: () => `${tr.op.handle} in the van`, joss: () => "Joss's picks" }[tr.kind]());
  const most = maxCrew(t.crewSize);

  // --- the pieces both steps share -------------------------------------------------------------------------------------------------
  // (owner, 2026-12-01, docs/mockups/2026-12-01-job-two-step/: "Should this be a two screen thing": a briefing with Joss's plan
  // to send at once, and a setup with the approach, the squad and what they'll meet on one screen. The fight panel is gone (owner:
  // "isnt something we should neccesarily know about up front and also doesnt change the choice"); its chance of losing someone
  // sits under On their own, where the risk is picked, and its gaps (no medic ...) join the warnings.)
  const canSend = handsOffAllowed(t);
  const watchWord = watchByDay(state, job) ? 'Watch each stop' : 'Watch live';
  // While Joss reads the job (startPlan) or picks a squad ("Joss's picks"), nothing goes out without his read (owner, 2026-12-09).
  const reading = !!V.plan.reading;
  const sendGo = reading ? `<div class="planbar__go">${keyBtn(`${NAMES.partner} is calculating…`, '', { cls: 'is-reading', busy: true })}</div>` : (() => {
    // Send them, with Watch live beside it (playtest, 2026-11-07): the other way to run it is one tap away instead of inside the
    // Orders fold. Picking one also sets plan.mode, so the fold agrees.
    const ask = asking(V.plan); // someone on it is patched up: Send asks once more (ui/hurt.js)
    if (ask) return hurtAsk(V.plan, ask, keyBtn(ask === 'send-job' ? 'Send them anyway' : 'Go live anyway', `data-action="${ask}"`));
    const away = V.plan.mode !== 'live' && canSend;
    const main = keyBtn(V.plan.crew.length ? (away ? 'Send them' : watchWord === 'Watch live' ? 'Go live' : watchWord) : 'Pick a crew',
      `data-action="${away ? 'send-job' : 'start-job'}"`, { disabled: !V.plan.crew.length });
    const other = !canSend ? '' : `<button class="btn btn--ghost planbar__alt" data-action="${away ? 'start-job' : 'send-job'}" ${V.plan.crew.length ? '' : 'disabled'}>${away ? watchWord : 'Send them'}</button>`;
    return `<div class="planbar__go">${main}${other}</div>`;
  })();
  const riskNow = reading && !picked.length ? '<span class="risk risk--none risk--reading">reading the job</span>'
    : picked.length ? riskRead(toughest) : '<span class="risk risk--none">no crew yet</span>';
  const why = reading && !picked.length ? `<span class="planbar__why" role="status">${esc(`${NAMES.partner} is calculating…`)}</span>` : !picked.length ? `<span class="planbar__why">${esc(`Pick up to ${most}; ${t.crewSize} recommended`)}</span>`
    : notes.length === 1 && !V.planTryList.length ? `<span class="planbar__why">${esc(notes[0])}</span>`
    : (() => {
      // One line until asked (2026-11-05): the reason, then a tap for the rest and what to try.
      const more = [notes.length > 1 ? `+${notes.length - 1} more` : '', V.planTryList.length ? `${V.planTryList.length} to try` : ''].filter(Boolean).join(' · ');
      return `<button class="planbar__why planbar__why--more" data-action="plan-why" aria-expanded="${V.whyOpen}">${V.whyOpen ? `${notes.map((x) => `<span>${esc(x)}</span>`).join('')}<b>Hide ▴</b>` : `<span class="planbar__line">${esc(notes[0])}</span><b>${esc(more)} ▾</b>`}</button>`;
    })();
  const readHtml = `<div class="planbar__read">
        ${picked.length ? `<span class="planbar__level ${was && was.level !== toughest && was.fresh ? 'is-flash' : ''}">${riskNow}${was && was.level !== toughest ? `<span class="was was--${RANK.indexOf(toughest) < RANK.indexOf(was.level) ? 'better' : 'worse'}">was ${esc(riskWord(was.level))}</span>` : ''}</span>` : riskNow}
        ${why}
      </div>`;
  const triesHtml = V.planTryList.length && V.whyOpen ? `<div class="planbar__tries"><span>Try</span>${V.planTryList.map((tr, i) => `<button class="trychip" data-action="plan-try" data-id="${i}">${esc(tryWord(tr))} <b>→ ${esc(riskWord(tr.level))}</b></button>`).join('')}</div>` : '';
  // The fight's chance of losing someone at the risk picked (design rule: death only follows a risk shown where it is picked).
  const ordersNow = ['cautious', 'steady', 'committed'].includes(V.plan.orders) ? V.plan.orders : 'steady';
  const callNow = CALL_IN[V.plan.callIn] ? V.plan.callIn : 'risky';
  const fp = cov.fight2 ? planView(cov.fight2, ordersNow) : null;
  const lossHtml = fp ? (() => {
    const text = fp.loss[ordersNow]; const at = text.indexOf(':');
    return `<p class="ploss">${at > 0 ? `${esc(text.slice(0, at))}: <b>${esc(text.slice(at + 1).trim())}</b> on ${esc(ORDERS[ordersNow].name)}` : esc(text)}</p>${fp.aim ? `<p class="ploss">${esc(fp.aim)}</p>` : ''}`; // who will be shot at (2026-12-22)
  })() : '';
  const fightWarnings = fp ? [...fp.gaps, fp.jam].filter(Boolean) : [];
  const warnHtml = fightWarnings.length ? `<ul class="pwarn">${fightWarnings.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : '';
  V.planBarHtml = ''; // both steps place their own (ui/app.js)

  // The job's label line, as on its board card: status light, number, district, client (a link to their page) and trust.
  const [, tone] = jobStatus(job, t.crewSize, false);
  const no = boardOrder().findIndex((j) => j.id === job.id) + 1;
  const clientBit = v.client ? `<button class="linkbtn pclient" data-action="client-open" data-id="${esc(v.client.id)}">${esc(v.client.name)}</button> <span class="pclient__trust">${esc(trustLabel(v.trust))}</span>` : 'Walk-in';
  const label = `<p class="jx-ph__t plabel"><i class="jx-light jx-light--${tone}" aria-hidden="true"></i><span aria-hidden="true">Job.${String(no).padStart(2, '0')} // </span><b>${esc(districtName(t.district))}</b> <span aria-hidden="true">//</span> ${clientBit}</p>`;
  const payBox = (() => { const p = money(v.pay); return `<span class="jx-pay ppay"><span class="jx-pay__ghost" aria-hidden="true">${esc(p.replace(/\d/g, '8'))}</span><strong class="jobcard__pay">${esc(p)}</strong></span>`; })();
  const awayDays = Math.max(1, v.days + (APPROACHES[V.plan.approach]?.days ?? 0));
  const readout = (k, val, cls = '') => `<span class="pread ${cls}"><small>${esc(k)}</small><b>${val}</b></span>`;
  // A hotter or quieter job says so as a tag on the Threat cell; the cell is a button that opens the effect in words (2026-12-15, owner).
  const tilt = v.threatDelta > 0 ? 'hot' : v.threatDelta < 0 ? 'quiet' : null;
  const threatRead = tilt
    ? `<button class="pread pread--threat pread--tap" data-action="threat-note" aria-expanded="${V.threatNoteOpen}"><small>Threat</small><b>${gauge(v.threat, 5)}${v.threat} of 5<span class="jx-tag jx-tag--${tilt === 'hot' ? 'hot' : 'good'}">${tilt === 'hot' ? 'Hotter' : 'Quieter'}<span class="sr-only"> than usual</span> <span aria-hidden="true">${V.threatNoteOpen ? '×' : '▾'}</span></span></b></button>`
    : readout('Threat', `${gauge(v.threat, 5)}${v.threat} of 5`, 'pread--threat');
  const awayRead = readout('Crew away', `${awayDays} ${awayDays === 1 ? 'day' : 'days'}`);
  const leftRead = readout('On the board', esc(daysLeft(job.expiresDay).replace(/^last day$/, 'Last day')));
  // Back to the board, as a cell at the left of each heading bar (narrower than 1400px; wider, the board is beside the briefing).
  const back = `<button class="pback" data-action="back" aria-label="${esc(backLabel())}">‹</button>`;
  const overlays = `${V.gearFor && V.gearSlot ? renderGearSheet(gearUi, state, people.find((o) => o.id === V.gearFor), V.gearSlot) : ''}
    ${V.pickSlot ? renderPicker(boardUi, { plan: V.plan, tpl: t, threat: v.threat, slot: V.pickSlot, people: pickerPeople(), freelancersFull: freelancersFull(), fit: pickerFit(t, v.threat), sortBy: V.pickSort, jossId: jossFor(V.pickSlot), overRead: V.pickSlot === 'over' ? overReadFor() : null }) : ''}`;

  if (V.plan.step === 'setup') {
    // --- step 2, the setup: approach and the call | the squad board | what they'll meet, on one screen ---------------------------
    const sz = crewSizeRead(V.plan.crew.length, t.crewSize);
    return `
    <div class="pjob pjob--setup">
      <header class="jx-panel pbar">
        ${back}
        <nav class="pbar__steps" aria-label="Planning steps">
          <button class="pbar__step is-done" data-action="plan-step" data-id="brief"><small>01</small><span>Briefing</span></button>
          <span class="pbar__step is-on" aria-current="step"><small>02</small><span>Setup</span></span>
        </nav>
        <div class="pbar__id">${label}<h1>${esc(v.title)}</h1>${v.titled ? `<span class="jx-kind">${esc(v.kind)}</span>` : ''}</div>
        <div class="pbar__cells">${awayRead}</div>
        ${payBox}
      </header>
      <div class="psetup">
        <section class="jx-panel psec psec--ap" aria-label="Approach">
          <h2 class="psec__h">Approach <i>//</i> ${esc(APPROACHES[V.plan.approach].name)}</h2>
          <div class="pap">${Object.entries(APPROACHES).map(([k, a]) => `<button class="pap__row ${V.plan.approach === k ? 'is-on' : ''}" data-action="approach" data-id="${k}" aria-pressed="${V.plan.approach === k}"><strong>${esc(a.name)}</strong><span class="pfx">${approachFx(k, v.threat)}</span></button>`).join('')}</div>
        </section>
        <section class="jx-panel psec psec--sq scrollbox" aria-label="Squad">
          <h2 class="psec__h">Squad <i>//</i> ${V.plan.crew.length} of ${t.crewSize}${sz.level === 'full' ? '' : `<span class="psec__note psec__note--${sz.level}">${esc(sz.text)}</span>`}</h2>
          ${renderBoard(boardUi, { plan: V.plan, tpl: t, people, crewSize: t.crewSize, approachName: APPROACHES[V.plan.approach].name, flash: riskMoved })}
          ${jossLine ? `<p class="jossline"><b>${esc(NAMES.partner)}:</b> ${esc(jossLine)}</p>` : ''}
          ${greedyHtml}
          ${warnHtml}
          <p class="muted small">Tap a card to pick who goes. <button class="infobtn" data-action="board-rules" aria-expanded="${V.boardRulesOpen}" aria-label="How the squad works">${V.boardRulesOpen ? '×' : 'i'}</button></p>
          ${V.boardRulesOpen ? `<p class="muted small">The job wants ${t.crewSize}. Every roll gets −1 for each person short of that. If someone else on the team is nearly as good at the stat being rolled (within 3 points of whoever rolls), they back them up and the roll gets +1.${freelancers.length ? ` Freelancers (up to ${MAX_FREELANCERS_PER_JOB}) take a share of the pay instead of a wage.` : ''}</p>` : ''}
          ${renderMentoring(picked)}
        </section>
        <section class="jx-panel psec psec--meet scrollbox" aria-label="What they might meet">${renderMeet(cov, owOp, was, picked.length ? crisesRow(read) : null)}</section>
        <section class="jx-panel psec psec--orders" aria-label="Orders">${renderCallIns(t, v.days)}${lossHtml}</section>
        <section class="pcall" aria-label="The call">
          <span class="dsp-frame__tab dsp-frame__tab--a" aria-hidden="true"></span><span class="dsp-frame__tab dsp-frame__tab--b" aria-hidden="true"></span>
          <span class="dsp-frame__side" aria-hidden="true"></span><span class="dsp-frame__hazard" aria-hidden="true"></span>
          <div class="dsp-frame"><div class="dsp-frame__in"><div class="dsp-frame__line"><div class="dsp-frame__card">
            <div class="planbar">
              <p class="pcall__ch" aria-hidden="true">CH.02 // The call</p>
              ${readHtml}
              ${asking(V.plan) ? '' : hurtLine(V.plan)}
              ${sendGo}
              ${planOrdersQuick(t)}
              ${lossHtml}
              ${triesHtml}
            </div>
          </div></div></div></div>
        </section>
      </div>
    </div>
    ${overlays}`;
  }

  // --- step 1, the briefing: the job, then Joss's plan to send at once ---------------------------------------------------------------
  const std = crewAgainstStandard(picked, v.threat);
  const sp = spoilsFor(state, v.threat, { heist: !!v.heist });
  const notesHtml = [
    v.threatDelta && V.threatNoteOpen ? (() => { // the effect in words (2026-12-09, supersedes the two numbers of 2026-11-19): trouble on the way moves
      // with the threat (core/incidents.js), the job's own choices by the delta (core/mission.js rollDifficulty)
      const hot = v.threatDelta > 0;
      const bit = Math.abs(v.threatDelta) > 1 ? '' : 'a little ';
      return `<p class="muted small">${hot ? 'Hotter' : 'Quieter'} than usual. Trouble the crew runs into on the way will be ${hot ? 'tougher' : 'easier'}, and the choices you make during the job will be ${bit}${hot ? 'harder' : 'easier'} to pull off.</p>`;
    })() : '',
    v.hinted ? '<p class="intel">Intel unreliable: something about this job may not be what you were told.</p>' : '',
    rivalRemark(v),
    definingHandle(v) ? `<p class="named">${esc(LEGEND_TEXT.plan.replace('{op}', definingHandle(v)))}</p>` : '',
    namedHandle(v) ? `<p class="named">${esc(fillNamed(NAMED_TEXT.chip, v))} by name: ${esc(fillNamed(NAMED_TEXT.bonus, v))} (inside or outside). Without them it pays as usual.</p>` : '',
    greedyHtml,
    v.rumour ? `<p class="talk-tag">Street talk: ${esc(v.rumour.text)}</p>` : '',
    intel ? `<p class="talk-tag">Intel from ${esc(intel.source)}: +${intel.bonus} on every roll ${state.intel?.[t.district]?.until >= state.day ? `here until day ${state.intel[t.district].until}` : 'on this job'}.</p>` : '',
    (() => { // a job against a gang says what it costs before you take it (shown risk equals used risk)
      const g = jobGrudge(t, v.threat);
      if (!g) return '';
      const now = grudgeOf(state, g.gang);
      return `<p class="grudgeline small"><strong>Against ${esc(GANGS[g.gang].name)}:</strong> finishing it raises their grudge by ${g.n} (now ${now}/10, then ${Math.min(GRUDGE.max, now + g.n)}). From ${GRUDGE.raidAt} they may raid a hall of ours on their turf.</p>`;
    })(),
    (() => { // a contact's opening favour says what it opens (core/halls.js)
      const d = openingFor(state, job.id);
      if (!d) return '';
      return `<p class="openingline small"><strong>A favour for ${esc(v.client?.name ?? 'a contact')}:</strong> finish it and ${esc(hallLabel(d))} is ours to take (${esc(HALL_SITES[d].place)}). Walk away, and they ask again in two weeks.</p>`;
    })(),
    picked.length && !std.met ? `<p class="standard is-short small"><strong>Crew standard: ${esc(std.std.label)}</strong> · ${esc(std.note)}</p>` : '',
    heistPlanLine(job),
    routePlan(job, v),
  ].filter(Boolean).join('');
  const levels = picked.length ? approachLevels(job, picked, owOp, wheelsOp, toughest, { leader: picked.find((o) => o.id === led.inside) ?? null, chair: led.chair ? owOp : null }) : null;
  const crises = picked.length ? crisesRow(read) : null;
  const skills = picked.length ? skillRead(cov, V.plan.approach, { crises, weakest: read.weakest }) : [];
  // Each runner by the skill they cover on this job (2026-12-23; was their best stat, which the job may never roll), so Who goes
  // and What it tests name the same numbers.
  const statOf = (op) => { const l = coversLine(op, V.plan.approach, skills); return `${statName(l.stat)} ${l.value}`; };
  const goes = [...picked.map((op) => [op, statOf(op)]), owOp ? [owOp, 'Overwatch'] : null, wheelsOp ? [wheelsOp, 'In the van'] : null].filter(Boolean);
  const ap = APPROACHES[V.plan.approach];
  const isJoss = sig === V.jossSig;
  // The verdict over Send them (2026-12-23, supersedes the middle column): the risk, the chance of losing someone, who will be
  // shot at (always in view: a death never comes from a trait the plan doesn't show, 2026-12-22), the orders, and
  // the team's gaps behind a tap (in full on the setup).
  const lost = fp ? /:\s*(.+)$/.exec(fp.loss[ordersNow])?.[1] : null;
  const lossWord = state.difficulty === 'story' ? 'left' : 'killed or left'; // nobody dies on Story
  const gaps = fp?.gaps ?? [];
  const calculating = V.plan.reading === 'job';
  const verdict = `<div class="pverdict">
          ${riskNow}
          ${gaps.length ? `<button class="pverdict__gaps" data-action="team-gaps" aria-expanded="${!!V.plan.gapsOpen}">${gaps.length} ${gaps.length === 1 ? 'gap' : 'gaps'} in the team <span aria-hidden="true">${V.plan.gapsOpen ? '▴' : '▾'}</span></button>` : ''}
          ${calculating ? '<p class="pverdict__loss">Who goes, and the risk, in a moment</p>' : fp ? `<p class="pverdict__loss ${lost ? 'is-loss' : ''}">${lost ? `<b>${esc(lost)} chance</b> someone is ${lossWord} behind.` : `No one is forecast to be ${lossWord} behind.`}</p>` : ''}
          ${!calculating && fp?.aim ? `<p class="pverdict__aim">${esc(fp.aim)}</p>` : ''}
          <p class="pverdict__orders">${esc(ordersLine(callNow, ordersNow))}</p>
          ${asking(V.plan) ? '' : hurtLine(V.plan)}
          ${gaps.length && V.plan.gapsOpen ? `<ul class="pwarn">${gaps.map((g) => `<li>${esc(g)}</li>`).join('')}</ul>` : ''}
        </div>`;
  return `
    <div class="pjob pjob--brief">
      <section class="jx-panel psheet" aria-label="The job">
        <div class="jx-ph">${back}${label}${DISTRICTS[t.district]?.turf ? `<span class="jx-ph__r">${esc(DISTRICTS[t.district].turf)}</span>` : ''}</div>
        <div class="psheet__hero"><div class="psheet__art" aria-hidden="true">${districtArt(t.district) ?? ''}</div><div class="psheet__top"><div class="psheet__name"><h1>${esc(v.title)}</h1>${v.titled ? `<span class="jx-kind">${esc(v.kind)}</span>` : ''}</div>${payBox}</div></div>
        <div class="psheet__reads">${threatRead}${awayRead}${leftRead}${readout('Standard', `${esc(std.std.label)}${picked.length && std.met ? ' ✓' : ''}`, picked.length ? (std.met ? 'is-met' : 'is-short') : '')}${readout('Spoils', `up to ${esc(TIERS[sp.best].name)}`)}</div>
        <div class="psheet__brief">
          ${DISTRICTS[t.district] && V.briefOpen ? `<p class="muted small">${esc(DISTRICTS[t.district].pitch)}</p>` : ''}
          <p class="body ${V.briefOpen ? '' : 'brief--short'}">${esc(fillBrief(t, v.jobId))}</p>
          <button class="linkbtn" data-action="brief-more" aria-expanded="${V.briefOpen}">${V.briefOpen ? 'Show less' : 'Read more'}</button>
        </div>
        ${notesHtml ? `<div class="psheet__notes">${notesHtml}</div>` : ''}
      </section>
      <section class="jx-panel pplan" aria-label="${isJoss ? `${esc(NAMES.partner)}'s plan` : 'Your plan'}">
        <h2 class="psec__h">${isJoss || V.plan.reading === 'job' ? `${esc(NAMES.partner)}'s plan` : 'Your plan'}${goes.length ? '' : V.plan.reading === 'job' ? ' <i>//</i> calculating' : ' <i>//</i> nobody yet'}</h2>
        <div class="pplan__cols">
          <div class="pplan__col">
            <small class="plbl">Approach</small>
            ${V.plan.reading === 'job' ? '<p class="muted small preading">Picking one…</p>' : `<div class="papcard"><span class="papcard__top"><strong>${esc(ap.name)}</strong></span><span class="pfx">${approachFx(V.plan.approach, v.threat)}</span></div>`}
            ${V.plan.reading === 'job' ? '' : (() => {
              // Only the approaches that would do better with this crew (2026-12-04: a line of the same level said nothing).
              const better = levels ? Object.keys(APPROACHES).filter((k) => k !== V.plan.approach && RANK.indexOf(levels[k]) < RANK.indexOf(toughest)) : [];
              return better.length ? `<p class="papalt">With this crew: ${better.map((k) => `${esc(APPROACHES[k].name)} would be <b class="jx-risk--${levels[k]}">${esc(riskWord(levels[k]))}</b>`).join(' · ')}</p>` : '';
            })()}
            <small class="plbl">Who goes</small>
            ${goes.length ? `<ul class="pgoes">${goes.map(([op, what]) => `<li>${face(op, 'sm')}<span><b>${esc(op.handle)}</b><span>${esc(what)}</span>${op.condition?.patched ? patchedTag() : ''}</span></li>`).join('')}</ul>` : V.plan.reading === 'job' ? `<p class="muted small preading" role="status">${esc(`${NAMES.partner} is calculating…`)}</p>` : `<p class="muted small">${esc(`Nobody free fits this one yet. Pick up to ${most} yourself.`)}</p>`}
            ${renderMentoring(picked)}
          </div>
          <div class="pplan__col pplan__col--meet">
            <small class="plbl">What it tests</small>
            ${calculating ? '<p class="muted small preading">Once the approach is picked</p>' : skills.length ? `<ul class="pmeet">${skills.map(skillRow).join('')}</ul>` : '<p class="muted small">Pick a crew to see what the job tests.</p>'}
          </div>
        </div>
        ${verdict}
        <div class="pplan__go">${sendGo}<button class="pplan__setup" data-action="plan-step" data-id="setup" ${V.plan.reading === 'job' ? 'disabled' : ''}>Set it up yourself ›</button></div>
      </section>
    </div>
    ${V.plan.meetPop != null && V.plan.reading !== 'job' ? meetPop(V.plan.meetPop, cov, crises) : ''}
    ${overlays}`;
}

/** Joss's read of this crew under each approach, for the briefing's "With this crew" line; one planRead each, kept per state and plan. */
const levelMemo = new WeakMap();
function approachLevels(job, picked, owOp, wheelsOp, current, { leader = null, chair = null } = {}) {
  let memo = levelMemo.get(state);
  if (!memo) levelMemo.set(state, (memo = new Map()));
  const key = JSON.stringify([job.id, picked.map((o) => o.id), owOp?.id ?? null, wheelsOp?.id ?? null, V.plan.kit ?? null, leader?.id ?? null, chair?.id ?? null]);
  if (!memo.has(key)) memo.set(key, Object.fromEntries(Object.keys(APPROACHES).map((k) => [k, planRead(state, job, { crew: picked, approach: k, overwatch: owOp, kit: V.plan.kit, wheels: wheelsOp, leader, chair }).level])));
  return { ...memo.get(key), [V.plan.approach]: current };
}

/** A four-step risk gauge with its word ("mid risk"), so it reads without the colour (ART.md rule 1). */
const RISK_STEPS = { low: 1, moderate: 2, high: 3, extreme: 4 };
const gauge = (n, of = 4) => `<span class="jx-gauge" aria-hidden="true">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
function riskRead(level, risk = true) {
  return `<span class="jx-risk jx-risk--${esc(level)} prisk" role="img" aria-label="${esc(riskWord(level))} risk">${gauge(RISK_STEPS[level] ?? 0)}<span aria-hidden="true">${esc(riskWord(level))}${risk ? ' risk' : ''}</span></span>`;
}

/** What an approach changes, as chips (data/approaches.js): teal for what helps, amber for what it costs. */
function approachFx(k, threat) {
  const a = APPROACHES[k];
  const out = Object.entries(a.mods ?? {}).map(([stat, n]) => ['good', `${statGlyph(stat)}+${n} ${esc(statName(stat).toLowerCase())}`]);
  if (a.days < 0) out.push(['good', `${a.days} day`]);
  if (a.days > 0) out.push(['cost', `+${a.days} day`]);
  if (a.heat) out.push(['cost', `heat +${a.heat}`]);
  if (a.neural) out.push(['cost', `+${a.neural} neural load per hack`]);
  if (a.bribePerThreat) out.push(['cost', `bribes ${esc(money(fixerPrice(state, a.bribePerThreat * threat)))}`]); // as paid (the back room's Fixer)
  return out.map(([tone, text]) => `<span class="pfx__c pfx__c--${tone}">${text}</span>`).join('');
}

/**
 * A long job's route on its page (owner, 2026-11-24, Q4: named before anyone is sent): a prep stop a day, then the job
 * on its last day. The days are the offer's plus the approach's (core/mission.js startMission).
 */
function routePlan(job, v) {
  const stops = prepPlan(job);
  if (!stops.length) return '';
  const days = Math.max(1, v.days + (APPROACHES[V.plan.approach]?.days ?? 0));
  return `<div class="routeplan"><p class="routeplan__h small"><strong>The route</strong> takes ${days} days: one stop a day, then the job. Each stop can make the job easier, or tip off the people you're after.</p>
    <ol class="routeplan__list">${stops.map((p, i) => `<li><span class="routeplan__day">Day ${i + 1}</span><span>${esc(p.place.charAt(0).toUpperCase() + p.place.slice(1))}</span></li>`).join('')}<li class="is-job"><span class="routeplan__day">Day ${days}</span><span>The job itself</span></li></ol></div>`;
}

const boardUi = { esc, face: (op, size) => face(op, size), riskBadge: (l) => riskBadge(l), riskWord, statusChip: (a) => statusChip(a), hurtOdds, keyStats: (op, tpl, threat) => keyStatsFor(op, tpl, threat) };

/**
 * The picker's read of the job (2026-11-06): each key stat with how it measures up to the job's
 * typical roll (as keyStatsFor colours it), and "want", the lowest value that reads low risk.
 */
function pickerFit(tpl, threat) {
  const target = rollTarget({ ...tpl, threat });
  const fitOf = (v) => ({ low: 'good', moderate: 'shaky', high: 'weak', extreme: 'weak' }[riskLabel(successChance(v, target))]);
  let want = 1;
  while (want < 30 && fitOf(want) !== 'good') want += 1;
  return {
    want,
    stats: (op) => tpl.keyStats.map((k) => { const value = ratedStat(op, k); return { key: k, name: statName(k), value, fit: fitOf(value), mark: traitMods(op)[k] ? '*' : '' }; }),
  };
}

/** Who Joss would put in a slot: from his picks for the whole squad, the one not placed yet (core/squad.js leanPicks). */
/** For the overwatch picker: what each candidate would do to the plan's read (core/squad.js planRead). */
function overReadFor() {
  const job = state.jobs.find((j) => j.id === V.plan?.jobId);
  if (!job) return null;
  const ORDER = ['low', 'moderate', 'high', 'extreme'];
  const crew = V.plan.crew.map((id) => [...state.crew, ...(state.freelancers ?? []).map(freelancerAsCrew)].find((o) => o.id === id)).filter(Boolean);
  const wheels = state.crew.find((o) => o.id === V.plan.wheels) ?? null;
  const read = (overwatch, kit) => planRead(state, job, { crew, approach: V.plan.approach, overwatch, kit, wheels }).level;
  const baseLevel = read(null, null);
  const memo = new Map();
  return (op) => {
    if (!memo.has(op.id)) {
      const kit = kitsFor(op).includes(V.plan.kit) ? V.plan.kit : kitsFor(op)[0] ?? null;
      const level = kit ? read(op, kit) : baseLevel;
      memo.set(op.id, { level, rank: ORDER.indexOf(level), baseLevel, baseRank: ORDER.indexOf(baseLevel) });
    }
    return memo.get(op.id);
  };
}

function jossFor(slot) {
  const job = state.jobs.find((j) => j.id === V.plan?.jobId);
  if (!job) return null;
  const p = leanReady(job, V.plan.approach); // null while Joss is still reading: no marked pick until he's done
  if (!p) return null;
  const out = { over: p.overwatch, van: p.wheels };
  if (slot in out) return out[slot] ?? null;
  return p.crew.find((id) => !V.plan.crew.includes(id)) ?? null;
}

/** Everyone the picker can offer: the crew with their availability, and freelancers with their cut. */
function pickerPeople() {
  return [
    ...state.crew.map((op) => ({ op, status: availability(state, op), freelance: null })),
    ...(state.freelancers ?? []).map((f) => ({ op: freelancerAsCrew(f), status: { ok: true, reason: 'ready' }, freelance: { share: shareOf(f) } })),
  ];
}

/** Freelancers are capped per job; the slot being changed doesn't count if it already holds one. */
function freelancersFull() {
  const isF = (id) => (state.freelancers ?? []).some((f) => f.id === id);
  const here = V.pickSlot?.startsWith('in:') ? V.plan.crew[Number(V.pickSlot.split(':')[1])] : null;
  return V.plan.crew.filter((id) => isF(id) && id !== here).length >= MAX_FREELANCERS_PER_JOB;
}

/**
 * The orders as two chip rows under Send (playtest, 2026-11-07: there's room in the left column).
 * Only shown where the plan bar stands beside the plan (styles.css, 1400px+); the Orders fold in the
 * plan stays for phones and for the longer descriptions.
 */
function planOrdersQuick(t) {
  if (!handsOffAllowed(t) && V.plan.mode === 'live') return '';
  const orders = ORDERS[V.plan.orders] ? V.plan.orders : 'steady';
  const callIn = CALL_IN[V.plan.callIn] ? V.plan.callIn : 'risky';
  const row = (label, list, on, action) => `<div class="qorders__row"><span>${esc(label)}</span><div class="qorders__chips">${Object.entries(list).map(([k, o]) =>
    `<button class="qchip ${on === k ? 'is-on' : ''}" data-action="${action}" data-id="${k}" aria-pressed="${on === k}" ${action === 'orders' && k === 'committed' && hurtOn(V.plan).length ? 'disabled' : ''}>${esc(o.name.replace("When it's risky", 'When risky'))}</button>`).join('')}</div></div>`;
  const fights = { on: { name: 'Call me' }, off: { name: 'Their own' } }; // the short words of jobscreen.js WATCH_FIGHTS
  const away = handsOffAllowed(t) && V.plan.mode !== 'live';
  return `<div class="qorders">${row('Call me in', CALL_IN, callIn, 'callin')}${away ? row('Fights', fights, V.plan.watchFights === false ? 'off' : 'on', 'watchfights') : ''}${callIn === 'every' ? '' : `${row('On their own', ORDERS, orders, 'orders')}${committedClosed(V.plan)}`}</div>`;
}

/** On a heist job's plan: what this prep gives the finale, or what the finale has from its prep, and a link to the
 *  whole heist on its contact's page (2026-12-04: heists are ordinary jobs, with no Heists sub-tab). */
function heistPlanLine(job) {
  const hz = heistFor(state, job.id);
  if (!hz) return '';
  const { def, h, step } = hz;
  const all = `<button class="linkbtn" data-action="client-open" data-id="${esc(def.contact)}">The whole heist ›</button>`;
  if (step) {
    const again = h.steps[step.id].tries <= HEIST_RULES.retries;
    return `<div class="openingline heistline small"><p><strong>Prep for ${esc(def.name)}:</strong> ${esc(asSentence(step.line))} Finish it, and the finale's plan shows “${esc(step.shows)}”. Walk away and ${again ? `${esc(clientById(def.contact)?.name ?? 'they')} finds another job for it, once` : 'it can be bought from a fixer, or done without'}.</p>
      ${all}
    </div>`;
  }
  const done = heistEffects(def, h).lines.length;
  return `<div class="openingline heistline small">
      <p><strong>${esc(def.name)}, the finale:</strong> ${done} of ${def.prep.length} prepared. Finish it and the heist is done; walk away and it's over.</p>
      <ul class="heistline__fx">${def.prep.map((p) => { const ok = ['done', 'bought'].includes(h.steps[p.id]?.status); return `<li class="${ok ? 'is-on' : 'is-off'}"><span aria-hidden="true">${ok ? '✓' : '✗'}</span> ${esc(p.shows)}${ok ? '' : ' (not prepared)'}</li>`; }).join('')}</ul>
      ${all}
    </div>`;
}

/** The plan's coverage read under a heading that folds it away (owner, 2026-10-29: useful but
 *  not essential, and long on a phone). Folded by default on phones, open on wider screens; the
 *  choice holds for the session. Folded, the heading still flags any gap nobody can cover. */
/** The danger mark beside an event that can turn into a fight. */
const dangerMark = (e) => (e.danger ? ' <span class="cover__danger" role="img" aria-label="danger">⚠</span>' : '');

/** An event under an open skill: the whole row a button (44px) that opens its box (ui/meetpop.js), the risk as lit bars. */
const meetRow = (e) => `<li><button class="pmeet__row ${V.plan.meetPop === e.key ? 'is-on' : ''}" data-action="meet-pop" data-id="${e.key}" aria-haspopup="dialog" aria-expanded="${V.plan.meetPop === e.key}"><span>${esc(e.name)}${dangerMark(e)}</span>${meetBars(e.level)}</button></li>`;

/**
 * A row of the briefing's What it tests (2026-12-23, core/squad.js skillRead; supersedes a row per event): the skill, who covers it,
 * the worst risk among its events and their names. A tap (action `plan-skill`) lists the events, each opening its own box.
 */
function skillRow(g) {
  const id = g.stat ?? 'none';
  const on = V.plan.skillOpen === id;
  const names = g.events.map((e, i) => `${esc(i ? e.name.charAt(0).toLowerCase() + e.name.slice(1) : e.name)}${dangerMark(e)}`).join(', ');
  return `<li><button class="pskill" data-action="plan-skill" data-id="${id}" aria-expanded="${on}">
      <span class="pskill__t"><b>${esc(g.stat ? statName(g.stat) : 'Nobody can do this')}</b>${g.who.length ? `<span>${esc(g.who.map((w) => `${w.op.handle} ${w.value}`).join(', '))}</span>` : ''}${on ? '' : `<small>${names}</small>`}</span>
      ${meetBars(g.level)}<i aria-hidden="true">${on ? '▴' : '▾'}</i></button>${on ? `<ul class="pskill__ev">${g.events.map(meetRow).join('')}</ul>` : ''}</li>`;
}

/**
 * The job's own crises as a row of What they might meet, and an event of the briefing's What it tests (2026-12-05): its scripted decisions, rolled on its key stats (core/risk.js
 * assessJob). They can set the plan's level when every encounter is low, so they get a row beside them. null with nobody picked.
 */
export function crisesRow(read) {
  const w = read?.weakest;
  if (!w) return null;
  const stat = statLabel(w.stat).toLowerCase();
  return { name: 'Hardest crisis', level: read.level, who: `The job's hardest crisis tests ${stat}. ${w.op.handle}'s ${stat} is ${w.value}, so they need ${w.need} or more on the die.`,
    why: `The job's own crises are rolled on its key stats, by whoever is best at each. The hardest for this crew is ${stat}: ${w.op.handle}'s ${w.value} needs ${w.need} or more on a d20 for a typical one, about ${Math.round(w.chance * 100)}%.` };
}

/** Whoever is in the van (the plan's wheels; standby is the same seat since 2026-12-04). */
const wheelsOf = () => state.crew.find((o) => o.id === V.plan.wheels) ?? null;

function renderMeet(cov, owOp, was = null, crises = null) {
  if (V.meetHidden === null) V.meetHidden = !matchMedia(WIDE_QUERY).matches;
  // Its own column (the setup's three columns, 1100px up): no fold. Folding only emptied the column (owner, 2026-12-04).
  if (matchMedia(MEET_COLUMN_QUERY).matches) {
    return `<h2 id="risk-read" class="foldh2"><span class="foldh2__btn">What they might meet</span></h2>
      <div id="meet-read">${renderCoverage(boardUi, cov, { overwatch: owOp, approachName: APPROACHES[V.plan.approach].name, standby: wheelsOf(), crises, was })}</div>`;
  }
  const gaps = cov.rows.filter((r) => r.gap).length;
  // Folded, the heading still says how many encounters changed with the last change to the plan.
  const moved = was ? cov.rows.filter((r) => was.rows.has(was.key(r)) && was.rows.get(was.key(r)) !== r.effective).length : 0;
  const peek = V.meetHidden && (gaps || moved) ? `<span class="foldh2__peek">${[gaps ? `${gaps} ${gaps === 1 ? 'gap' : 'gaps'}` : '', moved ? `${moved} changed` : ''].filter(Boolean).join(' · ')}</span>` : '';
  return `<h2 id="risk-read" class="foldh2"><button class="foldh2__btn" data-action="toggle-meet" aria-expanded="${!V.meetHidden}" aria-controls="meet-read">
        <span>What they might meet</span>${peek}<span class="foldh2__line" aria-hidden="true"></span><span class="foldh2__arrow" aria-hidden="true">▾</span></button></h2>
      <div id="meet-read" ${V.meetHidden ? 'hidden' : ''}>${V.meetHidden ? '' : renderCoverage(boardUi, cov, { overwatch: owOp, approachName: APPROACHES[V.plan.approach].name, standby: wheelsOf(), crises, was })}</div>`;
}

/** The setup's three columns (styles.css `.psetup`, min-width 1100px): What they might meet is a column of its own. */
const MEET_COLUMN_QUERY = '(min-width: 1100px)';

/**
 * A job's setup fits the window from where it starts on a wide, tall screen (as Today's open message and the job board): CSS caps
 * the grid at the window under the sticky top bar, this lowers the cap by whatever sits above it, and each column scrolls inside
 * itself. Only when that leaves most of the window; on a short screen the page scrolls. A no-op elsewhere.
 */
export function fitPlan(rootEl) {
  placeMeetPop(rootEl); // Joss's plan: an open row's box beside its row (ui/meetpop.js)
  const box = rootEl?.querySelector?.('.pjob--setup .psetup');
  if (!box || typeof window === 'undefined') return;
  const top = box.getBoundingClientRect().top + (window.scrollY ?? 0);
  const fits = window.innerHeight - top >= window.innerHeight * 0.6;
  box.style.setProperty('--setup-top', `${fits ? Math.max(84, Math.round(top)) : 84}px`);
  // A column with more under its fold fades out at the bottom (data-more), so a line cut by the edge reads as "scroll", not as
  // clipped text (owner, 2026-12-04). Set now and on each scroll.
  for (const col of box.querySelectorAll('.psec--sq, .psec--meet, .pcall')) {
    const mark = () => col.toggleAttribute('data-more', col.scrollTop + col.clientHeight < col.scrollHeight - 2);
    mark();
    if (!col.dataset.moreWatch) { col.dataset.moreWatch = '1'; col.addEventListener('scroll', mark, { passive: true }); }
  }
}
