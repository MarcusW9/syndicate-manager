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

const TIER = [
  { hi: '#9aa2b2', lo: '#2a2e37', word: 'Iron' }, { hi: '#d8925c', lo: '#4a2a16', word: 'Bronze' }, { hi: '#cdd5e0', lo: '#3b4250', word: 'Steel' },
  { hi: '#6bdcbb', lo: '#14463b', word: 'Jade' }, { hi: '#76b6ff', lo: '#15305c', word: 'Sapphire' }, { hi: '#f7de66', lo: '#6a4a0a', word: 'Gold' },
];
let CID = 0;
/** A tier's crest: a hexagon in its metal, a darker inner plate, a top highlight, the numeral. */
function crest(i, size, { dim = false } = {}) {
  const t = TIER[i]; const id = 'cg' + (CID++);
  return `<svg class="crest" viewBox="0 0 64 72" width="${size}" height="${size * 72 / 64}" style="${dim ? 'opacity:.45;filter:saturate(.4)' : ''}" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${t.hi}"/><stop offset="1" stop-color="${t.lo}"/></linearGradient></defs>
    <polygon points="32,2 62,19 62,53 32,70 2,53 2,19" fill="url(#${id})"/>
    <polygon points="32,9 55,22 55,50 32,63 9,50 9,22" fill="#0d0c10" fill-opacity="0.62" stroke="${t.hi}" stroke-opacity="0.55" stroke-width="1"/>
    <path d="M2 19 L32 2 L62 19 L62 25 L32 8 L2 25Z" fill="#fff" fill-opacity="0.16"/>
    <text x="32" y="45" text-anchor="middle" font-family="Rajdhani, sans-serif" font-weight="700" font-size="${i >= 3 ? 18 : 21}" fill="${t.hi}">${ROMAN[i]}</text>
  </svg>`;
}

