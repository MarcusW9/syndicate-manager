// Crew: the roster, a runner's page (record, fame, path, traits, gear), and a lead's page.
import { canMove, freeBeds, homeOf } from '../core/halls.js';
import { HOME_HALL } from '../data/halls.js';
import { TRAITS } from '../data/traits.js';
import { statGlyph, traitGlyph } from './icons.js';
import { traitArt } from './traitart.js';
import { seasonStartDay, calendar } from '../core/time.js';
import { marksText } from '../core/marks.js';
import { recordOf } from '../core/record.js';
import { bookGrade } from '../core/book.js';
import { fameOf, fameName, standingWord, pathOf, legendProgress, standingOf } from '../core/fame.js';
import { FAME_RULES, FAME_TIERS } from '../data/fame.js';
import { ratedStat, traitMods, availability } from '../core/crew.js';
import { isSworn, oathRead, oathEligible } from '../core/oath.js';
import { money } from '../core/money.js';
import { renderLoadout, renderGearSheet } from './gear.js';
import { itemName } from '../core/gear.js';
import { EARNED_TRAITS } from '../data/earnedTraits.js';
import { earnedText } from '../core/earned.js';
import { templateById } from '../core/jobs.js';
import { skillMenu } from '../core/abilities.js';
import { skillIcon } from './skillicons.js';
import { STARTING_ROSTER_CAP, canHire, signingFee } from '../core/recruits.js';
import { changesSince, primaryStat, progressShare, declineChance, ageRate, potentialRead, scoutFor, focusOf, FOCUS, FOCUS_STATS, STATS, ROLL_STATS, FIGHT_GROWN, LEADER_GROWN, JOB_GROWN } from '../core/development.js';
import { levelUpOpen } from '../core/levelup.js';
import { leadNames, renderGoneElsewhere } from './tongs.js';
import { renderSkills } from './skills.js';
import { esc, statName, face, daysLeft, subTabs, infoButton, infoText, cityName, gearUi, jxPanel, readouts } from './shared.js';
import { state, backLabel, V } from './view.js';
import { STAT_INFO, STAT_GROUPS, STAT_LINE, statShort, statSoftLabel, judgementWord } from '../data/stats.js';

const signed = (n) => `${n > 0 ? '+' : '−'}${Math.abs(n)}`;
/** This season's net change per stat (rises and age decline), from the growth log. */
const seasonChanges = (op) => changesSince(op, seasonStartDay(state.day));


/**
 * What the stat strip counts (2026-11-24, owner): this season's changes; but in a season's first week,
 * a runner with none yet shows last season's, in grey, so the list doesn't go plain the day a season turns.
 */
const FRESH_SEASON_DAYS = 7;
function stripChanges(op) {
  const start = seasonStartDay(state.day);
  const now = seasonChanges(op);
  if (Object.keys(now).length || start === 1 || state.day - start >= FRESH_SEASON_DAYS) return { net: now, last: false };
  return { net: changesSince(op, seasonStartDay(start - 1)), last: true };
}

/** "a medic", "an infiltrator", "muscle": the role as the explanation under the stat strip says it. */
const asRole = (role) => (role === 'muscle' ? 'muscle' : `${/^[aeiou]/.test(role) ? 'an' : 'a'} ${role}`);

/** What a tapped box in the stat strip says (2026-11-24, owner): the stat in full, this season's change, what it is to them. */
function stripExplain(op, k, main) {
  const v = ratedStat(op, k);
  const { net, last } = stripChanges(op);
  const n = net[k] ?? 0;
  const when = last ? 'last season' : 'this season';
  const change = n > 0 ? `<span class="statexplain__up">up ${n} ${when}</span> (was ${v - n})`
    : n < 0 ? `<span class="statexplain__down">down ${-n} ${when}</span> (was ${v - n})` : `no change ${when}`;
  const bonus = traitMods(op)[k] ?? 0;
  const what = k === main ? `Their main stat, as ${asRole(op.role)}: it decides most of what they do on a job.` : `One of their two best after ${statName(main)}.`;
  return `<div class="statexplain" id="statexplain-${esc(op.id)}" role="status">
    <button class="statexplain__x" data-action="stat-tip" data-id="${esc(`${op.id}|${k}`)}" aria-label="Close ${esc(statName(k))}">✕</button>
    <p><strong>${esc(statName(k).toUpperCase())} ${v}</strong> · ${change}</p>
    <p class="muted small">${what}${bonus ? ` Includes ${signed(bonus)} from traits.` : ''}${n < 0 ? ' Age takes a little each season past 40.' : ''} ${last ? ' A new season has just begun. Until their stats change this season, the strip shows last season\'s changes in grey.' : ''} Their page has every stat.</p>
  </div>`;
}

/**
 * Crew-list stat strip (2026-11-23, owner): three boxes, the role's main stat first and then the
 * two highest others, each with this season's net change. Replaced the one-liner and the "▲ every
 * gain" marker, which wrapped as runners grew. The full picture is on the runner's page.
 * Each box is a button (2026-11-24, owner): a tap opens a line under the strip saying what it shows
 * (`stripExplain`, `V.statTip`); tap it again, or the line's ✕ (2026-12-01, owner), to close.
 */
function statStrip(op) {
  const main = primaryStat(op);
  const rest = ROLL_STATS.filter((k) => k !== main).sort((a, b) => ratedStat(op, b) - ratedStat(op, a)).slice(0, 2);
  const { net, last } = stripChanges(op);
  const open = [main, ...rest].find((k) => V.statTip === `${op.id}|${k}`);
  return `<span class="statstrip">${[main, ...rest].map((k) => {
    const n = net[k] ?? 0;
    const on = k === open;
    const change = n ? `<span class="statstrip__chg ${n < 0 ? 'is-down' : ''} ${last ? 'is-last' : ''}">${signed(n)}</span>` : '';
    return `<button class="statstrip__cell ${on ? 'is-on' : ''}" data-action="stat-tip" data-id="${esc(`${op.id}|${k}`)}" aria-expanded="${on}" aria-controls="statexplain-${esc(op.id)}" aria-label="${esc(statName(k))} ${ratedStat(op, k)}${n ? `, ${signed(n)} ${last ? 'last' : 'this'} season` : ''}"><span class="statstrip__k">${statShort(k)}</span><span class="statstrip__v">${ratedStat(op, k)}${change}</span></button>`;
  }).join('')}</span>${last && Object.keys(net).length ? '<span class="statstrip__note">Last season</span>' : ''}${open ? stripExplain(op, open, main) : ''}`;
}

/**
 * A lead's stat strip on the Leads tab (2026-11-24, owner): the same three boxes as a crew card (main stat,
 * then the two highest), with no change figures, all the same size (owner), and a line under them setting
 * the main stat against our best in that role: "Combat −7 vs Jax, your best muscle", "level with", or
 * "No infiltrator on the crew yet". The boxes are part of the lead's row (it opens their page), not buttons.
 */
