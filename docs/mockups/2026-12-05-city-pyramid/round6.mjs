// Round 6 (owner: likes the pagoda's setting and the mountain's ascent, but the pagoda looked like a line drawing): painted
// pagodas in the portraits' manner (flat planes, light from the right, no outlines): G1 the pagoda painted, G2 the mountain
// temple, G3 into the clouds, G4 at dusk. Shots r6-*.png.
// Round 5 (owner: "I was ok with the right hand side, I meant the left with that pyramid": the table stays, the pyramid in
// cyberpunk or Asian looks): C1 megatower, C2 holo wireframe, C3 neon signs; A1 pagoda, A2 ink mountain, A3 temple plaques.
// Shots r5-*.png.
// Round 3 (owner: "More variations please, these all look a bit too much like simple diagrams rather than something clean
// and polished"): P1 rank cards with crests, P2 a hero card and a list, P3 glass tiers, P4 crest progression. Shots r3-*.png.
// Round 2 (owner: "Agreed on A, can we see variations in design, it looks a bit basic right now"): five takes on A (stacked
// bars): A1 instrument, A2 the tower, A3 hologram ziggurat, A4 strength spectrum, A5 the climb. Shots r2-*.png.
// Round 1 header follows.
// Mockup (2026-12-05): the city pyramid on City › Tongs (drafts/PROPOSAL-city-pyramid.md section 6; step 2). Owner: "mock up
// the pyramid and table". Loads the real game at City › Tongs and puts each look in place of the ladder; the data is a
// real pyramid game (core/pyramid.js, seed 1234, 20 weeks into the first half), with our standing set to third in the Back
// Rooms. The form pips (last five months) are made up for the mockup: the core does not keep them yet. None of this is in the game.
//   A  Stacked bars: six bars, narrow at the top, ours washed teal with our place; the division's table under it
//   B  A pyramid of seals: every tong a small seal on its division's row, so the foot is visibly crowded; ours solid teal
//   C  Ladder with standing: the five-rung ladder grown to six, each rung its leader, our place, and a mark for where the line is
// Every look opens the same table (ours: the Back Rooms); B also shows the Great Houses' table (looking up the pyramid).
// Phone 390 (the pyramid, then the table), phone landscape 844x390, desktop 1440x900 (pyramid and table side by side).
// Run: node docs/mockups/2026-12-05-city-pyramid/capture.mjs
import { createNewGame } from '../../../src/core/state.js';
import { weeklyRivals } from '../../../src/core/rivals.js';
import { tableOf, YOU } from '../../../src/core/pyramid.js';
import { cardRating } from '../../../src/core/rating.js';
import { hashRng } from '../../../src/core/rng.js';
import { DIVISIONS } from '../../../src/data/pyramid.js';
import { NAMES } from '../../../src/config/names.js';
import { SEAL_COLOUR } from '../../../src/ui/seal.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';

const out = new URL('.', import.meta.url).pathname;

// --- The data: a pyramid game 20 weeks in, ours third in the Back Rooms ---
const g = createNewGame({ seed: 1234, startCrew: 'fresh', pyramid: true });
for (let w = 1; w <= 20; w++) { g.day = 7 * w; weeklyRivals(g); }
const t0 = tableOf(g, 0);
g.pyramid.standing[YOU] = t0[2].standing + 1;
const r = g.rivals;
const letters = (name) => name.replace(/&/g, ' ').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const gradeOf = new Map((r.book?.entries ?? []).map((e) => [e.runnerId, e.grade]));
const form = (id) => { const rng = hashRng(1, 'mock-form:' + id); return Array.from({ length: 5 }, () => { const x = rng(); return x < 0.3 ? 'up' : x < 0.75 ? 'steady' : 'down'; }); };
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const divisions = DIVISIONS.map((d, i) => {
  const rows = tableOf(g, i).map((x, n) => {
    if (x.you) return { place: n + 1, name: NAMES.defaultTong ?? 'Our tong', letters: 'US', colour: '#3de8d8', ours: true, standing: x.standing, halls: x.halls, form: ['up', 'up', 'steady', 'up', 'up'], best: 'Mei “Wire” Lam', grade: 'C' };
    const t = r.tongs.find((y) => y.id === x.id);
    const cards = r.cards.filter((c) => c.tongId === t.id).sort((a, b) => cardRating(b) - cardRating(a));
    const best = cards[0];
    return { place: n + 1, name: t.name, letters: letters(t.name), colour: SEAL_COLOUR[t.style] ?? '#8a93a6', ours: false, standing: x.standing, halls: x.halls, form: form(t.id), best: best?.name ?? '—', grade: (best && gradeOf.get(best.runnerId ?? best.id)) ?? null };
  });
  return { id: d.id, name: NAMES.divisions[d.id], roman: ROMAN[i], size: d.size, level: d.level, light: d.light, rows, top: i === DIVISIONS.length - 1, foot: i === 0 };
});
divisions.forEach((d, i) => {
  const ids = new Set(r.tongs.filter((t) => t.status === 'active' && t.division === i).map((t) => t.id));
  const cards = r.cards.filter((c) => ids.has(c.tongId));
  d.avg = Math.round(cards.reduce((n, c) => n + cardRating(c), 0) / Math.max(1, cards.length));
  d.bestGrade = ['S', 'A', 'B', 'C', 'D'].find((g) => d.rows.some((x) => x.grade === g)) ?? null;
});
const MOCK = { divisions, ours: 0, week: 20, half: 1, weeks: 26 };