const LOOKS = {
  P1: `
  .q1 { padding: 16px 12px 14px; display: grid; gap: 8px; background: radial-gradient(ellipse at 50% 0%, rgba(247,222,102,0.07), transparent 55%); }
  .q1-card { position: relative; display: grid; grid-template-columns: 46px 1fr auto; align-items: center; gap: 12px; padding: 10px 14px 10px 10px; border-radius: 2px;
    background: linear-gradient(135deg, color-mix(in srgb, var(--hi) 11%, #1c1b21), #141317 70%); box-shadow: inset 0 1px 0 rgba(255,255,255,0.06), 0 6px 18px rgba(0,0,0,0.35);
    border: 1px solid color-mix(in srgb, var(--hi) 18%, #2a2830); clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%); }
  .q1-card h4 { margin: 0; font: 700 1.02rem var(--display); letter-spacing: 0.08em; text-transform: uppercase; color: #eef0f4; }
  .q1-card p { margin: 2px 0 0; font-size: 0.76rem; color: #8a93a6; }
  .q1-card .q1-n { text-align: right; font: 700 1.2rem var(--display); color: #c9cfda; line-height: 1; } .q1-card .q1-n small { display: block; font: 600 0.55rem var(--display); letter-spacing: 0.16em; color: #6b7280; }
  .q1-card.is-ours { grid-template-columns: 58px 1fr; padding: 14px 16px 14px 12px; border-color: rgba(61,232,216,0.55); background: linear-gradient(135deg, rgba(61,232,216,0.16), #141317 75%); }
  .q1-kick { font: 600 0.6rem var(--display); letter-spacing: 0.2em; color: #3de8d8; text-transform: uppercase; }
  .q1-place { display: flex; align-items: baseline; gap: 8px; margin-top: 2px; } .q1-place b { font: 700 2rem var(--display); color: #fff; line-height: 1; } .q1-place span { color: #8a93a6; font-size: 0.8rem; }
  .q1-track { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(var(--n), 1fr); gap: 2px; margin-top: 4px; }
  .q1-track i { height: 6px; background: #2c2a30; } .q1-track i.z { background: rgba(61,232,216,0.28); } .q1-track i.me { background: #3de8d8; box-shadow: 0 0 8px rgba(61,232,216,0.6); }
  .q1-meta { grid-column: 1 / -1; display: flex; justify-content: space-between; font-size: 0.74rem; color: #8a93a6; } .q1-meta b { color: #e9ecf1; font-weight: 600; }`,
  P2: `
  .q2 { display: grid; }
  .q2-hero { position: relative; overflow: hidden; padding: 18px 18px 16px; min-height: 220px; box-sizing: border-box;
    background: radial-gradient(ellipse at 85% -10%, rgba(61,232,216,0.28), transparent 60%), linear-gradient(180deg, #172227, #111317); border-bottom: 1px solid rgba(61,232,216,0.35); }
  .q2-hero svg.sky { position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: 90px; opacity: 0.9; }
  .q2-hero > * { position: relative; }
  .q2-kick { font: 600 0.62rem var(--display); letter-spacing: 0.22em; color: #6fb8b0; text-transform: uppercase; }
  .q2-hero h3 { margin: 4px 0 0; font: 700 1.5rem var(--display); letter-spacing: 0.08em; text-transform: uppercase; color: #fff; }
  .q2-big { display: flex; align-items: baseline; gap: 6px; margin-top: 6px; } .q2-big b { font: 700 3.4rem var(--display); line-height: 0.9; color: #3de8d8; } .q2-big span { font: 600 1.1rem var(--display); color: #8a93a6; letter-spacing: 0.06em; }
  .q2-hero .crest { position: absolute; right: 16px; top: 16px; filter: drop-shadow(0 6px 14px rgba(0,0,0,0.5)); }
  .q2-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0; margin-top: 14px; border-top: 1px solid rgba(255,255,255,0.08); }
  .q2-stats div { padding: 8px 0 0; } .q2-stats div + div { padding-left: 12px; border-left: 1px solid rgba(255,255,255,0.08); }
  .q2-stats b { display: block; font: 700 1.2rem var(--display); color: #fff; } .q2-stats span { font: 600 0.56rem var(--display); letter-spacing: 0.16em; color: #8a93a6; text-transform: uppercase; }
  .q2-list { list-style: none; margin: 0; padding: 6px 0; }
  .q2-row { display: grid; grid-template-columns: 40px 1fr auto 14px; align-items: center; gap: 12px; min-height: 56px; padding: 4px 16px; border-bottom: 1px solid rgba(255,255,255,0.05); }
  .q2-row h5 { margin: 0; font: 700 0.95rem var(--display); letter-spacing: 0.08em; text-transform: uppercase; color: #e9ecf1; } .q2-row p { margin: 1px 0 0; font-size: 0.74rem; color: #8a93a6; }
  .q2-row .q2-c { font: 700 1rem var(--display); color: #c9cfda; text-align: right; } .q2-row .q2-c small { display: block; font: 600 0.52rem var(--display); letter-spacing: 0.16em; color: #6b7280; }
  .q2-row em { font-style: normal; color: #4f5866; font-size: 1.1rem; }
  .q2-row.is-ours { background: linear-gradient(90deg, rgba(61,232,216,0.1), transparent); } .q2-row.is-ours h5 { color: #3de8d8; }`,
  P3: `
  .q3 { position: relative; padding: 22px 14px 18px; display: grid; gap: 7px; justify-items: center; overflow: hidden;
    background: radial-gradient(ellipse at 50% -5%, rgba(247,222,102,0.16), transparent 50%), radial-gradient(ellipse at 50% 110%, rgba(61,232,216,0.12), transparent 55%), #0f0f13; }
  .q3-t { position: relative; display: grid; place-items: center; min-height: 52px; box-sizing: border-box; padding: 6px 18px; text-align: center;
    background: linear-gradient(180deg, rgba(255,255,255,0.075), rgba(255,255,255,0.02)); box-shadow: inset 0 1px 0 rgba(255,255,255,0.14), inset 0 -2px 0 color-mix(in srgb, var(--hi) 70%, transparent), 0 8px 18px rgba(0,0,0,0.35);
    clip-path: polygon(14px 0, calc(100% - 14px) 0, 100% 100%, 0 100%); }
  .q3-t b { font: 700 0.98rem var(--display); letter-spacing: 0.14em; text-transform: uppercase; color: #f1f3f7; }
  .q3-t small { display: block; font: 600 0.56rem var(--display); letter-spacing: 0.2em; color: color-mix(in srgb, var(--hi) 80%, #8a93a6); text-transform: uppercase; margin-top: 1px; }
  .q3-t b { white-space: nowrap; } .q3-t i { position: absolute; left: 20px; top: 50%; transform: translateY(-50%); font: 700 1.5rem var(--display); font-style: normal; color: var(--hi); opacity: 0.16; }
  .q3-t.is-top b { color: #f7de66; }
  .q3-t.is-ours { background: linear-gradient(180deg, rgba(61,232,216,0.2), rgba(61,232,216,0.05)); box-shadow: inset 0 1px 0 rgba(61,232,216,0.5), inset 0 -2px 0 #3de8d8, 0 0 24px rgba(61,232,216,0.18); }
  .q3-t.is-ours b { color: #fff; }
  .q3-pill { margin-top: -2px; font: 700 0.62rem var(--display); letter-spacing: 0.18em; color: #0a0c0f; background: #3de8d8; padding: 3px 10px; clip-path: polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%); }`,
  P4: `
  .q4 { padding: 18px 14px 16px; background: radial-gradient(ellipse at 50% 30%, rgba(61,232,216,0.12), transparent 60%), #111115; }
  .q4-path { position: relative; display: grid; grid-template-columns: repeat(6, 1fr); align-items: end; gap: 4px; padding: 0 2px; }
  .q4-path::before { content: ''; position: absolute; left: 8%; right: 8%; bottom: 22px; height: 2px; background: linear-gradient(90deg, #3de8d8 0 6%, #2c2a30 6%); }
  .q4-step { position: relative; display: grid; justify-items: center; gap: 4px; }
  .q4-step span { font: 600 0.52rem var(--display); letter-spacing: 0.12em; color: #6b7280; text-transform: uppercase; white-space: nowrap; }
  .q4-step.is-ours span { color: #3de8d8; } .q4-step.is-top span { color: #f7de66; }
  .q4-step.is-ours::after { content: ''; position: absolute; bottom: -8px; width: 6px; height: 6px; background: #3de8d8; transform: rotate(45deg); }
  .q4-main { display: grid; grid-template-columns: 84px 1fr; gap: 16px; align-items: center; margin-top: 20px; padding: 16px; background: linear-gradient(135deg, rgba(154,162,178,0.12), #141317 70%); box-shadow: inset 0 1px 0 rgba(255,255,255,0.06); clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%); }
  .q4-main .crest { filter: drop-shadow(0 8px 16px rgba(0,0,0,0.55)); }
  .q4-main h3 { margin: 0; font: 700 1.35rem var(--display); letter-spacing: 0.08em; text-transform: uppercase; color: #fff; }
  .q4-main p { margin: 2px 0 0; color: #8a93a6; font-size: 0.8rem; }
  .q4-main .q4-place { margin-top: 8px; font: 600 0.62rem var(--display); letter-spacing: 0.18em; color: #3de8d8; text-transform: uppercase; } .q4-main .q4-place b { font-size: 1.5rem; color: #fff; letter-spacing: 0.04em; margin-right: 4px; }
  .q4-next { display: flex; gap: 12px; align-items: center; margin-top: 10px; padding: 10px 14px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); font-size: 0.8rem; color: #8a93a6; }
  .q4-next b { color: #e9ecf1; font-weight: 600; } .q4-next .crest { flex: none; }`,
};

