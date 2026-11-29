// The report's badges drawn as neon tubes (owner's pick, 2026-11-29: docs/mockups/2026-11-29-badge-glyphs.html, "Neon Tube is
// great"). The glyph is the badge: no plate behind it. Which badge, its name and colour come from data/reportPeople.js BADGES;
// who won it from core/report.js badgesOf. Pure strings: no DOM.
import { BADGES } from '../data/reportPeople.js';

// Each glyph on a 48 grid: .f filled shapes, .s/.s2 strokes, .cut/.cutl knocked out of a fill. A neon tube draws them all as light.
const GLYPH = {
  hitter: '<path d="M24 4l3.2 12.6L38 9l-6 11.6 12.6 3.4L32 28.2 38.5 40 27 33.6 24 45l-3-11.4L9.5 40 16 28.2 3.4 24 16 20.6 10 9l10.8 7.6z" class="f"/><circle cx="24" cy="24" r="5" class="cut"/>',
  most: '<path d="M8 6h32v24l-8 12H8z" class="f"/><path d="M22 6l3 9-5 5 6 7-3 6 2 9" class="cutl"/><path d="M12 12h6M12 18h4" class="cutl"/>',
  shield: '<path d="M24 3l18 6.5v12C42 33 34.5 41.5 24 45 13.5 41.5 6 33 6 21.5v-12z" class="f"/><path d="M24 10l11 4v7.5c0 7.3-4.6 12.8-11 15.2" class="cutl"/><path d="M24 10v26.7" class="cutl"/><path d="M13 16l5-2M13 22h5" class="cutl"/>',
  finisher: '<circle cx="24" cy="24" r="13" class="s"/><path d="M24 2v12M24 34v12M2 24h12M34 24h12" class="s"/><path d="M18 18l12 12M30 18L18 30" class="s2"/><circle cx="24" cy="24" r="2.6" class="f"/>',
  lifeline: '<path d="M18 4h12v14h14v12H30v14H18V30H4V18h14z" class="f"/><path d="M6 25h9l3-7 5 13 3-6h16" class="cutl"/>',
  clean: '<path d="M24 3l18.2 10.5v21L24 45 5.8 34.5v-21z" class="s"/><path d="M14 24.5l7 7 13.5-15" class="s2"/><path d="M24 3v6M42.2 13.5l-5 3M5.8 13.5l5 3" class="s"/>',
  lost: '<path d="M4 34h22l16-10-16-10H4" class="f"/><path d="M4 21h14M4 27h10" class="cutl"/><path d="M30 40h12M34 8h10" class="s"/>',
};
const STANDOUT_COLOUR = '#f2d541';

/** The glyph's parts as lines of one colour and width (a tube has no fill). */
const tube = (body, colour, w) => body
  .replace(/class="(f|s|s2|cut|cutl)"/g, (_, k) => `fill="none" stroke="${colour}" stroke-width="${{ f: w * 0.47, s: w, s2: w * 1.4, cut: w * 0.47, cutl: w * 0.73 }[k]}" stroke-linecap="round" stroke-linejoin="round"`);

let uid = 0;
// The Standout: a neon star with 勁 (ging6, "brilliant") lit inside it (owner, 2026-11-29: the badge lineup mockup). The character uses
// the device's own Chinese font (PingFang on Apple, Noto or JhengHei elsewhere); 勁 is still to be checked with a Cantonese speaker.
const CJK = "'PingFang HK', 'PingFang TC', 'Noto Sans HK', 'Noto Sans CJK TC', 'Microsoft JhengHei', sans-serif";
function standoutStar(size) {
  const k = `bg${uid++}`, c = STANDOUT_COLOUR, fs = 14, blur = size >= 48 ? 2.6 : size >= 30 ? 2 : 1.4;
  const pts = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 21 * 0.56 : 21; const a = -Math.PI / 2 + (i * Math.PI) / 5; return `${(24 + r * Math.cos(a)).toFixed(2)},${(26 + r * Math.sin(a)).toFixed(2)}`; }).join(' ');
  const ch = (paint) => `<text x="24" y="${(26 + fs * 0.36).toFixed(2)}" text-anchor="middle" font-family="${CJK}" font-weight="900" font-size="${fs}" ${paint}>勁</text>`;
  return `<svg class="bglyph" width="${size}" height="${size}" viewBox="-6 -4 60 60" role="img" aria-label="Standout"><defs>`
    + `<filter id="${k}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${blur}" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`
    + `<radialGradient id="${k}p"><stop offset="0" stop-color="${c}" stop-opacity=".22"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>`
    + `<circle cx="24" cy="26" r="30" fill="url(#${k}p)"/>`
    + `<g filter="url(#${k})"><polygon points="${pts}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/></g>`
    + `<polygon points="${pts}" fill="none" stroke="#fff" stroke-width=".9" stroke-linejoin="round" opacity=".9"/>`
    + `<g filter="url(#${k})">${ch(`fill="${c}"`)}</g>${ch('fill="#fff" opacity=".85"')}</svg>`;
}
/** A badge as a neon tube: coloured glow, a white-hot core, light pooled behind. size in px; big for the standout's crest. */
export function badgeGlyph(id, size = 28) {
  if (id === 'standout') return standoutStar(size);
  const def = BADGES[id];
  if (!def || !GLYPH[id]) return '';
  const k = `bg${uid++}`;
  const blur = size >= 48 ? 2.8 : size >= 30 ? 2.2 : 1.6;
  return `<svg class="bglyph" width="${size}" height="${size}" viewBox="-6 -6 60 60" role="img" aria-label="${def.name}"><defs>`
    + `<filter id="${k}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${blur}" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`
    + `<radialGradient id="${k}p"><stop offset="0" stop-color="${def.colour}" stop-opacity=".26"/><stop offset="1" stop-color="${def.colour}" stop-opacity="0"/></radialGradient></defs>`
    + `<circle cx="24" cy="24" r="30" fill="url(#${k}p)"/>`
    + `<g filter="url(#${k})">${tube(GLYPH[id], def.colour, 3)}</g>`
    + `<g opacity=".9">${tube(GLYPH[id], '#fff', 1)}</g></svg>`;
}

export const badgeName = (id) => (id === 'standout' ? 'Standout' : BADGES[id]?.name ?? id);
export const badgeColour = (id) => (id === 'standout' ? STANDOUT_COLOUR : BADGES[id]?.colour ?? '#8a93a6');
