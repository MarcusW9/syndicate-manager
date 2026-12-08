// Lighting moods for the job maps (drafts/PLAN-map-variety.md phase 2; the owner's picks B and C of
// docs/mockups/2026-11-23-map-lighting.html). One layer over the drawn site, under the route and
// the tokens: the plan pulled down to night, pools of light where the light really is (the target's
// own light, the road's sodium lamps, the neon props and signs, lit windows, the perch), a vignette;
// rain adds the district's colour, a still fog, falling rain and the lamps' streaks on the wet road.
//
// Decoration only: no rule reads a mood, nothing is stored. The mood comes from a hash of the place's
// key (a job's id, or a multi-map stop's `job:stop`), so the same job always looks the same. Pure
// strings, no DOM. Motion (rain, the sign's flicker, the water's shimmer) is CSS in styles.css
// ("Map moods"), off under prefers-reduced-motion.

import { hash01 } from '../core/rng.js';
import { MOOD_LOOK } from '../data/sites.js';

/** The moods and how often each comes up (most jobs at night or plain, rain now and then). */
export const MOODS = [['plain', 4], ['night', 4], ['rain', 2]];

/** The mood for a place, from its key. Same key, same mood. */
export function moodFor(key) {
  const total = MOODS.reduce((s, [, w]) => s + w, 0);
  let r = hash01('mood', key ?? '') * total;
  for (const [mood, w] of MOODS) { if (r < w) return mood; r -= w; }
  return MOODS[0][0];
}

const SODIUM = '#ff9a3c';
const n = (v) => Math.round(v * 10) / 10;
let seq = 0; // unique gradient ids if two plans share a page

/** The pools of light a site gives off, read from what is drawn on it: [x, y, rx, ry, colour, strength]. */
export function lightsOf(site, H = 240) {
  const out = [];
  const P = site.points ?? {};
  if (P.target) out.push([P.target[0], P.target[1], 46, 36, site.light ?? '#ff3d5f', 0.5]);
  if (P.perch) out.push([P.perch[0], P.perch[1], 20, 14, '#f2b544', 0.45]);
  for (const s of site.shapes ?? []) {
    if (s.cls === 'sp-road' && s.t === 'rect') {
      for (let x = s.x + 60; x < s.x + s.w - 20; x += 120) out.push([x, s.y + 3, 32, 20, SODIUM, 0.5]);
    } else if (s.cls === 'sp-sign' && s.t === 'rect') {
      out.push([s.x + s.w / 2, s.y + s.h / 2, Math.max(14, s.w * 0.6), 12, s.fill ?? '#ff3d5f', 0.6]);
    } else if (s.cls === 'sp-neon' && s.t === 'line') {
      out.push([(s.x1 + s.x2) / 2, (s.y1 + s.y2) / 2, Math.max(12, Math.abs(s.x2 - s.x1) * 0.6), 10, '#ff5fa2', 0.45]);
    } else if (s.cls === 'sp-window' && s.t === 'row') {
      const lit = (s.tones ?? []).filter((t) => t !== '#2a303b').length;
      if (lit) out.push([s.x + (s.step * (s.n - 1) + s.w) / 2, s.y + s.h / 2, (s.step * s.n) / 2, 12, '#f2b544', Math.min(0.45, 0.12 * lit)]);
    }
  }
  for (const p of site.props ?? []) {
    if (p.kind === 'holo' || p.kind === 'billboard') out.push([p.x + (p.w ?? 20) / 2, p.y + (p.h ?? 8) / 2, Math.max(16, (p.w ?? 20) * 0.7), 14, p.c ?? '#3de8d8', 0.5]);
    else if (p.kind === 'vending') out.push([p.x + 4, p.y + 6, 14, 12, p.c ?? '#3de8d8', 0.45]);
  }
  return out.filter(([x, y]) => x >= -20 && x <= 380 && y >= -20 && y <= H + 20);
}

/** The flickering sign: the first neon prop or sign, else none. [x, y, rx, ry, colour]. */
function flickerOf(site) {
  const p = (site.props ?? []).find((q) => q.kind === 'billboard' || q.kind === 'holo');
  if (p) return [p.x + (p.w ?? 20) / 2, p.y + (p.h ?? 8) / 2, Math.max(12, (p.w ?? 20) * 0.5), 8, p.c ?? '#ff3d5f'];
  const s = (site.shapes ?? []).find((q) => q.cls === 'sp-sign');
  return s ? [s.x + s.w / 2, s.y + s.h / 2, 12, 7, s.fill ?? '#ff3d5f'] : null;
}

