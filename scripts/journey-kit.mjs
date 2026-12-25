// What the journey streets are drawn with (2026-12-25; ART.md "Scenes"): light that falls on things, signs that light the wall behind them, and the
// street of 2057: holograms, running tickers, drones, cameras, people's chrome. Pure strings, no DOM. Used by scripts/journey-sections.mjs and
// scripts/bake-journey-art.mjs (the pavement).
let sd = 11; export const R = (a = 1, b = 0) => { sd = (sd * 16807) % 2147483647; return b + (sd / 2147483647) * (a - b); };
export const N = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
export const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const used = new Set();
const g = (c) => { used.add(c); return `url(#g${c.slice(1)})`; };
/** Light falling on something: a soft pool, no edge. */
export const glow = (x, y, rx, ry, c, o = 0.4) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${g(c)}" opacity="${o}"/>`;
export const rect = (x, y, w, h, f, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${o ? ` opacity="${o}"` : ''}/>`;
export const line = (d, c, w = 2, o = 1) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" opacity="${o}"/>`;
export const text = (x, y, z, c, t, w = 700) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" font-weight="${w}" font-family="WenQuanYi Zen Hei,Rajdhani,sans-serif" fill="${c}">${t}</text>`;
/** A neon sign on its bracket: a dark box lit from inside, a coloured edge, letters nearly white, its light on what is behind. */
export const sign = (x, y, t, c, z = 24, up = 14) => {
  const h = t.length * z * 1.14 + 12, w = z * 1.5;
  return glow(x, y + h / 2, w * 2.1, h * 0.95, c, 0.5) + line(`M${x - w / 2 + 5} ${y}V${y - up}M${x + w / 2 - 5} ${y}V${y - up}M${x - w / 2 - 6} ${y - up}H${x + w / 2 + 6}`, '#0c0b12', 3)
    + rect(x - w / 2 + 4, y + 4, w, h, '#000', 0.45) + rect(x - w / 2, y, w, h, mix(c, '#0b0912', 0.84)) + `<rect x="${x - w / 2 + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" fill="none" stroke="${c}" stroke-width="2.5"/>`
    + [...t].map((k, i) => text(x, y + z * 0.98 + i * z * 1.14 + 3, z, mix(c, '#ffffff', 0.62), k)).join('');
};
/** Somebody in silhouette, lit down one side: all of them `h` tall, or from the counter at `y` up. */
export const who = (x, y, h, c, lit, flip = 1, legs = true) => { const k = legs ? h / 100 : h * 0.8 / 62;
  const d = legs ? 'v13l1 40h-9l-3-34-3 34h-9l1-40v-13' : 'v15h-22v-15';
  return `<g transform="translate(${x} ${legs ? y : y + 38 * k}) scale(${flip * k} ${k})">${[[-1.6, lit], [0, c]].map(([dx, f]) => `<path transform="translate(${dx} 0)" fill="${f}" d="M0-100c6 0 9 4 9 10s-3 11-6 12v4c7 1 11 4 12 11l3 25c0 3-4 3-5 1l-2-16${d}l-2 16c-1 2-5 2-5-1l3-25c1-7 5-10 12-11v-4c-3-1-6-6-6-12s3-10 9-10z"/>`).join('')}</g>`; };
export const awning = (x, y, w, c, d = 26) => { const n = Math.round(w / 26), s = w / n;
  return `<path d="M${x + 7} ${y}H${x + w - 7}L${x + w + 5} ${y + d}H${x - 5}z" fill="${c}"/>${N(n, (i) => i % 2 ? '' : `<path d="M${x + 7 + i * (w - 14) / n} ${y}h${(w - 14) / n}L${x - 5 + (i + 1) * (w + 10) / n} ${y + d}h${-(w + 10) / n}z" fill="${mix(c, '#140d18', 0.45)}"/>`)}`
    + `<path d="M${x + 7} ${y}H${x + w - 7}L${x + w + 5} ${y + d}H${x - 5}z" fill="url(#down)" opacity=".75"/><path d="M${x - 5} ${y + d}${N(n, () => `q${(w + 10) / n / 2} 9 ${(w + 10) / n} 0`)}" fill="${mix(c, '#140d18', 0.35)}"/>` + line(`M${x + 7} ${y}H${x + w - 7}`, mix(c, '#ffffff', 0.45), 2, 0.8) + rect(x, y + d + 4, w, 26, 'url(#down)', 0.8); };
export const steam = (x, y, h = 60, o = 0.2) => `<g filter="url(#soft)" opacity="${o}">${line(`M${x} ${y}q-12-${h * 0.3} 3-${h * 0.55}t2-${h * 0.45}`, '#fff1dc', 11)}${line(`M${x + 15} ${y}q11-${h * 0.25} -1-${h * 0.5}`, '#fff1dc', 8)}</g>`;
export const ac = (x, y) => rect(x + 3, y + 4, 34, 22, '#000', 0.35) + rect(x, y, 34, 22, '#59606f') + rect(x, y, 34, 3, '#8f98a8') + `<circle cx="${x + 12}" cy="${y + 12.5}" r="7.5" fill="#262b38"/>` + line(`M${x + 23} ${y + 8}h8M${x + 23} ${y + 12}h8M${x + 23} ${y + 16}h8`, '#343a49', 2) + line(`M${x + 6} ${y + 22}v5M${x + 28} ${y + 22}v5`, '#20222c', 3);
export const lantern = (x, y, c = '#ff4a3d', r = 11) => glow(x, y, r * 3.6, r * 3.6, c, 0.42) + line(`M${x} ${y - r * 1.7}v${r}`, '#120c14', 2) + `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.12}" fill="${c}"/><ellipse cx="${x - r * 0.1}" cy="${y + r * 0.1}" rx="${r * 0.5}" ry="${r * 0.85}" fill="${mix(c, '#ffe6a8', 0.65)}"/>` + rect(x - r * 0.5, y - r * 1.2, r, 3.5, '#3b1a1c') + rect(x - r * 0.5, y + r * 0.95, r, 3.5, '#3b1a1c') + line(`M${x} ${y + r * 1.2}v7`, '#e0a24a', 2);
/** A window: dark glass with a bit of sky in it, or a room with somebody's light, curtain and grille. */
export const win = (x, y, w, h, c, extra = '') => rect(x - 3, y - 3, w + 6, h + 6, '#12101a') + (c
  ? glow(x + w / 2, y + h / 2, w * 1.25, h * 1.2, c, 0.28) + rect(x, y, w, h, mix(c, '#6a3c26', 0.25)) + rect(x, y, w, h * 0.55, c, 0.6) + extra + rect(x, y, w * 0.2, h, mix(c, '#3a2028', 0.62), 0.85) + rect(x, y, w, h, 'url(#down)', 0.35)
  : rect(x, y, w, h, '#151a2a') + `<path d="M${x} ${y + h}V${y + h * 0.5}L${x + w * 0.6} ${y}h${w * 0.2}z" fill="#56709a" opacity=".2"/>`)
  + line(`M${x + w / 2} ${y}v${h}M${x} ${y + h * 0.38}h${w}`, '#14111b', 3) + rect(x - 5, y + h + 2, w + 10, 5, '#5b5262') + rect(x - 5, y + h + 7, w + 10, 7, '#000', 0.3);
export const cage = (x, y, w, h) => line(N(6, (i) => `M${x - 2 + i * (w + 4) / 5} ${y + h * 0.42}V${y + h + 1}`) + `M${x - 3} ${y + h * 0.42}h${w + 6}M${x - 3} ${y + h * 0.72}h${w + 6}`, '#8a93a6', 1.4, 0.75);

// ---- the street of 2057: what every district has some of
/** A hologram thrown up from a lens at (x + w/2, y + h + up): a see-through drawing, scan lines, a slipped copy, its beam. */
let hid = 0;
export const holo = (x, y, w, h, c, body, up = 14) => { const id = `h${hid++}`; const m = x + w / 2, b = y + h + up;
  return `<path d="M${m - 5} ${b}L${x} ${y + h * 0.5}V${y}H${x + w}V${y + h * 0.5}L${m + 5} ${b}z" fill="${c}" opacity=".1"/>` + glow(m, y + h / 2, w * 0.75, h * 0.85, c, 0.4)
    + `<clipPath id="${id}"><path d="${N(Math.ceil(h / 3) + 2, (i) => `M${x - 12} ${y - 2 + i * 3}h${w + 24}v2.1h${-w - 24}z`)}"/></clipPath><g clip-path="url(#${id})"><g opacity=".45" transform="translate(-3 0)" style="filter:hue-rotate(70deg)">${body}</g><g opacity=".92">${body}</g></g>`
    + rect(x - 5, y + h * 0.62, w * 0.5, 2, c, 0.8) + rect(x + w * 0.6, y + h * 0.24, w * 0.46, 2, '#ffffff', 0.5) + rect(m - 9, b, 18, 4, '#1a1c28') + rect(m - 6, b - 1.5, 12, 2, mix(c, '#ffffff', 0.5)); };
/** A strip of running LED words. */
export const ticker = (x, y, w, c, words, h = 13) => { const id = `h${hid++}`; return glow(x + w / 2, y + h / 2, w * 0.6, h * 1.7, c, 0.35) + rect(x, y, w, h, '#07060c') + `<clipPath id="${id}"><rect x="${x + 2}" y="${y}" width="${w - 4}" height="${h}"/></clipPath><g clip-path="url(#${id})"><text x="${x + 5}" y="${y + h - 3}" font-size="${h - 2.5}" font-weight="700" letter-spacing="1" font-family="WenQuanYi Zen Hei,Rajdhani,sans-serif" fill="${mix(c, '#ffffff', 0.35)}">${words}</text></g>` + line(`M${x} ${y}h${w}M${x} ${y + h}h${w}`, c, 1.4, 0.8); };
export const drone = (x, y, c, beam = 0, s = 1) => (beam ? `<path d="M${x - 3} ${y + 6}L${x - beam * 0.34} ${y + beam}H${x + beam * 0.34}L${x + 3} ${y + 6}z" fill="${c}" opacity=".13"/>` : '') + glow(x, y + 4, 26 * s, 18 * s, c, 0.7)
  + `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-24-5h14M10-5h14M-17-5l7 6M17-5l-7 6" stroke="#8a92aa" stroke-width="2"/><ellipse cx="-17" cy="-7" rx="11" ry="2" fill="#c8d0e8" opacity=".5"/><ellipse cx="17" cy="-7" rx="11" ry="2" fill="#c8d0e8" opacity=".5"/><path d="M-11-3h22l-4 9h-14z" fill="#2b3044"/><path d="M-11-3h22l-1 2.500h-20z" fill="#7a86a8"/><circle cy="3" r="2.8" fill="${mix(c, '#ffffff', 0.45)}"/></g>`;
export const cam = (x, y, c = '#ff4a5a', flip = 1) => `<g transform="translate(${x} ${y}) scale(${flip} 1)"><path d="M0-8v8h8" stroke="#565e74" stroke-width="3" fill="none"/><path d="M4-4l20 5-2 8-20-5z" fill="#a8b0c2"/><path d="M4 1l19 5-1 3-20-5z" fill="#4a5268"/></g>` + `<circle cx="${x + 22 * flip}" cy="${y + 5}" r="2.6" fill="${c}"/>` + glow(x + 22 * flip, y + 5, 11, 11, c, 0.8);
/** The glow of somebody's chrome: optics across the eyes, a port at the neck. */
export const chrome = (x, y, h, c, legs = true) => { const k = legs ? h / 100 : h * 0.8 / 62; const top = legs ? y - h : y - 62 * k; return glow(x, top + 10 * k, 17 * k, 11 * k, c, 0.75) + rect(x - 6.5 * k, top + 8 * k, 13 * k, 2.8 * k, mix(c, '#ffffff', 0.35)) + `<circle cx="${x + 5 * k}" cy="${top + 21 * k}" r="${1.5 * k}" fill="${c}"/>`; };
/** A fat run of cable with lights going down it. */
export const cable = (d, dots, c) => line(d, '#07060b', 5) + line(d, '#3a3f56', 1.2, 0.8) + dots.map(([x, y]) => glow(x, y, 9, 9, c, 0.9) + `<circle cx="${x}" cy="${y}" r="2" fill="${mix(c, '#ffffff', 0.5)}"/>`).join('');
export const vending = (x, y, c, name) => glow(x + 17, y + 34, 48, 58, c, 0.5) + rect(x, y, 34, 300 - y, mix(c, '#0b0912', 0.55)) + rect(x + 3, y + 12, 28, 38, mix(c, '#ffffff', 0.45)) + N(3, (r) => N(4, (k) => rect(x + 5 + k * 6.5, y + 15 + r * 12, 4.5, 8, ['#e0486a', '#2a3a6a', '#e8a83a', '#2a8a7a'][(k + r) % 4]))) + text(x + 17, y + 10, 9, '#ffffff', name) + rect(x + 6, y + 56, 22, 8, '#07060b');
export const tube = (d, c, o = 1) => line(d, c, 9, 0.16 * o) + line(d, c, 3, 0.9 * o) + line(d, mix(c, '#ffffff', 0.7), 1, o);


const defs = (a = '#000', b = '#000', streaks = []) => `<defs>${[...used].map((c) => `<radialGradient id="g${c.slice(1)}"><stop stop-color="${c}" stop-opacity=".85"/><stop offset=".35" stop-color="${c}" stop-opacity=".38"/><stop offset=".7" stop-color="${c}" stop-opacity=".09"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}
${[...new Set(streaks.map((s) => s[2]))].map((c) => `<linearGradient id="s${c.slice(1)}" x2="0" y2="1"><stop stop-color="${c}" stop-opacity=".9"/><stop offset=".45" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`).join('')}
<linearGradient id="f" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<linearGradient id="down" x2="0" y2="1"><stop stop-color="#0a0610" stop-opacity=".75"/><stop offset="1" stop-color="#0a0610" stop-opacity="0"/></linearGradient>
<linearGradient id="down2" x2="0" y2="1"><stop stop-color="#0a0610" stop-opacity="0"/><stop offset="1" stop-color="#0a0610" stop-opacity=".6"/></linearGradient>
<linearGradient id="right"><stop stop-color="#0b0914" stop-opacity=".62"/><stop offset=".65" stop-color="#0b0914" stop-opacity=".2"/><stop offset="1" stop-color="#ffb868" stop-opacity=".16"/></linearGradient>
<linearGradient id="left"><stop stop-color="#ffb868" stop-opacity=".16"/><stop offset=".35" stop-color="#0b0914" stop-opacity=".2"/><stop offset="1" stop-color="#0b0914" stop-opacity=".6"/></linearGradient>
<linearGradient id="cone" x2="0" y2="1"><stop stop-color="#ffdc9a" stop-opacity=".34"/><stop offset=".55" stop-color="#ffb868" stop-opacity=".1"/><stop offset="1" stop-color="#ffb868" stop-opacity=".02"/></linearGradient>
<linearGradient id="cool" x2="0" y2="1"><stop stop-color="#04090d" stop-opacity=".55"/><stop offset=".45" stop-color="#8af8ea" stop-opacity=".07"/><stop offset="1" stop-color="#04090d" stop-opacity=".5"/></linearGradient>
<linearGradient id="kerb" x2="0" y2="1"><stop stop-color="#0b0914" stop-opacity=".2"/><stop offset="1" stop-color="#0b0914" stop-opacity=".65"/></linearGradient>
<linearGradient id="fall" x2="0" y2="1"><stop stop-color="#0a0814" stop-opacity=".42"/><stop offset=".45" stop-color="#0a0814" stop-opacity=".05"/><stop offset="1" stop-color="#0a0814" stop-opacity=".42"/></linearGradient>
<linearGradient id="wall" x2="0" y2="1"><stop stop-color="#0d0b18" stop-opacity=".62"/><stop offset=".4" stop-color="#0d0b18" stop-opacity=".16"/><stop offset="1" stop-color="#0d0b18" stop-opacity=".3"/></linearGradient>
<radialGradient id="lampin" cx=".5" cy=".12" r=".95"><stop stop-color="#fff0c0" stop-opacity=".7"/><stop offset=".5" stop-color="#ffcf80" stop-opacity=".18"/><stop offset="1" stop-color="#2a1018" stop-opacity=".5"/></radialGradient>
<linearGradient id="marketglow" x2="0" y2="1"><stop stop-color="#ff6a9a" stop-opacity="0"/><stop offset=".5" stop-color="#ff7a7a" stop-opacity=".2"/><stop offset="1" stop-color="#2a1030" stop-opacity=".5"/></linearGradient>
<linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#0d1030" stop-opacity=".0"/><stop offset=".5" stop-color="#140c20" stop-opacity=".1"/><stop offset="1" stop-color="#140c20" stop-opacity=".3"/></linearGradient>
<filter id="soft" x="-1" y="-.3" width="3" height="1.6"><feGaussianBlur stdDeviation="4"/></filter><filter id="wet" x="-.1" y="-.1" width="1.2" height="1.2"><feGaussianBlur stdDeviation="7 1"/></filter></defs>`;

/** A name for a clip, new each time in one drawing. */
export const own = () => `h${hid++}`;

/** A drawing with every light it used defined in front of it; `seed` fixes its dice, so the same section is always the same picture. */
export function lit(seed, draw) { sd = 7 + [...seed].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 99991, 0); hid = 0; used.clear(); const body = draw(); return defs() + body; }

/** Wet flagstones: joints running to one point far off, and each light's own streak down it. Loops at 600. */
const floor = (a, b, lit, streaks) => rect(0, 0, 600, 120, 'url(#f)') + N(5, (i) => line(`M0 ${[7, 20, 40, 68, 104][i]}h600`, '#000', 1 + i * 0.5, 0.3) + line(`M0 ${[8.5, 22, 42.5, 71, 107.5][i]}h600`, lit, 1, 0.1)) + N(5, (r) => { const y = [0, 7, 20, 40, 68, 104, 120]; return N(9, (k) => { const x = k * (600 / 8) + (r % 2) * 37; return line(`M${x} ${y[r]}L${x - 1 - r} ${y[r + 1]}`, '#000', 1 + r * 0.4, 0.26); }); })
  + `<g filter="url(#wet)">${streaks.map(([x, w, c, o]) => [x, x - 600, x + 600].map((q) => `<rect x="${q - w / 2}" y="0" width="${w}" height="104" fill="url(#s${c.slice(1)})" opacity="${o}"/>`).join('')).join('')}</g>`
  + [[120, 62, 74, 5], [352, 88, 96, 7], [520, 50, 54, 4]].map(([x, y, rx, ry], i) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${b}" opacity=".75"/><path d="M${x - rx * 0.8} ${y - ry * 0.55}Q${x} ${y - ry * 1.15} ${x + rx * 0.8} ${y - ry * 0.55}" stroke="${streaks[i][2]}" stroke-width="1.5" fill="none" opacity=".6"/><rect x="${x - 15}" y="${y - ry * 0.4}" width="34" height="1.6" fill="${streaks[i + 1][2]}" opacity=".8"/><rect x="${x - 34}" y="${y + ry * 0.2}" width="26" height="1.6" fill="${streaks[i][2]}" opacity=".7"/>`).join('') + line('M0 1h600', lit, 2, 0.45);
