// City: the map and its Tonight list, districts and a district's page, the Book (lore).
import { heatIn, HEAT_DISTRICTS } from '../core/heat.js';
import { hallIn, residents, bedsOf } from '../core/halls.js';
import { gangsOn, GANGS, GRUDGE } from '../core/gangs.js';
import { raidOn, openRaids, hallShut } from '../core/raids.js';
import { isOpeningJob } from '../data/halls.js';
import { NAMES } from '../config/names.js';
import { DISTRICTS, SAFEHOUSE_DISTRICT } from '../data/districts.js';
import { DISTRICT_CARDS, FACTIONS, STREET_FACTS, HISTORY } from '../data/city.js';
import { MISSIONS } from '../data/missions.js';
import { portrait } from './art.js';
import { MAP_DISTRICTS, MAP_W, MAP_H, cityMapView, cityMapTokens, cityMapInner, cityMap as drawCityMap } from './citymap.js';
import { mountCityModel } from './cityModel.js';
import { districtArt } from './districtArt.js';
import { landmark } from './landmarks.js';
import { calendar } from '../core/time.js';
import { districtOpen, jobView, templateById } from '../core/jobs.js';
import { activeRumour } from '../core/rumours.js';
import { money } from '../core/money.js';
import { crewsOut } from '../core/away.js';
import { sideTasksOut } from '../core/sidetasks.js';
import { renderTongs } from './tongs.js';
import { renderThreats, grudgeGauge, raidWhen } from './raidcards.js';
import { cityName, esc, face, districtName, daysLeft, rootBack, subTabs } from './shared.js';
import { expeditionsOut } from '../core/expeditions.js';
import { outRows, jobRow, tripRow, sideRow } from './outrows.js';
import { state, root, canGoBack, backLabel, V } from './view.js';

/** Jobs on the board right now, by district. */
const jobsIn = (key) => state.jobs.map((j) => ({ j, v: jobView(state, j) })).filter(({ v }) => v.tpl.district === key);
const cardFor = (key) => ({ ...DISTRICT_CARDS[key], locked: !districtOpen(state, key) });
/** Which gang's colour a district's turf stripe takes. */
const TURF_TONE = { 'Brass Anchor': 'sodium', 'Red Lantern': 'red', 'Silver Fan': 'violet', 'Veridian-Apex': 'cyan', 'Racing Association': 'orange' };

const TURF_HEX = { sodium: '#f2d541', red: '#ff3d5f', violet: '#b48cff', cyan: '#3de8d8', orange: '#ff9a3d' };

/** How many of the crew are out in a district right now: on the job you're watching, or away. */
function crewOutIn(key) {
  const am = state.activeMission;
  let n = am && !am.done && templateById(am.templateId)?.district === key ? am.crewIds.length : 0;
  for (const j of state.awayJobs ?? []) if (templateById(j.mission.templateId)?.district === key) n += j.mission.crewIds.length;
  return n;
}

export const turfHex = (key) => { const f = DISTRICTS[key]?.faction; return f ? TURF_HEX[TURF_TONE[f]] : null; };

/**
 * Who's out in a district, for the map's face tokens (command centre, part 2): crews away (calls
 * first), the job being watched, and side work, each with the hall their first runner lives in.
 */
function crewsOnMap(key) {
  const ops = (ids) => ids.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
  const from = (list) => list[0]?.hall ?? SAFEHOUSE_DISTRICT;
  const away = crewsOut(state).filter((c) => c.district === key).sort((a, b) => b.waiting - a.waiting)
    .map((c) => { const o = ops(c.crewIds); return { ops: o, call: c.waiting, side: false, from: from(o), progress: c.beats ? c.beatsDone / c.beats : 0.5 }; });
  const am = state.activeMission;
  const live = am && !am.done && !am.raid && !am.post && !am.expedition && templateById(am.templateId)?.district === key ? [{ ops: ops(am.crewIds), call: false, side: false, from: from(ops(am.crewIds)) }] : [];
  const side = sideTasksOut(state).filter((t) => t.district === key).map((t) => { const o = ops(t.crewIds); return { ops: o, call: false, side: true, from: from(o) }; });
  return [...away, ...live, ...side].filter((c) => c.ops.length).slice(0, 3);
}

