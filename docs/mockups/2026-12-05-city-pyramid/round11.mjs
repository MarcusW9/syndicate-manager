// Round 11 (owner, on C1): our row's lantern lined up with the others; the hero's lanterns hung whole, clear of the
// text; no neon signs. C1 and C2 again. Shots r11-*.png.
// Round 10 (owner: lanterns all one size, a colour each; the picture above more cyberpunk): C1-C3, the hero card
// stepped from neon signs and haze, to towers, rain and a cut frame, to a glitch and holo full dose. Shots r10-*.png.
// Round 9 (owner, on H2 at desktop: the lower panel, where the lanterns sit and their style): H2's list four ways: L1 hung
// from a beam, L2 a lantern chain (lit to where we stand, dark above), L3 the count on a lantern at the right, L4 lanterns
// growing up the pyramid. Shots r9-*.png.
// Round 8 (owner: "I like that cyberpunk one's feeling, maybe with the lanterns of the lantern one"): H4 with H2's lanterns,
// three ways: N1 paper lanterns over neon, N2 neon lanterns, N3 lanterns hanging beside the neon sign. Shots r8-*.png.
// Round 7 (owner, on P2 at desktop: "Can I just see this left hand side maybe with a bit more of the Chinese influence?"):
// P2's layout (our division as a hero card, then the six as a list) four ways: H1 lacquer and gold, H2 lantern street, H3 ink
// and jade, H4 neon Chinatown. Shots r7-*.png.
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

const CN6 = ['壹', '貳', '叁', '肆', '伍', '陸']; // formal numerals: 一 alone reads as a dash
const CNP = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const shortN = (d) => d.name.replace(/^The /, '');
/** Rooftops with upturned eaves: flat planes, lit from the right; a pagoda now and then. Lit windows warm. */
function rooftops({ W = 420, H = 96, near = '#0b0706', far = '#160c0a', lit = '#2a1612', win = '#f0b45a', winOp = 0.6, accent = null } = {}) {
  let g = `<rect x="0" y="0" width="${W}" height="${H}" fill="none"/>`;
  const row = (base, fill, litFill, seed, scale) => {
    let x = -10; let s = '';
    for (let i = 0; x < W + 10; i++) {
      const w = (34 + ((i * seed * 17) % 30)) * scale; const h = (18 + ((i * seed * 29) % 34)) * scale; const y = base - h; const rh = 9 * scale; const tall = i % 5 === 2;
      if (tall) { // a small pagoda
        for (let k = 0; k < 3; k++) { const ww = w * (1 - k * 0.22); const yy = y - k * 15 * scale; const cx = x + w / 2;
          s += `<rect x="${cx - ww / 2 + 3}" y="${yy}" width="${ww - 6}" height="${15 * scale}" fill="${fill}"/>`;
          s += `<polygon points="${cx - ww / 2 - 6},${yy - 1} ${cx},${yy - rh} ${cx},${yy + 2} ${cx - ww / 2 + 2},${yy + 2}" fill="${fill}"/><polygon points="${cx + ww / 2 + 6},${yy - 1} ${cx},${yy - rh} ${cx},${yy + 2} ${cx + ww / 2 - 2},${yy + 2}" fill="${litFill}"/>`;
          if (accent && k === 0) s += `<rect x="${cx - ww / 2 + 2}" y="${yy + 1}" width="${ww - 4}" height="1.5" fill="${accent}" opacity="0.8"/>`; }
      }
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h + 4}" fill="${fill}"/>`;
      s += `<polygon points="${x - 6},${y - 1} ${x + w * 0.2},${y - rh} ${x + w / 2},${y - rh} ${x + w / 2},${y + 2} ${x + 2},${y + 2}" fill="${fill}"/><polygon points="${x + w + 6},${y - 1} ${x + w * 0.8},${y - rh} ${x + w / 2},${y - rh} ${x + w / 2},${y + 2} ${x + w - 2},${y + 2}" fill="${litFill}"/>`;
      if (accent) s += `<rect x="${x}" y="${y + 1}" width="${w}" height="1.5" fill="${accent}" opacity="0.7"/>`;
      for (let k = 0; k < 3; k++) if (((i + k) * seed) % 3 === 0) s += `<rect x="${x + 6 + k * 10 * scale}" y="${y + 7 * scale}" width="${4 * scale}" height="${5 * scale}" fill="${win}" opacity="${winOp}"/>`;
      x += w - 1;
    }
    return s;
  };
  g += row(H - 26, far, lit, 3, 0.8) + row(H, near, lit, 7, 1);
  return `<svg class="roofs" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice">${g}</svg>`;
}
/** A small pagoda for the list: six roofs, this division's lit. */
function miniPagoda(i, on, off = '#3a3036') {
  const cx = 17; let s = '';
  for (let k = 0; k < 6; k++) { const w = 8 + k * 4.4; const y = 3 + k * 4.6; const hi = 5 - k === i;
    s += `<polygon points="${cx - w / 2 - 2.5},${y} ${cx - w / 4},${y + 1} ${cx + w / 4},${y + 1} ${cx + w / 2 + 2.5},${y} ${cx + w / 2 - 1},${y + 3} ${cx - w / 2 + 1},${y + 3}" fill="${hi ? on : off}"/>`; }
  s += `<rect x="${cx - 0.6}" y="0" width="1.2" height="3" fill="${off}"/>`;
  return `<svg viewBox="0 0 34 32" width="34" height="32">${s}</svg>`;
}
const lanternSvg = (c, glow = true, txt = '') => `<svg viewBox="0 0 40 52" width="40" height="52"><rect x="19.3" y="0" width="1.4" height="6" fill="#c9a14a"/><rect x="13" y="6" width="14" height="3" fill="#c9a14a"/>${glow ? `<ellipse cx="20" cy="27" rx="19" ry="19" fill="${c}" opacity="0.35" filter="url(#lgl)"/>` : ''}<ellipse cx="20" cy="27" rx="15" ry="18" fill="${c}"/><ellipse cx="24" cy="27" rx="8" ry="16" fill="#fff" opacity="0.12"/><rect x="13" y="44" width="14" height="3" fill="#c9a14a"/><rect x="19.3" y="47" width="1.4" height="5" fill="#c9a14a"/>${txt ? `<text x="20" y="33" text-anchor="middle" font-size="15" font-family="serif" font-weight="700" fill="#fbe7c0">${txt}</text>` : ''}</svg>`;
const SVGDEFS = `<svg width="0" height="0" style="position:absolute"><defs><filter id="lgl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs></svg>`;