function leadStrip(r) {
  const main = primaryStat(r);
  const rest = ROLL_STATS.filter((k) => k !== main).sort((a, b) => ratedStat(r, b) - ratedStat(r, a)).slice(0, 2);
  const best = state.crew.filter((o) => o.role === r.role && !o.freelance).sort((a, b) => ratedStat(b, main) - ratedStat(a, main))[0];
  const d = best ? ratedStat(r, main) - ratedStat(best, main) : 0;
  const who = best ? `, your best ${r.role}` : '';
  const [line, tone] = !best ? [`No ${r.role} on the crew yet`, 'is-new']
    : d === 0 ? [`${statName(main)} level with ${best.handle}${who}`, '']
      : [`${statName(main)} ${signed(d)} vs ${best.handle}${who}`, d > 0 ? 'is-up' : 'is-down'];
  return `<span class="statstrip">${[main, ...rest].map((k) => `<span class="statstrip__cell" role="img" aria-label="${esc(statName(k))} ${ratedStat(r, k)}"><span class="statstrip__k">${statShort(k)}</span><span class="statstrip__v">${ratedStat(r, k)}</span></span>`).join('')}</span><span class="statstrip__vs ${tone}">${esc(line)}</span>`;
}

/** The level-up tab on a crew-list portrait (2026-11-23, owner; replaced the "Level up" pill). The Crew tab's badge counts them in words. */
const LEVELUP_CHEVRON = '<svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false"><path d="M2 9.5 7 4.5l5 5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/></svg>';
const rowFace = (op) => (levelUpOpen(op)
  ? `<span class="rx-face">${face(op)}<span class="lvltab" role="img" aria-label="Level up waiting">${LEVELUP_CHEVRON}</span></span>`
  : face(op));

/**
 * One stat on a stats panel: the number used on jobs (with trait bonuses), the bonus,
 * and (for crew) this season's change in green/red plus a smaller career figure.
 */
/** A stat's band for colouring (2026-11-13): normal 9 and under, good 10 to 15, great 16 and up, elite 18 and up (the scout's "top-tier" line; core/development.js potentialBand). */
export const statBand = (v) => (v >= 18 ? 'elite' : v >= 16 ? 'great' : v >= 10 ? 'good' : '');

function statCell(op, k, { growth = false } = {}) {
  const mod = traitMods(op)[k] ?? 0;
  const grows = growth && (STATS.includes(k) || FIGHT_GROWN.includes(k) || LEADER_GROWN.includes(k) || JOB_GROWN.includes(k)); // of the ten stats added in v94: the four fights read, Leadership and Judgement (slice 3), and the job's three (slice 4)
  const season = grows ? seasonChanges(op)[k] ?? 0 : 0;
  const career = grows ? op.stats[k] - (op.startStats?.[k] ?? op.stats[k]) : 0;
  const traitNames = op.traits.filter((t) => typeof TRAITS[t]?.effects?.[k] === 'number').map((t) => TRAITS[t].name).join(', ');
  const words = STAT_INFO[k]?.inWords;
  const band = words ? '' : statBand(ratedStat(op, k));
  return `<div${band ? ` class="stat--${band}"` : ''}>
    <dt class="iconword">${statGlyph(k)}<span>${esc(statSoftLabel(k))}</span></dt>
    <dd>${words ? `<span class="stat__word">${judgementWord(ratedStat(op, k))}</span>` : ratedStat(op, k)}${season && !words ? ` <span class="growth ${season < 0 ? 'is-down' : ''}">${signed(season)}</span>` : ''}</dd>
    ${mod && !words ? `<span class="statnote ${mod < 0 ? 'is-down' : ''}">${op.stats[k]} ${mod > 0 ? '+' : '−'}${Math.abs(mod)} ${esc(traitNames)}</span>` : ''}
    ${career && !words ? `<span class="statnote">career ${signed(career)}</span>` : ''}
    ${grows && !words ? `<span class="nextbar" role="progressbar" aria-label="${esc(statName(k))}: towards the next point" aria-valuenow="${Math.round(progressShare(op, k) * 100)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${Math.round(progressShare(op, k) * 100)}%"></span></span>` : ''}
  </div>`;
}

const statsIn = (op, group) => STAT_LINE.filter((k) => STAT_INFO[k].group === group && op.stats[k] !== undefined);

/**
 * Every stat at a glance (layout B, owner's pick 2026-11-30; docs/mockups/2026-11-30-stat-glance/): two columns
 * of one-line strips, short name, a 20-step bar and the number in its band colour. Weapons, Tech and Support on
 * the left, Physical and Mental on the right. Judgement is a word, never a number.
 */
function statGlance(op) {
  const strip = (k) => {
    const v = ratedStat(op, k);
    if (STAT_INFO[k].inWords) return `<div class="glance__st glance__st--word" role="img" aria-label="${esc(statName(k))}: ${judgementWord(v)}"><i>${statShort(k)}</i><span>${judgementWord(v)}</span></div>`;
    const band = statBand(v);
    return `<div class="glance__st${band ? ` stat--${band}` : ''}" role="img" aria-label="${esc(statName(k))} ${v}"><i>${statShort(k)}</i><span class="glance__seg">${Array.from({ length: 20 }, (_, i) => `<s${i < v ? ' class="on"' : ''}></s>`).join('')}</span><b>${v}</b></div>`;
  };
  const col = (groups) => `<div class="glance__col">${groups.map((g) => {
    const keys = statsIn(op, g);
    return keys.length ? `<p class="glance__h">${esc(STAT_GROUPS.find((x) => x.id === g).label)}</p>${keys.map(strip).join('')}` : '';
  }).join('')}</div>`;
  return `<div class="glance">${col(['weapons', 'tech', 'support'])}${col(['physical', 'mental'])}</div>`;
}

/** The Stats panel: the glance, or (tap "Detail") every stat in its group with trait notes, changes and the next-point bar. */
function statsPanel(op, opts = {}) {
  const detail = V.statDetail;
  const body = detail
    ? STAT_GROUPS.map((g) => {
      const keys = statsIn(op, g.id);
      return keys.length ? `<details class="statgroup" open><summary>${esc(g.label)}</summary><dl class="stats">${keys.map((k) => statCell(op, k, opts)).join('')}</dl></details>` : '';
    }).join('')
    : statGlance(op);
  return body; // the head (Stats, Glance · Detail) is the panel's: statToggle, 2026-12-11
}

/**
 * The roster's status in a word or two, with the colour of its light (Roster › Crew, 2026-12-09, owner's pick B in
 * docs/mockups/2026-12-02-roster/): free, worn (they can go, worse off), out (away or resting) or hurt (a wound keeps them in).
 */
function rosterStatus(op) {
  const a = availability(state, op);
  if (a.ok) return a.reason === 'fatigued' ? ['worn', 'Tired'] : a.reason === 'light injury' ? ['worn', 'Hurt but can go'] : ['free', 'Free'];
  const back = /^away until day (\d+)$/.exec(a.reason);
  if (back) { const when = Number(back[1]) - state.day <= 1 ? 'tomorrow' : calendar(Number(back[1])).weekday; return ['out', `Out · back ${when}`, `Back ${when}`]; }
  const hurt = /^(serious|critical) injury, (\d+)d$/.exec(a.reason);
  if (hurt) return ['hurt', `Injured · ${hurt[2]}d`];
  // The long reasons get a short form for a phone's row (the monkey test, 2026-12-09: "Unlucky day (ends in 4)" pushed a 390 row wider than the screen).
  const short = { 'unlucky day (ends in 4)': 'Unlucky day', 'lying low (hall shut)': 'Lying low' }[a.reason];
  return ['out', a.reason[0].toUpperCase() + a.reason.slice(1), short];
}
/** `short`, when there is one, stands in on a phone's row ("Back Wed", "Unlucky day": the light's colour already says they are out). */
const rxLight = ([k, words, short]) => `<span class="rx-st rx-st--${k}"><i class="rx-light rx-light--${k}" aria-hidden="true"></i>${short ? `<span class="rx-st__long">${esc(words)}</span><span class="rx-st__short">${esc(short)}</span>` : esc(words)}</span>`;

