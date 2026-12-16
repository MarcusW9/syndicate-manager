// A decision as one picture card (owner, 2026-12-16; mockup B of docs/mockups/2026-12-16-option-cards/, after Football Manager's kit
// choice): the picture of what is being decided on the left (on top on a phone) with a caption, and the choices as rows beside it.
// A row is tapped to light it and show its one solid button; the button does the choice (tap, never hover: iOS). With one row it
// starts lit. Each row's button is always in the page, hidden until its row is lit, so its action and wording stay one place. The
// button says "Confirm ›" (the row already names the choice); its aria-label names the choice in full.
import { V } from './view.js';
import { portrait } from './art.js';
import { esc } from './shared.js';

/** "Match it (¥1,150 a week)" → ["Match it", "¥1,150 a week"]; a label with no bracket keeps it all. */
export const splitLabel = (label) => {
  const m = /^(.*?) \(([^()]*)\)$/.exec(label ?? '');
  return m ? [m[1], m[2]] : [label ?? '', ''];
};

/** The picture panel: art as given, else faces, else nothing (a dark panel with the caption). */
export const faceArt = (ops, size = 124) => ops.map((o) => portrait(o, { size })).join('');

/**
 * key: what the lit row is remembered by (the message id). art: an <svg>/<img> string. faces: true when art is a row of portraits.
 * cap, sub: the caption over the picture's foot. when: the deadline on the right of "Your call". rows: [{ id, title, line, cost,
 * tone ('out' | 'in' | 'risk' | ''), go: the button's attributes (data-action ...), goLabel, disabled, reason }]. foot: a muted line.
 * start: the row lit until the player taps one (a raid's planned answer); one row is always lit.
 */
export function choiceCard({ key, art = '', faces = false, cap = '', sub = '', when = '', rows, foot = '', start = null }) {
  const picked = V.choicePick?.startsWith(`${key}|`) ? V.choicePick.slice(key.length + 1) : null;
  const lit = rows.length === 1 ? rows[0].id : picked ?? start; // picked is '' once a lit row is tapped out
  const row = (r) => {
    const on = r.id === lit;
    return `<li class="chc__row ${on ? 'is-on' : ''} ${r.disabled ? 'is-off' : ''}">
        <button class="chc__pick" data-action="choice-pick" data-id="${esc(key)}|${esc(r.id)}" aria-pressed="${on}" ${rows.length === 1 ? 'tabindex="-1"' : ''}>
          <span class="chc__t">${esc(r.title)}</span>
          ${r.cost ? `<span class="chc__cost ${r.tone ? `is-${r.tone}` : ''}">${esc(r.cost)}</span>` : ''}
          ${r.line || r.reason ? `<span class="chc__line">${esc(r.disabled && r.reason ? r.reason : r.line)}</span>` : ''}
        </button>
        <button class="btn btn--key chc__go" ${r.go} ${r.disabled ? 'disabled' : ''} aria-label="${esc(r.goLabel ?? (r.cost ? `${r.title} · ${r.cost}` : r.title))}">Confirm<span class="btn__arr" aria-hidden="true">›</span></button>
      </li>`;
  };
  return `<div class="chcq"><section class="jx-panel chc ${lit ? 'is-picked' : ''}" aria-label="Your call">
      <div class="jx-ph chc__ph"><h3 class="jx-ph__t"><span class="jx-ph__pre">Decision // </span>Your call</h3>${when ? `<span class="jx-ph__r chc__when">${esc(when)}</span>` : ''}</div>
      <div class="chc__body">
      <div class="chc__art ${faces ? 'chc__art--faces' : ''}">${art}${cap ? `<p class="chc__cap">${esc(cap)}${sub ? `<small>${esc(sub)}</small>` : ''}</p>` : ''}</div>
      <div class="chc__side">
        <ul class="chc__rows">${rows.map(row).join('')}</ul>
      </div>
    </div></section></div>${foot ? `<p class="chc__foot muted small">${esc(foot)}</p>` : ''}`;
}
