// Crew: the roster, a runner's page (record, fame, path, traits, gear), and a lead's page.
import { canMove, freeBeds } from '../core/halls.js';
import { HOME_HALL } from '../data/halls.js';
import { TRAITS } from '../data/traits.js';
import { statGlyph } from './icons.js';
import { traitArt } from './traitart.js';
import { seasonStartDay, calendar } from '../core/time.js';
import { marksText } from '../core/marks.js';
import { recordOf, TIER_LEVEL, BIG_SCORE_THREAT } from '../core/record.js';
import { bookRank } from '../core/book.js';
import { ownLevel } from '../core/runnerLevel.js';
import { LEVEL_TEXT, VETERAN_TEXT } from '../data/runnerLevel.js';
import { ownRank, rankOf, rankFor, callingOf, rankParts, related, waysUp } from '../core/rank.js';
import { RANKS, RANK_NEAR, RANK_TEXT } from '../data/rank.js';
import { portrait } from './art.js';
import { fameOf, fameName, fameNext, titleOf, legendProgress } from '../core/fame.js';
import { NAMED_OFFER } from '../data/fame.js';
import { ratedStat, traitMods, availability } from '../core/crew.js';
import { feudsOf } from '../core/feuds.js';
import { FEUD, FEUD_TEXT, fill as feudFill } from '../data/feuds.js';
import { isSworn, oathRead, oathEligible } from '../core/oath.js';
import { money } from '../core/money.js';
import { renderLoadout, renderGearSheet } from './gear.js';
import { itemName, itemTitle } from '../core/gear.js';
import { EARNED_TRAITS } from '../data/earnedTraits.js';
import { earnedText } from '../core/earned.js';
import { templateById } from '../core/jobs.js';
import { skillMenu } from '../core/abilities.js';
import { skillIcon } from './skillicons.js';
import { STARTING_ROSTER_CAP, canHire, signingFee } from '../core/recruits.js';
import { changesSince, primaryStat, progressShare, declineChance, ageRate, potentialRead, scoutFor, focusOf, FOCUS, FOCUS_STATS, STATS, ROLL_STATS, FIGHT_GROWN, LEADER_GROWN, JOB_GROWN, VETERAN_AT, GRADUATE_AT } from '../core/development.js';
import { levelUpOpen } from '../core/levelup.js';
import { leadNames, renderGoneElsewhere, gradeMark } from './tongs.js';
import { renderSkills } from './skills.js';
import { esc, statName, face, daysLeft, subTabs, cityName, gearUi } from './shared.js';
import { state, backLabel, V } from './view.js';
import { STAT_INFO, STAT_GROUPS, STAT_LINE, statLabel, statShort, statSoftLabel, judgementWord } from '../data/stats.js';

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
  ? `<span class="rx-face">${face(op)}<span class="lvltab" role="img" aria-label="New skill to learn">${LEVELUP_CHEVRON}</span></span>`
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
/** The Stats column of a person's page: the glance or, by `stat-detail`, every stat in its group; `note` goes under them. */
function statsCol(op, opts = {}, note = '') {
  const detail = V.statDetail;
  const body = detail
    ? STAT_GROUPS.map((g) => {
      const keys = statsIn(op, g.id);
      return keys.length ? `<details class="statgroup" open><summary>${esc(g.label)}</summary><dl class="stats">${keys.map((k) => statCell(op, k, opts)).join('')}</dl></details>` : '';
    }).join('')
    : statGlance(op);
  return `<div class="opcol opcol--stats"><div class="opcol__h statshead"><h2>Stats</h2><button class="statshead__btn" data-action="stat-detail" aria-pressed="${detail}">${detail ? 'Glance' : 'Detail'}</button></div>${body}${note ? `<p class="opnote">${esc(note)}</p>` : ''}</div>`;
}

// A person's page (runner, recruit, fallen) in the instrument look (2026-12-11, the owner's pick D of docs/mockups/2026-12-11-runner-page/):
// one panel as the old page, the header (face, name "handle", the line, tags, notes, and on the right what they are now or what to do
// about them), the tabs, then columns ruled by hairlines, split only by meaning (About, Stats, Development).
function personPage({ cls = '', light = '', pre, title, head, tabs = '', body }) {
  return `<div class="jx oppage ${cls}"><section class="jx-panel oppanel">
    <div class="jx-ph oppanel__ph"><button class="oppanel__back" data-action="back">‹ ${esc(backLabel())}</button><p class="jx-ph__t">${light}<span class="jx-ph__pre">${esc(pre)} // </span>${esc(title)}</p></div>
    ${head}
    ${tabs ? `<div class="oppanel__tabs">${tabs}</div>` : ''}
    ${body}
  </section></div>`;
}
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');
const levelName = (l) => esc(LEVEL_TEXT.is.replace('{n}', l.level));
const levelBar = (l) => `<i class="lvbar" style="--w:${Math.floor(l.share * 100)}%" aria-hidden="true"></i>`;
/**
 * The header as a poster (2026-12-31, the owner's pick, docs/mockups/2026-12-29-s-rank/): the rank large on the left over the handle and
 * the name, the portrait on the right. Gold for an S. `warn` is the strip under it, only when something is wrong; `under`, what sits below
 * (a recruit's terms, how the fallen went). `level` (core/runnerLevel.js ownLevel) goes under the handle; `levelId` makes it a bar to tap. The letter opens the sheet on how it is worked out (`rankId`), or the key.
 */
const posterHead = (who, { rank = null, rankId = null, age = who.age, warn = '', under = '', cls = '', level = null, levelId = null }) => `<div class="ophd${rank === 'S' ? ' is-s' : ''}${cls ? ` ${cls}` : ''}">
      <div class="ophd__pic" aria-hidden="true">${portrait(who, { size: 238 })}</div>
      ${rank ? `<button class="ophd__rank" data-action="${rankId ? 'rank-why' : 'scout-key'}"${rankId ? ` data-id="${esc(rankId)}"` : ''} aria-label="${rank}-rank. ${rankId ? 'How it is worked out' : 'What the letter means'}">${gradeMark(rank)}<span aria-hidden="true">›</span></button>` : ''}
      <div class="ophd__who"><h1${Math.max(...who.handle.split(' ').map((w) => w.length)) > 8 ? ' class="is-long"' : ''}>${esc(who.handle)}</h1>${!level ? '' : levelId ? `<button class="ophd__lv" data-action="level-why" data-id="${esc(levelId)}" aria-haspopup="dialog">${levelName(level)}${levelBar(level)}</button>` : `<p class="ophd__lv">${levelName(level)}</p>`}<p class="ophd__line">${esc(who.name)}${age ? ` · ${age}` : ''}</p></div>
    </div>${warn}${under ? `<div class="ophd__under">${under}</div>` : ''}`;
const opCol = (label, inner, cls = '') => `<div class="opcol${cls ? ` ${cls}` : ''}"><div class="opcol__h"><h2>${esc(label)}</h2></div>${inner}</div>`;
/** A small heading inside a column, ruled to its end; `more` (a button) sits after the rule. */
const opSub = (label, more = '') => `<h3 class="opsub"><span>${esc(label)}</span>${more}</h3>`;
const opNote = (text) => (text ? `<p class="ophd__note">${esc(text)}</p>` : '');

/**
 * The roster's status in a word or two, with the colour of its light (Roster › Crew, 2026-12-09, owner's pick B in
 * docs/mockups/2026-12-02-roster/): free, worn (they can go, worse off), out (away or resting) or hurt (a wound keeps them in).
 */