/** Fatigue and morale as two ten-step gauges; fatigue goes red from 60, morale under 45. `nums` adds the figure (the side card). */
function rxGauges(op, { nums = false } = {}) {
  const g = (label, v, k, bad) => `<span class="rx-g rx-g--${k} ${bad ? 'is-bad' : ''}" role="img" aria-label="${label} ${v}"><span class="rx-g__l">${label}${nums ? ` <b>${v}</b>` : ''}</span><span class="jx-gauge" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="${i < Math.round(v / 10) ? 'on' : ''}"></i>`).join('')}</span></span>`;
  return `${g('Fatigue', op.condition.fatigue, 'fatigue', op.condition.fatigue >= 60)}${g('Morale', op.condition.morale, 'morale', op.condition.morale < 45)}`;
}

/** The three stats a row shows (the role's main one, then the two highest), as readouts: the main one in amber, the others in their band's colour. */
function rxStats(op) {
  const main = primaryStat(op);
  const rest = ROLL_STATS.filter((k) => k !== main).sort((a, b) => ratedStat(op, b) - ratedStat(op, a)).slice(0, 2);
  return `<span class="rx-stats">${[main, ...rest].map((k, i) => {
    const v = ratedStat(op, k);
    const band = i ? statBand(v) : '';
    return `<span class="rx-stat ${i ? '' : 'is-main'}" role="img" aria-label="${esc(statName(k))} ${v}"><small aria-hidden="true">${statGlyph(k)}${statShort(k)}</small><b class="${band ? `is-${band}` : ''}" aria-hidden="true">${v}</b></span>`;
  }).join('')}</span>`;
}
/** Fame only once they have a name (above the first tier), the top tier in amber. */
const rxFame = (op) => { const f = fameOf(op); return FAME_TIERS.indexOf(f) > 0 ? `<span class="rx-fame ${f === 'elite' ? 'is-elite' : ''}">${esc(fameName(f))}</span>` : ''; };
const rxWage = (op) => `<span class="rx-wage">${esc(money(op.wage ?? 0))}<small>/wk</small></span>`;
const rxOut = (s) => s[0] === 'out' || s[0] === 'hurt';

/** The roster fills the window on a desktop (as ui/hallscreens.js fitHall): the list and the side column scroll inside. A no-op elsewhere. */
export function fitRoster(rootEl) {
  const box = rootEl?.querySelector?.('.rx');
  if (!box || typeof window === 'undefined') return;
  const top = box.getBoundingClientRect().top + (window.scrollY ?? 0);
  const fits = window.innerWidth >= 1100 && window.innerHeight >= 600 && window.innerHeight - top >= window.innerHeight * 0.6;
  box.classList.toggle('is-fit', fits);
  box.style.setProperty('--rx-top', `${Math.max(60, Math.round(top))}px`);
}

/**
 * The picked runner's card in the side column (wide screens; owner, 2026-12-09: C's card beside B's list): who they are,
 * their stat strip (tap a box to have it explained), status, fatigue and morale with figures, wage and fame, and the way to their page.
 */
function rosterCard(op, n) {
  const s = rosterStatus(op);
  const home = homeOf(state, op);
  const lvl = levelUpOpen(op);
  return `<section class="jx-panel rx-card" aria-label="${esc(op.handle)}">
      <div class="jx-ph"><p class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Runner.${String(n).padStart(2, '0')} // </span>${esc(op.role)} // ${esc(home ? cityName(home.district) : op.freelance ? 'freelance' : 'away')}</p></div>
      <div class="rx-card__top">
        ${rowFace(op)}
        <span class="rx-card__who"><span class="rx-name">${esc(op.handle)}${lvl ? '<span class="rx-lvl">▲ Level up</span>' : ''}</span><span class="rx-sub">${esc(op.name)} · ${esc(op.tier ? `${op.tier} ` : '')}${esc(op.role)} · ${op.age}</span></span>
        ${rxFame(op)}
      </div>
      <div class="rx-card__strip">${statStrip(op)}</div>
      <div class="rx-card__mid">${rxLight(s)}${rxWage(op)}</div>
      <div class="rx-card__gs">${rxGauges(op, { nums: true })}</div>
      <div class="rx-card__btns">
        ${lvl ? `<button class="tx-btn" data-action="open-op" data-id="${esc(op.id)}" data-tab="skills">Pick a skill ›</button>` : ''}
        <button class="tx-btn ${lvl ? 'tx-btn--ghost' : ''}" data-action="open-op" data-id="${esc(op.id)}">Open their page ›</button>
      </div>
    </section>`;
}

/**
 * Crew: who we have and who we could get. Sub-tabs Crew · Leads · Wall (Halls and the Armoury moved to Tong in step 2).
 * In the instrument look since 2026-12-09 (owner's pick B, the squad list, in docs/mockups/2026-12-02-roster/): one panel with a
 * row per runner, Football Manager style, and a side column with the picked runner's card, the roster's numbers, Needs you and
 * Leads. On a desktop it is one screen, the list scrolling inside (fitRoster). A row picks its runner on a wide screen (tap
 * again for their page) and opens their page on a narrow one (ui/actions.js crew-pick).
 */
export function renderCrew() {
  const cap = state.rosterCap ?? STARTING_ROSTER_CAP;
  const recruits = state.recruits ?? [];
  const tab = ['roster', 'leads', 'wall'].includes(V.crewTab) ? V.crewTab : 'roster';
  // Roster filter (owner, 2026-11-17): everyone, only those who can go out now, or only those who can't.
  // 2026-11-24 (owner): also who has a level-up waiting, and who is Renowned. Level-ups come first in every view.
  // 2026-12-09: cells in the panel's head (as the Armoury's), in place of the drop menu.
  const FILTERS = {
    all: () => true,
    levelup: (op) => levelUpOpen(op),
    ready: (op) => availability(state, op).ok,
    out: (op) => !availability(state, op).ok,
    renowned: (op) => fameOf(op) === 'elite',
  };
  const filter = FILTERS[V.crewFilter] ? V.crewFilter : 'all';
  const lvlFirst = (list) => [...list.filter(levelUpOpen), ...list.filter((op) => !levelUpOpen(op))];
  const order = lvlFirst(state.crew);
  const shown = order.filter(FILTERS[filter]);
  const count = (id) => state.crew.filter(FILTERS[id]).length;
  const free = count('ready');
  const pick = shown.find((op) => op.id === V.crewPick) ?? shown[0] ?? null;
  const cell = (id, label) => `<button class="${filter === id ? 'is-on' : ''}" data-action="crew-filter" data-id="${id}" aria-pressed="${filter === id}">${esc(label)}<small>${count(id)}</small></button>`;
  const body = {
    roster: () => `
      <section class="jx-panel rx-list" aria-label="The crew">
        <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Crew // </span>${state.crew.length} on the roster</h2>
          <nav class="tx-filter rx-filter" aria-label="Show on the roster">${cell('all', 'All')}${cell('levelup', 'Level up')}${cell('ready', 'Ready')}${cell('out', 'Away or hurt')}${cell('renowned', fameName('elite'))}</nav></div>
        <div class="rx-th" aria-hidden="true"><span></span><span>Runner</span><span>Status</span><span>Condition</span><span>Stats</span><span>Wage</span></div>
        <div class="rx-body">
          ${shown.length ? '' : '<p class="tx-intro">Nobody matches.</p>'}
          <ul class="rx-rows">${shown.map((op) => {
    const s = rosterStatus(op);
    const on = pick?.id === op.id;
    return `<li><button class="rx-row ${on ? 'is-on' : ''} ${rxOut(s) ? 'is-out' : ''}" data-action="crew-pick" data-id="${esc(op.id)}" aria-pressed="${on}" aria-label="${esc(`${op.name} "${op.handle}", ${op.role}: ${s[1]}`)}">
            ${rowFace(op)}
            <span class="rx-who"><span class="rx-name">${esc(op.handle)}</span><span class="rx-sub">${esc(op.name)} · ${esc(op.role)}</span></span>
            <span class="rx-stcell">${rxLight(s)}</span>
            <span class="rx-gs">${rxGauges(op)}</span>
            ${rxStats(op)}
            <span class="rx-end">${rxWage(op)}${rxFame(op)}</span>
          </button></li>`;
  }).join('')}</ul>
        </div>
        <button class="jx-foot" data-action="crew-tab" data-id="wall">The Wall ›<span>The fallen, the legends, the ones who left</span></button>
      </section>`,
    leads: () => `
      <section class="jx-panel rx-plain" aria-label="Leads">
        <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Leads // </span>${recruits.length} to look at</h2></div>
        <div class="rx-body">
      ${recruits.length ? `<ul class="list">
        ${recruits.map((r) => `
          <li>
            <button class="row leadrow" data-action="open-recruit" data-id="${esc(r.id)}">
              ${face(r)}
              <span class="row__main"><strong>${esc(r.name)}</strong> "${esc(r.handle)}"<br><span class="muted">${esc(r.quality)} ${esc(r.role)} · ${r.age}</span></span>
              <span class="row__meta"><strong>${money(r.wage)}</strong>/wk<br>${daysLeft(r.expiresDay)}</span>
              <span class="leadrow__strip">${leadStrip(r)}</span>
            </button>
          </li>`).join('')}
      </ul>` : '<p class="muted small">No leads right now. Scouts report every Wednesday.</p>'}
      ${leadNames(state)}
        </div>
      </section>`,
    wall: () => `
      <section class="jx-panel rx-plain" aria-label="The wall">
        <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Wall // </span>the fallen and the legends</h2></div>
        <div class="rx-body">
      <h2>The wall</h2>
      ${state.memorial.length ? `<ul class="list list--plain">
        ${state.memorial.map((m) => `<li class="fallen">${face(m, 'sm')}<span><strong>${esc(m.name)}</strong> "${esc(m.handle)}" <span class="muted">· ${esc(m.role)} · ${esc(m.cause)}, day ${m.day}${m.legend ? ' · a Legend' : ''}</span></span></li>`).join('')}
      </ul>` : '<p class="muted small">Nobody has died. Anyone the crew loses gets their name here.</p>'}
      <h2>Hall of Legends</h2>
      ${(state.hall ?? []).length ? `<ul class="list list--plain">
        ${state.hall.map((m) => `<li class="fallen">${face(m, 'sm')}<span><strong>${esc(m.name)}</strong> "${esc(m.handle)}" <span class="muted">· ${esc(m.role)} · retired day ${m.day}${m.legend ? ' · a Legend' : ''}</span><br><span class="muted small">${esc(m.epitaph)}${m.record ? ` ${m.record.jobs} jobs, ${m.record.activeWeeks} active weeks.` : ''}</span>${(m.highlights ?? []).length ? `<br><span class="muted small">${esc(m.highlights[0])}</span>` : ''}</span></li>`).join('')}
      </ul>` : '<p class="muted small">Nobody has retired yet.</p>'}
      ${renderGoneElsewhere(state)}
        </div>
      </section>`,
  }[tab]();
  return `
    <div class="jx rx rx--${tab}">
      <div class="jx-head">
        <h1 class="sr-only">Roster</h1>
        ${subTabs('Roster sections', 'crew-tab', [['roster', 'Crew'], ['leads', 'Leads', recruits.length], ['wall', 'Wall']], tab)}
        <p class="jx-status">Crew <b>${free} of ${state.crew.length}</b> free · <b>${state.crew.length}/${cap}</b> beds</p>
      </div>
      <div class="jx-cols rx-cols">
        <div class="rx-main">${body}</div>
        ${rosterSide(order, pick, cap, free)}
      </div>
    </div>`;
}

/** The roster's side column: the picked runner's card (Crew, wide screens), the numbers and beds, Needs you, and Leads. */
function rosterSide(order, pick, cap, free) {
  const tab = ['roster', 'leads', 'wall'].includes(V.crewTab) ? V.crewTab : 'roster';
  const recruits = state.recruits ?? [];
  const wages = state.crew.reduce((n, o) => n + (o.wage ?? 0), 0);
  // one row per runner, with everything that wants them on it
  const needs = order.map((op) => {
    const s = rosterStatus(op); const bits = [];
    const lvl = levelUpOpen(op);
    if (lvl) bits.push('Pick a skill');
    if (rxOut(s)) bits.push(s[1]);
    if (op.condition.morale < 45) bits.push(`Morale ${op.condition.morale}`);
    return bits.length ? [op, bits.join(' · '), lvl ? 'is-lvl' : rxOut(s) ? 'is-out' : 'is-low', lvl ? 'Level up' : rxOut(s) ? (s[0] === 'hurt' ? 'Hurt' : 'Out') : 'Low', lvl ? 'skills' : ''] : null;
  }).filter(Boolean);
  return `<aside class="jx-side rx-side">
      ${tab === 'roster' && pick ? rosterCard(pick, order.indexOf(pick) + 1) : ''}
      <section class="jx-panel" aria-label="The roster in numbers">
        <div class="jx-ph"><p class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Roster // </span>${state.crew.length} of ${cap} beds</p></div>
        <div class="tx-nums"><span><small class="tx-lbl">Free today</small><b>${free}</b></span><span><small class="tx-lbl">Out or hurt</small><b>${state.crew.length - free}</b></span><span><small class="tx-lbl">Wages / wk</small><b class="tx-amber">${esc(money(wages))}</b></span></div>
        <div class="tx-bedbar"><span class="tx-bedbar__g" aria-hidden="true">${Array.from({ length: cap }, (_, i) => `<i class="${i < state.crew.length ? 'on' : ''}"></i>`).join('')}</span><p>${Math.max(0, cap - state.crew.length)} bed${cap - state.crew.length === 1 ? '' : 's'} free across your halls</p></div>
      </section>
      ${needs.length ? `<section class="tx-need rx-need" aria-label="Needs you"><h2 class="dsp-h">Needs you <span class="dsp-h__n">${needs.length}</span></h2>
        <ul class="dsp-rows">${needs.map(([op, what, cls, tag, opTab]) => `<li><button class="dsp-row" data-action="open-op" data-id="${esc(op.id)}"${opTab ? ` data-tab="${opTab}"` : ''}>${face(op, 'sm')}<span class="dsp-row__text"><span class="dsp-row__title">${esc(op.handle)}</span><span class="dsp-row__sub">${esc(what)}</span></span><span class="dsp-row__stamp ${cls}">${esc(tag)}</span></button></li>`).join('')}</ul></section>` : ''}
      ${tab === 'leads' ? '' : `<section class="jx-panel" aria-label="Leads">
        <div class="jx-ph"><p class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Leads // </span>${recruits.length} to look at</p></div>
        <div class="rx-leads">${recruits.slice(0, 3).map((r) => face(r, 'sm')).join('')}<span>${recruits.length ? `<b>${recruits.length}</b> recruit${recruits.length === 1 ? '' : 's'} to look at` : 'Scouts report on Wednesday'}</span></div>
        <button class="jx-link" data-action="crew-tab" data-id="leads">Open Leads ›</button>
      </section>`}
    </aside>`;
}

// A recruit's page as the Roster's instrument panels too (owner, 2026-12-10, after the runner's page): the recruit's panel,
// The wage, the fee and when the lead goes cold are readout boxes under the name, so the panel heads stay short (2026-12-10), and Hire
// sits under them (2026-12-11, Q2 C of docs/mockups/2026-12-11-runner-recruit-options/). Then who they are and their traits, Stats and
// the scout's read, and Terms (Haggle, Pass) last: in that order on a phone; on a wide screen Stats and Scout on the left.
export function renderRecruit() {
  const r = (state.recruits ?? []).find((x) => x.id === V.openRecruitId);
  if (!r) { V.openRecruitId = null; return renderCrew(); }
  const can = canHire(state, r);
  const cold = r.expiresDay - state.day;
  return `
    <div class="jx opx opx--recruit">
      <div class="jx-head opx-head"><button class="jx-link opx-back" data-action="back">‹ ${esc(backLabel())}</button></div>
      <section class="jx-panel opx-id" aria-label="${esc(r.handle)}">
        <div class="jx-ph"><p class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Recruit // </span>${esc(r.quality)} ${esc(r.role)}</p></div>
        <div class="jx-pb">
        <div class="ophead">
        ${face(r, 'lg')}
        <div class="ophead__who">
          <h1>${esc(r.name)} <span class="muted">"${esc(r.handle)}"</span></h1>
          <p class="muted">${esc(r.quality)} ${esc(r.role)} · ${r.age}</p>
        </div>
        </div>
        ${readouts([['Wage', `${money(r.wage)}/wk`], ['To sign', money(signingFee(r))], ['Goes cold', cold <= 0 ? 'Today' : cold === 1 ? 'Tomorrow' : `${cold} days`, cold <= 1]])}
        <div class="opx-hire">
          <button class="btn btn--primary btn--block" data-action="hire" data-id="${esc(r.id)}" ${can.ok ? '' : 'disabled'}>Hire for ${money(signingFee(r))}</button>
          <p class="muted small">${can.ok ? 'Or haggle, or pass, in Terms.' : esc(can.reason)}</p>
        </div>
        </div>
      </section>
      <div class="jx-cols opx-rcols">
      <div class="jx-side opx-rfile">
        ${jxPanel('File', 'who they are', `<p class="body">${esc(r.origin)}</p><p class="body muted">${esc(r.bio)}</p>
          ${r.brings?.length ? `<p class="body"><strong>Brings their own:</strong> ${esc(r.brings.map((type) => itemName({ type, tier: 'standard' }).toLowerCase()).join(', '))}.</p>` : ''}`, { label: 'Who they are' })}
        ${jxPanel('Traits', `${r.traits.length} born with`, traitChips(r.id, r.traits.map(bornChip)), { label: 'Traits' })}
      </div>
      <div class="jx-side opx-rread">
        ${jxPanel('Stats', '', statsPanel(r), { label: 'Stats', right: statToggle() })}
        ${jxPanel('Scout', r.scoutReport ? 'their read' : 'no read yet', `<div class="riskcard">
          <p>${esc(r.scoutReport ?? 'Nobody has a read on them yet.')}</p>
          <p class="muted small">${esc(growthNote(r.age))} Opinions, not facts: scouts get it wrong sometimes.</p>
        </div>`, { label: 'Scout\'s view' })}
      </div>
      <div class="jx-side opx-rterms">
        ${jxPanel('Terms', r.haggled ? 'haggled' : 'haggle or pass', `${r.haggleResult ? `<div class="riskcard"><p class="muted">${esc(r.haggleResult)}</p></div>` : ''}
        <div class="stack">
          <button class="btn" data-action="haggle" data-id="${esc(r.id)}" ${r.haggled ? 'disabled' : ''}>${r.haggled ? 'Already haggled' : 'Haggle (your best talker rolls)'}</button>
          <button class="btn btn--ghost" data-action="pass" data-id="${esc(r.id)}">Pass on this one</button>
        </div>`, { label: 'Terms' })}
      </div>
      </div>
    </div>`;
}


/**
 * Training focus (core/development.js FOCUS): tap up to two stats; a share of what the runner learns
 * elsewhere goes to them. Growth still comes from the work, and the hidden ceiling still holds.
 */
// Folded behind one row (2026-12-11, Q3 B of docs/mockups/2026-12-11-runner-recruit-options/): the row names the focus; a tap
// (V.focusOpen) opens the buttons and the note under it.
function renderFocus(op) {
  const on = focusOf(op);
  const share = Math.round(FOCUS.divert * 100);
  const open = V.focusOpen === op.id;
  return `<button class="skillsline focusline${open ? ' is-open' : ''}" data-action="focus-open" data-id="${esc(op.id)}" aria-expanded="${open}">`
      + `<span class="skillsline__text">Training focus: ${on.length ? esc(on.map(statName).join(' · ')) : `none · pick up to ${FOCUS.max}`}</span><span class="skillsline__go" aria-hidden="true">›</span></button>
      ${open ? `<div class="focuspick" role="group" aria-label="Training focus, up to ${FOCUS.max} stats">
        ${FOCUS_STATS.filter((k) => op.stats[k] !== undefined).map((k) => `<button class="seg ${on.includes(k) ? 'is-on' : ''}" data-action="focus" data-id="${esc(k)}" aria-pressed="${on.includes(k)}">${statGlyph(k)}<span>${esc(statName(k))}</span></button>`).join('')}
      </div>
      <p class="muted small">${on.length
        ? `${esc(on.map(statName).join(' and '))}: ${share}% of what ${esc(op.handle)} learns in other stats goes here. They still learn from the work, and nobody grows past what they have in them.`
        : `Pick up to ${FOCUS.max} stats for ${esc(op.handle)} to work on. ${share}% of the progress they make in their other stats goes into these instead.`}</p>` : ''}`;
}

/** The Stats panel's Glance · Detail toggle for its head (2026-12-11, Q4 C of docs/mockups/2026-12-11-runner-recruit-options/): both
 * views named, the one showing lit; each a 44px tap around a smaller box. */
const statToggle = () => `<span class="stattog" role="group" aria-label="Stats view">${[['glance', 'Glance'], ['detail', 'Detail']].map(([k, w]) => {
  const on = (k === 'detail') === !!V.statDetail;
  return `<button class="stattog__b${on ? ' is-on' : ''}" data-action="stat-detail" data-id="${k}" aria-pressed="${on}"><span>${w}</span></button>`;
}).join('')}</span>`;

/** The growth rate in a word or two, for the Development panel's head. */
function growthWord(age) {
  if (declineChance(age)) return 'past 40, slipping';
  const rate = ageRate(age);
  return rate > 1 ? 'young, learns fast' : rate < 1 ? 'learns slowly now' : 'steady';
}

/** Plain-words growth rate for an age (see core/development.js). */
function growthNote(age) {
  if (declineChance(age)) return 'Past 40, so their stats slip a little every season.';
  const rate = ageRate(age);
  return rate > 1 ? 'Young: learns fast.' : rate < 1 ? 'Experienced: learns slowly now.' : 'Still learning at a steady pace.';
}

function bar(label, value) {
  return `<div class="meter"><span class="meter__label">${label}</span><span class="meter__track"><span class="meter__fill ${value > 70 ? 'is-hot' : ''}" style="width:${value}%"></span></span><span class="meter__value">${value}</span></div>`;
}

/** A runner's record (core/record.js): what they've done on the job, behind a tap. */
function renderRecord(op, { open = false } = {}) {
  const r = recordOf(op);
  if (!r.jobs && !r.fights) return '';
  const nameOf = (id) => state.crew.find((x) => x.id === id)?.handle ?? state.memorial.find((x) => x.id === id)?.handle ?? null;
  const top = Object.entries(r.with).filter(([id]) => nameOf(id)).sort((a, b) => b[1] - a[1])[0];
  const stat = (label, n) => `<div class="recstat"><span class="recstat__n">${n}</span><span class="muted small">${esc(label)}</span></div>`;
  return `<details class="flog record" ${open ? 'open' : ''}>
    <summary><h2 class="record__title">Record</h2></summary>
    <div class="recgrid">
      ${stat('jobs', r.jobs)}${stat('at their level', r.atLevel)}${stat('completed', r.wins)}
      ${stat('clean', r.clean)}${stat('flawless', r.flawless)}${stat('best clean streak', r.bestCleanStreak)}
      ${stat('carries', r.carries)}${stat('fights', r.fights)}${stat('fights won', r.fightsWon)}${stat('brought home', r.broughtHome)}
      ${stat('unscathed', r.unscathed)}${stat('big scores', r.bigScores)}${stat('active weeks', r.activeWeeks)}
    </div>
    ${r.highlights?.length ? `<ul class="list list--plain highlights">${r.highlights.map((h) => `<li>${esc(h.text)}</li>`).join('')}</ul>` : ''}
    ${top ? `<p class="muted small">Most jobs with ${esc(nameOf(top[0]))}: ${top[1]}.</p>` : ''}
    ${r.estimated ? '<p class="muted small">Counts from before records began are estimates.</p>' : ''}
    <p class="muted small">Clean: no heat and nobody went loud. Flawless: nobody went critical. Carries: a hard crisis roll they made.</p>
  </details>`;
}

/** Fame on the runner page: "ELITE · pro", with how the street rates them now (Elite only). */
function fameBadge(op) {
  if (op.freelance || !op.record) return '';
  const fame = fameOf(op);
  if (fame === 'unknown') return '';
  const word = fame === 'elite' ? ` · <span class="fame__standing">${esc(standingWord(op))}</span>` : '';
  const slate = bookGrade(state, op.runnerId ?? op.id);
  return `<p class="famebadge"><span class="fame fame--${esc(fame)}">${esc(fameName(fame))}</span> · ${esc(op.tier ?? '')}${word}${slate ? ` · <span class="muted">Anchor's slate ${esc(slate)}</span>` : ''}</p>`;
}

/** Their path (core/fame.js) and how far it is to Elite and Legend; the numbers behind a tap. */
function renderPath(op) {
  if (op.freelance || !recordOf(op).jobs) return '';
  const p = pathOf(op);
  const legend = legendProgress(op);
  const elite = fameOf(op) === 'elite' || fameOf(op) === 'legend';
  const pct = (n) => Math.round(n * 100);
  const meter = (label, n) => `<div class="meter pathbar"><span class="meter__label">${label}</span><span class="meter__track"><span class="meter__fill" style="width:${pct(n)}%"></span></span><span class="meter__value">${pct(n)}%</span></div>`;
  const e = FAME_RULES.elite;
  const numbers = p.conditions.map((c) => `${c.label}: ${c.value} so far. Renowned needs ${c.elite}, Legend ${c.legend}.`).join(' ');
  const todo = legend.checks.filter((x) => !x.met).map((x) => x.label);
  const info = `A runner's path is the one their record has gone furthest along, so ${op.handle}'s is ${p.name}. ${numbers} `
    + (elite ? '' : `To be Renowned they also need ${e.activeWeeks} active weeks, ${e.atLevel} jobs at their level and a standing of ${e.standing}. Standing is how the street rates them now: good work at their level raises it, and time on the bench wears it down. `)
    + (legend.ready ? 'They meet every Legend condition.' : `Still to come for Legend: ${todo.join(', ')}.`)
    + ' Fame never changes a roll, pay or heat.';
  return `<h2>Path</h2>
    <div class="riskcard pathcard">
      <div class="infoline"><p><strong class="pathcard__name">${esc(p.name)}</strong> <span class="muted small">${esc(p.line)}</span></p>${infoButton(`path-${op.id}`, `About ${op.handle}'s path`)}</div>
      ${infoText(`path-${op.id}`, info)}
      ${elite ? '' : meter('To Renowned', p.toElite)}
      ${meter('To Legend', p.toLegend)}
      ${op.legend ? `<p class="pathcard__ready">A Legend since day ${op.legend.day}.</p>` : legend.ready ? `<p class="pathcard__ready">${op.legendCall?.offerId ? 'The city is asking: their defining job is up.' : 'Ready for their moment.'}</p>` : ''}
      ${elite ? `<p class="muted small">Standing ${standingOf(op)}: ${esc(standingWord(op))}.</p>` : ''}
    </div>`;
}

/** Where a runner lives (core/halls.js), and moving them into another hall. */
function renderHome(op) {
  const home = op.hall ?? HOME_HALL;
  const others = (state.halls ?? []).filter((h) => h.district !== home);
  return `
      <h2>Home</h2>
      <p class="small">Lives at the ${esc(cityName(home))} hall${op.settlingDay === state.day ? ': settling in today, free tomorrow' : ''}.</p>
      ${others.length ? `<div class="stack">${others.map((h) => {
        const can = canMove(state, op.id, h.district);
        return `<button class="btn btn--ghost" data-action="move-hall" data-id="${esc(`${op.id}|${h.district}`)}" ${can.ok ? '' : 'disabled'}>Move to ${esc(cityName(h.district))} <span class="muted small">· ${can.ok ? `${freeBeds(state, h.district)} free ${freeBeds(state, h.district) === 1 ? 'bed' : 'beds'}; settles in today` : esc(can.reason.toLowerCase())}</span></button>`;
      }).join('')}</div>` : ''}`;
}

// A runner's page in four tabs (owner, 2026-11-21): the header stays above them. The tab is kept across
// runners (V.opTab) and put back by Back; a link can open a tab (data-tab on open-op).
const OP_TABS = [['overview', 'Overview'], ['skills', 'Skills'], ['gear', 'Gear'], ['career', 'Career']];
const opTabOf = () => (OP_TABS.some(([k]) => k === V.opTab) ? V.opTab : 'overview');
const opTabs = (op) => subTabs(`${op.handle}'s page`, 'op-tab', OP_TABS, opTabOf());

