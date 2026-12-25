// Raids as cards and lines: where and when a raid comes, the grudge gauge, the fixer's call sheet,
// the Threats list (Today, City and a hall's page draw from here).
import { keyBtn } from './keybtn.js';
import { heatIn } from '../core/heat.js';
import { grudgeOf, GRUDGE, grudgeWord, GANGS } from '../core/gangs.js';
import { raidWho, isGangRaid, openRaids, raidBy, canBuyOff, defenders, dueBack, raidPrice, withdrawCost } from '../core/raids.js';
import { RAID_CALL } from '../data/raids.js';
import { NAMES } from '../config/names.js';
import { portrait } from './art.js';
import { landmark } from './landmarks.js';
import { calendar } from '../core/time.js';
import { CLIENTS } from '../data/clients.js';
import { money } from '../core/money.js';
import { turfHex } from './city.js';
import { esc, hallLabel, fillLine, face } from './shared.js';
import { state } from './view.js';

/** Crews waiting on a call from the player. */
export const calls = () => (state.awayJobs ?? []).filter((j) => j.waiting).length + (state.expeditions?.active ?? []).filter((e) => e.waiting).length + raidCalls().length; // expeditions' calls since 2026-11-22
/** Raids at the door now, waiting on the player's call (core/raids.js). */
export const raidCalls = () => state.inbox.filter((m) => m.kind === 'raid' && !m.resolved);

/**
 * A hall's district as its landmark (ui/landmarks.js; 2026-11-05, kept off the map for the halls
 * and the raid screens): about 56px, lit in the gang's light; dim for a hall not yet opened; a red
 * glow behind it while a raid is coming. Decoration: the words beside it say the same.
 */
export function hallMark(d, { dim = false, raid = false } = {}) {
  const art = landmark(d, { x: 24, y: 44, size: 48, light: turfHex(d) ?? '#3de8d8' });
  if (!art) return '';
  const glow = raid ? `<radialGradient id="lmk-raid-${d}"><stop offset="0" stop-color="#ff3d5f" stop-opacity="0.55" /><stop offset="1" stop-color="#ff3d5f" stop-opacity="0" /></radialGradient><ellipse cx="24" cy="26" rx="26" ry="20" fill="url(#lmk-raid-${d})" />` : '';
  return `<svg class="lmk ${dim ? 'is-dim' : ''} ${raid ? 'is-raid' : ''}" viewBox="0 0 48 44" width="56" height="51" aria-hidden="true" data-landmark="${esc(d)}">${glow}${art}</svg>`;
}
/** A raid's hall, its landmark beside the words: where, when, who. */
export const raidWhere = (r, extra = '') => `<div class="raidwhere">${hallMark(r.district, { raid: r.answer !== 'paid' && !r.done })}<p class="small"><strong>${esc(hallLabel(r.district))}</strong> · ${esc(raidWhen(r))} · ${esc(raidWho(r))}${extra}</p></div>`;
/** A raid's facts as a readout strip (owner, 2026-12-03, polish): the hall's landmark, then Hall, When and By in labelled cells. */
export const raidFacts = (r) => `<div class="rfacts">${hallMark(r.district, { raid: r.answer !== 'paid' && !r.done })}
  <span class="rfacts__c"><i>Hall</i><b>${esc(hallLabel(r.district).replace(/^the /, '').replace(/^./, (c) => c.toUpperCase()))}</b></span>
  <span class="rfacts__c"><i>When</i><b>${esc(raidWhen(r))}</b></span>
  <span class="rfacts__c"><i>By</i><b>${esc(raidWho(r))}</b></span></div>`;
/** When a warned raid comes: "today", "tomorrow", or the weekday with the days to go. */
export function raidWhen(r) {
  const left = r.day - state.day;
  return left <= 0 ? 'today' : left === 1 ? 'tomorrow' : `${calendar(r.day).weekday} (in ${left} days)`;
}

/** A gang's grudge as a segmented gauge and a word: "▮▮▮▮▯▯… 4/10 · angry" (core/gangs.js). */
export function grudgeGauge(gang) {
  const n = grudgeOf(state, gang);
  const seg = Array.from({ length: GRUDGE.max }, (_, i) => `<i class="${i < n ? (n >= GRUDGE.raidAt ? 'is-hot' : 'is-on') : ''} ${i === GRUDGE.raidAt - 1 ? 'is-line' : ''}"></i>`).join('');
  return `<span class="grudge"><span class="grudge__bar" aria-hidden="true">${seg}</span><span class="grudge__n">${n}/10</span> <span class="grudge__word ${n >= GRUDGE.raidAt ? 'is-hot' : ''}">${esc(grudgeWord(n))}</span></span>`;
}

