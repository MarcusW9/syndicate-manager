// An open message: reports (summary, timeline, full log) and the decisions that arrive as messages
// (renewal, a rival's offer, retirement, a specialisation, a raid warning or call, the heat notice).
import { keyBtn } from './keybtn.js';
import { contractsOf, helpers, HELP, CONTRACT } from '../core/contracts.js';
import { edgeOf, expeditionById, feelsAt, fightRead, nextFight } from '../core/expeditions.js';
import { inMaze } from '../core/ninesMaze.js';
import { aboard } from '../core/luckyTide.js';
import { SHIP_MAIL } from '../data/luckyTide.js';
import { SPECIAL_ROOMS } from '../data/shipRooms.js';
import { GOALS } from '../data/expeditions.js';
import { heatChoices, heatIn, WATCHED_PENALTY } from '../core/heat.js';
import { hallIn, canOpenHall } from '../core/halls.js';
import { raidChoices, raidPrice, canBuyOff, isGangRaid, raidWho } from '../core/raids.js';
import { crewsOut } from '../core/away.js';
import { busyIds } from '../core/crew.js';
import { HALL_SITES } from '../data/halls.js';
import { NAMES } from '../config/names.js';
import { money } from '../core/money.js';
import { ORDERS } from '../core/autorun.js';
import { ALERT_MAX, ALERT_FIGHT } from '../core/incidents.js';
import { SPECIALISATIONS } from '../core/specialisations.js';
import { pieceById } from '../core/builds.js';
import { tierTag, perkList, apexHistory, spoilsCard, spoilsStrip } from './gear.js';
import { badgeGlyph, badgeName, badgeColour } from './badges.js';
import { TIERS } from '../data/gear.js';
import { raidFacts, raidWhen } from './raidcards.js';
import { esc, face, districtName, andList, hallLabel, riskWord } from './shared.js';
import { choiceCard, splitLabel, faceArt } from './choicecard.js';
import { peopleOf, readyFor, roofChance, roofRead, oddsInTen, duelFor, GO } from '../core/feuds.js';
import { weaponItemOf } from '../core/battle.js';
import { playRoofDuel } from './roofduel.js';
import { listed, offText, readyOnes, teamChance, teamDuelFor, teamRead, theirsOf, tongOf } from '../core/tongduel.js';
import { FEUD, FEUD_TEXT, fill as feudFill } from '../data/feuds.js';
import { dossierOf, findCard, tongLink } from '../core/dossier.js';
import { needsAnswer } from './nav.js';
import { districtArt } from './districtArt.js';
import { portrait } from './art.js';
import { cardNames } from '../core/rivals.js';
import { state, backLabel, V } from './view.js';
import { statLabel } from '../data/stats.js';
import { rollDetailText } from './duel.js';

/**
 * Text with names turned into links, escaped: the crew (full names first, then handles) to their page,
 * and the named runners of the other tongs and the street (core/rivals.js cardNames, full names only) to their
 * recruitment page (owner, 2026-11-18: a scout's report names who they looked at). The fallen and
 * freelancers stay plain text; a crew name wins over a card with the same name.
 */

/** A fight call (2026-12-14, core/away.js): a crew about to fight, asking whether you want to watch. Never blocking. */
export const isFightCall = (m) => m.kind === 'callin' && !!m.payload?.fight;
/** A journey's fight about to start (core/expeditions.js), still waiting. */
export const isJourneyCall = (m) => m.kind === 'expedition' && !m.resolved;

/**
 * A crew's call as buttons: a fight call offers Watch the fight and Let them fight it (watching is optional: core/away.js
 * letThemFight plays it on their orders); any other call, Take the call (and Read it, where the card is short).
 */
export function callButtons(m, { read = false, key = false } = {}) {
  const id = esc(m.payload.jobId);
  // key: the main answer as the red key (styles.css "The red key"), as on Today's urgent card (2026-12-18).
  const main = (label) => key ? keyBtn(label, `data-action="take-call" data-id="${id}"`)
    : `<button class="btn btn--primary" data-action="take-call" data-id="${id}">${label}</button>`;
  if (isFightCall(m)) return `${main('Watch the fight')}
        <button class="btn btn--ghost" data-action="let-fight" data-id="${id}">Let them fight it</button>`;
  return `${main('Take the call')}${read ? `
        <button class="btn btn--ghost" data-action="open-message" data-id="${esc(m.id)}">Read it</button>` : ''}`;
}

export function crewLinks(text) {
  const cards = cardNames(state).map((c) => [c.name, { action: 'lead-name', id: c.id }]);
  const crew = state.crew.flatMap((op) => [[op.name, op.id], [op.handle, op.id]]).filter(([n]) => n).map(([n, id]) => [n, { action: 'op-link', id }]);
  const byName = new Map([...cards, ...crew]);
  if (!byName.size || !text) return esc(text ?? '');
  const pattern = [...byName.keys()].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${pattern})(?![\\p{L}\\p{N}])`, 'gu');
  let out = '';
  let last = 0;
  for (const m of text.matchAll(re)) {
    const to = byName.get(m[1]);
    out += esc(text.slice(last, m.index)) + `<button class="namelink" data-action="${to.action}" data-id="${esc(to.id)}">${esc(m[1])}</button>`;
    last = m.index + m[1].length;
  }
  return out + esc(text.slice(last));
}

/**
 * The reader's header strip (owner, 2026-12-16; version 2 of docs/mockups/2026-12-16-reader-panel/): the reader is an instrument
 * panel, its header "Crew // Day 3" in place of the old kicker, with the reader's own controls (‹ › ✕) on the right.
 */
export const readerHead = (m, controls = '') => `<div class="jx-ph reader__head"><h3 class="jx-ph__t"><span class="jx-ph__pre">${esc((m.type ?? 'Message').charAt(0).toUpperCase() + (m.type ?? 'message').slice(1))} // </span>Day ${m.day}</h3>${controls ? `<span class="jx-ph__r">${controls}</span>` : ''}</div>`;

/** Word of someone sent to watch a name or a tong (core/dossier.js). By id, so messages in older saves, filed as jobs, count too. */
const isScouting = (m) => /^(scout|watch)-(sent|back)-/.test(m.id);
/** Its key: the page of the one they watched. None while they are still out, or once that one has gone. */
function scoutLink(m, key) {
  const [, what, id] = m.id.match(/^(scout|watch)-back-(.+)-\d+$/) ?? [];
  if (what === 'scout') { const card = findCard(state, id); return card ? key(`data-action="lead-name" data-id="${esc(card.id)}"`, `See ${card.name}`) : ''; }
  const tong = what && tongLink(state, id);
  return tong ? key(`data-action="tong-page" data-id="${esc(tong.id)}"`, `See ${tong.name}`) : '';
}

export function renderMessage(m) {
  // The welcome message points a new player at their first job. The red key is a message's one main action (owner, 2026-12-16):
  // on a message that still waits for an answer the answer is, so the link stays off it.
  const waits = needsAnswer(state, m);
  const key = (attrs, label) => keyBtn(label, attrs, { cls: 'reader__key' });
  const jobLink = waits ? '' : isScouting(m) ? scoutLink(m, key)
    : m.kind === 'ship' ? key('data-action="exp-ship"', SHIP_MAIL.button)
    : m.kind === 'nines' ? key(`data-action="goto" data-id="jobs:${esc(m.payload.tab)}"`, 'Pick who goes')
    : (m.type === 'job' || m.id === 'welcome') && m.kind !== 'contract' && state.jobs.length ? key('data-action="nav" data-id="jobs"', 'Open the job board')
    : m.type === 'scout' && (state.recruits ?? []).length ? key('data-action="leads-open"', 'See the leads') : '';
  return `
      <button class="btn btn--ghost inbox__back" data-action="back">← ${esc(backLabel())}</button>
      ${m.type === 'report' && m.timeline?.people ? reportHead(m) : `<div class="rhead"><div><p class="rhead__kick">${esc(m.type.charAt(0).toUpperCase() + m.type.slice(1))} · Day ${m.day}</p><h1>${crewLinks(m.subject)}</h1></div></div>`}
      ${m.type === 'report' ? renderReportTimeline(m) : m.kind === 'crewnotes' && m.payload?.lines?.length ? renderCrewNotes(m) : m.kind === 'week' && m.payload?.lines ? renderWeekSummary(m) : m.kind === 'raid-warning' ? '' : `<p class="body">${crewLinks(m.body)}</p>`}
      ${m.kind === 'renewal' ? renderRenewal(m) : ''}
      ${m.kind === 'heat' ? renderHeatNotice(m) : ''}
      ${m.kind === 'spec' ? renderSpecOffer(m) : ''}
      ${m.kind === 'build' ? renderBuildOffer(m) : ''}
      ${m.kind === 'levelup' ? (m.payload?.learned ? `<p><strong>Learned ${esc(m.payload.learned)}.</strong></p>` : state.crew.some((o) => o.id === m.payload?.opId) ? keyBtn('Pick a skill on their page', `data-action="open-op" data-tab="skills" data-id="${esc(m.payload.opId)}"`) : '') : ''}
      ${m.kind === 'retirement' ? renderRetirement(m) : ''}
      ${m.kind === 'contract' ? renderContractCall(m) : ''}
      ${m.kind === 'expedition' ? renderExpeditionCall(m) : ''}
      ${m.kind === 'journey-fight' && expeditionById(state, m.payload?.expeditionId) ? keyBtn('See them on the road', `data-action="journey-open" data-id="${esc(m.payload.expeditionId)}"`) : ''}
      ${m.kind === 'poach' ? renderPoach(m) : ''}
      ${m.kind === 'rooftop' ? renderRooftop(m) : ''}
      ${m.kind === 'tong-duel' ? renderTongDuel(m) : ''}
      ${m.kind === 'hall-offer' ? renderHallOffer(m) : ''}
      ${m.kind === 'callin' && !m.resolved ? renderCallIn(m) : ''}
      ${m.kind === 'raid' ? renderRaidCall(m) : ''}
      ${m.kind === 'raid-warning' ? renderRaidWarning(m) : ''}
      ${jobLink}`;
}

