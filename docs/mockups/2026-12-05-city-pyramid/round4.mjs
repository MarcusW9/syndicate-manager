// Round 4 (owner: "happy with the right hand side but can we make the design of the ... table have more cyberpunky designs? or more
// Asian design variations"): the pyramid stays P4 (crest path); the table six ways: T1 trading terminal, T2 HUD slabs, T3 neon
// outline, T4 lacquer and gold, T5 lantern tablets, T6 night-market neon. Shots r4-*.png.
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

// --- Round 4: the table, restyled (the pyramid stays P4) ---
const CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const cn = (n) => (n <= 10 ? CN[n] : n < 20 ? '十' + CN[n - 10] : '二十');
const rnd = (key) => hashRng(7, key);
const delta = (x) => (x.ours ? 6 : Math.round((rnd('d:' + x.name)() - 0.42) * 9));
function spark(x, col) {
  const g = rnd('s:' + x.name); const pts = []; let v = x.standing * 0.35;
  for (let i = 0; i < 8; i++) { v += (x.standing - v) / (8 - i) + (g() - 0.5) * 6; pts.push(v); }
  pts[7] = x.standing; const lo = Math.min(...pts), hi = Math.max(...pts);
  return `<svg class="spark" viewBox="0 0 56 18" width="42" height="16" preserveAspectRatio="none"><polyline points="${pts.map((p, i) => `${i * 8},${16 - (p - lo) / Math.max(1, hi - lo) * 14}`).join(' ')}" fill="none" stroke="${col}" stroke-width="1.5"/></svg>`;
}
const pad = (n) => String(n).padStart(2, '0');