/** "Police raid · Docks hall" (a gang's: "Silver Fan collectors raid · Docks hall"). */
const raidHeadline = (r) => `${isGangRaid(r) ? `${raidWho(r)} raid` : 'Police raid'} · ${hallLabel(r.district).replace(/^the /, '').replace(/^./, (c) => c.toUpperCase())}`;
/** "Sat · in 3 days". */
function raidDate(r) {
  const left = r.day - state.day;
  return `${calendar(r.day).weekday.slice(0, 3)} · ${left <= 0 ? 'today' : left === 1 ? 'tomorrow' : `in ${left} days`}`;
}
/** Why it is coming: the district's heat, a gang's grudge, or the crew's tail. */
const raidCause = (r) => (r.followed ? 'followed the crew home' : isGangRaid(r) ? `caused by ${GANGS[r.by].short} grudge ${grudgeOf(state, r.by)}/10` : `caused by Heat ${heatIn(state, r.district)}`);

/** Today's priority line for each raid coming (2026-11-09): one tap to its card. */
/** "Thu · tomorrow · no plan: whoever is home holds" (shared by the threat line and the raid-warning card). */
export const raidStatus = (r) => `${raidDate(r)} · ${r.answer === 'paid' ? 'paid off' : r.called ? 'at the door now' : r.plan ? `plan: ${r.plan === 'hold' ? 'hold the hall' : 'clear out'}` : 'no plan yet: whoever is home holds'}`;
export const raidsNow = () => openRaids(state).map((r) => ({ headline: raidHeadline(r), status: raidStatus(r) }));

export function renderThreatLines({ except = false } = {}) {
  if (except) return ''; // an urgent raid-warning card already stands for the raid (ui/dispatch.js urgentCard)
  // Red while it has no plan; planned or paid off it is a quiet row (2026-12-22, A of docs/mockups/2026-12-22-today-priority/).
  return openRaids(state).map((r) => `<button class="outnow ${!r.called && (r.plan || r.answer === 'paid') ? 'is-planned' : 'is-raid'} threatline" data-action="raid-open" data-id="${esc(r.district)}">
      <span class="outnow__light" aria-hidden="true"></span>
      <span><strong>${r.day - state.day === 1 && r.answer !== 'paid' ? 'Raid tomorrow · ' : ''}${esc(raidHeadline(r))}</strong><span class="threatline__sub">${esc(raidStatus(r))}</span></span>
      <span class="outnow__go">${r.called || r.answer === 'paid' ? 'Threats' : r.plan ? 'Change' : 'Set a plan'}&nbsp;›</span>
    </button>`).join('');
}

/** The one-off fixer call (data/raids.js RAID_CALL), a bottom sheet the first time a raid is warned. */
export function renderRaidCallSheet() {
  if (state.raidCallSeen || state.founding || state.activeMission) return '';
  const r = openRaids(state).find((x) => x.answer !== 'paid' && !x.called);
  if (!r) return '';
  const client = CLIENTS.find((c) => c.district === r.district);
  const who = client?.name ?? NAMES.partner;
  const data = { hall: hallLabel(r.district), heat: heatIn(state, r.district), when: raidDate(r).replace(' · ', ', '), who: raidBy(r) };
  const lines = isGangRaid(r) ? [RAID_CALL.gang, RAID_CALL.lines[1]] : RAID_CALL.lines;
  return `
    <div class="scrim" data-action="raid-call" data-id="|later"></div>
    <div class="sheet raidsheet" role="dialog" aria-modal="true" aria-label="${esc(RAID_CALL.title)}">
      <div class="raidsheet__head">
        <span class="face face--lg">${portrait({ id: `client-${client?.id ?? 'joss'}`, name: who, age: 52 }, { size: 64 })}</span>
        <div><p class="raidsheet__kicker">${esc(RAID_CALL.kicker)} · ${esc(who)}</p><h2 class="sheet__title">${esc(RAID_CALL.title)}</h2></div>
      </div>
      ${lines.map((l) => `<p>${esc(fillLine(l, data))}</p>`).join('')}
      <p>${esc(canBuyOff(state, r) ? RAID_CALL.buy : RAID_CALL.noBuy)} ${esc(RAID_CALL.deflt)}</p>
      <div class="stack">
        ${keyBtn('Hold the hall', `data-action="raid-call" data-id="${esc(r.id)}|hold"`, { wide: true })}
        <button class="btn" data-action="raid-call" data-id="${esc(r.id)}|clear">Clear out</button>
        <button class="btn btn--ghost" data-action="raid-call" data-id="|later">Decide later</button>
      </div>
    </div>`;
}