function rosterStatus(op) {
  const a = availability(state, op);
  if (a.ok) return a.reason === 'fatigued' ? ['worn', 'Tired'] : a.reason === 'light injury' ? ['worn', 'Hurt but can go'] : ['free', 'Free'];
  const back = /^away until day (\d+)$/.exec(a.reason);
  if (back) { const when = Number(back[1]) - state.day <= 1 ? 'tomorrow' : calendar(Number(back[1])).weekday; return ['out', `Out · back ${when}`, `Back ${when}`]; }
  if (a.patched) return ['patched', `Patched up · ${op.condition.injuryDays}d`];
  const hurt = /^(serious|critical) injury, (\d+)d$/.exec(a.reason);
  if (hurt) return ['hurt', `Injured · ${hurt[2]}d`];
  // The long reasons get a short form for a phone's row (the monkey test, 2026-12-09: "Unlucky day (ends in 4)" pushed a 390 row wider than the screen).
  const short = { 'unlucky day (ends in 4)': 'Unlucky day', 'lying low (hall shut)': 'Lying low', 'helping in a fight': 'In a fight', 'away in the Nines': 'In the Nines' }[a.reason];
  return ['out', a.reason[0].toUpperCase() + a.reason.slice(1), short];
}
/** `short`, when there is one, stands in on a phone's row ("Back Wed", "Unlucky day": the light's colour already says they are out). */
const rxLight = ([k, words, short]) => `<span class="rx-st rx-st--${k}"><i class="rx-light rx-light--${k}" aria-hidden="true"></i>${short ? `<span class="rx-st__long">${esc(words)}</span><span class="rx-st__short">${esc(short)}</span>` : esc(words)}</span>`;