const BASE_HERO = `
  .hx { display: grid; }
  .hx-hero { position: relative; overflow: hidden; padding: 20px 20px 96px; box-sizing: border-box; }
  .hx-hero > * { position: relative; }
  .hx-hero svg.roofs { position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: 86px; }
  .hx-kick { font: 600 0.62rem var(--display); letter-spacing: 0.24em; text-transform: uppercase; }
  .hx-hero h3 { margin: 4px 0 0; font: 700 1.5rem var(--display); letter-spacing: 0.1em; text-transform: uppercase; }
  .hx-big { display: flex; align-items: baseline; gap: 6px; margin-top: 4px; } .hx-big b { font: 700 3.4rem var(--display); line-height: 0.95; } .hx-big span { font: 600 1.1rem var(--display); letter-spacing: 0.06em; }
  .hx-stats { display: grid; grid-template-columns: repeat(3, 1fr); margin-top: 14px; }
  .hx-stats div { padding: 8px 0 0; } .hx-stats div + div { padding-left: 12px; }
  .hx-stats b { display: block; font: 700 1.2rem var(--display); } .hx-stats span { font: 600 0.56rem var(--display); letter-spacing: 0.16em; text-transform: uppercase; }
  .hx-badge { position: absolute !important; right: 18px; top: 18px; }
  .hx-list { list-style: none; margin: 0; padding: 6px 0; }
  .hx-row { display: grid; grid-template-columns: 40px 1fr auto 14px; align-items: center; gap: 12px; min-height: 56px; padding: 4px 18px; }
  .hx-row h5 { margin: 0; font: 700 0.95rem var(--display); letter-spacing: 0.1em; text-transform: uppercase; } .hx-row p { margin: 1px 0 0; font-size: 0.74rem; }
  .hx-row .hx-c { font: 700 1rem var(--display); text-align: right; } .hx-row .hx-c small { display: block; font: 600 0.52rem var(--display); letter-spacing: 0.16em; }
  .hx-row em { font-style: normal; font-size: 1.1rem; }
  .hx-chop { display: grid; place-items: center; width: 58px; height: 58px; background: #b8322a; color: #fbeee0; transform: rotate(-4deg); box-shadow: inset 0 0 0 3px #b8322a, inset 0 0 0 4.5px rgba(251,238,224,0.75); font: 700 1.9rem serif; line-height: 1; }
  .hx-chop small { display: block; font: 700 0.5rem var(--display); letter-spacing: 0.18em; margin-top: 2px; }`;