const FLOORS = {
  heights: ['#1f424b', '#07131a', '#8af8ea', [[60, 80, '#54f0dc', 0.5], [165, 26, '#4ae0a0', 0.6], [270, 90, '#c8fffa', 0.32], [372, 30, '#ff5a8a', 0.65], [470, 84, '#6ab8ff', 0.5], [560, 22, '#54f0dc', 0.6]]],
  basin: ['#55392a', '#1a0f0e', '#ffce86', [[70, 90, '#ffb84a', 0.5], [172, 26, '#5ff0e0', 0.5], [275, 76, '#ffc873', 0.42], [368, 34, '#ff5aa0', 0.6], [470, 84, '#ffb84a', 0.48], [560, 24, '#5ff0e0', 0.45]]],
  docks: ['#3a3547', '#120f1a', '#ffb868', [[70, 96, '#ffb04a', 0.55], [175, 24, '#3de8d8', 0.55], [280, 86, '#ffc873', 0.42], [380, 30, '#5ff0e0', 0.45], [465, 90, '#ffb04a', 0.5], [560, 24, '#ff5a4a', 0.5]]],
  oldTown: ['#4a3f49', '#17131c', '#ffc890', [[60, 80, '#ffb765', 0.5], [170, 26, '#ff4d63', 0.5], [270, 90, '#ffc873', 0.45], [385, 24, '#63d98a', 0.5], [470, 84, '#ff9f55', 0.5], [560, 26, '#a98cff', 0.5]]],
  nightMarket: ['#4b2a50', '#160c1e', '#ff9ac0', [[50, 70, '#ff9a4a', 0.55], [150, 30, '#ff3d7f', 0.6], [235, 70, '#5fd8d8', 0.45], [330, 26, '#ffb84a', 0.55], [425, 64, '#c88cff', 0.45], [530, 60, '#ff7a5a', 0.5]]],
};
/** A district's pavement, 600 x 120. */
export const pavement = (d) => { const [a, b, c, st] = FLOORS[d]; used.clear(); const body = floor(a, b, c, st); return defs(a, b, st) + body; };