// --- The game page: a plain game at City › Tongs (the ladder is replaced) ---
const s = createNewGame({ seed: 1234, startCrew: 'fresh' });
for (let w = 1; w <= 4; w++) { s.day = 7 * w; weeklyRivals(s); }
s.day += 1;

const BASE_CSS = `
  .mk ~ * { display: none !important; }
  .tongs > p.small.muted:first-of-type { display: none; }
  .mk { --teal: #6fb8b0; --amber: #e2a23f; --red: #cf5450; --hair: #2c2a30; --panelE: #34313a; margin: 8px 0 14px; display: grid; gap: 14px; }
  @media (min-width: 900px) { .mk { grid-template-columns: minmax(300px, 0.9fr) 1.3fr; align-items: start; } }
  .mk-panel { position: relative; background: linear-gradient(180deg, #1a191e, #121115); border: 1px solid var(--panelE); clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px)); }
  .mk-ph { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 14px; background: #0f0e12; border-bottom: 1px solid var(--hair); font: 600 0.68rem ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: 0.14em; text-transform: uppercase; color: #8a93a6; }
  .mk-ph b { color: var(--teal); font-weight: 600; }
  .mk-ph i { font-style: normal; color: #8a93a6; }
  .mk-sub { padding: 10px 14px 0; color: #8a93a6; font-size: 0.86rem; line-height: 1.4; }
  .mk-sub b { color: #e9ecf1; font-weight: 600; }
  .mk-seal { display: inline-grid; place-items: center; flex: none; width: 24px; height: 24px; border: 1.5px solid var(--c); color: var(--c); background: color-mix(in srgb, var(--c) 12%, #0f0e12); font: 700 0.62rem var(--display); letter-spacing: 0.04em; clip-path: polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 0 100%); }
  .mk-seal.is-ours { background: #3de8d8; color: #0a0c0f; border-color: #3de8d8; }
  /* The table */
  .mk-table { list-style: none; margin: 0; padding: 4px 0 6px; }
  .mk-row { display: grid; grid-template-columns: 26px 24px 1fr auto; align-items: center; gap: 10px; min-height: 52px; padding: 6px 14px 6px 11px; border-left: 3px solid transparent; border-bottom: 1px solid var(--hair); }
  .mk-row__p { font: 700 1rem var(--display); color: #8a93a6; text-align: right; font-variant-numeric: tabular-nums; }
  .mk-row__n { min-width: 0; }
  .mk-row__n strong { display: block; font: 700 0.98rem var(--display); letter-spacing: 0.06em; text-transform: uppercase; color: #e9ecf1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mk-row__n small { display: flex; align-items: center; gap: 8px; margin-top: 2px; color: #8a93a6; font-size: 0.74rem; white-space: nowrap; overflow: hidden; }
  .mk-row__s { font: 700 1.15rem var(--display); color: #e9ecf1; font-variant-numeric: tabular-nums; text-align: right; }
  .mk-row__s small { display: block; font: 600 0.56rem ui-monospace, Menlo, monospace; letter-spacing: 0.12em; color: #6b7280; }
  .mk-meter { display: block; width: 44px; height: 3px; margin: 3px 0 0 auto; background: #2c2a30; } .mk-meter i { display: block; height: 100%; background: #8a93a6; }
  .mk-row.is-up .mk-meter i { background: var(--teal); } .mk-row.is-ours .mk-meter i { background: #3de8d8; } .mk-row.is-down .mk-meter i { background: var(--red); } .mk-row.is-risk .mk-meter i { background: var(--amber); }
  .mk-row.is-up { border-left-color: var(--teal); background: linear-gradient(90deg, rgba(111,184,176,0.08), transparent 60%); }
  .mk-row.is-down { border-left-color: var(--red); }
  .mk-row.is-risk { border-left-color: var(--amber); }
  .mk-row.is-ours { background: linear-gradient(90deg, rgba(61,232,216,0.14), rgba(61,232,216,0.03)); }
  .mk-row.is-ours .mk-row__n strong, .mk-row.is-ours .mk-row__p { color: #3de8d8; }
  .mk-tag { font: 600 0.56rem ui-monospace, Menlo, monospace; letter-spacing: 0.12em; padding: 1px 5px; border: 1px solid currentColor; text-transform: uppercase; }
  .mk-line { display: flex; align-items: center; gap: 8px; padding: 3px 14px; font: 600 0.56rem ui-monospace, Menlo, monospace; letter-spacing: 0.16em; text-transform: uppercase; }
  .mk-line::after { content: ''; flex: 1; border-top: 1px dashed currentColor; opacity: 0.6; }
  .mk-line.is-up { color: var(--teal); } .mk-line.is-down { color: var(--red); } .mk-line.is-risk { color: var(--amber); }
  .mk-form { display: inline-flex; gap: 2px; }
  .mk-form i { width: 6px; height: 6px; background: #4a4650; }
  .mk-form i.up { background: var(--teal); clip-path: polygon(50% 0, 100% 100%, 0 100%); width: 7px; height: 7px; }
  .mk-form i.down { background: var(--red); clip-path: polygon(0 0, 100% 0, 50% 100%); width: 7px; height: 7px; }
  .mk-grade { display: inline-grid; place-items: center; width: 15px; height: 15px; font: 700 0.62rem var(--display); color: #0a0c0f; background: #8a93a6; }
  .mk-grade.S { background: #f2d541; } .mk-grade.A { background: #3de8d8; } .mk-grade.B { background: #d8dde6; }
  .mk-foot { padding: 10px 14px 12px; color: #8a93a6; font-size: 0.78rem; line-height: 1.4; border-top: 1px solid var(--hair); }
  .mk-foot b { color: #e9ecf1; font-weight: 600; }
  @media (min-width: 640px) {
    .mk-row { grid-template-columns: 26px 24px minmax(0, 1.6fr) 44px 64px minmax(0, 1.2fr) 56px; }
    .mk-row__n small { display: none; }
    .mk-col { color: #8a93a6; font-size: 0.8rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .mk-col--h { font: 700 0.95rem var(--display); color: #c9cfda; text-align: center; }
    .mk-head { display: grid; grid-template-columns: 26px 24px minmax(0, 1.6fr) 44px 64px minmax(0, 1.2fr) 56px; gap: 10px; padding: 8px 14px 6px 14px; font: 600 0.56rem ui-monospace, Menlo, monospace; letter-spacing: 0.14em; color: #6b7280; text-transform: uppercase; border-bottom: 1px solid var(--hair); }
    .mk-head span:last-child { text-align: right; }
  }
  @media (max-width: 639px) { .mk-col, .mk-head { display: none; } }
`;