const LOOKS = {
  H1: BASE_HERO + `
  .h1 { background: linear-gradient(180deg, #160c0a, #0e0807); }
  .h1 .hx-hero { background: radial-gradient(ellipse at 85% -10%, rgba(184,50,42,0.35), transparent 60%), linear-gradient(180deg, #1d0e0b 0%, #2a120d 55%, #5a2416 100%);
    box-shadow: inset 0 0 0 1px rgba(212,168,75,0.7), inset 0 0 0 5px #170b09, inset 0 0 0 6px rgba(212,168,75,0.35); }
  .h1 .hx-kick { color: #c9a14a; } .h1 .hx-hero h3 { color: #f4e8cf; }
  .h1 .hx-big b { background: linear-gradient(180deg, #f6dc86, #b8862e); -webkit-background-clip: text; background-clip: text; color: transparent; } .h1 .hx-big span { color: #a08a5e; }
  .h1 .hx-stats { border-top: 1px solid rgba(212,168,75,0.35); } .h1 .hx-stats div + div { border-left: 1px solid rgba(212,168,75,0.25); } .h1 .hx-stats b { color: #f4e8cf; } .h1 .hx-stats span { color: #a08a5e; }
  .h1 .hx-orn { position: absolute; width: 46px; height: 26px; } .h1 .hx-orn.tl { left: 8px; top: 8px; } .h1 .hx-orn.br { right: 8px; bottom: 8px; transform: rotate(180deg); }
  .h1 .hx-row { border-bottom: 1px dotted rgba(212,168,75,0.28); } .h1 .hx-row h5 { color: #f1e6cc; } .h1 .hx-row p { color: #a08a5e; } .h1 .hx-c { color: #d4a84b; } .h1 .hx-c small { color: #7d6a46; } .h1 .hx-row em { color: #7d6a46; }
  .h1 .hx-row.is-ours { background: linear-gradient(90deg, rgba(63,174,143,0.2), transparent); } .h1 .hx-row.is-ours h5 { color: #8fe3c8; }`,
  H2: BASE_HERO + `
  .h2 { background: #120a08; }
  .h2 .hx-hero { padding-top: 58px; background: radial-gradient(ellipse at 50% 20%, rgba(255,120,60,0.25), transparent 60%), linear-gradient(180deg, #3a0e0a, #5a1a10 60%, #a8442a 100%); }
  .h2 .hx-string { position: absolute !important; left: 0; right: 0; top: 0; height: 60px; }
  .h2 .hx-kick { color: #f3c06a; } .h2 .hx-hero h3 { color: #fff1dc; }
  .h2 .hx-big b { color: #ffe3b0; text-shadow: 0 0 18px rgba(255,150,60,0.5); } .h2 .hx-big span { color: #d79a72; }
  .h2 .hx-stats { border-top: 1px solid rgba(243,192,106,0.3); } .h2 .hx-stats div + div { border-left: 1px solid rgba(243,192,106,0.2); } .h2 .hx-stats b { color: #fff1dc; } .h2 .hx-stats span { color: #d79a72; }
  .h2 .hx-badge { top: 64px; }
  .h2 .hx-list { padding: 8px 10px; display: grid; gap: 6px; }
  .h2 .hx-row { padding: 4px 14px 4px 6px; background: linear-gradient(90deg, #2a1a12, #1b110c); box-shadow: inset 0 1px 0 rgba(255,220,170,0.07), 0 3px 8px rgba(0,0,0,0.4); }
  .h2 .hx-row h5 { color: #f4e3c4; } .h2 .hx-row p { color: #a3825a; } .h2 .hx-c { color: #f3c06a; } .h2 .hx-c small { color: #8a6a48; } .h2 .hx-row em { color: #8a6a48; }
  .h2 .hx-row.is-ours { background: linear-gradient(90deg, rgba(63,174,143,0.3), #16201b); } .h2 .hx-row.is-ours h5 { color: #9cebd2; }`,
  H3: BASE_HERO + `
  .h3 { background: #101215; }
  .h3 .hx-hero { padding-bottom: 110px; background: linear-gradient(180deg, #1c1f25, #2c3038 70%, #3a3e46); }
  .h3 .hx-hero svg.ink { position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: 120px; }
  .h3 .hx-kick { color: #8fb8ac; } .h3 .hx-hero h3 { color: #f2f0ea; }
  .h3 .hx-big b { color: #6bdcbb; } .h3 .hx-big span { color: #8a93a6; }
  .h3 .hx-stats { border-top: 1px solid rgba(242,240,234,0.15); } .h3 .hx-stats div + div { border-left: 1px solid rgba(242,240,234,0.1); } .h3 .hx-stats b { color: #f2f0ea; } .h3 .hx-stats span { color: #9aa2ae; }
  .h3 .hx-brush { display: block; width: 150px; height: 8px; margin-top: 4px; }
  .h3 .hx-row { border-bottom: 1px solid rgba(255,255,255,0.05); } .h3 .hx-row h5 { color: #ecebe6; } .h3 .hx-row p { color: #8a93a6; } .h3 .hx-c { color: #c9cfda; } .h3 .hx-c small { color: #6b7280; } .h3 .hx-row em { color: #4f5866; }
  .h3 .hx-row.is-ours h5 { color: #6bdcbb; } .h3 .hx-row.is-ours { background: linear-gradient(90deg, rgba(107,220,187,0.1), transparent); }`,
  H4: BASE_HERO + `
  .h4 { background: #07080b; }
  .h4 .hx-hero { background: radial-gradient(ellipse at 20% 0%, rgba(255,61,139,0.18), transparent 55%), linear-gradient(180deg, #0c0b14 0%, #151227 55%, #3a1838 100%);
    box-shadow: inset 0 0 0 2px rgba(61,232,216,0.85), inset 0 0 18px rgba(61,232,216,0.25), inset 0 0 0 6px #08080c, inset 0 0 0 7.5px rgba(255,61,139,0.7); }
  .h4 .hx-kick { color: #ff5fa2; text-shadow: 0 0 8px rgba(255,95,162,0.6); } .h4 .hx-hero h3 { color: #fff; }
  .h4 .hx-big b { color: #3de8d8; text-shadow: 0 0 14px rgba(61,232,216,0.55); } .h4 .hx-big span { color: #8a93a6; }
  .h4 .hx-stats { border-top: 1px solid rgba(61,232,216,0.3); } .h4 .hx-stats div + div { border-left: 1px solid rgba(61,232,216,0.2); } .h4 .hx-stats b { color: #fff; } .h4 .hx-stats span { color: #8a93a6; }
  .h4 .hx-vsign { display: grid; gap: 2px; padding: 8px 6px; border: 2px solid #ff5fa2; box-shadow: 0 0 12px rgba(255,95,162,0.6), inset 0 0 8px rgba(255,95,162,0.3); background: rgba(8,8,12,0.8); font: 700 1.5rem serif; color: #ffd1e6; text-shadow: 0 0 8px #ff5fa2, 0 0 16px #ff5fa2; line-height: 1.1; text-align: center; }
  .h4 .hx-row { border-bottom: 1px solid rgba(255,255,255,0.05); } .h4 .hx-row h5 { color: #eef0f4; } .h4 .hx-row p { color: #8a93a6; } .h4 .hx-c { color: #fff; } .h4 .hx-c small { color: #6b7280; } .h4 .hx-row em { color: #4f5866; }
  .h4 .hx-neo { display: grid; place-items: center; width: 34px; height: 34px; border: 1.5px solid var(--c); color: var(--c); font: 700 1.1rem serif; text-shadow: 0 0 6px var(--c); box-shadow: 0 0 8px color-mix(in srgb, var(--c) 45%, transparent), inset 0 0 6px color-mix(in srgb, var(--c) 30%, transparent); }
  .h4 .hx-row.is-ours { background: linear-gradient(90deg, rgba(61,232,216,0.12), transparent); } .h4 .hx-row.is-ours h5 { color: #3de8d8; }`,
};
const ORN = (cls) => `<svg class="hx-orn ${cls}" viewBox="0 0 46 26"><path d="M2 24 V10 Q2 2 10 2 H40" fill="none" stroke="#c9a14a" stroke-width="1.4"/><path d="M8 24 V14 Q8 8 14 8 H26 Q32 8 32 14 Q32 19 27 19 Q23 19 23 15" fill="none" stroke="#c9a14a" stroke-width="1.2"/></svg>`;
const NEON = ['#9aa2b2', '#ff9a5a', '#c9d4ff', '#5fe0a5', '#5aa7ff', '#f7de66'];
const HUE7 = ['#b0b6c2', '#d8925c', '#cdd5e0', '#6bdcbb', '#76b6ff', '#f7de66'];
function inkHills() {
  let s = `<defs><linearGradient id="ink1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f48"/><stop offset="1" stop-color="#16181c" stop-opacity="0"/></linearGradient><linearGradient id="ink2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c525c"/><stop offset="1" stop-color="#1a1c20"/></linearGradient><filter id="mst"><feGaussianBlur stdDeviation="6"/></filter></defs>`;
  s += `<circle cx="330" cy="40" r="16" fill="#e9e4d6" opacity="0.8"/>`;
  s += `<path d="M0 90 L40 60 L80 75 L130 30 L170 70 L220 45 L270 80 L320 50 L420 85 L420 150 L0 150Z" fill="url(#ink1)" opacity="0.7"/>`;
  s += `<path d="M0 120 L60 80 L100 100 L150 70 L210 110 L260 85 L330 115 L420 95 L420 150 L0 150Z" fill="url(#ink2)"/>`;
  s += `<ellipse cx="120" cy="100" rx="140" ry="9" fill="#dfe3ea" opacity="0.12" filter="url(#mst)"/><ellipse cx="330" cy="120" rx="110" ry="8" fill="#dfe3ea" opacity="0.1" filter="url(#mst)"/>`;
  s += `<g fill="#0f1113"><rect x="300" y="100" width="40" height="30"/><polygon points="292,100 320,88 348,100"/><rect x="306" y="80" width="28" height="10"/><polygon points="300,82 320,72 340,82"/></g>`;
  return `<svg class="ink" viewBox="0 0 420 150" preserveAspectRatio="xMidYMax slice">${s}</svg>`;
}
const LANTERNS = () => { let s = `<path d="M0 10 Q210 50 420 10" fill="none" stroke="#2a1410" stroke-width="2"/>`; [40, 110, 180, 250, 320, 390].forEach((x, k) => { const y = 10 + 40 * (1 - Math.pow((x - 210) / 210, 2)) * 0.95; s += `<g transform="translate(${x - 11} ${y - 2}) scale(0.55)"><rect x="19.3" y="0" width="1.4" height="6" fill="#c9a14a"/><ellipse cx="20" cy="27" rx="20" ry="20" fill="#ff6a3d" opacity="0.4" filter="url(#lgl)"/><ellipse cx="20" cy="27" rx="15" ry="18" fill="#d8362a"/><ellipse cx="24" cy="27" rx="8" ry="16" fill="#fff" opacity="0.12"/><rect x="13" y="6" width="14" height="3" fill="#c9a14a"/><rect x="13" y="44" width="14" height="3" fill="#c9a14a"/></g>`; }); return `<svg class="hx-string" viewBox="0 0 420 60" preserveAspectRatio="none">${s}</svg>`; };