/** A people-first report's head (2026-11-29 design pass): the kicker, the title, and an outcome stamp with the pay. */
const STAMP = { completed: ['good', '✓ Done'], aborted: ['plain', '↩ Aborted'], loss: ['bad', '✕ Someone lost'], setback: ['bad', '✗ Went badly'] };
function reportHead(m) {
  const [tone, label] = STAMP[m.timeline?.result] ?? ['plain', 'Back'];
  const pay = m.back?.pay > 0 ? ` · ${money(m.back.pay)}` : '';
  return `<div class="rhead"><div><p class="rhead__kick">Report · Day ${m.day}</p><h1>${crewLinks(m.subject)}</h1></div><span class="rstamp rstamp--${tone}">${esc(label)}${pay}</span></div>`;
}

/**
 * A day's crew news in one message (core/earned.js crewNote). Each line: who and what as a heading (the name is the
 * link), what happened, then what it does on a quieter line of its own. One line alone has no heading: the message's
 * title already says it. A line's body is "What happened. (Handle: what it does.)".
 */
function renderCrewNotes(m) {
  const lines = m.payload.lines;
  const one = (l) => {
    const [, note, effect] = /^(.*?) \([^:()]+: (.*)\)$/s.exec(l.body) ?? [null, l.body, ''];
    return `<section>${lines.length > 1 ? `<h3 class="crewnotes__head">${crewLinks(l.subject)}</h3>` : ''}<p class="body">${esc(note)}</p>${effect ? `<p class="crewnotes__fx">${esc(effect)}</p>` : ''}</section>`;
  };
  return `<div class="crewnotes ${lines.length > 1 ? '' : 'crewnotes--one'}">${lines.map(one).join('')}</div>`;
}

/** The Sunday summary (core/week.js): the week's lines, then what was paid. */
function renderWeekSummary(m) {
  const p = m.payload;
  return `
      <ul class="weeksum">${p.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
      ${p.broker ? `<p class="body"><strong>Work boards:</strong> ${esc(p.broker.lines.join(' '))}</p>` : ''}
      ${p.posts?.lines?.length ? `<p class="body"><strong>Posts:</strong> ${crewLinks(p.posts.lines.join(' '))}</p>` : ''}
      <p class="body">Wages ${money(p.wages)}, rent ${money(p.rent)}. Paid ${money(p.paid)}. Cash now ${money(p.cash)}.</p>
      ${m.body.includes('Heat cooled') ? `<p class="body muted">${esc(m.body.slice(m.body.indexOf('Heat cooled')).split(/ (?:Work boards|Posts):/)[0])}</p>` : ''}`;
}

/**
 * A job report as a timeline, top to bottom: each crisis in the order it happened, then
 * what the job came to. Reports from before save v15 have only a paragraph: split it into
 * sentences, with the outcome starting at "Paid".
 */
function renderReportTimeline(m) {
  let { result, steps, outcome } = m.timeline ?? {};
  if (!m.timeline) {
    const lines = (m.body ?? '').split(/(?<=[.!?]["'”]?)\s+(?=["“A-Z¥])/);
    const at = lines.findLastIndex((l) => l.startsWith('Paid '));
    steps = at < 0 ? lines : lines.slice(0, at);
    outcome = at < 0 ? [] : lines.slice(at).map((text) => ({ tone: 'plain', text }));
  }
  const end = m.timeline?.expedition ? { completed: ['✓', 'Got it'], aborted: ['◐', 'Part of it'], setback: ['✗', 'Came back without it'] }[result] ?? ['■', 'Back home'] : { completed: ['✓', 'Job done'], aborted: ['↩', 'Aborted'], loss: ['✕', 'Someone didn\'t come home'], setback: ['✗', 'Went badly'] }[result] ?? ['■', 'How it ended'];
  // Played once: each step lands in turn down the rail, then the result, then Joss and the summary.
  const play = m.id === V.playReportId;
  if (play) V.playReportId = null;
  const reveal = m.id === V.lootRevealId; // the loot drops in on a report's first open, watched or not (2026-12-03)
  if (reveal) V.lootRevealId = null;
  const STEP = 0.8; // seconds per step
  return `
    <div class="report ${play ? 'report--play' : ''}" ${play ? `data-action="skip-report" style="--step:${STEP}s; --end:${(steps.length + 1) * STEP + 0.6}s"` : ''}>
      ${reportSpoils(m, reveal)}
      ${reportWall(m)}
      ${m.timeline?.people ? reportPages(m.timeline.people) : reportCrew(m)}
      ${renderReportSummary(m.timeline)}
      ${renderShip(m.timeline?.expedition?.ship)}
      ${renderDaysOut(m.timeline?.days, steps)}
      <ol class="timeline">
        ${steps.map((text, i) => `<li class="timeline__item" style="--i:${i}"><span class="timeline__node" aria-hidden="true">${i + 1}</span><p class="timeline__text">${crewLinks(text)}</p></li>`).join('')}
        ${outcome.length ? `<li class="timeline__item timeline__item--end timeline__item--${esc(result ?? 'plain')}" style="--i:${steps.length}">
          <span class="timeline__node" aria-hidden="true">${end[0]}</span>
          <div class="timeline__text"><p class="timeline__label">${esc(end[1])}</p>
            <ul class="timeline__results">${outcome.map((o, i) => `<li class="tone--${esc(o.tone)}${o.apex ? ' loot--apex' : ''}" style="--r:${i}">${esc(o.text)}${o.tier ? ` ${tierTag({ tier: o.tier })}` : ''}${o.apex ? apexHistory(o.apex) : ''}${o.perks?.length ? perkList(o.perks, o.tier) : ''}</li>`).join('')}</ul></div>
        </li>` : ''}
      </ol>
      ${m.timeline?.side ? rollDetail(m.timeline.side) : ''}
      ${renderFullLog(m.timeline)}
    </div>`;
}

/**
 * A hands-off job's, trip's or side task's days out (the adventure log, core/advlog.js) as a rail (look 2c of
 * docs/mockups/2026-11-26-days-out-log-2.html, owner 2026-11-26): a line down the days, each day a shape, not a
 * colour (core/advlog.js markDays: a small dot for a quiet day, a solid diamond for a lead, a red-edged diamond with
 * a play mark for a call, an outlined diamond for the rest), a short word on the right, a quiet day one dim line.
 * The key names only the shapes used. A side task's last day is its result, already the timeline's step: not said twice.
 */
const RAIL_KEY = { quiet: 'Quiet', plain: 'A day', lead: 'Lead', call: 'Called you' };
function renderDaysOut(days, steps = []) {
  const list = (days ?? []).filter((d) => !steps.includes(d.text));
  if (!list.length) return '';
  const used = Object.keys(RAIL_KEY).filter((k) => list.some((d) => (d.mark ?? 'plain') === k));
  const day = (d) => {
    const mark = d.mark ?? 'plain';
    if (mark === 'quiet') return `<li class="advrail__d is-quiet"><span class="advrail__top"><span class="advrail__day">Day ${d.day}</span><span class="advrail__quiet">${crewLinks(d.text)}</span></span></li>`;
    return `<li class="advrail__d is-${mark}"><span class="advrail__top"><span class="advrail__day">Day ${d.day}</span>${d.word ? `<span class="advrail__word">${esc(d.word)}</span>` : ''}</span><span class="advrail__t">${crewLinks(d.text)}</span></li>`;
  };
  return `<div class="advlog advlog--report">
      <h3 class="advlog__head">The days out</h3>
      ${used.length > 1 ? `<p class="advrail__key" aria-hidden="true">${used.map((k) => `<span><b class="is-${k}"></b>${RAIL_KEY[k]}</span>`).join('')}</p>` : ''}
      <ol class="advrail">${list.map(day).join('')}</ol>
    </div>`;
}