/**
 * The map's districts as the drawing wants them (ui/citymap.js cityMapSvg): who lives where, crews out as face tokens,
 * heat, raids, jobs. `picked` is the district to light (City's pick); Today's feed asks with none (2026-11-28).
 */
export function mapDistricts(picked = V.cityDistrict) {
  const talk = activeRumour(state)?.district;
  return MAP_DISTRICTS.map((key) => {
    const card = cardFor(key);
    const jobs = card.locked ? 0 : jobsIn(key).length;
    const out = crewOutIn(key);
    const faction = DISTRICTS[key]?.faction;
    const home = key === SAFEHOUSE_DISTRICT;
    const hall = !home && !!hallIn(state, key); // another of the tong's halls (core/halls.js)
    return {
      key, locked: card.locked, selected: picked === key, jobs, out, home, hall, talk: talk === key, heat: card.locked ? 0 : heatIn(state, key),
      raid: raidOn(state, key) && raidOn(state, key).answer !== 'paid' ? (raidOn(state, key).called ? 'NOW' : calendar(raidOn(state, key)?.day).weekday.slice(0, 3).toUpperCase()) : null, // a raid ring (core/raids.js)
      name: cityName(key).replace(/^The /, ''),
      crews: card.locked ? [] : crewsOnMap(key), // face tokens on the map
      based: hallIn(state, key) ? residents(state, key).length : null, // ⌂ n here on the plate
      turf: card.locked ? null : turfHex(key),
      label: [cityName(key), card.locked ? 'locked' : `${jobs || 'no'} job${jobs === 1 ? '' : 's'} on the board`, faction && `${faction} turf`,
        home && 'the home hall is here', hall && 'a hall of ours is here', raidOn(state, key) && 'a raid is coming', heatIn(state, key) > 0 && `heat ${heatIn(state, key)} of 10`, out && `${out} of our runners out here`, talk === key && 'street talk about it'].filter(Boolean).join(', '),
    };
  });
}

function cityMap() {
  const districts = mapDistricts();
  // Drawn where it was last looking, then eased to the picked district or the whole city after render().
  V.mapTo = cityMapView(V.cityDistrict, V.mapAspect);
  const mapPx = root.querySelector('.citymap__view')?.clientWidth || Math.min(window.innerWidth - 40, 720);
  return drawCityMap(districts, esc, { portrait, view: V.mapView, mapPx, aspect: V.mapAspect });
}

/**
 * After render(): the faces sit off each label by the map's width on screen, which is only a guess
 * when City is drawn fresh (no map on the page yet to measure). If the drawn map came out a different
 * width, place the faces again for the real one, so they don't jump on the next draw (2026-12-04).
 */
export function refitCityMap(root) {
  placeCityMap(root);
  mountCityModel(root); // the painted city, under it (Today's small maps too)
}
function placeCityMap(root) {
  const el = root.querySelector('.citymap__view[data-px]');
  const g = el?.querySelector('svg.citymap .cm-tokens');
  const w = el?.clientWidth, h = el?.clientHeight;
  if (!g || !w || !h) return;
  // The box's shape: the map's own off a desktop, the frame's on one (.cx-cols.is-fit, 2026-12-16). When it changes, the
  // city is drawn again for the new shape (more water and mainland at its sides) and looked at the same way at once.
  const aspect = Math.round((w / h) * 1000) / 1000;
  if (Math.abs(aspect - (V.mapAspect ?? MAP_W / MAP_H)) > 0.005) {
    V.mapAspect = aspect;
    V.mapView = cityMapView(V.cityDistrict, aspect);
    V.mapTo = null;
    el.dataset.px = String(w);
    el.innerHTML = cityMapInner(mapDistricts(), esc, { portrait, view: V.mapView, pxPerUnit: w / V.mapView[2] });
    return;
  }
  if (Math.abs(w - +el.dataset.px) < 1) return;
  el.dataset.px = String(w);
  g.innerHTML = cityMapTokens(mapDistricts(), portrait, w / cityMapView(V.cityDistrict, V.mapAspect)[2]);
}