const PYR = {};
for (const look of ['H1', 'H2', 'H3', 'H4']) PYR[look] = ({ D, ours, us, nth }) => {
  const i0 = D.indexOf(ours); const behind = ours.rows[1].standing - us.standing + 1;
  const badge = look === 'H2' ? `<div class="hx-badge">${lanternSvg('#d8362a', true, CN6[i0])}</div>`
    : look === 'H4' ? `<div class="hx-badge hx-vsign"><span>第</span><span>${CNP[us.place - 1]}</span></div>`
    : `<div class="hx-badge hx-chop">${CN6[i0]}<small>DIV ${ROMAN[i0]}</small></div>`;
  const bg = look === 'H1' ? rooftops({ near: '#0a0605', far: '#140a08', lit: '#24120e', win: '#f0b45a', winOp: 0.55 })
    : look === 'H2' ? LANTERNS() + rooftops({ near: '#0d0504', far: '#1e0a07', lit: '#2c120c', win: '#ffb35a', winOp: 0.7 })
    : look === 'H3' ? inkHills()
    : rooftops({ near: '#07070a', far: '#0e0d14', lit: '#151320', win: '#ff5fa2', winOp: 0.55, accent: '#3de8d8' });
  const orn = '';
  const brush = look === 'H3' ? `<svg class="hx-brush" viewBox="0 0 150 8"><path d="M2 5 Q40 1 80 4 T148 3" fill="none" stroke="#b8322a" stroke-width="3.2" stroke-linecap="round" opacity="0.85"/></svg>` : '';
  const icon = (i) => look === 'H2' ? `<span style="display:grid;place-items:center">${lanternSvg(D[i] === ours ? '#2f8f74' : i === 5 ? '#c9a14a' : '#8a2a1e', false).replace('width="40" height="52"', 'width="26" height="34"')}</span>`
    : look === 'H4' ? `<span class="hx-neo" style="--c:${D[i] === ours ? '#3de8d8' : NEON[i]}">${CN6[i]}</span>`
    : miniPagoda(i, D[i] === ours ? '#6bdcbb' : look === 'H1' ? '#d4a84b' : HUE7[i], look === 'H1' ? '#3a2a22' : '#33373f');
  return `${SVGDEFS}<div class="hx ${look.toLowerCase()}"><div class="hx-hero">${bg}${orn}${badge}<div class="hx-kick">Your division · ${CN6[i0]} · ${ROMAN[i0]} of VI</div><h3>${shortN(ours)}</h3>${brush}
    <div class="hx-big"><b>${nth(us.place)}</b><span>/ ${ours.rows.length}</span></div>
    <div class="hx-stats"><div><b>${us.standing}</b><span>Standing</span></div><div><b>${behind}</b><span>To the line</span></div><div><b>6 wks</b><span>To the settle</span></div></div></div>
    <ul class="hx-list">${[...D].reverse().map((d) => { const i = D.indexOf(d); return `<li class="hx-row${d === ours ? ' is-ours' : ''}">${icon(i)}<div><h5>${shortN(d)}</h5><p>${d === ours ? `You are ${nth(us.place)}` : `Threat ${d.level}${d.bestGrade ? ` · best ${d.bestGrade}` : ''}`}</p></div><div class="hx-c">${d.rows.length}<small>TONGS</small></div><em>›</em></li>`; }).join('')}</ul></div>`;
};

// --- Round 8: H4's neon with H2's lanterns ---
LOOKS.N1 = LOOKS.H4 + `
  .n1 .hx-hero { padding-top: 80px; } .n1 .hx-hero .hx-badge { top: 84px; }
  .hx-string { position: absolute !important; left: 0; right: 0; top: 0; height: 64px; }`;
LOOKS.N2 = LOOKS.H4 + `
  .n2 .hx-hero { padding-top: 80px; } .n2 .hx-hero .hx-badge { top: 80px; }
  .hx-string { position: absolute !important; left: 0; right: 0; top: 0; height: 64px; }
  .n2 .hx-nl { display: grid; place-items: center; }`;
LOOKS.N3 = LOOKS.H4 + `
  .n3 .hx-kick, .n3 .hx-hero h3, .n3 .hx-big { margin-right: 118px; }
  .n3 .hx-side { position: absolute !important; right: 14px; top: 10px; display: flex; gap: 6px; align-items: flex-start; }
  .n3 .hx-side .hx-vsign { position: static; }
  .n3 .hx-drop { display: grid; justify-items: center; }
  .n3 .hx-row.is-ours .hx-neo { position: relative; }
  .n3 .hx-row .hx-lt { position: absolute; }`;