const short = (d) => d.name.replace(/^The /, '');
const GLOW = (id, sd = 3) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sd}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
const SVGCSS = (k) => `.${k} { position: relative; overflow: hidden; } .${k} svg { display: block; width: 100%; max-width: 520px; margin: 0 auto; } .${k} text { font-family: Rajdhani, sans-serif; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; }`;
const LOOKS = { G1: SVGCSS('w1'), G2: SVGCSS('w2'), G3: SVGCSS('w3'), G4: SVGCSS('w4') };

// Painted parts (ART.md: flat planes, hard light from the right, no outlines)
const DEFS = `<defs>${GLOW('lg', 4)}${GLOW('lg2', 2)}
  <linearGradient id="wl" x1="0" x2="1"><stop offset="0" stop-color="#4a120d"/><stop offset="0.55" stop-color="#6e1d14"/><stop offset="1" stop-color="#8f2c1c"/></linearGradient>
  <linearGradient id="wlo" x1="0" x2="1"><stop offset="0" stop-color="#123a31"/><stop offset="0.55" stop-color="#1b5546"/><stop offset="1" stop-color="#25715c"/></linearGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8c56a"/><stop offset="1" stop-color="#b08530"/></linearGradient>
  <linearGradient id="jade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fd1ad"/><stop offset="1" stop-color="#2a8a6c"/></linearGradient>
  <radialGradient id="moon"><stop offset="0" stop-color="#f6ead0" stop-opacity="0.8"/><stop offset="1" stop-color="#f6ead0" stop-opacity="0"/></radialGradient>
  <filter id="soft"><feGaussianBlur stdDeviation="7"/></filter></defs>`;