const TCSS = {
  T1: `
  .t1 { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; background: #07090c; }
  .t1-h { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; border-bottom: 1px solid #1c2a2c; background: repeating-linear-gradient(0deg, rgba(61,232,216,0.03) 0 1px, transparent 1px 3px), #0a0e11; }
  .t1-h b { font: 700 0.95rem var(--display); letter-spacing: 0.14em; color: #d9e6e4; text-transform: uppercase; }
  .t1-live { font-size: 0.6rem; letter-spacing: 0.16em; color: #ff4a4a; } .t1-live::before { content: '● '; }
  .t1-cols, .t1-r { display: grid; grid-template-columns: 26px minmax(0, 1fr) 42px 26px 34px; gap: 10px; align-items: center; padding: 0 14px; }
  .t1-cols { padding-top: 7px; padding-bottom: 5px; font-size: 0.55rem; letter-spacing: 0.16em; color: #4f7a76; border-bottom: 1px dashed #1c2a2c; } .t1-cols span:nth-child(n+4) { text-align: right; }
  .t1-r { min-height: 44px; border-bottom: 1px dashed #172022; }
  .t1-p { color: #4f7a76; font-size: 0.85rem; }
  .t1-n { font: 700 0.9rem var(--display); letter-spacing: 0.08em; color: #d9e6e4; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .t1-d { text-align: right; font-size: 0.78rem; } .t1-d.up { color: #5fe0a5; } .t1-d.dn { color: #ff5a5a; } .t1-d.eq { color: #5a6470; }
  .t1-s { text-align: right; font: 700 1.05rem var(--display); color: #e2b257; font-variant-numeric: tabular-nums; }
  .t1-r.is-ours { background: rgba(61,232,216,0.1); box-shadow: inset 3px 0 0 #3de8d8; } .t1-r.is-ours .t1-p { color: #0a0c0f; background: #3de8d8; text-align: center; padding: 2px 0; } .t1-r.is-ours .t1-n { color: #3de8d8; }
  .t1-band { padding: 4px 14px; font-size: 0.58rem; letter-spacing: 0.22em; text-transform: uppercase; }
  .t1-band.up { color: #0a0c0f; background: repeating-linear-gradient(135deg, #3de8d8 0 6px, #2fb5a8 6px 12px); }
  .t1-band.risk { color: #e2a23f; background: repeating-linear-gradient(135deg, rgba(226,162,63,0.16) 0 6px, transparent 6px 12px); border-top: 1px solid rgba(226,162,63,0.5); }
  .t1-band.down { color: #ff5a5a; background: repeating-linear-gradient(135deg, rgba(255,74,74,0.16) 0 6px, transparent 6px 12px); }`,
  T2: `
  .t2 { padding: 10px 10px 12px; background: linear-gradient(180deg, #121418, #0c0d10); }
  .t2-h { display: flex; align-items: center; gap: 10px; padding: 4px 4px 10px; font: 700 1.05rem var(--display); letter-spacing: 0.14em; color: #eef0f4; text-transform: uppercase; }
  .t2-h::before { content: ''; width: 10px; height: 10px; background: #3de8d8; clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); }
  .t2-h small { margin-left: auto; font: 600 0.6rem var(--display); letter-spacing: 0.18em; color: #6b7280; }
  .t2-list { display: grid; gap: 5px; }
  .t2-r { position: relative; display: grid; grid-template-columns: 34px minmax(0, 1fr) 70px; gap: 12px; align-items: center; min-height: 50px; padding: 6px 14px 6px 10px;
    background: linear-gradient(90deg, color-mix(in srgb, var(--c) 9%, #17181d), #121317 60%); clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px)); }
  .t2-r::before, .t2-r::after { content: ''; position: absolute; width: 10px; height: 10px; border: 1.5px solid var(--c); opacity: 0.8; }
  .t2-r::before { left: 3px; top: 3px; border-right: 0; border-bottom: 0; } .t2-r::after { right: 3px; bottom: 3px; border-left: 0; border-top: 0; }
  .t2-hex { display: grid; place-items: center; width: 32px; height: 36px; background: color-mix(in srgb, var(--c) 22%, #0e0f12); color: var(--c); font: 700 0.95rem var(--display); clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%); }
  .t2-n strong { display: block; font: 700 0.95rem var(--display); letter-spacing: 0.08em; color: #eef0f4; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .t2-n small { font-size: 0.72rem; color: #8a93a6; }
  .t2-s { text-align: right; font: 700 1.15rem var(--display); color: #fff; }
  .t2-g { display: flex; gap: 1px; margin-top: 3px; justify-content: flex-end; } .t2-g i { width: 5px; height: 4px; background: #2c2a30; } .t2-g i.on { background: var(--c); }
  .t2-r.is-ours { --c: #3de8d8; background: linear-gradient(90deg, rgba(61,232,216,0.22), rgba(61,232,216,0.04)); }
  .t2-r.is-ours strong { color: #fff; text-shadow: 1.5px 0 rgba(255,61,95,0.75), -1.5px 0 rgba(61,232,216,0.9); }
  .t2-zone { display: flex; align-items: center; gap: 8px; margin: 4px 2px; font: 700 0.62rem var(--display); letter-spacing: 0.22em; text-transform: uppercase; }
  .t2-zone::after { content: ''; flex: 1; height: 6px; background: repeating-linear-gradient(135deg, currentColor 0 3px, transparent 3px 7px); opacity: 0.55; }
  .t2-zone.up { color: #3de8d8; } .t2-zone.risk { color: #e2a23f; } .t2-zone.down { color: #ff4a4a; }`,
  T3: `
  .t3 { background: #050608; padding: 8px 0 10px; }
  .t3-h { padding: 10px 16px 12px; font: 700 0.62rem var(--display); letter-spacing: 0.3em; color: #ff3d8b; text-transform: uppercase; text-shadow: 0 0 8px rgba(255,61,139,0.6); }
  .t3-h b { display: block; font-size: 1.4rem; letter-spacing: 0.12em; color: #fff; text-shadow: 0 0 10px rgba(61,232,216,0.5); }
  .t3-r { display: grid; grid-template-columns: 54px minmax(0, 1fr) auto; gap: 12px; align-items: center; min-height: 58px; padding: 4px 16px; border-bottom: 1px solid #14161b; }
  .t3-p { font: 700 2.2rem var(--display); line-height: 1; color: transparent; -webkit-text-stroke: 1.2px var(--c); text-align: right; }
  .t3-n strong { display: block; font: 700 1rem var(--display); letter-spacing: 0.1em; color: var(--c); text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-shadow: 0 0 10px color-mix(in srgb, var(--c) 45%, transparent); }
  .t3-n small { font-size: 0.72rem; color: #6b7280; }
  .t3-s { font: 700 1.3rem var(--display); color: #fff; }
  .t3-r.is-ours { background: linear-gradient(90deg, rgba(61,232,216,0.12), transparent); } .t3-r.is-ours .t3-p { color: #3de8d8; -webkit-text-stroke: 0; text-shadow: 0 0 14px rgba(61,232,216,0.7); }
  .t3-line { display: flex; align-items: center; gap: 10px; margin: 6px 16px; font: 700 0.58rem var(--display); letter-spacing: 0.24em; text-transform: uppercase; white-space: nowrap; }
  .t3-line::after { content: ''; flex: 1; height: 2px; background: currentColor; }
  .t3-line.up { color: #3de8d8; } .t3-line.up::after { box-shadow: 0 0 10px #3de8d8; } .t3-line.risk { color: #e2a23f; } .t3-line.risk::after { background: repeating-linear-gradient(90deg, #e2a23f 0 10px, transparent 10px 16px); } .t3-line.down { color: #ff4a4a; } .t3-line.down::after { box-shadow: 0 0 8px #ff4a4a; }`,
  T4: `
  .t4 { position: relative; padding: 16px 12px 14px; background: radial-gradient(ellipse at 50% 0%, rgba(184,50,42,0.18), transparent 60%), linear-gradient(180deg, #160d0b, #0e0908); }
  .t4::before { content: ''; position: absolute; inset: 6px; border: 1px solid rgba(212,168,75,0.45); outline: 1px solid rgba(212,168,75,0.18); outline-offset: 3px; pointer-events: none; }
  .t4-h { text-align: center; padding: 6px 0 12px; } .t4-h small { display: block; font: 600 0.6rem var(--display); letter-spacing: 0.3em; color: #b89650; text-transform: uppercase; }
  .t4-h b { font: 700 1.3rem var(--display); letter-spacing: 0.2em; color: #f1e6cc; text-transform: uppercase; } .t4-h b::before, .t4-h b::after { content: '◆'; font-size: 0.6rem; color: #b8322a; margin: 0 10px; vertical-align: middle; }
  .t4-r { display: grid; grid-template-columns: 36px minmax(0, 1fr) auto; gap: 14px; align-items: center; min-height: 54px; padding: 4px 10px; border-bottom: 1px dotted rgba(212,168,75,0.3); }
  .t4-chop { display: grid; place-items: center; width: 32px; height: 32px; background: #b8322a; color: #fbeee0; font: 700 1rem var(--display); transform: rotate(-4deg); box-shadow: inset 0 0 0 2px #b8322a, inset 0 0 0 3px rgba(251,238,224,0.7); }
  .t4-n strong { display: block; font: 700 0.98rem var(--display); letter-spacing: 0.1em; color: #f1e6cc; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .t4-n small { font-size: 0.74rem; color: #a08a5e; }
  .t4-s { font: 700 1.2rem var(--display); color: #d4a84b; }
  .t4-r.is-ours { background: linear-gradient(90deg, rgba(63,174,143,0.2), transparent); } .t4-r.is-ours .t4-chop { background: #3fae8f; box-shadow: inset 0 0 0 2px #3fae8f, inset 0 0 0 3px rgba(251,238,224,0.7); } .t4-r.is-ours strong { color: #8fe3c8; }
  .t4-cord { display: flex; align-items: center; gap: 8px; margin: 4px 0; font: 700 0.6rem var(--display); letter-spacing: 0.24em; text-transform: uppercase; }
  .t4-cord::before, .t4-cord::after { content: ''; flex: 1; height: 2px; background: currentColor; opacity: 0.7; }
  .t4-cord.up { color: #d4a84b; } .t4-cord.risk { color: #a08a5e; } .t4-cord.down { color: #b8322a; }`,
  T5: `
  .t5 { padding: 12px 10px; background: linear-gradient(180deg, #120c09, #0d0907); }
  .t5-h { display: flex; align-items: center; gap: 10px; padding: 2px 4px 12px; } .t5-h b { font: 700 1.15rem var(--display); letter-spacing: 0.16em; color: #f4e3c4; text-transform: uppercase; }
  .t5-h small { margin-left: auto; font: 600 0.6rem var(--display); letter-spacing: 0.18em; color: #a3825a; text-transform: uppercase; }
  .t5-list { display: grid; gap: 6px; }
  .t5-r { display: grid; grid-template-columns: 38px minmax(0, 1fr) 54px; gap: 12px; align-items: center; min-height: 56px; padding: 0 10px 0 0;
    background: linear-gradient(90deg, #2c1c13, #1c130d); box-shadow: inset 0 1px 0 rgba(255,220,170,0.08), 0 3px 8px rgba(0,0,0,0.4); }
  .t5-tab { align-self: stretch; display: grid; place-items: center; align-content: center; gap: 0; background: linear-gradient(180deg, #a8261f, #7a1712); color: #f3cf7a; font: 700 1.15rem serif; line-height: 1.1; }
  .t5-tab small { font: 600 0.55rem var(--display); color: rgba(243,207,122,0.7); letter-spacing: 0.1em; }
  .t5-n strong { display: block; font: 700 0.98rem var(--display); letter-spacing: 0.08em; color: #f4e3c4; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .t5-n small { font-size: 0.74rem; color: #a3825a; }
  .t5-coin { justify-self: end; display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #e6c36e, #9c7426 70%); color: #2a1a0b; font: 700 0.95rem var(--display); box-shadow: inset 0 0 0 2px rgba(42,26,11,0.35); position: relative; }
  .t5-r.is-up { background: radial-gradient(ellipse at 0% 50%, rgba(255,150,60,0.22), transparent 55%), linear-gradient(90deg, #2c1c13, #1c130d); }
  .t5-r.is-ours { background: linear-gradient(90deg, rgba(63,174,143,0.28), #16201b); } .t5-r.is-ours .t5-tab { background: linear-gradient(180deg, #2f8f74, #1c5a49); } .t5-r.is-ours strong { color: #9cebd2; }
  .t5-r.is-risk { opacity: 0.78; }
  .t5-knot { text-align: center; font: 700 0.6rem var(--display); letter-spacing: 0.24em; color: #d24a32; text-transform: uppercase; padding: 2px 0; } .t5-knot.risk { color: #a3825a; }`,
  T6: `
  .t6 { position: relative; padding: 12px 10px; background-color: #08090c;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Cg fill='none' stroke='%233de8d8' stroke-opacity='0.07' stroke-width='1.5'%3E%3Cpath d='M0 20h12v-8h16v8h12M20 0v12M20 28v12M12 28h16v-8'/%3E%3C/g%3E%3C/svg%3E"); }
  .t6-h { padding: 4px 4px 12px; font: 700 1.15rem var(--display); letter-spacing: 0.16em; color: #fff; text-transform: uppercase; } .t6-h small { display: block; font-size: 0.6rem; letter-spacing: 0.3em; color: #ff5fa2; text-shadow: 0 0 8px rgba(255,95,162,0.6); }
  .t6-r { display: grid; grid-template-columns: 30px minmax(0, 1fr) 62px; gap: 12px; align-items: center; min-height: 58px; padding: 6px 8px; border-bottom: 1px solid rgba(255,255,255,0.05); }
  .t6-sign { display: grid; place-items: center; height: 46px; border: 1.5px solid var(--n); color: var(--n); font: 700 1rem serif; writing-mode: vertical-rl; letter-spacing: 0.05em; text-shadow: 0 0 6px var(--n); box-shadow: 0 0 8px color-mix(in srgb, var(--n) 40%, transparent), inset 0 0 6px color-mix(in srgb, var(--n) 30%, transparent); background: rgba(0,0,0,0.5); }
  .t6-n strong { display: block; font: 700 0.98rem var(--display); letter-spacing: 0.08em; color: #eef0f4; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .t6-n small { font-size: 0.72rem; color: #8a93a6; }
  .t6-s { justify-self: end; padding: 6px 8px; min-width: 44px; text-align: center; border: 1px solid rgba(255,255,255,0.15); font: 700 1.1rem var(--display); color: #fff; background: rgba(0,0,0,0.5); }
  .t6-r.is-ours { background: linear-gradient(90deg, rgba(61,232,216,0.14), transparent); } .t6-r.is-ours .t6-s { border-color: #3de8d8; color: #3de8d8; box-shadow: 0 0 10px rgba(61,232,216,0.35); }
  .t6-r.is-risk .t6-sign { opacity: 0.45; box-shadow: none; text-shadow: none; border-style: dashed; }
  .t6-line { display: flex; align-items: center; gap: 8px; padding: 4px 6px; font: 700 0.6rem var(--display); letter-spacing: 0.26em; text-transform: uppercase; }
  .t6-line::after { content: ''; flex: 1; height: 2px; background: currentColor; box-shadow: 0 0 8px currentColor; }
  .t6-line.up { color: #ff5fa2; } .t6-line.risk { color: #e2a23f; } .t6-line.risk::after { box-shadow: none; opacity: 0.5; } .t6-line.down { color: #ff4a4a; }`,
};

