// Mockup (2026-12-29): ranks by ability, a level, and a combat power that only S-ranks have. Drawn on the real game's pages and its rooftop
// fight (nothing in src/ changes). Levels, combat powers and the odds are SAMPLES: the game has none of the first two yet.
//   node docs/mockups/2026-12-29-s-rank/build.mjs [--film | --options | --options2 | --posters | --cards | --variants | --pick]   (the last six make only their own sheet; --film also makes moment-full-body.mp4; needs ffmpeg)
import { createNewGame } from '../../../src/core/state.js';
import { ensureRecord } from '../../../src/core/record.js';
import { dossierOf } from '../../../src/core/dossier.js';
import { rivalFighter, playDuel } from '../../../src/core/roofduel.js';
import { chromium } from 'playwright';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CSS5, HEADS, GRIDS, headArg, patchHeadV, patchGridV } from './variants.mjs';
import { CSS4, CARDS, patchCard } from './cards.mjs';
import { CSS3, POSTERS, patchPoster } from './posters.mjs';
import { CSS2, patchHead2, patchRoster2 } from './options2.mjs';

const here = fileURLToPath(new URL('.', import.meta.url)); const root = fileURLToPath(new URL('../../../', import.meta.url));
mkdirSync(`${here}shots`, { recursive: true });

/** Trigger at B-rank (level 22) or at S-rank (level 38). Every other area is kept well below the best stat, so the rank is what the sheet says. */
function game(rank) {
  const s = createNewGame({ seed: 1234, startCrew: 'fresh' }); const S = rank === 'S';
  s.day = S ? 640 : 330; s.inbox = s.inbox.filter((m) => m.id !== 'welcome'); s.crew.forEach(ensureRecord);
  const op = s.crew[1];
  for (const k of Object.keys(op.stats)) op.stats[k] = Math.min(S ? 15 : 13, op.stats[k] + (S ? 5 : 3));
  op.stats.combat = S ? 18 : 16; op.stats.tech = S ? 18 : 14; op.stats.closeCombat = S ? 16 : 14;
  Object.assign(op, { tier: S ? 'veteran' : 'pro', age: S ? 26 : 25, wage: S ? 2400 : 1700, sworn: 24, jobsWithCrew: S ? 201 : 104 });
  Object.assign(op.record, { jobs: S ? 201 : 104, wins: S ? 188 : 93, clean: S ? 101 : 49, fights: S ? 90 : 44, fightsWon: S ? 85 : 39 });
  op.condition = { ...op.condition, fatigue: 30, morale: 82, neuralLoad: 20, burnout: 10 };
  return { s, op };
}
const B = game('B'), S = game('S');
// The rest of the S game's roster: main stat, second stat, to match the ranks shown beside them
const LIKE = { medic: ['medical', 13, 'cool', 10], tech: ['tech', 17, 'stealth', 13], driver: ['piloting', 15, 'cool', 12], face: ['social', 10, 'cool', 8] };
for (const o of S.s.crew) if (LIKE[o.role]) { const [a, x, b, y] = LIKE[o.role]; for (const k of Object.keys(o.stats)) o.stats[k] = Math.min(8, o.stats[k]); o.stats[a] = x; o.stats[b] = y; o.traits = []; }
// The tidied page's Career: a fighter's record, so the reputation the game works out matches the runner
const T = structuredClone(S); T.op = T.s.crew[1]; T.op.record.carriesByStat = { ...T.op.record.carriesByStat, combat: 5 };
const heads = new Set(S.s.rivals.tongs.map((t) => t.headId)); const seated = S.s.rivals.cards.filter((c) => c.tongId && !heads.has(c.id));
const card = seated.find((c) => c.role === 'muscle') ?? seated[0]; const rival = dossierOf(S.s, card);
const tong = S.s.rivals.tongs.find((t) => t.id === card.tongId)?.name ?? '';
const duel = { call: 'read', opId: S.op.id, cardId: card.id, ...playDuel(S.op, rivalFighter(S.s, card, rival), 'read', S.s.seed, 'mock', S.s.day) };
const face = { duel, ops: [S.op, rival], names: [S.op.handle, card.name], items: [null, null], tong,
  crowd: [S.s.crew.filter((o) => o.id !== S.op.id).slice(0, 4), S.s.rivals.cards.filter((c) => c.tongId === card.tongId && c.id !== card.id).slice(0, 4).map((c) => dossierOf(S.s, c))],
  result: { won: duel.won, text: '' }, power: [12480, 14200] };