/** A roof: two flat planes (shadow left, lit right), a gilded fascia, a ridge cap; upturned tips. */
function roof({ cx, y, L, R, rt, rh }, { shade = '#26212c', lit = '#463c50', trim = 'url(#gold)', trimLit = '#e8c56a' } = {}) {
  const e = y + rh;
  return `<polygon points="${cx},${y - 6} ${cx - rt},${y - 6} ${L + 30},${e - 5} ${L},${e - 13} ${L + 12},${e + 1} ${cx},${e + 1}" fill="${shade}"/>
    <polygon points="${cx},${y - 6} ${cx + rt},${y - 6} ${R - 30},${e - 5} ${R},${e - 13} ${R - 12},${e + 1} ${cx},${e + 1}" fill="${lit}"/>
    <polygon points="${L + 12},${e + 1} ${R - 12},${e + 1} ${R - 16},${e + 5} ${L + 16},${e + 5}" fill="${trim}"/>
    <polygon points="${cx},${e + 1} ${R - 12},${e + 1} ${R - 16},${e + 5} ${cx},${e + 5}" fill="${trimLit}" opacity="0.55"/>
    <rect x="${cx - rt - 2}" y="${y - 9}" width="${2 * rt + 4}" height="4" fill="${trim}"/>
    <polygon points="${L},${e - 13} ${L - 3},${e - 19} ${L + 6},${e - 11}" fill="${trimLit}"/><polygon points="${R},${e - 13} ${R + 3},${e - 19} ${R - 6},${e - 11}" fill="${trimLit}"/>`;
}
const lantern = (x, y) => `<rect x="${x - 0.6}" y="${y - 8}" width="1.2" height="8" fill="#c9a14a"/><ellipse cx="${x}" cy="${y + 7}" rx="7" ry="9" fill="#ff6a3d" opacity="0.45" filter="url(#lg)"/><ellipse cx="${x}" cy="${y + 7}" rx="6" ry="8" fill="#e0432f"/><rect x="${x + 1}" y="${y}" width="3" height="14" fill="#ff8a5c" opacity="0.6"/><rect x="${x - 3}" y="${y + 15}" width="6" height="2" fill="#c9a14a"/>`;
function plaque(cx, y, w, label, { ours = false, cream = false } = {}) {
  const fs = Math.min(11.5, (w - 10) / (label.length * 0.66));
  const fill = ours ? 'url(#jade)' : cream ? '#f3e6c4' : 'url(#gold)';
  return `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="20" fill="${fill}"/><rect x="${cx}" y="${y}" width="${w / 2}" height="20" fill="#fff" opacity="0.08"/>
    <text x="${cx}" y="${y + 14.2}" text-anchor="middle" font-size="${fs.toFixed(1)}" fill="${ours ? '#04221a' : '#2a1806'}">${label}</text>`;
}
/** A storey: wall (red, lit from the right), posts, lit lattice windows, its roof above and its plaque. */
function storey(s, d, isO, label, { sil = false } = {}) {
  const { cx, y, w, rh, bh } = s; const e = y + rh; let g = '';
  g += `<rect x="${cx - w / 2}" y="${e + 3}" width="${w}" height="${bh - 3}" fill="${sil ? '#100d14' : isO ? 'url(#wlo)' : 'url(#wl)'}"/>`;
  for (let px = cx - w / 2 + 8; px < cx + w / 2 - 6; px += 24) {
    g += `<rect x="${px}" y="${e + 3}" width="4" height="${bh - 3}" fill="${sil ? '#0a080d' : '#2a0906'}" opacity="0.75"/>`;
    g += `<rect x="${px + 8}" y="${e + 9}" width="10" height="${bh - 16}" fill="#f0b45a" opacity="${isO ? 0.85 : sil ? 0.75 : 0.28}"/>`;
  }
  g += roof(s, sil ? { shade: '#0c0a0f', lit: '#17131c', trim: '#2a2230', trimLit: '#3a3040' } : isO ? { trim: 'url(#jade)', trimLit: '#8fe3c8' } : {});
  g += plaque(cx, e + 8, Math.min(w - 24, label.length * 7 + 18), label, { ours: isO, cream: sil });
  if (isO) g += lantern(cx - w / 2 - 6, e + 6) + lantern(cx + w / 2 + 6, e + 6);
  return g;
}
const geo = (d, k, { W = 360, top, rh = 22, bh = 36, gap = 0 }) => { const w = 116 + (d.size - 6) * 12.5; const cx = W / 2; const y = top + k * (rh + bh + gap); return { w, cx, y, rh, bh, L: cx - w / 2 - 22, R: cx + w / 2 + 22, rt: w * 0.26 }; };
const labelOf = (d, ours, us, nth) => (d === ours ? `${short(d)} · you ${nth(us.place)}/${d.rows.length}` : d.size <= 8 ? short(d) : `${short(d)} · ${d.rows.length}`);
const finial = (cx, y, c = '#c9a14a') => `<rect x="${cx - 1.5}" y="${y - 46}" width="3" height="42" fill="${c}"/>${[0, 1, 2, 3].map((k) => `<ellipse cx="${cx}" cy="${y - 38 + k * 8}" rx="${4 + k * 1.3}" ry="2" fill="${c}"/>`).join('')}<circle cx="${cx}" cy="${y - 48}" r="3" fill="${c}"/>`;