/** Each table: rows plus the lines between zones, in its own look. */
function tableRows(open, rowFn, lineFn) {
  const n = open.rows.length; let out = '';
  open.rows.forEach((x, i) => {
    if (i === 2 && !open.top) out += lineFn('up', 'Promotion');
    if (open.foot && i === n - 4) out += lineFn('risk', 'May fold at the settle');
    if (!open.foot && i === n - 2) out += lineFn('down', 'The drop');
    const z = !open.top && i < 2 ? 'up' : open.foot ? (i >= n - 4 && !x.ours ? 'risk' : '') : i >= n - 2 ? 'down' : '';
    out += rowFn(x, i, z);
  });
  return out;
}
const sub = (x) => `${x.grade ? `${x.grade} · ` : ''}${x.best}`;
const TBL = {
  T1: (o) => `<div class="t1"><div class="t1-h"><b>${o.name.replace(/^The /, '')}</b><span class="t1-live">Live · wk 20</span></div><div class="t1-cols"><span>POS</span><span>TONG</span><span>TREND</span><span>7D</span><span>STD</span></div>${tableRows(o,
    (x, i, z) => { const d = delta(x); return `<div class="t1-r${x.ours ? ' is-ours' : ''}"><span class="t1-p">${pad(x.place)}</span><span class="t1-n">${x.name}</span>${spark(x, x.ours ? '#3de8d8' : x.colour)}<span class="t1-d ${d > 0 ? 'up' : d < 0 ? 'dn' : 'eq'}">${d > 0 ? '+' + d : d < 0 ? d : '0'}</span><span class="t1-s">${x.standing}</span></div>`; },
    (k, t) => `<div class="t1-band ${k}">${k === 'up' ? '▲▲ ' : k === 'down' ? '▼▼ ' : '!! '}${t}</div>`)}</div>`,
  T2: (o) => { const max = o.rows[0].standing; return `<div class="t2"><div class="t2-h">${o.name.replace(/^The /, '')}<small>${o.rows.length} tongs</small></div><div class="t2-list">${tableRows(o,
    (x) => `<div class="t2-r${x.ours ? ' is-ours' : ''}" style="--c:${x.colour}"><span class="t2-hex">${x.place}</span><span class="t2-n"><strong>${x.name}</strong><small>${sub(x)}</small></span><span><div class="t2-s">${x.standing}</div><div class="t2-g">${Array.from({ length: 10 }, (_, k) => `<i class="${k < Math.round(x.standing / max * 10) ? 'on' : ''}"></i>`).join('')}</div></span></div>`,
    (k, t) => `<div class="t2-zone ${k}">${t}</div>`)}</div></div>`; },
  T3: (o) => `<div class="t3"><div class="t3-h">Division ${ROMAN[MOCK.divisions.indexOf(o)]} // standings<b>${o.name.replace(/^The /, '')}</b></div>${tableRows(o,
    (x) => `<div class="t3-r${x.ours ? ' is-ours' : ''}" style="--c:${x.ours ? '#3de8d8' : x.colour}"><span class="t3-p">${x.place}</span><span class="t3-n"><strong>${x.name}</strong><small>${sub(x)}</small></span><span class="t3-s">${x.standing}</span></div>`,
    (k, t) => `<div class="t3-line ${k}">${t}</div>`)}</div>`,
  T4: (o) => `<div class="t4"><div class="t4-h"><small>Division ${ROMAN[MOCK.divisions.indexOf(o)]} · the half's standing</small><b>${o.name.replace(/^The /, '')}</b></div>${tableRows(o,
    (x) => `<div class="t4-r${x.ours ? ' is-ours' : ''}"><span class="t4-chop">${x.place}</span><span class="t4-n"><strong>${x.name}</strong><small>${sub(x)}</small></span><span class="t4-s">${x.standing}</span></div>`,
    (k, t) => `<div class="t4-cord ${k}">${t}</div>`)}</div>`,
  T5: (o) => `<div class="t5"><div class="t5-h"><svg width="22" height="30" viewBox="0 0 22 30"><rect x="9" y="0" width="4" height="4" fill="#d4a84b"/><ellipse cx="11" cy="16" rx="10" ry="11" fill="#c0392b"/><path d="M4 16h14M5 11h12M5 21h12" stroke="#7a1712" stroke-width="1"/><rect x="8" y="26" width="6" height="2" fill="#d4a84b"/><path d="M11 28v2" stroke="#d4a84b"/></svg><b>${o.name.replace(/^The /, '')}</b><small>${o.rows.length} tongs</small></div><div class="t5-list">${tableRows(o,
    (x, i, z) => `<div class="t5-r${z ? ' is-' + z : ''}${x.ours ? ' is-ours' : ''}"><span class="t5-tab">${cn(x.place)}<small>${x.place}</small></span><span class="t5-n"><strong>${x.name}</strong><small>${sub(x)}</small></span><span class="t5-coin">${x.standing}</span></div>`,
    (k, t) => `<div class="t5-knot ${k}">— ✦ ${t} ✦ —</div>`)}</div></div>`,
  T6: (o) => `<div class="t6"><div class="t6-h"><small>Night market standings</small>${o.name.replace(/^The /, '')}</div>${tableRows(o,
    (x, i, z) => `<div class="t6-r${z ? ' is-' + z : ''}${x.ours ? ' is-ours' : ''}" style="--n:${x.ours ? '#3de8d8' : i < 2 ? '#ff5fa2' : x.colour}"><span class="t6-sign">${cn(x.place)}</span><span class="t6-n"><strong>${x.name}</strong><small>${sub(x)}</small></span><span class="t6-s">${x.standing}</span></div>`,
    (k, t) => `<div class="t6-line ${k}">${t}</div>`)}</div>`,
};

function render(look, openIdx) {
  const { divisions: D } = MOCK;
  const ours = D[MOCK.ours]; const us = ours.rows.find((x) => x.ours); const open = D[openIdx];
  const nth = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
  const seal = () => '';
  const pyrHead = `<div class="mk-ph"><span>PYRAMID // <b>The city</b></span><i>H${MOCK.half} · wk ${MOCK.week}/${MOCK.weeks}</i></div>`;
  return `<div class="mk mk--${look}"><section class="mk-panel">${pyrHead}${PYR.P4({ D, ours, us, open, nth, seal })}</section><section class="mk-panel mk-tbl">${TBL[look](open)}</section></div>`;
}

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5201', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
const SHOTS = [['T1', 0], ['T2', 0], ['T3', 0], ['T4', 0], ['T5', 0], ['T6', 0]];
try {
  for (const [size, w, h] of [['phone', 390, 844], ['landscape', 844, 390], ['desktop', 1440, 900]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.goto('http://localhost:5201/');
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
      }, { css: BASE_CSS + LOOKS.P4 + TCSS[look] + '.mk-tbl { background: none; border-color: #2a2830; }', html: render(look, openIdx) });
      await p.waitForTimeout(250);
      const name = `r4-${size}-${look}`;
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