/** Fatigue and morale as two ten-step gauges; fatigue goes red from 60, morale under 45. `nums` adds the figure (the side card). */
function rxGauges(op, { nums = false, all = false } = {}) {
  const g = (label, v, k, bad) => `<span class="rx-g rx-g--${k} ${bad ? 'is-bad' : ''}" role="img" aria-label="${label} ${v}"><span class="rx-g__l">${label}${nums ? ` <b>${v}</b>` : ''}</span><span class="jx-gauge" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="${i < Math.round(v / 10) ? 'on' : ''}"></i>`).join('')}</span></span>`;
  const c = op.condition;
  return `${g('Fatigue', c.fatigue, 'fatigue', c.fatigue >= 60)}${g('Morale', c.morale, 'morale', c.morale < 45)}`
    + (all ? `${g('Neural load', c.neuralLoad ?? 0, 'fatigue', (c.neuralLoad ?? 0) >= 60)}${g('Burnout', c.burnout ?? 0, 'fatigue', (c.burnout ?? 0) >= 60)}` : '');
}

/** What is wrong with a runner right now, worst first: [tone, short words for a card, full words for their page]. [] when all is well. */
function troubles(op) {
  const [k, words, short] = rosterStatus(op); const c = op.condition; const out = [];
  if (k === 'hurt') out.push(['hurt', `Hurt · ${c.injuryDays}d`, `Wounded · back in ${c.injuryDays} ${c.injuryDays === 1 ? 'day' : 'days'}`]);
  else if (k === 'patched') out.push(['hurt', 'Patched up', `Patched up · ${c.injuryDays} ${c.injuryDays === 1 ? 'day' : 'days'} to heal`]);
  else if (k === 'out') out.push(['out', short ?? words, words]);
  else if (c.injury === 'light') out.push(['worn', 'Light wound', 'Light wound · can still go']);
  if (c.fatigue >= 60 && words !== 'Exhausted') out.push(['worn', 'Tired', c.fatigue >= 85 ? 'Exhausted' : 'Tired']);
  if (c.morale < 45) out.push(['worn', 'Low morale', 'Low morale']);
  if ((c.neuralLoad ?? 0) >= 60) out.push(['worn', 'Overloaded', 'High neural load']);
  if ((c.burnout ?? 0) >= 60) out.push(['worn', 'Near burnout', 'Close to burnout']);
  return out;
}
/** The strip under a runner's header, only when something is wrong; a tap goes to their condition on Overview. */
function warnStrip(op) {
  const t = troubles(op);
  if (!t.length) return '';
  return `<button class="opwarn opwarn--${t[0][0]}" data-action="op-cond" aria-label="${esc(`${t.map((x) => x[2]).join(', ')}. See their condition`)}"><span>${esc(t[0][2])}</span><span>${t[1] ? `${esc(t[1][2])} ` : ''}›</span></button>`;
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
/** Every stat in its own column, always in the same order, so runners compare down the list (2026-12-22): shown in place of the three where the list is wide enough. */
function rxAllStats(op) {
  const main = primaryStat(op);
  return `<span class="rx-stats rx-stats--all">${ROLL_STATS.map((k) => {
    const v = ratedStat(op, k); const band = k === main ? '' : statBand(v);
    return `<span class="rx-stat ${k === main ? 'is-main' : ''}"><b class="${band ? `is-${band}` : ''}">${v}</b></span>`;
  }).join('')}</span>`;
}
const RX_STAT_HEADS = ROLL_STATS.map((k) => `<span>${statGlyph(k)}${statShort(k)}</span>`).join('');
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
 * A name on the Wall as a plaque (2026-12-10, owner's pick B of docs/mockups/2026-12-10-more-columns/): the face (greyed for the
 * fallen), the handle in display caps, name and role, the cause or the epitaph (and a highlight), the day on the foot; a Legend tag.
 * A tap opens their page (renderFallen, 2026-12-11).
 */
function plaque(m, line, high, when) {
  return `<li><button class="plaque${m.legend ? ' is-legend' : ''}" data-action="open-op" data-id="${esc(m.id)}" aria-label="${esc(`${m.name} "${m.handle}": ${when}. Open their page`)}">${face(m, 'md')}
    <span class="plaque__handle">${esc(m.handle)}</span><span class="plaque__name">${esc(m.name)} · ${esc(m.role)}</span>
    ${m.legend ? '<span class="plaque__tag">Legend</span>' : ''}
    <span class="plaque__line">${esc(line)}</span>${high ? `<span class="plaque__high">${esc(high)}</span>` : ''}<span class="plaque__when">${esc(when)}</span></button></li>`;
}

/**
 * Crew: who we have and who we could get. Sub-tabs Crew · Leads · Wall (Halls and the Armoury moved to Tong in step 2).
 * In the instrument look since 2026-12-09 (owner's pick B, the squad list, in docs/mockups/2026-12-02-roster/): one panel with a
 * row per runner, Football Manager style. The Crew tab has no side column since 2026-12-22 (it repeated the list; wages moved to the
 * top line); Leads and Wall keep it (rosterSide). Under the Level up filter a row opens the runner's Skills. On a desktop it is
 * one screen, the list scrolling inside (fitRoster). A row opens the runner's page (2026-12-12: the picked-runner card that
 * repeated the row is gone; ui/actions.js crew-pick).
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
  const wages = state.crew.reduce((n, o) => n + (o.wage ?? 0), 0);
  const cell = (id, label) => `<button class="${filter === id ? 'is-on' : ''}" data-action="crew-filter" data-id="${id}" aria-pressed="${filter === id}">${esc(label)}<small>${count(id)}</small></button>`;
  const body = {
    roster: () => `
      <section class="jx-panel rx-list" aria-label="The crew">
        <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Crew // </span>${state.crew.length} on the roster</h2>
          <nav class="tx-filter rx-filter" aria-label="Show on the roster">${cell('all', 'All')}${cell('levelup', 'New skill')}${cell('ready', 'Ready')}${cell('out', "Can't go")}${cell('renowned', fameName('elite'))}</nav></div>
        <div class="rx-th" aria-hidden="true"><span></span><span>Runner</span><span>Status</span><span>Condition</span><span class="rx-th__three">Stats</span><span class="rx-th__all">${RX_STAT_HEADS}</span><span>Wage</span></div>
        <div class="rx-body">
          ${shown.length ? '' : '<p class="tx-intro">Nobody matches.</p>'}
          <ul class="rx-rows">${shown.map((op) => {
    const s = rosterStatus(op); const g = ownRank(op); const what = callingOf(op); const lv = ownLevel(op); const bad = troubles(op)[0];
    // One button, two shapes (styles.css "The roster as cards"): a card on a phone, the squad list's row where the panel is wide enough to compare.
    return `<li><button class="rx-row ${rxOut(s) ? 'is-out' : ''}${g === 'S' ? ' is-s' : ''}" data-action="crew-pick" data-id="${esc(op.id)}"${filter === 'levelup' ? ' data-tab="skills"' : ''} aria-label="${esc(`${op.name} "${op.handle}", ${what}: ${s[1]}${bad && bad[2] !== s[1] ? `, ${bad[2]}` : ''}${g ? `, ${g}-rank` : ''}${lv ? `, level ${lv.level}` : ''}`)}">
            ${rowFace(op)}
            ${bad ? `<span class="rx-bad rx-bad--${bad[0]}">${esc(bad[1])}</span>` : ''}
            <span class="rx-who${g ? ' rx-who--graded' : ''}">${gradeMark(g)}<span class="rx-name${op.handle.length > 10 ? ' is-long' : ''}">${esc(op.handle)}</span><span class="rx-sub"><span class="rx-real">${esc(op.name)} · </span>${esc(what)}</span>${lv ? `<span class="rx-lv">${levelName(lv)}</span>` : ''}</span>
            <span class="rx-stcell">${rxLight(s)}</span>
            <span class="rx-gs">${rxGauges(op)}</span>
            ${rxStats(op)}${rxAllStats(op)}
            <span class="rx-end">${rxWage(op)}</span>
          </button></li>`;
  }).join('')}</ul>
        </div>
        <button class="jx-foot" data-action="crew-tab" data-id="wall">The Wall ›<span>The fallen, the legends, the ones who left</span></button>
      </section>`,
    leads: () => `
      <section class="jx-panel rx-plain" aria-label="Leads">
        <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Leads // </span>${recruits.length} to look at</h2></div>
        <div class="rx-body">
      ${recruits.length ? `<ul class="list rx-leadgrid">
        ${recruits.map((r) => `
          <li>
            <button class="row leadrow" data-action="open-recruit" data-id="${esc(r.id)}">
              ${face(r)}
              <span class="row__main"><strong>${esc(r.name)}</strong> "${esc(r.handle)}"<br><span class="muted">${rankFor(r.stats)}-rank ${esc(r.role)} · ${r.age}</span></span>
              <span class="row__meta"><strong>${money(r.wage)}</strong>/wk<br><span class="leadrow__days">${daysLeft(r.expiresDay)}</span></span>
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
      ${state.memorial.length ? `<ul class="list wallgrid" aria-label="The fallen">
        ${state.memorial.map((m) => plaque(m, m.cause, '', `Day ${m.day}`)).join('')}
      </ul>` : '<p class="muted small">Nobody has died. Anyone the crew loses gets their name here.</p>'}
      <h2>Hall of Legends</h2>
      ${(state.hall ?? []).length ? `<ul class="list wallgrid wallgrid--hall" aria-label="Hall of Legends">
        ${state.hall.map((m) => plaque(m, `${m.epitaph}${m.record ? ` ${m.record.jobs} jobs, ${m.record.activeWeeks} active weeks.` : ''}`, (m.highlights ?? [])[0] ?? '', `Retired day ${m.day}`)).join('')}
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
        <p class="jx-status">Crew <b>${free} of ${state.crew.length}</b> free · <b>${state.crew.length}/${cap}</b> beds · <b>${esc(money(wages))}</b>/wk</p>
      </div>
      <div class="jx-cols rx-cols">
        <div class="rx-main">${body}</div>
        ${tab === 'roster' ? '' : rosterSide(order, cap, free)}
      </div>
    </div>`;
}

/** Needs you shows this many at a time (2026-12-12, owner), the rest a page away, so Leads stays on the same screen. */
const NEEDS_PAGE = 5;

/** The side column on Leads and Wall: the numbers and beds, Needs you, and Leads (on Wall). */
function rosterSide(order, cap, free) {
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
    return bits.length ? [op, bits.join(' · '), lvl ? 'is-lvl' : rxOut(s) ? 'is-out' : 'is-low', lvl ? 'New skill' : rxOut(s) ? (s[0] === 'hurt' ? 'Hurt' : 'Out') : 'Low', lvl ? 'skills' : ''] : null;
  }).filter(Boolean);
  const pages = Math.max(1, Math.ceil(needs.length / NEEDS_PAGE));
  const page = Math.min(Math.max(0, V.needsPage ?? 0), pages - 1);
  return `<aside class="jx-side rx-side">
      <section class="jx-panel" aria-label="The roster in numbers">
        <div class="jx-ph"><p class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Roster // </span>${state.crew.length} of ${cap} beds</p></div>
        <div class="tx-nums"><span><small class="tx-lbl">Free today</small><b>${free}</b></span><span><small class="tx-lbl">Out or hurt</small><b>${state.crew.length - free}</b></span><span><small class="tx-lbl">Wages / wk</small><b class="tx-amber">${esc(money(wages))}</b></span></div>
        <div class="tx-bedbar"><span class="tx-bedbar__g" aria-hidden="true">${Array.from({ length: cap }, (_, i) => `<i class="${i < state.crew.length ? 'on' : ''}"></i>`).join('')}</span><p>${Math.max(0, cap - state.crew.length)} bed${cap - state.crew.length === 1 ? '' : 's'} free across your halls</p></div>
      </section>
      ${needs.length ? `<section class="tx-need rx-need" aria-label="Needs you"><h2 class="dsp-h">Needs you <span class="dsp-h__n">${needs.length}</span>${pages > 1 ? `<span class="rx-pager"><button data-action="needs-page" data-id="-1" aria-label="Previous page"${page === 0 ? ' disabled' : ''}>‹</button><small aria-live="polite">${page + 1}/${pages}</small><button data-action="needs-page" data-id="1" aria-label="Next page"${page === pages - 1 ? ' disabled' : ''}>›</button></span>` : ''}</h2>
        <ul class="dsp-rows">${needs.slice(page * NEEDS_PAGE, (page + 1) * NEEDS_PAGE).map(([op, what, cls, tag, opTab]) => `<li><button class="dsp-row" data-action="open-op" data-id="${esc(op.id)}"${opTab ? ` data-tab="${opTab}"` : ''}>${face(op, 'sm')}<span class="dsp-row__text"><span class="dsp-row__title">${esc(op.handle)}</span><span class="dsp-row__sub">${esc(what)}</span></span><span class="dsp-row__stamp ${cls}">${esc(tag)}</span></button></li>`).join('')}</ul></section>` : ''}
      ${tab === 'leads' ? '' : `<section class="jx-panel" aria-label="Leads">
        <div class="jx-ph"><p class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Leads // </span>${recruits.length} to look at</p></div>
        <div class="rx-leads">${recruits.slice(0, 3).map((r) => face(r, 'sm')).join('')}<span>${recruits.length ? `<b>${recruits.length}</b> recruit${recruits.length === 1 ? '' : 's'} to look at` : 'Scouts report on Wednesday'}</span></div>
        <button class="jx-link" data-action="crew-tab" data-id="leads">Open Leads ›</button>
      </section>`}
    </aside>`;
}

