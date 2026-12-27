// Today as the dispatcher (2026-11-28; DESIGN.md decision log, the owner's pick of the mockups on the design canvas, copies in
// docs/mockups/2026-11-28-dispatcher/). The desk's rules (ui/nav.js isDecision) drawn as the screen a crew dispatcher would use
// every day: one framed panel for what needs an answer (the urgent one first, as a card that says so in words and an icon, not
// colour alone), reports to read kept apart, the week as a plain row with today marked and amber only for real deadlines, and a
// feed that turns between The Word and the crews on the City map. The main button (ui/app.js renderContinue) is named for what it
// does: "Review decisions (n)" or "Advance to Thu"; the line under the day here says what that will do.
// Behind a device preference: Save › Look › Today picks the plain desk again (ui/app.js dispatchOn).

import { NAMES } from '../config/names.js';
import { jossIcon, portrait } from './art.js';
import { calendar } from '../core/time.js';
import { templateById, jobView } from '../core/jobs.js';
import { upcoming } from '../core/upcoming.js';
import { money } from '../core/money.js';
import { billDue } from '../core/week.js';
import { crewsOut } from '../core/away.js';
import { sideTasksOut } from '../core/sidetasks.js';
import { expeditionsOut } from '../core/expeditions.js';
import { outRows, jobRow, tripRow, sideRow } from './outrows.js';
import { SAFEHOUSE_DISTRICT } from '../data/districts.js';
import { activeRumour } from '../core/rumours.js';
import { wordLines } from './tongs.js';
import { backupBanner } from './app.js';
import { renderMessage, readerHead, callButtons, isFightCall, isJourneyCall } from './messages.js';
import { renderThreatLines, raidsNow } from './raidcards.js';
import { openRaids } from '../core/raids.js';
import { backroomWages } from '../core/backroom.js';
import { districtArt, districtBackdrop } from './districtArt.js';
import { cityMapSvg, cityMapPicture, FULL_VIEW } from './citymap.js';
import { mapDistricts } from './city.js';
import { newGearRow } from './gear.js';
import { esc, face, cityName, gearUi, andList } from './shared.js';
import { needsAnswer, freshReport, firstUrgent, isDecision } from './nav.js';
import { inboxView, renderOutLine, jossDay, answerLabel, callProgress, deskJobs, freeToday, shortFor, shortHandedLine, paidOutLine, wantYou } from './today.js';
import { state, V } from './view.js';

/** Days whose first thing is a real deadline (amber), or a raid (red); everything else on the row is plain. */
const WARN_ICON = '<svg class="dsp-urgent__icon" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path d="M12 3l10 18H2zM12 10v5M12 18v.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** The runners a report or a crew out is about: the crew first, the fallen from the memorial. */
const opsOf = (ids = []) => ids.map((id) => state.crew.find((o) => o.id === id) ?? state.memorial?.find((o) => o.id === id)).filter(Boolean);
const faces = (ops, size = 'sm') => (ops.length ? `<span class="dsp-faces">${ops.slice(0, 3).map((op) => face(op, size)).join('')}</span>` : '');

/** The status line: who is free, and the next bill when the cash won't cover it (the top bar has the cash, the week row the bill). */
function statusLine() {
  const bill = upcoming(state).find((i) => i.kind === 'bills');
  const crew = state.crew.filter((op) => !op.freelance);
  const free = freeToday().filter((op) => !op.freelance).length;
  const short = bill && state.cash < bill.total;
  return `<p class="dsp-status" aria-label="Status"><span>${free} of ${crew.length} runners free</span>${short ? ` <span class="is-short">Bills ${esc(calendar(bill.day).weekday)} ${money(bill.total)}, ${money(bill.total - state.cash)} short</span>` : ''}</p>`;
}

/** A message named for the caption: "the call from Submerged Cable", "the raid warning", or its subject in quotes. */
function whatItIs(m) {
  if (m.kind === 'callin') { const out = crewsOut(state).find((c) => c.jobId === m.payload?.jobId); return out ? `the call from ${out.name}` : 'the call'; }
  if (m.kind === 'raid-warning') return 'the raid warning';
  if (m.kind === 'hall-offer') return 'the hall offer';
  if (m.kind === 'renewal') return 'the contract talk';
  return `“${m.subject}”`;
}