// Each tab as the Roster's instrument panels (owner, 2026-12-10: "rebuild the tabs as header panels like roster"): a head
// "PRE // title" over each part. A part's own first heading is hidden under its panel head (styles.css, `.jx-pb`).
function renderOpTab(op, nameOf) {
  const c = op.condition;
  const tab = opTabOf();
  if (tab === 'skills') return `<div class="optab optab--skills">${renderSkills(op)}</div>`;
  if (tab === 'gear') {
    const g = op.gear ?? {};
    const worn = [g.armour, ...(g.implants ?? [])].filter(Boolean).length;
    return `<div class="optab optab--gear">${jxPanel('Gear', worn ? `${worn} worn` : 'nothing worn', renderLoadout(gearUi, state, op, { picked: V.bagPick }), { label: 'Gear' })}</div>`;
  }
  if (tab === 'career') {
    const r = recordOf(op);
    const path = renderPath(op);
    const trust = Object.entries(op.trust);
    return `<div class="optab optab--career jx-cols">
      <div class="jx-side">
        ${jxPanel('Record', r.jobs || r.fights ? `${r.jobs} ${r.jobs === 1 ? 'job' : 'jobs'} · ${r.fights} ${r.fights === 1 ? 'fight' : 'fights'}` : 'nothing yet', renderRecord(op, { open: true }) || '<p class="muted">No jobs or fights yet: the record starts with the first.</p>', { label: 'Record' })}
        ${op.history.length ? jxPanel('History', `${op.history.length} ${op.history.length === 1 ? 'entry' : 'entries'}`, `<ul class="list list--plain ophistory">${[...op.history].reverse().map((h) => `<li class="muted">${esc(h)}</li>`).join('')}</ul>`, { label: 'History' }) : ''}
      </div>
      <div class="jx-side">
        ${path ? jxPanel('Path', esc(pathOf(op).name), path, { label: 'Path' }) : ''}
        ${jxPanel('Trust', trust.length ? `${trust.length} on the crew` : 'no strong feelings', `<ul class="list list--plain">
          ${trust.map(([id, v]) => `<li>${esc(nameOf(id))}: ${v > 0 ? '+' : ''}${v}</li>`).join('') || '<li class="muted">No strong feelings yet.</li>'}
        </ul>`, { label: 'Trust' })}
      </div>
    </div>`;
  }
  const traits = traitShelf(op, state.day).length;
  return `
      <div class="optab optab--overview jx-cols">
      <div class="jx-side opx-main">
        ${jxPanel('Stats', '', statsPanel(op, { growth: true }), { label: 'Stats', right: statToggle() })}
        ${jxPanel('Development', growthWord(op.age), `<div class="riskcard">
          <p>${esc(potentialRead(op, scoutFor(state.crew, op.role, op.id)?.handle))}</p>
          <p class="muted small">${esc(growthNote(op.age))} Green and red numbers show how much each stat changed this season. "Career" is the change since they joined. The thin bar under each stat fills towards the next point.</p>
        </div>
        ${op.freelance ? '' : renderFocus(op)}`, { label: 'Development' })}
      </div>
      <div class="jx-side opx-aside">
        ${jxPanel('File', 'who they are', `<p class="body">${esc(op.bio)}</p><p class="body muted">${esc(op.origin)}</p>`, { label: 'Who they are' })}
        ${jxPanel('Traits', traits ? `${traits} ${traits === 1 ? 'trait' : 'traits'}` : 'none yet', `${traitBadges(op)}${synergies(op)}${skillsLine(op)}`, { label: 'What they\'ve become' })}
        ${jxPanel('Condition', esc((rosterStatus(op)[2] ?? rosterStatus(op)[1]).toLowerCase()), `${bar('Fatigue', c.fatigue)}${bar('Morale', c.morale)}${bar('Neural load', c.neuralLoad)}${bar('Burnout', c.burnout)}`, { label: 'Condition' })}
        ${op.freelance ? '' : jxPanel('Home', esc(cityName(op.hall ?? HOME_HALL)), renderHome(op), { label: 'Home' })}
      </div>
      </div>`;
}