/**
 * The wall panel that opens a report when someone died (owner's pick A of docs/mockups/2026-11-28-death-report.html): their face
 * large and grey, the real name and role, how they died, a life in three numbers, and the call that led to it, said plainly.
 */
function reportWall(m) {
  const fallen = m.timeline?.fallen ?? [];
  if (!fallen.length) return '';
  return fallen.map((f) => {
    const op = state.memorial?.find((o) => o.id === f.id) ?? { ...f, cause: f.how };
    const call = f.call?.label ? `<p class="wall__call">The call: <b>${esc(f.call.label)}</b>${f.call.crew ? ' (the crew\'s call)' : ''}.${f.saveable ? ' Pulling out at any step after it would have brought them home.' : ''}</p>` : '';
    return `<section class="wall" aria-label="${esc(f.handle)} died">
        <div class="wall__who">${face(op, 'md')}<div><p class="wall__handle">${esc(f.handle)}</p><p class="wall__name">${esc(f.name)}${f.role ? ` · ${esc(f.role[0].toUpperCase() + f.role.slice(1))}` : ''}</p></div></div>
        <p class="wall__how">${esc(f.how)}</p>
        <dl class="wall__facts"><div><dd>${f.jobs}</dd><dt>${f.jobs === 1 ? 'job' : 'jobs'}</dt></div><div><dd>${f.wins}</dd><dt>done well</dt></div><div><dd>${f.fightsWon}</dd><dt>fights won</dt></div></dl>
        ${call}
      </section>`;
  }).join('');
}

/**
 * Who went, at the top of a report (playtest, 2026-11-07): each face with their own run, the rolls
 * they made work and missed, and the worst they were hurt. Tap a face for their page.
 */
function reportCrew(m) {
  const walled = new Set((m.timeline?.fallen ?? []).map((f) => f.id)); // the dead have the wall panel above
  const ids = (m.back?.crewIds ?? []).filter((id) => !walled.has(id));
  if (!ids.length) return '';
  const events = m.timeline?.events ?? [];
  const SEV = ['light', 'serious', 'critical'];
  const cards = ids.map((id) => {
    const op = state.crew.find((o) => o.id === id) ?? state.memorial?.find((o) => o.id === id);
    if (!op) return '';
    const mine = events.filter((e) => e.actor?.id === id && e.die != null && typeof e.success === 'boolean');
    const won = mine.filter((e) => e.success).length;
    const lost = mine.length - won;
    const hurt = events.filter((e) => e.injury?.id === id).map((e) => e.injury.severity).sort((a, b) => SEV.indexOf(b) - SEV.indexOf(a))[0];
    const gone = !state.crew.some((o) => o.id === id);
    const line = gone ? 'Lost' : mine.length ? `${won} ✓${lost ? ` · ${lost} ✗` : ''}` : m.timeline?.expedition ? 'On the journey' : 'Backed them up';
    return `<button class="rcrew__op ${gone ? 'is-lost' : hurt ? 'is-hurt' : ''}" data-action="op-link" data-id="${esc(id)}" ${gone ? 'disabled' : ''}>
        ${face(op, 'sm')}<strong>${esc(op.handle)}</strong><span>${esc(line)}</span>${hurt && !gone ? `<span class="rcrew__hurt">${esc(hurt)} wound</span>` : ''}</button>`;
  }).join('');
  return `<div class="rcrew" aria-label="Who went">${cards}</div>`;
}

/**
 * The people-first report (owner's pick B, 2026-11-28; docs/mockups/2026-11-28-report-people.html; core/report.js peopleOf).
 * The standout first, in a panel shaped like the wall panel but yellow, with what they did; then a card per runner (face, place, word, a short line said plainly, what grew, badges), standby in one line. Drawn as two pages (reportPages).
 */
const PLACE = { inside: '', overwatch: 'Overwatch', wheels: 'In the van', standby: 'From standby' };
/** Letters in a name's longest word: the standout's name shrinks by it to stay on its card (styles.css .rstar__handle). */
const longestWord = (name) => Math.max(1, ...String(name).split(/\s+/).map((w) => w.length));
const placeText = (p) => [PLACE[p.place], p.place === 'inside' && p.role ? p.role[0].toUpperCase() + p.role.slice(1) : ''].filter(Boolean).join(' · ');
const opFor = (id) => state.crew.find((o) => o.id === id) ?? state.memorial?.find((o) => o.id === id) ?? { id };
const grewList = (grew = []) => (grew.length ? `<ul class="rgrew">${grew.map((g) => `<li class="${g.bad ? 'is-bad' : ''}">${esc(g.text)}</li>`).join('')}</ul>` : '');
const wordTag = (p) => `<span class="rword rword--${esc(p.word)}">${esc(p.wordText)}</span>`;

/** Badges on a footer strip: up to max as neon glyphs with their names, the rest as +n (all are on The numbers). */
function badgeFoot(ids = [], max = 2) {
  if (!ids.length) return '';
  return `<span class="rfoot"><span class="rbadges">${ids.slice(0, max).map((id) => `<span class="rbadge" style="--bc:${badgeColour(id)}">${badgeGlyph(id, 18)}${esc(badgeName(id))}</span>`).join('')}${ids.length > max ? `<span class="rbadges__more">+${ids.length - max}</span>` : ''}</span></span>`;
}

/**
 * The crew (owner's design pass, 2026-11-29: docs/mockups/2026-11-29-report-polished.html): the standout's panel (a small label,
 * the name, the place, the 勁 star in the cut corner, their line, what grew, their badges on a footer strip), then a card each in
 * one fixed layout (face and name, the word, a plain line, growth as tags, badges on the footer), standby in one line.
 */
function crewPage(people) {
  const p = people.people?.find((x) => x.id === people.standout);
  const star = p ? `<section class="rstar${longestWord(p.handle) > 9 ? ' rstar--long' : ''}" aria-label="Standout: ${esc(p.handle)}">
      <span class="rstar__crest">${badgeGlyph('standout', 56)}</span>
      <button class="rstar__who" data-action="op-link" data-id="${esc(p.id)}">${face(opFor(p.id), 'md')}<span><span class="rstar__label">★ Standout</span><span class="rstar__handle" style="--len:${longestWord(p.handle)}">${esc(p.handle)}</span><span class="rstar__place">${esc(placeText(p))}</span></span></button>
      <p class="rstar__line">${crewLinks(p.line)}</p>
      ${grewList(p.grew)}
      ${badgeFoot(p.badges, 9)}
    </section>` : '';
  const rest = (people.people ?? []).filter((x) => x.id !== people.standout);
  const cards = rest.map((x) => `<button class="rcard rcard--${esc(x.word)}" data-action="op-link" data-id="${esc(x.id)}">
      <span class="rcard__who">${face(opFor(x.id), 'sm')}<span><strong>${esc(x.handle)}</strong><small>${esc(placeText(x))}</small></span></span>
      ${wordTag(x)}<span class="rcard__line">${esc(x.short)}</span>${grewList(x.grew)}${badgeFoot(x.badges)}</button>`).join('');
  // Side by side when there is room (owner, 2026-12-11: the sections needn't take the whole row): the standout, the rest beside it.
  return `<div class="rcrewpage${star ? ' has-star' : ''}${cards ? ' has-cards' : ''}">${star}${cards ? `<div class="rpeople">${cards}</div>` : ''}</div>
    ${people.standby ? `<p class="rpeople__standby">${esc(people.standby.handle)} · ${esc(people.standby.line)}</p>` : ''}`;
}