const CSS = `
.sr-id { display: grid; gap: 8px; margin-top: 10px; }
.sr-rank { display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 0; background: none; border: 0; color: #e9eef2; text-align: left; font: 700 1.12rem/1.1 var(--display); letter-spacing: .06em; text-transform: uppercase; }
.sr-rank .rgrade { width: auto; font-size: 2.5rem; line-height: .9; } .sr-rank small { display: block; margin-top: 3px; font: 600 .86rem/1.1 var(--display); letter-spacing: .04em; color: var(--muted); text-transform: none; }
.sr-lv { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 12px; font: 600 .9rem/1 var(--display); letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
.sr-lv b { font-size: 1.3rem; letter-spacing: 0; color: #e9eef2; margin-left: 5px; } .sr-lv i { display: block; height: 5px; background: #2a2930; } .sr-lv i::before { content: ''; display: block; height: 100%; width: var(--w); background: #6fb8b0; }
.sr-cp { padding: 10px 12px; border-left: 3px solid #f2d541; background: linear-gradient(90deg, #f2d54118, #f2d54100); } .sr-cp small { display: block; font: 600 .8rem/1 var(--display); letter-spacing: .14em; text-transform: uppercase; color: #cfc58a; }
.sr-cp b { font: 700 2.5rem/1 var(--display); color: #f2d541; font-variant-numeric: tabular-nums; }
.sr-scrim { position: fixed; inset: 0; z-index: 60; background: #050608c4; }
.sr-sheet { position: fixed; z-index: 61; left: 0; right: 0; bottom: 0; padding: 18px 18px 24px; background: #17161b; border-top: 2px solid #6fb8b0; }
.sr-sheet h2 { margin: 0 0 6px; font: 700 1.5rem/1 var(--display); text-transform: uppercase; letter-spacing: .05em; color: #e9eef2; } .sr-sheet p { margin: 0 0 14px; line-height: 1.4; }
.sr-row { display: grid; grid-template-columns: 1fr auto; gap: 2px 12px; align-items: center; padding: 10px 0; border-top: 1px dashed #34323b; font: 600 1.06rem/1.2 var(--display); } .sr-row b { font-size: 1.35rem; } .sr-row small { grid-column: 1 / -1; color: var(--muted); font: 400 .92rem/1.35 var(--body, system-ui); }
.sr-next { margin: 14px 0 0; padding: 12px; border: 1px solid #6fb8b066; background: #6fb8b012; line-height: 1.4; } .sr-next strong { display: block; margin-bottom: 3px; font: 700 1.05rem/1.1 var(--display); letter-spacing: .06em; text-transform: uppercase; color: #6fb8b0; }
.sr-steps { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; margin: 14px 0 0; text-align: center; font: 600 .86rem/1.2 var(--display); color: var(--muted); } .sr-steps span { padding: 7px 0; background: #0f0e12; border: 1px solid #2a2930; } .sr-steps .rgrade { display: block; width: auto; font-size: 1.35rem; } .sr-steps .on { border-color: #c9d2dc; background: #26252c; color: #e9eef2; }

.sm { position: fixed; inset: 0; z-index: 70; overflow: hidden; background: #07060a; color: #f4f1e4; font-family: var(--display); text-align: center; }
.sm-rays { position: absolute; left: 50%; top: 38%; width: 200vmax; height: 200vmax; margin: -100vmax; background: repeating-conic-gradient(#f2d54100 0 5deg, #f2d5412e 6deg 7deg, #f2d54100 8deg 13deg); -webkit-mask: radial-gradient(#0000 9%, #000 34%); animation: sm-rays 6s 1.05s linear both; }
@keyframes sm-rays { 0% { opacity: 0; transform: scale(.4) } 6% { opacity: 1; transform: scale(1.1) } 100% { opacity: .75; transform: rotate(24deg) } }
.sm-big { position: absolute; z-index: 2; left: calc(50% + 34px); top: calc(38% - 178px); width: 130px; font-weight: 700; font-size: 212px; line-height: 160px; -webkit-text-stroke: 10px #07060a; paint-order: stroke fill; }
.sm-old { color: #6fb8b0; animation: sm-old 1.1s both; } @keyframes sm-old { 0% { opacity: 0 } 25%, 70% { opacity: 1; transform: none } 88% { opacity: 1; transform: scale(1.06) skewX(-6deg) } 100% { opacity: 0; transform: scale(1.7) } }
.sm-new { color: #f2d541; filter: drop-shadow(0 0 22px #f2d54188); animation: sm-new .45s 1.05s cubic-bezier(.1, .9, .2, 1) both; } @keyframes sm-new { 0% { opacity: 0; transform: scale(4.5) } 100% { opacity: 1; transform: none } }
.sm-flash { position: absolute; inset: 0; background: #fff6c8; animation: sm-flash .7s 1.02s both; pointer-events: none; } @keyframes sm-flash { 0% { opacity: 0 } 12% { opacity: 1 } 100% { opacity: 0 } }
.sm-face { position: absolute; left: 50%; top: 38%; width: 224px; height: 224px; margin: -100px -112px; clip-path: polygon(0 0, calc(100% - 26px) 0, 100% 26px, 100% 100%, 26px 100%, 0 calc(100% - 26px)); background: #f2d541; padding: 3px; box-sizing: border-box; animation: sm-face .4s .1s both; }
.sm-face > div { height: 100%; clip-path: inherit; } .sm-face svg { display: block; width: 100%; height: 100%; } @keyframes sm-face { from { opacity: 0; transform: translateY(20px) } to { opacity: 1; transform: none } }
.sm-txt { position: absolute; left: 0; right: 0; top: calc(38% + 134px); padding: 26px 20px calc(24px + env(safe-area-inset-bottom)); bottom: 0; display: flex; flex-direction: column; align-items: center; background: linear-gradient(#07060a00, #07060ae8 90px); }
.sm-txt > * { animation: sm-up .4s both; } @keyframes sm-up { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: none } }
.sm-txt h2 { margin: 0; font-size: 2.35rem; line-height: 1; letter-spacing: .03em; text-transform: uppercase; animation-delay: 1.35s; } .sm-txt h2 em { font-style: normal; color: #f2d541; }
.sm-txt p { margin: 7px 0 0; font-size: 1.12rem; font-weight: 600; color: #cfcad0; animation-delay: 1.6s; }
.sm-cp { margin-top: 20px; animation-delay: 2s; } .sm-cp small { display: block; font-size: .95rem; font-weight: 600; letter-spacing: .2em; text-transform: uppercase; color: #cfc58a; } .sm-cp b { display: block; font-size: 4.1rem; line-height: 1; font-variant-numeric: tabular-nums; color: #f2d541; text-shadow: 0 0 28px #f2d54166; }
.sm-txt .sm-say { max-width: 330px; margin-top: 8px; font: 400 1rem/1.4 var(--body, system-ui); animation-delay: 3.3s; } .sm-txt button { font-size: 1.15rem; min-height: 52px; width: 100%; max-width: 360px; margin-top: auto; animation-delay: 3.5s; }
@media (orientation: landscape) and (max-height: 500px) { .sm-rays, .sm-face { left: 27%; top: 54% } .sm-big { left: calc(27% + 34px); top: calc(54% - 172px) } .sm-txt { left: 50%; top: 0; justify-content: center; background: none; padding: 16px 24px } .sm-txt h2 { font-size: 1.9rem } .sm-cp { margin-top: 12px } .sm-cp b { font-size: 3.2rem } .sm-txt button { margin-top: 14px } }


.sr-rl { display: block; margin-top: 3px; font: 600 .82rem/1.1 var(--display); letter-spacing: .06em; color: var(--muted); white-space: nowrap; } .sr-rl b { font-size: 1.12rem; color: #e9eef2; } .sr-rl b.cp { color: #f2d541; font-variant-numeric: tabular-nums; }
.sr-r .rx-who--graded > .rgrade { grid-row: 1 / 4; }
.sr-fame { padding: 16px; border-bottom: 1px solid #2a2930; } .sr-fame h3 { margin: 0 0 8px; font: 600 .86rem var(--display); letter-spacing: .14em; text-transform: uppercase; color: #6fb8b0; } .sr-fame p { margin: 0 0 6px; }
.sr-t { display: grid; gap: 12px; margin-top: 10px; } .sr-two { display: grid; grid-template-columns: auto 1fr; gap: 18px; align-items: center; } .sr-two .sr-lv { grid-template-columns: 1fr; gap: 7px; padding-left: 16px; border-left: 1px solid #34323b; }
.sr-two .sr-rank .rgrade { font-size: 2.9rem; } .sr-rep { padding: 16px; border-bottom: 1px solid #2a2930; } .sr-rep h3 { margin: 0 0 6px; font: 600 .86rem var(--display); letter-spacing: .14em; text-transform: uppercase; color: #6fb8b0; }
.sr-rep b { display: block; font: 700 1.5rem/1.15 var(--display); letter-spacing: .03em; color: #e9eef2; } .sr-rep p { margin: 4px 0 12px; color: var(--muted); line-height: 1.4; } .sr-rep .meter { margin: 0; }
.so .ophd { grid-template-columns: auto minmax(0, 1fr); } .so .ophd__tags { display: none; } .so .ophd__line { font-size: 1rem; } .so .ophd__oathnote { display: none; }
.so-tiles { grid-column: 1 / -1; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 6px; } .so-tiles div { padding: 9px 11px; background: #0f0e12; border: 1px solid #2a2930; } .so-tiles small { display: block; font: 600 .78rem/1 var(--display); letter-spacing: .12em; text-transform: uppercase; color: var(--muted); }
.so-tiles b { display: block; margin-top: 5px; font: 700 1.75rem/1 var(--display); color: #e9eef2; } .so-tiles .cp { border-color: #f2d54166; background: #f2d54112; } .so-tiles .cp b, .so .cp { color: #f2d541; }
.so-star .ophd { position: relative; overflow: hidden; } .so-star .ophd > .face { width: 128px; height: 128px; } .so-star.is-s .ophd { background: linear-gradient(115deg, #f2d54130, #f2d54100 62%); border-left: 3px solid #f2d541; }
.so-pic { position: relative; } .so-pic .face { width: 128px; height: 128px; } .so-pic .rgrade { position: absolute; left: -2px; bottom: -6px; width: auto; padding: 1px 9px 3px; background: #0b0a0e; font-size: 2.5rem; line-height: 1; } .so-pic.is-s .rgrade { background: #f2d541; color: #0b0a0e; }
.so-cp { margin: 8px 0 0; font: 700 2.7rem/1 var(--display); color: #f2d541; font-variant-numeric: tabular-nums; } .so-cp small { display: block; margin-bottom: 3px; font: 600 .78rem/1 var(--display); letter-spacing: .14em; text-transform: uppercase; color: #cfc58a; }
.so-lv { display: flex; align-items: center; gap: 10px; margin-top: 9px; font: 600 .95rem/1 var(--display); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); } .so-lv b { color: #e9eef2; font-size: 1.2rem; } .so-lv i { flex: 1; height: 4px; background: linear-gradient(90deg, #6fb8b0 var(--w), #2a2930 0); }
.so-one { margin: 8px 0 0; display: flex; align-items: baseline; gap: 14px; font: 600 1.2rem/1 var(--display); color: #cfd6dc; white-space: nowrap; } .so-one .rgrade { width: auto; font-size: 1.9rem; line-height: 1; } .so-one b { font-weight: 700; } .so-two .ophd__cond > :nth-child(n+3) { display: none; }
.so-bare .ophd { grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; } .so-bare .ophd > .rgrade { width: auto; font-size: 3.6rem; line-height: 1; padding-right: 4px; } .so-bare .ophd__side { display: none; } .so-ok { margin: 6px 0 0; color: #6fb8b0; }
.so-r1 .rx-who--graded, .so-r3 .rx-who--graded, .so-r4 .rx-who--graded { grid-template-columns: 1fr; } .so-r3 .rx-row, .so-r4 .rx-row { min-height: 0; padding: 9px 14px; grid-template-areas: 'f n s'; grid-template-columns: 48px minmax(0, 1fr) auto; } .so-r3 :is(.rx-gs, .rx-stats), .so-r4 :is(.rx-gs, .rx-stats) { display: none !important; }
.so-r4 .rx-row { grid-template-areas: 'f n g'; } .so-r4 .rx-stcell { display: none; } .so-r4 .rx-row > .rgrade { grid-area: g; width: auto; font-size: 2rem; } .so-r .so-line { display: flex; align-items: baseline; gap: 9px; margin-top: 3px; font: 600 1rem/1.1 var(--display); color: #cfd6dc; white-space: nowrap; } .so-r .so-line .rgrade { width: auto; font-size: 1.2rem; }
.so-r1 .rx-row > .so-pic { grid-area: f; align-self: start; } .so-r1 .so-pic .face { width: 48px; height: 48px; } .so-r1 .so-pic .rgrade { font-size: 1.15rem; padding: 0 5px 1px; bottom: -4px; }
.sm-hero { position: absolute; z-index: 1; left: 50%; top: 18px; width: 350px; height: 520px; margin-left: -186px; animation: sm-face .5s .1s both; } .sm-hero > svg { display: block; width: 100%; height: 100%; overflow: visible; }
.sm--full .sm-big { z-index: 0; left: 0; right: 0; width: auto; top: -2px; padding: 60px 0; font-size: 640px; line-height: 420px; -webkit-text-stroke: 0; } .sm--full .sm-new { color: #0000; background: linear-gradient(#d2b02a, #7a6212); -webkit-background-clip: text; background-clip: text; } .sm--full .sm-old { color: #2f5552; } .sm--full .sm-rays { top: 33%; }
.sm--full .sm-txt { z-index: 2; top: 520px; padding: 22px 20px calc(18px + env(safe-area-inset-bottom)); background: linear-gradient(#07060a00, #07060a 34px); } .sm--full .sm-txt h2 { font-size: 2.1rem } .sm--full .sm-cp { margin-top: 10px } .sm--full .sm-cp b { font-size: 3.7rem } .sm--full .sm-say { display: none }
.sm--full .hx-holo { animation: hx 1s 1.5s both; } @keyframes hx { 0%, 30% { opacity: 0 } 40% { opacity: 1 } 55% { opacity: .3 } 70%, 100% { opacity: 1 } }
.sm-fig svg { position: absolute; left: calc(50% - 150px); top: -6px; width: 300px; height: 525px; overflow: visible; } .sm-fig :is(.rb, .sf, .pf-blanket, .pf-shadow, .pf-face-shut) { display: none; }
@media (orientation: landscape) and (max-height: 500px) { .sm--full .sm-hero { left: 27%; top: 8px; width: 252px; height: 374px; margin-left: -134px } .sm--full .sm-big { left: 0; right: 46%; top: -30px; font-size: 470px; line-height: 320px } .sm--full .sm-txt { top: 0; background: none } }

.sv .rd-hud, .sv .rd-ctl button { display: none; } .sv .rd-stage::after { height: 0 !important; }
.sv-top { position: absolute; z-index: 6; inset: 0 0 auto; height: 53%; min-height: 292px; font-family: var(--display); }
.sv-half { position: absolute; inset: 0; background: linear-gradient(160deg, #11474b, #0a1430 75%); clip-path: polygon(0 0, 57% 0, 43% 100%, 0 100%); } .sv-half.is-b { background: linear-gradient(200deg, #5c1730, #1a0c26 75%); clip-path: polygon(57% 0, 100% 0, 100% 100%, 43% 100%); }
.sv-half svg.sv-p, .sv-pic svg { display: block; width: 100%; height: 100%; } .sv-pic { position: absolute; top: 0; left: -8px; width: 206px; height: 206px; -webkit-mask: linear-gradient(#000 76%, #0000); } .is-b .sv-pic { left: auto; right: -8px; }
.sv-t { position: absolute; left: 14px; bottom: 12px; width: 41%; } .is-b .sv-t { left: auto; right: 14px; text-align: right; }
.sv-t span { display: block; font-size: 1.22rem; font-weight: 700; line-height: 1.05; text-transform: uppercase; letter-spacing: .03em; } .sv-t small { display: block; margin-top: 2px; font-size: .84rem; font-weight: 600; color: #c3c9d6; }
.sv-t b { display: block; margin-top: 6px; font-size: 2.45rem; line-height: .95; font-variant-numeric: tabular-nums; color: #f2d541; }
.sv-s { position: absolute; top: 10px; left: 12px; font-size: 2.2rem; font-weight: 700; line-height: 1; color: #f2d541; text-shadow: 0 2px 6px #000; } .is-b .sv-s { left: auto; right: 12px; }
.sv-line { position: absolute; inset: 0; background: #f2d541; clip-path: polygon(56.4% 0, 57.6% 0, 43.6% 100%, 42.4% 100%); }
.sv-vs { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%) skewX(-12deg); padding: 3px 12px; background: #f2d541; color: #0b0a0e; font-size: 1.7rem; font-weight: 700; line-height: 1.1; }
.sv .rd-line { text-align: center; } .sv .rd-line strong { display: block; font: 700 1.25rem/1.2 var(--display); color: #e9eef2; }
@media (orientation: landscape) and (max-height: 500px) { .sv-top { height: 100% } .sv .rd-figs { display: none } .sv-half { clip-path: polygon(0 0, 53% 0, 47% 100%, 0 100%) } .sv-half.is-b { clip-path: polygon(53% 0, 100% 0, 100% 100%, 47% 100%) } .sv-line { clip-path: polygon(52.8% 0, 53.2% 0, 47.2% 100%, 46.8% 100%) } .sv-pic { left: 0; width: 262px; height: 262px } .is-b .sv-pic { right: 0 } .sv-t { left: 250px; bottom: 150px; width: 20% } .is-b .sv-t { right: 250px } .sv-vs { top: 34% } }
`;
const el = `(html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }`;