/** What the main button will do, in a line (the button itself is Continue in the top bar, or the dock on a phone). */
export function dispatchCaption() {
  const answers = state.inbox.filter((m) => needsAnswer(state, m));
  if (answers.length) {
    const first = firstUrgent(answers) ?? answers[0];
    const next = answers.length === 2 ? answers.find((m) => m !== first) : null;
    return `Opens ${whatItIs(first)} first${next?.kind === 'raid-warning' ? ', then the raid' : answers.length > 1 ? ', then the next' : ''}.`;
  }
  // Nothing to answer: the button says "Advance to Sat" itself; only reports left unread are worth a line (owner, 2026-11-30:
  // "Ends Friday." said nothing the date doesn't).
  const unread = state.inbox.filter((m) => freshReport(state, m)).length;
  return unread ? `${unread} ${unread === 1 ? 'report stays' : 'reports stay'} unread.` : '';
}

/** The week as a plain row (owner, 2026-11-30, mockup B in docs/mockups/2026-11-30-today-header/): today marked, then only what
 *  costs you if ignored: a raid (red), the bills with their amount (amber; red when short; a tap shows wages and rent), a lead's
 *  last day by name, a new season, runners coming home (quiet; counted as people, whichever job they were on: #402). Jobs ending are left to the board and the feed, which tag them. */
const WEEK_KINDS = ['raid', 'bills', 'lead-last', 'season', 'report', 'back'];
function weekParts() {
  const items = upcoming(state).filter((i) => WEEK_KINDS.includes(i.kind));
  const bill = billDue(state);
  const short = state.cash < bill.total;
  const cells = Array.from({ length: 7 }, (_, k) => state.day + k).map((d) => {
    const today = d === state.day;
    const on = today ? [] : items.filter((i) => i.day === d).sort((a, b) => WEEK_KINDS.indexOf(a.kind) - WEEK_KINDS.indexOf(b.kind));
    const first = on[0];
    const back = on.flatMap((i) => (i.kind === 'report' ? i.names : i.kind === 'back' ? [i.name] : []));
    let tone = '';
    let word = ''; // today is the teal mark; the word went with the one-line bar (2026-12-10)
    if (first?.kind === 'raid') { tone = 'danger'; word = 'Raid'; }
    else if (first?.kind === 'bills') { tone = short ? 'danger' : 'warn'; word = `<span class="dsp-day__long">Bills </span>${esc(money(bill.total))}`; }
    else if (first?.kind === 'lead-last') { tone = 'warn'; word = `${esc(first.name ?? 'a lead')}<span class="dsp-day__long"> walks</span>`; }
    else if (first?.kind === 'season') { word = '<span class="dsp-day__long">New </span>season'; }
    else if (back.length) { tone = 'home'; word = back.length === 1 ? `${esc(back[0])}<span class="dsp-day__long"> returns</span>` : `${back.length}<span class="dsp-day__long"> runners</span> return`; }
    const mark = tone === 'warn' || tone === 'danger' ? '<span aria-hidden="true">◆ </span>' : '';
    const isBills = first?.kind === 'bills';
    const w = isBills
      ? `<button class="dsp-day__w dsp-day__bills" data-action="week-bills" aria-expanded="${V.billsOpen}" aria-label="Bills ${esc(calendar(d).weekday)}: ${esc(money(bill.total))}${short ? ', short' : ''}. Show wages and rent">${mark}${word}</button>${V.billsOpen ? billsPop(bill, short) : ''}`
      : `<span class="dsp-day__w">${mark}${word}</span>`;
    return `<li class="dsp-day ${today ? 'is-today' : ''} ${tone ? `is-${tone}` : ''}" ${today ? 'aria-current="date"' : ''}>
        <span class="dsp-day__d">${esc(calendar(d).weekday)} <span class="dsp-day__n">${d}</span></span>
        ${w}
      </li>`;
  }).join('');
  return { days: `<ol class="dsp-days" aria-label="The week">${cells}</ol>`, next: '' };
}

/** The bills cell opened: wages, the elders' pay if any, rent, the total, and whether the cash covers it. */
function billsPop(bill, short) {
  const elders = backroomWages(state);
  return `<div class="dsp-billpop" role="note">
      <p class="dsp-billpop__h">Sunday's bills</p>
      <p><span>Wages</span><span>${esc(money(bill.wages - elders))}</span></p>
      ${elders ? `<p><span>Elders</span><span>${esc(money(elders))}</span></p>` : ''}
      <p><span>Rent</span><span>${esc(money(bill.rent))}</span></p>
      <p class="dsp-billpop__sum"><span>Total</span><span>${esc(money(bill.total))}</span></p>
      <p class="dsp-billpop__note ${short ? 'is-short' : ''}">${short ? `${esc(money(bill.total - state.cash))} short.` : 'Covered by the cash on hand.'}</p>
    </div>`;
}

/** A fight call in a line for its card (2026-12-22): who against how many, and what happens if you don't answer. The full text is the message's. */
function fightLine(msg, out) {
  const n = (state.awayJobs ?? []).find((j) => j.mission.jobId === msg.payload.jobId)?.mission.battle?.enemies?.length;
  return out && n ? `${out.crew} against ${n === 1 ? 'one enemy' : `${n} enemies`}. If you carry on, they fight it on their own orders.` : msg.body;
}