/** A string of paper lanterns, red and glowing (H2's), sagging across the top. */
const PAPER = () => { let s = `<path d="M0 8 Q210 46 420 8" fill="none" stroke="#3a2a30" stroke-width="1.6"/>`; [30, 95, 160, 225, 290, 355, 410].forEach((x) => { const y = 8 + 38 * (1 - Math.pow((x - 210) / 210, 2)); s += `<g transform="translate(${x - 11} ${y - 2}) scale(0.55)"><rect x="19.3" y="0" width="1.4" height="6" fill="#c9a14a"/><ellipse cx="20" cy="27" rx="22" ry="22" fill="#ff4a3d" opacity="0.45" filter="url(#lgl)"/><ellipse cx="20" cy="27" rx="15" ry="18" fill="#e0362a"/><ellipse cx="24" cy="27" rx="8" ry="16" fill="#ffb08a" opacity="0.25"/><rect x="13" y="6" width="14" height="3" fill="#c9a14a"/><rect x="13" y="44" width="14" height="3" fill="#c9a14a"/><rect x="19.3" y="47" width="1.4" height="6" fill="#c9a14a"/></g>`; }); return `<svg class="hx-string" viewBox="0 0 420 64" preserveAspectRatio="none" style="overflow:visible">${s}</svg>`; };
/** A neon lantern: the paper lantern drawn as a lit tube outline. */
const neonLantern = (c, size = 40, txt = '') => `<svg viewBox="0 0 40 52" width="${size}" height="${size * 1.3}" style="overflow:visible"><g fill="none" stroke="${c}" stroke-width="1.8" filter="url(#ngl)"><line x1="20" y1="0" x2="20" y2="6"/><line x1="13" y1="7.5" x2="27" y2="7.5"/><ellipse cx="20" cy="27" rx="15" ry="18"/><path d="M20 9 Q10 27 20 45 M20 9 Q30 27 20 45" stroke-opacity="0.55"/><line x1="13" y1="45.5" x2="27" y2="45.5"/><line x1="20" y1="47" x2="20" y2="52"/></g><ellipse cx="20" cy="27" rx="14" ry="17" fill="${c}" opacity="0.1"/>${txt ? `<text x="20" y="33" text-anchor="middle" font-size="15" font-family="serif" font-weight="700" fill="#fff" style="filter:drop-shadow(0 0 4px ${c})">${txt}</text>` : ''}</svg>`;
const NEONSTRING = () => { let s = `<path d="M0 8 Q210 46 420 8" fill="none" stroke="#2a2836" stroke-width="1.4"/>`; [30, 95, 160, 225, 290, 355, 410].forEach((x, k) => { const y = 8 + 38 * (1 - Math.pow((x - 210) / 210, 2)); const c = k % 2 ? '#3de8d8' : '#ff5fa2'; s += `<g transform="translate(${x - 11} ${y - 2}) scale(0.55)"><g fill="none" stroke="${c}" stroke-width="2.6" filter="url(#ngl)"><line x1="20" y1="0" x2="20" y2="6"/><ellipse cx="20" cy="27" rx="15" ry="18"/><path d="M20 9 Q10 27 20 45 M20 9 Q30 27 20 45" stroke-opacity="0.5"/><line x1="13" y1="7.5" x2="27" y2="7.5"/><line x1="13" y1="45.5" x2="27" y2="45.5"/></g><ellipse cx="20" cy="27" rx="14" ry="17" fill="${c}" opacity="0.12"/></g>`; }); return `<svg class="hx-string" viewBox="0 0 420 64" preserveAspectRatio="none" style="overflow:visible">${s}</svg>`; };
const NDEFS = `<svg width="0" height="0" style="position:absolute"><defs><filter id="ngl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs></svg>`;
const paperSmall = (c = '#e0362a') => `<svg viewBox="0 0 40 52" width="22" height="29"><rect x="19.3" y="0" width="1.4" height="6" fill="#c9a14a"/><ellipse cx="20" cy="27" rx="20" ry="20" fill="#ff4a3d" opacity="0.4" filter="url(#lgl)"/><ellipse cx="20" cy="27" rx="15" ry="18" fill="${c}"/><rect x="13" y="6" width="14" height="3" fill="#c9a14a"/><rect x="13" y="44" width="14" height="3" fill="#c9a14a"/></svg>`;

for (const look of ['N1', 'N2', 'N3']) PYR[look] = ({ D, ours, us, nth }) => {
  const i0 = D.indexOf(ours); const behind = ours.rows[1].standing - us.standing + 1;
  const vsign = `<div class="hx-vsign"><span>第</span><span>${CNP[us.place - 1]}</span></div>`;
  const badge = look === 'N1' ? `<div class="hx-badge">${vsign}</div>`
    : look === 'N2' ? `<div class="hx-badge">${neonLantern('#ff5fa2', 46, CN6[i0])}</div>`
    : `<div class="hx-side"><div class="hx-drop">${[0, 1, 2].map(() => paperSmall()).join('')}</div>${vsign}<div class="hx-drop">${[0, 1].map(() => paperSmall()).join('')}</div></div>`;
  const string = look === 'N1' ? PAPER() : look === 'N2' ? NEONSTRING() : '';
  const bg = string + rooftops({ near: '#07070a', far: '#0e0d14', lit: '#151320', win: look === 'N1' ? '#ff8a5c' : '#ff5fa2', winOp: 0.6, accent: '#3de8d8' });
  const icon = (i) => look === 'N2' ? `<span class="hx-nl">${neonLantern(D[i] === ours ? '#3de8d8' : NEON[i], 22)}</span>`
    : look === 'N1' && D[i] === ours ? `<span style="display:grid;place-items:center">${paperSmall('#2f8f74')}</span>`
    : `<span class="hx-neo" style="--c:${D[i] === ours ? '#3de8d8' : NEON[i]}">${CN6[i]}</span>`;
  return `${SVGDEFS}${NDEFS}<div class="hx h4 ${look.toLowerCase()}"><div class="hx-hero">${bg}${badge}<div class="hx-kick">Your division · ${CN6[i0]} · ${ROMAN[i0]} of VI</div><h3>${shortN(ours)}</h3>
    <div class="hx-big"><b>${nth(us.place)}</b><span>/ ${ours.rows.length}</span></div>
    <div class="hx-stats"><div><b>${us.standing}</b><span>Standing</span></div><div><b>${behind}</b><span>To the line</span></div><div><b>6 wks</b><span>To the settle</span></div></div></div>
    <ul class="hx-list">${[...D].reverse().map((d) => { const i = D.indexOf(d); return `<li class="hx-row${d === ours ? ' is-ours' : ''}">${icon(i)}<div><h5>${shortN(d)}</h5><p>${d === ours ? `You are ${nth(us.place)}` : `Threat ${d.level}${d.bestGrade ? ` · best ${d.bestGrade}` : ''}`}</p></div><div class="hx-c">${d.rows.length}<small>TONGS</small></div><em>›</em></li>`; }).join('')}</ul></div>`;
};