export function renderRecruit() {
  const r = (state.recruits ?? []).find((x) => x.id === V.openRecruitId);
  if (!r) { V.openRecruitId = null; return renderCrew(); }
  const can = canHire(state, r);
  // On the right, the terms and what to do about them (the page's actions, as Swear in on a runner's)
  const side = `<div class="ophd__terms">
        <p>Wants <strong>${money(r.wage)}</strong> a week, plus a ${money(signingFee(r))} signing fee now.</p>
        ${r.haggleResult ? `<p class="muted small">${esc(r.haggleResult)}</p>` : ''}
        <div class="ophd__acts">
          <button class="tx-btn tx-btn--red ophd__hire" data-action="hire" data-id="${esc(r.id)}" ${can.ok ? '' : 'disabled'}>Hire for ${money(signingFee(r))}</button>
          <button class="tx-btn" data-action="haggle" data-id="${esc(r.id)}" ${r.haggled ? 'disabled' : ''}>${r.haggled ? 'Already haggled' : 'Haggle'}</button>
          <button class="tx-btn tx-btn--ghost" data-action="pass" data-id="${esc(r.id)}">Pass</button>
        </div>
        ${can.ok ? (r.haggled ? '' : '<p class="muted small">Haggling: your best talker rolls to bring the wage down.</p>') : `<p class="muted small">${esc(can.reason)}</p>`}
      </div>`;
  const head = posterHead(r, { rank: rankFor(r.stats), rankId: r.id, under: `<p class="ophd__cold">${esc(cap(coldIn(r.expiresDay)))}.</p>${side}` });
  const body = `<div class="opcols">
      ${opCol('About', `<p class="body">${esc(r.bio)}</p>
      <p class="body muted">${esc(r.origin)}</p>
      ${r.brings?.length ? `<p class="body"><strong>Brings their own:</strong> ${esc(r.brings.map((type) => itemName({ type, tier: 'standard' }).toLowerCase()).join(', '))}.</p>` : ''}
      ${badgeShelf(r.id, r.traits.map(bornItem), { title: 'Traits' })}`, 'opcol--about')}
      ${statsCol(r)}
      ${opCol("Scout's view", `<p class="opread">${esc(r.scoutReport ?? 'Nobody has a read on them yet.')}</p>
      <p class="muted small">${esc(growthNote(r.age))} Opinions, not facts: scouts get it wrong sometimes.</p>`)}
    </div>`;
  return personPage({ cls: 'oppage--recruit', pre: 'Recruit', title: `${r.role} // a lead`, head, body });
}

/** When a lead goes cold, as words for the recruit's header (2026-12-10: was "lead goes cold: 3 days left"). */
const coldIn = (day) => { const n = day - state.day; return n <= 0 ? 'the lead goes cold today' : n === 1 ? 'the lead goes cold tomorrow' : `the lead goes cold in ${n} days`; };

/**
 * Training focus (core/development.js FOCUS): tap up to two stats; a share of what the runner learns
 * elsewhere goes to them. Growth still comes from the work, and the hidden ceiling still holds.
 */
function renderFocus(op) {
  const on = focusOf(op);
  const share = Math.round(FOCUS.divert * 100);
  return `${opSub('Training focus')}
      <div class="focuspick" role="group" aria-label="Training focus, up to ${FOCUS.max} stats">
        ${FOCUS_STATS.filter((k) => op.stats[k] !== undefined).map((k) => `<button class="seg ${on.includes(k) ? 'is-on' : ''}" data-action="focus" data-id="${esc(k)}" aria-pressed="${on.includes(k)}">${statGlyph(k)}<span>${esc(statName(k))}</span></button>`).join('')}
      </div>
      <p class="muted small">${on.length
        ? `${esc(on.map(statName).join(' and '))}: ${share}% of what ${esc(op.handle)} learns in other stats goes here. They still learn from the work, and nobody grows past what they have in them.`
        : `Pick up to ${FOCUS.max} stats for ${esc(op.handle)} to work on. ${share}% of the progress they make in their other stats goes into these instead.`}</p>`;
}

/** Plain-words growth rate for an age (see core/development.js). */
function growthNote(age) {
  if (declineChance(age)) return 'Past 40, so their stats slip a little every season.';
  const rate = ageRate(age);
  return rate > 1 ? 'Young: learns fast.' : rate < 1 ? 'Experienced: learns slowly now.' : 'Still learning at a steady pace.';
}

/**
 * A runner's record (core/record.js) for the Career tab's columns: the numbers as readouts (with what they count behind an (i)),
 * the highlights, and who they have worked with most. `grid` is '' before the first job or fight.
 */
function recordParts(op, nameOf, label = 'Record') {
  const r = recordOf(op);
  if (!r.jobs && !r.fights) return { grid: '', highs: '' };
  const top = Object.entries(r.with).filter(([id]) => nameOf(id)).sort((a, b) => b[1] - a[1])[0];
  const of = (n, all) => (all ? `${n} of ${all}` : n);
  const row = (text, n, show = n) => (n ? `<li><span>${esc(text)}</span><b>${show}</b></li>` : ''); // nothing that is still zero
  const group = (title, rows) => (rows.some(Boolean) ? `<h4>${title}</h4><ul>${rows.join('')}</ul>` : '');
  const open = V.recordOpen === op.id;
  const big = (n, what, small) => `<div><b>${n}</b><span>${what}</span><small>${small}</small></div>`;
  // The third number suits the runner: fights won, or clean jobs for someone who is seldom in a fight.
  const fighter = r.fights >= r.jobs * RECORD_FIGHTER;
  return {
    grid: `${opSub(label)}
    <div class="recbig">${big(r.jobs, r.jobs === 1 ? 'job' : 'jobs', `${r.wins} completed`)}${fighter ? big(r.fightsWon, r.fightsWon === 1 ? 'fight won' : 'fights won', `out of ${r.fights}`) : big(r.clean, r.clean === 1 ? 'clean job' : 'clean jobs', `out of ${r.jobs}`)}${big(r.activeWeeks, r.activeWeeks === 1 ? 'week' : 'weeks', 'with a job')}</div>
    <button class="h2link recmore" data-action="op-record" data-id="${esc(op.id)}" aria-expanded="${open}">${open ? 'Less ‹' : 'Full record ›'}</button>
    ${open ? `<div class="reclist">${group('Work', [row('Jobs completed', r.wins, of(r.wins, r.jobs)), row('Jobs at their level or harder', r.atLevel), row('Clean jobs', r.clean), row('Most clean jobs in a row', r.bestCleanStreak), row('Big scores', r.bigScores), row('Hard crisis rolls won', r.carries)])}
      ${group('Fights', [row('Fights won', r.fights, of(r.fightsWon, r.fights))])}
      ${group('Staying alive', [row('Jobs without a scratch', r.unscathed), row('Jobs completed with nobody critically hurt', r.flawless), row('Lives saved', r.broughtHome)])}
      <p class="opnote">A clean job is one completed with no heat and without going loud. A big score is a job completed at threat ${BIG_SCORE_THREAT} or higher.${r.estimated ? ' Counts from before records began are estimates.' : ''}</p></div>` : ''}`,
    highs: `${r.highlights?.length ? `<ul class="list list--plain highlights">${r.highlights.map((h) => `<li>${esc(h.text)}</li>`).join('')}</ul>` : ''}
    ${top ? `<p class="opnote">Most jobs with ${esc(nameOf(top[0]))}: ${top[1]}.</p>` : ''}`,
  };
}

// The Career tab in three columns (2026-12-11, the owner's pick C-A of docs/mockups/2026-12-11-person-tabs/): their path and the
// record's numbers; highlights and trust; then history, the newest ten with All behind a tap. A fallen runner's page shares it.
const HISTORY_SHOWN = 10;
const RECORD_FIGHTER = 0.2; // a fight in one job of five or more: their record leads with fights won, not clean jobs
function careerCols(op, { nameOf, path = '', none, noTrust, fallback = '', others = '' }) {
  const rec = recordParts(op, nameOf, path ? 'Record' : 'Numbers');
  const trust = Object.entries(op.trust ?? {}).map(([id, v]) => `<li>${esc(nameOf(id))}: ${v > 0 ? '+' : ''}${v}</li>`).join('');
  const hist = [...(op.history ?? [])].reverse();
  const all = V.historyAll === op.id;
  const line = (h) => { const m = /^Day (\d+): (.*)$/s.exec(h); return m ? `<li><span class="ophistory__day">Day ${m[1]}</span><span>${esc(m[2])}</span></li>` : `<li><span></span><span>${esc(h)}</span></li>`; };
  const more = hist.length > HISTORY_SHOWN ? `<button class="h2link ophistory__all" data-action="op-history" data-id="${esc(op.id)}" aria-expanded="${all}">${all ? `Newest ${HISTORY_SHOWN} ‹` : `All ${hist.length} ›`}</button>` : '';
  return `<div class="opcols careercols">
      ${opCol(path ? 'Reputation' : 'Record', `${path}${rec.grid}${rec.grid ? '' : fallback || `<p class="muted">${esc(none)}</p>`}`)}
      ${opCol('Highlights', `${rec.highs.trim() || '<p class="muted small">Nothing yet.</p>'}
      ${opSub('Trust')}<ul class="list list--plain optrust">${trust || `<li class="muted">${esc(noTrust)}</li>`}</ul>${others}`)}
      ${opCol('History', hist.length ? `<ul class="list list--plain ophistory">${(all ? hist : hist.slice(0, HISTORY_SHOWN)).map(line).join('')}</ul>${more}` : '<p class="muted small">Nothing yet.</p>')}
    </div>`;
}