/**
 * The mood layer's markup for a site, or '' for plain. district: the look's palette (MOOD_LOOK);
 * H: the map's height (a hall compound is taller).
 */
export function moodSvg(site, mood, district, H = 240) {
  if (mood !== 'night' && mood !== 'rain') return '';
  const W = 360;
  const look = MOOD_LOOK[district] ?? MOOD_LOOK.generic;
  const rain = mood === 'rain';
  const id = `mood${seq++}`;
  const lights = lightsOf(site, H);
  const colours = [...new Set(lights.map((l) => l[4]).concat(look.tint))];
  const gid = (c) => `${id}-${c.replace(/[^0-9a-z]/gi, '')}`;
  const grads = colours.map((c) => `<radialGradient id="${gid(c)}"><stop offset="0" stop-color="${c}" stop-opacity="1"/><stop offset=".35" stop-color="${c}" stop-opacity=".45"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('');
  const pool = ([x, y, rx, ry, c, o]) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="url(#${gid(c)})" opacity="${o}"/>`;
  const defs = `<defs>${grads}
    <radialGradient id="${id}-vig" cx=".5" cy=".5" r=".75"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${rain ? 0.78 : 0.62}"/></radialGradient>
    ${rain ? `<pattern id="${id}-rain" width="14" height="22" patternUnits="userSpaceOnUse"><line x1="4" y1="0" x2="2.5" y2="7" stroke="#bcd6ff" stroke-width=".4" opacity=".3"/><line x1="11" y1="11" x2="10" y2="16" stroke="#bcd6ff" stroke-width=".3" opacity=".18"/></pattern>
    <linearGradient id="${id}-wet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#9fb6ff" stop-opacity=".10"/></linearGradient>
    <filter id="${id}-fog" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>` : ''}</defs>`;
  const night = `<rect width="${W}" height="${H}" fill="${rain ? look.night : '#0a1024'}" opacity="${rain ? 0.5 : 0.42}" style="mix-blend-mode:multiply"/>`;
  const tint = rain ? `<rect width="${W}" height="${H}" fill="${look.tint}" opacity=".10" style="mix-blend-mode:color"/>` : '';
  const pools = `<g style="mix-blend-mode:screen">${lights.map(pool).join('')}</g>`;
  const f = flickerOf(site);
  const flicker = f ? `<g class="sp-mood__flicker" style="mix-blend-mode:screen">${pool([...f, 0.55])}</g>` : '';
  const water = (site.shapes ?? []).filter((s) => s.cls === 'sp-water' && s.t === 'rect').map((s) => `<g class="sp-mood__water" style="mix-blend-mode:screen">${Array.from({ length: Math.floor(s.h / 24) }, (_, i) =>
    `<rect x="${s.x + 6 + (i * 13) % Math.max(8, s.w - 16)}" y="${s.y + 20 + i * 24}" width="${10 + (i % 3) * 5}" height=".9" fill="${look.water}" opacity=".45" style="animation-delay:-${i * 0.7}s"/>`).join('')}</g>`).join('');
  const roads = (site.shapes ?? []).filter((s) => s.cls === 'sp-road' && s.t === 'rect');
  const wet = rain ? roads.map((s) => `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" fill="url(#${id}-wet)"/><g style="mix-blend-mode:screen">${lights.filter((l) => l[4] === SODIUM && l[1] >= s.y && l[1] <= s.y + s.h).map(([x]) => `<ellipse cx="${n(x)}" cy="${s.y + 18}" rx="3.5" ry="11" fill="${SODIUM}" opacity=".35" style="filter:blur(1.6px)"/>`).join('')}</g>`).join('') : '';
  const fog = rain ? `<g filter="url(#${id}-fog)" opacity=".16"><ellipse cx="90" cy="${n(H * 0.62)}" rx="110" ry="26" fill="${look.fog}"/><ellipse cx="260" cy="${n(H * 0.25)}" rx="90" ry="20" fill="${look.fog}"/></g>` : '';
  const drops = rain ? `<g class="sp-mood__rain"><rect x="0" y="-22" width="${W}" height="${H + 22}" fill="url(#${id}-rain)"/></g>` : '';
  const vig = `<rect width="${W}" height="${H}" fill="url(#${id}-vig)"/>`;
  return `<g class="sp-mood sp-mood--${mood}" aria-hidden="true">${defs}${night}${tint}${pools}${flicker}${water}${wet}${fog}${drops}${vig}</g>`;
}