const PYR = {
  // G1 The pagoda, painted: flat planes lit from the right, gold plaques, the moon, mist at its feet
  G1: ({ D, ours, us, nth }) => {
    const W = 360, top = 86; let g = DEFS;
    g += `<rect width="${W}" height="520" fill="url(#sky1)"/><defs><linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0c1a"/><stop offset="1" stop-color="#1b2034"/></linearGradient></defs>`;
    for (let i = 0; i < 30; i++) g += `<rect x="${(i * 89) % W}" y="${(i * 37) % 140}" width="1.4" height="1.4" fill="#8c95b5" opacity="0.5"/>`;
    g += `<circle cx="292" cy="62" r="54" fill="url(#moon)"/><circle cx="292" cy="62" r="22" fill="#f6ead0"/><circle cx="300" cy="58" r="22" fill="#e7d9b8" opacity="0.4"/>`;
    g += `<polygon points="0,380 60,320 110,350 170,300 230,345 300,295 360,330 360,520 0,520" fill="#141827"/><polygon points="170,300 230,345 300,295 360,330 360,520 170,520" fill="#181d2e"/>`;
    g += finial(W / 2, top - 8);
    [...D].reverse().forEach((d, k) => { g += storey(geo(d, k, { top }), d, d === ours, labelOf(d, ours, us, nth)); });
    const base = top + D.length * 58;
    g += `<rect x="54" y="${base}" width="${W - 108}" height="9" fill="#3a3038"/><rect x="${W / 2}" y="${base}" width="${W / 2 - 54}" height="9" fill="#4a3e48"/><rect x="36" y="${base + 9}" width="${W - 72}" height="9" fill="#2a2228"/><rect x="${W / 2}" y="${base + 9}" width="${W / 2 - 36}" height="9" fill="#352b33"/>`;
    g += `<ellipse cx="90" cy="${base + 14}" rx="120" ry="14" fill="#c9d2e4" opacity="0.13" filter="url(#soft)"/><ellipse cx="290" cy="${base + 18}" rx="110" ry="12" fill="#c9d2e4" opacity="0.1" filter="url(#soft)"/>`;
    return `<div class="w1"><svg viewBox="0 0 ${W} ${base + 30}">${g}</svg></div>`;
  },

  // G2 The mountain temple: the ink mountain, painted, with a temple roof at each terrace and a lantern-lit stair up
  G2: ({ D, ours, us, nth }) => {
    const W = 360, H = 500; let g = DEFS;
    g += `<defs><linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1020"/><stop offset="1" stop-color="#262a3c"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sky2)"/>`;
    g += `<circle cx="70" cy="70" r="56" fill="url(#moon)"/><circle cx="70" cy="70" r="20" fill="#f6ead0"/>`;
    g += `<polygon points="0,300 70,220 120,260 170,170 230,230 290,150 360,220 360,500 0,500" fill="#1a1e2c"/>`;
    // the mountain: shadow plane left of the ridge, lit plane right
    g += `<polygon points="0,500 25,430 70,390 110,320 140,240 180,60 180,500" fill="#23252e"/><polygon points="180,60 215,170 255,250 300,330 340,400 360,500 180,500" fill="#3b3d48"/>`;
    g += `<polygon points="180,60 168,120 158,200 172,260 180,240" fill="#2c2e38"/><polygon points="180,60 196,110 190,180 205,240 220,210" fill="#4a4c58"/>`;
    for (const [x, y, rx] of [[80, 360, 130], [290, 290, 120], [130, 210, 100], [250, 150, 80]]) g += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="13" fill="#d2d9e6" opacity="0.12" filter="url(#soft)"/>`;
    const P = [[180, 452], [112, 384], [250, 318], [124, 250], [238, 184], [180, 108]];
    // the stair: lit below us, dim above
    const iO = D.indexOf(ours);
    for (let k = 0; k < P.length - 1; k++) {
      const [x1, y1] = P[k], [x2, y2] = P[k + 1]; const lit = k < iO;
      g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${lit ? '#f0b45a' : '#cfc6b0'}" stroke-opacity="${lit ? 0.7 : 0.28}" stroke-width="2.4" stroke-dasharray="2 5" stroke-linecap="square"/>`;
      for (let t = 0.25; t < 1; t += 0.25) g += `<circle cx="${x1 + (x2 - x1) * t}" cy="${y1 + (y2 - y1) * t}" r="1.6" fill="${k < iO ? '#f0b45a' : '#6b6a72'}"/>`;
    }
    D.forEach((d, i) => {
      const [cx, y] = P[i]; const isO = d === ours; const w = 132; const s = { cx, y: y - 30, w, rh: 16, bh: 30, L: cx - w / 2 - 16, R: cx + w / 2 + 16, rt: w * 0.26 };
      g += storey(s, d, isO, isO ? `${short(d)} · ${nth(us.place)}/${d.rows.length}` : short(d));
      if (i === 5) g += finial(cx, s.y - 8);
    });
    return `<div class="w2"><svg viewBox="0 0 ${W} ${H}">${g}</svg></div>`;
  },

  // G3 Into the clouds: the painted pagoda with a band of cloud between storeys; the top storey stands in moonlight above them
  G3: ({ D, ours, us, nth }) => {
    const W = 360, top = 92, gap = 10; let g = DEFS;
    g += `<defs><linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121735"/><stop offset="0.5" stop-color="#1c2140"/><stop offset="1" stop-color="#2a2236"/></linearGradient></defs><rect width="${W}" height="600" fill="url(#sky3)"/>`;
    g += `<circle cx="${W / 2}" cy="58" r="70" fill="url(#moon)"/><circle cx="${W / 2}" cy="58" r="26" fill="#f6ead0"/>`;
    g += finial(W / 2, top - 8, '#e8c56a');
    const rows = [...D].reverse();
    rows.forEach((d, k) => {
      const s = geo(d, k, { top, gap });
      g += storey(s, d, d === ours, labelOf(d, ours, us, nth));
      // a cloud band under each storey but the lowest
      const cy = s.y + s.rh + s.bh + gap / 2 + 2;
      if (k < rows.length - 1) {
        g += `<ellipse cx="${s.cx - s.w / 2 - 10}" cy="${cy}" rx="70" ry="10" fill="#e6e9f2" opacity="0.18" filter="url(#soft)"/><ellipse cx="${s.cx + s.w / 2 + 10}" cy="${cy}" rx="70" ry="10" fill="#e6e9f2" opacity="0.18" filter="url(#soft)"/>`;
        for (const sx of [-1, 1]) { const bx = s.cx + sx * (s.w / 2 + 26); g += `<circle cx="${bx}" cy="${cy}" r="9" fill="#d6dbe8" opacity="0.55"/><circle cx="${bx + sx * 12}" cy="${cy + 2}" r="7" fill="#d6dbe8" opacity="0.5"/><circle cx="${bx - sx * 11}" cy="${cy + 3}" r="6" fill="#c2c8d8" opacity="0.5"/>`; }
      }
    });
    const base = top + D.length * (58 + gap);
    g += `<rect x="0" y="${base - 6}" width="${W}" height="40" fill="#d6dbe8" opacity="0.12" filter="url(#soft)"/>`;
    g += `<text x="${W - 12}" y="${top + 18}" text-anchor="end" font-size="9" fill="#e8c56a" opacity="0.8">THE TOP</text>`;
    return `<div class="w3"><svg viewBox="0 0 ${W} ${base + 20}">${g}</svg></div>`;
  },

  // G4 At dusk: the pagoda as a silhouette against a sunset, its windows lit, paper banners for names; ours jade-lit
  G4: ({ D, ours, us, nth }) => {
    const W = 360, top = 86; let g = DEFS;
    g += `<defs><linearGradient id="sky4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151530"/><stop offset="0.45" stop-color="#4b2847"/><stop offset="0.75" stop-color="#b4504a"/><stop offset="1" stop-color="#f09a52"/></linearGradient><radialGradient id="sun"><stop offset="0" stop-color="#ffd27a" stop-opacity="0.9"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>`;
    const base = top + D.length * 58;
    g += `<rect width="${W}" height="${base + 30}" fill="url(#sky4)"/><circle cx="${W / 2}" cy="${base - 40}" r="120" fill="url(#sun)"/><circle cx="${W / 2}" cy="${base - 30}" r="46" fill="#ffcf7a" opacity="0.9"/>`;
    for (const [x, y] of [[60, 70], [78, 62], [300, 110], [286, 120]]) g += `<path d="M${x - 6},${y} Q${x - 3},${y - 4} ${x},${y} Q${x + 3},${y - 4} ${x + 6},${y}" fill="none" stroke="#1a1020" stroke-width="1.4"/>`;
    g += `<polygon points="0,${base - 40} 50,${base - 70} 90,${base - 50} 140,${base - 80} 220,${base - 60} 280,${base - 90} 360,${base - 60} 360,${base + 30} 0,${base + 30}" fill="#2a1626" opacity="0.8"/>`;
    g += finial(W / 2, top - 8, '#120f16');
    [...D].reverse().forEach((d, k) => { g += storey(geo(d, k, { top }), d, d === ours, labelOf(d, ours, us, nth), { sil: true }); });
    g += `<rect x="30" y="${base}" width="${W - 60}" height="10" fill="#0c0a0f"/><rect x="0" y="${base + 10}" width="${W}" height="20" fill="#0a080d"/>`;
    return `<div class="w4"><svg viewBox="0 0 ${W} ${base + 30}">${g}</svg></div>`;
  },
};