/**
 * City › Map is one screen on a desktop (owner, 2026-12-12; the rule of 2026-12-09, as ui/hallscreens.js fitHall): CSS makes the
 * map and its side column as tall as the window under where they start, and the side column scrolls inside. City › Tongs (with
 * the pyramid) and City › Runners the same since 2026-12-15: the pyramid's column and the table, the list and Ones to watch,
 * each scroll inside. A no-op elsewhere.
 */
export function fitCity(rootEl) {
  const box = rootEl?.querySelector?.('.cx-cols, .cx-tongs, .cx-runners');
  if (!box || typeof window === 'undefined') return;
  // A phone on its side: City › Map is one screen there too (2026-12-30); the CSS needs only where the page starts.
  const page = box.matches?.('.cx-cols') ? box.closest('.cx') : null;
  page?.style.setProperty('--cx-page', `${Math.round(page.getBoundingClientRect().top + (window.scrollY ?? 0))}px`);
  if (box.classList.contains('cx-tongs') && !box.querySelector('.py')) return; // the old ladder (no pyramid) scrolls with the page
  const top = box.getBoundingClientRect().top + (window.scrollY ?? 0);
  const fits = window.innerWidth >= 1100 && window.innerHeight >= 600 && window.innerHeight - top >= window.innerHeight * 0.6;
  box.classList.toggle('is-fit', fits);
  box.style.setProperty('--cx-top', `${Math.max(84, Math.round(top))}px`);
}

function renderOps() {
  const f = V.cityDistrict;
  const jobs = crewsOut(state).filter((c) => !f || c.district === f).sort((a, b) => b.waiting - a.waiting);
  const side = sideTasksOut(state).filter((t) => !f || t.district === f);
  const trips = expeditionsOut(state).filter((x) => !f || x.district === f);
  const raids = openRaids(state).filter((r) => !f || r.district === f);
  const any = crewsOut(state).length + sideTasksOut(state).length + expeditionsOut(state).length;
  const n = jobs.length + side.length + trips.length;
  const calls = jobs.filter((c) => c.waiting).length;
  return `${renderThreats(raids)}
    <section class="jx-panel ops cx-out" aria-label="Out now">
      <div class="jx-ph ops__head"><h2 class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Out now // </span>${n ? `${n} out${calls ? ` · ${calls} calling` : ''}` : 'Nobody out'}</h2>
        ${f ? `<span class="jx-ph__r"><button class="cx-filter" data-action="city-whole">${esc(cityName(f).replace(/^The /, ''))} only · show all</button></span>` : ''}</div>
      ${n ? `<div class="cx-out__rows">${outRows([...jobs.map(jobRow), ...trips.map(tripRow), ...side.map(sideRow)])}</div>`
        : `<p class="jx-empty muted small">${any ? `None of our runners are out in ${esc(cityName(f))}.` : 'Nobody is out. Crews you send away are followed here, day by day.'}</p>
           ${any ? '' : '<button class="jx-foot" data-action="nav" data-id="jobs">Find work ›<span>The job board</span></button>'}`}
    </section>`;
}

/**
 * The picked district's work, on the map's side column (2026-12-12, owner: Tonight "represents jobs", so it belongs on the map).
 * Nothing until a district is picked: the plates already count the jobs. Each job opens its plan; street talk about the
 * district shows here too.
 */
function workHere(key) {
  if (!key || !districtOpen(state, key)) return '';
  const now = jobsIn(key);
  const rumour = activeRumour(state);
  const talk = rumour?.district === key ? `<p class="cx-note muted small">Street talk: ${esc(rumour.text)}</p>` : '';
  return `<section class="jx-panel cx-work-here" aria-label="Work in ${esc(cityName(key))}">
      <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Work // </span>${now.length ? `${now.length} on the board` : 'None open'}</h2></div>
      ${now.length ? `<ul class="dsp-rows">${now.map(({ j, v }) => `<li><button class="dsp-row cx-job" data-action="open-job" data-id="${esc(j.id)}"><span class="dsp-row__text"><span class="dsp-row__title">${esc(v.title)}</span><span class="dsp-row__sub">${esc(daysLeft(j.expiresDay))}</span></span><span class="cx-job__pay">${esc(money(v.pay))}</span></button></li>`).join('')}</ul>`
        : '<p class="jx-empty muted small">No work on the board here right now. New work comes in through the week.</p>'}
      ${talk}
    </section>`;
}