/** The one that can't wait, as a card that says so: a call-in (Take the call on the card), a blocking choice, a raid warning;
 *  with none of those, a lead's last day from Joss's alerts. A crew's call has its district's picture behind it (U4 of
 *  docs/mockups/2026-12-18-redesign-leftovers/, owner 2026-12-18: a picture card that takes less room on a phone than the old
 *  one); its kicker leaves out the job's name, which the title already says, so it keeps to one line. */
function urgentCard(msg, alertList) {
  if (msg) {
    const call = msg.kind === 'callin' && msg.resolved === false && msg.payload?.jobId;
    const out = call ? crewsOut(state).find((c) => c.jobId === msg.payload.jobId) : null;
    // The picture fills the card and is cropped (an SVG keeps its whole 2:1 picture inside the box unless told to slice).
    const art = out ? districtBackdrop(out.district) : null;
    const kick = call ? (isFightCall(msg) ? 'Fight' : 'Call-in') : msg.kind === 'raid-warning' ? 'Raid warning' : isJourneyCall(msg) ? 'Fight' : 'Decision';
    return `<div class="dsp-urgent ${out ? 'dsp-urgent--art' : ''} ${call && isFightCall(msg) ? 'dsp-urgent--fight' : ''}">
        ${art ? `<span class="dsp-urgent__bg" aria-hidden="true">${art}</span>` : ''}
        ${out ? `<span class="dsp-urgent__face dsp-urgent__crew">${opsOf(out.crewIds).slice(0, 3).map((op) => portrait(op, { size: 40 })).join('')}${out.crewIds.length > 3 ? `<span class="dsp-urgent__plus">+${out.crewIds.length - 3}</span>` : ''}</span>` : ''}
        <div class="dsp-urgent__text">
          <p class="dsp-urgent__kick">${WARN_ICON}Urgent · ${esc(kick)}</p>
          <p class="dsp-urgent__title">${esc(msg.subject)}</p>
          ${call ? `${callProgress(msg)}${isFightCall(msg) ? `<p class="dsp-urgent__line">${esc(fightLine(msg, out))}</p>` : ''}` : msg.kind === 'raid-warning' ? raidsNow().map((r) => `<p class="dsp-urgent__line">${esc(r.status)}</p>`).join('')
    : msg.body ? `<p class="dsp-urgent__line">${esc(msg.body)}</p>` : ''}
        </div>
        <div class="dsp-urgent__go">
          ${call ? callButtons(msg, { read: true, key: true })
    : `<button class="btn" data-action="open-message" data-id="${esc(msg.id)}">${esc(answerLabel(msg))} ›</button>`}
        </div>
      </div>`;
  }
  const lead = alertList.find((a) => a.kind === 'lead-last');
  if (!lead) return '';
  const r = (state.recruits ?? []).find((x) => x.id === lead.id) ?? (state.recruits ?? []).find((x) => x.name === lead.name || x.handle === lead.name);
  return `<button class="dsp-urgent dsp-urgent--btn" ${r ? `data-action="open-recruit" data-id="${esc(r.id)}"` : 'data-action="nav" data-id="crew"'}>
      ${r ? `<span class="dsp-urgent__face dsp-urgent__face--frame">${face(r)}</span>` : ''}
      <span class="dsp-urgent__text">
        <span class="dsp-urgent__kick">${WARN_ICON}Urgent · Last day to sign</span>
        <span class="dsp-urgent__title">Sign ${esc(lead.name)}, ${esc(lead.role)}?</span>
        <span class="dsp-urgent__line">They walk tomorrow. Tap to see their page.</span>
      </span>
      <span class="dsp-urgent__more" aria-hidden="true">Answer ›</span>
    </button>`;
}

/** A decision as a row: what it is, what answering it means, the tap opens it. */
const decisionRow = (m) => `<li><button class="dsp-row ${m.id === V.openMessageId ? 'is-open' : ''}" data-action="open-message" data-id="${esc(m.id)}">
    <span class="dsp-row__text"><span class="dsp-row__title">${esc(m.subject)}</span><span class="dsp-row__sub">${esc(answerLabel(m))}</span></span>
    <span class="dsp-row__go" aria-hidden="true">›</span></button></li>`;