export function renderOperative() {
  const op = state.crew.find((x) => x.id === V.openOperativeId);
  if (!op) return renderCrew();
  const nameOf = (id) => state.crew.find((x) => x.id === id)?.handle ?? state.memorial.find((x) => x.id === id)?.handle ?? id;
  const n = state.crew.indexOf(op) + 1;
  return `
    <div class="jx opx">
      <div class="jx-head opx-head"><button class="jx-link opx-back" data-action="back">‹ ${esc(backLabel())}</button>${opTabs(op)}</div>
      <section class="jx-panel opx-id" aria-label="${esc(op.handle)}">
        <div class="jx-ph"><p class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Runner.${String(n).padStart(2, '0')} // </span>${esc(op.role)}</p></div>
        <div class="jx-pb">
        <div class="ophead">
        ${face(op, 'lg')}
        <div class="ophead__who">
          <h1>${esc(op.name)} <span class="muted">"${esc(op.handle)}"</span></h1>
          <p class="muted">${esc(op.tier ?? '')} ${esc(op.role)} · ${op.age}</p>
          ${fameBadge(op) ? `<div class="ophead__line">${fameBadge(op)}</div>` : ''}
          ${isSworn(op) ? '<p class="muted small"><strong>Sworn</strong> since day ' + op.sworn + '. A lasting place in the tong.</p>' : oathRead(state, op).ok ? `<button class="btn btn--primary ophead__oath" data-action="swear-in" data-id="${esc(op.id)}">Swear in · ${money(oathRead(state, op).cost)}</button><p class="muted small">Sworn in, they are part of the tong for good, and other tongs rarely try to lure them away.</p>` : oathEligible(op) ? `<p class="muted small">${esc(op.handle)} could be sworn into the tong. ${esc(oathRead(state, op).reason)}</p>` : ''}
          ${op.record?.highlights?.[0] ? `<p class="muted small ophead__hl">${esc(op.record.highlights[0].text)}</p>` : ''}
          ${marksText(op) ? `<p class="muted small">Marked: ${esc(marksText(op))}</p>` : ''}
        </div>
        </div>
        ${readouts([['Status', rxLight(rosterStatus(op))], ['Hall', esc(op.freelance ? 'Freelance' : cityName(op.hall ?? HOME_HALL))], ['Wage', `${money(op.wage)}/wk`]])}
        </div>
      </section>
      ${renderOpTab(op, nameOf)}
    </div>
    ${V.gearSlot ? renderGearSheet(gearUi, state, op, V.gearSlot) : ''}`;
}