/**
 * Threats (2026-11-09), pinned above Out now: a card per raid, warned, paid off, or at the door.
 * Headline, date and cause, who is at the hall on its own line, then the two plans with what each costs.
 */
export function renderThreats(raids) {
  if (!raids.length) return '';
  return `
    <section class="threats" aria-label="Threats">
      <div class="ops__head"><h2>Threats</h2></div>
      <ul class="crewsout">
      ${raids.map((r) => threatItem(r)).join('')}
      </ul>
    </section>`;
}

/** One raid's Threats card: also on the hall's own page (`onHall` leaves out the link back to it; `note` adds a line). */
/**
 * A raid on a hall's own page, compact (owner, 2026-12-09, mockup B of docs/mockups/2026-12-08-hall-page/: "Does this need to take
 * so much space or can it be more compact"): the head says who and when with the threat on the right; one line of who is home and
 * why they come; the two plans as slim buttons with the no-plan note beside them; then the call, paying off and the posts. The
 * same facts and buttons as `threatItem`, which stays the card on Today and City.
 */
export function hallRaid(r, { threat = 0, cut = 0, posts = '' } = {}) {
  const home = defenders(state, r.district);
  const back = r.called ? [] : dueBack(state, r);
  const call = state.inbox.find((m) => m.kind === 'raid' && !m.resolved && m.payload?.raidId === r.id);
  const price = raidPrice(state, r);
  const buy = canBuyOff(state, r) && !r.answer && !r.called;
  const cost = withdrawCost(state, r.district);
  const paid = r.answer === 'paid';
  const who = isGangRaid(r) ? raidWho(r) : 'Police';
  const plans = [
    ['hold', 'Hold the hall', home.length ? 'A fight at the door. Someone could get hurt.' : back.length ? `Nobody home yet; ${back.map((b) => b.op.handle).join(', ')} due back ${calendar(Math.max(...back.map((b) => b.day))).weekday.slice(0, 3)}.` : 'Nobody is home to hold it.', !home.length && !back.length],
    ['clear', 'Clear out', `Shut for a week. We lose ${money(cost.kept + cost.repairs)}.`, false],
  ];
  const note = `${r.plan ? 'Plan set. You can change it until the raid.' : 'No plan: whoever is home holds it.'} ${isGangRaid(r) ? `${raidWho(r)} would take a settlement.` : canBuyOff(state, r) ? `${raidWho(r)} are on the take.` : `${raidWho(r)} cannot be bought.`}`;
  return `<section class="jx-panel hx-raid ${paid ? 'is-paid' : ''}" id="threat-${esc(r.district)}" aria-label="Raid on this hall">
      <div class="jx-ph"><p class="jx-ph__t"><i class="hx-raid__dot" aria-hidden="true"></i><span class="jx-ph__pre" aria-hidden="true">Raid // </span><span class="sr-only">Raid: </span>${esc(who)} · ${esc(raidWhen(r))}</p>
        <span class="jx-ph__r">Threat <b class="hx-raid__n">${threat}</b>${cut ? ` <span class="hx-st">defences −${cut}</span>` : ''}</span></div>
      <div class="hx-raid__row"><span class="hx-raid__faces">${home.map((op) => face(op, 'sm')).join('')}${back.map((b) => face(b.op, 'sm')).join('')}</span>
        <span class="hx-raid__meta"><b>${home.length}</b> at the hall${back.length ? ` · <b>${back.length}</b> due back` : ''} · ${esc(raidCause(r))}${paid ? '' : ' · ways in red on the plan'}</span></div>
      ${paid ? `<p class="hx-raid__line">${isGangRaid(r) ? 'Settled' : 'Paid off'} (${money(r.paid)}). Nobody will come.</p>`
    : call ? `<div class="hx-raid__plans hx-raid__plans--call"><p class="hx-raid__line"><b>They need your call now.</b></p><button class="tx-btn tx-btn--red" data-action="raid-answer" data-id="${esc(call.id)}">Answer the door</button></div>`
      : `<div class="hx-raid__plans" role="group" aria-label="Your plan for the raid">${plans.map(([id, label, text, off]) => `<button class="hx-raid__plan ${r.plan === id ? 'is-on' : ''}" data-action="raid-plan" data-id="${esc(r.id)}|${id}" aria-pressed="${r.plan === id}" ${off ? 'disabled' : ''}><b>${label}</b><small>${esc(text)}</small></button>`).join('')}
        <p class="hx-raid__note">${esc(note)}</p>${buy ? `<button class="tx-btn" data-action="raid-pay" data-id="${esc(r.id)}" ${state.cash < price ? 'disabled' : ''}>${isGangRaid(r) ? 'Settle' : 'Pay them off'} · ${money(price)}</button>` : ''}</div>`}
      ${paid ? '' : posts}
    </section>`;
}