// --- Round 9: H2's list, four ways (where the lanterns sit and how they look) ---
/** A paper lantern: red with gold caps, lit (a glow, a lit side) or unlit (dark paper); text on its belly. */
function paperL({ w = 30, c = '#d8362a', lit = true, txt = '', tc = '#fbe7c0', fs = null } = {}) {
  const body = lit ? c : '#3a2422'; const h = w * 1.3;
  return `<svg viewBox="0 0 40 52" width="${w}" height="${h}" style="overflow:visible">
    <rect x="19.3" y="-4" width="1.4" height="10" fill="#c9a14a"/><rect x="12" y="6" width="16" height="3.5" fill="${lit ? '#c9a14a' : '#5a4a36'}"/>
    ${lit ? `<ellipse cx="20" cy="27" rx="22" ry="22" fill="${c}" opacity="0.45" filter="url(#lgl)"/>` : ''}
    <ellipse cx="20" cy="27" rx="15.5" ry="18" fill="${body}"/>
    <path d="M20 9.5 Q11 27 20 44.5 M20 9.5 Q29 27 20 44.5" fill="none" stroke="#000" stroke-opacity="${lit ? 0.18 : 0.3}" stroke-width="1"/>
    <ellipse cx="25" cy="27" rx="7" ry="15" fill="#fff" opacity="${lit ? 0.16 : 0.04}"/>
    <rect x="12" y="44" width="16" height="3.5" fill="${lit ? '#c9a14a' : '#5a4a36'}"/><rect x="18.5" y="47.5" width="3" height="5" fill="${lit ? '#e2a23f' : '#5a4a36'}"/>
    ${txt ? `<text x="20" y="${fs && fs < 13 ? 31.5 : 33}" text-anchor="middle" font-size="${fs ?? 15}" font-family="${/\d/.test(txt) ? 'Rajdhani, sans-serif' : 'serif'}" font-weight="700" fill="${lit ? tc : '#8a6a5a'}">${txt}</text>` : ''}
  </svg>`;
}
const LCOL = ['#d8362a', '#d8362a', '#d8362a', '#d8362a', '#d8362a', '#d9a23a'];
const L_CSS = LOOKS.H2 + `
  .lx .hx-list { padding: 12px 10px 14px; display: grid; gap: 8px; }
  .lx .hx-row { position: relative; }`;
LOOKS.L1 = L_CSS + `
  .l1 .hx-list { position: relative; padding-top: 22px; gap: 12px; }
  .l1 .hx-beam { position: absolute; left: 6px; right: 6px; top: 6px; height: 7px; background: linear-gradient(180deg, #4a2e1e, #2a1a10); box-shadow: 0 2px 4px rgba(0,0,0,0.5); }
  .l1 .hx-row { grid-template-columns: 1fr auto 14px; padding-left: 64px; min-height: 60px; }
  .l1 .hx-hang { position: absolute; left: 14px; top: -16px; }
  .l1 .hx-hang::before { content: ''; position: absolute; left: 50%; top: -6px; width: 1px; height: 8px; background: #c9a14a; }`;
LOOKS.L2 = L_CSS + `
  .l2 .hx-list { position: relative; gap: 0; padding-left: 4px; }
  .l2 .hx-cord { position: absolute; left: 36px; top: 6px; bottom: 12px; width: 2px; background: linear-gradient(180deg, #3a2a20, #8a6a3a); }
  .l2 .hx-row { grid-template-columns: 56px 1fr auto 14px; background: none; box-shadow: none; border-bottom: 1px solid rgba(201,161,74,0.12); min-height: 64px; padding-left: 4px; }
  .l2 .hx-row > span:first-child { display: grid; place-items: center; position: relative; z-index: 1; }
  .l2 .hx-row.is-dark h5 { color: #8a7a6a; } .l2 .hx-row.is-dark p { color: #6a5a4a; }
  .l2 .hx-key { display: flex; gap: 18px; white-space: nowrap; padding: 8px 14px 0; font: 600 0.58rem var(--display); letter-spacing: 0.16em; color: #a3825a; text-transform: uppercase; }`;
LOOKS.L3 = L_CSS + `
  .l3 .hx-row { grid-template-columns: 44px 1fr 46px; padding: 4px 12px 4px 10px; min-height: 64px; }
  .l3 .hx-tag { display: grid; place-items: center; width: 36px; height: 36px; border: 1px solid rgba(201,161,74,0.6); color: #e6c36e; font: 700 1.15rem serif; background: rgba(0,0,0,0.25); }
  .l3 .hx-row.is-ours .hx-tag { border-color: #6bdcbb; color: #9cebd2; }
  .l3 .hx-lc { display: grid; justify-items: center; margin-top: -8px; } .l3 .hx-lc small { font: 600 0.5rem var(--display); letter-spacing: 0.16em; color: #8a6a48; margin-top: 8px; }`;
LOOKS.L4 = L_CSS + `
  .l4 .hx-row { grid-template-columns: 52px 1fr auto 14px; min-height: 58px; }
  .l4 .hx-row > span:first-child { display: grid; place-items: center; }`;

const H2HERO = ({ D, ours, us, nth }) => {
  const i0 = D.indexOf(ours); const behind = ours.rows[1].standing - us.standing + 1;
  return `<div class="hx-hero">${LANTERNS()}${rooftops({ near: '#0d0504', far: '#1e0a07', lit: '#2c120c', win: '#ffb35a', winOp: 0.7 })}<div class="hx-badge">${lanternSvg('#d8362a', true, CN6[i0])}</div><div class="hx-kick">Your division · ${CN6[i0]} · ${ROMAN[i0]} of VI</div><h3>${shortN(ours)}</h3>
    <div class="hx-big"><b>${nth(us.place)}</b><span>/ ${ours.rows.length}</span></div>
    <div class="hx-stats"><div><b>${us.standing}</b><span>Standing</span></div><div><b>${behind}</b><span>To the line</span></div><div><b>6 wks</b><span>To the settle</span></div></div></div>`;
};
for (const look of ['L1', 'L2', 'L3', 'L4']) PYR[look] = (ctx) => {
  const { D, ours, us, nth } = ctx; const i0 = D.indexOf(ours);
  const rows = [...D].reverse().map((d) => {
    const i = D.indexOf(d); const isO = d === ours; const sub = isO ? `You are ${nth(us.place)}` : `Threat ${d.level}${d.bestGrade ? ` · best ${d.bestGrade}` : ''}`;
    const c = isO ? '#2f9a7c' : LCOL[i];
    const text = `<div><h5>${shortN(d)}</h5><p>${sub}</p></div>`;
    const count = `<div class="hx-c">${d.rows.length}<small>TONGS</small></div><em>›</em>`;
    if (look === 'L1') return `<li class="hx-row${isO ? ' is-ours' : ''}"><span class="hx-hang">${paperL({ w: 34, c, txt: CN6[i] })}</span>${text}${count}</li>`;
    if (look === 'L2') { const dark = i > i0; return `<li class="hx-row${isO ? ' is-ours' : ''}${dark ? ' is-dark' : ''}"><span>${paperL({ w: isO ? 34 : 28, c, lit: !dark, txt: CN6[i] })}</span>${text}${count}</li>`; }
    if (look === 'L3') return `<li class="hx-row${isO ? ' is-ours' : ''}"><span class="hx-tag">${CN6[i]}</span>${text}<span class="hx-lc">${paperL({ w: 34, c, txt: String(d.rows.length), fs: 13 })}<small>TONGS</small></span></li>`;
    const w = 20 + i * 4.4; return `<li class="hx-row${isO ? ' is-ours' : ''}"><span>${paperL({ w, c, txt: CN6[i], fs: 15 })}</span>${text}${count}</li>`;
  }).join('');
  const extra = look === 'L1' ? '<span class="hx-beam"></span>' : look === 'L2' ? '<span class="hx-cord"></span>' : '';
  const key = look === 'L2' ? '<div class="hx-key"><span>● Lit: climbed</span><span>○ Dark: to climb</span></div>' : '';
  return `${SVGDEFS}<div class="hx h2 lx ${look.toLowerCase()}">${H2HERO(ctx)}${key}<ul class="hx-list">${extra}${rows}</ul></div>`;
};