/** A report to read: the crew's faces, the job, how it went. */
function reportRow(m) {
  const back = m.back?.away ? m.back : null;
  const result = m.timeline?.result ?? 'completed';
  const STAMP = { completed: (p) => [`+ ${money(p)}`, 'good'], aborted: () => ['Walked away', ''], setback: (p) => [`✗ ${money(p)}`, 'bad'], loss: () => ['✕ Someone lost', 'bad'] };
  const [stamp, tone] = back ? (STAMP[result] ?? STAMP.completed)(back.pay) : ['', ''];
  const ops = back ? opsOf(back.crewIds) : [];
  const tpl = back ? templateById(back.templateId) : null;
  const title = tpl ? `${tpl.name} is back` : m.subject;
  const sub = ops.length ? `${andList(ops.map((o) => o.handle))}${tpl?.district ? ` · ${cityName(tpl.district)}` : ''}` : (tpl?.district ? cityName(tpl.district) : 'Report');
  return `<li><button class="dsp-row dsp-row--report ${m.id === V.openMessageId ? 'is-open' : ''}" data-action="open-message" data-id="${esc(m.id)}">
      ${faces(ops)}
      <span class="dsp-row__text"><span class="dsp-row__title">${esc(title)}</span><span class="dsp-row__sub">${esc(sub)}</span></span>
      ${stamp ? `<span class="dsp-row__stamp ${tone ? `is-${tone}` : ''}">${esc(stamp)}</span>` : ''}
      <span class="dsp-row__go" aria-hidden="true">›</span></button></li>`;
}

/**
 * Needs you, in the red frame, most pressing first (owner, 2026-12-22, A of docs/mockups/2026-12-22-today-priority/): Joss's line, the
 * urgent card, the raids coming, the alerts that aren't messages, decisions, then loot as one row. Reports sit under the frame: they
 * are for reading, not answering. The frame is red only while something waits (an answer, a raid with no plan, money short); else the
 * card is plain and its title says so (B, docs/mockups/2026-12-22-today-tong/).
 */
function needsPanel(answers, reports, notes, alertList, line, opener, mood) {
  const urgent = firstUrgent(answers);
  const raidCard = urgent?.kind === 'raid-warning'; // the raid is the urgent card; else each raid has its line, never a decision row as well
  const rest = answers.filter((m) => m !== urgent && (raidCard || m.kind !== 'raid-warning'));
  const leadUrgent = !urgent && alertList.some((a) => a.kind === 'lead-last');
  const count = answers.length + (leadUrgent ? 1 : 0);
  const gear = newGearRow(gearUi, state);
  const paidOut = paidOutLine();
  const noteRows = notes.filter((a) => !(leadUrgent && a.kind === 'lead-last')).map((a) => {
    const [text, action, id] = line(a) ?? [];
    return text ? `<li><button class="alert alert--${a.tone}" data-action="${action}" data-id="${esc(id)}">${esc(text)} <span aria-hidden="true">›</span></button></li>` : '';
  }).join('');
  // What waits: the answers, a raid with no plan whose warning is already read, and money short. Joss's count and the frame agree.
  const raids = answers.some((m) => m.kind === 'raid-warning') ? 0 : openRaids(state).filter((r) => !r.called && !r.plan && r.answer !== 'paid').length;
  const waits = count + raids + notes.filter((a) => a.tone === 'danger').length;
  const calm = !waits;
  const title = !calm ? 'Needs you' : noteRows ? 'Nothing urgent' : 'All quiet';
  return `<section class="dsp-needs ${calm ? 'is-calm' : ''}" aria-label="${title}">
      <span class="dsp-frame__tab dsp-frame__tab--a" aria-hidden="true"></span><span class="dsp-frame__tab dsp-frame__tab--b" aria-hidden="true"></span>
      <span class="dsp-frame__side" aria-hidden="true"></span><span class="dsp-frame__hazard" aria-hidden="true"></span>
      <div class="dsp-frame"><div class="dsp-frame__in"><div class="dsp-frame__line"><div class="dsp-frame__card">
        <div class="dsp-needs__head">
          <h1 class="dsp-needs__h">${title}</h1>
          <p class="dsp-needs__joss"><span class="dsp-needs__face">${jossIcon({ mood, size: 26 })}</span><span><span class="muted">${esc(NAMES.partner)}:</span> ${esc(opener)} ${esc(wantYou(waits))}</span></p>
        </div>
        ${urgentCard(urgent, alertList)}
        ${renderThreatLines({ except: raidCard })}
        ${noteRows ? `<ul class="alerts">${noteRows}</ul>` : ''}
        ${rest.length ? `<h2 class="dsp-h">Decisions <span class="dsp-h__n">${rest.length} to answer</span></h2><ul class="dsp-rows">${rest.map(decisionRow).join('')}</ul>` : ''}
        ${gear}${paidOut}
        ${calm && !noteRows && !gear && !paidOut ? '<p class="muted dsp-clear">All answered. Nothing is waiting on you today.</p>' : ''}
      </div></div></div></div>
    </section>
    ${reports.length ? `<section class="dsp-reports" aria-label="Reports"><h2 class="dsp-h">Reports <span class="dsp-h__n">${reports.length} unread</span></h2><ul class="dsp-rows">${reports.map(reportRow).join('')}</ul></section>` : ''}`;
}

