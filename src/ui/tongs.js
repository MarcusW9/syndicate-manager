// The other tongs on screen (C1b; DESIGN.md 2026-11-08 "No league"): City › Tongs, a tong's page, a name's
// page (Overview · Deal · Career) and Names on the street, plus The Word's lines for Monday's briefing. Recruiting a name
// (scouting, what it would take, Sign) is the Deal tab of a name's page, the same page in City and Crew › Leads (namePage, 2026-12-16; leadNames). Reads `rivalView`
// only: word keys in, wording from data/rivals.js out. No numbers, no order beyond tier.
import { keyBtn } from './keybtn.js';
import { rivalView } from '../core/rivals.js';
import { bookView, bookEntry } from '../core/book.js';
import { scoutRank } from '../core/dossier.js';
import { ownRank } from '../core/rank.js';
import { RANK_KEY } from '../data/rank.js';
import { V } from './view.js';
import { subTabs } from './shared.js';
import { readFor, approachFor, findCard, scoutLevel, scoutProgress, persuasion, persuasionHelps } from '../core/dossier.js';
import { availability } from '../core/crew.js';
import { dossierOf } from '../core/dossier.js';
import { feudsOf, rivalKnows } from '../core/feuds.js';
import { pieceById } from '../core/builds.js';
import { FEUD_TEXT } from '../data/feuds.js';
import { portrait } from './art.js';
import { traitArt } from './traitart.js';
import { TRAITS } from '../data/traits.js';
import { money } from '../core/money.js';
import { TONG_RANKS } from '../data/tong.js';
import { NAMES } from '../config/names.js';
import { tongNameOf } from '../core/tongname.js';
import { seal, assignSeals, sealLetters, SEAL_COLOUR } from './seal.js';
import { greatHallScene } from './greatHallArt.js';
import { pyramidBlock, openTongIds } from './pyramid.js';
import { tongPlace, ordinal, divName } from '../core/pyramid.js';
import { PYRAMID_TEXT } from '../data/pyramid.js';
import { INTAKE_TEXT } from '../data/intake.js';
import { originLine } from '../core/intake.js';
import { HEAD_DEAL, PERSUADE_TEXT, BOOK_TEXT, SCREEN_TEXT, HABITS, HABIT_NOTE, RATING_WORDS, FAME_LINE, STYLE_TEXT, ELDER_LINE, POTENTIAL_TEXT, SCOUT_LEVEL_TEXT, SIGN_REASON, HOUSE_STATE, HOUSE_UNKNOWN, HOUSE_READ_TEXT, READ_AGE, OTHERS_LINE, QUIET_LINE, UNSETTLED_LINE, LOOKING, GREAT_HALL, SLATE_MARK, CHANGED_LINE, WATCH_TEXT, fill, wordLine } from '../data/rivals.js';
import { statLabel, statShort, STAT_INFO, STAT_GROUPS, STAT_LINE, judgementWord } from '../data/stats.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const tierName = (id) => TONG_RANKS.find((r) => r.id === id)?.name ?? id;
const inText = (d) => NAMES.districtsInText?.[d] ?? NAMES.districts?.[d] ?? d ?? '';
const place = (d) => NAMES.districts?.[d] ?? d ?? '';

/** A view entry as a line of talk: district and tier ids turned into words first. */
export function wordText(entry) {
  return wordLine({ ...entry, home: inText(entry.home), tier: tierName(entry.tier ?? '').toLowerCase(), division: entry.division ? String(NAMES.divisions?.[entry.division] ?? entry.division).replace(/^The /, 'the ') : '' });
}

/** The Word as plain lines of talk (the desk's ticker, 2026-11-24). */
export const wordLines = (state) => rivalView(state).word.map(wordText).filter(Boolean);

/** The Word for Monday's briefing: up to three lines of talk. '' when there's none. */
export function renderWord(state) {
  const lines = wordLines(state);
  if (!lines.length) return '';
  return `<div class="theword" aria-label="The Word"><p class="theword__title">The Word</p>${lines.map((l) => `<p class="theword__line">${esc(l)}</p>`).join('')}</div>`;
}

/** People who left us for another tong or for the street (C4.3): name, where they are now, a fame word. Never a rating. '' when nobody has. */
export function renderGoneElsewhere(state) {
  const gone = rivalView(state).gone;
  if (!gone.length) return '';
  return `<h2>Gone elsewhere</h2>
    <ul class="list list--plain streetnames" aria-label="Gone elsewhere">${gone.map((n) => {
      const inner = `
        <span class="streetname__face">${faceOfCard(state, n.id, 32)}</span>
        <span class="streetname__who"><strong>${esc(n.name)}</strong></span>
        <span class="small muted">${esc([n.role, FAME_LINE[n.fame], n.tong ?? 'between tongs'].filter(Boolean).join(' · '))}</span>`;
      return `<li class="streetname">${n.id ? `<button class="streetname__btn" data-action="tong-name" data-id="${esc(n.id)}" aria-label="${esc(n.name)}">${inner}</button>` : inner}</li>`;
    }).join('')}</ul>`;
}

const moveMark = (move, by) => (move === 'up' ? ['▲' + by, 'up'] : move === 'down' ? ['▼' + by, 'down'] : move === 'new' ? ['NEW', 'new'] : move === 'returns' ? ['BACK', 'new'] : ['–', 'same']);
const firstName = (name) => String(name).split(' ')[0];
const cap = (w) => String(w ?? '').replace(/^./, (c) => c.toUpperCase());
/** City's instrument look (2026-12-04): a panel head with Back, a monospace label and a note on the right; a readout. */
const panelHead = (back, label, right = '', light = '') => `<div class="jx-ph">${back ? `<button class="cx-back" data-action="back">‹ ${esc(back)}</button>` : ''}<p class="jx-ph__t">${light ? `<i class="jx-light" style="background:${light}" aria-hidden="true"></i>` : ''}${label}</p>${right ? `<span class="jx-ph__r">${right}</span>` : ''}</div>`;
const readout = (label, value) => `<div class="cx-read"><span class="cx-read__l">${esc(label)}</span><span class="cx-read__v">${value}</span></div>`;
/** One row of the Anchor's list (2026-12-13, mockup round 21): the rank, the face (the grade beside it, a dash if not scouted), name, seal, role and tong, our read's mark, the move. */
function rankRow(state, n) {
  const sealOf = n.yours ? seal({ ours: true, name: tongNameOf(state) }, 18) : n.free ? seal('free', 18) : n.tong ? seal({ name: n.tong, style: n.style }, 18) : '';
  const [mark, cls] = moveMark(n.move, n.by);
  const moveWord = fill(BOOK_TEXT.moves[n.move] ?? '', { by: n.by });
  const face = n.yours ? faceOfOurs(state, n.name, 44) : n.id ? faceOfCard(state, n.id, 44, { dash: true }) : '';
  const op = n.yours ? state.crew.find((o) => o.id === n.opId) : null;
  const name = op ? `${esc(op.name)} <q>"${esc(op.handle)}"</q>` : esc(n.name);
  const where = n.yours ? 'our tong' : n.tong ?? (n.free ? 'between tongs' : '');
  const body = `<span class="rrow__n">${n.rank}</span>${face}<span class="rrow__m"><span class="rrow__name">${name}</span><span class="rrow__sub">${sealOf}<span>${esc([n.role, where].filter(Boolean).join(' · '))}</span></span>${n.mark ? `<span class="rrow__tag rrow__tag--${esc(n.mark)}">${esc(SLATE_MARK[n.mark])}</span>` : ''}</span><span class="rrow__mv rrow__mv--${cls}" aria-hidden="true">${esc(mark)}</span>`;
  const label = `Number ${n.rank}, ${n.name}${moveWord ? `, ${moveWord}` : ''}${n.mark ? `, ${SLATE_MARK[n.mark]}` : ''}`;
  const c = `rrow${n.yours ? ' rrow--ours' : ''}`;
  if (op) return `<li><button class="${c}" data-action="open-op" data-id="${esc(op.id)}" aria-label="${esc(label)}">${body}</button></li>`;
  if (n.id) return `<li><button class="${c}" data-action="tong-name" data-id="${esc(n.id)}" aria-label="${esc(label)}">${body}</button></li>`;
  return `<li><span class="${c}">${body}</span></li>`;
}