const SKY = `<svg class="sky" viewBox="0 0 400 90" preserveAspectRatio="none">${Array.from({ length: 26 }, (_, i) => { const w = 10 + ((i * 37) % 18); const h = 20 + ((i * 53) % 60); const x = i * 16 - 6; return `<rect x="${x}" y="${90 - h}" width="${w}" height="${h}" fill="#0b0f12"/>` + (i % 3 === 0 ? `<rect x="${x + 3}" y="${90 - h + 6}" width="2" height="2" fill="#3de8d8" opacity="0.5"/>` : '') + (i % 5 === 1 ? `<rect x="${x + 6}" y="${90 - h + 12}" width="2" height="2" fill="#e2a23f" opacity="0.5"/>` : ''); }).join('')}</svg>`;

const PYR = {
  P1: ({ D, ours, us, nth }) => `<div class="q1">${[...D].reverse().map((d, k) => {
    const i = D.indexOf(d); const isO = d === ours; const inset = (D.length - 1 - k) * 0; const t = TIER[i];
    if (isO) {
      const behind = d.rows[1].standing - us.standing + 1;
      return `<div class="q1-card is-ours" style="--hi:${t.hi}">${crest(i, 54)}<div><div class="q1-kick">Your division · ${t.word}</div><h4>${d.name.replace(/^The /, '')}</h4><div class="q1-place"><b>${nth(us.place)}</b><span>of ${d.rows.length}</span></div></div>
        <div class="q1-track" style="--n:${d.rows.length}">${d.rows.map((_, j) => `<i class="${j === us.place - 1 ? 'me' : j < 2 ? 'z' : ''}"></i>`).join('')}</div>
        <div class="q1-meta"><span><b>${behind}</b> to the promotion line</span><span>Settles in <b>6 wks</b></span></div></div>`;
    }
    return `<div class="q1-card" style="--hi:${t.hi};margin:0 ${(D.length - 1 - i) * 0}%">${crest(i, 40)}<div><h4>${d.name.replace(/^The /, '')}</h4><p>${t.word} · threat ${d.level} work${d.bestGrade ? ` · best ${d.bestGrade}` : ''}</p></div><div class="q1-n">${d.rows.length}<small>TONGS</small></div></div>`;
  }).join('')}</div>`,

  P2: ({ D, ours, us, nth }) => {
    const i0 = D.indexOf(ours); const behind = ours.rows[1].standing - us.standing + 1;
    const mini = (i) => { const W = 34, H = 28; let s = ''; for (let k = 0; k < 6; k++) { const w = 10 + k * 4.8; const y = k * 4.6; const hi = 5 - k === i; s += `<rect x="${(W - w) / 2}" y="${y}" width="${w}" height="3.6" fill="${hi ? TIER[i].hi : '#2f2d35'}"/>`; } return `<svg viewBox="0 0 ${W} ${H}" width="34" height="28">${s}</svg>`; };
    return `<div class="q2"><div class="q2-hero">${SKY}${crest(i0, 58)}<div class="q2-kick">Your division · ${ROMAN[i0]} of VI</div><h3>${ours.name.replace(/^The /, '')}</h3>
      <div class="q2-big"><b>${nth(us.place)}</b><span>/ ${ours.rows.length}</span></div>
      <div class="q2-stats"><div><b>${us.standing}</b><span>Standing</span></div><div><b>${behind}</b><span>To the line</span></div><div><b>6 wks</b><span>To the settle</span></div></div></div>
      <ul class="q2-list">${[...D].reverse().map((d) => { const i = D.indexOf(d); return `<li class="q2-row${d === ours ? ' is-ours' : ''}">${mini(i)}<div><h5>${d.name.replace(/^The /, '')}</h5><p>${d === ours ? `You are ${nth(us.place)}` : `${TIER[i].word} · threat ${d.level}${d.bestGrade ? ` · best ${d.bestGrade}` : ''}`}</p></div><div class="q2-c">${d.rows.length}<small>TONGS</small></div><em>›</em></li>`; }).join('')}</ul></div>`;
  },

  P3: ({ D, ours, us, nth }) => `<div class="q3">${[...D].reverse().map((d) => {
    const i = D.indexOf(d); const w = 64 + (d.size - 6) / 14 * 36; const isO = d === ours;
    return `<div class="q3-t${d.top ? ' is-top' : ''}${isO ? ' is-ours' : ''}" style="width:${w}%;--hi:${TIER[i].hi}">${w < 72 ? '' : `<i>${ROMAN[i]}</i>`}<div><b>${d.name.replace(/^The /, '')}</b><small>${d.rows.length} tongs · ${TIER[i].word}</small></div></div>${isO ? `<span class="q3-pill">YOU · ${nth(us.place).toUpperCase()} OF ${d.rows.length}</span>` : ''}`;
  }).join('')}</div>`,

  P4: ({ D, ours, us, nth }) => {
    const i0 = D.indexOf(ours); const next = D[i0 + 1]; const behind = ours.rows[1].standing - us.standing + 1;
    return `<div class="q4"><div class="q4-path">${D.map((d, i) => `<div class="q4-step${d === ours ? ' is-ours' : ''}${d.top ? ' is-top' : ''}">${crest(i, i === i0 ? 44 : 34, { dim: i > i0 })}<span>${d.name.replace(/^The /, '').split(' ')[0]}</span></div>`).join('')}</div>
      <div class="q4-main">${crest(i0, 80)}<div><h3>${ours.name.replace(/^The /, '')}</h3><p>${TIER[i0].word} · ${ours.rows.length} tongs · threat ${ours.level} work</p><div class="q4-place"><b>${nth(us.place)}</b> of ${ours.rows.length} · standing ${us.standing}</div></div></div>
      <div class="q4-next">${crest(i0 + 1, 26)}<span>Next: <b>${next.name.replace(/^The /, '')}</b>. <b>${behind}</b> behind the line, 6 weeks left.</span></div></div>`;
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
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5200', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
const SHOTS = [['P1', 0], ['P2', 0], ['P3', 0], ['P4', 0]];
try {
  for (const [size, w, h] of [['phone', 390, 844], ['landscape', 844, 390], ['desktop', 1440, 900]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.goto('http://localhost:5200/');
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
      const name = `r3-${size}-${look}`;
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