export function threatItem(r, { onHall = false, note = '' } = {}) {
        const home = defenders(state, r.district);
        const back = r.called ? [] : dueBack(state, r); // out now, due home by the raid day
        const call = state.inbox.find((m) => m.kind === 'raid' && !m.resolved && m.payload?.raidId === r.id);
        const price = raidPrice(state, r);
        const buy = canBuyOff(state, r) && !r.answer && !r.called;
        const cost = withdrawCost(state, r.district);
        const paid = r.answer === 'paid';
        const plans = [
          ['hold', 'Hold the hall', home.length ? 'A fight at the door. Someone could get hurt.' : back.length ? `${back.map((b) => b.op.handle).join(', ')} due back ${calendar(Math.max(...back.map((b) => b.day))).weekday.slice(0, 3)}. If they are home, it's a fight at the door.` : 'Nobody is home to hold it.', !home.length && !back.length],
          ['clear', 'Clear out', `The hall is empty and shut for a week. We lose what is kept there (${money(cost.kept)}) and ${money(cost.repairs)} in repairs.`, false],
        ];
        return `
        <li class="crewsout__job is-raid threat" id="threat-${esc(r.district)}">
          <div class="threat__top">${hallMark(r.district, { raid: !paid })}<div><p class="threat__head"><span class="crewsout__light" aria-hidden="true"></span><strong>${esc(raidHeadline(r))}</strong></p>
          <p class="threat__meta muted small">${esc(raidDate(r))} · ${esc(raidCause(r))}${paid || r.called ? '' : ' · plan is optional'}</p></div></div>
          <div class="threat__home">
            <p class="threat__label small">At the hall (${home.length})</p>
            <div class="threat__faces">${home.length ? home.map((op) => face(op, 'sm')).join('') : '<span class="muted small">Nobody home</span>'}${back.length ? `<span class="muted small">Due back:</span>${back.map((b) => face(b.op, 'sm')).join('')}` : ''}</div>
          </div>
          ${note}
          ${paid ? `<p class="small">${isGangRaid(r) ? 'Settled' : 'Paid off'} (${money(r.paid)}). Nobody will come.</p>`
            : call ? `<p class="small"><strong>They need your call now.</strong></p>`
            : `<div class="threat__plans" role="group" aria-label="Your plan for the raid">
              ${plans.map(([id, label, text, off]) => `<button class="planbtn ${r.plan === id ? 'is-on' : ''}" data-action="raid-plan" data-id="${esc(r.id)}|${id}" aria-pressed="${r.plan === id}" ${off ? 'disabled' : ''}><strong>${label}</strong><span>${esc(text)}</span></button>`).join('')}
            </div>
            <p class="muted small">${r.plan ? 'Plan set. You can change it until the raid.' : 'No plan: whoever is home on the day holds the hall.'} ${isGangRaid(r) ? `${esc(raidWho(r))} would take a settlement.` : canBuyOff(state, r) ? `${esc(raidWho(r))} are on the take.` : `${esc(raidWho(r))} cannot be bought.`}</p>`}
          <div class="crewsout__foot">
            ${call ? `<button class="btn btn--primary" data-action="raid-answer" data-id="${esc(call.id)}">Answer the door</button>` : ''}
            ${buy ? `<button class="btn" data-action="raid-pay" data-id="${esc(r.id)}" ${state.cash < price ? 'disabled' : ''}>${isGangRaid(r) ? 'Settle' : 'Pay them off'} · ${money(price)}</button>` : ''}
            ${!call && !paid && !onHall ? `<button class="linkbtn" data-action="hall-page" data-id="${esc(r.district)}">View hall roster ›</button>` : ''}
          </div>
        </li>`;
}
