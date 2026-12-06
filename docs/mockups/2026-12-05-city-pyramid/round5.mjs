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

const HUE = ['#9aa2b2', '#d8925c', '#cdd5e0', '#6bdcbb', '#76b6ff', '#f7de66']; // Iron, Bronze, Steel, Jade, Sapphire, Gold (round 3)
const short = (d) => d.name.replace(/^The /, '');
const GLOW = (id, sd = 2.5) => `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${sd}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
const SVGCSS = (k) => `.${k} { position: relative; overflow: hidden; } .${k} svg { display: block; width: 100%; max-width: 520px; margin: 0 auto; } .${k} text { font-family: Rajdhani, sans-serif; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; }`;

const LOOKS = {
  C1: SVGCSS('v1') + `.v1 { background: linear-gradient(180deg, #06070b, #0d1320 70%, #121a28); }`,
  C2: SVGCSS('v2') + `.v2 { background: radial-gradient(ellipse at 40% 85%, rgba(61,232,216,0.16), transparent 55%), #080a0d; } .v2::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0 1px, transparent 1px 3px); }`,
  C3: `
  .v3 { padding: 20px 12px 16px; display: grid; gap: 14px; justify-items: center;
    background: linear-gradient(180deg, rgba(8,8,12,0.55), rgba(8,8,12,0.85)), repeating-linear-gradient(0deg, transparent 0 17px, #1a1416 17px 18px), repeating-linear-gradient(90deg, #211a1c 0 1px, #191416 1px 36px); }
  .v3-s { position: relative; box-sizing: border-box; padding: 9px 14px 8px; text-align: center; border: 2px solid var(--c); background: rgba(6,6,9,0.82);
    box-shadow: 0 0 12px color-mix(in srgb, var(--c) 55%, transparent), inset 0 0 12px color-mix(in srgb, var(--c) 28%, transparent); }
  .v3-s::before, .v3-s::after { content: ''; position: absolute; top: -9px; width: 3px; height: 8px; background: #3a3438; } .v3-s::before { left: 22%; } .v3-s::after { right: 22%; }
  .v3-s b { display: block; font: 700 1.05rem var(--display); letter-spacing: 0.16em; color: #fff; text-transform: uppercase; text-shadow: 0 0 6px var(--c), 0 0 14px var(--c); white-space: nowrap; }
  .v3-s small { font: 600 0.58rem var(--display); letter-spacing: 0.24em; color: var(--c); text-transform: uppercase; }
  .v3-s.is-top { padding: 12px 10px 10px; } .v3-s.is-top b { font-size: 1.1rem; letter-spacing: 0.12em; }
  .v3-s.is-ours { border-width: 2.5px; }
  .v3-tag { position: absolute; right: -6px; bottom: -14px; padding: 2px 8px; background: #3de8d8; color: #061012; font: 700 0.6rem var(--display); letter-spacing: 0.16em; box-shadow: 0 0 10px rgba(61,232,216,0.7); }`,
  A1: SVGCSS('v4') + `.v4 { background: linear-gradient(180deg, #0b0d1c, #141a2e 60%, #1a1a24); }`,
  A2: SVGCSS('v5') + `.v5 { background: linear-gradient(180deg, #14161b, #0c0d10); }`,
  A3: `
  .v6 { position: relative; padding: 20px 12px 16px; display: grid; gap: 8px; justify-items: center; background: radial-gradient(ellipse at 50% 0%, rgba(212,168,75,0.14), transparent 55%), linear-gradient(180deg, #140c0a, #0c0807); }
  .v6-p { position: relative; display: grid; grid-template-columns: 30px 1fr auto; gap: 10px; align-items: center; box-sizing: border-box; min-height: 48px; padding: 6px 22px;
    background: linear-gradient(180deg, #24120f, #120807); box-shadow: inset 0 0 0 1px #c9a14a, inset 0 0 0 4px #160b09, inset 0 0 0 5px rgba(201,161,74,0.45);
    clip-path: polygon(12px 0, calc(100% - 12px) 0, 100% 100%, 0 100%); }
  .v6-p .v6-c { display: grid; place-items: center; width: 26px; height: 26px; background: #b8322a; color: #fbeee0; font: 700 0.82rem var(--display); transform: rotate(-4deg); box-shadow: inset 0 0 0 1.5px rgba(251,238,224,0.65); }
  .v6-p b { font: 700 0.95rem var(--display); letter-spacing: 0.14em; color: #f1e6cc; text-transform: uppercase; text-align: center; white-space: nowrap; }
  .v6-p small { font: 700 0.9rem var(--display); color: #d4a84b; }
  .v6-p.is-top { background: linear-gradient(180deg, #e9c766, #a47a22); box-shadow: inset 0 0 0 1px #fff3c4, inset 0 0 0 4px #b98d2e, inset 0 0 0 5px rgba(60,35,5,0.5); }
  .v6-p.is-top b { color: #2a1806; } .v6-p.is-top small { color: #3a2408; }
  .v6-p.is-ours { background: linear-gradient(180deg, #17362e, #0b1b17); box-shadow: inset 0 0 0 1px #6bdcbb, inset 0 0 0 4px #0b1b17, inset 0 0 0 5px rgba(107,220,187,0.4); }
  .v6-p.is-ours .v6-c { background: #2f8f74; } .v6-p.is-ours b { color: #b9f2e0; }
  .v6-cloud { position: absolute; top: 50%; transform: translateY(-50%); width: 34px; height: 18px; opacity: 0.8; }
  .v6-you { font: 700 0.6rem var(--display); letter-spacing: 0.2em; color: #6bdcbb; margin-top: -2px; }`,
};

const CLOUD = (flip) => `<svg class="v6-cloud" style="${flip ? 'right:-40px;transform:translateY(-50%) scaleX(-1)' : 'left:-40px'}" viewBox="0 0 34 18"><path d="M2 14c0-4 4-6 7-4 0-4 5-7 9-4 2-3 8-3 9 2 4 0 6 4 4 6" fill="none" stroke="#c9a14a" stroke-width="1.4"/><path d="M9 14c1-2 4-2 5 0" fill="none" stroke="#c9a14a" stroke-width="1.2"/></svg>`;

const PYR = {
  // C1 The megatower: six setbacks of an arcology, each with a neon band in its metal, ours lit
  C1: ({ D, ours, us, nth }) => {
    const W = 360, fh = 54, top = 74; let g = `<defs>${GLOW('gl1')}<linearGradient id="wall" x1="0" x2="1"><stop offset="0" stop-color="#1a1e29"/><stop offset="0.8" stop-color="#12151d"/><stop offset="1" stop-color="#0a0c11"/></linearGradient><linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fe9ff" stop-opacity="0.18"/><stop offset="1" stop-color="#9fe9ff" stop-opacity="0"/></linearGradient></defs>`;
    for (let i = 0; i < 30; i++) { const w = 14 + (i * 7) % 16, h = 60 + (i * 41) % 130, x = i * 13 - 8; g += `<rect x="${x}" y="${top + 6 * fh + 20 - h}" width="${w}" height="${h}" fill="#0b0f18"/>`; }
    for (let i = 0; i < 40; i++) g += `<line x1="${(i * 47) % W}" y1="${(i * 31) % 420}" x2="${(i * 47) % W - 6}" y2="${(i * 31) % 420 + 18}" stroke="#6f8aa8" stroke-opacity="0.12"/>`;
    g += `<polygon points="${W / 2 - 4},${top - 30} ${W / 2 - 120},0 ${W / 2 - 70},0" fill="url(#beam)"/><polygon points="${W / 2 + 4},${top - 30} ${W / 2 + 130},0 ${W / 2 + 80},0" fill="url(#beam)"/>`;
    g += `<rect x="${W / 2 - 1.5}" y="${top - 44}" width="3" height="44" fill="#3a3f4c"/><circle cx="${W / 2}" cy="${top - 46}" r="3" fill="#ff3d5f" filter="url(#gl1)"/>`;
    [...D].reverse().forEach((d, k) => {
      const i = D.indexOf(d); const w = 128 + (d.size - 6) * 12.5; const x = (W - w) / 2; const y = top + k * fh; const isO = d === ours; const c = isO ? '#3de8d8' : HUE[i];
      g += `<rect x="${x}" y="${y}" width="${w}" height="${fh}" fill="url(#wall)"/>`;
      for (let wx = x + 10; wx < x + w - 10; wx += 9) for (let wy = y + 26; wy < y + fh - 6; wy += 8) { const lit = ((wx * 13 + wy * 7) % 11) < (isO ? 7 : 2); g += `<rect x="${wx}" y="${wy}" width="4" height="3" fill="${lit ? c : '#20242e'}" fill-opacity="${lit ? 0.8 : 1}"/>`; }
      g += `<rect x="${x}" y="${y}" width="${w}" height="3" fill="${c}" filter="url(#gl1)"/>`;
      g += `<text x="${x + 10}" y="${y + 19}" font-size="13" fill="${c}" filter="url(#gl1)">${short(d)}</text>`;
      g += `<text x="${x + w - 10}" y="${y + 19}" font-size="11" text-anchor="end" fill="${isO ? '#3de8d8' : '#7d8798'}">${isO ? `YOU ${nth(us.place)}/${d.rows.length}` : d.rows.length}</text>`;
    });
    const base = top + D.length * fh;
    g += `<rect x="0" y="${base}" width="${W}" height="24" fill="#0a0c12"/><rect x="0" y="${base}" width="${W}" height="1" fill="#3de8d8" fill-opacity="0.4"/>`;
    return `<div class="v1"><svg viewBox="0 0 ${W} ${base + 24}">${g}</svg></div>`;
  },

  // C2 A wireframe pyramid in projection, slices in each metal, callouts to the right
  C2: ({ D, ours, us, nth }) => {
    const W = 380, H = 420; const A = [118, 30], FL = [12, 380], FR = [208, 380], BR = [262, 340];
    const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    let g = `<defs>${GLOW('gl2', 2)}</defs>`;
    for (let i = 0; i < 9; i++) g += `<ellipse cx="135" cy="372" rx="${40 + i * 16}" ry="${8 + i * 3.2}" fill="none" stroke="#3de8d8" stroke-opacity="${0.22 - i * 0.02}"/>`;
    const ts = [0, 0.2, 0.36, 0.51, 0.66, 0.82, 1]; // apex to base; slice k between ts[k] and ts[k+1] (top first)
    [...D].reverse().forEach((d, k) => {
      const i = D.indexOf(d); const isO = d === ours; const c = isO ? '#3de8d8' : HUE[i];
      const t0 = ts[k], t1 = ts[k + 1];
      const f = [lerp(A, FL, t0), lerp(A, FR, t0), lerp(A, FR, t1), lerp(A, FL, t1)];
      const r = [lerp(A, FR, t0), lerp(A, BR, t0), lerp(A, BR, t1), lerp(A, FR, t1)];
      g += `<polygon points="${f.map((p) => p.join(',')).join(' ')}" fill="${c}" fill-opacity="${isO ? 0.4 : 0.13}" stroke="${c}" stroke-opacity="0.85"/>`;
      g += `<polygon points="${r.map((p) => p.join(',')).join(' ')}" fill="${c}" fill-opacity="${isO ? 0.22 : 0.06}" stroke="${c}" stroke-opacity="0.6"/>`;
      const m = lerp(lerp(A, BR, t0), lerp(A, BR, t1), 0.5); const ly = 30 + k * 62 + 20;
      g += `<polyline points="${m[0]},${m[1]} ${m[0] + 14},${m[1]} 268,${ly}" fill="none" stroke="${c}" stroke-opacity="0.7"/><rect x="266" y="${ly - 2}" width="4" height="4" fill="${c}"/>`;
      g += `<text x="276" y="${ly - 2}" font-size="9" fill="#6b7280" style="letter-spacing:.16em">DIV.${ROMAN[i]}</text>`;
      g += `<text x="276" y="${ly + 13}" font-size="13" fill="${c}" ${isO ? 'filter="url(#gl2)"' : ''}>${short(d).replace(' Houses', '')}</text>`;
      g += `<text x="276" y="${ly + 26}" font-size="9.5" fill="${isO ? '#3de8d8' : '#8a93a6'}">${isO ? `YOU ${nth(us.place)} OF ${d.rows.length}` : `${d.rows.length} TONGS`}</text>`;
    });
    g += `<line x1="${A[0]}" y1="${A[1]}" x2="${FL[0]}" y2="${FL[1]}" stroke="#3de8d8" stroke-opacity="0.9"/><line x1="${A[0]}" y1="${A[1]}" x2="${FR[0]}" y2="${FR[1]}" stroke="#3de8d8" stroke-opacity="0.9"/><line x1="${A[0]}" y1="${A[1]}" x2="${BR[0]}" y2="${BR[1]}" stroke="#3de8d8" stroke-opacity="0.6"/>`;
    g += `<circle cx="${A[0]}" cy="${A[1]}" r="3" fill="#f7de66" filter="url(#gl2)"/>`;
    g += `<text x="12" y="410" font-size="9" fill="#4f7a76" style="letter-spacing:.2em">PROJ // LANTERN BAY // 72 TONGS</text>`;
    return `<div class="v2"><svg viewBox="0 0 ${W} ${H}">${g}</svg></div>`;
  },

  // C3 Neon signs on a brick wall, stacked like the pyramid
  C3: ({ D, ours, us, nth }) => `<div class="v3">${[...D].reverse().map((d) => {
    const i = D.indexOf(d); const isO = d === ours; const w = 70 + (d.size - 6) / 14 * 30;
    return `<div class="v3-s${d.top ? ' is-top' : ''}${isO ? ' is-ours' : ''}" style="width:${w}%;--c:${isO ? '#3de8d8' : i === 5 ? '#f7de66' : [ '#9aa2b2', '#ff9a5a', '#c9d4ff', '#5fe0a5', '#5aa7ff' ][i]}"><b>${short(d)}</b><small>${ROMAN[i]} · ${d.rows.length} tongs</small>${isO ? `<span class="v3-tag">YOU · ${nth(us.place).toUpperCase()}</span>` : ''}</div>`;
  }).join('')}</div>`,

  // A1 The pagoda: six roofs with upturned eaves, a plaque on each storey, lanterns lit on ours
  A1: ({ D, ours, us, nth }) => {
    const W = 360, rh = 20, bh = 34, top = 74; let g = `<defs>${GLOW('gl4', 3)}<linearGradient id="roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3340"/><stop offset="1" stop-color="#17141b"/></linearGradient><linearGradient id="wallp" x1="0" x2="1"><stop offset="0" stop-color="#4a1712"/><stop offset="0.7" stop-color="#3a110d"/><stop offset="1" stop-color="#220a08"/></linearGradient><radialGradient id="moon"><stop offset="0" stop-color="#f3e6c4" stop-opacity="0.9"/><stop offset="1" stop-color="#f3e6c4" stop-opacity="0"/></radialGradient></defs>`;
    g += `<circle cx="292" cy="58" r="48" fill="url(#moon)"/><circle cx="292" cy="58" r="22" fill="#f3e6c4" fill-opacity="0.85"/>`;
    g += `<path d="M0 360 L50 300 L90 330 L140 280 L190 320 L240 270 L300 320 L360 290 L360 470 L0 470Z" fill="#11131f"/>`;
    // the finial
    g += `<rect x="${W / 2 - 1.5}" y="${top - 52}" width="3" height="40" fill="#c9a14a"/>`; for (let k = 0; k < 4; k++) g += `<ellipse cx="${W / 2}" cy="${top - 44 + k * 8}" rx="${5 + k}" ry="2" fill="#c9a14a"/>`;
    [...D].reverse().forEach((d, k) => {
      const i = D.indexOf(d); const isO = d === ours; const w = 112 + (d.size - 6) * 13; const L = (W - w) / 2 - 18, R = (W + w) / 2 + 18; const y = top + k * (rh + bh);
      const edge = isO ? '#6bdcbb' : i === 5 ? '#f7de66' : '#c9a14a';
      // the storey's wall and posts
      g += `<rect x="${(W - w) / 2}" y="${y + rh - 2}" width="${w}" height="${bh}" fill="url(#wallp)"/>`;
      for (let px = (W - w) / 2 + 6; px < (W + w) / 2 - 4; px += 22) g += `<rect x="${px}" y="${y + rh - 2}" width="3" height="${bh}" fill="#250907"/>`;
      // the roof with upturned eaves
      g += `<path d="M${L},${y + 2} Q${L + 10},${y + rh} ${L + 30},${y + rh} L${R - 30},${y + rh} Q${R - 10},${y + rh} ${R},${y + 2} L${R - 34},${y + 6} L${W / 2 + w * 0.3},${y - 4} L${W / 2 - w * 0.3},${y - 4} L${L + 34},${y + 6} Z" fill="url(#roof)" stroke="${edge}" stroke-width="1.2"/>`;
      // the plaque
      const pw = Math.min(w - 16, 176); const label = `${short(d)}${isO ? '' : ` · ${d.rows.length}`}`; const fs = Math.min(12, pw / (label.length * 0.72));
      g += `<rect x="${W / 2 - pw / 2}" y="${y + rh + 5}" width="${pw}" height="22" fill="${isO ? '#0f2a23' : '#120a08'}" stroke="${edge}"/>`;
      g += `<text x="${W / 2}" y="${y + rh + 20.5}" text-anchor="middle" font-size="${fs.toFixed(1)}" fill="${isO ? '#b9f2e0' : i === 5 ? '#f7de66' : '#f1e6cc'}">${label}</text>`;
      if (isO) {
        for (const lx of [(W - w) / 2 + 14, (W + w) / 2 - 14]) g += `<line x1="${lx}" y1="${y + rh}" x2="${lx}" y2="${y + rh + 8}" stroke="#c9a14a"/><ellipse cx="${lx}" cy="${y + rh + 16}" rx="7" ry="9" fill="#e0432f" filter="url(#gl4)"/><rect x="${lx - 3}" y="${y + rh + 24}" width="6" height="2" fill="#c9a14a"/>`;
        g += `<rect x="${W / 2 - 44}" y="${y + rh + bh + 6}" width="88" height="18" fill="#b8322a"/><text x="${W / 2}" y="${y + rh + bh + 19}" text-anchor="middle" font-size="10.5" fill="#fbeee0">YOU ${nth(us.place).toUpperCase()} OF ${d.rows.length}</text>`;
      }
    });
    const base = top + D.length * (rh + bh);
    g += `<rect x="40" y="${base + 28}" width="${W - 80}" height="8" fill="#2a1f1a"/><rect x="24" y="${base + 36}" width="${W - 48}" height="8" fill="#1d1612"/>`;
    return `<div class="v4"><svg viewBox="0 0 ${W} ${base + 46}">${g}</svg></div>`;
  },

  // A2 The mountain: an ink-wash peak, the divisions as plaques on a path that winds up, mist between
  A2: ({ D, ours, us, nth }) => {
    const W = 360, H = 470; let g = `<defs><linearGradient id="mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a505c"/><stop offset="1" stop-color="#121418"/></linearGradient><linearGradient id="mt2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2e36"/><stop offset="1" stop-color="#111318"/></linearGradient><filter id="mist"><feGaussianBlur stdDeviation="8"/></filter><radialGradient id="sun"><stop offset="0" stop-color="#f7de66" stop-opacity="0.55"/><stop offset="1" stop-color="#f7de66" stop-opacity="0"/></radialGradient></defs>`;
    g += `<circle cx="180" cy="46" r="70" fill="url(#sun)"/><circle cx="180" cy="46" r="20" fill="#e8c45c" fill-opacity="0.9"/>`;
    g += `<path d="M0 300 L60 220 L100 250 L150 150 L190 200 L250 120 L300 210 L360 170 L360 470 L0 470Z" fill="url(#mt2)" opacity="0.7"/>`;
    g += `<path d="M0 470 L30 400 L80 360 L115 290 L150 205 L180 70 L210 160 L250 240 L300 320 L335 380 L360 470Z" fill="url(#mt)"/>`;
    g += `<path d="M180 70 L196 150 L190 210 L205 270" fill="none" stroke="#8a93a6" stroke-opacity="0.25" stroke-width="2"/><path d="M180 70 L160 160 L140 230" fill="none" stroke="#000" stroke-opacity="0.25" stroke-width="3"/>`;
    for (const [x, y, rx] of [[90, 330, 120], [270, 250, 110], [120, 180, 90]]) g += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="12" fill="#cfd6e0" fill-opacity="0.09" filter="url(#mist)"/>`;
    const P = [[180, 430], [100, 368], [258, 306], [118, 240], [246, 172], [180, 106]]; // foot to top
    g += `<polyline points="${P.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#f1e6cc" stroke-opacity="0.35" stroke-width="1.5" stroke-dasharray="3 5"/>`;
    D.forEach((d, i) => {
      const [x, y] = P[i]; const isO = d === ours; const edge = isO ? '#6bdcbb' : i === 5 ? '#f7de66' : '#c9a14a'; const pw = 138;
      g += `<rect x="${x - pw / 2}" y="${y - 16}" width="${pw}" height="32" fill="${isO ? 'rgba(15,42,35,0.92)' : 'rgba(10,10,12,0.88)'}" stroke="${edge}"/>`;
      g += `<rect x="${x - pw / 2 + 6}" y="${y - 10}" width="20" height="20" fill="${isO ? '#2f8f74' : '#b8322a'}"/><text x="${x - pw / 2 + 16}" y="${y + 4.5}" text-anchor="middle" font-size="${i >= 3 ? 9.5 : 11}" fill="#fbeee0">${ROMAN[i]}</text>`;
      g += `<text x="${x - pw / 2 + 32}" y="${y - 1}" font-size="11.5" fill="${isO ? '#b9f2e0' : i === 5 ? '#f7de66' : '#f1e6cc'}">${short(d)}</text>`;
      g += `<text x="${x - pw / 2 + 32}" y="${y + 11}" font-size="9" fill="${isO ? '#6bdcbb' : '#a08a5e'}">${isO ? `You · ${nth(us.place)} of ${d.rows.length}` : `${d.rows.length} tongs`}</text>`;
    });
    return `<div class="v5"><svg viewBox="0 0 ${W} ${H}">${g}</svg></div>`;
  },

  // A3 Temple plaques: black lacquer in gold frames, red seals, cloud scrolls; gold leaf at the top, jade for ours
  A3: ({ D, ours, us, nth }) => `<div class="v6">${[...D].reverse().map((d) => {
    const i = D.indexOf(d); const isO = d === ours; const w = 64 + (d.size - 6) / 14 * 34;
    return `<div class="v6-p${d.top ? ' is-top' : ''}${isO ? ' is-ours' : ''}" style="width:${w}%"><span class="v6-c">${ROMAN[i]}</span><b>${short(d)}</b><small>${d.rows.length}</small>${d.top ? CLOUD(false) + CLOUD(true) : ''}</div>${isO ? `<div class="v6-you">◆ YOU · ${nth(us.place).toUpperCase()} OF ${d.rows.length} ◆</div>` : ''}`;
  }).join('')}</div>`,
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
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5202', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
const SHOTS = [['C1', 0], ['C2', 0], ['C3', 0], ['A1', 0], ['A2', 0], ['A3', 0]];
try {
  for (const [size, w, h] of [['phone', 390, 844], ['landscape', 844, 390], ['desktop', 1440, 900]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.goto('http://localhost:5202/');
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
      const name = `r5-${size}-${look}`;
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