/** What a closed band holds, in a few words: ours, scouted, new. */
function bandNote(entries) {
  const n = (f) => entries.filter(f).length;
  const parts = [];
  const ours = n((e) => e.yours); const scouted = n((e) => e.scouted); const fresh = n((e) => e.move === 'new' || e.move === 'returns');
  if (ours) parts.push(`${ours} of ours`);
  if (scouted) parts.push(`${scouted} scouted`);
  if (fresh) parts.push(`${fresh} new this month`);
  return parts.join(' · ') || `${entries.length} names`;
}

/**
 * The Anchor's Book (C5; 2026-12-13 the top fifty): the elders' list of the city's fifty best, in bands of ten. The first band is
 * open; the others open on a tap. A filter (all, ours, scouted, free) shows every match, all bands open.
 */
function bookPage(state, back, filter = 'all') {
  const v = bookView(state);
  const where = (n) => (n.yours ? tongNameOf(state) : n.tong ?? (n.free ? 'Between tongs' : ''));
  const nameBtn = (n) => (n.yours && n.opId ? `<button class="namebtn" data-action="open-op" data-id="${esc(n.opId)}">${esc(n.name)}</button>`
    : n.id ? `<button class="namebtn" data-action="tong-name" data-id="${esc(n.id)}">${esc(n.name)}</button>` : `<span class="namebtn">${esc(n.name)}</span>`);
  const keep = (n) => filter === 'all' || (filter === 'ours' && n.yours) || (filter === 'scouted' && n.scouted) || (filter === 'free' && n.free);
  const chip = (id, label) => `<button class="fchip${filter === id ? ' on' : ''}" data-action="book-filter" data-id="${esc(id)}" aria-pressed="${filter === id}">${label}</button>`;
  const filters = `<div class="filters" role="group" aria-label="Show">${chip('all', 'All')}${chip('ours', 'Ours')}${chip('scouted', 'Scouted')}${chip('free', 'Free')}</div>`;
  const open = V.bookBands ?? [1];
  const bands = v.bands.map((b) => ({ ...b, entries: b.entries.filter(keep) })).filter((b) => b.entries.length);
  const head = (b) => fill(BOOK_TEXT.band, { from: b.from, to: b.to });
  const list = bands.map((b) => (filter !== 'all' || open.includes(b.from)
    ? `<div class="rband"><button class="rband__h" data-action="book-band" data-id="${b.from}" aria-expanded="true"${filter !== 'all' ? ' disabled' : ''}>${esc(head(b))}</button><ul class="list list--plain rrows">${b.entries.map((n) => rankRow(state, n)).join('')}</ul></div>`
    : `<button class="rband rband--shut" data-action="book-band" data-id="${b.from}" aria-expanded="false"><span class="rband__h">${esc(head(b))}</span><span class="rband__note">${esc(bandNote(b.entries))}</span><span class="rband__go" aria-hidden="true">›</span></button>`)).join('')
    || `<p class="small muted">${esc(BOOK_TEXT.none[filter] ?? BOOK_TEXT.none.all)}</p>`;
  const key = `<button class="linkbtn rkey" data-action="scout-key">${esc(BOOK_TEXT.letterNote)} ›</button>`;
  const watch = v.watch.length ? `
    <ul class="list list--plain watchrows" aria-label="Ones to watch">${v.watch.map((n) => `
      <li class="watchrow ${n.yours ? 'is-own' : ''}">
        ${n.yours ? faceOfOurs(state, n.name, 44) : n.id ? faceOfCard(state, n.id, 44, { dash: true }) : ''}
        <span class="watchrow__who">${nameBtn(n)}<span class="small muted">${esc(where(n))}</span></span>
        ${n.id && !n.yours ? `<button class="btn" data-action="tong-name" data-id="${esc(n.id)}" data-tab="deal">Scout ›</button>` : ''}
      </li>`).join('')}</ul>` : '';
  const quiet = v.gone.length ? `<p class="small muted">Off the list this month: ${esc(v.gone.map((g) => g.name).join(', '))}.</p>` : '';
  return `<section class="jx-panel tongs bookpage cx-bookpanel" aria-label="The Anchor's Book">
    ${panelHead(back, `<span aria-hidden="true">Book // </span><b>The Anchor's list</b>`, v.published ? 'Chalked this month' : 'Not chalked yet', '#f2d541')}
    <div class="cx-bookpanel__body">
      <div class="cx-bookhead"><div><h1 class="cityhead">The Anchor's Book</h1>
        <p class="small muted">${esc(BOOK_TEXT.note)}</p></div></div>
      ${v.published ? filters + list + key : `<p class="small">${esc(BOOK_TEXT.empty)}</p>`}
    </div>
  </section>
  ${v.published && (watch || quiet) ? `<section class="jx-panel tongs cx-file" aria-label="Ones to watch">
    ${panelHead('', '<span class="jx-ph__pre" aria-hidden="true">Watch // </span>Ones to watch')}
    <div class="cx-file__body">${watch}${quiet}</div>
  </section>` : ''}`;
}

/** Where a runner stands on the Anchor's list, as a line, with how they moved ('' when they are not on it). */
export function bookLine(state, runnerId) {
  const e = bookEntry(state, runnerId);
  return e ? `${fill(BOOK_TEXT.line, { rank: e.rank })} ${fill(BOOK_TEXT.movesLong[e.move] ?? '', { by: e.by === 1 ? '1 place' : `${e.by} places` })}.` : '';
}

/** A runner's rank in its own place beside the face (2026-12-22): a plain letter in its colour; `dash` shows – when we don't know it. */
export function gradeMark(g, dash = false) {
  return g || dash ? `<span class="rgrade rgrade--${g ?? 'none'}" aria-hidden="true">${g ?? '–'}</span>` : '';
}
/** A face with the grade beside it. */
const graded = (face, g, dash) => { const m = gradeMark(g, dash); return m ? `<span class="facegrade">${face}${m}</span>` : face; };

/** The key to our scout's letters, opened by a tap (iOS: nothing on hover). '' when shut. */
export function scoutKeySheet(open) {
  if (!open) return '';
  const K = RANK_KEY;
  return `<div class="scrim" data-action="close-scout-key"></div>
    <div class="sheet scoutkey" role="dialog" aria-modal="true" aria-label="${esc(K.title)}">
      <div class="sheet__head"><h2 class="sheet__title">${esc(K.title)}</h2><button class="btn btn--ghost sheet__x" data-action="close-scout-key" aria-label="${esc(K.close)}">✕</button></div>
      <p class="small">${esc(K.intro)}</p>
      <ul class="list list--plain scoutkey__rows">${Object.entries(K.rows).map(([g, t]) => `<li><span class="scoutkey__g">${gradeMark(g)}</span><span>${esc(t)}</span></li>`).join('')}</ul>
      <p class="small muted">${esc(K.only)}</p>
      <p class="small muted">${esc(K.list)}</p>
    </div>`;
}

/** A name's portrait, drawn from the runner they would be (the same hash as when signed, so the face doesn't change). */
function faceOfCard(state, ref, size = 48, { grade = true, dash = false } = {}) {
  const card = findCard(state, ref);
  if (!card) return '';
  const cls = size >= 100 ? ' face--lg' : size <= 32 ? ' face--sm' : '';
  const pic = `<span class="face${cls}">${portrait(dossierOf(state, card), { size })}</span>`;
  return grade ? graded(pic, scoutRank(state, card), dash) : pic; // only a name we have scouted has a letter
}
/** The Rank readout on a name's page: the letter and what it means; a tap opens the key. */
const gradeRead = (g) => `<button class="cx-read cx-read--tap" data-action="scout-key" aria-label="Rank: ${g ? `${g}, ${RANK_KEY.short[g]}` : 'not scouted yet'}. What it means"><span class="cx-read__l">Rank ›</span><span class="cx-read__v">${gradeMark(g, true)}<small>${g ? esc(RANK_KEY.short[g]) : 'not scouted'}</small></span></button>`;
/** Their place on the Anchor's list and the month's move; a tap opens the list. */
function listRead(state, runnerId) {
  const e = bookEntry(state, runnerId);
  const move = e ? fill(BOOK_TEXT.moves[e.move] ?? '', { by: e.by }).toLowerCase() : 'not on it';
  return `<button class="cx-read cx-read--tap" data-action="tong-page" data-id="book" aria-label="${esc(bookLine(state, runnerId) || BOOK_TEXT.off)}"><span class="cx-read__l">Anchor's list ›</span><span class="cx-read__v"><b class="cx-read__n">${e ? e.rank : '–'}</b><small>${esc(move)}</small></span></button>`;
}
/** Someone of ours in Names on the street: their own face. */
function faceOfOurs(state, name, size = 48) {
  const op = state.crew.find((o) => o.name === name);
  return op ? graded(`<span class="face${size <= 32 ? ' face--sm' : ''}">${portrait(op, { size })}</span>`, ownRank(op)) : '';
}

