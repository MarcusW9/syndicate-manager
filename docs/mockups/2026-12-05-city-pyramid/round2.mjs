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

const LOOKS = {
  A1: `
  .p1 { position: relative; padding: 16px 12px 12px; background: radial-gradient(#2a2830 1px, transparent 1.2px) 0 0 / 12px 12px; display: grid; gap: 5px; justify-items: center; }
  .p1-bar { position: relative; display: grid; grid-template-columns: 30px 1fr auto; align-items: center; gap: 8px; min-height: 46px; padding: 6px 14px 6px 12px; box-sizing: border-box;
    background: repeating-linear-gradient(90deg, rgba(111,184,176,0.45) 0 1px, transparent 1px 8px) top / 100% 4px no-repeat, linear-gradient(180deg, #24222a, #17161a);
    border: 1px solid #3a373f; clip-path: polygon(10px 0, calc(100% - 10px) 0, 100% 100%, 0 100%); }
  .p1-num { display: grid; place-items: center; width: 26px; height: 26px; font: 700 0.8rem var(--display); color: #0a0c0f; background: var(--c); clip-path: polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 0 100%); }
  .p1-bar strong { font: 700 0.86rem var(--display); letter-spacing: 0.1em; text-transform: uppercase; color: #e9ecf1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .p1-bar small { display: block; font: 600 0.56rem ui-monospace, Menlo, monospace; letter-spacing: 0.14em; color: #8a93a6; text-transform: uppercase; }
  .p1-seals { display: flex; gap: 3px; } .p1-seals .mk-seal { width: 18px; height: 18px; font-size: 0.48rem; }
  .p1-bar.is-top { background: repeating-linear-gradient(90deg, rgba(242,213,65,0.6) 0 1px, transparent 1px 8px) top / 100% 4px no-repeat, linear-gradient(180deg, #2e2a16, #19170f); border-color: #6b5a1e; }
  .p1-bar.is-top strong { color: #f2d541; }
  .p1-bar.is-ours { background: repeating-linear-gradient(90deg, rgba(61,232,216,0.7) 0 1px, transparent 1px 8px) top / 100% 4px no-repeat, linear-gradient(90deg, rgba(61,232,216,0.25), rgba(61,232,216,0.06)); border-color: #3de8d8; }
  .p1-bar.is-ours strong, .p1-bar.is-ours small { color: #3de8d8; }
  .p1-you { position: absolute; right: -2px; top: 50%; transform: translateY(-50%); width: 5px; height: 28px; background: #3de8d8; }
  .p1-seam { display: flex; justify-content: space-between; width: 100%; padding: 0 8px; box-sizing: border-box; font: 600 0.52rem ui-monospace, Menlo, monospace; letter-spacing: 0.14em; color: #4f5866; margin: -2px 0; }
  .p1-seam b { color: var(--teal); font-weight: 600; } .p1-seam i { color: var(--red); font-style: normal; }`,
  A2: `
  .p2 { position: relative; padding: 8px 0 0; background: linear-gradient(180deg, #0b0d14 0%, #10121b 60%, #171521 100%); overflow: hidden; }
  .p2 svg { display: block; width: 100%; max-width: 460px; margin: 0 auto; }
  .p2 text { font-family: ui-monospace, Menlo, monospace; letter-spacing: 0.12em; text-transform: uppercase; }`,
  A3: `
  .p3 { position: relative; padding: 10px 0 4px; background: radial-gradient(ellipse at 50% 100%, rgba(61,232,216,0.18), transparent 60%), #0d0f13; overflow: hidden; }
  .p3::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 1px, transparent 1px 3px); }
  .p3 svg { display: block; width: 100%; max-width: 470px; margin: 0 auto; }
  .p3 text { font-family: var(--display); letter-spacing: 0.1em; text-transform: uppercase; }`,
  A4: `
  .p4 { padding: 14px 12px 10px; display: grid; gap: 6px; justify-items: center; }
  .p4-bar { position: relative; display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 4px 10px; min-height: 50px; padding: 7px 16px 7px 16px; box-sizing: border-box;
    background: linear-gradient(90deg, color-mix(in srgb, var(--c) 26%, #141317), color-mix(in srgb, var(--c) 8%, #141317)); border-top: 1px solid color-mix(in srgb, var(--c) 70%, transparent);
    clip-path: polygon(12px 0, calc(100% - 12px) 0, 100% 100%, 0 100%); }
  .p4-bar strong { font: 700 0.86rem var(--display); letter-spacing: 0.1em; text-transform: uppercase; color: var(--c); white-space: nowrap; }
  .p4-bar small { font: 600 0.55rem ui-monospace, Menlo, monospace; letter-spacing: 0.12em; color: #8a93a6; text-transform: uppercase; white-space: nowrap; }
  .p4-g { display: flex; gap: 1px; } .p4-g i { width: 7px; height: 9px; background: #2c2a30; } .p4-g i.on { background: var(--c); }
  .p4-r { display: flex; align-items: center; gap: 6px; justify-self: end; grid-row: span 2; }
  .p4-bar.is-ours { outline: 2px solid #3de8d8; outline-offset: -2px; }
  .p4-you { position: absolute; left: 50%; top: -1px; transform: translateX(-50%); font: 700 0.5rem ui-monospace, Menlo, monospace; letter-spacing: 0.14em; background: #3de8d8; color: #0a0c0f; padding: 1px 6px; }
  .p4-key { display: flex; justify-content: space-between; width: 100%; font: 600 0.55rem ui-monospace, Menlo, monospace; letter-spacing: 0.14em; color: #6b7280; text-transform: uppercase; padding: 4px 4px 0; box-sizing: border-box; }`,
  A5: `
  .p5 { display: grid; grid-template-columns: 1fr 64px; padding: 14px 10px 10px 12px; gap: 0; background: radial-gradient(#25232b 1px, transparent 1.2px) 0 0 / 12px 12px; }
  .p5-steps { display: grid; gap: 4px; }
  .p5-step { position: relative; display: flex; align-items: center; justify-content: space-between; min-height: 46px; padding: 0 12px; box-sizing: border-box; background: linear-gradient(180deg, #26242c, #18171c); border-left: 3px solid #3a373f; border-top: 1px solid #3a373f; }
  .p5-step strong { font: 700 0.84rem var(--display); letter-spacing: 0.1em; text-transform: uppercase; color: #d9dde5; white-space: nowrap; }
  .p5-step small { font: 600 0.55rem ui-monospace, Menlo, monospace; letter-spacing: 0.12em; color: #8a93a6; text-transform: uppercase; white-space: nowrap; }
  .p5-step.is-top { border-left-color: #f2d541; background: linear-gradient(180deg, #2e2a16, #19170f); } .p5-step.is-top strong { color: #f2d541; }
  .p5-step.is-ours { border-left-color: #3de8d8; background: linear-gradient(90deg, rgba(61,232,216,0.24), rgba(61,232,216,0.05)); } .p5-step.is-ours strong { color: #3de8d8; }
  .p5-rail { position: relative; }
  .p5-rail svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  .p5-note { grid-column: 1 / -1; margin-top: 10px; padding: 8px 10px; border: 1px dashed rgba(61,232,216,0.5); color: #8a93a6; font-size: 0.8rem; }
  .p5-note b { color: #3de8d8; font-weight: 600; }`,
};

