// Tong's front page (2026-12-28, from docs/mockups/2026-12-27-tong-building/): "How we stand", four lines that each open the
// place to do something about it, and each hall's own building as a small picture in the list of halls.
import { tongStand } from '../core/stand.js';
import { billDue } from '../core/week.js';
import { backroomWages } from '../core/backroom.js';
import { hallIn } from '../core/halls.js';
import { buildingParts } from '../core/hallrooms.js';
import { statLabel } from '../data/stats.js';
import { money } from '../core/money.js';
import { sideScene } from './sideart.js';
import { sideLayout, raidAlarm } from './sideview.js';
import { shopUnder } from './sideskins.js';
import { hallMark } from './raidcards.js';
import { esc, hallLabel } from './shared.js';
import { state, V } from './view.js';

const cap = (t) => t.replace(/^./, (c) => c.toUpperCase());
const line = (title, sub, tap, tone = '', mark = '›') => `<li><button class="ts-line ${tone ? `is-${tone}` : ''}" ${tap}><span class="ts-line__t"><b>${esc(title)}</b><small>${esc(sub)}</small></span><span class="ts-line__go" aria-hidden="true">${mark}</span></button></li>`;

function peopleLine(p) {
  const rest = [[p.hurt, 'hurt'], [p.out, 'out'], [p.worn, 'worn out'], [p.other, 'can\'t go today'], [p.strained, 'ready but tired or hurt']].filter(([n]) => n).map(([n, w]) => `${n} ${w}`);
  return line(`${p.ready} of ${p.total} runners ready`, rest.length ? rest.join(' · ') : 'Nobody is hurt, out or tired', 'data-action="roster-open"', (p.hurt + p.worn + p.strained) * 2 >= p.total && p.total ? 'warn' : '');
}
function skillLine(k) {
  const sub = k.hurt ? `${k.hurt.op.handle} (${k.hurt.value}) is hurt. Next best: ${k.op.handle} (${k.value})` : `Our best at it is ${k.op.handle} (${k.value})`;
  return line(`Thinnest job skill: ${statLabel(k.stat)}`, sub, 'data-action="leads-open"', k.hurt ? 'warn' : '');
}
function hallLine(h, many) {
  const title = !h.defences ? `${cap(hallLabel(h.district))} has no defences` : many ? `Most at risk: ${hallLabel(h.district)}` : `${cap(hallLabel(h.district))} has ${h.defences} defence${h.defences === 1 ? '' : 's'}`;
  const bits = [h.home ? `${h.home} runner${h.home === 1 ? '' : 's'} home if a raid comes` : 'Nobody home if a raid comes', h.defences && many ? `${h.defences} defence${h.defences === 1 ? '' : 's'}` : '', `heat ${h.heat} of 10`];
  return line(title, bits.filter(Boolean).join(' · '), `data-action="hall-page" data-id="${esc(h.district)}" data-tab="build"`, h.atRisk && (!h.defences || !h.home) ? 'warn' : '');
}
/** What Sunday takes, under its line once tapped: the same sum as the top bar's (core/week.js billDue), by what it is for. */
function billRows() {
  const bill = billDue(state), elders = backroomWages(state);
  const row = (name, n, cls = '') => `<p class="${cls}"><span>${name}</span><b>${esc(money(n))}</b></p>`;
  return `<div class="tx-bill" id="ts-bill">${row('Wages', bill.wages - elders)}${elders ? row('Elders', elders) : ''}${row('Rent', bill.rent)}${row('Total', bill.total, 'tx-bill__sum')}</div>`;
}

/** Tong › Halls, first: how we stand. */
export function renderStand() {
  const s = tongStand(state), open = V.billsOpen;
  return `<section class="jx-panel ts" aria-label="How we stand">
      <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre">How we stand</span></h2></div>
      <ul class="ts-lines">
        ${peopleLine(s.people)}
        ${s.skill ? skillLine(s.skill) : ''}
        ${s.hall ? hallLine(s.hall, (state.halls ?? []).length > 1) : ''}
        ${line(s.bill.short ? `${money(s.bill.short)} short for Sunday's bills` : 'Sunday\'s bills are covered', `${money(s.bill.due)} due · ${money(s.bill.cash)} in hand`, `data-action="week-bills" aria-expanded="${open}" aria-controls="ts-bill"`, s.bill.short ? 'bad' : '', open ? '−' : '+')}
      </ul>${open ? billRows() : ''}
    </section>`;
}

// ---- each hall's own building, small --------------------------------------------------------------------------------------
const CROP = '0 40 1000 750'; // the signs, the roof and the top floor's left room (ui/sideart.js measures)
const pics = new Map();
/** The hall's main building as it is now, as an image: drawn once per layout and kept, so a redraw of the page costs nothing. The landmark where there is no page to draw on. */
export function hallPic(d, { raid = false } = {}) {
  const hall = hallIn(state, d), part = hall && buildingParts(hall)[0]?.id;
  if (!part || typeof document === 'undefined' || typeof URL.createObjectURL !== 'function') return hallMark(d, { raid });
  const { floors } = sideLayout(state, d, part);
  const place = { district: d, part, ...(raidAlarm(state, d) && shopUnder({ district: d, part }) ? { shut: true } : {}) };
  const key = JSON.stringify([place, floors]);
  if (!pics.has(key)) {
    if (pics.size > 12) { for (const url of pics.values()) URL.revokeObjectURL(url); pics.clear(); }
    pics.set(key, URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${CROP}" width="312" height="234">${sideScene(floors, 'hp', place).svg}</svg>`], { type: 'image/svg+xml' })));
  }
  return `<img class="ts-pic ${raid ? 'is-raid' : ''}" src="${pics.get(key)}" width="128" height="96" alt="" decoding="sync">`;
}
