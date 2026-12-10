// Tong: the halls list, a hall's own page (compound, raid card, posts), and the tab's header.
import { heatIn } from '../core/heat.js';
import { hallIn, residents, bedsOf, canOpenHall, nextHallExpansion, buyPrice, canMove, freeBeds } from '../core/halls.js';
import { openRaids, defenceCut, raidOn, defencesIn, defenders, hallShut, raidThreat, postAssignments } from '../core/raids.js';
import { HALL_SITES, HOME_HALL } from '../data/halls.js';
import { rankOf } from '../core/tong.js';
import { pyramidOn, ourPlace, ordinal } from '../core/pyramid.js';
import { TONG_RANKS, TONG_EXPLAINER } from '../data/tong.js';
import { hallBuildLine, buildingsOf, planSvg, buildGrid, compoundOverlay, raidWaysFor, planKey, buildSheet, buildPalette, defenceLine } from './hallbuild.js';
import { hallMap, partAt, floorUsed, floorOf, canAddBeds } from '../core/hallbuild.js';
import { buildingPanel } from './hallinside.js';
import { renderSideView, floorButton } from './sideview.js';
import { hasCompoundArt } from './compoundArt.js';
import { ROOMS } from '../data/hallBuild.js';
import { siteHeight } from '../data/sites.js';
import { PIECES } from '../data/hallBuild.js';
import { availability } from '../core/crew.js';
import { money } from '../core/money.js';
import { renderArmoury } from './gear.js';
import { hallMark, raidWhen, hallRaid } from './raidcards.js';
import { districtArt } from './districtArt.js';
import { DISTRICT_CARDS } from '../data/city.js';
import { unseenGear } from '../core/gear.js';
import { backroomWages, canOfferSeat, openSeats } from '../core/backroom.js';
import { esc, cityName, face, statusChip, infoText, subTabs, gearUi, hallLabel } from './shared.js';
import { state, backLabel, openInfo, V } from './view.js';
import { tongNameOf, TONG_NAME_MAX } from '../core/tongname.js';
import { renderBackOffice } from './backoffice.js';
import { NAMES } from '../config/names.js';

// --- the hall page's wide layout and art (2026-11-09) ---
/** Is the screen wide enough for the hall page's two columns, with the build tools in the right one? */
export const wideHall = () => typeof matchMedia === 'function' && !!matchMedia('(min-width: 1100px)').matches;
/** A build view scoped to the compound (defences, outside) or to one building (its rooms): `scope` 'compound' or a part id. */
export const newBuildView = (district, scope = 'compound') => ({ district, cell: null, piece: null, rot: 0, picked: null, tab: scope === 'compound' ? 'post' : 'room', scope });

// --- Tong › Halls ------------------------------------------------------
// The halls as a ledger (owner's pick C of docs/mockups/2026-12-07-tong/, 2026-12-08): one instrument panel, a row a hall (its
// landmark, the name and what's built, beds, level, rent, heat), then the districts we could open as rows with their price.
// On a phone each row stacks and labels its numbers.

/** Ten steps of heat, green, amber from 3, red from 6 (the word is beside it, so it reads without the colour). */
const heatSteps = (h) => `<span class="tx-steps tx-steps--heat ${h >= 6 ? 'is-hot' : h >= 3 ? 'is-warm' : ''}" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="${i < h ? 'on' : ''}"></i>`).join('')}</span>`;
/** One cell a bed, lit for each one slept in. */
const bedBar = (n, max) => `<span class="tx-beds" aria-hidden="true">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
/** What's built in a hall as chips: rooms teal, defences plain, and the raid threat they cut. */
function builtChips(h, cut) {
  const n = {};
  for (const b of h.build ?? []) n[b.piece] = (n[b.piece] ?? 0) + 1;
  const chips = Object.entries(n).map(([id, k]) => `<span class="tx-chip ${PIECES[id]?.kind === 'room' ? 'tx-chip--teal' : ''}">${k > 1 ? `${k} ` : ''}${esc(PIECES[id]?.name ?? id)}</span>`);
  if (cut) chips.push(`<span class="tx-chip tx-chip--teal">Raid threat −${cut}</span>`);
  return chips.length ? chips.join('') : '<span class="tx-chip tx-chip--dim">Nothing built</span>';
}
const sideOf = (d) => (DISTRICT_CARDS[d]?.side ?? '').split(',')[0];