const ratingLine = (n) => fill(RATING_WORDS[n.word] ?? '', { role: n.role, home: inText(n.home) });

function namesList(state, names) {
  return `<ul class="list list--plain streetnames" aria-label="Names on the street">${names.map((n) => `
    <li class="streetname ${n.own ? 'is-own' : ''}">
      <span class="streetname__face">${n.own ? faceOfOurs(state, n.name) : faceOfCard(state, n.id)}</span>
      <span class="streetname__who"><strong>${esc(n.name)}</strong>${n.own ? ' <span class="tongtag">Ours</span>' : ''}${n.former ? ' <span class="tongtag">Yours, once</span>' : ''}</span>
      <span class="small muted">${esc([n.role, FAME_LINE[n.fame], n.tong ?? (n.own ? tongNameOf(state) : 'between tongs')].filter(Boolean).join(' · '))}</span>
      <span class="small">${esc(ratingLine(n).replace(/^./, (c) => c.toUpperCase()))}.</span>
    </li>`).join('')}</ul>`;
}

/** A seal that opens its house: a 44px target around the mark. */
const sealBtn = (state, t, size = 34) => `<button class="sealbtn" data-action="tong-page" data-id="${esc(t.id)}" aria-label="${esc(t.name)}">${seal(t, size)}</button>`;

/** The ladder: five rungs, Harbour at the top; every tong's seal on its rung, ours marked. No order inside a rung but the name. */
function ladderBlock(state, view) {
  if (!view.ladder.length) return '';
  return `<div class="ladder" aria-label="Where the tongs stand">${view.ladder.map((r) => `<div class="rung${r.ours ? ' rung--ours' : ''}"><span class="rung__name">${esc(tierName(r.tier))}</span>
    <span class="rung__seals">${r.tongs.map((t) => sealBtn(state, t)).join('')}${r.ours ? `<span class="sealwrap">${seal({ ours: true, name: tongNameOf(state) }, 34)}<b class="ourtag">${esc(SCREEN_TEXT.ours)}</b></span>` : ''}${!r.tongs.length && !r.ours ? `<span class="rung__none">${esc(SCREEN_TEXT.nobody)}</span>` : ''}</span></div>`).join('')}</div>`;
}

/** Come and gone: this month's movement of names, newest first. Hidden when nothing has moved. */
function movesBlock(state, view) {
  if (!view.moves.length) return '';
  return `<h2>Come and gone</h2><div class="moves" aria-label="Come and gone">${view.moves.map((m) => `<button class="move" data-action="tong-name" data-id="${esc(m.id)}">
    ${faceOfCard(state, m.id, 44)}<span class="move__who">${esc(m.name)}</span>
    <span class="move__path">${m.from ? seal(m.from, 24) : ''}${m.from && (m.to || m.free) ? '<i>→</i>' : ''}${m.to ? seal(m.to, 24) : m.free ? seal('free', 24) : ''}</span>
    <span class="move__note">${esc(SCREEN_TEXT.moves[m.word])}</span></button>`).join('')}</div>`;
}

/** The word under a story's pips: a family's word, or for overreach the word of the beat it is at (Stretched, Selling, Broken). */
const storyWord = (story) => { const w = SCREEN_TEXT.story[story.family]; return typeof w === 'string' ? w : w[story.beat]; };
const pips = (beat) => { const n = SCREEN_TEXT.beats.indexOf(beat) + 1; return `<span class="pips" aria-hidden="true">${SCREEN_TEXT.beats.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`; };

