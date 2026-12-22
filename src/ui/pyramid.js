// The city pyramid on City › Tongs (step 2, 2026-12-05; the owner's look, docs/mockups/2026-12-05-city-pyramid round 11,
// C1): our division as a night-sky card under a string of lanterns, the six divisions as a list (a lantern each, one size,
// in its division's colour), and one division's table beside it. Reads core/pyramid.js pyramidView only; words from
// data/pyramid.js PYRAMID_TEXT. Tap a division to open its table; tap a tong to open its page.
import { pyramidView, ordinal } from '../core/pyramid.js';
import { DIVISION_COLOUR, DIVISION_INK, NUMERAL, ROMAN, PYRAMID_TEXT as T, STAKES } from '../data/pyramid.js';
import { seal } from './seal.js';
import { tongNameOf } from '../core/tongname.js';
import { infoButton, infoText } from './shared.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
const bare = (name) => String(name).replace(/^The /, '');

/** A paper lantern in a division's colour, lit (a glow); a numeral on its belly. Flat planes, light from the right (ART.md). */
export function lantern(i, w = 30, txt = '') {
  const c = DIVISION_COLOUR[i]; const h = Math.round(w * 1.3);
  return `<svg class="py-lan" viewBox="0 0 40 52" width="${w}" height="${h}" aria-hidden="true">
    <rect x="19.3" y="-4" width="1.4" height="10" fill="#c9a14a"/><rect x="12" y="6" width="16" height="3.5" fill="#c9a14a"/>
    <ellipse cx="20" cy="27" rx="21" ry="21" fill="${c}" opacity="0.42" filter="url(#py-glow)"/>
    <ellipse cx="20" cy="27" rx="15.5" ry="18" fill="${c}"/>
    <path d="M20 9.5 Q11 27 20 44.5 M20 9.5 Q29 27 20 44.5" fill="none" stroke="#000" stroke-opacity="0.18" stroke-width="1"/>
    <ellipse cx="25" cy="27" rx="7" ry="15" fill="#fff" opacity="0.16"/>
    <rect x="12" y="44" width="16" height="3.5" fill="#c9a14a"/><rect x="18.5" y="47.5" width="3" height="5" fill="#e2a23f"/>
    ${txt ? `<text x="20" y="33" text-anchor="middle" font-size="15" font-family="serif" font-weight="700" fill="${DIVISION_INK[i]}">${txt}</text>` : ''}
  </svg>`;
}

const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><filter id="py-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter><filter id="py-haze"><feGaussianBlur stdDeviation="14"/></filter></defs></svg>';

/** The string over the card: a cord and six whole lanterns, one in each division's colour. */
function lanternString() {
  const xs = [0.09, 0.26, 0.42, 0.58, 0.74, 0.91];
  const sag = (f) => 12 + 30 * (1 - ((f - 0.5) / 0.5) ** 2);
  return `<div class="py-string" aria-hidden="true"><svg class="py-cord" viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M0 10 Q50 72 100 10" fill="none" stroke="#4a3a5a" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>${xs.map((f, k) => `<span style="left:${f * 100}%;top:${Math.round(sag(f) - 4)}px">${lantern(k, 20)}</span>`).join('')}</div>`;
}