/** Tong › Halls: our halls, then the districts we could open one in. */
function renderHalls() {
  const halls = state.halls ?? [];
  const sites = Object.entries(HALL_SITES).filter(([d, site]) => site.deposit != null && !hallIn(state, d));
  const lbl = (t) => `<small class="tx-lbl">${t}</small>`;
  return `
    <section class="jx-panel tx-halls" aria-label="Our halls">
      <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Halls // </span>${halls.length} of ${halls.length + sites.length} districts</h2></div>
      <div class="tx-th" aria-hidden="true"><span></span><span>Hall · built</span><span>Beds</span><span>Lv</span><span>Rent</span><span>Heat</span><span></span></div>
      <ul class="tx-tbl">${halls.map((h) => {
        const d = h.district;
        const who = residents(state, d);
        const heat = heatIn(state, d);
        const raid = raidOn(state, d);
        const live = !!raid && raid.answer !== 'paid' && !raid.done;
        const notes = [hallShut(state, d) ? `<span class="tx-warn">Shut until day ${h.shutUntil}</span>` : '', live ? `<span class="tx-red">Raid ${esc(raidWhen(raid))}</span>` : ''].filter(Boolean);
        return `<li><button class="tx-tr ${live ? 'is-raid' : ''}" data-action="hall-page" data-id="${esc(d)}" aria-label="The ${esc(cityName(d))} hall: ${who.length} of ${bedsOf(h)} beds, level ${h.level}${heat ? `, heat ${heat} of 10` : ''}${live ? ', a raid is coming' : ''}">
          ${hallMark(h.district, { raid: live })}
          <span class="tx-tr__name"><span class="tx-cap">${esc(cityName(d))}${d === HOME_HALL ? '<span class="tx-home">Home</span>' : ''}${h.owned ? '<span class="tx-home tx-home--ours">Ours</span>' : ''}</span>
            <span class="tx-sub">${esc(sideOf(d))} · ${floorUsed(h)} of ${floorOf(h)} floor space used${notes.length ? ` · ${notes.join(' · ')}` : ''}</span>
            <span class="tx-chips">${builtChips(h, defenceCut(state, d))}</span></span>
          <span class="tx-rdline">
            <span class="tx-rd tx-rd--beds">${lbl('Beds')}<span class="tx-num">${who.length}/${bedsOf(h)}</span>${bedBar(who.length, bedsOf(h))}</span>
            <span class="tx-rd">${lbl('Lv')}<span class="tx-num">${h.level}</span></span>
            <span class="tx-rd"><span class="tx-num tx-amber">${h.owned ? 'Ours' : `${esc(money(h.rent))}<small class="tx-unit">/wk</small>`}</span></span>
            <span class="tx-rd">${lbl('Heat')}${heatSteps(heat)}<span class="tx-mono">${heat}</span></span>
          </span>
          <span class="tx-go" aria-hidden="true">›</span>
        </button></li>`;
      }).join('')}</ul>
    </section>
    ${sites.length ? `<section class="jx-panel tx-open" aria-label="Open a hall">
      <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Open a hall // </span>${sites.length} district${sites.length === 1 ? '' : 's'}</h2></div>
      <p class="tx-intro">A hall in another district gives us beds and people there. It also means more rent and more to look after.</p>
      <div class="tx-th tx-th--open" aria-hidden="true"><span></span><span>District</span><span>Upfront</span><span>Rent</span><span>Beds</span><span></span></div>
      <ul class="tx-tbl">${sites.map(([d, site]) => {
        const can = canOpenHall(state, d);
        return `<li class="tx-tr tx-tr--open">
          ${hallMark(d, { dim: true })}
          <span class="tx-tr__name"><span class="tx-cap">${esc(cityName(d))}</span><span class="tx-sub">${esc(site.place)}</span></span>
          <span class="tx-rdline">
            <span class="tx-rd">${lbl('Upfront')}<span class="tx-num tx-amber">${money(site.deposit)}</span></span>
            <span class="tx-rd"><span class="tx-num tx-amber">${money(site.rent)}<small class="tx-unit">/wk</small></span></span>
            <span class="tx-rd"><span class="tx-num">${site.beds}</span>${lbl('beds')}</span>
          </span>
          <span class="tx-act">${can.ok ? `<button class="tx-btn" data-action="open-hall" data-id="${esc(d)}">Open the hall</button>` : `<span class="tx-why"><span aria-hidden="true">▲ </span>${esc(can.reason)}</span>`}</span>
        </li>`;
      }).join('')}</ul>
    </section>` : ''}`;
}

/**
 * A hall's own page (owner, 2026-11-07: halls are per district, so each gets its place): where it
 * is, its plan as built, who sleeps there and moving people in, Build, Expand and Buy. Opened from
 * Crew › Halls or the district's card on Ops, and shown on that tab.
 */