// --- The feed: The Word, the crews out on the map, where today's crews went ------------------------------------------------

/** The map drawing for the feed, without City's taps (the feed is a glance; "Open the map" goes to City). */
const feedMap = (districts, names = false) => cityMapPicture(districts) + cityMapSvg(districts, esc, { portrait, view: FULL_VIEW, pxPerUnit: 1.2, names })
  .replace(/ (data-action|data-id|tabindex|role|aria-pressed)="[^"]*"/g, '').replace('class="citymap ', 'class="citymap citymap--feed ');

function feedSlides() {
  const slides = [];
  const word = wordLines(state);
  const key = activeRumour(state)?.district ?? SAFEHOUSE_DISTRICT;
  if (word.length) {
    slides.push({ title: `The Word · ${cityName(key)}`, html: `<div class="dfeed__art">${districtArt(key) ?? ''}</div><p class="dfeed__word">${esc(word[0])}</p>` });
  }
  const board = boardSlide();
  if (board) slides.push(board);
  const out = outSlide();
  if (out) slides.push(out);
  // A job whose report still waits under Needs you is not shown here too; once read, it moves here (2026-12-22).
  const back = state.inbox.filter((m) => m.type === 'report' && m.back?.away && m.day === state.day && !freshReport(state, m));
  if (back.length) {
    const districts = mapDistricts(null).map((x) => ({ ...x, crews: [] }));
    for (const m of back) {
      const tpl = templateById(m.back.templateId);
      const d = districts.find((x) => x.key === tpl?.district);
      const ops = opsOf(m.back.crewIds);
      const res = m.timeline?.result ?? 'completed';
      // Where they worked, with no trip drawn (from: the district itself); the ring says how it went.
      if (d && ops.length) d.crews.push({ ops, call: false, side: false, from: d.key, under: true, tone: res === 'completed' ? 'good' : res === 'aborted' ? '' : 'bad' });
    }
    const rows = back.map((m) => {
      const tpl = templateById(m.back.templateId);
      const r = m.timeline?.result ?? 'completed';
      return `<li>${faces(opsOf(m.back.crewIds))}<span class="dsp-row__text"><span class="dsp-row__title">${esc(tpl?.name ?? 'Job')}</span><span class="dsp-row__sub">${esc(tpl?.district ? cityName(tpl.district) : '')}</span></span><span class="dfeed__when ${r === 'loss' || r === 'setback' ? 'is-bad' : r === 'completed' ? 'is-good' : ''}">${esc(r === 'loss' ? '✕ Lost' : r === 'aborted' ? 'Walked away' : r === 'setback' ? 'Setback' : `+ ${money(m.back.pay)}`)}</span></li>`;
    }).slice(0, 4).join('');
    slides.push({ title: 'Where they went today', html: `<div class="dfeed__mapwrap"><div class="dfeed__map">${feedMap(districts, true)}</div><ul class="dfeed__list">${rows}</ul></div>` });
  }
  return slides;
}

/** The feed: one slide at a time; it turns every 8 seconds (mountFeed), a dot picks one and holds it, ❚❚ pauses. */
function feed() {
  const slides = feedSlides();
  if (!slides.length) return '';
  // A crew calling: the feed opens on Out now (once; a dot or the timer moves it on from there).
  if (V.feedSlide == null) { const c = slides.findIndex((x) => x.calling); if (c >= 0) V.feedSlide = c; }
  const on = (V.feedSlide ?? 0) % slides.length;
  const dots = slides.length > 1 ? `${slides.map((s, i) => `<button class="dfeed__dot ${i === on ? 'is-on' : ''}" data-action="feed-go" data-id="${i}" aria-label="Show ${esc(s.title)}" aria-current="${i === on}"><span></span></button>`).join('')}
      <button class="dfeed__pause" data-action="feed-pause" aria-label="${V.feedPaused ? 'Play the feed' : 'Pause the feed'}">${V.feedPaused ? '▶' : '❚❚'}</button>` : '';
  return `<section class="dfeed" aria-label="The feed" data-slides="${slides.length}">
      <div class="dfeed__head">${slides.map((s, i) => `<p class="dfeed__title ${i === on ? 'is-on' : ''}">${esc(s.title)}</p>`).join('')}<span class="dfeed__ctl">${dots}</span></div>
      <div class="dfeed__slides">${slides.length > 1 ? '<span class="dfeed__timer" aria-hidden="true"></span>' : ''}${slides.map((s, i) => `<div class="dfeed__slide ${i === on ? 'is-on' : ''}" ${i === on ? '' : 'hidden'}>${s.html}${s.open ?? MAP_LINK}</div>`).join('')}</div>
    </section>`;
}