function render(look, openIdx) {
  const { divisions: D } = MOCK;
  const ours = D[MOCK.ours]; const us = ours.rows.find((x) => x.ours);
  const open = D[openIdx];
  const nth = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
  const seal = (x, cls = '') => `<span class="mk-seal${x.ours ? ' is-ours' : ''}${cls}" style="--c:${x.colour}">${x.letters}</span>`;
  const formPips = (f) => `<span class="mk-form" aria-label="Form">${f.map((k) => `<i class="${k}"></i>`).join('')}</span>`;
  const grade = (g) => (g ? `<span class="mk-grade ${g}">${g}</span>` : '');
  const pyr = PYR[look]({ D, ours, us, open, nth, seal });
  const n = open.rows.length;
  const zone = (i) => (!open.top && i < 2 ? 'up' : open.foot ? (i >= n - 4 && !open.rows[i].ours ? 'risk' : '') : i >= n - 2 ? 'down' : '');
  const rows = open.rows.map((x, i) => {
    const z = zone(i);
    const line = i === 2 && !open.top ? '<li class="mk-line is-up">Promotion line</li>' : (open.foot ? i === n - 4 : i === n - 2) ? `<li class="mk-line is-${open.foot ? 'risk' : 'down'}">${open.foot ? 'May fold at the settle' : 'The drop'}</li>` : '';
    return `${line}<li class="mk-row${z ? ' is-' + z : ''}${x.ours ? ' is-ours' : ''}"><span class="mk-row__p">${x.place}</span>${seal(x)}<span class="mk-row__n"><strong>${x.name}</strong><small>${formPips(x.form)} ${grade(x.grade)} ${x.best}</small></span><span class="mk-col mk-col--h">${x.halls}</span><span class="mk-col">${formPips(x.form)}</span><span class="mk-col">${grade(x.grade)} ${x.best}</span><span class="mk-row__s">${x.standing}<small>${x.ours ? 'OURS' : ''}</small><span class="mk-meter"><i style="width:${Math.round(x.standing / open.rows[0].standing * 100)}%"></i></span></span></li>`;
  }).join('');
  const pyrHead = `<div class="mk-ph"><span>PYRAMID // <b>The city</b></span><i>H${MOCK.half} · wk ${MOCK.week}/${MOCK.weeks}</i></div>`;
  const sub = `<p class="mk-sub">Seventy-two tongs. Every half-season <b>the top two of each division go up</b> and the bottom two go down. ${open.foot ? '' : ''}</p>`;
  const foot = open === ours
    ? `<p class="mk-foot">You are <b>${nth(us.place)}</b>, ${open.rows[1].standing - us.standing > 0 ? `<b>${open.rows[1].standing - us.standing + 1}</b> behind the line` : '<b>on the line</b>'}. Six weeks to the settle. Standing: jobs by threat, halls and the Book.</p>`
    : `<p class="mk-foot">The ${open.name.replace(/^The /, '')} work at threat ${open.level}; their best names are graded on the Book. You are ${D.indexOf(open) - MOCK.ours} divisions below.</p>`;
  return `<div class="mk mk--${look}">
    <section class="mk-panel">${pyrHead}${pyr}</section>
    <section class="mk-panel"><div class="mk-ph"><span>TABLE // <b>${open.name.replace(/^The /, '')}</b></span><i>${open === ours ? 'Ours · ' : ''}${n} tongs</i></div>
      <div class="mk-head"><span>#</span><span></span><span>Tong</span><span>Halls</span><span>Form</span><span>Best name</span><span>Standing</span></div>
      <ul class="mk-table">${rows}</ul>${foot}</section>
  </div>`;
}

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5203', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
const SHOTS = [['G1', 0], ['G2', 0], ['G3', 0], ['G4', 0]];
try {
  for (const [size, w, h] of [['phone', 390, 844], ['landscape', 844, 390], ['desktop', 1440, 900]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.goto('http://localhost:5203/');
    await p.evaluate((st) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(st)); }, s);
    await p.reload(); await p.waitForTimeout(500);
    for (const sel of ['[data-action="nav"][data-id="city"]', '[data-action="city-tab"][data-id="tongs"]']) {
      await p.locator(sel).filter({ visible: true }).first().click(); await p.waitForTimeout(500);
    }
    for (const [look, openIdx] of SHOTS) {
      await p.evaluate(({ css, html }) => {
        document.querySelector('#mk-style')?.remove(); document.querySelector('.mk')?.remove();
        const st = document.createElement('style'); st.id = 'mk-style'; st.textContent = css; document.head.append(st);
        const lad = document.querySelector('.ladder') ?? document.querySelector('.tongs .bookcard, .tongs > *:nth-child(3)');
        const t = document.createElement('template'); t.innerHTML = html.trim(); lad.before(t.content.firstChild);
        lad.style.display = 'none';
        document.querySelector('.mk').scrollIntoView({ block: 'start' }); window.scrollBy(0, -12);
      }, { css: BASE_CSS + LOOKS[look], html: render(look, openIdx) });
      await p.waitForTimeout(250);
      const name = `r6-${size}-${look}`;
      if (size === 'phone') {
        await p.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const pos = getComputedStyle(el).position; if ((pos === 'fixed' || pos === 'sticky') && !el.closest('.mk')) el.style.visibility = 'hidden'; } });
        await p.locator('.mk').screenshot({ path: `${out}${name}.png` });
        await p.evaluate(() => { for (const el of document.querySelectorAll('body *')) if (el.style.visibility === 'hidden') el.style.visibility = ''; });
      }
      else await p.screenshot({ path: `${out}${name}.png` });
    }
    await p.close();
  }
} finally {
  await b.close();
  process.kill(-srv.pid);
}
console.log('done');