/**
 * What stands between them and runners in other tongs (core/feuds.js): the state, why, and a word to end it while nobody has asked for a
 * roof yet; once someone has, a link to that message. '' when there is nothing.
 */
function feudBlock(op) {
  const list = op.freelance ? [] : feudsOf(state, { opId: op.id });
  if (!list.length) return '';
  const n = Math.abs(FEUD.dropLoyalty);
  return `${opSub(FEUD_TEXT.title)}<div class="stack">${list.map((f) => `<div class="feud"><p><button class="namelink" data-action="lead-name" data-id="${esc(f.cardId)}">${esc(f.rival)}</button> · <strong>${esc(FEUD_TEXT.state[f.kind])}</strong>${f.tongName ? `<span class="muted small"> · ${esc(f.tongName)}</span>` : ''}</p>
      <p class="small muted">${esc(f.line)}</p>
      ${f.open ? `<button class="btn btn--ghost" data-action="open-message" data-id="${esc(f.open)}">Answer the challenge ›</button>` : ''}
      ${f.word ? `<button class="btn btn--ghost" data-action="feud-word" data-id="${esc(f.id)}">${esc(feudFill(FEUD_TEXT.word, f))} <span class="muted small">· ${esc(feudFill(FEUD_TEXT.wordLine, { ...f, n }))}</span></button>` : ''}</div>`).join('')}</div>`;
}

/** How well known they are, as a line: "Respected in the city". */
const fameLine = (op) => { const f = fameOf(op); return f === 'unknown' ? 'Not known yet' : `${f === 'legend' ? 'A Legend' : fameName(f)} in the city`; };
const stepName = (to) => (to === 'legend' ? 'a Legend' : fameName(to));

/**
 * How well known they are, on Career (2026-12-31): one line, one bar to the next step up, and everything that step asks for behind a tap
 * (fameSheet). What they are known for is no label here: it is the trait a first Renowned brings (core/fame.js grantTitle), on Overview.
 */