let feedTimer = null;
/** Turn the feed's slides every 8 seconds without redrawing the page (classes only), with the radar sweep and the timer line. Stops while paused, while a message is
 *  open (there is no feed then), and for anyone who asks the device for less motion. Called after every render (ui/app.js). */
/** The open message's box fits the window from where it starts (owner, 2026-11-30: a report scrolls inside its card, not the
 *  page). CSS caps it at the window under the sticky top; this lowers the cap by whatever sits above it (a banner, the header
 *  line), measured at the top of the page, so on a short Today the page itself never scrolls. A no-op elsewhere. */
export function fitReader(rootEl) {
  const box = rootEl?.querySelector?.('.dispatch .dsp-reader');
  if (!box || typeof window === 'undefined') return;
  const top = box.getBoundingClientRect().top + (window.scrollY ?? 0);
  // Only when that still leaves most of the window: on a short screen (a phone on its side) the page scrolls first and the box
  // sticks under the top bar, at the full height left there.
  const fits = window.innerHeight - top >= window.innerHeight * 0.6;
  box.style.setProperty('--reader-top', `${fits ? Math.max(84, Math.round(top)) : 84}px`);
}

export function mountFeed(rootEl) {
  if (feedTimer) clearInterval(feedTimer);
  feedTimer = null;
  const el = rootEl?.querySelector?.('.dfeed');
  const n = Number(el?.dataset.slides ?? 0);
  if (!el || n < 2 || V.feedPaused) return;
  if (el.querySelector('.dfeed__slide.is-on .outrow.is-open')) return; // a crew's row open in the feed holds it (2026-12-06)
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const timer = el.querySelector('.dfeed__timer');
  const runTimer = () => { if (!timer) return; timer.classList.remove('is-run'); void timer.offsetWidth; timer.classList.add('is-run'); }; // restart the fill
  runTimer();
  feedTimer = setInterval(() => {
    if (!el.isConnected) { clearInterval(feedTimer); feedTimer = null; return; }
    if (globalThis.document?.hidden) return;
    const from = V.feedSlide ?? 0;
    V.feedSlide = (from + 1) % n;
    // The radar sweep (2026-11-29): the slide leaving stays in view under the one arriving, which is drawn left to right
    // behind a teal line; both lose their marks when the sweep ends.
    el.querySelectorAll('.dfeed__slide').forEach((s, i) => {
      s.classList.toggle('is-on', i === V.feedSlide); s.hidden = i !== V.feedSlide;
      s.classList.toggle('is-arriving', i === V.feedSlide); s.classList.toggle('is-leaving', i === from);
    });
    setTimeout(() => el.querySelectorAll('.is-arriving, .is-leaving').forEach((s) => s.classList.remove('is-arriving', 'is-leaving')), 700);
    runTimer();
    el.querySelectorAll('.dfeed__title').forEach((s, i) => s.classList.toggle('is-on', i === V.feedSlide));
    el.querySelectorAll('.dfeed__dot').forEach((s, i) => { s.classList.toggle('is-on', i === V.feedSlide); s.setAttribute('aria-current', String(i === V.feedSlide)); });
  }, 8000);
  feedTimer?.unref?.(); // never keeps a test run alive
}

const MAP_LINK = '<button class="dfeed__open linkbtn" data-action="goto" data-id="city:map">Open the map ›</button>';

/**
 * On the board, as a slide in the feed (owner, 2026-11-28: "make the on the board part of that rotation ... it can even look like a
 * digital cyberpunk board"): a departure board of the jobs new today or ending soon, each a tap to plan. The pay in amber digits, a
 * status tag in words (new, last day, ends tomorrow, wants N), scanlines over it; All jobs is the slide's link.
 */