/** The numbers: the standout as a wide tile, a ruled row per badge (glyph, who and why, the number), then the counts. */
function numbersPage(people) {
  const handle = (id) => people.people?.find((x) => x.id === id)?.handle ?? opFor(id).handle ?? id;
  const sp = people.people?.find((x) => x.id === people.standout);
  const star = sp ? `<section class="rtile"><span>${badgeGlyph('standout', 52)}</span><div><span class="rstar__label">Standout</span><span class="rstar__handle" style="--len:${longestWord(sp.handle)}">${esc(sp.handle)}</span><p class="rtile__why">The job turned on ${esc(sp.handle)} more than on anyone else.</p></div></section>` : '';
  const badges = people.badges ?? [];
  const awards = badges.map((b) => `<div class="raward" style="--bc:${badgeColour(b.id)}">
      ${badgeGlyph(b.id, 34)}<span class="raward__txt"><span class="raward__name">${esc(badgeName(b.id))}</span><span class="raward__who">${b.holders.map((id) => esc(handle(id))).join(' · ')}</span><span class="raward__why">${esc(b.text)}</span></span>
      ${b.id === 'lost' ? '' : `<span class="raward__num">${b.value}</span>`}</div>`).join('');
  const counts = people.counts ?? [];
  const fought = counts.some((c) => c.dealt || c.took || c.downs);
  const top = (k) => Math.max(0, ...counts.map((c) => c[k] ?? 0));
  const lead = (c, k) => (c[k] && c[k] === top(k) ? ' is-lead' : '');
  const total = counts.reduce((n, c) => n + (c.dealt ?? 0), 0);
  const row = (c) => `<div class="rtbl__tr">
      <span class="rtbl__who">${esc(c.handle)}${total ? `<i class="rtbl__bar" style="--p:${Math.round(((c.dealt ?? 0) / total) * 100)}%"></i>` : ''}</span>
      <span class="${lead(c, 'ok')}">${c.ok || c.miss ? `${c.ok}✓${c.miss ? ` <em>${c.miss}✗</em>` : ''}` : '·'}</span>
      ${fought ? ['dealt', 'took', 'downs'].map((k) => `<span class="${lead(c, k)}">${c[k] || '·'}</span>`).join('') : ''}</div>`;
  const table = counts.length ? `<h3 class="rpages__head">The counts <span>no grade attached</span></h3>
      <div class="rtbl ${fought ? '' : 'rtbl--rolls'}"><div class="rtbl__tr rtbl__th"><span>Who</span><span>Rolls</span>${fought ? '<span>Dealt</span><span>Took</span><span>Down</span>' : ''}</div>${counts.map(row).join('')}</div>
      ${total ? `<p class="rpages__note">The bar under each name is their share of the crew's ${total} damage.</p>` : ''}` : '';
  return `${star}
    ${awards ? `<h3 class="rpages__head">On the night <span>${badges.length} ${badges.length === 1 ? 'badge' : 'badges'}</span></h3><div class="rawards">${awards}</div>` : '<p class="rpages__note">No badges on this job.</p>'}
    ${table}`;
}

/**
 * The people block as two pages (owner, 2026-11-29: docs/mockups/2026-11-29-report-pages.html, polished in -report-polished): The
 * crew and The numbers, each tab with its count. Tabs pick one; a sideways swipe on the page does too (ui/app.js).
 */
function reportPages(people) {
  const page = V.reportPage === 1 ? 1 : 0;
  const counts = [people.people?.length ?? 0, (people.badges?.length ?? 0) + (people.standout ? 1 : 0)];
  const tab = (i, label) => `<button class="rpages__tab" role="tab" aria-selected="${page === i}" data-action="report-page" data-id="${i}">${label}<span>${counts[i]}</span></button>`;
  return `<div class="rpages">
      <div class="rpages__tabs" role="tablist" aria-label="Report pages">${tab(0, 'The crew')}${tab(1, 'The numbers')}</div>
      <div class="rpages__view" role="tabpanel" data-swipe="report-page">${page === 0 ? crewPage(people) : numbersPage(people)}</div>
    </div>`;
}

/** Joss's opener and what the run came down to (core/report.js). Headings with nothing behind them are left out. */
/** The spoils card at the top of a job's report (2026-11-24): its loot line's item when it is Verified or better. */
const SPOILS_FROM = 0; // every dropped piece gets the card and the reel (2026-12-02; it was Verified and up)
function reportSpoils(m, reveal = false) {
  const outcome = m.timeline?.outcome ?? [];
  // Every piece the job left (a lucky haul has two, 2026-12-10), a card each.
  const card = outcome.filter((o) => o.uid && (TIERS[o.tier]?.step ?? 0) >= SPOILS_FROM).map((line) => spoilsCard({ esc }, state, line, { reveal })).join('');
  if (card) return card;
  // Nothing dropped (owner, 2026-12-09: "no items that I could see"): say so up top, not only in the last lines.
  const scrap = outcome.find((o) => o.scrap);
  return scrap ? `<p class="spoils spoils--none"><span class="spoils__kicker">Spoils</span><span class="spoils__eff small">${esc(scrap.text)}</span></p>` : '';
}

/**
 * The report at the end of the job itself (owner, 2026-12-09: "can this screen be on the mission end before it ends", with the
 * loot there too): the spoils, the wall, the crew and numbers pages and the summary, as the report message draws them. Taps that
 * would leave the job screen are taken off (the job's page is drawn while it is open); the report on Today keeps them.
 */
export function renderDebrief(m) {
  if (!m || m.type !== 'report') return '';
  const html = `<div class="report report--debrief">
      ${spoilsStrip({ esc }, state, (m.timeline?.outcome ?? []).filter((o) => o.uid), (m.timeline?.outcome ?? []).find((o) => o.scrap)?.scrap ?? 0)}
      ${reportWall(m)}
      ${m.timeline?.people ? reportPages(m.timeline.people) : reportCrew(m)}
      ${renderReportSummary(m.timeline)}
    </div>`;
  return html.replace(/<button class="namelink"[^>]*>(.*?)<\/button>/g, '$1').replace(/ data-action="(?:op-link|lead-name)"/g, ' tabindex="-1"');
}

/** The report's alert, said in plain words (first-run walkthrough, 2026-11-26): what it is and what it did. */
function alertLine(n) {
  if (!n) return `0 of ${ALERT_MAX}. Nobody noticed them.`;
  return `${n} of ${ALERT_MAX}. Every mistake that drew attention made the rest of the job harder${n >= ALERT_FIGHT ? `, and from ${ALERT_FIGHT} any enemy they met meant a fight` : ''}${n >= ALERT_MAX ? '. At the top of the scale the crew had to choose: go loud or get out' : ''}.`;
}

/** Home from the Lucky Tide: the special rooms they found, each with its picture, and how much of the ship is left (core/shipRooms.js shipHome). */
function renderShip(ship) {
  if (!ship) return '';
  if (ship.rooms.length) import('./luckyTidePics.js').catch(() => {}); // the rooms' pictures are classes it makes
  const left = ship.of - ship.found;
  return `<section class="shiprep">
      ${ship.rooms.map((r) => `<div class="shiprep__room"><span class="shiprep__pic" aria-hidden="true"><i class="lt-b-${esc(r.id)}"></i><i class="lt-s-${esc(r.id)}"></i></span><div><h3>${esc(SPECIAL_ROOMS[r.id].name)}</h3>${r.text ? `<p>${esc(r.text)}${r.tier ? ` ${tierTag({ tier: r.tier })}` : ''}</p>` : ''}${r.perks?.length ? perkList(r.perks, r.tier) : ''}</div></div>`).join('')}
      <h3>The ship so far</h3>
      <p>${left ? `Your tong has seen <b>${ship.found} of the ship’s ${ship.of} rooms</b> so far, and found <b>${ship.special.found} of its ${ship.special.of} special rooms</b>.` : `Your tong has now seen <b>all ${ship.of} of the ship’s rooms</b>, including its ${ship.special.of} special rooms.`}</p>
      <div class="shiprep__bar" aria-hidden="true"><i style="width:${Math.round(100 * ship.found / ship.of)}%"></i></div>
    </section>`;
}