/**
 * At home, beside the map on wide screens and under it on phones: who's in each hall, who's hurt, where it's warm.
 * (The old Tonight panel, a row per district with work, went 2026-12-12: the map's plates already count each
 * district's jobs, and picking one shows its work: see `workHere`.) Crews out, calls and raids are in Out now.
 */
function citySummary() {
  const icon = (k) => `<svg class="tonight__icon" viewBox="0 0 48 44" aria-hidden="true">${landmark(k, { x: 24, y: 44, size: 48, light: turfHex(k) ?? '#3de8d8' })}</svg>`;
  // Your people at home, hall by hall: who's in, who's hurt (the ones out are in Out now).
  const outIds = new Set([...(state.awayJobs ?? []).flatMap((j) => j.mission.crewIds), ...sideTasksOut(state).flatMap((t) => t.crewIds), ...expeditionsOut(state).flatMap((x) => x.crewIds)]);
  const halls = (state.halls ?? []).map((h) => {
    const who = residents(state, h.district).filter((o) => !outIds.has(o.id));
    const hurt = who.filter((o) => o.condition?.injury && o.condition.injury !== 'healthy').length;
    return `${who.length} in ${cityName(h.district)}${hurt ? ` (${hurt} hurt)` : ''}`;
  });
  const hot = HEAT_DISTRICTS.filter((d) => heatIn(state, d) > 0).sort((a, b) => heatIn(state, b) - heatIn(state, a));
  const halls2 = (state.halls ?? []).map((h) => {
    const who = residents(state, h.district).filter((o) => !outIds.has(o.id));
    const hurt = who.filter((o) => o.condition?.injury && o.condition.injury !== 'healthy').length;
    const heat = heatIn(state, h.district);
    return `<li><button class="dsp-row" data-action="hall-page" data-id="${esc(h.district)}" aria-label="${esc(`${who.length} in ${cityName(h.district)}${hurt ? `, ${hurt} hurt` : ''}`)}: open the hall">
      ${who.length ? `<span class="dsp-faces" aria-hidden="true">${who.slice(0, 4).map((op) => face(op, 'sm')).join('')}</span>` : `<span class="cx-home__ico" aria-hidden="true">${icon(h.district)}</span>`}
      <span class="dsp-row__text"><span class="dsp-row__title">${esc(cityName(h.district).replace(/^The /, ''))}</span><span class="dsp-row__sub">${who.length} in${hurt ? ` · ${hurt} hurt` : ''}</span></span>
      <span class="dsp-row__stamp ${heat >= 6 ? 'is-hot' : heat >= 3 ? 'is-warm' : ''}">${heat ? `Heat ${heat}` : 'Quiet'}</span></button></li>`;
  });
  return `
    <section class="cx-home" aria-label="At home">
      <h2 class="dsp-h">At home <span class="dsp-h__n">${esc(halls.join(' · '))}${outIds.size ? ` · ${outIds.size} out` : ''}.</span></h2>
      <ul class="dsp-rows">${halls2.join('')}</ul>
      <p class="cx-heat muted small">${hot.length ? `Heat: ${hot.map((d) => `${esc(districtName(d))} ${heatIn(state, d)}/10`).join(' · ')}.` : 'No heat anywhere.'}</p>
    </section>`;
}

/**
 * A district's page (City › Districts): what is happening there now (who is at the hall, our crews out, work open,
 * street talk, the gangs' grudge), then the district itself below it (its picture, pitch and the Book's write-up:
 * who runs it, police, 3am, custom, landmarks, kinds of work). The lore shows even when nothing is going on.
 */