const patchPage = ({ S, sheet, el }) => {
  el = eval(el); const line = document.querySelector('.ophd__line'); line.textContent = line.textContent.replace(/^\s*(rookie|pro|veteran) /, '');
  document.querySelectorAll('.ophd__tags .famebadge, .ophd__tags .gradetag').forEach((x) => x.remove());
  line.after(el(`<div class="sr-id"><button class="sr-rank"><span class="rgrade rgrade--${S ? 'S' : 'B'}">${S ? 'S' : 'B'}</span><span>${S ? 'S-rank<small>Combat hacker ›</small>' : 'B-rank<small>1 point from A-rank ›</small>'}</span></button>
    ${S ? '<div class="sr-cp"><small>Combat power</small><b>10,240</b></div>' : ''}<div class="sr-lv"><span>Level<b>${S ? 38 : 22}</b></span><i style="--w:${S ? 12 : 60}%"></i></div></div>`));
  if (!sheet) return;
  const step = (g, t, on) => `<span class="${on ? 'on' : ''}"><i class="rgrade rgrade--${g}" style="font-style:normal">${g}</i>${t}</span>`;
  document.body.append(el('<div class="sr-scrim"></div>'), el(`<div class="sr-sheet"><h2>Trigger is B-rank</h2><p>Rank shows how good a runner is right now. It starts from their best stat, and a second strong area adds to it.</p>
    <div class="sr-row"><span>Best stat: Shooting</span><b>16</b></div>
    <div class="sr-row"><span>Second area: Hacking 14</span><b style="color:var(--muted)">+0</b><small>Adds 1 when it is within 1 point of the best stat.</small></div>
    <div class="sr-steps">${step('D', 'under 12')}${step('C', '12-14')}${step('B', '15-16', true)}${step('A', '17-18')}${step('S', '19+')}</div>
    <div class="sr-next"><strong>Two ways to A-rank</strong>Raise Shooting to 17, or raise Hacking to 15.</div></div>`));
};
const SAMPLE = { medic: ['C', 12], muscle: ['S', 38, '10,240'], tech: ['A', 31], driver: ['B', 24], face: ['D', 3] }; // the roster's ranks and levels
const patchRoster = ({ sample, el }) => {
  el = eval(el); document.body.classList.add('sr-r');
  document.querySelectorAll('.rx-row').forEach((row) => { const role = Object.keys(sample).find((k) => new RegExp(`\\b${k}\\b`).test(row.textContent)); if (!role) return; const [g, lv, cp] = sample[role]; const who = row.querySelector('.rx-who');
    who.querySelector('.rgrade')?.replaceWith(el(`<span class="rgrade rgrade--${g}">${g}</span>`)); who.append(el(`<span class="sr-rl">LV <b>${lv}</b>${cp ? ` · <b class="cp">${cp}</b>` : ''}</span>`));
    if (role === 'muscle') { const w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (w.currentNode.data.trim() === '20') w.currentNode.data = '18'; } }); // the roster adds a trait's bonus; the rank reads the stat without it
};
const patchCareer = ({ fame }) => { const tab = document.querySelector('.oppanel__tabs'); const x = document.createElement('div'); x.className = 'sr-fame'; x.innerHTML = `<h3>Name in the city</h3>${fame}`; tab.after(x); };
// The tidied version: one description of what they do, rank and level on one line, reputation in one block on Career
const patchTidy = ({ S, career, el }) => {
  el = eval(el); const line = document.querySelector('.ophd__line'); line.textContent = line.textContent.replace(/^\s*(rookie|pro|veteran) muscle · /, ''); // what they do is in the bar above
  document.querySelectorAll('.ophd__tags .famebadge, .ophd__tags .gradetag').forEach((x) => x.remove());
  const w = document.createTreeWalker(document.querySelector('.oppanel__ph'), NodeFilter.SHOW_TEXT); while (w.nextNode()) w.currentNode.data = w.currentNode.data.replace(/ ?(\/\/ )?Old Town/i, '').replace(/muscle/i, S ? 'Combat hacker' : 'Muscle');
  const g = S ? 'S' : 'B', lv = S ? 38 : 22;
  if (!career) { line.after(el(`<div class="sr-t"><div class="sr-two"><button class="sr-rank"><span class="rgrade rgrade--${g}">${g}</span><span>Rank<small>${S ? 'Why S ›' : '1 point to A ›'}</small></span></button>
    <div class="sr-lv"><span>Level<b>${lv}</b></span><i style="--w:${S ? 12 : 60}%"></i></div></div>${S ? '<div class="sr-cp"><small>Combat power</small><b>10,240</b></div>' : ''}</div>`)); return; }
  line.append(el(`<span class="sr-rl" style="font-size:1rem;margin:4px 0 0"><span class="rgrade rgrade--${g}" style="display:inline;font-size:1.5rem">${g}</span> &nbsp;LV <b>${lv}</b> · <b class="cp">10,240</b></span>`));
  const card = document.querySelector('.pathcard'), col = card.closest('.opcol') ?? card, name = card.querySelector('.pathcard__name').textContent, says = card.querySelector('.infoline .muted').textContent, bar = card.querySelector('.pathbar');
  document.querySelector('.oppanel__tabs').after(el(`<div class="sr-rep"><h3>Known in the city as</h3><b>Respected ${name.toLowerCase()}</b><p>${says}</p>${bar.outerHTML}</div>`));
  const head = [...col.querySelectorAll('*')].find((x) => x.children.length === 0 && /^path$/i.test(x.textContent.trim())); head?.remove(); card.remove(); col.style.paddingTop = '0';
};
// Four layouts to choose from (2026-12-30): 1 star card, 2 tiles, 3 one line, 4 barest. All start from the tidied wording.
const patchOption = ({ n, S, el }) => {
  el = eval(el); const q = (s) => document.querySelector(s), g = S ? 'S' : 'B', lv = S ? 38 : 22, w = S ? 12 : 60, cp = '10,240', line = q('.ophd__line'), face = q('.ophd > .face'), hd = q('.ophd'), G = `<span class="rgrade rgrade--${g}">${g}</span>`;
  document.body.classList.add('so', ['so-star', 'so-tile', 'so-two', 'so-bare'][n - 1], S ? 'is-s' : 'is-n');
  const tw = document.createTreeWalker(q('.oppanel__ph'), NodeFilter.SHOW_TEXT); while (tw.nextNode()) tw.currentNode.data = tw.currentNode.data.replace(/ ?(\/\/ )?Old Town/i, '').replace(/muscle/i, S ? 'Combat hacker' : 'Muscle');
  line.textContent = line.textContent.replace(/^\s*(rookie|pro|veteran) muscle · /, '').replace(/ · Old Town hall/, ' · Old Town');
  if (n === 1) { const p = el(`<div class="so-pic ${S ? 'is-s' : ''}"></div>`); face.replaceWith(p); p.append(face, el(G)); line.after(el(`<div>${S ? `<p class="so-cp"><small>Combat power</small>${cp}</p>` : ''}<div class="so-lv">Level <b>${lv}</b><i style="--w:${w}%"></i></div></div>`)); }
  if (n === 2) q('.ophd__side').before(el(`<div class="so-tiles"><div><small>Rank</small><b>${G.replace('class="', 'style="font-size:inherit;width:auto" class="')}</b></div><div><small>Level</small><b>${lv}</b></div>${S ? `<div class="cp"><small>Power</small><b>${cp}</b></div>` : ''}</div>`));
  if (n === 3) line.after(el(`<p class="so-one">${G}<span>Level <b>${lv}</b></span>${S ? `<b class="cp">${cp}</b>` : ''}</p>`));
  if (n === 4) { hd.append(el(G)); line.textContent = `Level ${lv} · ${line.textContent}`; line.after(el('<p class="so-ok">Free, rested and in good spirits ›</p>')); }
};
const patchOptionRoster = ({ n, sample, el }) => {
  el = eval(el); document.body.classList.add('sr-r', 'so-r', `so-r${n}`);
  document.querySelectorAll('.rx-row').forEach((row) => { const role = Object.keys(sample).find((k) => new RegExp(`\\b${k}\\b`).test(row.textContent)); if (!role) return; const [g, lv, cp] = sample[role], G = `<span class="rgrade rgrade--${g}">${g}</span>`, who = row.querySelector('.rx-who'), sub = row.querySelector('.rx-sub'), job = role === 'muscle' ? 'combat hacker' : role;
    sub.textContent = n > 2 ? job : sub.textContent.replace('muscle', job); const old = who.querySelector('.rgrade'), face = row.querySelector('.face, .rx-face');
    if (n === 1) { old?.remove(); const p = el(`<span class="so-pic ${g === 'S' ? 'is-s' : ''}"></span>`); face.replaceWith(p); p.append(face, el(G)); }
    if (n === 2) old?.replaceWith(el(G));
    if (n < 3) who.append(el(`<span class="sr-rl">LV <b>${lv}</b>${cp ? ` · <b class="cp">${cp}</b>` : ''}</span>`));
    if (n === 3) { old?.remove(); who.append(el(`<span class="so-line">${G}<span>Level ${lv}</span>${cp ? `<b class="cp" style="color:#f2d541">${cp}</b>` : ''}</span>`)); }
    if (n === 4) { old?.remove(); sub.textContent = `${job} · Level ${lv}`; row.append(el(G)); }
    if (role === 'muscle') { const w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (w.currentNode.data.trim() === '20') w.currentNode.data = '18'; } });
};
const patchMoment = async ({ op, el, full }) => { // full: 'drawn' (hero.js) or 'fight' (the body the fights use)
  el = eval(el); const { portrait } = await import('/src/ui/art.js');
  let pic = `<div class="sm-face"><div>${portrait(op, { size: 224 })}</div></div>`;
  if (full === 'drawn') pic = `<div class="sm-hero">${(await import('/docs/mockups/2026-12-29-s-rank/hero.js')).hero(op)}</div>`;
  if (full === 'fight') pic = '<div class="sm-hero sm-fig"></div>';
  document.body.append(el(`<div class="sm ${full ? 'sm--full' : ''}" role="dialog"><div class="sm-rays"></div><div class="sm-big sm-old">A</div><div class="sm-big sm-new">S</div>${pic}
    <div class="sm-txt"><h2>Trigger is <em>S-rank</em></h2><p>Combat hacker · Shooting 18, Hacking 18</p><div class="sm-cp"><small>Combat power</small><b>0</b></div>
      <p class="sm-say">Only S-rank fighters have a combat power, and Trigger's can keep climbing.</p><button class="tx-btn tx-btn--red">Continue</button></div><div class="sm-flash"></div></div>`));
  if (full === 'fight') {
    const [{ RoofFighter }, { figure }, { heldArt }] = await Promise.all([import('/src/ui/roofrig.js'), import('/src/ui/figure.js'), import('/src/ui/roofduel.js')]);
    const box = document.querySelector('.sm-fig'); const f = new RoofFighter(box, figure(op, { id: 'smf', build: 'sd', style: 'cool' }), 'pistol', heldArt('pistol', op)); window.fig = f;
    for (let i = 0; i < 40; i++) f.update(1 / 60, 0.3); f.apply();
  }
  const anims = document.querySelector('.sm').getAnimations({ subtree: true }); anims.forEach((a) => a.pause()); await Promise.all(anims.map((a) => a.ready));
  window.at = (ms) => { // the whole moment at a time, so a still and the film are the same thing
    anims.forEach((a) => { a.currentTime = ms; });
    const k = Math.min(1, Math.max(0, (ms - 2100) / 1100)); document.querySelector('.sm-cp b').textContent = Math.round(10240 * (1 - (1 - k) ** 3)).toLocaleString('en-GB');
    return new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))); // drawn before the picture is taken
  };
};
const patchFace = async ({ o, el }) => {
  el = eval(el); const [{ playRoofDuel }, { portrait }] = await Promise.all([import('/src/ui/roofduel.js'), import('/src/ui/art.js')]);
  playRoofDuel(o); const rd = document.querySelector('.rd'); rd.classList.add('sv'); await new Promise((ok) => setTimeout(ok, 700)); rd.querySelector('[data-rd="pause"]').click(); // once they have settled into their stance
  const half = (i, sub) => `<div class="sv-half ${i ? 'is-b' : ''}"><div class="sv-pic">${portrait(o.ops[i], { size: 206 })}</div><div class="sv-s">S</div><div class="sv-t"><span>${o.names[i]}</span><small>${sub}</small><b>${o.power[i].toLocaleString('en-GB')}</b></div></div>`;
  rd.querySelector('.rd-stage').append(el(`<div class="sv-top">${half(0, 'Your tong')}${half(1, o.tong)}<div class="sv-line"></div><div class="sv-vs">VS</div></div>`));
  rd.querySelector('.rd-line').innerHTML = `<strong>About 4 in 10 to win</strong>${o.names[1]} is stronger, but it's close.`;
  rd.querySelector('.rd-ctl').innerHTML = '<div class="tx-btn tx-btn--red" style="grid-column:1/-1;flex:1;display:flex;align-items:center;justify-content:center;min-height:52px;font-size:1.15rem">Fight</div>';
};