function renderReportSummary(t) {
  const sum = t?.summary;
  if (!sum) return '';
  const orders = t.orders && ORDERS[t.orders] ? `<p class="muted small">Hands-off: the crew followed ${esc(ORDERS[t.orders].name)} orders.</p>`
    : t.callIn && t.callIn !== 'every' && ORDERS[t.liveOrders] ? `<p class="muted small">${t.callIn === 'never' ? 'They never called you in.' : 'They called you in only when it got risky.'} ${esc(ORDERS[t.liveOrders].name)} orders decided the rest.</p>` : '';
  const rows = [
    sum.cause && ['How the fight ended', sum.cause],
    sum.turning && ['Turning point', sum.turning.text],
    sum.standout && !t.people && ['Standout', sum.standout.text],
    sum.hurt?.length && ['What hurt us', sum.hurt.join(' ')],
    sum.saves?.length && ['Saves', sum.saves.map((v) => `${v.by} got ${v.who} out of trouble${v.via === 'overwatch' ? ` (${v.kit ?? 'overwatch'})` : ''}.`).join(' ')],
    sum.alert != null && ['Alert', alertLine(sum.alert)],
  ].filter(Boolean);
  return `
      <div class="reporthead">
      ${orders}
      ${sum.intro && !t.people ? `<p class="reportjoss"><span class="reportjoss__name">${esc(NAMES.partner)}</span> ${esc(sum.intro)}</p>` : ''}
      ${rows.length ? `<dl class="reportsum">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
      </div>`;
}

const STAT_LABEL = (s) => (s ? statLabel(s) : '');

/** The roll behind a line, shown on tap: die + stat = total, what it needed, and where the bonuses came from. */
function rollDetail(e) {
  if (e.die == null) return '';
  return `
        <details class="flog__roll">
          <summary>${esc(STAT_LABEL(e.stat))} ${e.success ? '✓' : '✗'}</summary>
          <p class="small">${esc(rollDetailText(e))}${e.notes?.length ? `<br><span class="muted">${esc(e.stat)} ${e.value}: ${esc(e.notes.join(', '))}</span>` : ''}</p>
        </details>`;
}

/** Everything that happened, in order, folded away under the summary (save v16 reports only). */
function renderFullLog(t) {
  const events = t?.events;
  if (!events?.length) return '';
  const lastBeat = events.map((e) => e.kind).lastIndexOf('beat');
  // Squad runs (slice 2) mark each zone; older logs get the three headings they always had.
  const zoned = events.some((e) => e.kind === 'zone');
  let onJob = false;
  const items = events.map((e, i) => {
    if (e.kind === 'stop') { onJob = true; return `<h3 class="flog__phase">${esc(e.text.split('. ')[0])}${e.place ? ` · ${esc(e.place)}` : e.held ? ' · the night' : ''}</h3><p class="flog__beat">${esc(e.text.split('. ').slice(1).join('. '))}</p>`; } // a multi-map job's stop (core/multimap.js)
    if (e.kind === 'floor') return `<h3 class="flog__phase">${esc(e.title)}</h3><p class="flog__beat">${esc(e.text)}</p>`; // an inside job's floor (core/mission.js enterZone, 2026-12-20)
    let head = '';
    if (zoned) head = e.kind === 'beat' && e.first ? '<h3 class="flog__phase">Getting there</h3>' : '';
    else if (e.kind === 'beat' && e.first) head = '<h3 class="flog__phase">Approach</h3>';
    else if (e.kind === 'beat' && e.last && i === lastBeat) head = '<h3 class="flog__phase">Getting out</h3>';
    else if (!onJob && e.kind !== 'beat') { onJob = true; head = '<h3 class="flog__phase">On the job</h3>'; }
    if (e.kind !== 'beat') onJob = true;
    const body = {
      zone: () => `<h3 class="flog__phase">${esc(e.text)}</h3>`,
      beat: () => `<p class="flog__beat">${esc(e.text)}</p>`,
      twist: () => `<p class="flog__twist">Twist: ${esc(e.text)}</p>`,
      aftermath: () => `<p class="flog__line ${e.death ? 'tone--bad' : 'tone--good'}">${esc(e.text)}</p>`,
      // A fight (slice 6): what started it, each round's moments with their dice, how it ended.
      battle: () => `
        <div class="flog__step">
          ${e.phase === 'round' ? `<p class="flog__crisis">${esc(e.text)}</p>` : ''}
          ${(e.lines ?? []).map((l) => `<p class="flog__line ${l.kind === 'guard' ? (l.damage ? 'tone--bad' : 'tone--good') : l.success === false ? 'tone--bad' : 'tone--good'}">${esc(l.text)}</p>${rollDetail(l)}`).join('')}
          ${e.phase === 'start' || e.phase === 'end' ? `<p class="flog__line ${e.phase === 'start' || e.hurt?.length ? 'tone--warn' : 'tone--good'}">${esc(e.report ?? e.text)}</p>` : ''}
          ${e.phase === 'retreat' ? `<p class="flog__line tone--warn">${esc(e.text)}</p>` : ''}
        </div>`,
      // The getaway (core/piloting.js): one line and its roll. It has no crisis or choice, so the catch-all below can't draw it.
      getaway: () => `
        <div class="flog__step">
          <p class="flog__line ${e.success === false ? 'tone--bad' : 'tone--good'}">${esc(e.text)}</p>
          ${rollDetail(e)}
        </div>`,
      critical: () => `
        <div class="flog__step">
          <p class="flog__crisis">${esc(e.patient)} is critical.</p>
          ${e.why ? `<p class="flog__why">${esc(e.why)}</p>` : ''}
          <p class="flog__line ${e.action === 'push' || e.success === false ? 'tone--bad' : 'tone--good'}">${esc(e.report)}</p>
          ${rollDetail(e)}
        </div>`,
    }[e.kind] ?? (() => `
        <div class="flog__step">
          ${e.text ? `<p class="flog__crisis">${esc(e.text)}</p>` : ''}
          ${e.choice != null ? `<p class="flog__choice">${e.actor && !e.choice.startsWith(e.actor.handle) ? `<strong>${esc(e.actor.handle)}</strong> · ` : ''}${esc(e.choice)}</p>` : ''}
          ${e.why ? `<p class="flog__why">${esc(e.why)}</p>` : ''}
          ${e.report ? `<p class="flog__line ${e.kind === 'exit' ? 'tone--warn' : e.success === false ? 'tone--bad' : 'tone--good'}">${esc(e.report)}</p>` : ''}
          ${rollDetail(e)}
        </div>`);
    return head + body();
  }).join('');
  return `
      <details class="flog">
        <summary>Full log</summary>
        <div class="flog__body">${items}</div>
      </details>`;
}

/** Renewal notice: the numbers, then Accept / Haggle / Refuse (or the outcome once decided). */
/** A pay rise asked for (core/renewals.js): accept, haggle once, or refuse; the runner's face and what they are on now. */
function renderRenewal(m) {
  const p = m.payload;
  const op = state.crew.find((o) => o.id === p.opId);
  const outcome = [p.haggleResult, p.outcome].filter(Boolean).map((t) => `<p>${p.outcome === t ? `<strong>${esc(t)}</strong>` : esc(t)}</p>`).join('');
  if (m.resolved) return outcome;
  const pct = Math.round(p.discount * 100);
  const go = (id) => `data-action="decide" data-id="${esc(m.id)}" data-option="${esc(id)}"`;
  const line = {
    accept: `Up from ${money(p.current)}. The market pays ${money(p.market)}.`,
    haggle: 'Your best talker rolls to bring it down. Once only.',
    refuse: 'They stay, but their head isn\'t in it for four weeks, then they ask again.',
  };
  const rows = m.options.map((o) => ({ id: o.id, title: o.id === 'accept' ? 'Accept' : o.id === 'haggle' ? 'Haggle' : splitLabel(o.label)[0],
    cost: o.id === 'accept' ? `${money(p.ask)} a week` : o.id === 'refuse' ? '−1 on their rolls' : '', tone: o.id === 'accept' ? 'out' : o.id === 'refuse' ? 'risk' : '',
    line: line[o.id] ?? '', go: go(o.id), disabled: !!o.disabled, reason: o.id === 'haggle' ? 'Already haggled.' : '' }));
  return `${outcome}${choiceCard({ key: m.id, art: op ? portrait(op, { size: 150 }) : '', cap: op?.handle ?? '', sub: op ? `${op.role} · on ${money(p.current)} a week` : '',
    when: 'Before the day moves on', rows,
    foot: p.reason === 'fame' ? 'They became Renowned: the street knows the name. Loyal runners ask for raises less often, greedy ones more often.'
      : `Loyalty ${Math.round(p.loyalty * 100)}/100 (${p.jobs} job${p.jobs === 1 ? '' : 's'} with the crew), ${pct}% off the raise${pct >= 25 ? ' (the most loyalty buys)' : ''}.` })}`;
}

/** Joss's specialisation offer (core/specialisations.js): what each one does, then take it or not yet. */
/** A rival tong has made an offer for one of ours (core/mobility.js): match it or take the buyout. */
/** A runner out on work can't leave yet (core/crew.js busyIds): the row says so and the message waits. */
const outNow = (op) => !!op && busyIds(state).has(op.id);
const OUT_NOW = 'They are out working. You can choose this once they are back.';

function renderPoach(m) {
  if (m.resolved) return m.payload.outcome ? `<p><strong>${esc(m.payload.outcome)}</strong></p>` : '';
  const op = state.crew.find((o) => o.id === m.payload.opId);
  const rows = m.options.map((o) => {
    const [title, cost] = splitLabel(o.label);
    return { id: o.id, title, cost, tone: o.id === 'match' ? 'out' : 'in', line: o.id === 'match' ? 'They stay, on the new pay.' : 'They leave, and the buyout is paid to us.',
      go: `data-action="decide" data-id="${esc(m.id)}" data-option="${esc(o.id)}"`, disabled: o.id === 'go' && outNow(op), reason: OUT_NOW };
  });
  return choiceCard({ key: m.id, art: op ? portrait(op, { size: 150 }) : '', cap: op?.handle ?? '', sub: op ? `${op.role} · on ${money(op.wage)} a week` : '',
    when: `Answer by day ${m.payload.expiresDay}`, rows, foot: `Unanswered by day ${m.payload.expiresDay}, they go and the buyout is paid to us.` });
}

/** Watch it (ui/roofduel.js): right after the answer, or again from the message. Everything about it is already settled and saved. */
export function watchDuel(id) {
  const m = state.inbox.find((x) => x.id === id), six = teamDuelFor(state, m), result = { won: m?.payload?.duel?.won, text: m?.payload?.outcome };
  if (six) { playRoofDuel({ duel: six.duel, ops: six.ops, names: six.names, items: [...six.mine.map(weaponItemOf), null, null, null], crowd: six.crowd, result }).catch((e) => console.error(e)); return; }
  const d = duelFor(state, m); if (!d) return;
  playRoofDuel({ duel: d.duel, ops: [d.op, d.rival], names: [d.op.handle, d.card.name], items: [weaponItemOf(d.op), null], crowd: [d.ours, d.theirs], result: { won: d.duel.won, text: m.payload.outcome } })
    .catch((e) => console.error(e));
}

/**
 * Our runner and another tong's want to settle it on a roof (core/feuds.js): both faces, the odds and what each answer costs. Someone
 * out or hurt can't go yet: the row says why, and the message waits for them.
 */
/** One ability and its rule (data/feuds.js roof.rules). "chills" is underlined, and a tap opens a box saying what chilled and frozen do. */
export function roofRule(id, name) {
  const text = esc(feudFill(FEUD_TEXT.roof.rules[id], { name })), key = `roof|${name}`, open = V.skillTerm === key;
  const rule = id !== 'iceRounds' ? text : text.replace('chills', `<button class="term${open ? ' is-open' : ''}" data-action="skill-term" data-id="${esc(key)}" aria-expanded="${open}">chills</button>`);
  return `<li><strong>${esc(name)} · ${esc(pieceById(id).name)}</strong><br><span class="small">${rule}</span>${id === 'iceRounds' && open ? `<div class="tipcard" role="note"><strong>${esc(FEUD_TEXT.watch.chilled)}</strong><p class="small">${esc(FEUD_TEXT.roof.chilled)}</p></div>` : ''}</li>`;
}
/** What each of them can do up there, before the answer: theirs only once we know it (core/feuds.js roofRead). Nothing when neither has an ability and we know it. */
function roofAbilityNote(op, card) {
  const { ours, theirs } = roofRead(state, op, card), R = FEUD_TEXT.roof;
  if (!ours.length && theirs.known && !theirs.id) return '';
  const plain = (text, name) => `<li class="small muted">${esc(feudFill(text, { name }))}</li>`;
  const list = [...(ours.length ? ours.map((id) => roofRule(id, op.handle)) : [plain(R.none, op.handle)]), !theirs.known ? plain(R.unknown, card.name) : theirs.id ? roofRule(theirs.id, card.name) : plain(R.none, card.name)];
  return `<details class="citydetails" open><summary>${esc(R.title)}</summary><ul class="roofknow">${list.join('')}</ul><p class="small muted">${esc(R.foot)}</p></details>`;
}

function renderRooftop(m) {
  if (m.resolved) return `${m.payload.outcome ? `<p><strong>${crewLinks(m.payload.outcome)}</strong></p>` : ''}${duelFor(state, m) ? `<p><button class="btn" data-action="duel-watch" data-id="${esc(m.id)}">${esc(FEUD_TEXT.watch.again)}</button></p>` : ''}`;
  const p = state.feuds.pairs.find((x) => x.id === m.payload.pairId);
  const who = p && peopleOf(state, p);
  if (!who) return `<p><strong>${esc(FEUD_TEXT.gone)}</strong></p>`;
  const { op, card, tong } = who;
  const ready = readyFor(state, op);
  const n = Math.abs(FEUD.dropLoyalty);
  const vars = { runner: op.handle, rival: card.name, n, dinner: money(FEUD.dinner), day: m.payload.expiresDay };
  const go = (id) => `data-action="decide" data-id="${esc(m.id)}" data-option="${id}"`;
  const rows = [
    ...Object.entries({ go: ['go', 'goLine'], 'go:press': ['press', 'pressLine'], 'go:wait': ['wait', 'waitLine'] }).map(([id, [title, line]]) => ({
      id, title: feudFill(FEUD_TEXT[title], vars), cost: feudFill(FEUD_TEXT.odds, { n: oddsInTen(roofChance(state, op, card, GO[id])) }), tone: '', line: feudFill(FEUD_TEXT[line], vars), go: go(id), disabled: !ready.ok, reason: ready.reason })),
    { id: 'drop', title: FEUD_TEXT.drop, cost: feudFill(FEUD_TEXT.dropCost, vars), tone: 'risk', line: feudFill(FEUD_TEXT.dropLine, vars), go: go('drop') },
  ];
  return choiceCard({ key: m.id, art: `${portrait(op, { size: 124 })}${portrait(dossierOf(state, card), { size: 124 })}`, faces: true, cap: `${op.handle} and ${card.name}`, sub: tong?.name ?? '',
    when: `Answer by day ${m.payload.expiresDay}`, rows, foot: feudFill(FEUD_TEXT.foot, vars) }) + roofAbilityNote(op, card);
}

/** Who goes to a duel between tongs: the player's picks, or our three best fighters until they touch it. Only runners who can go today. */
const teamPicks = (m, fit) => (V.teamPick?.key === m.id ? V.teamPick.ids : fit.slice(0, FEUD.team.size).map((o) => o.id)).filter((id) => fit.some((o) => o.id === id));
/** A tap on one of ours: in or out, never more than three. */
export function pickForDuel(arg) {
  const [key, opId] = arg.split('|'), m = state.inbox.find((x) => x.id === key); if (!m) return;
  const ids = teamPicks(m, readyOnes(state)); V.teamPick = { key, ids: ids.includes(opId) ? ids.filter((x) => x !== opId) : ids.length < FEUD.team.size ? [...ids, opId] : ids };
}
/** Another tong asks for three against three (core/tongduel.js): their three, which of ours go, the odds each way, and what we know of all six. */
function renderTongDuel(m) {
  const X = FEUD_TEXT.team, R = FEUD_TEXT.roof, size = FEUD.team.size;
  if (m.resolved) return `${m.payload.outcome ? `<p><strong>${crewLinks(m.payload.outcome)}</strong></p>` : ''}${teamDuelFor(state, m) ? `<p><button class="btn" data-action="duel-watch" data-id="${esc(m.id)}">${esc(FEUD_TEXT.watch.again)}</button></p>` : ''}`;
  const cards = theirsOf(state, m); if (!cards) return `<p><strong>${esc(offText(state, m))}</strong></p>`;
  const fit = readyOnes(state), ids = teamPicks(m, fit), ops = ids.map((id) => fit.find((o) => o.id === id)), set = ops.length === size;
  const vars = { tong: tongOf(state, m).name, day: m.payload.expiresDay, dinner: money(FEUD.team.dinner) };
  const why = fit.length < size ? X.few : X.pickFirst, go = (id) => `data-action="decide" data-id="${esc(m.id)}" data-option="${esc(id)}"`;
  const rows = [...FEUD.team.calls.map((id) => ({ id, title: X[id], cost: set ? feudFill(FEUD_TEXT.odds, { n: oddsInTen(teamChance(state, m, ops, id)) }) : '', tone: '', line: X[`${id}Line`], go: go(`${id}@${ids.join(',')}`), disabled: !set, reason: why })),
    { id: 'no', title: X.no, cost: X.noCost, tone: 'in', line: feudFill(X.noLine, vars), go: go('no') }];
  const who = `<div class="duelpick"><p class="duelpick__head"><strong>${esc(X.pick)}</strong><span>${esc(feudFill(X.picked, { n: ops.length }))}</span></p><div class="duelpick__list">${fit.map((o) => { const on = ids.includes(o.id);
    return `<button class="duelpick__one ${on ? 'is-on' : ''}" data-action="duel-pick" data-id="${esc(m.id)}|${esc(o.id)}" aria-pressed="${on}" ${!on && set ? 'disabled' : ''}>${portrait(o, { size: 44 })}<span><strong>${esc(o.handle)}</strong><small>${esc(o.role)}</small></span></button>`; }).join('')}</div>${set && fit.length > size ? `<p class="muted small">${esc(X.full)}</p>` : ''}</div>`;
  const { ours, theirs } = teamRead(state, m, ops);
  const dark = theirs.filter((t) => !t.known).map((t) => t.name), known = [...ours.flatMap((o) => o.ids.map((id) => roofRule(id, o.name))), ...theirs.filter((t) => t.id).map((t) => roofRule(t.id, t.name)), ...(dark.length ? [`<li class="small muted">${esc(feudFill(X.unknown, { names: listed(dark) }))}</li>`] : [])];
  return who + choiceCard({ key: m.id, art: cards.map((c) => portrait(dossierOf(state, c), { size: 104 })).join(''), faces: true, cap: vars.tong, sub: listed(cards.map((c) => c.name)), when: `Answer by day ${vars.day}`, rows, foot: feudFill(X.foot, vars) })
    + `<details class="citydetails"><summary>${esc(X.rules)}</summary><ul class="roofknow">${X.rulesList.map((t) => `<li class="small">${esc(t)}</li>`).join('')}</ul></details>`
    + (known.length ? `<details class="citydetails" ${known.length <= 3 || V.skillTerm?.startsWith('roof|') ? 'open' : ''}><summary>${esc(R.title)}</summary><ul class="roofknow">${known.join('')}</ul></details>` : '');
}

/** A contact's place in a district (core/halls.js): the district's picture, and Open the hall (or why not yet). The offer stays on Tong › Halls. */
function renderHallOffer(m) {
  const d = m.payload.district;
  if (hallIn(state, d)) return '';
  const site = HALL_SITES[d];
  const can = canOpenHall(state, d);
  return choiceCard({ key: m.id, art: districtArt(d) ?? '', cap: site.place ?? districtName(d), sub: `${districtName(d)} · ${site.beds} beds`, when: 'No deadline',
    rows: [{ id: 'open', title: 'Open the hall', line: `Our runners can live in ${districtName(d)}.`, cost: `${money(site.deposit)} down · ${money(site.rent)} a week`, tone: 'out',
      go: `data-action="open-hall" data-id="${esc(d)}"`, goLabel: `Open the hall · ${money(site.deposit)}`, disabled: !can.ok, reason: can.ok ? '' : `${can.reason}.` }],
    foot: 'The offer stays open on Tong › Halls.' });
}

/** A fight call's three ways (a post that is hit, a journey's fight): watch it, let them fight it, or come home. */
function fightRows(m, give, watch = { title: 'Watch the fight', line: 'You see it live and call the moves.' }, alone = 'They fight on steady orders, and you get a report.') {
  const busy = !!state.activeMission;
  const go = (opt) => `data-action="decide" data-id="${esc(m.id)}" data-option="${opt}"`;
  return [
    { id: 'fight', ...watch, go: go('fight'), disabled: busy, reason: 'A job is on: finish it first.' },
    { id: 'auto', title: 'Let them fight it', line: alone, go: go('auto'), disabled: busy, reason: 'A job is on: finish it first.' },
    { id: 'give', title: give.title, line: give.line, cost: give.cost ?? '', tone: 'risk', go: go('give'), goLabel: give.label },
  ];
}

/**
 * A crew's call from a job out (core/away.js) as a picture card (2026-12-16): the crew's faces; a fight call offers Watch the fight
 * and Let them fight it, any other call Take the call. Today's cards keep callButtons.
 */
function renderCallIn(m) {
  const out = crewsOut(state).find((c) => c.jobId === m.payload?.jobId);
  const ops = (out?.crewIds ?? []).map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
  const id = esc(m.payload.jobId);
  const rows = isFightCall(m)
    ? [{ id: 'watch', title: 'Watch the fight', line: 'You see it live and give the orders.', go: `data-action="take-call" data-id="${id}"` },
      { id: 'let', title: 'Let them fight it', line: 'They fight on their orders, and you get a report.', go: `data-action="let-fight" data-id="${id}"` }]
    : [{ id: 'take', title: 'Take the call', line: 'You hear what came up and make the call.', go: `data-action="take-call" data-id="${id}"` }];
  return choiceCard({ key: m.id, art: faceArt(ops), faces: true, cap: out?.name ?? '', sub: out?.crew ?? '',
    when: isFightCall(m) ? 'Until you carry on' : 'They hold until we answer', rows });
}

/** A crew's open call for its own screen (ui/jobroad.js), or '' when they are not calling. */
export const jobCall = (jobId) => { const m = state.inbox.find((x) => x.kind === 'callin' && !x.resolved && x.payload?.jobId === jobId); return m ? renderCallIn(m) : ''; };

/** A long-serving runner asks to retire (core/retirement.js): stay one more season, or let them go. */
/**
 * A security post that is hit (core/contracts.js, 2026-11-21): who is there against how many, anyone free to send
 * (each with the round they would arrive), then watch the fight, let them fight it, or give it up.
 */
function renderContractCall(m) {
  if (m.resolved) return m.payload?.outcome ? `<p><strong>${esc(m.payload.outcome)}</strong></p>` : '';
  const c = contractsOf(state).active.find((x) => x.id === m.payload?.contractId);
  if (!c) return '';
  const ours = c.crewIds.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
  const help = m.payload.help ?? [];
  const them = m.payload.enemies ?? 3;
  const n = ours.length + help.length;
  const risk = n > them ? 'low' : n === them ? 'moderate' : n === them - 1 ? 'high' : 'extreme';
  const free = helpers(state, c);
  return `
      <div class="postcall">
        <h3 class="sheet__group">Send help <span>up to ${HELP.max}, anyone free</span></h3>
        ${free.length ? `<ul class="list postcall__list">${free.map(({ op, round }) => {
          const on = help.includes(op.id);
          const full = !on && help.length >= HELP.max;
          return `<li><button class="row pick ${on ? 'is-on' : ''}" data-action="post-help" data-id="${esc(m.id)}|${esc(op.id)}" aria-pressed="${on}" ${full ? 'disabled' : ''}>
            ${face(op, 'sm')}<span class="row__main"><strong>${esc(op.handle)}</strong> <span class="muted small">${esc(op.role)} · ${statLabel('combat')} ${op.stats.combat}</span></span>
            <span class="row__meta small">${on ? 'Sending · ' : ''}round ${round}</span></button></li>`;
        }).join('')}</ul><p class="muted small">Whoever goes is out today: no job for them. They go home after the fight.</p>` : '<p class="muted small">Nobody free to send.</p>'}
      </div>
      ${choiceCard({ key: m.id, art: faceArt([...ours, ...help.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean)]), faces: true,
        cap: andList(ours.map((o) => o.handle)), sub: `${ours.length + help.length} of ours against ${them} · ${riskWord(risk)} risk`, when: 'They wait for you',
        rows: fightRows(m, { title: 'Give it up', line: 'Everyone comes home unhurt, and we keep the pay so far.', cost: `Trust ${CONTRACT.trust.gaveUp}`, label: 'Give it up and come home' }),
        foot: 'In the fight, a crew on cautious or steady orders never loses anyone without asking you.' })}`;
}

/** The big fight's card for a journey's own screen (ui/journey.js), or '' when they are not waiting on one. */
export const journeyCall = (tripId) => { const m = state.inbox.find((x) => isJourneyCall(x) && x.payload?.expeditionId === tripId); return m ? renderExpeditionCall(m) : ''; };
/** A journey's big fight (core/expeditions.js): who can still fight against how many, the risk played ahead, what they carry; then watch, let them, or come home. */
function renderExpeditionCall(m) {
  if (m.resolved) return m.payload?.outcome ? `<p><strong>${esc(m.payload.outcome)}</strong></p>` : '';
  const e = expeditionById(state, m.payload?.expeditionId);
  const fight = e && nextFight(e);
  if (!fight) return '';
  const all = e.crewIds.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
  const ours = all.filter((o) => ['healthy', 'light'].includes(o.condition.injury));
  const out = all.filter((o) => !ours.includes(o));
  const hurt = ours.filter((o) => o.condition.injury === 'light');
  const carry = [e.haul.cash ? money(e.haul.cash) : '', e.haul.items.length ? `${e.haul.items.length} ${e.haul.items.length > 1 ? 'pieces' : 'piece'} of gear` : ''].filter(Boolean).join(' and ');
  const { risk } = fightRead(state, e, fight, edgeOf(state, e, fight), e.crewIds);
  const how = [hurt.length ? `${andList(hurt.map((o) => o.handle))} ${hurt.length > 1 ? 'are' : 'is'} lightly hurt.` : '', out.length ? `${andList(out.map((o) => o.handle))} ${out.length > 1 ? 'are' : 'is'} too badly hurt to fight.` : ''].filter(Boolean).join(' ');
  return choiceCard({ key: m.id, art: faceArt(ours), faces: true, cap: andList(ours.map((o) => o.handle)), sub: `${ours.length}${feelsAt(state, e, fight) === 'side' ? ' of yours and 2 neighbours' : ''} against ${m.payload.enemies} · ${riskWord(risk)} risk`,
    when: 'Until you carry on',
    rows: fightRows(m, { title: 'Come home', line: carry ? `They bring you the ${carry} they have picked up so far.` : 'They have not picked up anything to bring you yet.', cost: GOALS[e.goal].without, label: 'Bring them home' }, { title: 'Go in and watch', line: 'You see it on the map, and can change orders or pull back.' }, inMaze(e) || aboard(e) ? 'They fight without you, so you can watch but not step in.' : undefined),
    foot: `${how ? `${how} ` : ''}You only get the journey's reward if they win this fight.${carry ? ` If they are driven off, they also lose up to half of the ${carry} they are carrying.` : ''}` });
}