export function renderHallPage(d) {
  const h = hallIn(state, d);
  const who = residents(state, d);
  const x = nextHallExpansion(state, d);
  const price = buyPrice(state, d);
  const raid = raidOn(state, d);
  const live = raid && raid.answer !== 'paid' && !raid.done;
  const movers = state.crew.filter((o) => (o.hall ?? HOME_HALL) !== d && canMove(state, o.id, d).ok);
  const free = freeBeds(state, d);
  const wide = wideHall();
  const ui = { esc, money, cityName };
  const art = hasCompoundArt(d); // the compound's picture shades what isn't ours yet itself
  const site = hallMap(d);
  const buildings = buildingsOf(state, d);
  // The compound (default) or the inside of one of its buildings (2026-11-09).
  const bld = V.hallInside ? buildings.find((b) => b.id === V.hallInside) ?? null : null;
  const scope = bld ? bld.id : 'compound';
  // Two modes (2026-11-12): looking (the default: buildings, who is in them, what's next) and building.
  // The plan's tap grid is live inside a building, and on the compound once Start building is pressed
  // (wide screens; a phone has its own Build screen).
  const mine = V.buildView && V.buildView.district === d && V.buildView.scope === scope;
  // Inside a building (save v117): its floors and room slots (ui/hallinside.js), not the plan's squares.
  const view = bld ? null : wide && mine && V.buildView.on ? V.buildView : null;
  const pick = bld && V.roomPick?.district === d && V.roomPick.part === bld.id ? (V.roomPick.slot === 'floor' ? 'floor' : V.roomPick.slot == null ? null : { slot: V.roomPick.slot }) : null;
  const vb = `0 0 360 ${siteHeight(site)}`;
  // Inside a building (2026-12-10, owner: "You go with yours"): the building from the side with its people (ui/sideview.js); a
  // tap on a room picks it as main's building board did, and the side column says what it is and what can be built.
  const sv = bld ? renderSideView(state, d, bld.id, { pick: pick && pick !== 'floor' ? pick.slot : null }) : null;
  const planBox = bld ? `${floorButton(state, d, bld.id, pick)}${sv.scene}<p class="sv-key small muted"><span>Every floor at once · the fire escape is the stair</span><span>Tap a room to build or fit it out · tap someone for their card</span></p>` : `<div class="bplan hallpage__plan">${planSvg(state, d, { compound: true })}${view
    ? buildGrid(state, view, esc, art)
    : `<svg class="bgrid" viewBox="${vb}">${compoundOverlay(state, d, { esc, art, tap: true })}${raidWaysFor(state, d)}</svg>`}</div>`;
  const buildNote = bld ? ''
    : view ? `<button class="btn btn--block hallpage__start" data-action="build-done">Done</button>`
    : `<button class="btn btn--primary btn--block hallpage__start" data-action="build-hall" data-id="${esc(d)}">Build defences ›</button><p class="small muted">Defences go on the compound outside. To build rooms, open a building.</p>`;
  const movein = free && movers.length ? `
      <details class="hallmove"><summary class="btn btn--ghost btn--block">Move someone in <span class="muted small">· ${free} free ${free === 1 ? 'bed' : 'beds'}</span></summary>
      <p class="muted small">They settle in today and are free tomorrow.</p>
      <div class="stack">${movers.map((op) => `<button class="btn btn--ghost" data-action="move-hall" data-id="${esc(`${op.id}|${d}`)}">${esc(op.handle)} <span class="muted small">· from ${esc(cityName(op.hall ?? HOME_HALL))}</span></button>`).join('')}</div></details>` : '';
  const nDef = defencesIn(state, d);
  // The buildings as cards: name, who sleeps there, the rooms built. Locked ones say when they open.
  const cards = `<h2>Buildings</h2><ul class="bcards">${(site.parts ?? []).filter((p) => p.inside).map((p) => {
    const b = buildings.find((y) => y.id === p.id);
    if (!b) return `<li class="bcard is-locked"><strong>${esc(p.name)}</strong> <span class="muted small">${x?.part === p.id ? `next · ${money(p.cost)}` : `opens at level ${p.lvl}`}</span><p class="small muted">${esc(p.about)}</p></li>`;
    return `<li class="bcard"><button class="bcard__main" data-action="hall-building" data-id="${esc(b.id)}" aria-label="${esc(`Open ${b.name}`)}">
      <span class="bcard__top"><strong>${esc(b.name)}</strong><span class="bcard__go">Open ›</span></span>
      <span class="bcard__faces">${b.who.map((op) => face(op, 'sm')).join('') || '<span class="muted small">Nobody sleeps here</span>'}</span>
      <span class="small">${b.beds} ${b.beds === 1 ? 'bed' : 'beds'} · ${b.rooms.length ? esc(b.rooms.join(', ')) : '<span class="muted">no rooms built</span>'}</span></button></li>`;
  }).join('')}</ul>`;
  const outside = (site.parts ?? []).filter((p) => !p.inside).map((p) => {
    const held = p.lvl <= h.level;
    const n = (h.build ?? []).filter((b) => PIECES[b.piece]?.kind === 'defence' && partAt(site, b.x, b.y)?.id === p.id).length;
    return `<li class="sec ${held ? '' : 'is-locked'}"><strong>${esc(p.name)}</strong> <span class="muted small">${held ? `${n} ${n === 1 ? 'defence' : 'defences'}` : x?.part === p.id ? `next · ${money(p.cost)}` : `opens at level ${p.lvl}`}</span><br><span class="small ${held ? '' : 'muted'}">${esc(p.about)}</span></li>`;
  }).join('');
  // Inside a building (on Build): back to the compound, the building's name and who sleeps there.
  const buildHead = bld ? `<button class="linkbtn" data-action="hall-compound">‹ The compound</button>
        <div class="hallpage__head"><div><h2 class="btitle">${esc(bld.name)} · building</h2><p class="muted small">The ${esc(cityName(d).replace(/^The /, ''))} hall · ${bld.who.length} of ${bld.beds} ${bld.beds === 1 ? 'bed' : 'beds'} slept in · tap a room to change it</p></div></div>` : '';
  // B of docs/mockups/2026-12-08-hall-page/ (owner, 2026-12-09: "Yes add the switcher and rename the tab, then build B"): Tong's
  // instrument look. The head: back, the switcher between our halls, the four tabs (Status, was Overview), a status line. On Status,
  // Crew and Grow the hall's file leads (its district's street, full width, and six readouts); Build keeps the plan and its tools.
  const tab = bld || view ? 'build' : HALL_TABS.some(([k]) => k === V.hallTab) ? V.hallTab : 'overview';
  const name = `The ${cityName(d).replace(/^The /, '')} hall`;
  const card = DISTRICT_CARDS[d] ?? {};
  const hurt = who.filter((op) => !['healthy', 'light'].includes(op.condition.injury ?? 'healthy')).length;
  const heat = heatIn(state, d);
  const home = defenders(state, d).length;
  const halls = state.halls ?? [];
  const switcher = halls.length > 1 ? `<div class="hx-switch" role="group" aria-label="Our halls">${halls.map((x) => `<button class="hx-switch__b ${x.district === d ? 'is-on' : ''}" data-action="hall-switch" data-id="${esc(x.district)}" aria-pressed="${x.district === d}">${esc(cityName(x.district).replace(/^The /, ''))}${raidOn(state, x.district) && raidOn(state, x.district).answer !== 'paid' ? '<i class="hx-raid__dot" aria-hidden="true"></i><span class="sr-only"> (raid warned)</span>' : ''}</button>`).join('')}</div>` : '';
  const status = `<b>${esc(name)}</b> · level ${h.level} · <b>${who.length}/${bedsOf(h)}</b> beds · ${h.owned ? 'ours, no rent' : `${esc(money(h.rent))}/wk`}${hallShut(state, d) ? ` · <span class="tx-warn">shut until day ${h.shutUntil}</span>` : ''}${live ? ` · <span class="hx-red">raid ${esc(raidWhen(raid))}</span>` : ''}`;
  const head = `<div class="jx-head"><h1 class="sr-only">${esc(name)}</h1><button class="cx-back hx-back" data-action="back">‹ ${esc(backLabel())}</button>
      ${switcher}${subTabs('Hall sections', 'hall-tab', HALL_TABS, tab)}<p class="jx-status">${status}</p></div>`;
  const steps = (n, max, cls = '') => `<span class="tx-steps ${cls}" aria-hidden="true">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  const read = (l, v, cls = '') => `<div class="cx-read"><span class="cx-read__l">${esc(l)}</span><span class="cx-read__v ${cls}">${v}</span></div>`;
  const street = tab === 'build' ? null : districtArt(d);
  const file = `<section class="jx-panel hx-file" aria-label="${esc(name)}">
      <div class="jx-ph"><p class="jx-ph__t"><i class="jx-light" aria-hidden="true"></i><span class="jx-ph__pre" aria-hidden="true">Hall // </span><b>${esc((card.side ?? '').split(',')[0])}</b></p><span class="jx-ph__r">${d === HOME_HALL ? '<span class="tx-home">Home</span>' : ''}${h.owned ? '<span class="tx-home tx-home--ours">Ours</span>' : ''}</span></div>
      <div class="cx-hero">${street ? `<div class="cx-hero__art" aria-hidden="true">${street}</div>` : ''}<h2 class="nomargin">${esc(name)} <span class="muted">${esc(card.chinese ?? '')}</span></h2>
        <p class="muted small cx-hero__side">${esc(HALL_SITES[d]?.place ?? '')} · ${floorUsed(h)} of ${floorOf(h)} floor space used</p></div>
      <div class="cx-reads hx-reads">${read('Beds', `${who.length}/${bedsOf(h)} ${bedBar(who.length, bedsOf(h))}`)}${read('Home', home)}${read('Hurt', hurt, hurt ? 'is-bad' : '')}${read('Defences', nDef)}${read('Rent', h.owned ? 'none' : esc(money(h.rent)), 'is-amber')}${read('Heat', `${heat} ${heatSteps(heat)}`)}</div></section>`;
  const panel = (pre, t, body, r = '', cls = '') => `<section class="jx-panel ${cls}"><div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">${pre} // </span>${t}</h2>${r ? `<span class="jx-ph__r">${r}</span>` : ''}</div><div class="hx-body">${body}</div></section>`;
  const inside = (site.parts ?? []).filter((p) => p.inside);
  const lockedWord = (p) => (x?.part === p.id ? `Next · ${money(p.cost)}` : `Opens at level ${p.lvl}`);
  const roomChips = (b) => (b.rooms.length ? b.rooms.map((r) => `<span class="tx-chip tx-chip--teal">${esc(r)}</span>`).join('') : '<span class="tx-chip tx-chip--dim">No rooms yet</span>');
  // Status: a raid first, then the buildings (each opens on Build) beside the ground outside.
  const bCards = `<ul class="hx-cards">${inside.map((p) => {
    const b = buildings.find((y) => y.id === p.id);
    if (!b) return `<li><div class="hx-card is-locked"><div class="hx-card__top"><span class="tx-cap">${esc(p.name)}</span><span class="tx-why">${esc(lockedWord(p))}</span></div><p class="hx-card__about">${esc(p.about)}</p></div></li>`;
    return `<li><button class="hx-card" data-action="hall-building" data-id="${esc(b.id)}" aria-label="${esc(`Open ${b.name}`)}"><span class="hx-card__top"><span class="tx-cap">${esc(b.name)}</span><span class="tx-go" aria-hidden="true">Open ›</span></span>
      <span class="hx-faces">${b.who.map((op) => face(op, 'sm')).join('') || '<span class="tx-sub">Nobody sleeps here</span>'}</span>
      <span><b class="tx-num">${b.who.length}/${b.beds}</b> ${bedBar(b.who.length, b.beds)}</span><span class="tx-chips">${roomChips(b)}</span></button></li>`;
  }).join('')}</ul>`;
  const outShort = `<ul class="hx-out">${(site.parts ?? []).filter((p) => !p.inside).map((p) => {
    const held = p.lvl <= h.level;
    const n = (h.build ?? []).filter((b) => PIECES[b.piece]?.kind === 'defence' && partAt(site, b.x, b.y)?.id === p.id).length;
    return `<li class="${held ? '' : 'is-locked'}"><span class="tx-cap">${esc(p.name)}</span>${held ? `<span><b class="tx-num">${n}</b> <small class="hx-st">${n === 1 ? 'defence' : 'defences'}</small></span>` : `<span class="tx-why">${esc(lockedWord(p))}</span>`}</li>`;
  }).join('')}</ul><p class="hx-def bdef">${defenceLine(state, d)}</p>`;
  const raidPanel = live || (raid && raid.answer === 'paid' && !raid.done) ? hallRaid(raid, { threat: raidThreat(state, d, raid), cut: defenceCut(state, d), posts: postsPanel(d, raid) }) : '';
  const statusTab = `${raidPanel}<div class="hx-pair hx-fill">${panel('Buildings', `${buildings.length} of ${inside.length} open`, bCards)}${panel('Outside', `${nDef} ${nDef === 1 ? 'defence' : 'defences'}`, outShort)}</div>`;
  // Crew: a card a sleeper, a dashed card a free bed, then who could move in.
  const sleeps = (op) => buildings.find((b) => b.who.some((w) => w.id === op.id))?.name;
  const crewCards = who.map((op) => `<li><button class="hx-card" data-action="open-op" data-id="${esc(op.id)}" aria-label="${esc(`${op.name} "${op.handle}", ${op.tier ?? ''} ${op.role}`)}"><span class="hx-who">${face(op)}<span><span class="tx-cap">${esc(op.handle)}</span><span class="tx-sub">${esc(op.name)} · ${esc(op.tier ?? '')} ${esc(op.role)} · ${op.age}</span></span></span>
      ${statusChip(availability(state, op))}${sleeps(op) ? `<span class="tx-sub">Sleeps in ${esc(sleeps(op))}</span>` : ''}</button></li>`).join('')
    + Array.from({ length: free }, () => '<li><div class="hx-card is-free">Free bed</div></li>').join('');
  const moveIn = free && movers.length ? panel('Move someone in', `${free} free ${free === 1 ? 'bed' : 'beds'}`, `<p class="tx-intro">They settle in today and are free tomorrow.</p>
      <ul class="hx-out hx-movers">${movers.map((op) => `<li><span class="hx-who">${face(op, 'sm')}<span><span class="tx-cap">${esc(op.handle)}</span><span class="tx-sub">${esc(op.tier ?? '')} ${esc(op.role)} · from ${esc(cityName(op.hall ?? HOME_HALL))}</span></span></span>
        <button class="tx-btn" data-action="move-hall" data-id="${esc(`${op.id}|${d}`)}" aria-label="${esc(`Move ${op.handle} in`)}">Move in</button></li>`).join('')}</ul>`) : '';
  const crewTab = `<div class="hx-pair hx-fill">${panel('Who sleeps here', `${who.length} of ${bedsOf(h)} beds`, `<ul class="hx-cards">${crewCards}</ul>`)}${moveIn}</div>`;
  // Grow: Expand and Buy as two offers with their numbers, or what is missing.
  const offer = (pre, t, nums, note, button, short) => panel(pre, esc(t), `<div class="tx-nums">${nums.map(([l, v, c]) => `<span><small class="tx-lbl">${esc(l)}</small><b class="${c}">${esc(v)}</b></span>`).join('')}</div>
      <div class="hx-offer__act"><p>${note}</p>${short > 0 ? `<span class="tx-why">▲ ${esc(money(short))} short</span>` : button}</div>`, '', 'hx-offer');
  const growTab = `<div class="hx-offers">${x
    ? offer('Expand', x.partName ? `take ${x.partName.replace(/^The /, 'the ')}` : `+${x.beds} beds`, [['Beds', `+${x.beds}`, ''], ['Costs', money(x.cost), 'tx-amber'], ['Rent', x.rentIncrease ? `+${money(x.rentIncrease)}/wk` : 'no change', x.rentIncrease ? 'tx-amber' : '']],
      esc(site.parts?.find((p) => p.id === x.part)?.about ?? ''), x.full ? `<span class="tx-why">▲ ${esc(x.full)}</span>` : `<button class="tx-btn" data-action="expand-hall" data-id="${esc(d)}">Expand · ${esc(money(x.cost))}</button>`, x.full ? 0 : x.cost - state.cash)
    : panel('Expand', 'the whole block is ours', '<p class="tx-intro">Nothing left to take here.</p>')}
    ${h.extraBeds ? '' : (() => { const c = canAddBeds(state, d); return offer('Bunks', 'two more beds', [['Beds', `+${ROOMS.extraBeds}`, ''], ['Costs', money(ROOMS.extraCost), 'tx-amber'], ['Rent', 'no change', '']],
      'Bunks two high: a small dorm made up to four, or a new one in an empty room. Once a hall.', c.ok ? `<button class="tx-btn" data-action="beds-add" data-id="${esc(d)}">Bunks · ${esc(money(ROOMS.extraCost))}</button>` : `<span class="tx-why">▲ ${esc(c.reason)}</span>`, 0); })()}
    ${price == null ? '' : offer('Buy', 'the place', [['Costs', money(price), 'tx-amber'], ['Rent after', 'none', ''], ['Pays back', `${Math.ceil(price / Math.max(1, h.rent))} wks`, '']],
      'Ours for good: no more rent, and nobody can put us out.', `<button class="tx-btn" data-action="buy-hall" data-id="${esc(d)}">Buy · ${esc(money(price))}</button>`, price - state.cash)}</div>
    <p class="tx-intro">In hand: <b>${esc(money(state.cash))}</b></p>`;
  const buildMap = bld ? planBox : `${planBox}${planKey(state, d, { building: !!view, compound: true })}${buildNote}${cards}`;
  const roomTitle = pick === 'floor' ? 'Add a floor' : pick ? 'This room' : 'The building';
  const buildSide = `${bld ? `<h2>${roomTitle}</h2>${buildingPanel(state, d, bld.id, pick)}<h2>Who's where <span class="muted small">${sv.here} in this building · ${bld.who.length}/${bld.beds} beds</span></h2>${sv.who}${movein}` : postsPanel(d, raid)}
        ${view
    ? `<h2>Build defences <span class="muted small">floor ${floorUsed(h)}/${floorOf(h)}</span></h2>${buildSheet(state, view, ui)}${buildPalette(state, view, ui)}`
    : `${!bld && mine && V.buildView.part ? buildSheet(state, V.buildView, ui) : ''}`}
        ${bld || view ? '' : `<h2>Defences <span class="muted small">${nDef} ${nDef === 1 ? 'piece' : 'pieces'}</span></h2>
        <p class="small bdef">${defenceLine(state, d)}</p><h2>Outside</h2><ul class="secs">${outside}</ul>`}`;
  // Build: the plan and its tools as before (inside a building, or building defences in place, too).
  const buildTab = `<section class="jx-panel hallpage hx-build hx-fill ${wide ? 'is-wide' : ''} ${bld ? 'is-inside is-side' : ''} ${view && !bld ? 'is-building' : ''}">
      ${bld ? `<div class="hx-build__head">${buildHead}</div>` : `<div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Plan // </span>the compound</h2><span class="jx-ph__r">floor ${floorUsed(h)}/${floorOf(h)}</span></div>`}
      <div class="hallpage__cols is-build"><div class="hallpage__map">${buildMap}</div><div class="hallpage__side">${buildSide}</div></div></section>`;
  return `<div class="jx tx hx hx-hallpage">${head}<div class="hx-main">${tab === 'build' ? buildTab : `${file}${tab === 'crew' ? crewTab : tab === 'grow' ? growTab : statusTab}`}</div></div>`;
}

const HALL_TABS = [['overview', 'Status'], ['crew', 'Crew'], ['build', 'Build'], ['grow', 'Grow']];

/**
 * Who stands where if the raid comes by the front gate (2026-11-12): one row per post built on the hall, with
 * the runner on it (ours to set; left alone, the best at home fill them) and a button to hand it to the next.
 * '' with no raid warned or no posts built.
 */
function postsPanel(d, r) {
  if (!r || r.answer === 'paid' || r.done) return '';
  const list = postAssignments(state, d, r);
  if (!list.length) return '';
  const rows = list.map((a) => `<li class="postrow ${a.op ? '' : 'is-empty'}"><span class="postrow__main"><strong>${esc(a.name)}</strong> <span class="muted small">${esc(PIECES[a.piece].name.toLowerCase())}${a.high ? ' · from above' : ''}</span><br>${a.op ? `${face(a.op, 'sm')} <span class="small">${esc(a.op.handle)}</span>` : '<span class="small postrow__none">Nobody</span>'}</span>
      <button class="btn btn--ghost" data-action="raid-post" data-id="${esc(`${r.id}|${a.slot}`)}" aria-label="${esc(`Change who stands at ${a.name}`)}">Change ›</button></li>`).join('');
  return `<h2>Posts <span class="muted small">if they come by the front gate</span></h2><ul class="postlist">${rows}</ul>`;
}

/**
 * Tong: what we've built, in the instrument look (2026-12-08; owner's picks in docs/mockups/2026-12-07-tong/: C, the ledger, for
 * Halls and the Armoury; B, cards, for the Elders' Table). The head is Today's week row with the status line and Rename; the side
 * column holds the rank (our division and place, 2026-12-09) as a ladder, the week's costs and Needs you.
 */
export function renderTong() {
  const tab = ['halls', 'armoury', 'office'].includes(V.tongTab) ? V.tongTab : 'halls';
  const halls = (state.halls ?? []).length;
  const rank = rankOf(state);
  const place = pyramidOn(state) ? ourPlace(state) : null;
  const body = tab === 'halls' ? renderHalls()
    : tab === 'office' ? renderBackOffice(state)
      : renderArmoury({ ...gearUi, embedded: true, tab: V.armouryTab, stashOpen: V.stashOpen, sellPick: V.sellPick, subTabs, face }, state);
  return `
    <div class="jx tx">
      <div class="jx-head">
        <h1 class="sr-only">Tong</h1>
        ${subTabs('Tong sections', 'tong-tab', [['halls', 'Halls'], ['armoury', 'Armoury'], ['office', NAMES.backOffice]], tab)}
        <p class="jx-status"><b>${esc(tongNameOf(state))}</b> · ${esc(rank.name)} tong${place ? `, ${ordinal(place.place)} of ${place.of}` : ''} · <b>${halls}</b> hall${halls === 1 ? '' : 's'} · <b>${residentsTotal()}/${totalBeds()}</b> beds</p>
        ${V.tongNaming !== null ? '' : '<button class="tx-rename" data-action="tong-rename" aria-label="Rename the tong"><span class="tx-rename__w">Rename </span>✎</button>'}
      </div>
      ${V.tongNaming !== null ? `<div class="tongname tongname--edit tx-naming">
        <input id="tongname" class="tongname__input" type="text" maxlength="${TONG_NAME_MAX}" autocomplete="off" aria-label="Your tong's name" value="${esc(V.tongNaming)}">
        <button class="btn btn--primary" data-action="tong-name-save">Save</button>
        <button class="btn" data-action="tong-name-cancel">Cancel</button>
      </div>` : ''}
      <div class="jx-cols tx-cols">
        <div class="tx-main">${body}</div>
        ${tongSide(rank, place)}
      </div>
    </div>`;
}

/**
 * Tong's side column: the rank (the division) as a ladder with our place on its table, the week's costs, and Needs you. Nothing here
 * repeats the head or the halls (owner, 2026-12-10): beds are on the status line and each hall's row, cash in the top bar.
 */
function tongSide(rank, place) {
  const halls = state.halls ?? [];
  const ri = TONG_RANKS.findIndex((r) => r.id === rank.id);
  const next = TONG_RANKS[ri + 1];
  const rent = halls.reduce((n, h) => n + (h.owned ? 0 : h.rent), 0);
  const elders = backroomWages(state);
  const unseen = unseenGear(state).length;
  const ready = state.crew.filter((op) => canOfferSeat(state, op).ok);
  const seats = openSeats(state).length;
  const raids = openRaids(state).filter((r) => r.answer !== 'paid' && hallIn(state, r.district));
  const needs = [
    ...raids.map((r) => [hallMark(r.district, { raid: true }), `A raid on ${hallLabel(r.district)}`, raidWhen(r), 'hall-page', r.district, 'Raid', 'is-red']),
    unseen ? [`<span class="tx-ic" aria-hidden="true">${unseen}</span>`, 'New in the stash', `${unseen} piece${unseen === 1 ? '' : 's'} nobody has looked at`, 'tong-tab', 'armoury', 'Armoury', ''] : null,
    ready.length && seats ? [face(ready[0], 'sm'), `${ready[0].handle} could take a seat`, `${seats} seat${seats === 1 ? '' : 's'} empty at the table`, 'tong-tab', 'office', 'Table', ''] : null,
  ].filter(Boolean);
  return `<aside class="jx-side tx-side">
      <section class="dsp-needs tx-week" aria-label="What the tong costs a week">
        <span class="dsp-frame__tab dsp-frame__tab--a" aria-hidden="true"></span><span class="dsp-frame__tab dsp-frame__tab--b" aria-hidden="true"></span>
        <span class="dsp-frame__side" aria-hidden="true"></span><span class="dsp-frame__hazard" aria-hidden="true"></span>
        <div class="dsp-frame"><div class="dsp-frame__in"><div class="dsp-frame__line"><div class="dsp-frame__card">
          <p class="dsp-needs__ch" aria-hidden="true">Week // Due Sunday</p>
          <h2 class="dsp-needs__h tx-week__h">What the tong costs</h2>
          <div class="tx-nums"><span><small class="tx-lbl">Rent / wk</small><b class="tx-amber">${esc(money(rent))}</b></span><span><small class="tx-lbl">${esc(NAMES.backOffice.replace(/^The /, '').replace(/' Table$/, ''))} / wk</small><b class="tx-amber">${esc(money(elders))}</b></span><span><small class="tx-lbl">Total / wk</small><b>${esc(money(rent + elders))}</b></span></div>
        </div></div></div></div>
      </section>
      <section class="jx-panel" aria-label="Rankings">
        <div class="jx-ph"><p class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Tong // </span>Rankings</p>
          <span class="jx-ph__r">${esc(rank.name)} <button class="infobtn ${openInfo.has('tong') ? 'is-on' : ''}" data-action="info" data-id="tong" aria-expanded="${openInfo.has('tong')}" aria-label="What's a tong?">i</button></span></div>
        ${infoText('tong', TONG_EXPLAINER)}
        <div class="tx-rungs" role="img" aria-label="${esc(rank.name)}, division ${ri + 1} of ${TONG_RANKS.length} from the bottom">
          <div class="tx-rungs__g" aria-hidden="true">${TONG_RANKS.map((r, i) => `<i class="${i === ri ? 'is-ours' : i < ri ? 'on' : ''}"></i>`).join('')}</div>
          <p class="tx-rungs__ends" aria-hidden="true"><span>${esc(TONG_RANKS[0].name)}</span><span>${esc(TONG_RANKS[TONG_RANKS.length - 1].name)}</span></p>
        </div>
        <p class="tx-next">${place ? `<b>${ordinal(place.place)}</b> of ${place.of} in the ${esc(rank.name)}. ` : ''}${next ? `Finish high on the table to move up to the <b>${esc(next.name)}</b>.` : 'We are as high as a tong goes.'}</p>
        ${place ? '<button class="jx-link" data-action="our-table">See the full rankings ›</button>' : ''}
      </section>
      ${needs.length ? `<section class="tx-need" aria-label="Needs you"><h2 class="dsp-h">Needs you <span class="dsp-h__n">${needs.length}</span></h2>
        <ul class="dsp-rows">${needs.map(([pic, t, sub, action, id, tag, cls]) => `<li><button class="dsp-row" data-action="${action}" data-id="${esc(id)}">${pic}<span class="dsp-row__text"><span class="dsp-row__title">${esc(t)}</span><span class="dsp-row__sub">${esc(sub)}</span></span><span class="dsp-row__stamp ${cls}">${esc(tag)}</span></button></li>`).join('')}</ul></section>` : ''}
    </aside>`;
}
const totalBeds = () => (state.halls ?? []).reduce((n, h) => n + bedsOf(h), 0);
const residentsTotal = () => (state.halls ?? []).reduce((n, h) => n + residents(state, h.district).length, 0);

/**
 * A hall's page is one screen on a desktop (owner, 2026-12-09: as Football Manager does). CSS makes the page a column as tall as
 * the window under where it starts, and its last panels fill what is left and scroll inside; this sets where it starts, and on
 * Build sizes the plan to the height its column has (the plan is drawn to its width). Only when that leaves most of the window;
 * on a short screen the page scrolls, as before. A no-op elsewhere (as ui/jobs.js fitBoard).
 */
export function fitHall(rootEl) {
  const box = rootEl?.querySelector?.('.hx-hallpage');
  if (!box || typeof window === 'undefined') return;
  const top = box.getBoundingClientRect().top + (window.scrollY ?? 0);
  const fits = window.innerWidth >= 1100 && window.innerHeight >= 600 && window.innerHeight - top >= window.innerHeight * 0.6;
  box.classList.toggle('is-fit', fits);
  box.style.setProperty('--hx-top', `${Math.max(84, Math.round(top))}px`);
  // a building from the side (2026-12-10): as wide as the column lets the whole building show at once, never under 560px
  const side = box.querySelector('.hx-build .sv-scene');
  if (side) {
    if (!fits) { side.style.maxWidth = ''; return; }
    const col = side.closest('.hallpage__map'), ar = side.offsetWidth / Math.max(1, side.offsetHeight);
    const room = col.clientHeight - (side.getBoundingClientRect().top - col.getBoundingClientRect().top + col.scrollTop) - (col.querySelector('.sv-key')?.offsetHeight ?? 0) - 16;
    side.style.maxWidth = `${Math.max(560, Math.floor(room * ar))}px`;
    return;
  }
  const plan = box.querySelector('.hx-build .hallpage__plan');
  const vb = plan?.querySelector('svg.siteplan')?.viewBox?.baseVal;
  if (!plan || !vb?.height) return;
  if (!fits) { plan.style.maxWidth = ''; return; }
  const col = plan.closest('.hallpage__map');
  const key = plan.nextElementSibling;
  const room = col.clientHeight - (key?.offsetHeight ?? 0) - 12;
  plan.style.maxWidth = `${Math.max(260, Math.floor((room * vb.width) / vb.height))}px`;
}