function boardSlide() {
  if (!state.jobs.length) return null;
  const { shown } = deskJobs();
  const jobs = [...shown, ...state.jobs.filter((j) => !shown.includes(j)).sort((a, b) => a.expiresDay - b.expiresDay)].slice(0, 4); // new or ending first, then the rest
  const more = state.jobs.length - jobs.length;
  const free = freeToday().length;
  const rows = jobs.map((j) => {
    const tpl = templateById(j.templateId);
    const short = shortFor(j, free);
    const tag = j.expiresDay <= state.day ? ['Last day', 'warn'] : j.expiresDay === state.day + 1 ? ['Ends tomorrow', 'warn'] : short ? [`Needs ${tpl?.crewSize}`, 'dim'] : j.offeredDay === state.day ? ['New', 'new'] : ['Open', 'dim'];
    return `<li><button class="dboard__row ${short ? 'is-short' : ''}" data-action="open-job" data-id="${esc(j.id)}">
        <span class="dboard__name">${esc(jobView(state, j).title)}</span>
        <span class="dboard__where">${esc(tpl?.district ? cityName(tpl.district) : '')}</span>
        <span class="dboard__tag dboard__tag--${tag[1]}">${esc(tag[0])}</span>
        <span class="dboard__pay">${money(jobView(state, j).pay)}</span>
      </button></li>`;
  }).join('');
  return {
    title: 'On the board',
    html: `<div class="dboard"><div class="dboard__grid"><div class="dboard__head"><span>Job</span><span>Where</span><span>Status</span><span>Pay</span></div><ul class="dboard__rows">${rows}</ul></div>${shortHandedLine(jobs)}</div>`,
    open: `<button class="dfeed__open linkbtn" data-action="goto" data-id="jobs:board">${more > 0 ? `${more} more on the board · ` : ''}All jobs ›</button>`,
  };
}

/** The Updates filters (2026-11-30): each chip and the message types it holds; a type not listed shows under All only. Unread is
 *  not a chip but a toggle beside them that works with any chip (owner, 2026-12-09: "it can be a toggle"; `V.newsUnread`). */
