// Tong › Back office (the stat line's slice 5, 2026-12-02): the four seats where our own old runners keep working off the jobs
// (core/backroom.js, core/seats.js, data/backroom.js). Each seat: what it does, who sits there (their strength in words, what that gives,
// One last job, Let them go), or who could take it. The name on screen is NAMES.backOffice (src/config/names.js).

import { SEATS, SEAT_IDS, BACKROOM } from '../data/backroom.js';
import { seated, seatPower, seatWord, seatSteps, scoutCut, trainerRate, medicEvery } from '../core/seats.js';
import { canOfferSeat, openSeats } from '../core/backroom.js';
import { statLabel } from '../data/stats.js';
import { NAMES } from '../config/names.js';
import { money } from '../core/money.js';
import { esc, face } from './shared.js';

const readsText = (seat) => SEATS[seat].reads.map((k) => (k === 'best' ? 'their best skill' : statLabel(k))).join(' + ');

/** What the seat gives today, in plain words (from core/seats.js, so it is what the rules use). */
function givesText(state, seat) {
  const steps = seatSteps(state, seat);
  if (!steps) return '';
  if (seat === 'scout') return scoutCut(state) >= 2 ? 'Reads a ceiling right.' : 'Reads a ceiling a step closer.';
  if (seat === 'trainer') return `Training focus grows ${Math.round((trainerRate(state) - 1) * 100)}% faster.`;
  if (seat === 'medic') return `An extra day off an injury every ${medicEvery(state)} days at home.`;
  return `Bribes, the fixer and buyouts ${Math.round(BACKROOM.fixerPerStep * steps * 100)}% cheaper; one more job a week.`;
}

function sitterRow(state, seat, op) {
  return `
    <li class="gearrow seatrow">
      <span class="seatrow__face">${face(op, 'sm')}</span>
      <span class="gearrow__main"><span class="gearrow__head"><strong>${esc(op.handle)}</strong> <span class="muted small">${esc(String(op.age))}</span></span>
        <span class="gearrow__eff">${esc(seatWord(seatPower(op, seat)))} · ${esc(givesText(state, seat))}</span>
        <span class="gearrow__sub muted small">${esc(money(Math.round(op.wage * BACKROOM.wageShare)))} a week</span></span>
      <span class="seatrow__btns">
        <button class="btn gearrow__btn" data-action="seat-last-job" data-id="${esc(seat)}">One last job</button>
        <button class="btn btn--ghost gearrow__btn" data-action="seat-let-go" data-id="${esc(seat)}">Let go</button>
      </span>
    </li>`;
}

function candidateRow(state, seat, op) {
  return `
    <li class="gearrow seatrow">
      <span class="seatrow__face">${face(op, 'sm')}</span>
      <span class="gearrow__main"><span class="gearrow__head"><strong>${esc(op.handle)}</strong> <span class="muted small">${esc(String(op.age))}</span></span>
        <span class="gearrow__eff">${esc(seatWord(seatPower(op, seat)))} as ${esc(SEATS[seat].name)}</span></span>
      <button class="btn gearrow__btn" data-action="seat-take" data-id="${esc(`${op.id}|${seat}`)}">Seat them</button>
    </li>`;
}

/** The Back office sub-tab. */
export function renderBackOffice(state) {
  const ready = state.crew.filter((op) => canOfferSeat(state, op).ok);
  const open = openSeats(state);
  return `
    <p class="muted small">Old hands keep working here: no jobs, half their wage, and each seat helps the whole crew. A seat opens to a runner at ${BACKROOM.offer.age}, after a year with us, or once injuries have worn them down; one who asks to retire can take one too.</p>
    ${SEAT_IDS.map((seat) => {
      const op = seated(state, seat);
      const away = state.backroom?.reserved?.[seat] ? state.crew.find((o) => o.id === state.backroom.reserved[seat]) : null;
      const body = op ? `<ul class="list list--plain gearlist">${sitterRow(state, seat, op)}</ul>`
        : away ? `<p class="small">${esc(away.handle)} is out for one last job; the seat waits for them.</p>`
          : ready.length ? `<ul class="list list--plain gearlist">${ready.map((r) => candidateRow(state, seat, r)).join('')}</ul>`
            : '<p class="muted small">Empty. Nobody is ready for a seat yet.</p>';
      return `
      <h3 class="gear__slot">${esc(SEATS[seat].name)} <span class="muted">· ${esc(readsText(seat))}</span></h3>
      <p class="small seat__does">${esc(SEATS[seat].does)}</p>
      ${body}`;
    }).join('')}
    ${open.length ? '' : `<p class="muted small">Every seat in the ${esc(NAMES.backOffice.toLowerCase())} is taken.</p>`}`;
}