function renderRetirement(m) {
  if (m.resolved) return m.payload.outcome ? `<p><strong>${esc(m.payload.outcome)}</strong></p>` : '';
  if (state.day > m.payload.expiresDay) return '<p class="muted small">This has passed; they are staying on.</p>';
  const op = state.crew.find((o) => o.id === m.payload.opId);
  const LINE = { stay: 'One more season in the field.', go: 'They leave the crew for good.' };
  const rows = m.options.map((o) => {
    const [title, cost] = splitLabel(o.label);
    return { id: o.id, title, cost, tone: o.id === 'stay' ? 'out' : '', line: LINE[o.id] ?? `Out of the field, with a seat at the ${NAMES.backOffice}.`,
      go: `data-action="decide" data-id="${esc(m.id)}" data-option="${esc(o.id)}"`, disabled: o.id !== 'stay' && outNow(op), reason: OUT_NOW };
  });
  return choiceCard({ key: m.id, art: op ? portrait(op, { size: 150 }) : '', cap: op?.handle ?? '', sub: op ? `${op.role} · on ${money(op.wage)} a week` : '',
    when: `Answer by day ${m.payload.expiresDay}`, rows, foot: 'No answer within a week and they stay on at the current wage.' });
}

function renderBuildOffer(m) {
  const p = m.payload;
  if (m.resolved) return p.outcome ? `<p><strong>${esc(p.outcome)}</strong></p>` : '';
  const op = state.crew.find((o) => o.id === p.opId);
  const rows = m.options.map((o) => ({ id: o.id, title: o.label, line: o.id === 'later' ? 'Joss asks again in two weeks.' : pieceById(o.id)?.desc ?? '',
    go: `data-action="decide" data-id="${esc(m.id)}" data-option="${esc(o.id)}"` }));
  return choiceCard({ key: m.id, art: op ? portrait(op, { size: 150 }) : '', cap: op?.handle ?? '', sub: op?.role ?? '', when: 'No deadline', rows,
    foot: 'Each runner can choose one move and one payload; neither choice can be changed.' });
}