const NEWS_FILTERS = [['all', 'All', null], ['crew', 'Crew', ['crew', 'scout']], ['street', 'Street', ['rumour', 'warning']], ['money', 'Money', ['finance']], ['jobs', 'Jobs', ['job', 'report']]];
/** A message's first sentence, for the line under its title. */
const firstLine = (m) => String(m.body ?? '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s/)[0];

/** Talk about a job (core/rumours.js reactToJob) whose report is still waiting on this screen: the report says it, so Updates holds it back until then. */
function talkOfReport(m) {
  return m.type === 'rumour' && String(m.id).startsWith('talk-')
    && state.inbox.some((r) => r.day === m.day && r.back?.away && freshReport(state, r) && m.body.includes(templateById(r.back.templateId)?.name));
}

/**
 * Updates: every message that isn't a decision or a report to read, newest first, as a plain list (no answer needed). Each row a
 * coloured tag, the title and its first line (owner, 2026-11-30: "is the information getting across"). All news turns the side
 * column into the whole list (Back, filter chips, the day on each row, a box that scrolls on its own) in place of the feed.
 */
function updatesList() {
  const news = state.inbox.filter((m) => !isDecision(state, m));
  const all = V.deskAllNews;
  const filter = V.newsFilter ?? 'all';
  const types = all ? NEWS_FILTERS.find(([id]) => id === filter)?.[2] : null;
  const unread = news.filter((m) => !m.read).length;
  const onlyUnread = all && V.newsUnread;
  const shown = (m) => (!types || types.includes(m.type)) && (!onlyUnread || !m.read);
  const keep = all ? news.filter(shown) : news.filter((m) => m.day >= state.day - 2 && !talkOfReport(m)).slice(0, 8);
  const more = news.length > keep.length || news.length > 3; // wide screens show only three or four rows, so the button stays while any are tucked away
  const row = (m) => `<li><button class="dsp-row dsp-row--news ${m.read ? '' : 'is-new'}" data-action="open-message" data-id="${esc(m.id)}">
        <span class="dsp-row__tag dsp-tag--${esc(m.type ?? '')}">${esc(m.type ?? '')}</span>${m.read ? '' : '<span class="sr-only">Unread: </span>'}<span class="dsp-row__title">${esc(m.subject)}</span>${all ? `<span class="dsp-row__day">Day ${m.day}</span>` : ''}${firstLine(m) ? `<span class="dsp-row__prev">${esc(firstLine(m))}</span>` : ''}</button></li>`;
  // Drawn twice, CSS showing one: at the heading's end on a wide screen, at the chip row's end on a phone (owner, 2026-12-09).
  const toggle = (where) => (all ? `<button class="dsp-toggle dsp-toggle--${where} ${onlyUnread ? 'is-on' : ''}" role="switch" aria-checked="${!!onlyUnread}" data-action="news-unread"><span class="dsp-toggle__track" aria-hidden="true"></span>Unread only <span class="dsp-toggle__n">${unread}</span></button>` : '');
  const chips = all ? `<div class="dsp-chips" role="group" aria-label="Show">${NEWS_FILTERS.map(([id, label]) => `<button class="dsp-chip ${filter === id ? 'is-on' : ''}" data-action="news-filter" data-id="${id}" aria-pressed="${filter === id}">${label}</button>`).join('')}${toggle('chips')}</div>` : '';
  return `<section class="dsp-list dsp-list--grow ${all ? 'is-all' : ''}" aria-label="Updates">
      <h2 class="dsp-h">${all ? '<button class="dsp-back linkbtn" data-action="desk-news-all">‹ Back</button>' : ''}Updates <span class="dsp-h__n">${all ? `${keep.length} of ${news.length}` : 'Crew, street and board news'}</span>${toggle('head')}</h2>
      ${chips}
      ${keep.length ? `<ul class="dsp-rows ${all ? 'scrollbox' : ''}">${keep.map(row).join('')}</ul>` : `<p class="muted small">${!all ? 'Nothing yet.' : onlyUnread ? 'All read. Nothing new waiting.' : 'Nothing of this kind.'}</p>`}
      ${more || all ? `<button class="btn btn--ghost btn--block" data-action="desk-news-all" aria-expanded="${all}">${all ? 'Only the latest' : `All news (${news.length}${unread ? `, ${unread} unread` : ''})`}</button>` : ''}
    </section>`;
}

/**
 * Out now, as a slide in the feed (owner, 2026-12-06: "cant this sit inside the second screenshot ... or another tab of that"):
 * the city map with the crews on it, and beside it City's Out now rows (ui/outrows.js; tap one to open it in place, a call is the
 * row's small link), calls first. Was its own panel at the top of the side column (2026-12-05), which pushed Updates below the
 * first screen. The feed stops turning while a row is open (mountFeed) and opens on this slide while a crew is calling (feed).
 */
function outSlide() {
  const rows = [...crewsOut(state).map(jobRow), ...expeditionsOut(state).map(tripRow), ...sideTasksOut(state).map(sideRow)];
  if (!rows.length) return null;
  const calling = rows.filter((r) => r.waiting).length;
  return {
    title: `Out now · ${rows.length} out${calling ? ` · ${calling} calling` : ''}`,
    calling: calling > 0,
    html: `<div class="dfeed__mapwrap"><div class="dfeed__map">${feedMap(mapDistricts(null))}</div><div class="dfeed__out dsp-out">${outRows(rows)}</div></div>`,
    open: '<button class="dfeed__open linkbtn" data-action="goto" data-id="city:map">On the map ›</button>',
  };
}

/** Today as the dispatcher. */
export function renderDispatch() {
  const { open, shown } = inboxView();
  const { list, line, opener, face: mood } = jossDay();
  const answers = state.inbox.filter((m) => needsAnswer(state, m));
  const reports = state.inbox.filter((m) => freshReport(state, m));
  const notes = list.filter((a) => !['decision', 'crew-out', 'job-last', 'jobs-last'].includes(a.kind));
  const at = open ? shown.indexOf(open) : -1;
  const reader = open ? `
      <section class="panel jx-panel inbox__detail dsp-reader">
        ${readerHead(open, `
          <button class="reader__btn" data-action="msg-step" data-id="-1" aria-label="Newer message" ${at <= 0 ? 'disabled' : ''}>‹</button>
          <button class="reader__btn" data-action="msg-step" data-id="1" aria-label="Older message" ${at < 0 || at >= shown.length - 1 ? 'disabled' : ''}>›</button>
          <button class="reader__btn" data-action="msg-close" aria-label="Close message">✕</button>`)}
        <div class="reader__body" data-msg="${esc(open.id)}">${renderMessage(open)}</div>
      </section>` : '';
  // Updates sit under Needs you on a wide screen and last on a phone; with nothing for the side column, they take it.
  const side = open || V.deskAllNews ? '' : `${renderOutLine({ crews: false })}${feed()}`;
  const news = !!side.trim();
  return `
    ${backupBanner()}
    <div class="dispatch ${open ? 'has-open' : ''}">
      <section class="dsp-sky" aria-label="This week">
        <span class="dsp-sky__art" aria-hidden="true">${districtBackdrop(SAFEHOUSE_DISTRICT) ?? ''}</span>
        <header class="dsp-head">
          <p class="dsp-sky__place">${esc(cityName(SAFEHOUSE_DISTRICT))}</p>
          ${statusLine()}
          <p class="dsp-head__caption" id="dispatch-caption">${esc(dispatchCaption())}</p>
        </header>
        <div class="dsp-week">${weekParts().days}</div>
      </section>
      <div class="dispatch__grid ${news ? 'has-news' : ''}">
        <div class="dispatch__main">${needsPanel(answers, reports, notes, list, line, opener, mood)}</div>
        <div class="dispatch__side">${open ? reader : V.deskAllNews ? updatesList() : `${side}${news ? '' : updatesList()}`}</div>
        ${news ? `<div class="dispatch__news">${updatesList()}</div>` : ''}
      </div>
    </div>`;
}