// Traits as chips (owner, 2026-11-03): an icon and a name in a wrapping row; tap one and its card
// opens under the row (tap again, or another, to close). Tap, not hover: iOS rule in CLAUDE.md.
const bornChip = (t) => ({ key: `t:${t}`, id: t, icon: TRAITS[t]?.icon, name: TRAITS[t]?.name ?? t, desc: TRAITS[t]?.desc ?? '', kind: 'born' });

/** One row of trait chips for a runner's (or a lead's) page, and the open chip's card. */
function traitChips(pageId, items) {
  if (!items.length) return '<p class="muted small">None.</p>';
  const open = items.find((it) => V.traitTip === `${pageId}|${it.key}`);
  return `<ul class="tchips">${items.map((it) => {
    const on = it === open;
    return `<li><button class="tchip tchip--${it.kind}${it.setback ? ' tchip--setback' : ''}${on ? ' is-open' : ''}" data-action="trait-tip" data-id="${esc(`${pageId}|${it.key}`)}" aria-expanded="${on}">${traitGlyph(it.icon)}<span>${esc(it.name)}</span></button></li>`;
  }).join('')}</ul>
      ${open ? `<div class="tipcard${open.setback ? ' tipcard--setback' : ''}" role="note"><strong>${esc(open.name)}</strong><p>${esc(open.desc)}</p>${open.when ? `<p class="muted small">${esc(open.when)}</p>` : ''}</div>` : ''}`;
}