// --- Round 10: one lantern size, a colour per division; the hero card pushed cyberpunk three ways ---
const DCOL = ['#22b8a4', '#3d86f0', '#8f5cf2', '#ec4aa8', '#ef4a32', '#f0b43c']; // 壹 teal → 陸 gold: cool at the foot, hot, then gold at the top
const DTXT = ['#dffcf6', '#e2efff', '#efe6ff', '#ffe3f2', '#ffe8dc', '#3a2200'];
const NEONDEF = `<svg width="0" height="0" style="position:absolute"><defs><filter id="ngl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="haze"><feGaussianBlur stdDeviation="14"/></filter></defs></svg>`;
/** The hero's string of lanterns, one per division, in the division's colour. */
const CLANTERNS = () => {
  const xs = [0.09, 0.26, 0.42, 0.58, 0.74, 0.91]; const sag = (f) => 12 + 30 * (1 - Math.pow((f - 0.5) / 0.5, 2));
  const cord = `<svg class="hx-cord2" viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M0 10 Q50 ${10 + 2 * 31} 100 10" fill="none" stroke="#4a3a5a" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>`;
  return `<div class="hx-string2">${cord}${xs.map((f, k) => `<span style="left:${f * 100}%;top:${sag(f) - 4}px">${paperL({ w: 20, c: DCOL[k] })}</span>`).join('')}</div>`; };
/** Behind the roofs: towers with window grids and red aircraft lights, vertical neon signs, rain. */
function cyberSky({ towers = true, signs = 2, rain = false, holo = false } = {}) {
  let s = '';
  s += `<ellipse cx="90" cy="330" rx="160" ry="60" fill="#ff2f8f" opacity="0.24" filter="url(#haze)"/><ellipse cx="340" cy="260" rx="120" ry="50" fill="#18d6e8" opacity="0.18" filter="url(#haze)"/>`;
  if (towers) [[28, 34, 70], [96, 26, 96], [150, 40, 58], [262, 30, 110], [318, 44, 76], [378, 28, 88]].forEach(([x, w, h], k) => {
    h = h * 2 + 20; const y = 400 - h - 30; s += `<rect x="${x}" y="${y}" width="${w}" height="${h + 30}" fill="${k % 2 ? '#120f1e' : '#0f0d1a'}"/>`;
    for (let r = 0; r < h / 8; r++) for (let c = 0; c < w / 7 - 1; c++) if ((r * 7 + c * 3 + k) % 5 < 2) s += `<rect x="${x + 4 + c * 7}" y="${y + 6 + r * 8}" width="3" height="2" fill="${(r + c + k) % 7 === 0 ? '#ff5fa2' : '#7fe8ff'}" opacity="${0.25 + ((r + c) % 3) * 0.12}"/>`;
    s += `<rect x="${x + w / 2 - 0.6}" y="${y - 16}" width="1.2" height="16" fill="#2a2440"/><circle cx="${x + w / 2}" cy="${y - 16}" r="1.8" fill="#ff3b3b" filter="url(#ngl)"/>`;
  });
  const SIGNS = [[346, 186, '#ff4fa3', ['夜', '市']], [312, 212, '#ffd24a', ['押']]];
  SIGNS.slice(0, signs).forEach(([x, y, c, chars]) => { const h = chars.length * 20 + 8;
    s += `<g filter="url(#ngl)"><rect x="${x}" y="${y}" width="22" height="${h}" fill="#08060e" stroke="${c}" stroke-width="1.4"/>${chars.map((ch, k) => `<text x="${x + 11}" y="${y + 21 + k * 20}" text-anchor="middle" font-family="serif" font-weight="700" font-size="15" fill="${c}">${ch}</text>`).join('')}</g>`; });
  if (rain) for (let k = 0; k < 70; k++) { const x = (k * 53) % 440; const y = (k * 97) % 400; s += `<line x1="${x}" y1="${y}" x2="${x - 4}" y2="${y + 14}" stroke="#9fd8ff" stroke-width="0.7" opacity="${0.12 + (k % 4) * 0.05}"/>`; }
  if (holo) s += `<g opacity="0.5"><rect x="214" y="208" width="64" height="30" fill="none" stroke="#29e6f0" stroke-width="0.8" stroke-dasharray="3 2"/><text x="246" y="227" text-anchor="middle" font-family="Rajdhani,sans-serif" font-size="10" letter-spacing="2" fill="#29e6f0">壹·72</text></g>`;
  return `<svg class="cy" viewBox="0 0 420 400" preserveAspectRatio="xMidYMax slice">${s}</svg>`;
}
const C_CSS = LOOKS.H2 + `
  .cx .hx-hero { padding-top: 100px; background: linear-gradient(180deg, #07060d 0%, #120c22 45%, #2a0f2c 80%, #4a1430 100%); }
  .cx .hx-badge { top: 78px; }
  .cx .hx-string2 { position: absolute !important; left: 0; right: 0; top: 0; height: 80px; }
  .cx .hx-cord2 { position: absolute; left: 0; top: 0; width: 100%; height: 60px; }
  .cx .hx-string2 > span { position: absolute; transform: translateX(-50%); }
  .cx .hx-hero svg.cy { position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: 100%; }
  .cx .hx-hero::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: repeating-linear-gradient(180deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 3px); }
  .cx .hx-kick { color: #ff6fb0; text-shadow: 0 0 8px rgba(255,79,163,0.7); }
  .cx .hx-hero h3 { color: #fff; text-shadow: 0 0 10px rgba(127,232,255,0.35); }
  .cx .hx-big b { color: #7ff3ff; text-shadow: 0 0 6px #29e6f0, 0 0 22px rgba(41,230,240,0.6); } .cx .hx-big span { color: #a78bc0; }
  .cx .hx-stats { border-top: 1px solid rgba(41,230,240,0.35); background: linear-gradient(90deg, rgba(7,6,13,0.75), rgba(7,6,13,0.35)); } .cx .hx-stats div + div { border-left: 1px solid rgba(255,79,163,0.3); }
  .cx .hx-stats b { color: #fff; } .cx .hx-stats span { color: #a78bc0; }
  .cx .hx-list { padding: 12px 10px 14px; display: grid; gap: 8px; }
  .cx .hx-row { grid-template-columns: 50px 1fr auto 14px; min-height: 60px; position: relative; background: linear-gradient(90deg, #191321, #110d18); box-shadow: inset 0 1px 0 rgba(255,255,255,0.05), 0 3px 8px rgba(0,0,0,0.45); }
  .cx .hx-row::before { content: ''; position: absolute; left: 0; top: 8px; bottom: 8px; width: 2px; background: var(--c); box-shadow: 0 0 8px var(--c); }
  .cx .hx-row > .hx-lan { display: grid; place-items: center; }
  .cx .hx-row h5 { color: #f1ecf6; } .cx .hx-row p { color: #8f86a3; } .cx .hx-c { color: var(--c); text-shadow: 0 0 8px color-mix(in srgb, var(--c) 60%, transparent); } .cx .hx-c small { color: #6e6680; } .cx .hx-row em { color: #6e6680; }
  .cx .hx-row.is-ours { background: linear-gradient(90deg, color-mix(in srgb, var(--c) 26%, #120d18), #110d18); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c) 70%, transparent), 0 0 14px color-mix(in srgb, var(--c) 30%, transparent); }
  .cx .hx-row.is-ours h5 { color: #fff; } .cx .hx-row.is-ours p { color: color-mix(in srgb, var(--c) 70%, #fff); }
  .cx .hx-here { position: absolute; right: 44px; top: -7px; padding: 1px 6px; font: 700 0.5rem var(--display); letter-spacing: 0.2em; color: #07060d; background: var(--c); box-shadow: 0 0 8px var(--c); }`;