/** The pyramid for each look. ctx: { D, ours, us, open, nth, seal } */
const PYR = {
  A1: ({ D, ours, us, nth, seal }) => `<div class="p1">${[...D].reverse().map((d, k) => {
    const w = 64 + (d.size - 6) / 14 * 36; const isO = d === ours;
    const seam = isO && k > 0 ? `<div class="p1-seam" style="width:${w}%"><b>▲ 2 up</b><i>2 down ▼</i></div>` : '';
    return `${seam}<div class="p1-bar${d.top ? ' is-top' : ''}${isO ? ' is-ours' : ''}" style="width:${w}%;--c:${isO ? '#3de8d8' : d.top ? '#f2d541' : '#8a93a6'}"><span class="p1-num">${d.roman}</span><span><strong>${d.name.replace(/^The /, '')}</strong><small>${isO ? `You · ${nth(us.place)} of ${d.rows.length}` : `${d.rows.length} tongs`}</small></span><span class="p1-seals">${d.rows.filter((x) => !x.ours).slice(0, d.size <= 8 ? 1 : d.size > 14 ? 2 : 3).map((x) => seal(x)).join('')}</span>${isO ? '<span class="p1-you"></span>' : ''}</div>`;
  }).join('')}</div>`,

  A2: ({ D, ours, us, nth }) => {
    const W = 380, fh = 58; const top = 70; let g = '';
    // stars and the spire
    for (let i = 0; i < 26; i++) g += `<rect x="${(i * 97) % W}" y="${(i * 53) % 60}" width="1.5" height="1.5" fill="#3a4256"/>`;
    g += `<rect x="${W / 2 - 1}" y="14" width="2" height="${top - 14}" fill="#6b5a1e"/><rect x="${W / 2 - 3}" y="10" width="6" height="6" fill="#ff3d5f"/>`;
    g += `<rect x="${W / 2 - 56}" y="${top - 26}" width="112" height="20" fill="#14120a" stroke="#f2d541" stroke-width="1"/><text x="${W / 2}" y="${top - 12}" text-anchor="middle" font-size="9" fill="#f2d541">The Great Houses</text>`;
    [...D].reverse().forEach((d, k) => {
      const w = 196 + (d.size - 6) * 12.5; const x = (W - w) / 2; const y = top + k * fh; const isO = d === ours;
      g += `<rect x="${x}" y="${y}" width="${w}" height="${fh - 2}" fill="${isO ? '#10262a' : '#15141a'}" stroke="${isO ? '#3de8d8' : d.top ? '#6b5a1e' : '#34313a'}"/>`;
      g += `<rect x="${x}" y="${y}" width="${w}" height="3" fill="${isO ? '#3de8d8' : d.top ? '#f2d541' : '#2c2a30'}"/>`;
      g += `<text x="${x + 8}" y="${y + 16}" font-size="8.5" fill="${isO ? '#3de8d8' : d.top ? '#f2d541' : '#c9cfda'}">${d.roman} · ${d.name.replace(/^The /, '')}</text>`;
      g += `<text x="${x + w - 8}" y="${y + 16}" font-size="7.5" text-anchor="end" fill="${isO ? '#3de8d8' : '#6b7280'}">${isO ? `You ${nth(us.place)}/${d.rows.length}` : d.rows.length}</text>`;
      const n = d.rows.length; const cw = (w - 16) / n; const ww = Math.min(14, cw - 3);
      d.rows.forEach((row, i) => {
        const wx = x + 8 + i * cw + (cw - ww) / 2; const op = row.ours ? 1 : Math.max(0.22, 0.95 - i / n);
        g += `<rect x="${wx}" y="${y + 24}" width="${ww}" height="22" fill="${row.ours ? '#3de8d8' : row.colour}" opacity="${op}"/>`;
        if (row.ours) g += `<rect x="${wx - 2}" y="${y + 22}" width="${ww + 4}" height="26" fill="none" stroke="#3de8d8" opacity="0.6"/>`;
      });
    });
    const base = top + D.length * fh;
    g += `<rect x="0" y="${base}" width="${W}" height="2" fill="#3a373f"/><rect x="0" y="${base + 2}" width="${W}" height="30" fill="url(#fog)"/>`;
    g += `<text x="12" y="${base + 20}" font-size="7.5" fill="#6b7280">Lit windows: the table, leaders brightest</text>`;
    return `<div class="p2"><svg viewBox="0 0 ${W} ${base + 30}"><defs><linearGradient id="fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3de8d8" stop-opacity="0.12"/><stop offset="1" stop-color="#3de8d8" stop-opacity="0"/></linearGradient></defs>${g}</svg></div>`;
  },

  A3: ({ D, ours, us, nth }) => {
    const W = 400, fh = 34, dep = 12; const top = 24; let g = '';
    const layers = [...D].reverse();
    layers.forEach((d, k) => {
      const w = 140 + (d.size - 6) * 15; const x = (W - w) / 2; const y = top + k * (fh + dep); const isO = d === ours;
      const edge = isO ? '#3de8d8' : d.top ? '#f2d541' : '#3de8d8';
      const eo = isO ? 1 : d.top ? 0.9 : 0.45;
      // top face (a strip behind, wider than the layer above)
      g += `<polygon points="${x + dep},${y} ${x + w - dep},${y} ${x + w},${y + dep} ${x},${y + dep}" fill="${isO ? 'rgba(61,232,216,0.22)' : d.top ? 'rgba(242,213,65,0.14)' : 'rgba(61,232,216,0.06)'}" stroke="${edge}" stroke-opacity="${eo}"/>`;
      g += `<rect x="${x}" y="${y + dep}" width="${w}" height="${fh}" fill="${isO ? 'rgba(61,232,216,0.16)' : 'rgba(18,20,26,0.92)'}" stroke="${edge}" stroke-opacity="${eo}"/>`;
      g += `<text x="${x + 12}" y="${y + dep + 21}" font-size="15" font-weight="700" fill="${isO ? '#3de8d8' : d.top ? '#f2d541' : '#d9dde5'}">${d.name.replace(/^The /, '')}</text>`;
      g += `<text x="${x + w - 12}" y="${y + dep + 21}" font-size="12" text-anchor="end" fill="${isO ? '#3de8d8' : '#6b7280'}">${isO ? `YOU ${nth(us.place)} / ${d.rows.length}` : d.top ? '' : d.rows.length}</text>`;
      // ticks along the front edge
      for (let t = x + 6; t < x + w - 4; t += 8) g += `<rect x="${t}" y="${y + dep + fh - 3}" width="1" height="3" fill="${edge}" opacity="${eo * 0.5}"/>`;
    });
    const base = top + layers.length * (fh + dep) + 4;
    g += `<ellipse cx="${W / 2}" cy="${base + 8}" rx="190" ry="10" fill="none" stroke="#3de8d8" stroke-opacity="0.5"/><ellipse cx="${W / 2}" cy="${base + 8}" rx="120" ry="6" fill="none" stroke="#3de8d8" stroke-opacity="0.3"/>`;
    g += `<text x="${W / 2}" y="${base + 30}" text-anchor="middle" font-size="9" fill="#4f7a76">Lantern Bay // 72 tongs // Half 1</text>`;
    return `<div class="p3"><svg viewBox="0 0 ${W} ${base + 38}">${g}</svg></div>`;
  },

  A4: ({ D, ours, us, nth }) => {
    const RAMP = ['#7d8798', '#5aa7ff', '#6fb8b0', '#b48cff', '#e2a23f', '#f2d541'];
    const max = Math.max(...D.map((d) => d.avg));
    return `<div class="p4">${[...D].reverse().map((d) => {
      const i = D.indexOf(d); const w = 50 + (d.size - 6) / 14 * 50; const isO = d === ours; const on = Math.round(d.avg / max * 10);
      return `<div class="p4-bar${isO ? ' is-ours' : ''}" style="width:${w}%;--c:${RAMP[i]}">${isO ? `<span class="p4-you">YOU · ${nth(us.place)}</span>` : ''}<strong>${d.name.replace(/^The /, '')}</strong><span class="p4-r">${d.bestGrade ? `<span class="mk-grade ${d.bestGrade}">${d.bestGrade}</span>` : ''}</span><small><span class="p4-g">${Array.from({ length: 10 }, (_, k) => `<i class="${k < on ? 'on' : ''}"></i>`).join('')}</span></small></div>`;
    }).join('')}<div class="p4-key"><span>Bar: their names' strength</span><span>Letter: best on the Book</span></div></div>`;
  },

  A5: ({ D, ours, us, nth }) => {
    const rows = [...D].reverse();
    const steps = rows.map((d, k) => `<div class="p5-step${d.top ? ' is-top' : ''}${d === ours ? ' is-ours' : ''}" style="margin-left:${k * 5}%"><strong>${d.name.replace(/^The /, '')}</strong><small>${d === ours ? `${nth(us.place)}/${d.rows.length}` : `${d.rows.length} tongs`}</small></div>`).join('');
    const n = rows.length; const oy = rows.indexOf(ours);
    let svg = `<line x1="32" y1="4%" x2="32" y2="96%" stroke="#3a373f" stroke-width="2"/>`;
    svg += `<line x1="32" y1="${(oy + 0.5) / n * 100}%" x2="32" y2="${0.5 / n * 100}%" stroke="#3de8d8" stroke-width="2" stroke-dasharray="3 4"/>`;
    rows.forEach((d, k) => {
      const y = (k + 0.5) / n * 100; const isO = d === ours;
      svg += isO ? `<rect x="24" y="calc(${y}% - 8px)" width="16" height="16" fill="#3de8d8"/>` : `<rect x="27" y="calc(${y}% - 5px)" width="10" height="10" fill="#0f0e12" stroke="${d.top ? '#f2d541' : '#5a5560'}" stroke-width="2"/>`;
    });
    // svg y with calc isn't valid in attributes: use transforms instead
    svg = svg.replace(/y="calc\(([\d.]+)% - (\d+)px\)"/g, (_, p, px) => `y="${p}%" transform="translate(0 -${px})"`);
    const behind = ours.rows[1].standing - us.standing + 1;
    return `<div class="p5"><div class="p5-steps">${steps}</div><div class="p5-rail"><svg>${svg}<text x="32" y="1%" text-anchor="middle" font-size="9" fill="#f2d541" font-family="ui-monospace, Menlo, monospace">⚑</text></svg></div><p class="p5-note">Next step: <b>the Stairwells</b>. ${behind > 0 ? `<b>${behind}</b> behind the line` : 'On the line'}, six weeks to the settle. Five steps to the top.</p></div>`;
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
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5199', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
const SHOTS = [['A1', 0], ['A2', 0], ['A3', 0], ['A4', 0], ['A5', 0]];
try {
  for (const [size, w, h] of [['phone', 390, 844], ['landscape', 844, 390], ['desktop', 1440, 900]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.goto('http://localhost:5199/');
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
      const name = `r2-${size}-${look}`;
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