/** Rooftops with upturned eaves and a pagoda now and then; cyan windows. Flat planes, the right side lit. */
function rooftops(W = 420, H = 96) {
  const row = (base, fill, lit, seed, scale) => {
    let x = -10; let s = '';
    for (let i = 0; x < W + 10; i++) {
      const w = (34 + ((i * seed * 17) % 30)) * scale; const h = (18 + ((i * seed * 29) % 34)) * scale; const y = base - h; const rh = 9 * scale;
      if (i % 5 === 2) {
        for (let k = 0; k < 3; k++) { const ww = w * (1 - k * 0.22); const yy = y - k * 15 * scale; const cx = x + w / 2;
          s += `<rect x="${cx - ww / 2 + 3}" y="${yy}" width="${ww - 6}" height="${15 * scale}" fill="${fill}"/>`;
          s += `<polygon points="${cx - ww / 2 - 6},${yy - 1} ${cx},${yy - rh} ${cx},${yy + 2} ${cx - ww / 2 + 2},${yy + 2}" fill="${fill}"/><polygon points="${cx + ww / 2 + 6},${yy - 1} ${cx},${yy - rh} ${cx},${yy + 2} ${cx + ww / 2 - 2},${yy + 2}" fill="${lit}"/>`; }
      }
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h + 4}" fill="${fill}"/>`;
      s += `<polygon points="${x - 6},${y - 1} ${x + w * 0.2},${y - rh} ${x + w / 2},${y - rh} ${x + w / 2},${y + 2} ${x + 2},${y + 2}" fill="${fill}"/><polygon points="${x + w + 6},${y - 1} ${x + w * 0.8},${y - rh} ${x + w / 2},${y - rh} ${x + w / 2},${y + 2} ${x + w - 2},${y + 2}" fill="${lit}"/>`;
      for (let k = 0; k < 3; k++) if (((i + k) * seed) % 3 === 0) s += `<rect x="${x + 6 + k * 10 * scale}" y="${y + 7 * scale}" width="${4 * scale}" height="${5 * scale}" fill="#7fe8ff" opacity="0.5"/>`;
      x += w - 1;
    }
    return s;
  };
  return `<svg class="py-roofs" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${row(H - 26, '#0d0a16', '#1a1428', 3, 0.8)}${row(H, '#06050a', '#1a1428', 7, 1)}</svg>`;
}

/** The night behind the card: magenta and cyan haze. */
const sky = '<svg class="py-sky" viewBox="0 0 420 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><ellipse cx="90" cy="330" rx="160" ry="60" fill="#ff2f8f" opacity="0.24" filter="url(#py-haze)"/><ellipse cx="340" cy="260" rx="120" ry="50" fill="#18d6e8" opacity="0.18" filter="url(#py-haze)"/></svg>';

/** Our division's card: the kicker, its name, our place large, and three stats. From 900px only (a phone has `placeStrip`). */
function heroCard(state, v) {
  const o = v.ours; const i = o.division;
  const line = o.top ? [String(o.place === 1 ? '—' : o.place - 1), T.stats.top] : [o.gap > 0 ? String(o.gap) : '0', T.stats.line];
  return `<div class="py-hero">${sky}${lanternString()}${rooftops()}
    <div class="py-badge">${lantern(i, 40, NUMERAL[i])}</div>
    <p class="py-kick">${esc(fill(T.kicker, { numeral: NUMERAL[i], roman: ROMAN[i] }))}</p>
    <h3>${esc(bare(o.name))}</h3>
    <p class="py-big"><b>${esc(ordinal(o.place))}</b><span>/ ${o.of}</span></p>
    <div class="py-stats"><div><b>${o.standing}</b><span>${esc(T.stats.standing)}</span></div><div><b>${esc(line[0])}</b><span>${esc(line[1])}</span></div><div><b>${esc(T.weeks(v.settleWeeks))}</b><span>${esc(T.stats.settle)}</span></div></div>
  </div>`;
}

/** The six divisions, top first: a lantern each, the name, the threat (and their best place on the Anchor's list), the count. Tap to open its table. */
function divisionList(v) {
  return `<ul class="py-list" aria-label="The divisions">${[...v.divisions].reverse().map((d) => {
    const sub = d.ours ? fill(T.rowOurs, { place: ordinal(v.ours.place) }) : fill(d.bestRank ? T.rowBest : T.rowOther, { level: d.level, rank: d.bestRank });
    return `<li><button class="py-row${d.ours ? ' is-ours' : ''}${d.index === v.open ? ' is-open' : ''}" style="--c:${DIVISION_COLOUR[d.index]}" data-action="pyramid-open" data-id="${d.index}" aria-pressed="${d.index === v.open}">
      <span class="py-row__lan">${lantern(d.index, 30, NUMERAL[d.index])}</span>
      <span class="py-row__what"><b>${esc(bare(d.name))}</b><small>${esc(sub)}</small></span>
      <span class="py-row__c">${d.count}<small>${esc(T.tongs)}</small></span><em aria-hidden="true">›</em>
      ${d.ours ? `<span class="py-here">${esc(T.you)}</span>` : ''}</button></li>`;
  }).join('')}</ul>`;
}