LOOKS.C1 = C_CSS;
LOOKS.C2 = C_CSS + `
  .c2 .hx-hero { box-shadow: inset 0 0 0 1.5px rgba(41,230,240,0.8), inset 0 0 16px rgba(41,230,240,0.2); clip-path: polygon(0 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 0 100%); }
  .c2 .hx-hud { position: absolute !important; left: 20px; top: 70px; font: 600 0.55rem var(--display); letter-spacing: 0.2em; color: rgba(41,230,240,0.7); }`;
LOOKS.C3 = C_CSS + `
  .c3 .hx-hero { box-shadow: inset 0 0 0 2px rgba(41,230,240,0.85), inset 0 0 18px rgba(41,230,240,0.25), inset 0 0 0 6px #07060d, inset 0 0 0 7.5px rgba(255,79,163,0.7); }
  .c3 .hx-hero h3 { text-shadow: 2px 0 0 rgba(255,79,163,0.6), -2px 0 0 rgba(41,230,240,0.6); }
  .c3 .hx-big b { text-shadow: 3px 0 0 rgba(255,79,163,0.55), -3px 0 0 rgba(41,230,240,0.55), 0 0 22px rgba(41,230,240,0.6); }
  .c3 .hx-vsign { display: grid; gap: 2px; padding: 8px 6px; border: 2px solid #ff4fa3; box-shadow: 0 0 12px rgba(255,79,163,0.6), inset 0 0 8px rgba(255,79,163,0.3); background: rgba(7,6,13,0.85); font: 700 1.5rem serif; color: #ffd1e6; text-shadow: 0 0 8px #ff4fa3, 0 0 16px #ff4fa3; line-height: 1.1; text-align: center; }
  .c3 .hx-badge { top: 78px; }
  .c3 .hx-hud { position: absolute !important; left: 20px; top: 70px; font: 600 0.55rem var(--display); letter-spacing: 0.2em; color: rgba(41,230,240,0.75); }`;

for (const look of ['C1', 'C2', 'C3']) PYR[look] = (ctx) => {
  const { D, ours, us, nth } = ctx; const i0 = D.indexOf(ours); const behind = ours.rows[1].standing - us.standing + 1;
  const sky = cyberSky(look === 'C1' ? { towers: false, signs: 0 } : look === 'C2' ? { towers: true, signs: 0, rain: true } : { towers: true, signs: 3, rain: true, holo: true });
  const roofs = rooftops({ near: '#06050a', far: '#0d0a16', lit: '#1a1428', win: '#7fe8ff', winOp: 0.5, accent: look === 'C1' ? null : '#ff4fa3' });
  const badge = look === 'C3' ? `<div class="hx-badge hx-vsign"><span>第</span><span>${CNP[us.place - 1]}</span></div>` : `<div class="hx-badge">${paperL({ w: 40, c: DCOL[i0], txt: CN6[i0], tc: DTXT[i0] })}</div>`;
  const hud = look === 'C1' ? '' : `<div class="hx-hud">// DIV.${ROMAN[i0]} · SIGNAL ${us.place}/${ours.rows.length}</div>`;
  const hero = `<div class="hx-hero">${sky}${CLANTERNS()}${roofs}${hud}${badge}<div class="hx-kick">Your division · ${CN6[i0]} · ${ROMAN[i0]} of VI</div><h3>${shortN(ours)}</h3>
    <div class="hx-big"><b>${nth(us.place)}</b><span>/ ${ours.rows.length}</span></div>
    <div class="hx-stats"><div><b>${us.standing}</b><span>Standing</span></div><div><b>${behind}</b><span>To the line</span></div><div><b>6 wks</b><span>To the settle</span></div></div></div>`;
  const rows = [...D].reverse().map((d) => { const i = D.indexOf(d); const isO = d === ours;
    const sub = isO ? `You are ${nth(us.place)}` : `Threat ${d.level}${d.bestGrade ? ` · best ${d.bestGrade}` : ''}`;
    return `<li class="hx-row${isO ? ' is-ours' : ''}" style="--c:${DCOL[i]}"><span class="hx-lan">${paperL({ w: 30, c: DCOL[i], txt: CN6[i], tc: DTXT[i] })}</span><div><h5>${shortN(d)}</h5><p>${sub}</p></div><div class="hx-c">${d.rows.length}<small>TONGS</small></div><em>›</em>${isO ? '<span class="hx-here">YOU</span>' : ''}</li>`; }).join('');
  return `${SVGDEFS}${NEONDEF}<div class="hx h2 cx ${look.toLowerCase()}">${hero}<ul class="hx-list">${rows}</ul></div>`;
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
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5208', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
const SHOTS = [['C1', 0], ['C2', 0]];
try {
  for (const [size, w, h] of [['phone', 390, 844], ['landscape', 844, 390], ['desktop', 1440, 900]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.goto('http://localhost:5208/');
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
      const name = `r11-${size}-${look}`;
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
