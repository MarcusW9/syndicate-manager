// The Inbox tab (owner, 2026-12-16, wide screens): every message in a list beside the reader, the way a mail client does it.
// Today keeps what needs you now (the dispatcher); this is where the whole log is read and answered. A phone has no Inbox tab:
// Today's own list and reader do that job there (app.js `mailOn`).
import { state, V } from './view.js';
import { calendar } from '../core/time.js';
import { needsYou, needsAnswer, freshReport } from './nav.js';
import { renderMessage, readerHead } from './messages.js';
import { backupBanner } from './app.js';
import { esc } from './shared.js';

/** The filter chips: id, label, and the test a message must pass. Types not named show under All only. */
export const MAIL_FILTERS = [
  ['all', 'All', () => true],
  ['todo', 'To do', (m) => needsYou(state, m)],
  ['crew', 'Crew', (m) => ['crew', 'scout', 'scouting'].includes(m.type)],
  ['street', 'Street', (m) => ['rumour', 'warning'].includes(m.type)],
  ['money', 'Money', (m) => m.type === 'finance'],
  ['jobs', 'Jobs', (m) => ['job', 'report'].includes(m.type)],
];

/** The messages the chosen chip shows; the open one stays in the list once read, so it does not vanish from under the finger. */
export function mailShown() {
  const test = (MAIL_FILTERS.find(([id]) => id === V.mailFilter) ?? MAIL_FILTERS[0])[2];
  return state.inbox.filter((m) => test(m) || m.id === V.openMessageId);
}

/** One row: a tag in its colour, the day, the subject and its first line; unread has the teal edge, one still to answer the red. */
function mailRow(m, open) {
  const ask = needsAnswer(state, m);
  const cls = `mail__row ${m.read ? '' : 'is-new'} ${ask || freshReport(state, m) ? 'is-ask' : ''} ${m === open ? 'is-open' : ''}`;
  const first = String(m.body ?? '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s/)[0];
  return `<li><button class="${cls}" data-action="open-message" data-id="${esc(m.id)}" aria-current="${m === open}">
      <span class="mail__top"><span class="dsp-row__tag dsp-tag--${esc(m.type ?? '')}">${esc(m.type ?? '')}</span>${m.read ? '' : '<span class="sr-only">Unread: </span>'}<span class="mail__day">${esc(calendar(m.day).weekday)} ${m.day}</span></span>
      <span class="mail__subject">${esc(m.subject)}</span>
      ${first ? `<span class="mail__first">${esc(first)}</span>` : ''}
    </button></li>`;
}

export function renderMail() {
  const open = state.inbox.find((m) => m.id === V.openMessageId) ?? null;
  const shown = mailShown();
  const todo = state.inbox.filter((m) => needsYou(state, m)).length;
  const chips = MAIL_FILTERS.map(([id, label]) => {
    const on = (V.mailFilter ?? 'all') === id;
    return `<button class="dsp-chip ${on ? 'is-on' : ''}" data-action="mail-filter" data-id="${id}" aria-pressed="${on}">${label}${id === 'todo' && todo ? ` (${todo})` : ''}</button>`;
  }).join('');
  const list = shown.length
    ? `<ul class="mail__rows scrollbox">${shown.map((m) => mailRow(m, open)).join('')}</ul>`
    : `<p class="muted small">${state.inbox.length ? 'Nothing of this kind.' : 'Nothing yet.'}</p>`;
  const reader = open
    ? `${readerHead(open)}<div class="reader__body" data-msg="${esc(open.id)}">${renderMessage(open)}</div>`
    : '<div class="reader__body"><p class="muted inbox__empty">Pick a message to read it here.</p></div>';
  return `
    ${backupBanner()}
    <div class="mail">
      <section class="mail__list" aria-label="Messages">
        <div class="dsp-chips" role="group" aria-label="Show">${chips}</div>
        <p class="mail__count muted small">${shown.length} ${shown.length === 1 ? 'message' : 'messages'}${todo ? `, ${todo} to do` : ''}</p>
        ${list}
      </section>
      <section class="panel jx-panel inbox__detail dsp-reader mail__reader" aria-label="Message">${reader}</section>
    </div>`;
}
