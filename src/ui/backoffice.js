// Tong › Elders' Table (the stat line's slice 5, 2026-12-02): the four seats where our own old runners keep working off the jobs
// (core/backroom.js, core/seats.js, data/backroom.js). Each seat a card (2026-12-08): what it does, who sits there (their strength in
// words, what that gives, One last job, Let them go), or who could take it. The name on screen is NAMES.backOffice (src/config/names.js).

import { SEATS, SEAT_IDS, BACKROOM } from '../data/backroom.js';
import { seated, seatPower, seatWord, seatSteps, scoutCut, trainerRate, medicRate } from '../core/seats.js';
import { canOfferSeat, openSeats, backroomWages } from '../core/backroom.js';
import { statLabel } from '../data/stats.js';
import { NAMES } from '../config/names.js';
import { money } from '../core/money.js';
import { esc, face } from './shared.js';

const readsText = (seat) => SEATS[seat].reads.map((k) => (k === 'best' ? 'their best skill' : statLabel(k))).join(' + ');

/** What the seat gives today, in plain words (from core/seats.js, so it is what the rules use). */
function givesText(state, seat) {
  const steps = seatSteps(state, seat);
  if (!steps) return '';
  if (seat === 'scout') return scoutCut(state) >= 2 ? 'Reads exactly how good a runner can become.' : 'Reads more closely how good a runner can become.';
  if (seat === 'trainer') return `Training focus grows ${Math.round((trainerRate(state) - 1) * 100)}% faster.`;
  if (seat === 'medic') return `Injuries heal ${1 + medicRate(state)}× as fast at home.`;
  return `Bribes, the fixer and buyouts cost ${Math.round(BACKROOM.fixerPerStep * steps * 100)}% less, and one more job comes up each week.`;
}

/** The seat's strength as three steps and its word (never a number, as with Judgement). */
const strength = (state, seat, op) => {
  const n = seatSteps(state, seat) || 0;
  return `<span class="tx-strength"><span class="tx-steps" aria-hidden="true">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>${esc(seatWord(seatPower(op, seat)))}</span>`;
};

/** Who sits in the seat: face, name, age and draw, strength, what it gives today, and One last job · Let go. */
function sitter(state, seat, op) {
  return `
      <div class="tx-seat__who">${face(op)}<span><span class="tx-cap">${esc(op.handle)}</span>
        <span class="tx-sub">${esc(String(op.age))} · ${esc(money(Math.round(op.wage * BACKROOM.wageShare)))}/wk</span>${strength(state, seat, op)}</span></div>
      <p class="tx-seat__gives">${esc(givesText(state, seat))}</p>
      <div class="tx-seat__btns">
        <button class="tx-btn" data-action="seat-last-job" data-id="${esc(seat)}">One last job</button>
        <button class="tx-btn tx-btn--ghost" data-action="seat-let-go" data-id="${esc(seat)}" aria-label="Let ${esc(op.handle)} go">Let go</button>
      </div>`;
}

/** Someone who could take the seat: face, name, how they would do in it, and Seat them. */
function candidate(seat, op) {
  return `<li class="tx-seat__cand">${face(op, 'sm')}<span><b>${esc(op.handle)}</b> <span class="tx-sub">${esc(String(op.age))} · ${esc(seatWord(seatPower(op, seat)))} as ${esc(SEATS[seat].name)}</span></span>
      <button class="tx-btn" data-action="seat-take" data-id="${esc(`${op.id}|${seat}`)}" aria-label="Seat ${esc(op.handle)} as ${esc(SEATS[seat].name)}">Seat them</button></li>`;
}

/**
 * The Elders' Table sub-tab as cards (2026-12-08, the owner's pick B of docs/mockups/2026-12-07-tong/): one instrument panel, a card a
 * seat (Needs you's card: dot grid, ruler ticks, one cut corner): its label and what it reads, what it does, then who sits there or
 * who could. An empty seat's card has a dashed edge.
 */
export function renderBackOffice(state) {
  const ready = state.crew.filter((op) => canOfferSeat(state, op).ok);
  const open = openSeats(state);
  const filled = SEAT_IDS.filter((k) => seated(state, k)).length;
  return `
    <section class="jx-panel tx-table" aria-label="${esc(NAMES.backOffice)}">
      <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">${esc(NAMES.backOffice)} // </span>${filled} of ${SEAT_IDS.length} seats</h2><span class="jx-ph__r">${esc(money(backroomWages(state)))}/wk</span></div>
      <p class="tx-intro">Old hands keep working here: no jobs, a quarter of their wage, and each seat helps the whole crew. A seat opens to a runner at ${BACKROOM.offer.age}, after a year with us, or once injuries have worn them down. A runner who asks to retire can take a seat too.</p>
      <ul class="tx-seats">${SEAT_IDS.map((seat, i) => {
        const op = seated(state, seat);
        const away = state.backroom?.reserved?.[seat] ? state.crew.find((o) => o.id === state.backroom.reserved[seat]) : null;
        const body = op ? sitter(state, seat, op)
          : away ? `<p class="tx-sub">${esc(away.handle)} is out on one last job. The seat is kept for them.</p>`
            : ready.length ? `<ul class="tx-seat__cands">${ready.map((r) => candidate(seat, r)).join('')}</ul>`
              : '<p class="tx-sub">Empty. Nobody is ready for a seat yet.</p>';
        return `<li><div class="tx-seat ${op || away ? '' : 'is-empty'}">
          <p class="tx-seat__ch"><i class="jx-light ${op ? 'jx-light--new' : ''}" aria-hidden="true"></i><span aria-hidden="true">Seat.${String(i + 1).padStart(2, '0')} // </span><b>${esc(readsText(seat))}</b></p>
          <h3 class="tx-cap tx-seat__name">${esc(SEATS[seat].name)}</h3>
          <p class="tx-seat__does">${esc(SEATS[seat].does)}</p>
          ${body}
        </div></li>`;
      }).join('')}</ul>
      ${open.length ? '' : `<p class="tx-intro">Every seat at the ${esc(NAMES.backOffice)} is taken.</p>`}
    </section>`;
}