function districtCard(key) {
  const c = cardFor(key);
  const turf = DISTRICTS[key]?.turf;
  const jobs = MISSIONS.filter((m) => m.district === key && !m.heistOnly).map((m) => m.name); // a heist's prep shows only when asked
  const kinds = MISSIONS.filter((m) => m.district === key && !isOpeningJob(m.id) && !m.heistOnly).map((m) => m.name);
  const out = crewOutIn(key);
  const art = districtArt(key);
  const heat = c.locked ? 0 : heatIn(state, key);
  const inText = NAMES.districtsInText?.[key] ?? cityName(key);
  const h = hallIn(state, key);
  const where = key === SAFEHOUSE_DISTRICT ? 'Our home hall' : h ? 'A hall of ours' : c.locked ? 'Locked' : 'No hall';
  const readout = (label, value) => `<div class="cx-read"><span class="cx-read__l">${esc(label)}</span><span class="cx-read__v">${value}</span></div>`;
  const hall = (() => {
    if (!h) return '';
    const who = residents(state, key);
    const raid = raidOn(state, key);
    return `<div class="citycard__hall">
        <h3 class="cx-sub"><span aria-hidden="true">Hall // </span><span class="sr-only">Our hall: </span>${who.length}/${bedsOf(h)} beds · level ${h.level}</h3>
        ${hallShut(state, key) || raid ? `<p class="small">${[hallShut(state, key) ? `<span class="citycard__shut">Shut after a raid until day ${h.shutUntil}</span>` : '', raid ? `<span class="citycard__raid">Raid ${esc(raidWhen(raid))}${raid.answer === 'paid' ? ', paid off' : ''}</span>` : ''].filter(Boolean).join(' · ')}</p>` : ''}
        ${who.length ? `<span class="citycard__faces">${who.map((op) => { const away = !!op.condition?.awayUntil && op.condition.awayUntil > state.day; return `<button class="citycard__face ${away ? 'is-out' : ''}" data-action="op-link" data-id="${esc(op.id)}" aria-label="${esc(op.handle)}${away ? ', out' : ''}">${face(op, 'sm')}</button>`; }).join('')}</span>` : '<p class="muted small">Nobody lives here yet.</p>'}
        <button class="jx-link citycard__hallbtn" data-action="hall-page" data-id="${esc(key)}">Manage the hall ›</button></div>`;
  })();
  const work = c.locked ? '' : (() => {
    const now = jobsIn(key);
    return `<div class="cx-work"><h3 class="cx-sub"><span aria-hidden="true">Work // </span>${now.length ? `${now.length} on the board` : 'None open'}</h3>
      ${now.length ? `<ul class="dsp-rows">${now.map(({ j, v }) => `<li><button class="dsp-row cx-job" data-action="open-job" data-id="${esc(j.id)}"><span class="dsp-row__text"><span class="dsp-row__title">${esc(v.title)}</span><span class="dsp-row__sub">${esc(daysLeft(j.expiresDay))}</span></span><span class="cx-job__pay">${esc(money(v.pay))}</span></button></li>`).join('')}</ul>`
        : jobs.length ? '<p class="small muted">No work on the board here right now. New work comes in through the week.</p>'
          : '<p class="small muted">Nobody here is hiring crews like yours yet.</p>'}</div>`;
  })();
  const talk = activeRumour(state)?.district === key ? `<div class="cx-talk"><h3 class="cx-sub"><span aria-hidden="true">Street // </span>Talk</h3><p class="talk-tag">Street talk: ${esc(activeRumour(state).text)}</p></div>` : '';
  return `<div class="jx cx cx-page">
    <section class="jx-panel citycard ${c.locked ? 'is-locked' : ''}" style="--turf:${turfHex(key) ?? 'var(--line)'}" aria-label="${esc(cityName(key))}">
      <div class="jx-ph">${canGoBack() ? `<button class="cx-back" data-action="back">‹ ${esc(backLabel())}</button>` : ''}
        <p class="jx-ph__t"><i class="jx-light cx-turf" aria-hidden="true"></i><span aria-hidden="true">District // </span><b>${esc(c.side.split(',')[0])}</b></p>
        ${turf ? `<span class="jx-ph__r citycard__turf">${esc(turf)}</span>` : ''}</div>
      <div class="cx-hero">${art ? `<div class="cx-hero__art" aria-hidden="true">${art}</div>` : ''}
        <h2 class="nomargin">${esc(cityName(key))} <span class="muted">${esc(c.chinese)}</span></h2>
        <p class="muted small cx-hero__side">${esc(c.side)}${turf ? ` · ${esc(turf)}` : ''}${key === SAFEHOUSE_DISTRICT ? ' · our home hall' : h ? ' · a hall of ours' : ''}${out ? ` · ${out} of our runners out here` : ''}${heat ? ` · heat ${heat}/10` : ''}</p></div>
      ${c.locked ? '' : `<div class="cx-reads">
        ${readout('Hall', esc(where))}
        ${readout('Out here', out ? `${out}` : '—')}
        ${readout('Work', `${jobsIn(key).length}`)}
        ${readout('Heat', `<span class="cx-heat-gauge ${heat >= 6 ? 'is-hot' : heat >= 3 ? 'is-warm' : ''}" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="${i < heat ? 'on' : ''}"></i>`).join('')}</span><span>${heat}/10</span>`)}
      </div>`}
      ${c.locked ? '' : gangsOn(key).map((g) => `<p class="small citycard__grudge">${esc(GANGS[g].short)} grudge: ${grudgeGauge(g)}${h ? ` <span class="muted">· from ${GRUDGE.raidAt} they may raid our hall here</span>` : ''}</p>`).join('')}
      ${hall}${work}${talk}
    </section>
    <section class="jx-panel citylore" aria-label="About ${esc(inText)}">
      <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">File // </span>About ${esc(inText)}</h2></div>
      <div class="citylore__body">
        <p class="body">${esc(c.pitch)}</p>
        ${c.locked ? `<p class="intel">${esc(c.teaser)}</p>` : ''}
        <dl class="cx-facts">
          <div><dt>Who runs it:</dt><dd>${esc(c.control)}</dd></div>
          <div><dt>Police:</dt><dd>${esc(c.police)}</dd></div>
          <div><dt>At 3am:</dt><dd>${esc(c.night)}</dd></div>
          <div><dt>Local custom:</dt><dd>${esc(c.custom)}</dd></div>
          <div><dt>Landmarks:</dt><dd><ul>${c.landmarks.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></dd></div>
          ${kinds.length ? `<div><dt>Kinds of work here:</dt><dd>${esc(kinds.join(', '))}</dd></div>` : ''}
        </dl>
      </div>
    </section>
  </div>`;
}

/**
 * Ops, the command centre (2026-11-05; its own tab 2026-11-06, owner: City "more seems like
 * lore"): the map, the picked district's card, everyone out, and the city tonight.
 */
/** City: what's happening out there. Sub-tabs Map · Districts · Tongs · Runners (the Anchor's list, its own tab since 2026-12-15); the Book is a link in the header. */
export function renderCity() {
  const tab = ['map', 'districts', 'tongs', 'runners'].includes(V.cityTab) ? V.cityTab : 'map';
  // A district's page, a tong's page and a name's profile each replace the sub-tab (and carry their own Back).
  if (tab === 'districts' && V.cityDistrict) return districtCard(V.cityDistrict);
  if (tab === 'tongs' && V.tongsView) return `<div class="jx cx cx-page">${renderTongs(state, V.tongsView, backLabel(), V.bookFilter)}</div>`;
  // Tongs has no panel title (2026-12-17): the lit sub-tab names it, and the table starts higher.
  const body = { map: renderCityMap, districts: renderDistricts, tongs: () => `<section class="jx-panel cx-tongs" aria-label="The other tongs">
      <div class="cx-tongs__body">${renderTongs(state, null, backLabel(), 'all', V.pyramidOpen)}</div></section>`,
    runners: () => `<div class="cx-runners">${renderTongs(state, 'book', '', V.bookFilter)}</div>` }[tab]();
  const hot = HEAT_DISTRICTS.filter((d) => heatIn(state, d) > 0).length;
  const out = crewsOut(state).length + sideTasksOut(state).length + expeditionsOut(state).length;
  return `${rootBack()}
    <div class="jx cx cx--${tab}">
      <div class="jx-head">
        <h1 class="sr-only">City</h1>
        ${subTabs('City sections', 'city-tab', [['map', 'Map'], ['districts', 'Districts'], ['tongs', 'Tongs'], ['runners', 'Runners']], tab)}
        <p class="jx-status">${esc(NAMES.city)} tonight · <b>${out || 'Nobody'}</b> out${hot ? ` · heat in <b>${hot}</b> district${hot === 1 ? '' : 's'}` : ''}</p>
        <button class="cx-booklink" data-action="book" aria-label="The Book: who's who and history">Book ›</button>
      </div>
      ${body}
    </div>`;
}

/** City › Map: the map with a district picked on it, Out now and Tonight. */
function renderCityMap() {
  const f = V.cityDistrict;
  // The frame is red while something on the map waits on the player (a crew calling, a raid warned and not paid off), teal
  // otherwise; its label says which in words (owner's pick H3, docs/mockups/2026-12-04-city-map-tablet/).
  const calls = crewsOut(state).filter((c) => c.waiting).length;
  const raids = openRaids(state).filter((r) => r.answer !== 'paid').length;
  const alarm = calls || raids ? [calls ? `${calls} calling` : '', raids ? `${raids} raid${raids === 1 ? '' : 's'} warned` : ''].filter(Boolean).join(' · ') : null;
  return `
      <div class="cols2 cols2--map cx-cols">
        <section class="dsp-needs cx-map ${alarm ? 'is-alarm' : ''}" aria-label="The city map${alarm ? `: ${esc(alarm)}` : ''}">
          <span class="dsp-frame__tab dsp-frame__tab--a" aria-hidden="true"></span><span class="dsp-frame__tab dsp-frame__tab--b" aria-hidden="true"></span>
          <span class="dsp-frame__side" aria-hidden="true"></span><span class="dsp-frame__hazard" aria-hidden="true"></span>
          <div class="dsp-frame"><div class="dsp-frame__in"><div class="dsp-frame__line"><div class="dsp-frame__card">
            <p class="dsp-needs__ch" aria-hidden="true">CH.03 // City grid // ${esc(alarm ?? `${NAMES.partner} watching`)}</p>
            <div class="cx-map__head"><h2 class="cx-map__h">${esc(f ? cityName(f).replace(/^The /, '') : 'The map')} <small>${esc(f ? 'Picked on the map' : `${NAMES.city} tonight · tap a district`)}</small></h2>
              ${f ? `<span class="mappick"><button class="cx-filter" data-action="district-open" data-id="${esc(f)}">Open the district ›</button></span>` : ''}</div>
            <div class="cx-map__body">${cityMap()}</div>
          </div></div></div></div>
        </section>
        <div class="jx-side">${workHere(f)}${renderOps()}${citySummary()}</div>
      </div>`;
}

/** City › Districts: a card for each district, opening its page (districtCard: what's there now, then the rest). */
function renderDistricts() {
  const open = MAP_DISTRICTS.filter((k) => districtOpen(state, k)).sort((a, b) => (b === SAFEHOUSE_DISTRICT) - (a === SAFEHOUSE_DISTRICT));
  const locked = MAP_DISTRICTS.filter((k) => !districtOpen(state, k));
  const card = (k, n) => {
    const c = cardFor(k);
    const jobs = jobsIn(k).length;
    const heat = c.locked ? 0 : heatIn(state, k);
    const tags = c.locked ? [['dim', 'Locked']] : [hallIn(state, k) ? ['new', k === SAFEHOUSE_DISTRICT ? 'Home hall' : 'Our hall'] : null, jobs ? ['warn', `${jobs} job${jobs === 1 ? '' : 's'}`] : null, crewOutIn(k) ? ['new', `${crewOutIn(k)} out`] : null, heat ? [heat >= 3 ? 'warn' : 'dim', `Heat ${heat}`] : null].filter(Boolean);
    const bits = [hallIn(state, k) ? `${residents(state, k).length} at our hall` : '', crewOutIn(k) ? `${crewOutIn(k)} of ours out` : '', jobs ? `${jobs} job${jobs === 1 ? '' : 's'} open` : '', heat ? `heat ${heat}/10` : ''].filter(Boolean);
    const art = c.locked ? null : districtArt(k);
    return `<li><button class="jx-card districtrow ${c.locked ? 'is-locked' : ''}" data-action="district-open" data-id="${esc(k)}" style="--turf:${turfHex(k) ?? 'var(--line)'}">
      ${art ? `<span class="districtrow__art" aria-hidden="true">${art}</span>` : ''}
      <span class="jx-card__ch"><i class="jx-light cx-turf" aria-hidden="true"></i><span aria-hidden="true">Dist.${String(n + 1).padStart(2, '0')} // </span><b>${esc(c.side.split(',')[0])}</b>${DISTRICTS[k]?.turf ? ` <span aria-hidden="true">//</span> ${esc(DISTRICTS[k].turf)}` : ''}</span>
      <span class="jx-card__top"><strong class="districtrow__name">${esc(cityName(k))}</strong><span class="districtrow__zh">${esc(c.chinese)}</span></span>
      ${c.locked ? `<span class="districtrow__teaser muted small">${esc(c.teaser)}</span>` : bits.length ? `<span class="sr-only">${esc(bits.join(' · '))}</span>` : `<span class="districtrow__teaser muted small">${esc(c.side)}</span>`}
      ${tags.length ? `<span class="districtrow__tags" aria-hidden="true">${tags.map(([t, w]) => `<span class="jx-tag jx-tag--${t}">${esc(w)}</span>`).join('')}</span>` : ''}
    </button></li>`;
  };
  return `<section class="jx-panel cx-districts" aria-label="Districts">
      <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Districts // </span>${open.length} open</h2><span class="jx-ph__r">${locked.length} locked</span></div>
      <ul class="list list--cols districts">${[...open, ...locked].map(card).join('')}</ul>
    </section>`;
}

/** The Book (was the Lore tab): Who's who and History. The districts moved to City › Districts pages and the clients to Jobs › Clients pages (navigation rework, step 4). */
const LORE_TABS = { factions: "Who's who", history: 'History' };

export function renderLore() {
  const tab = LORE_TABS[V.loreTab] ? V.loreTab : 'factions';
  const groups = [...new Set(FACTIONS.map((f) => f.group))];
  const body = {
    factions: () => `
      <div class="cols2 cols2--flow">
      ${groups.map((g) => `
        <div>
          <h2>${esc(g)}</h2>
          <ul class="list list--plain">
            ${FACTIONS.filter((f) => f.group === g).map((f) => `
              <li><strong>${esc(f.name)}</strong> <span class="muted small">· ${esc(f.where)}</span><br>
                ${f.gang ? `<span class="small">Their grudge: ${grudgeGauge(f.gang)}</span><br>` : f.name.startsWith('The Brass Anchor') ? '<span class="small muted">Never raids a tong\'s hall.</span><br>' : ''}
                <span class="small">${esc(f.line)}</span><br>
                <span class="muted small">Rumour: ${esc(f.rumour)}</span></li>`).join('')}
          </ul>
        </div>`).join('')}
      </div>`,
    history: () => `
      <div class="cols2">
      <div>
      <h2>Everyone knows</h2>
      <ul class="list list--plain small">${STREET_FACTS.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
      </div>
      <div>
      <h2>A short history</h2>
      <ul class="list list--plain small">${HISTORY.map((h) => `<li><strong>${esc(h.year)}</strong> ${esc(h.text)}</li>`).join('')}</ul>
      </div>
      </div>`,
  }[tab]();
  return `<div class="jx cx cx-page cx-book">
      <div class="jx-head">
        ${canGoBack() ? `<button class="cx-back" data-action="back">‹ ${esc(backLabel())}</button>` : ''}
        <h1 class="cityhead">${esc(NAMES.city)} <span class="muted">燈籠灣</span> <span class="muted small">2057</span></h1>
        <div class="subtabs" role="group" aria-label="Lore sections">
          ${Object.entries(LORE_TABS).map(([k, label]) => `<button class="subtab ${k === tab ? 'is-on' : ''}" data-action="lore-tab" data-id="${k}" aria-pressed="${k === tab}">${esc(label)}</button>`).join('')}
        </div>
      </div>
      <section class="jx-panel cx-book__body" aria-label="${esc(LORE_TABS[tab])}">
        <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Book // </span>${esc(LORE_TABS[tab])}</h2></div>
        <div class="cx-book__in">${body}</div>
      </section>
    </div>`;
}