const formPips = (f) => `<span class="py-form" aria-label="${esc(T.cols.form)}: ${esc(f.join(', '))}">${f.map((k) => `<i class="${k}"></i>`).join('')}</span>`;
const grade = (b) => (b ? `<span class="py-grade${b.rank <= 10 ? ' g-top' : ''}">#${b.rank}</span> ${esc(b.name)}` : '');

/**
 * The table's foot (2026-12-16, owner's pick C of docs/mockups/2026-12-16-tongs-compact): the first sentence shows, the rest
 * (how standing works, what the division does to pay) opens under it on a tap of the (i).
 */
function footBlock(foot, stakes) {
  const cut = foot.indexOf('. ');
  const first = cut < 0 ? foot : foot.slice(0, cut + 1);
  const rest = `${T.intro} ${cut < 0 ? '' : foot.slice(cut + 2)} ${stakes}`.trim();
  return `<div class="py-foot"><p class="py-foot__line">${infoButton('py-foot', 'How standing and the divisions work')}<span>${esc(first)} <span class="py-foot__rule">${esc(T.rule)}</span></span></p>${infoText('py-foot', rest)}</div>`;
}

/**
 * Our place as one strip at the top of the table (2026-12-17, the owner's pick of docs/mockups/2026-12-17-tongs-head): shown
 * only under 900px, where the night-sky card is left out so the table comes first. Our division, whichever table is open.
 */
function placeStrip(v, isOurs) {
  const o = v.ours;
  const line = o.top ? [String(o.place === 1 ? '—' : o.place - 1), T.stats.top] : [o.gap > 0 ? String(o.gap) : '0', T.stats.line];
  const of = isOurs ? fill(T.strip.of, { of: o.of }) : fill(T.strip.ofIn, { of: o.of, name: bare(o.name) });
  return `<div class="py-sum"><span class="py-sum__place"><b>${esc(ordinal(o.place))}</b>${esc(of)}</span><span><em>${o.standing}</em>${esc(T.stats.standing)}</span><span><em>${esc(line[0])}</em>${esc(line[1])}</span><span><em>${esc(T.weeks(v.settleWeeks))}</em>${esc(T.stats.settle)}</span></div>`;
}