function renderSpecOffer(m) {
  const p = m.payload;
  if (m.resolved) return p.outcome ? `<p><strong>${esc(p.outcome)}</strong></p>` : '';
  const op = state.crew.find((o) => o.id === p.opId);
  const rows = m.options.map((o) => ({ id: o.id, title: SPECIALISATIONS[o.id]?.name ?? o.label, line: o.id === 'later' ? 'Joss asks again in two weeks.' : SPECIALISATIONS[o.id]?.desc ?? '',
    go: `data-action="decide" data-id="${esc(m.id)}" data-option="${esc(o.id)}"` }));
  return choiceCard({ key: m.id, art: op ? portrait(op, { size: 150 }) : '', cap: op?.handle ?? '', sub: op?.role ?? '', when: 'No deadline', rows,
    foot: 'One specialisation each, for good.' });
}

/** The police at a hall's door (core/raids.js): hold it, walk out the back, or pay where they take it. */
function renderRaidCall(m) {
  const raid = (state.raids ?? []).find((r) => r.id === m.payload.raidId);
  if (!raid) return '';
  if (m.resolved) return m.payload.outcome ? `<p><strong>${esc(m.payload.outcome)}</strong></p>` : '';
  const planned = raid.plan === 'hold' ? 'hold' : raid.plan === 'clear' ? 'withdraw' : null;
  const rows = raidChoices(state, raid).map((c) => {
    const [title, cost] = splitLabel(c.label);
    return { id: c.id, title: c.id === planned ? `${title} · your plan` : title, cost, tone: c.id === 'pay' ? 'out' : '', line: c.cost,
      go: `data-action="decide" data-id="${esc(m.id)}" data-option="${esc(c.id)}"`, disabled: c.disabled, reason: c.reason ? `${c.reason}. ${c.cost}` : '' };
  });
  return choiceCard({ key: m.id, art: districtArt(raid.district) ?? '', cap: hallLabel(raid.district).replace(/^the /, ''), sub: `${raidWho(raid)} · ${districtName(raid.district)}`,
    when: 'They need your call now', rows, start: planned });
}