const PORT = 5198, film = process.argv.includes('--film');
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(PORT), '--strictPort', '--bypass-lock'], { cwd: root, stdio: 'ignore', detached: true });
const br = await chromium.launch(); const tall = { width: 390, height: 844 }, land = { width: 844, height: 390 };
try {
  for (let i = 0; i < 60; i++) { try { await fetch(`http://localhost:${PORT}/`); break; } catch { await new Promise((ok) => setTimeout(ok, 250)); } }
  const open = async (g, viewport, page, scale = 2) => {
    const p = await br.newPage({ viewport, deviceScaleFactor: scale }); p.on('pageerror', (e) => console.log('page error', e.message.slice(0, 200)));
    await p.goto(`http://localhost:${PORT}/`);
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, g.s);
    await p.reload(); await p.waitForTimeout(700); await p.addStyleTag({ content: CSS });
    if (page) for (const sel of ['[data-action="nav"][data-id="crew"]', `[data-action="crew-pick"][data-id="${g.op.id}"]`]) { await p.locator(sel).filter({ visible: true }).first().click({ timeout: 8000 }); await p.waitForTimeout(350); }
    return p;
  };
  const snap = async (p, name) => { const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) console.log('sideways scroll', name, over); await p.screenshot({ path: `${here}shots/${name}.png` }); };
  const shot = { // each: [name, how]
    b: async (vp, tag) => { const p = await open(B, vp, true); await p.evaluate(patchPage, { S: false, el }); await p.evaluate(() => scrollTo(0, 0)); await snap(p, `1-b-rank${tag}`); await p.close(); },
    why: async (vp, tag) => { const p = await open(B, vp, true); await p.evaluate(patchPage, { S: false, sheet: true, el }); await snap(p, `1-b-rank-tapped${tag}`); await p.close(); },
    s: async (vp, tag) => { const p = await open(S, vp, true); await p.evaluate(patchPage, { S: true, el }); await p.evaluate(() => scrollTo(0, 0)); await snap(p, `2-s-rank-page${tag}`); await p.close(); },
    roster: async (vp, tag) => { const p = await open(S, vp, false); await p.locator('[data-action="nav"][data-id="crew"]').filter({ visible: true }).first().click(); await p.waitForTimeout(350); await p.evaluate(patchRoster, { sample: SAMPLE, el }); await p.evaluate(() => scrollTo(0, 0)); await snap(p, `5-roster${tag}`); await p.close(); },
    career: async (vp, tag) => { const p = await open(S, vp, true); const fame = '<p class="famebadge"><span class="fame fame--respected">Respected</span> · Veteran</p>'; await p.locator('button', { hasText: 'Career' }).filter({ visible: true }).first().click(); await p.waitForTimeout(350); await p.evaluate(patchPage, { S: true, el }); await p.evaluate(() => { document.querySelector('.sr-id').outerHTML = '<p class="sr-rl" style="font-size:1rem;margin:4px 0 0"><span class="rgrade rgrade--S" style="display:inline;font-size:1.5rem">S</span> &nbsp;LV <b>38</b> · <b class="cp">10,240</b></p>'; }); await p.evaluate(patchCareer, { fame }); await p.evaluate(() => scrollTo(0, 0)); await snap(p, `5-career${tag}`); await p.close(); },
    tidyB: async (vp, tag) => { const p = await open(B, vp, true); await p.evaluate(patchTidy, { S: false, el }); await p.evaluate(() => scrollTo(0, 0)); await snap(p, `6-tidy-b${tag}`); await p.close(); },
    tidyS: async (vp, tag) => { const p = await open(S, vp, true); await p.evaluate(patchTidy, { S: true, el }); await p.evaluate(() => scrollTo(0, 0)); await snap(p, `6-tidy-s${tag}`); await p.close(); },
    tidyCareer: async (vp, tag) => { const p = await open(T, vp, true); await p.locator('button', { hasText: 'Career' }).filter({ visible: true }).first().click(); await p.waitForTimeout(350); await p.evaluate(patchTidy, { S: true, career: true, el }); await p.evaluate(() => scrollTo(0, 0)); await snap(p, `6-tidy-career${tag}`); await p.close(); },
    tidyRoster: async (vp, tag) => { const p = await open(S, vp, false); await p.locator('[data-action="nav"][data-id="crew"]').filter({ visible: true }).first().click(); await p.waitForTimeout(350); await p.evaluate(patchRoster, { sample: SAMPLE, el }); await p.evaluate(() => { for (const row of document.querySelectorAll('.rx-row')) { const w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); while (w.nextNode()) w.currentNode.data = w.currentNode.data.replace(/\bmuscle\b/, 'combat hacker'); } scrollTo(0, 0); }); await snap(p, `6-tidy-roster${tag}`); await p.close(); },
    moment: async (vp, tag) => { const p = await open(S, vp, false); await p.evaluate(patchMoment, { op: S.op, el }); await p.evaluate(() => at(4400)); await snap(p, `2-moment${tag}`); await p.close(); },
    drawn: async (vp, tag) => { const p = await open(S, vp, false); await p.evaluate(patchMoment, { op: S.op, el, full: 'drawn' }); await p.evaluate(() => at(4400)); await snap(p, `4-full-drawn${tag}`); await p.close(); },
    fight: async (vp, tag) => { const p = await open(S, vp, false); await p.evaluate(patchMoment, { op: S.op, el, full: 'fight' }); await p.evaluate(() => at(4400)); await snap(p, `4-full-fight${tag}`); await p.close(); },
    face: async (vp, tag) => { const p = await open(S, vp, false); await p.evaluate(patchFace, { o: face, el }); await p.waitForTimeout(900); await snap(p, `3-face-off${tag}`); await p.close(); },
  };
  const jobs = [...Object.values(shot).map((f) => [f, tall, '']), [shot.moment, land, '-landscape'], [shot.drawn, land, '-landscape'], [shot.face, land, '-landscape'], [shot.s, land, '-landscape'], [shot.roster, land, '-landscape'], [shot.tidyS, land, '-landscape']];
  const pool = [...S.s.crew, ...[77, 78, 79, 80].flatMap((seed) => createNewGame({ seed, startCrew: 'fresh' }).crew)].filter((o, i, all) => all.findIndex((x) => x.handle === o.handle) === i);
  const trig = pool.splice(pool.indexOf(S.op), 1)[0];
  const crew = [[trig, 'S', 38, 'combat hacker', '10,240'], ...[['A', 31], ['B', 24, 'Tired'], ['C', 12], ['B', 22, 'Wounded, 6 days', 1], ['C', 14], ['A', 29], ['D', 3], ['C', 11, 'Low morale'], ['B', 19], ['C', 16, 'On a trip', 1], ['D', 5]].map(([g, lv, warn, out], i) => [pool[i], g, lv, pool[i].role, '', warn, out])].map(([op, g, lv, job, cp, warn, out]) => ({ op, g, lv, job, cp, warn, out }));
  if (process.argv.includes('--variants')) {
    const who = { s: { g: 'S', lv: 38, job: 'Combat hacker', cp: '10,240' }, b: { g: 'B', lv: 22, job: 'Muscle' } };
    const todo = [...HEADS.flatMap(([, id]) => [[S, 's'], [B, 'b']].map(([g, k]) => async () => { const p = await open(g, tall, true); await p.addStyleTag({ content: CSS2 + CSS5 }); await p.evaluate(patchHead2, { k: 'F', op: g.op, who: who[k] }); await p.evaluate(patchHeadV, { id, op: g.op, star: k === 's', ...headArg }); await p.evaluate(() => scrollTo(0, 0)); const a = await p.locator('.ophd').first().boundingBox(); await p.screenshot({ path: `${here}shots/10-head-${id}-${k}.png`, clip: { x: 0, y: a.y, width: 390, height: a.height } }); await p.close(); })),
      ...GRIDS.map(([, id]) => async () => { const p = await open(S, { width: 390, height: 1300 }, false); await p.locator('[data-action="nav"][data-id="crew"]').filter({ visible: true }).first().click(); await p.waitForTimeout(350); await p.addStyleTag({ content: CSS2 + CSS5 }); await p.evaluate(patchGridV, { id, crew, ...headArg }); const a = await p.locator('.rx-body').first().boundingBox(); await p.screenshot({ path: `${here}shots/10-grid-${id}.png`, clip: { x: 0, y: a.y, width: 390, height: a.height } }); await p.close(); })];
    await Promise.all([0, 1, 2].map(async () => { while (todo.length) await todo.shift()(); }));
    const im = (f) => `<img src="data:image/png;base64,${readFileSync(`${here}shots/10-${f}.png`).toString('base64')}" style="width:100%;display:block;margin-bottom:10px">`;
    for (const [list, name, files] of [[HEADS, 'heads', (id) => [`head-${id}-s`, `head-${id}-b`]], [GRIDS, 'grids', (id) => [`grid-${id}`]]]) {
      const p = await br.newPage({ viewport: { width: 3 * 414 + 24, height: 600 }, deviceScaleFactor: 2 });
      await p.setContent(`<body style="margin:0;padding:24px;background:#050608;color:#6fd6cb;font:600 24px system-ui"><div style="display:grid;grid-template-columns:repeat(3,390px);gap:26px 24px">${list.map(([t, id]) => `<div><div style="margin-bottom:10px">${t}</div>${files(id).map(im).join('')}</div>`).join('')}</div>`);
      await p.waitForTimeout(300); await p.screenshot({ path: `${here}sheet-${name}.png`, fullPage: true }); await p.close();
    }
    jobs.length = 0;
  }
  if (process.argv.includes('--pick')) { // the owner's pick, as whole screens: the original poster page, and the original grid with the role on each card
    crew[9].job = 'infiltrator'; // the longest role, so the picture proves it fits
    const who = { s: [S, { g: 'S', lv: 38, job: 'Combat hacker', cp: '10,240' }], b: [B, { g: 'B', lv: 22, job: 'Muscle' }], w: [B, { g: 'B', lv: 22, job: 'Muscle', warn: ['Wounded · back in 6 days', 'Exhausted'] }] };
    const grid = async (vp, tag) => { const p = await open(S, vp, false); await p.locator('[data-action="nav"][data-id="crew"]').filter({ visible: true }).first().click(); await p.waitForTimeout(350); await p.addStyleTag({ content: `${CSS2 + CSS5} .rx-th { display: none !important; }` }); await p.evaluate(patchGridV, { id: 'pick', crew, ...headArg }); await p.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) w.currentNode.data = w.currentNode.data.replace(/^5 on the roster/i, '12 on the roster').replace(/^5 of 5$/, '10 of 12').replace(/^5\/8$/, '12/14').replace(/^¥3,400$/, '¥11,300'); for (const b of document.querySelectorAll('button')) { const n = /^all\s*5$/i.test(b.textContent.trim()) ? 12 : /^ready\s*5$/i.test(b.textContent.trim()) ? 10 : /^away or hurt\s*0$/i.test(b.textContent.trim()) ? 2 : 0; if (n) { const x = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); while (x.nextNode()) x.currentNode.data = x.currentNode.data.replace(/\d+/, n); } } const cut = [...document.querySelectorAll('.vc .tx p')].filter((e) => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect().right > e.closest('.vc').getBoundingClientRect().right - 3; }).map((e) => e.textContent); if (cut.length) throw new Error('does not fit: ' + cut); scrollTo(0, 0); }); await snap(p, `11-pick-roster${tag}`); await p.close(); };
    const page = (k) => async (vp, tag) => { const [g, w] = who[k], p = await open(g, vp, true); await p.addStyleTag({ content: CSS2 }); await p.evaluate(patchHead2, { k: 'F', op: g.op, who: w }); await p.evaluate(() => scrollTo(0, 0)); await snap(p, `11-pick-${k}${tag}`); await p.close(); };
    const todo = [[grid, tall, ''], [page('s'), tall, ''], [page('b'), tall, ''], [page('w'), tall, ''], [grid, land, '-landscape'], [page('s'), land, '-landscape']];
    await Promise.all([0, 1, 2].map(async () => { while (todo.length) { const [f, ...a] = todo.shift(); await f(...a); } })); jobs.length = 0;
    const im = (f) => `<img src="data:image/png;base64,${readFileSync(`${here}shots/11-pick-${f}.png`).toString('base64')}" style="width:100%;display:block">`, fig = (t, f, span) => `<div style="grid-column:span ${span}"><div style="margin-bottom:10px">${t}</div>${im(f)}</div>`;
    const p = await br.newPage({ viewport: { width: 4 * 414 + 24, height: 600 }, deviceScaleFactor: 1.5 });
    await p.setContent(`<body style="margin:0;padding:24px;background:#050608;color:#6fd6cb;font:600 22px system-ui"><div style="display:grid;grid-template-columns:repeat(4,390px);gap:26px 24px">${fig('The roster', 'roster', 1)}${fig('A star', 's', 1)}${fig('Most runners', 'b', 1)}${fig('A runner in trouble', 'w', 1)}${fig('The roster, sideways', 'roster-landscape', 2)}${fig('A star, sideways', 's-landscape', 2)}</div>`);
    await p.waitForTimeout(300); await p.screenshot({ path: `${here}sheet-pick.png`, fullPage: true }); await p.close();
  }
  const set = process.argv.includes('--cards') ? { list: CARDS, css: CSS4, patch: patchCard, name: 'card' } : process.argv.includes('--posters') ? { list: POSTERS, css: CSS3, patch: patchPoster, name: 'poster' } : null;
  if (set) {
    const todo = set.list.flatMap(([, id]) => [[S, 's', { g: 'S', lv: 38, job: 'Combat hacker', cp: '10,240' }], [B, 'b', { g: 'B', lv: 22, job: 'Muscle' }]].map(([g, k, who]) => async () => { const p = await open(g, tall, true); await p.addStyleTag({ content: CSS2 + set.css }); await p.evaluate(patchHead2, { k: 'F', op: g.op, who }); await p.evaluate(set.patch, { id, op: g.op, star: k === 's' }); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(150); const a = await p.locator('.ophd').first().boundingBox(); await p.screenshot({ path: `${here}shots/9-${set.name}-${id}-${k}.png`, clip: { x: 0, y: a.y, width: 390, height: a.height } }); await p.close(); }));
    await Promise.all([0, 1, 2].map(async () => { while (todo.length) await todo.shift()(); }));
    const p = await br.newPage({ viewport: { width: 3 * 414 + 24, height: 600 }, deviceScaleFactor: 2 }); const im = (id, k) => `<img src="data:image/png;base64,${readFileSync(`${here}shots/9-${set.name}-${id}-${k}.png`).toString('base64')}" style="width:100%;display:block;margin-bottom:10px">`;
    await p.setContent(`<body style="margin:0;padding:24px;background:#050608;color:#6fd6cb;font:600 24px system-ui"><div style="display:grid;grid-template-columns:repeat(3,390px);gap:26px 24px">${set.list.map(([t, id]) => `<div><div style="margin-bottom:10px">${t}</div>${im(id, 's')}${im(id, 'b')}</div>`).join('')}</div>`);
    await p.waitForTimeout(300); await p.screenshot({ path: `${here}sheet-${set.name}s.png`, fullPage: true }); await p.close(); jobs.length = 0;
  }
  if (process.argv.includes('--options2')) {
    const whos = { s: { g: 'S', lv: 38, job: 'Combat hacker', cp: '10,240' }, b: { g: 'B', lv: 22, job: 'Muscle' }, w: { g: 'B', lv: 22, job: 'Muscle', warn: ['Wounded · back in 6 days', 'Exhausted'] } };
    const todo = ['E', 'F', 'G', 'H'].flatMap((k) => [...Object.entries(whos).map(([id, who]) => async () => { const g = id === 's' ? S : B, p = await open(g, tall, true); await p.addStyleTag({ content: CSS2 }); await p.evaluate(patchHead2, { k, op: g.op, who }); await p.evaluate(() => scrollTo(0, 0)); const a = await p.locator('.oppanel').first().boundingBox(), z = await p.locator('.oppanel__tabs').first().boundingBox(); await p.screenshot({ path: `${here}shots/8-option-${k}-${id}.png`, clip: { x: 0, y: a.y - 6, width: 390, height: z.y + z.height - a.y + 6 } }); await p.close(); }),
      async () => { const p = await open(S, { width: 390, height: 1300 }, false); await p.locator('[data-action="nav"][data-id="crew"]').filter({ visible: true }).first().click(); await p.waitForTimeout(350); await p.addStyleTag({ content: CSS2 }); await p.evaluate(patchRoster2, { k, crew }); const a = await p.locator('.rx-body').first().boundingBox(); await p.screenshot({ path: `${here}shots/8-option-${k}-roster.png`, clip: { x: 0, y: a.y, width: 390, height: a.height } }); await p.close(); }]);
    await Promise.all([0, 1, 2].map(async () => { while (todo.length) await todo.shift()(); }));
    const src = (k, id) => `data:image/png;base64,${readFileSync(`${here}shots/8-option-${k}-${id}.png`).toString('base64')}`;
    const p = await br.newPage({ viewport: { width: 4 * 414 + 24, height: 600 }, deviceScaleFactor: 1.5 }); const row = (t, id) => `<div style="grid-column:1/-1;color:#8d969f;font-size:17px;margin-top:8px">${t}</div>${['E', 'F', 'G', 'H'].map((k) => `<img src="${src(k, id)}" style="width:100%;display:block">`).join('')}`;
    await p.setContent(`<body style="margin:0;padding:24px;background:#050608;color:#6fd6cb;font:600 24px system-ui"><div style="display:grid;grid-template-columns:repeat(4,390px);gap:14px 24px;align-items:start">${['E · Big letter', 'F · Poster', 'G · Rank first', 'H · Centred card'].map((x) => `<div>${x}</div>`).join('')}${row('A star', 's')}${row('Most runners, nothing wrong', 'b')}${row('A runner in trouble', 'w')}${row('The roster with 12 runners', 'roster')}</div>`);
    await p.waitForTimeout(300); await p.screenshot({ path: `${here}sheet-options-2.png`, fullPage: true }); await p.close(); jobs.length = 0;
  }
  const options = process.argv.includes('--options');
  if (options) {
    jobs.length = 0;
    for (const n of [1, 2, 3, 4]) {
      for (const [g, k] of [[S, 's'], [B, 'b']]) jobs.push([async () => { const p = await open(g, tall, true); await p.evaluate(patchOption, { n, S: k === 's', el }); await p.evaluate(() => scrollTo(0, 0)); const a = await p.locator('.oppanel').first().boundingBox(), z = await p.locator('.oppanel__tabs').first().boundingBox(); await p.screenshot({ path: `${here}shots/7-option-${n}-${k}.png`, clip: { x: 0, y: a.y - 6, width: 390, height: z.y + z.height - a.y + 6 } }); await p.close(); }]);
      jobs.push([async () => { const p = await open(S, tall, false); await p.locator('[data-action="nav"][data-id="crew"]').filter({ visible: true }).first().click(); await p.waitForTimeout(350); await p.evaluate(patchOptionRoster, { n, sample: SAMPLE, el }); const a = await p.locator('.rx-rows').first().boundingBox(); await p.screenshot({ path: `${here}shots/7-option-${n}-roster.png`, clip: { x: 0, y: a.y, width: 390, height: 366 } }); await p.close(); }]);
    }
  }
  await Promise.all([0, 1, 2].map(async () => { while (jobs.length) { const [f, ...a] = jobs.shift(); await f(...a); } }));
  if (film) {
    const dir = mkdtempSync(join(tmpdir(), 'moment-')), FPS = 30, N = 150, frames = Array.from({ length: N }, (_, i) => i);
    await Promise.all([0, 1, 2].map(async () => { const p = await open(S, tall, false); await p.evaluate(patchMoment, { op: S.op, el, full: 'drawn' }); while (frames.length) { const i = frames.shift(); await p.evaluate((t) => at(t), (i * 1000) / FPS); await p.screenshot({ path: join(dir, `${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 90 }); } await p.close(); }));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(dir, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', `${here}moment-full-body.mp4`]); rmSync(dir, { recursive: true });
  }
  const img = (f) => `data:image/png;base64,${readFileSync(`${here}shots/${f}.png`).toString('base64')}`;
  const sheet = async (figs, out) => {
    const p = await br.newPage({ viewport: { width: figs.length * 414 + 24, height: 600 }, deviceScaleFactor: 1.5 });
    await p.setContent(`<body style="margin:0;padding:24px;background:#050608;color:#6fd6cb;font:600 20px system-ui"><div style="display:grid;grid-template-columns:repeat(${figs.length},390px);gap:24px">${figs.map(([t, f]) => `<figure style="margin:0"><figcaption style="margin-bottom:10px">${t}</figcaption><img src="${img(f)}" style="width:100%;display:block"></figure>`).join('')}</div>`);
    await p.waitForTimeout(300); await p.screenshot({ path: `${here}${out}`, fullPage: true }); await p.close();
  };
  if (options) {
    const p = await br.newPage({ viewport: { width: 4 * 414 + 24, height: 600 }, deviceScaleFactor: 1.5 });
    const names = ['A · Star card', 'B · Tiles', 'C · One line', 'D · Barest'], cell = (n, k) => `<img src="${img(`7-option-${n}-${k}`)}" style="width:100%;display:block">`, row = (t, k) => `<div style="grid-column:1/-1;color:#8d969f;font-size:17px;margin-top:8px">${t}</div>${[1, 2, 3, 4].map((n) => cell(n, k)).join('')}`;
    await p.setContent(`<body style="margin:0;padding:24px;background:#050608;color:#6fd6cb;font:600 24px system-ui"><div style="display:grid;grid-template-columns:repeat(4,390px);gap:14px 24px;align-items:start">${names.map((x) => `<div>${x}</div>`).join('')}${row('An S-rank fighter', 's')}${row('Most runners', 'b')}${row('The roster: the same height of screen in each', 'roster')}</div>`);
    await p.waitForTimeout(300); await p.screenshot({ path: `${here}sheet-options.png`, fullPage: true }); await p.close();
  } else if (!process.argv.some((a) => a === '--options2' || a === '--posters' || a === '--cards' || a === '--variants' || a === '--pick')) {
  await sheet([['1 · A B-rank runner', '1-b-rank'], ['Tap the rank to see why', '1-b-rank-tapped'], ['2 · The moment they reach S', '2-moment'], ['Their page afterwards', '2-s-rank-page'], ['3 · Two S-ranks face off', '3-face-off']], 'sheet.png');
  await sheet([['The roster', '5-roster'], ['Most runners: rank and level', '1-b-rank'], ['An S-rank fighter: combat power too', '2-s-rank-page'], ['Career: fame and the rest', '5-career']], 'sheet-runners.png');
  await sheet([['The roster', '6-tidy-roster'], ['Most runners', '6-tidy-b'], ['An S-rank fighter', '6-tidy-s'], ['Career', '6-tidy-career']], 'sheet-tidy.png');
  await sheet([['S-rank page: first version', '2-s-rank-page'], ['S-rank page: tidied', '6-tidy-s'], ['Career: first version', '5-career'], ['Career: tidied', '6-tidy-career']], 'sheet-tidy-compare.png');
  await sheet([['Before: the portrait', '2-moment'], ['A · A full body drawn for it', '4-full-drawn'], ['B · The body the fights use', '4-full-fight']], 'sheet-full-body.png');
  }
} finally { await br.close(); process.kill(-srv.pid); }