/** One division's table: place, seal, name, halls, form, best name, standing; the promotion line and the drop (or the foot's risk). */
function tableBlock(state, v) {
  const t = v.table; const rows = t.rows; const n = rows.length; const top = Math.max(1, rows[0]?.standing ?? 1);
  const isOurs = t.index === v.ours.division;
  const lineAt = (i) => (i === 2 && !t.top ? `<li class="py-line is-up">${esc(T.lines.up)}</li>`
    : t.foot && i === n - 4 && n > 6 ? `<li class="py-line is-risk">${esc(T.lines.fold)}</li>`
    : !t.foot && i === n - 2 ? `<li class="py-line is-down">${esc(T.lines.down)}</li>` : '');
  const body = rows.map((x, i) => {
    const who = x.you ? { ours: true, name: tongNameOf(state) } : { id: x.id, name: x.name, style: x.style };
    const name = x.you ? tongNameOf(state) : x.name;
    const inner = `<span class="py-t__p">${x.place}</span>${seal(who, 26)}<span class="py-t__n"><strong>${esc(name)}</strong><small>${formPips(x.form)} ${grade(x.best)}</small></span>
      <span class="py-col py-col--h">${x.halls}</span><span class="py-col">${formPips(x.form)}</span><span class="py-col">${grade(x.best)}</span>
      <span class="py-t__s">${x.standing}${x.you ? `<small>${esc(T.ourTong)}</small>` : ''}<span class="py-meter"><i style="width:${Math.max(0, Math.round((x.standing / top) * 100))}%"></i></span></span>`;
    const cls = `py-t${x.zone ? ' is-' + x.zone : ''}${x.you ? ' is-ours' : ''}`;
    return `${lineAt(i)}<li>${x.you ? `<div class="${cls}">${inner}</div>` : `<button class="${cls}" data-action="tong-page" data-id="${esc(x.id)}">${inner}</button>`}</li>`;
  }).join('');
  const o = v.ours;
  const foot = isOurs
    ? fill(T.footOurs, { place: ordinal(o.place), gap: o.top ? T.gapTop : o.gap > 0 ? fill(T.gapBehind, { n: o.gap }) : T.gapOn, weeks: v.settleWeeks === 1 ? '1 week' : `${v.settleWeeks} weeks` })
    : fill(T.footOther, { name: bare(t.name), level: t.level, n: Math.abs(t.below), divs: Math.abs(t.below) === 1 ? 'division' : 'divisions', dir: t.below > 0 ? 'above it' : 'below it' });
  const stakes = t.stakes.pay ? fill(T.stakes, t.stakes) : fill(T.stakesFoot, { pay: Math.round(STAKES.pay * 100), wage: Math.round(STAKES.wage * 100) }); // step 3
  return `<section class="py-panel py-table" aria-label="${esc(t.name)}">
    <div class="py-ph"><span>${esc(T.table)} // <b>${esc(bare(t.name))}</b></span><i>${isOurs ? esc(T.oursTag) : ''}${esc(fill(T.count, { n }))}</i></div>
    ${placeStrip(v, isOurs)}
    <div class="py-head" aria-hidden="true"><span>${esc(T.cols.place)}</span><span></span><span>${esc(T.cols.tong)}</span><span>${esc(T.cols.halls)}</span><span>${esc(T.cols.form)}</span><span>${esc(T.cols.best)}</span><span>${esc(T.cols.standing)}</span></div>
    <ul class="py-tbl">${body}</ul>${footBlock(foot, stakes)}</section>`;
}

/**
 * City › Tongs' pyramid: '' without it. `open` is the division whose table shows (null: ours). `more` (the rest of the Tongs
 * list: Come and gone, the houses, the names) goes under the pyramid in its column on a wide screen, and after the table on a
 * phone (`.py-side` is `display: contents` there). On a desktop the whole thing fits the window, each column scrolling inside
 * (owner, 2026-12-15; ui/city.js fitCity).
 */
export function pyramidBlock(state, open = null, more = '') {
  const parts = pyramidParts(state, open);
  if (!parts) return '';
  return `<div class="py">${DEFS}
    <div class="py-side">
      ${parts.pyramid}
      ${more ? `<div class="py-more">${more}</div>` : ''}
    </div>
    ${parts.table}
  </div>`;
}

/** The pyramid's two panels (the card with the divisions, and the open division's table), null without the pyramid. The tests cut these out to check the rest of the page. */
export function pyramidParts(state, open = null) {
  const v = pyramidView(state, open);
  if (!v) return null;
  return {
    pyramid: `<section class="py-panel py-pyr" aria-label="${esc(T.head)}">
        <div class="py-ph"><span>${esc(T.head)} // <b>${esc(T.city)}</b></span><i>H${v.half} · WK ${v.weekOfHalf}/${v.weeksOfHalf}</i></div>
        ${heroCard(state, v)}${divisionList(v)}
      </section>`,
    table: tableBlock(state, v),
  };
}

/** The ids in the open division's table (City › Tongs shows only those house cards under it). */
export const openTongIds = (state, open = null) => new Set((pyramidView(state, open)?.table.rows ?? []).filter((x) => !x.you).map((x) => x.id));