function renderPath(op) {
  if (op.freelance) return '';
  const next = fameNext(op);
  const slate = bookRank(state, op.runnerId ?? op.id);
  const pct = next ? Math.floor(next.share * 100) : 0;
  const ready = next?.to === 'legend' && legendProgress(op).ready;
  return `<div class="riskcard pathcard">
      <button class="fameline" data-action="fame-why" data-id="${esc(op.id)}" aria-haspopup="dialog">${esc(fameLine(op))}<span aria-hidden="true"> ›</span></button>
      ${op.legend ? `<p class="pathcard__ready">A Legend since day ${op.legend.day}.</p>`
    : next ? `<div class="meter pathbar"><span class="meter__label">To ${esc(fameName(next.to))}</span><span class="meter__track"><span class="meter__fill" style="width:${pct}%"></span></span><span class="meter__value">${pct}%</span></div>
      ${ready ? `<p class="pathcard__ready">${op.legendCall?.offerId ? 'The job that could make them a Legend is on the board.' : 'Ready to become a Legend. The right job will come.'}</p>` : ''}` : ''}
      ${slate ? `<p class="muted small">Number ${slate} on the Anchor's list.</p>` : ''}
    </div>`;
}

/** What the next step in their reputation asks for, and what it brings, opened by a tap on it (`id`: our runner). '' when shut. */
export function fameSheet(id) {
  const op = id && state.crew.find((o) => o.id === id);
  if (!op || op.freelance) return '';
  const next = fameNext(op); const held = titleOf(op);
  const cap1 = (s) => s[0].toUpperCase() + s.slice(1);
  const say = !next ? 'Everyone in the city knows who they are, and a Legend is a Legend for life.'
    : next.to === 'legend' ? 'When everything here is done, a job that can make them a Legend will come up. Finish it with them along and they are a Legend for life.'
      : `Once a runner is Renowned, clients sometimes ask for them by name and pay ${Math.round(NAMED_OFFER.payBonus * 100)}% more if they go.`;
  const row = (c) => `<li><span>${esc(cap1(c.label))}</span><b>${c.value == null ? (c.met ? '✓' : 'Not yet') : `${Math.min(c.value, c.need)} of ${c.need}${c.met ? ' ✓' : ''}`}</b></li>`;
  const trait = held ? { head: `${EARNED_TRAITS[held].name} is theirs for good`, text: EARNED_TRAITS[held].desc }
    : next && next.to !== 'legend' ? { head: recordOf(op).jobs ? `Becoming Renowned would earn them ${next.path.name}` : 'Becoming Renowned would earn them a trait', text: `${recordOf(op).jobs ? `It's for ${next.path.for}, and they` : 'They'} would keep it for good. Which trait they earn depends on what they do most.` } : null;
  return `<div class="scrim" data-action="fame-close"></div>
    <div class="sheet ranksheet" role="dialog" aria-modal="true" aria-label="${esc(fameLine(op))}">
      <div class="sheet__head"><h2 class="sheet__title">${esc(fameLine(op))}</h2><button class="btn btn--ghost sheet__x" data-action="fame-close" aria-label="Close">✕</button></div>
      <p class="small">${esc(say)}</p>
      ${next ? `<p class="ranksheet__next"><strong>To be ${esc(stepName(next.to))}</strong></p><ul class="list list--plain ranksheet__sum">${next.checks.map(row).join('')}</ul>` : ''}
      ${trait ? `<p class="ranksheet__next"><strong>${esc(trait.head)}</strong>${esc(trait.text)}</p>` : ''}
      ${next?.checks.some((c) => /^standing/.test(c.label)) ? `<p class="small muted">${op.tier === 'rookie' ? '' : `Jobs at their level are threat ${TIER_LEVEL[op.tier] ?? 1} or higher. `}Standing is how the street rates them now, out of 100. Finishing jobs raises it, while failed or abandoned jobs, serious wounds and weeks without work lower it.</p>` : ''}
    </div>`;
}

/** How a rank is worked out, opened by a tap on the letter: our runner or a lead (`id`). '' when shut. */
export function rankSheet(id) {
  const op = id && (state.crew.find((o) => o.id === id) ?? (state.recruits ?? []).find((o) => o.id === id));
  if (!op) return '';
  const T = RANK_TEXT; const p = rankParts(op.stats); const rank = ownRank(op) ?? rankFor(op.stats);
  const say = (text, v = {}) => esc(text.replace(/\{(\w+)\}/g, (_, k) => ({ name: op.handle, rank, ...v })[k] ?? ''));
  const num = (a) => (STAT_INFO[a.stat].inWords ? judgementWord(a.n) : a.n); // Judgement is never a number
  const { next, ways } = waysUp(op.stats);
  const second = p.adds.length ? null : p.areas.find((a) => a.area !== p.best.area && related(a.area, p.best.area));
  const up = (w, text, word) => say(STAT_INFO[w.stat].inWords ? word : text, { stat: statLabel(w.stat), n: w.to });
  return `<div class="scrim" data-action="rank-close"></div>
    <div class="sheet ranksheet" role="dialog" aria-modal="true" aria-label="${say(T.is)}">
      <div class="sheet__head"><h2 class="sheet__title">${say(T.is)}</h2><button class="btn btn--ghost sheet__x" data-action="rank-close" aria-label="Close">✕</button></div>
      <p class="small">${esc(T.intro)}</p>
      <ul class="list list--plain ranksheet__sum"><li><span>${say(T.best, { stat: statLabel(p.best.stat) })}</span><b>${num(p.best)}</b></li>
        ${p.adds.map((a) => `<li><span>${say(T.adds, { stat: `${statLabel(a.stat)} ${num(a)}` })}</span><b>+1</b></li>`).join('')}
        ${second && next ? `<li class="is-none"><span>${say(T.short, { stat: statLabel(second.stat), n: num(second), from: STAT_INFO[second.stat].inWords ? judgementWord(p.best.n - RANK_NEAR) : p.best.n - RANK_NEAR })}</span><b>+0</b></li>` : ''}
        ${p.adds.length ? `<li><span>${esc(T.total)}</span><b>${p.score}</b></li>` : ''}</ul>
      <ul class="ranksheet__scale" aria-label="The ranks">${[...RANKS].reverse().map((r) => `<li class="${r.id === rank ? 'is-on' : ''}">${gradeMark(r.id)}<small>${esc(T.scales[r.id])}</small></li>`).join('')}</ul>
      ${rank === 'S' ? `<p class="small">${say(T.forLife)}</p>`
    : next && ways.length ? `<p class="ranksheet__next"><strong>${say(T.next, { rank: next })}</strong>${up(ways[0], T.raise, T.raiseWord)}${ways[1] ? up(ways[1], T.or, T.orWord) : ''}.</p>` : ''}
    </div>`;
}

/** What a level is and how far the next one is, opened by a tap on it (`id`: our runner). '' when shut. */
export function levelSheet(id) {
  const op = id && state.crew.find((o) => o.id === id); const l = ownLevel(op);
  if (!l) return '';
  const say = (text) => esc(text.replace(/\{(\w+)\}/g, (_, k) => ({ name: op.handle, n: l.level, next: l.level + 1, jobs: l.jobs, v: VETERAN_AT.level, pro: GRADUATE_AT, stat: statLabel(primaryStat(op)) })[k] ?? ''));
  const vet = op.tier === 'veteran' ? '' : say(op.tier === 'pro' ? LEVEL_TEXT.vetPro : l.level < VETERAN_AT.level ? LEVEL_TEXT.vetRookie : LEVEL_TEXT.vetLate);
  return `<div class="scrim" data-action="level-close"></div>
    <div class="sheet ranksheet" role="dialog" aria-modal="true" aria-label="${say(LEVEL_TEXT.is)}">
      <div class="sheet__head"><h2 class="sheet__title">${say(LEVEL_TEXT.is)}</h2><button class="btn btn--ghost sheet__x" data-action="level-close" aria-label="Close">✕</button></div>
      ${levelBar(l)}
      <p class="ranksheet__next"><strong>${say(l.jobs === 1 ? LEVEL_TEXT.leftOne : LEVEL_TEXT.left)}</strong></p>
      ${vet ? `<p class="small">${vet}</p>` : ''}
      <p class="small">${say(LEVEL_TEXT.what)}</p><p class="small">${say(LEVEL_TEXT.rank)}</p>
    </div>`;
}

/** The full-screen moment a runner reaches S-rank (core/rank.js sMoment): once, when no job is on. `still` once it has played. */
export function sMomentScreen(op, still = false) {
  const p = rankParts(op.stats); const T = RANK_TEXT;
  const stats = [p.best, ...p.adds].map((a) => `${statLabel(a.stat)} ${STAT_INFO[a.stat].inWords ? judgementWord(a.n) : a.n}`).join(', ');
  return `<div class="smom${still ? ' is-still' : ''}" role="dialog" aria-modal="true" aria-label="${esc(`${op.handle} is S-rank`)}"><div class="smom__rays"></div>
      <div class="smom__big smom__old" aria-hidden="true">A</div><div class="smom__big smom__new" aria-hidden="true">S</div>
      <div class="smom__face"><div>${portrait(op, { size: 224 })}</div></div>
      <div class="smom__txt"><h2>${esc(T.momentTop.replace('{name}', op.handle))} <em>${esc(T.momentRank)}</em></h2><p class="smom__what">${esc(`${cap(callingOf(op))} · ${stats}`)}</p>
        <p class="smom__say">${esc(T.momentSay)}</p><button class="tx-btn tx-btn--red" data-action="s-seen" data-id="${esc(op.id)}">${esc(T.momentGo)}</button></div>
      <div class="smom__flash"></div></div>`;
}

/** The full-screen moment a runner becomes a veteran (core/development.js vetMoment): the S moment's frame in teal, with three chevrons. */
export function vetMomentScreen(op, still = false) {
  const T = VETERAN_TEXT; const jobs = op.jobsWithCrew ?? 0;
  const say = (t) => esc(t.replace(/\{(\w+)\}/g, (_, k) => ({ name: op.handle, n: ownLevel(op)?.level, jobs })[k] ?? ''));
  return `<div class="smom smom--vet${still ? ' is-still' : ''}" role="dialog" aria-modal="true" aria-label="${say(`${T.top} ${T.word}`)}"><div class="smom__rays"></div>
      <svg class="smom__big smom__new" viewBox="0 0 74 92" aria-hidden="true" focusable="false">${[6, 32, 58].map((y) => `<path d="M4 ${y}l33 16 33-16v12l-33 16-33-16z"/>`).join('')}</svg>
      <div class="smom__face"><div>${portrait(op, { size: 224 })}</div></div>
      <div class="smom__txt"><h2>${say(T.top)} <em>${esc(T.word)}</em></h2><p class="smom__what">${say(jobs === 1 ? T.whatOne : T.what)}</p>
        <p class="smom__say">${say(T.say)}</p><button class="tx-btn tx-btn--red" data-action="vet-seen" data-id="${esc(op.id)}">${esc(T.go)}</button></div></div>`;
}

/** Moving a runner into another hall (core/halls.js); where they live is on the header's line. Nothing when there is one hall. */
function renderHome(op) {
  const home = op.hall ?? HOME_HALL;
  const others = (state.halls ?? []).filter((h) => h.district !== home);
  if (!others.length) return '';
  return `${opSub('Home')}<div class="stack">${others.map((h) => {
    const can = canMove(state, op.id, h.district);
    return `<button class="btn btn--ghost" data-action="move-hall" data-id="${esc(`${op.id}|${h.district}`)}" ${can.ok ? '' : 'disabled'}>Move to ${esc(cityName(h.district))} <span class="muted small">· ${can.ok ? `${freeBeds(state, h.district)} free ${freeBeds(state, h.district) === 1 ? 'bed' : 'beds'}; settles in today` : esc(can.reason.toLowerCase())}</span></button>`;
  }).join('')}</div>`;
}

// A runner's page in four tabs (owner, 2026-11-21): the header stays above them. The tab is kept across
// runners (V.opTab) and put back by Back; a link can open a tab (data-tab on open-op).
const OP_TABS = [['overview', 'Overview'], ['skills', 'Skills'], ['gear', 'Gear'], ['career', 'Career']];
const opTabOf = () => (OP_TABS.some(([k]) => k === V.opTab) ? V.opTab : 'overview');
const opTabs = (op) => subTabs(`${op.handle}'s page`, 'op-tab', OP_TABS, opTabOf());

function renderOpTab(op, nameOf) {
  const tab = opTabOf();
  if (tab === 'skills') return renderSkills(op);
  if (tab === 'gear') return renderLoadout(gearUi, state, op, { picked: V.bagPick });
  if (tab === 'career') return careerCols(op, { nameOf, path: renderPath(op), none: 'No jobs or fights yet: the record starts with the first.', noTrust: 'No strong feelings yet.', others: feudBlock(op) });
  // The note on the green and red numbers explains the stats, so it sits under them (2026-12-11); condition is in the header.
  return `<div class="opcols">
      ${opCol('About', `<p class="body">${esc(op.bio)}</p>
      <p class="body muted">${esc(op.origin)}</p>
      ${marksText(op) ? opNote(`Marked: ${marksText(op)}`) : ''}
      ${traitBadges(op)}
      ${synergies(op, skillsLine(op))}`, 'opcol--about')}
      ${statsCol(op, { growth: true }, `${growthNote(op.age)} Green and red numbers show how much each stat changed this season. "Career" is the change since they joined. The thin bar under each stat fills towards the next point.`)}
      ${opCol('Now', `${conditionBlock(op)}
      ${opSub('Development')}<p class="opread">${esc(potentialRead(op, scoutFor(state.crew, op.role, op.id)?.handle))}</p>
      ${op.freelance ? '' : renderFocus(op)}`, 'opcol--now')}
    </div>`;
}

/** Swear in (core/oath.js): the button with what it means beside it, the day they were sworn, or why not yet. */
function oathBlock(op) {
  if (isSworn(op)) return `<p class="ophd__oathnote"><strong>Sworn</strong> since day ${op.sworn}. A lasting place in the tong.</p>`;
  const o = oathRead(state, op);
  if (o.ok) return `<div class="ophd__oath"><p>Sworn in, they are part of the tong for good, and other tongs rarely try to lure them away.</p><button class="tx-btn ophead__oath" data-action="swear-in" data-id="${esc(op.id)}">Swear in · ${money(o.cost)}</button></div>`;
  return oathEligible(op) ? `<p class="ophd__oathnote">${esc(op.handle)} could be sworn into the tong. ${esc(o.reason)}</p>` : '';
}

/** How they are now, lower on Overview (2026-12-31; the header only says when something is wrong): the bars, their pay and hall, and Swear in. */
function conditionBlock(op) {
  const home = op.hall ?? HOME_HALL;
  return `<div id="op-cond">${rxLight(rosterStatus(op))}<div class="ophd__cond">${rxGauges(op, { nums: true, all: true })}</div></div>
      <p class="opnote">${money(op.wage)} a week${op.freelance ? '' : ` · ${esc(cityName(home))} hall${op.settlingDay === state.day ? ', settling in today' : ''}`}</p>
      ${op.freelance ? '' : `${oathBlock(op)}${renderHome(op)}`}`;
}

export function renderOperative() {
  const op = state.crew.find((x) => x.id === V.openOperativeId);
  if (!op) return wallEntry(V.openOperativeId) ? renderFallen() : renderCrew();
  const nameOf = (id) => state.crew.find((x) => x.id === id)?.handle ?? state.memorial.find((x) => x.id === id)?.handle ?? id;
  const status = rosterStatus(op);
  const head = posterHead(op, { rank: ownRank(op), rankId: op.id, level: ownLevel(op), levelId: op.id, warn: warnStrip(op) });
  return `${personPage({ cls: '', light: `<i class="rx-light rx-light--${status[0]}" aria-hidden="true"></i>`, pre: 'Runner', title: callingOf(op), head, tabs: opTabs(op), body: renderOpTab(op, nameOf) })}
    ${V.gearSlot ? renderGearSheet(gearUi, state, op, V.gearSlot) : ''}`;
}

/** A Wall entry (the fallen) or a Hall of Legends one (retired) by id. */
const wallEntry = (id) => (id ? state.memorial.find((x) => x.id === id) ?? (state.hall ?? []).find((x) => x.id === id) : null);

// A fallen or retired runner's page (owner, 2026-12-11: "Can clicking on the fallen show their profile?"). Read only: the header
// as a runner's, with how and when they went; then, from the copy kept on the day (`page`, save v122), Overview (bio, traits,
// partners, skills held, stats), Gear (what they carried) and Career (record, trust, history). An entry from before v122 kept only
// the short record, so its page shows that.
const FALLEN_TABS = [['overview', 'Overview'], ['gear', 'Gear'], ['career', 'Career']];

export function renderFallen() {
  const m = wallEntry(V.openOperativeId);
  if (!m) return renderCrew();
  const op = m.page ?? null;
  const dead = !!m.cause;
  const tab = FALLEN_TABS.some(([k]) => k === V.opTab) ? V.opTab : 'overview';
  const nameOf = (id) => state.crew.find((x) => x.id === id)?.handle ?? wallEntry(id)?.handle ?? id;
  const went = dead ? `${m.cause}, day ${m.day}` : `Retired day ${m.day}`;
  const high = m.highlights?.[0] ?? op?.record?.highlights?.[0]?.text ?? '';
  const head = posterHead(m, {
    rank: op && !op.freelance ? rankOf(op) : null,
    level: op?.xp == null ? null : ownLevel(op), // kept since v165
    cls: dead ? 'fallenhead--dead' : 'fallenhead--retired',
    under: `<p>${m.legend ? '<span class="plaque__tag fallenhead__tag">Legend</span> ' : ''}<span class="fallenhead__went">${esc(went)}</span></p>${m.epitaph ? `<p class="fallenhead__epitaph">${esc(m.epitaph)}</p>` : ''}${opNote(high)}${marksText(m) ? opNote(`Marked: ${marksText(m)}`) : ''}`,
  });
  const page = (tabs, body) => personPage({ cls: `oppage--fallen ${dead ? 'is-fallen' : 'is-retired'}`, pre: dead ? 'Fallen' : 'Legend', title: op ? callingOf(op) : m.role, head, tabs, body });
  if (!op) return page('', `<div class="opbody">${shortRecord(m.record)}<p class="muted small">Only this much was kept.</p></div>`);
  const body = tab === 'gear' ? `<div class="opbody optab optab--gear">${carriedList(op)}</div>`
    : tab === 'career' ? careerCols(op, { nameOf, none: 'No jobs or fights on their record.', noTrust: 'No strong feelings.', fallback: shortRecord(m.record, { bare: true }) })
    : `<div class="opcols opcols--two">
      ${opCol('About', `<p class="body">${esc(op.bio ?? '')}</p>
      <p class="body muted">${esc(op.origin ?? '')}</p>
      ${traitBadges(op, m.day)}
      ${synergies(op, heldSkills(op))}`, 'opcol--about')}
      ${statsCol(op)}
    </div>`;
  return page(subTabs(`${m.handle}'s page`, 'op-tab', FALLEN_TABS, tab), body);
}

/** The short record a Wall entry always keeps (core/record.js recordSummary). */
function shortRecord(r, { bare = false } = {}) {
  if (!r || (!r.jobs && !r.fightsWon)) return '';
  const row = (label, n) => (n ? `<li><span>${esc(label)}</span><b>${n}</b></li>` : '');
  return `${bare ? '' : '<h2>Record</h2>'}<div class="reclist"><ul>${row('Jobs', r.jobs)}${row('Jobs completed', r.wins)}${row('Clean jobs', r.clean)}${row('Most clean jobs in a row', r.bestCleanStreak)}${row('Hard crisis rolls won', r.carries)}${row('Fights won', r.fightsWon)}${row('Weeks with a job', r.activeWeeks)}</ul></div>`;
}

/** The skills they held, as a line of icons and names (no buttons: nothing is learned here). */
function heldSkills(op) {
  if (op.freelance) return '';
  const held = skillMenu(op).items.filter((i) => i.state === 'held');
  return held.length ? `<p class="skillsline skillsline--still">${held.map((i) => skillIcon(i.id, 32)).join('')}<span class="skillsline__text">Skills: ${esc(held.map((i) => i.name).join(' · '))}</span></p>` : '';
}

/** What they carried on the day, as a list (no tapping: the gear sheet acts on it). */
function carriedList(op) {
  const g = op.gear ?? {};
  const items = [
    ...(g.armour ? [['Armour', g.armour]] : []),
    ...(g.implants ?? []).filter(Boolean).map((it, i) => [`Implant ${i + 1}`, it]),
    ...(g.bag ?? []).map((b) => ['Bag', b.item]),
  ];
  if (!items.length) return '<h2>Gear</h2><p class="muted small">They carried nothing of note.</p>';
  return `<h2>What they carried</h2><ul class="list list--plain carried">${items.map(([where, it]) => `<li><strong>${esc(itemTitle(it))}</strong> <span class="muted small">· ${esc(where)}</span></li>`).join('')}</ul>`;
}

// A born trait as a shelf item. A lead's page shows its traits as the same octagon badges as a runner's
// page (owner, 2026-12-10; the chips it had since 2026-11-03 were the old look). Tap, not hover: iOS rule.
const bornItem = (t) => ({ key: `t:${t}`, id: t, icon: TRAITS[t]?.icon, name: TRAITS[t]?.name ?? t, desc: TRAITS[t]?.desc ?? '', tip: TRAITS[t]?.tip ?? '', kind: 'born', when: 'Born with it', setback: false, isNew: false });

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
 * Partners are left out (their own row). Pure: [{ key, id, kind, icon, name, desc, tip, when, setback, isNew }] (`id` picks the picture, ui/traitart.js).
 */
export function traitShelf(op, today) {
  const earned = (op.earned ?? []).map((e, i) => ({ e, i, def: EARNED_TRAITS[e.id] })).filter((x) => x.def && x.e.id !== 'crew_anchor');
  const item = ({ e, i, def }) => ({
    key: `e:${i}`, id: e.id, kind: def.kind === 'temporary' ? 'lately' : 'earned', icon: def.icon, name: def.name, desc: earnedText(state, e), tip: def.tip ? earnedText(state, e, 'tip') : '',
    when: `${def.kind === 'temporary' ? 'For now' : 'For good'} · ${earnedWhere(e)}`,
    setback: !!def.setback, isNew: e.day >= today - NEW_DAYS, day: e.day,
  });
  const fresh = earned.filter((x) => x.e.day >= today - NEW_DAYS).sort((a, b) => b.e.day - a.e.day);
  const lately = earned.filter((x) => !fresh.includes(x) && x.def.kind === 'temporary').sort((a, b) => b.e.day - a.e.day);
  const lasting = earned.filter((x) => !fresh.includes(x) && x.def.kind !== 'temporary').sort((a, b) => b.e.day - a.e.day);
  const born = op.traits.map(bornItem);
  return [...fresh, ...lately, ...lasting].map(item).concat(born);
}

const traitBadges = (op, today = state.day) => badgeShelf(op.id, traitShelf(op, today), { title: 'What they\'ve become', empty: 'Nothing yet. The work will show.' });

/** A trait card's second part (owner, 2026-12-11: "explain in plain English the effects and things to consider"): what to do with it, how it ends. */
const considerLine = (tip) => (tip ? `<p class="tipcard__tip"><span class="tipcard__label">Things to consider</span>${esc(tip)}</p>` : '');

/** Octagon trait badges for a page (a runner's, or a lead's born traits): at most TRAIT_SHELF, the rest behind All. */
function badgeShelf(pageId, all, { title, empty = 'None.' }) {
  if (!all.length) return `${opSub(title)}<p class="muted small">${esc(empty)}</p>`;
  const showAll = V.traitsAll === pageId;
  const list = showAll ? all : all.slice(0, TRAIT_SHELF);
  const open = all.find((it) => V.traitTip === `${pageId}|${it.key}`);
  const more = all.length > TRAIT_SHELF
    ? `<button class="h2link" data-action="traits-all" data-id="${esc(pageId)}" aria-expanded="${showAll}">${showAll ? 'Fewer' : `All ${all.length} ›`}</button>` : '';
  const gauge = (it) => (it.kind !== 'lately' ? ''
    : `<span class="tbadge__gauge" aria-hidden="true">${'<i class="on"></i>'.repeat(LATELY_SEGMENTS)}</span>`);
  return `${opSub(title, more)}
      <ul class="tbadges">${list.map((it) => {
        const on = it === open;
        const sub = it.kind === 'born' ? 'Natural' : it.kind === 'lately' ? 'For now' : 'Permanent';
        return `<li><button class="tbadge tbadge--${it.kind}${it.setback ? ' tbadge--setback' : ''}${it.isNew ? ' is-new' : ''}${on ? ' is-open' : ''}" data-action="trait-tip" data-id="${esc(`${pageId}|${it.key}`)}" aria-expanded="${on}">`
          + `<span class="tbadge__oct">${traitArt(it.id, it.setback ? 'setback' : it.kind, 36, it.icon)}</span>${gauge(it)}<span class="tbadge__name">${esc(it.name)}</span><span class="tbadge__sub">${sub}${it.isNew ? ' · new' : ''}</span></button></li>`;
      }).join('')}</ul>
      ${open ? `<div class="tipcard tipcard--${open.kind}${open.setback ? ' tipcard--setback' : ''}" role="note"><strong>${esc(open.name)}</strong><p>${esc(open.desc)}</p>${considerLine(open.tip)}<p class="muted small">${esc(open.when)}</p></div>` : ''}`;
}

/** The skills they hold, as one line that opens the Skills tab (skills live there, not with traits). */
function skillsLine(op) {
  if (op.freelance) return '';
  const held = skillMenu(op).items.filter((i) => i.state === 'held');
  return `<button class="skillsline" data-action="op-tab" data-id="skills">${held.map((i) => skillIcon(i.id, 32)).join('')}`
    + `<span class="skillsline__text">${held.length ? `Skills: ${esc(held.map((i) => i.name).join(' · '))}` : 'No skills yet'}</span><span class="skillsline__go" aria-hidden="true">›</span></button>`;
}

/** Synergies (crew_anchor, shown as Synergy since 2026-11-03): who they work best with, as portraits. */
function synergies(op, skills = '') {
  const list = (op.earned ?? []).filter((e) => e.id === 'crew_anchor')
    .map((e) => ({ e, mate: state.crew.find((o) => o.id === e.partner) ?? state.memorial.find((o) => o.id === e.partner) }))
    .filter((x) => x.mate);
  if (!list.length) return skills ? `${opSub('Skills')}<div class="oppair">${skills}</div>` : '';
  const open = list.find((x) => V.traitTip === `${op.id}|s:${x.mate.id}`);
  // Two faces and a "+N" chip keep the row to one line (the page fits the first screen); the chip shows the rest
  const all = V.partnersAll === op.id || list.length <= 3 || open;
  const shown = all ? list : list.slice(0, 2);
  const more = list.length <= 3 ? '' : all
    ? `<li><button class="synergy synergy--more" data-action="partners-all" data-id="${esc(op.id)}" aria-expanded="true">Less</button></li>`
    : `<li><button class="synergy synergy--more" data-action="partners-all" data-id="${esc(op.id)}" aria-expanded="false" aria-label="Show all ${list.length} partners">+${list.length - 2}</button></li>`;
  // Partners and the skills line share a row (2026-12-11): one line each, so the page fits the first screen
  return `${opSub(skills ? 'Partners · skills' : 'Partners')}
      <div class="oppair"><ul class="synergies">${shown.map(({ mate }) => {
        const on = mate === open?.mate;
        return `<li><button class="synergy${on ? ' is-open' : ''}" data-action="trait-tip" data-id="${esc(`${op.id}|s:${mate.id}`)}" aria-expanded="${on}" aria-label="Synergy with ${esc(mate.handle)}">${face(mate, 'sm')}<span>${esc(mate.handle)}</span></button></li>`;
      }).join('')}${more}</ul>${skills}</div>
      ${open ? `<div class="tipcard" role="note"><strong>Synergy with ${esc(open.mate.handle)}</strong><p>${esc(earnedText(state, open.e))}</p>${considerLine(earnedText(state, open.e, 'tip'))}<p class="muted small">${open.mate.cause ? `${esc(open.mate.handle)} is gone. ` : ''}For good · since day ${open.e.day}</p><button class="btn btn--ghost" data-action="open-op" data-id="${esc(open.mate.id)}">${esc(open.mate.handle)}'s page →</button></div>` : ''}`;
}