/** Where a trait came from: "Back Rent, day 52" when it remembers its job (save v92), else "since day 52". */
export function earnedWhere(e) {
  const job = e.job ? templateById(e.job)?.name : null;
  return job ? `${job}, day ${e.day}` : `since day ${e.day}`;
}

// What they've become (owner, 2026-11-27; drafts/PROPOSAL-traits.md 3d; the look is O1 of
// docs/mockups/2026-11-27-trait-octagons.html): born and earned traits as octagon badges, at most TRAIT_SHELF
// on the page and the rest behind "All". No ranks (owner, 2026-11-27): a lasting or born badge is a plain octagon;
// only a "lately" (temporary) one keeps a segmented gauge under it, the place a time-left read can go later.
// Partners (Synergy) keep their own row of faces; skills are one line to the Skills tab.
export const TRAIT_SHELF = 6;
export const LATELY_SEGMENTS = 3; // the gauge under a temporary trait (all lit for now: time left isn't read yet)
export const NEW_DAYS = 7; // earned this recently: a yellow corner

/**
 * A runner's traits in the order the page shows them: anything earned in the last week, then what's
 * "lately" (temporary), then the other lasting ones newest first, then what they were born with.
 * Partners are left out (their own row). Pure: [{ key, id, kind, icon, name, desc, when, setback, isNew }] (`id` picks the picture, ui/traitart.js).
 */