/** A raid warning: what's coming, and where the police take money, the price to call it off. */
function renderRaidWarning(m) {
  const raid = (state.raids ?? []).find((r) => r.id === m.payload.raidId);
  const words = `<p class="body">${crewLinks(m.body)}</p>`; // the facts come first, then the words (a short screen shows the useful part, 2026-12-03)
  if (!raid || raid.done) return words + (raid?.outcome ? `<p class="muted small">It's over: ${esc({ paid: 'paid off', held: 'we held the hall', withdrew: 'we walked out' }[raid.outcome] ?? raid.outcome)}.</p>` : '');
  const price = raidPrice(state, raid);
  // Where they take money, the answer is a picture card (2026-12-16): the hall, and one row to pay them off before they come.
  const pay = canBuyOff(state, raid) && !raid.answer && !raid.called;
  return `
      ${pay ? '' : raidFacts(raid)}
      ${words}
      ${pay ? choiceCard({ key: m.id, art: districtArt(raid.district) ?? '', cap: hallLabel(raid.district).replace(/^the /, ''), sub: `${raidWho(raid)} · ${raidWhen(raid)}`,
        when: `They come ${raidWhen(raid)}`,
        rows: [{ id: 'pay', title: isGangRaid(raid) ? 'Settle' : 'Pay them off', cost: money(price), tone: 'out', line: 'Nobody will come.',
          go: `data-action="raid-pay" data-id="${esc(raid.id)}"`, disabled: state.cash < price, reason: 'Not enough cash.' }] }) : ''}
      <div class="stack">
        ${raid.answer === 'paid' ? `<p class="small"><strong>${isGangRaid(raid) ? 'Settled' : 'Paid off'} (${money(raid.paid)}).</strong> Nobody will come.</p>` : ''}
        <button class="btn rbtn" data-action="goto" data-id="city:map">See it on the City map</button>
      </div>
      <h3 class="rpages__head">Until then</h3>
      <ul class="rtodo">
        <li>Move people into or out of the hall on Tong › Halls. Moving takes the day.</li>
        <li>Keep crews home, or send them out.</li>
        <li>On the day, whoever is home can hold it.</li>
      </ul>`;
}

/** Fixer notice at high heat: pay to cool it, or let it ride (the next job's first crisis roll is −1). */
function renderHeatNotice(m) {
  const p = m.payload;
  if (m.resolved) return p.outcome ? `<p><strong>${esc(p.outcome)}</strong></p>` : '';
  const [pay] = heatChoices(state, m);
  const go = (id) => `data-action="decide" data-id="${esc(m.id)}" data-option="${id}"`;
  return choiceCard({ key: m.id, art: (p.district && districtArt(p.district)) || '', cap: p.district ? `Heat in ${districtName(p.district)}` : 'Heat',
    sub: `${p.district ? heatIn(state, p.district) : state.heat}/10 · cash ${money(state.cash)}`, when: 'Before the day moves on',
    rows: [
      { id: 'pay', title: 'Pay the fixer', cost: money(p.cost), tone: 'out', line: `The questions stop. Heat there −${p.cools}.`, go: go('pay'), disabled: pay.disabled, reason: 'Not enough cash.' },
      { id: 'ride', title: 'Let it ride', cost: `−${WATCHED_PENALTY} on the next job's first crisis roll`, tone: 'risk', line: `Costs nothing now. Your next job${p.district ? ` in ${districtName(p.district)}` : ''} is watched, but only that one.`, go: go('ride') },
    ], foot: 'Jobs stay open either way.' });
}