/** A house card: seal, name, district and head, a style chip, a row of faces, the latest talk, a story's pips. */
function tongCard(state, t) {
  const faces = [...(t.head ? [{ id: t.table.find((x) => x.head)?.id, name: t.head, head: true }] : []), ...t.names].filter((n) => n.id);
  // The board's card look (2026-12-04, City as an instrument): a label line (the style's light, district, head), the seal and the
  // name, the chips as outlined tags, the faces, the latest talk after a ▌, and a story's pips on the foot.
  return `<li class="house" data-style="${esc(t.style)}" style="--tong:${SEAL_COLOUR[t.style] ?? 'var(--accent-2)'}">
    <p class="house__ch" aria-hidden="true"><i class="house__light"></i><b>${esc(place(t.home))}</b>${t.head ? ` // run by ${esc(t.head)}` : ''}</p>
    <button class="house__top" data-action="tong-page" data-id="${esc(t.id)}" data-style="${esc(t.style)}">${seal(t, 44)}
      <span class="house__what"><span class="tongcard__name">${esc(t.name)}</span>
        <span class="small muted house__where">${esc(place(t.home))}${t.head ? ` · run by ${esc(t.head)}` : ''}</span></span>
      <span class="tongcard__go">Open ›</span></button>
    <div class="chips house__tags"><span class="chip chip--style">${esc(STYLE_TEXT[t.style].label)}</span>${HABITS[t.habit] ? `<span class="chip chip--habit">${esc(HABITS[t.habit].label)}</span>` : ''}<span class="chip chip--state chip--${esc(t.state ?? 'unknown')}" aria-label="${t.state ? `Money: ${esc(HOUSE_STATE[t.state])}` : 'Not watched yet'}">${esc(t.state ? HOUSE_STATE[t.state] : HOUSE_UNKNOWN)}</span></div>
    ${faces.length ? `<div class="faces">${faces.map((n) => `<button class="facebtn" data-action="tong-name" data-id="${esc(n.id)}" aria-label="${esc(n.name)}">${faceOfCard(state, n.id, 36)}</button>`).join('')}</div>` : ''}
    ${t.said ? `<p class="small house__said">${esc(wordText(t.said))}</p>` : ''}
    ${t.story ? `<div class="story">${pips(t.story.beat)}<span class="story__word">${esc(storyWord(t.story))}</span></div>` : ''}
  </li>`;
}

/** A face tile for a table: portrait (the grade beside it, if scouted), first name, role. Opens the name's profile. */
function tableTile(state, n) {
  const note = n.quiet ? QUIET_LINE : n.unsettled ? UNSETTLED_LINE : '';
  return `<button class="tile${n.unsettled ? ' tile--unsettled' : ''}${n.quiet ? ' tile--quiet' : ''}" aria-label="${esc(n.name)}${note ? `, ${esc(note)}` : ''}" data-action="tong-name" data-id="${esc(n.id)}">${faceOfCard(state, n.id, 44)}
    <span class="tile__name">${esc(firstName(n.name))}</span><span class="tile__role">${esc(n.head ? `Head · ${n.role}` : n.role)}</span>${n.quiet ? `<span class="tile__tag">${esc(QUIET_LINE)}</span>` : n.unsettled ? `<span class="tile__tag">Unsettled</span>` : ''}</button>`;
}

/** What we know of a tong, in words: how, how old, what it is doing and what it is after. */
function houseReadBlock(state, t) {
  const age = t.read.age ? ` ${esc(READ_AGE[t.read.age].replace(/^./, (c) => c.toUpperCase()))}.` : '';
  const doing = t.state ? `<p class="small">${esc(`${HOUSE_STATE[t.state]}.`)} ${esc(LOOKING[t.looking] ?? '')}</p>` : '';
  return `<p class="small muted">${esc(HOUSE_READ_TEXT[t.read.level])}${age}</p>${doing}`;
}

/** Watch this tong: a side task, three days, one scout; the buttons name who could go. */
function watchBlock(state, t) {
  if (t.read.level === 'inside') return `<p class="small muted">${esc(WATCH_TEXT.done)}</p>`;
  if ((state.sideOut ?? []).some((x) => x.house === t.id)) return `<p class="small muted">${esc(WATCH_TEXT.busy)}</p>`;
  const free = state.crew.filter((o) => !o.freelance && o.condition?.injury !== 'dead' && availability(state, o).ok);
  return free.length ? `<h2>${esc(WATCH_TEXT.button)}</h2><div class="namebtns">${free.map((o) => `<button class="btn" data-action="watch-send" data-id="${esc(`${t.id}|${o.id}`)}">${esc(o.handle)}</button>`).join('')}</div>`
    : `<p class="small muted">${esc(WATCH_TEXT.none)}</p>`;
}

/** A Harbour Houses or Great Houses tong's hall, drawn in its seal colour with its seal over the street; nothing for smaller houses. */
export function greatHallBlock(t, tier) {
  if (!GREAT_HALL.tiers.includes(tier)) return '';
  const art = greatHallScene({ id: t.id, letters: sealLetters(t.name), light: SEAL_COLOUR[t.style] ?? '#8a93a6' });
  return `<div class="greathall" aria-hidden="true">${art}</div><p class="small muted greathall__line">${esc(GREAT_HALL.line)}</p>`;
}

function tongPage(state, view, id, back) {
  for (const { tier, tongs } of view.tiers) {
    const t = tongs.find((x) => x.id === id);
    if (!t) continue;
    const colour = SEAL_COLOUR[t.style] ?? '#8a93a6';
    const pl = tongPlace(state, t.id); // the city pyramid: its place this half
    // Two panels (2026-12-04, City as an instrument): the house (its hall, seal and name, readouts, what we know, Watch), then its file (Their story, The table).
    return `<section class="jx-panel tongs cx-tong" style="--tong:${colour}" aria-label="${esc(t.name)}">
      ${panelHead(back, `<span aria-hidden="true">Tong // </span><b>${esc(tierName(tier))}</b>`, esc(place(t.home)), colour)}
      ${greatHallBlock(t, tier)}
      <div class="filehead cx-tong__head">${seal(t, 60)}<div><h1 class="cityhead filename">${esc(t.name)}</h1>
        <p class="small muted">${esc(tierName(tier))} tong · ${esc(STYLE_TEXT[t.style].label)} · ${esc(place(t.home))}</p></div></div>
      <div class="cx-reads">
        ${readout('Style', esc(STYLE_TEXT[t.style].label))}
        ${readout('Habit', esc(HABITS[t.habit]?.label ?? '—'))}
        ${readout('Money', `<span class="cx-state cx-state--${esc(t.state ?? 'unknown')}">${esc(t.state ? HOUSE_STATE[t.state] : HOUSE_UNKNOWN)}</span>`)}
        ${readout('Table', `${t.table.length}${t.others ? '+' : ''}`)}
        ${pl ? readout(PYRAMID_TEXT.page.formLabel ?? 'Place', `${esc(ordinal(pl.place))} / ${pl.of}`) : ''}
        ${pl ? readout(PYRAMID_TEXT.stats.standing, String(pl.standing)) : ''}
      </div>
      ${pl ? `<p class="small cx-place">${esc(fill(PYRAMID_TEXT.page.place, { place: ordinal(pl.place), of: pl.of, name: pl.name.replace(/^The /, '') }))}.</p>` : ''}
      <div class="cx-tong__body">
        <p class="small">${esc(STYLE_TEXT[t.style].line)}${HABITS[t.habit] ? ` ${esc(HABITS[t.habit].line)}` : ''}</p>
        ${houseReadBlock(state, t)}
        ${watchBlock(state, t)}
      </div>
    </section>
    <section class="jx-panel tongs cx-file" aria-label="Their story and the table">
      ${panelHead('', '<span class="jx-ph__pre" aria-hidden="true">File // </span>Their story')}
      <div class="cx-file__body">
        ${t.track.length ? `<ol class="track">${t.track.map((e, i) => `<li class="${i === 0 ? 'on' : ''}"><b>${esc(SCREEN_TEXT.when[e.when])}</b>${esc(wordText(e))}</li>`).join('')}</ol>` : `<p class="small muted">${esc(SCREEN_TEXT.quietTrack)}</p>`}
        ${t.table.length ? `<h2 class="cx-sub"><span aria-hidden="true">Table // </span>The table</h2><div class="tiles">${t.table.map((n) => tableTile(state, n)).join('')}</div>` : ''}
        ${t.others ? `<p class="small muted">${esc(OTHERS_LINE.replace(/^./, (c) => c.toUpperCase()))}.</p>` : ''}
      </div>
    </section>`;
  }
  return '';
}


/** One free name as a row that opens their page in place, on its Deal (2026-12-16; it opened Crew › Leads before). `tail` is the label on the right. */
function freeRow(state, o, tail) {
  return `<li><button class="tongcard" data-action="tong-name" data-id="${esc(o.id)}" data-tab="deal" data-style="free">
    ${faceOfCard(state, o.id)}
    <span class="tongcard__what"><span class="tongcard__name">${esc(o.name)}</span>
      <span class="small muted">${esc([o.role, FAME_LINE[o.fame], o.tong ?? (o.from ? `lately of ${o.from}` : 'between tongs')].join(' · '))}</span>
      <span class="small">${esc(fill(RATING_WORDS[o.word] ?? '', { role: o.role, home: inText(o.home) }).replace(/^./, (c) => c.toUpperCase()))}.</span></span>
    <span class="tongcard__go">${tail} ›</span></button></li>`;
}

/** This month's free name, and (E2) the names a house in trouble has let go: each opens their page here (and they are listed in Leads too). */
function freeNamesBlock(state, view) {
  const rows = [...(view.offer ? [freeRow(state, view.offer, 'Free name')] : []), ...view.sale.map((n) => freeRow(state, n, n.listed ? SCREEN_TEXT.saleListed : SCREEN_TEXT.sale))];
  return rows.length ? `<h2>Free names</h2><ul class="list list--plain tongs__list">${rows.join('')}</ul>` : '';
}

/** One new name (the intake, 2026-12-06): who, how old in words, where from; on the right the street's talk, or who signed them. */
function intakeRow(state, n) {
  const line = n.tong ? fill(INTAKE_TEXT.signed, { tong: n.tong }) : n.talk ? INTAKE_TEXT.talk[n.talk] : INTAKE_TEXT.open;
  return `<li><button class="tongcard${n.talk && !n.tong ? ' tongcard--talk' : ''}" data-action="tong-name" data-id="${esc(n.id)}"${n.tong ? '' : ' data-tab="deal"'} data-style="${n.tong ? 'tong' : 'free'}">
    ${faceOfCard(state, n.id)}
    <span class="tongcard__what"><span class="tongcard__name">${esc(n.name)}</span>
      <span class="small muted">${esc([n.role, n.age].join(' · '))}</span>
      <span class="small">${esc(n.origin.replace(/^./, (c) => c.toUpperCase()))}.</span>
      <span class="small tongcard__status">${esc(line)}</span></span>
    <span class="tongcard__go">${n.tong ? 'Open' : INTAKE_TEXT.approach} ›</span></button></li>`;
}

/** New on the street (the intake): this month's names and last month's, newest first. '' when nobody is new. */
function intakeBlock(state, view) {
  if (!view.intake.length) return '';
  return `<h2>${esc(INTAKE_TEXT.head)}</h2><p class="small muted">${esc(INTAKE_TEXT.intro)}</p><ul class="list list--plain tongs__list">${view.intake.map((n) => intakeRow(state, n)).join('')}</ul>`;
}

/** A stat tile like our own crew's page (`.stats`); an unknown one is a dashed `?` until a scouting trip shows it. */
/** A little bar for a scouting trip under way: "Day 1 of 2", filled as the days pass. */
function scoutBar(state, ref) {
  const p = scoutProgress(state, ref);
  if (!p) return '';
  return `<div class="scoutbar" role="progressbar" aria-valuemin="0" aria-valuemax="${p.of}" aria-valuenow="${p.day - 1}" aria-label="${esc(p.handle)} scouting: day ${p.day} of ${p.of}"><span class="small">${esc(p.handle)} is scouting · <strong>Day ${p.day} of ${p.of}</strong></span><span class="scoutbar__track">${Array.from({ length: p.of }, (_, i) => `<i class="${i < p.day - 1 ? 'is-done' : i === p.day - 1 ? 'is-now' : ''}"></i>`).join('')}</span></div>`;
}


/**
 * A name's traits as small octagon badges (owner's pick A3 of docs/mockups/2026-12-10-name-badges/, 2026-12-10):
 * the runner's badges at 40px, close together; unseen ones a dashed `?` octagon.
 */
const nameBadge = (t) => `<li><span class="tbadge tbadge--born"><span class="tbadge__oct">${traitArt(t, 'born', 28, TRAITS[t]?.icon)}</span><span class="tbadge__name">${esc(TRAITS[t]?.name ?? t)}</span><span class="tbadge__sub">Natural</span></span></li>`;
const unseenBadge = '<li><span class="tbadge tbadge--unseen"><span class="tbadge__oct"><b>?</b></span><span class="tbadge__name">Unknown</span><span class="tbadge__sub">Not seen</span></span></li>';

/** A slot (skill, gear) we can't see until they are ours: a dashed `?`. */
const unknownSlot = (label) => `<div class="slot--unknown"><span class="small muted">${esc(label)}</span><b>?</b></div>`;

/**
 * The whole stat line as our own runners' page draws it (ui/crew.js statGlance: five groups, a short name, a 20-step bar and the
 * number in its band colour, Judgement a word), from what scouting has shown: `stats` null is every stat unseen, a dim `?`.
 * Kept here, not imported, since crew.js already imports this file.
 */
function statGlance(stats) {
  const band = (v) => (v >= 18 ? 'elite' : v >= 16 ? 'great' : v >= 10 ? 'good' : '');
  const strip = (k) => {
    const v = stats?.[k];
    const name = statLabel(k);
    if (v == null) return `<div class="glance__st stat--unknown" role="img" aria-label="${esc(name)}: not seen"><i>${statShort(k)}</i><span class="glance__seg">${'<s></s>'.repeat(20)}</span><b>?</b></div>`;
    if (STAT_INFO[k].inWords) return `<div class="glance__st glance__st--word" role="img" aria-label="${esc(name)}: ${judgementWord(v)}"><i>${statShort(k)}</i><span>${judgementWord(v)}</span></div>`;
    const b = band(v);
    return `<div class="glance__st${b ? ` stat--${b}` : ''}" role="img" aria-label="${esc(name)} ${v}"><i>${statShort(k)}</i><span class="glance__seg">${Array.from({ length: 20 }, (_, i) => `<s${i < v ? ' class="on"' : ''}></s>`).join('')}</span><b>${v}</b></div>`;
  };
  const col = (groups) => `<div class="glance__col">${groups.map((g) => `<p class="glance__h">${esc(STAT_GROUPS.find((x) => x.id === g).label)}</p>${STAT_LINE.filter((k) => STAT_INFO[k].group === g).map(strip).join('')}`).join('')}</div>`;
  return `<div class="glance">${col(['weapons', 'tech', 'support'])}${col(['physical', 'mental'])}</div>`;
}

/**
 * What scouting has shown so far, laid out like our own crew's page: stats, traits, development, skills and gear,
 * with a `?` wherever we have not seen it yet. A trip unlocks stats (a first look), then traits and a sharper read.
 */
function knowParts(r) {
  const known = r.stats ? STAT_LINE.filter((k) => r.stats[k] != null).length : 0;
  const stats = `<h2>Stats</h2>${statGlance(r.stats)}
    <p class="small muted">${known ? `${known} of ${STAT_LINE.length} stats seen.` : 'No stats seen yet. A scouting trip would show them.'}</p>`;
  const traits = `<h2>Traits</h2>${r.traits ? (r.traits.length ? `<ul class="tbadges tbadges--small">${r.traits.map(nameBadge).join('')}</ul>` : '<p class="muted small">None.</p>') : `<ul class="tbadges tbadges--small">${unseenBadge}${unseenBadge}</ul><p class="small muted">A second look shows their traits.</p>`}`;
  const potential = `<h2>Development</h2><p class="small">${r.potential ? esc(POTENTIAL_TEXT[r.potential]) : '?'}</p>`;
  const note = r.note ? `<p class="small">${esc(HABIT_NOTE[r.note])}</p>` : '';
  const slate = r.slate ? `<p class="small slatemark slatemark--${esc(r.slate)}">${esc(SLATE_MARK[r.slate])}</p>` : '';
  const unsettled = r.unsettled ? `<p class="small">${esc(UNSETTLED_LINE)}</p>` : '';
  const old = r.age ? `<p class="small muted">${esc(READ_AGE[r.age].replace(/^./, (c) => c.toUpperCase()))}.${r.changed ? ` ${esc(CHANGED_LINE)}` : ''}</p>` : '';
  const gear = `<h2>Skills</h2><div class="nameslots">${['Move', 'Payload', 'Spec'].map(unknownSlot).join('')}</div>
    <h2>Gear</h2><div class="nameslots">${['Armour', 'Implant 1', 'Implant 2'].map(unknownSlot).join('')}</div><p class="small muted">Skills and gear show once they are ours.</p>`;
  return { stats, traits, potential, note, slate, unsettled, level: `<p class="small muted">${esc(SCOUT_LEVEL_TEXT[r.level])}</p>`, old, gear };
}
const goneCard = (back) => `<section class="panel tongs"><button class="linkbtn" data-action="back">‹ ${esc(back)}</button><h1 class="cityhead">Gone</h1><p class="small muted">${esc(SIGN_REASON.gone)}</p></section>`;

/** City › Tongs (or Runners): a name's page, opened in place (2026-12-16: the same page as on Leads, Overview first). */
function nameProfile(state, slugId, back) {
  return namePage(state, slugId, back, 'overview');
}

/**
 * A name's own panel, shared by City's profile and Crew › Leads (2026-12-04/05): their tong's seal colour (owner's pick F: a wash,
 * a lit portrait outline, a seal badge and a bar by the name, headings), the street's word, the slate link, four readouts, and
 * what the read says (development and its notes).
 */
function namePanel(state, card, r, k, back, readHere = true) {
  const where = r.tong ? `with ${r.tong}` : r.from ? `lately of ${r.from}` : 'between tongs';
  const word = fill(RATING_WORDS[r.word] ?? '', { role: r.role, home: inText(r.home) }).replace(/^./, (c) => c.toUpperCase());
  const cap = (t) => esc(String(t ?? '?').replace(/^./, (c) => c.toUpperCase()));
  const house = rivalView(state).tiers.flatMap((g) => g.tongs).find((t) => t.name === (r.tong ?? r.from));
  const colour = house ? SEAL_COLOUR[house.style] ?? '#8a93a6' : '#8a93a6';
  const badge = house ? `<span class="cx-name__seal" aria-hidden="true">${esc(sealLetters(house.name))}</span>` : '';
  const from = originLine(card); // the intake (2026-12-06): where a new name comes from
  return `<section class="jx-panel tongs namepage cx-name" style="--t:${colour}" aria-label="${esc(r.name)}">
    ${panelHead(back, `<span aria-hidden="true">Name // </span><b>${esc(where)}</b>`)}
    <div class="namehead cx-name__head">${faceOfCard(state, card.id, 104, { grade: false })}<div><h1 class="cityhead">${badge}${esc(r.name)}</h1><div class="cx-name__bar" aria-hidden="true"></div>
      ${from ? `<p class="small muted">${esc(from.replace(/^./, (c) => c.toUpperCase()))}.</p>` : ''}<p class="small">${esc(word)}.</p></div></div>
    <div class="cx-reads">${gradeRead(scoutRank(state, card))}${listRead(state, card.runnerId ?? card.id)}${readout('Role', cap(r.role))}${readout('Age', esc(card.age ?? '?'))}${readout('Standing', cap(FAME_LINE[r.fame]))}${readout('Tong', esc(r.tong ?? 'Between tongs'))}</div>
    ${readHere ? `<div class="cx-file__body">${readBody(r, k)}</div>` : ''}
  </section>`;
}
/** What the read says: development and its notes (on the name's panel in City, in What we know on Leads). */
const readBody = (r, k) => `${r.potential ? k.potential : '<h2>Development</h2><p class="small muted">Not seen yet.</p>'}${k.note}${k.slate}${k.unsettled}${k.level}${k.old}`;
/** What we know, as a file panel (stats as a spectrum with meters, traits, skills and gear); `foot` closes it. */
const knowPanel = (r, k, foot = '', read = '') => `<section class="jx-panel tongs cx-file cx-know" aria-label="What we know">
    ${panelHead('', '<span class="jx-ph__pre" aria-hidden="true">File // </span>What we know', r.stats ? 'Scouted' : 'Street word only')}
    <div class="cx-file__body nameknow">${k.stats}${k.traits}${read}${k.gear}</div>${foot}
  </section>`;

/**
 * What it would take to sign a name (core/dossier.js approachFor: the rules are unchanged): the readouts, the lines, Sign or why
 * not, and who could go and watch them. Shared by the Deal tab and the price box.
 */
function dealParts(state, card, r) {
  const a = approachFor(state, card.id);
  const out = (state.sideOut ?? []).some((x) => x.scout === card.id);
  const premium = a.premium > 0 ? 'To be convinced, they would want a bit more than they are worth.' : "They'd come for the going rate.";
  const helps = persuasionHelps(persuasion(state, card)).map((k) => PERSUADE_TEXT.parts[k]).filter(Boolean); // what drew them, in words (2026-12-09)
  const top = helps.slice(0, 3); // the three biggest
  const drew = top.length ? `${PERSUADE_TEXT.lead} ${top.length > 1 ? `${top.slice(0, -1).join(', ')} and ${top.at(-1)}` : top[0]}.` : PERSUADE_TEXT.none;
  const want = `${r.level === 'sharper' || r.level === 'full' ? money(a.wage) : `about ${money(a.shown)}`} a week`;
  const free = state.crew.filter((o) => !o.freelance && o.condition?.injury !== 'dead' && availability(state, o).ok);
  const scout = a.reason === 'head' ? '' : r.level === 'full' ? '<p class="small muted">We have the full picture.</p>'
    : out ? scoutBar(state, card.id)
    : free.length ? `<h2>Send someone to watch them (two days)</h2><div class="namebtns">${free.map((o) => `<button class="btn" data-action="scout-send" data-id="${esc(`${r.id}|${o.id}`)}">${esc(o.handle)}</button>`).join('')}</div>`
    : '<p class="small muted">Nobody is free to go and watch them.</p>';
  const sign = a.ok ? keyBtn(`Sign ${r.name} · ${money(a.total)}`, `data-action="sign-name" data-id="${esc(r.id)}"`, { cls: 'signbtn', wide: true }) : `<p class="small cx-deal__no">${esc(SIGN_REASON[a.reason] ?? '')}${a.reason === 'no_cash' ? ` We are short ${money(a.total - state.cash)}.` : ''}</p>`;
  const headLine = r.head ? `<p class="small cx-deal__head">${esc(fill(HEAD_DEAL.line, { tong: r.tong ?? '' }))}</p>` : '';
  return { a, premium, drew, want, scout, sign, headLine, status: a.ok ? 'Can sign today' : 'Not today', light: a.ok ? 'var(--dsp-teal)' : '#e2a23f' };
}

/** The Deal tab: the price as readouts, the lines, Sign, and scouting. */
function dealPanel(r, d) {
  const { a } = d;
  const reads = a.reason === 'head' ? '' : `<div class="cx-reads cx-deal__reads">
      ${readout('They want', d.want)}
      ${readout('Signing fee', money(a.fee))}
      ${a.buyout ? readout(`Buyout to ${r.tong}`, money(a.buyout)) : ''}
      ${readout('All in, today', `<b class="cx-deal__total">${money(a.total)}</b>`)}</div>`;
  return `<section class="jx-panel tongs cx-file cx-deal" aria-label="What it would take">
    ${panelHead('', '<span class="jx-ph__pre" aria-hidden="true">Deal // </span>What it would take', d.status, d.light)}
    ${reads}
    <div class="cx-file__body">${a.reason === 'head' ? '' : `${d.headLine}<p class="small muted">${esc(d.premium)}</p><p class="small muted cx-deal__drew">${esc(d.drew)}</p>`}${d.sign}${d.scout}</div>
  </section>`;
}

/** The price box under the name card (owner's pick, docs/mockups/2026-12-16-name-tabs A2 with the price): on Overview and Career, as FM shows value and wage under a player. */
function priceBox(r, d) {
  const { a } = d;
  const reads = a.reason === 'head' ? '' : `<div class="cx-reads cx-price__reads">${readout('They want', d.want)}${readout('All in, today', `<b class="cx-deal__total">${money(a.total)}</b>`)}</div>`;
  return `<section class="jx-panel tongs cx-file cx-price" aria-label="The price">
    ${panelHead('', `<span class="jx-ph__pre" aria-hidden="true">Price // </span>${esc(d.status)}`, '', d.light)}
    ${reads}
    <div class="cx-file__body">${a.reason === 'head' ? d.headLine : ''}${d.sign}<button class="linkbtn cx-price__more" data-action="name-tab" data-id="deal">The whole deal and scouting ›</button></div>
  </section>`;
}

/** The Career tab: what the street remembers. Thin until they are ours (their record shows then). */
function careerPanel(state, card, r) {
  const slate = bookLine(state, card.runnerId ?? card.id);
  const from = originLine(card);
  const feuds = feudsOf(state, { rivalId: card.runnerId ?? card.id }); // core/feuds.js
  const before = r.from && r.tong !== r.from ? `Lately of ${r.from}.` : from ? `${from.replace(/^./, (c) => c.toUpperCase())}.` : 'Not known yet.';
  return `<section class="jx-panel tongs cx-file cx-career" aria-label="Career">
    ${panelHead('', '<span class="jx-ph__pre" aria-hidden="true">Career // </span>What the street remembers', r.stats ? 'Scouted' : 'Street word only')}
    <div class="cx-file__body">
      <div class="cx-reads cx-career__reads">${readout('Standing', esc(String(FAME_LINE[r.fame] ?? '?').replace(/^./, (c) => c.toUpperCase())))}${readout('Running with', esc(r.tong ?? 'Between tongs'))}</div>
      <h2>The Anchor's Book</h2><p class="small">${slate ? `<button class="linkbtn" data-action="tong-page" data-id="book">${esc(slate)} ›</button>` : 'Not on the list this month.'}</p>
      <h2>Before</h2><p class="small">${esc(before)}</p>
      ${feuds.length ? `<h2>${esc(FEUD_TEXT.titleTheirs)}</h2>${feuds.map((f) => `<p class="small"><button class="linkbtn" data-action="open-op" data-id="${esc(f.opId)}">${esc(f.runner)} · ${esc(FEUD_TEXT.state[f.kind])} ›</button><br>${esc(f.line)}</p>`).join('')}` : ''}
      <p class="small muted">Their jobs, wins and the rest of their record show once they are ours.</p>
    </div>
  </section>`;
}

const NAME_TABS = [['overview', 'Overview'], ['deal', 'Deal'], ['career', 'Career']];

/**
 * A name's page, the same wherever it opens (2026-12-16, owner: "View in Leads" went to another tab for the same page plus a deal;
 * pick A2 with the price box in docs/mockups/2026-12-16-name-tabs): City's boxed sub-tabs Overview · Deal · Career with a status
 * line, the name card with the price box under it (not on Deal, which has the whole deal), and the tab on the right. It opens
 * on `first` (Overview from City, Deal from Leads) unless a tab was picked (V.nameTab, kept by Back).
 */
function namePage(state, slugId, back, first) {
  const card = findCard(state, slugId);
  if (!card) return goneCard(back);
  const r = readFor(state, card);
  const k = knowParts(r);
  const d = dealParts(state, card, r);
  const tab = NAME_TABS.some(([t]) => t === V.nameTab) ? V.nameTab : first;
  const roof = rivalKnows(state, card), roofLine = roof.id ? `<p class="small">${esc(fill(FEUD_TEXT.roof[roof.shown ? 'keeps' : 'page'], { name: r.name, ability: pieceById(roof.id).name }))}</p>` : '';
  const know = { ...k, gear: `<h2>Skills and gear</h2>${roofLine}<p class="small muted">We see ${roofLine ? 'the rest of ' : ''}their skills and gear once they are ours.</p>` };
  const right = tab === 'deal' ? dealPanel(r, d) : tab === 'career' ? careerPanel(state, card, r) : knowPanel(r, know, '', readBody(r, k));
  return `<div class="jx cx cx-namepage">
    <div class="jx-head cx-namepage__head">${subTabs(`${r.name}'s page`, 'name-tab', NAME_TABS, tab)}<p class="jx-status">${esc(r.tong ?? 'Between tongs')} · ${esc(d.status)}</p></div>
    <div class="cx-namepage__side">${namePanel(state, card, r, k, back, false)}${tab === 'deal' ? '' : priceBox(r, d)}</div>
    <div class="cx-namepage__main">${right}</div>
  </div>`;
}

/** Crew › Leads: a name's page (the same as City's), opened on the Deal (scouting, what it would take, Sign) unless `first` says otherwise. */
export function renderLeadName(state, slugId, back = 'Leads', first = 'deal') {
  return namePage(state, slugId, back, first);
}

/**
 * Crew › Leads' names: this month's free name, and anyone in a tong we are watching or have sent someone to
 * watch. A name reached from City opens there in place, so the list stays short.
 */
export function leadNames(state) {
  const view = rivalView(state);
  const o = view.offer;
  const sale = view.sale; const saleIds = sale.map((n) => findCard(state, n.id)?.id);
  const out = (state.sideOut ?? []).map((x) => x.scout).filter(Boolean);
  const seen = new Set();
  const watching = [...view.tiers.flatMap((t) => t.tongs.flatMap((g) => g.names)), ...view.names.filter((n) => !n.own)]
    .map((n) => findCard(state, n.id)).filter((c) => c && c.id !== o?.id && !saleIds.includes(c.id) && !seen.has(c.id) && seen.add(c.id) && (scoutLevel(state, c) > 0 || out.includes(c.id)))
    .map((c) => readFor(state, c));
  const row = (n, tail) => { const sp = scoutProgress(state, n.id); return `<li><button class="tongcard" data-action="lead-name" data-id="${esc(n.id)}" data-style="${n.tong ? 'tong' : 'free'}">
    ${faceOfCard(state, n.id)}
    <span class="tongcard__what"><span class="tongcard__name">${esc(n.name)}</span>
      <span class="small muted">${esc([n.role, FAME_LINE[n.fame], n.tong ?? (n.from ? `lately of ${n.from}` : 'between tongs')].join(' · '))}</span></span>
    <span class="tongcard__go">${sp ? `Day ${sp.day}/${sp.of}` : tail} ›</span></button></li>`; };
  const fresh = view.intake.filter((n) => n.fresh && n.id !== o?.id && !watching.some((w) => w.id === n.id)); // the intake's unsigned names (2026-12-06)
  const rows = [...(o ? [row(o, 'Free name')] : []), ...fresh.map((n) => row(n, n.talk ? INTAKE_TEXT.talk[n.talk] : 'New')), ...sale.map((n) => row(n, n.listed ? SCREEN_TEXT.saleListed : SCREEN_TEXT.sale)), ...watching.map((n) => row(n, 'Scouted'))];
  return rows.length ? `<h2>Names</h2><p class="muted small">Free names, and anyone in another tong we have an eye on. Any name can also be opened from City › Tongs or the Book.</p><ul class="list list--plain tongs__list rx-leadgrid">${rows.join('')}</ul>` : '';
}

/** City › Tongs: the ladder, come and gone, house cards by tier, then Names on the street. `openId` opens one tong's page, or `name:<id>` a name's profile. */
export function renderTongs(state, openId = null, back = 'City', bookFilter = 'all', pyramidOpen = null) {
  const view = rivalView(state);
  assignSeals([tongNameOf(state), ...view.ladder.flatMap((r) => r.tongs.map((t) => t.name))]);
  if (openId === 'book') return bookPage(state, back, bookFilter);
  if (openId?.startsWith('name:')) return nameProfile(state, openId.slice(5), back);
  if (openId) { const page = tongPage(state, view, openId, back); if (page) return page; }
  // The city pyramid (step 2, 2026-12-05): the pyramid and one division's table replace the ladder, and only that division's houses follow.
  // The rest of the list rides in the pyramid's column (pyramidBlock `more`), so a desktop shows it all in one screen (2026-12-15).
  if (state.pyramid) {
    const ids = openTongIds(state, pyramidOpen);
    const open = view.tiers.flatMap(({ tongs }) => tongs).filter((t) => ids.has(t.id)).sort((a, b) => (a.name < b.name ? -1 : 1));
    const name = pyramidOpen == null ? state.pyramid.division : pyramidOpen;
    const more = `${movesBlock(state, view)}
    ${freeNamesBlock(state, view)}
    ${intakeBlock(state, view)}
    ${open.length ? `<h2 class="tongs__tier">${esc(fill(PYRAMID_TEXT.housesIn, { name: divName(name).replace(/^The /, '') }))}</h2><ul class="list list--plain tongs__list">${open.map((t) => tongCard(state, t)).join('')}</ul>` : ''}
    <h2>Names on the street</h2>
    ${namesList(state, view.names)}
    <p class="small muted">${esc(ELDER_LINE)}</p>`;
    const pyr = pyramidBlock(state, pyramidOpen, more); // empty without rivals (pyramidView is null)
    if (pyr) return `<section class="tongs tongs--pyr">
    <h2 class="tongs__title">The other tongs</h2>
    ${pyr}
  </section>`;
  }
  return `<section class="tongs">
    <h2 class="tongs__title">The other tongs</h2>
    <p class="small muted">Peers, not gangs: they work, hire and rise like us, and the city talks about them. Nobody keeps a table; you hear where you stand.</p>
    ${ladderBlock(state, view)}
    ${movesBlock(state, view)}
    ${freeNamesBlock(state, view)}
    ${view.tiers.map(({ tier, tongs }) => `<h2 class="tongs__tier">${esc(tierName(tier))} tongs</h2><ul class="list list--plain tongs__list">${tongs.map((t) => tongCard(state, t)).join('')}</ul>`).join('')}
    <h2>Names on the street</h2>
    ${namesList(state, view.names)}
    <p class="small muted">${esc(ELDER_LINE)}</p>
  </section>`;
}