export function traitShelf(op, today) {
  const earned = (op.earned ?? []).map((e, i) => ({ e, i, def: EARNED_TRAITS[e.id] })).filter((x) => x.def && x.e.id !== 'crew_anchor');
  const item = ({ e, i, def }) => ({
    key: `e:${i}`, id: e.id, kind: def.kind === 'temporary' ? 'lately' : 'earned', icon: def.icon, name: def.name, desc: earnedText(state, e),
    when: `${def.kind === 'temporary' ? 'For now' : 'For good'} · ${earnedWhere(e)}`,
    setback: !!def.setback, isNew: e.day >= today - NEW_DAYS, day: e.day,
  });
  const fresh = earned.filter((x) => x.e.day >= today - NEW_DAYS).sort((a, b) => b.e.day - a.e.day);
  const lately = earned.filter((x) => !fresh.includes(x) && x.def.kind === 'temporary').sort((a, b) => b.e.day - a.e.day);
  const lasting = earned.filter((x) => !fresh.includes(x) && x.def.kind !== 'temporary').sort((a, b) => b.e.day - a.e.day);
  const born = op.traits.map((t) => ({ ...bornChip(t), kind: 'born', when: 'Born with it', setback: false, isNew: false }));
  return [...fresh, ...lately, ...lasting].map(item).concat(born);
}

function traitBadges(op) {
  const all = traitShelf(op, state.day);
  if (!all.length) return '<h2>What they\'ve become</h2><p class="muted small">Nothing yet. The work will show.</p>';
  const showAll = V.traitsAll === op.id;
  const list = showAll ? all : all.slice(0, TRAIT_SHELF);
  const open = all.find((it) => V.traitTip === `${op.id}|${it.key}`);
  const more = all.length > TRAIT_SHELF
    ? `<button class="h2link" data-action="traits-all" data-id="${esc(op.id)}" aria-expanded="${showAll}">${showAll ? 'Fewer' : `All ${all.length} ›`}</button>` : '';
  const gauge = (it) => (it.kind !== 'lately' ? ''
    : `<span class="tbadge__gauge" aria-hidden="true">${'<i class="on"></i>'.repeat(LATELY_SEGMENTS)}</span>`);
  return `<div class="h2row"><h2>What they've become</h2>${more}</div>
      <ul class="tbadges">${list.map((it) => {
        const on = it === open;
        const sub = it.kind === 'born' ? 'Natural' : it.kind === 'lately' ? 'For now' : 'Permanent';
        return `<li><button class="tbadge tbadge--${it.kind}${it.setback ? ' tbadge--setback' : ''}${it.isNew ? ' is-new' : ''}${on ? ' is-open' : ''}" data-action="trait-tip" data-id="${esc(`${op.id}|${it.key}`)}" aria-expanded="${on}">`
          + `<span class="tbadge__oct">${traitArt(it.id, it.setback ? 'setback' : it.kind, 36, it.icon)}</span>${gauge(it)}<span class="tbadge__name">${esc(it.name)}</span><span class="tbadge__sub">${sub}${it.isNew ? ' · new' : ''}</span></button></li>`;
      }).join('')}</ul>
      ${open ? `<div class="tipcard tipcard--${open.kind}${open.setback ? ' tipcard--setback' : ''}" role="note"><strong>${esc(open.name)}</strong><p>${esc(open.desc)}</p><p class="muted small">${esc(open.when)}</p></div>` : ''}`;
}

/** The skills they hold, as one line that opens the Skills tab (skills live there, not with traits). */
function skillsLine(op) {
  if (op.freelance) return '';
  const held = skillMenu(op).items.filter((i) => i.state === 'held');
  return `<button class="skillsline" data-action="op-tab" data-id="skills">${held.map((i) => skillIcon(i.id, 32)).join('')}`
    + `<span class="skillsline__text">${held.length ? `Skills: ${esc(held.map((i) => i.name).join(' · '))}` : 'No skills yet'}</span><span class="skillsline__go" aria-hidden="true">›</span></button>`;
}

/** Synergies (crew_anchor, shown as Synergy since 2026-11-03): who they work best with, as portraits. */
function synergies(op) {
  const list = (op.earned ?? []).filter((e) => e.id === 'crew_anchor')
    .map((e) => ({ e, mate: state.crew.find((o) => o.id === e.partner) ?? state.memorial.find((o) => o.id === e.partner) }))
    .filter((x) => x.mate);
  if (!list.length) return '';
  const open = list.find((x) => V.traitTip === `${op.id}|s:${x.mate.id}`);
  return `<h2>Partners</h2>
      <ul class="synergies">${list.map(({ mate }) => {
        const on = mate === open?.mate;
        return `<li><button class="synergy${on ? ' is-open' : ''}" data-action="trait-tip" data-id="${esc(`${op.id}|s:${mate.id}`)}" aria-expanded="${on}" aria-label="Synergy with ${esc(mate.handle)}">${face(mate, 'sm')}<span>${esc(mate.handle)}</span></button></li>`;
      }).join('')}</ul>
      ${open ? `<div class="tipcard" role="note"><strong>Synergy with ${esc(open.mate.handle)}</strong><p>${esc(earnedText(state, open.e))}</p><p class="muted small">${open.mate.cause ? `${esc(open.mate.handle)} is gone. ` : ''}For good · since day ${open.e.day}</p>${open.mate.cause ? '' : `<button class="btn btn--ghost" data-action="open-op" data-id="${esc(open.mate.id)}">${esc(open.mate.handle)}'s page →</button>`}</div>` : ''}`;
}

