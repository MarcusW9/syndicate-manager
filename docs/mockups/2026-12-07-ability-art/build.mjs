// Builds index.html (static: every drawing inline) for the ability-art mockup, then captures it at 390 and 1440 wide.
// Run: node docs/mockups/2026-12-07-ability-art/build.mjs
// Counter's badge is drawn the way src/ui/skillicons.js draws the other thirteen (same plate, frame and three-band gradients),
// and those thirteen come straight from the game so the new one is seen beside them. Traits are drawn three ways: today's glyph
// (src/ui/icons.js traitGlyph, as ui/crew.js shows it), Drawn (the badges' hand in the trait's colour) and Line (the same shapes
// outlined in one weight, like the game's other glyphs), each in the octagon ui/crew.js and styles.css `.tbadge__oct` draw.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { COUNTER, TRAIT_ART } from './art.js';
import { skillIcon, SKILL_IDS, SKILL_COLOURS } from '../../../src/ui/skillicons.js';
import { traitGlyph } from '../../../src/ui/icons.js';
import { TRAITS } from '../../../src/data/traits.js';
import { EARNED_TRAITS } from '../../../src/data/earnedTraits.js';

const out = new URL('.', import.meta.url).pathname;
const NAVY = '#1b2340', INK = '#0d1016';
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
let uid = 0;

/** The palette and gradient defs for one drawing in colour c (skillicons.js artD's recipe). */
function palette(c) {
  const id = `a${++uid}`;
  const sh = mix(c, NAVY, 0.55), rim = mix(c, '#ffffff', 0.45);
  const steel = '#8c9bb2', steelSh = mix(steel, NAVY, 0.6), steelRim = mix(steel, c, 0.55), steelMid = mix(steel, NAVY, 0.3);
  const g = (n, a, b, d) => `<linearGradient id="${n}-${id}" gradientUnits="userSpaceOnUse" x1="6" y1="0" x2="42" y2="0"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset=".82" stop-color="${b}"/><stop offset=".82" stop-color="${d}"/><stop offset="1" stop-color="${d}"/></linearGradient>`;
  const defs = g('c', sh, c, rim) + g('m', steelSh, steelMid, steelRim) + g('k', mix(INK, c, 0.1), mix(INK, c, 0.2), mix(INK, c, 0.45))
    + `<linearGradient id="bg-${id}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${INK}"/><stop offset=".35" stop-color="${INK}"/><stop offset="1" stop-color="${c}" stop-opacity=".30"/></linearGradient>`;
  return { id, defs, P: { C: `url(#c-${id})`, M: `url(#m-${id})`, K: `url(#k-${id})`, R: rim, B: c } };
}
/** A skill badge exactly as skillIcon frames one (plate, cut corner, glowing rim), with our drawing inside. */
function badge(draw, c, size) {
  const { id, defs, P } = palette(c);
  return `<svg class="skillbadge" viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true" style="--sk:${c}"><defs>${defs}<clipPath id="cp-${id}"><path d="M3 3h33l9 9v33H3z"/></clipPath></defs>`
    + `<g clip-path="url(#cp-${id})"><rect width="48" height="48" fill="url(#bg-${id})"/><g transform="translate(3 3) scale(.875)">${draw(P)}</g></g>`
    + `<path d="M3 3h33l9 9v33H3z" fill="none" stroke="var(--sk)" stroke-width="1.600"/></svg>`;
}
const drawnSvg = (draw, c, px) => { const { defs, P } = palette(c); return `<svg viewBox="0 0 48 48" width="${px}" height="${px}" aria-hidden="true"><defs>${defs}</defs>${draw(P)}</svg>`; };
const lineSvg = (draw, px) => `<svg class="line" viewBox="0 0 48 48" width="${px}" height="${px}" aria-hidden="true">${draw({ C: '#000', M: '#000', K: '#000', R: '#000', B: '#000' })}</svg>`;
const nowSvg = (key) => traitGlyph(key).replace('width="16" height="16"', 'width="22" height="22"');

// The traits, in the order a runner's page groups them: born, then earned for good, then for now (setbacks among them).
const KIND_COLOUR = { born: '#c3cbda', earned: '#5fe0a5', lately: '#ff9a5a', setback: '#ff4a4a' };
const KIND_WORD = { born: 'Born', earned: 'For good', lately: 'Lately', setback: 'Setback' };
const traits = [
  ...Object.entries(TRAITS).map(([id, t]) => ({ id, name: t.name, desc: t.desc, icon: t.icon, kind: 'born' })),
  ...Object.entries(EARNED_TRAITS).filter(([id]) => id !== 'crew_anchor') // Synergy is the Partners row of faces, not a badge
    .map(([id, t]) => ({ id, name: t.name, desc: t.desc.replace(/\{(\w+)\}/g, (_, w) => ({ partner: 'a partner', district: 'a district', client: 'a client' }[w] ?? w)), icon: t.icon, kind: t.setback ? 'setback' : t.kind === 'temporary' ? 'lately' : 'earned' })),
];
const missing = traits.filter((t) => !TRAIT_ART[t.id]).map((t) => t.id);
if (missing.length) { console.error('no drawing for', missing.join(', ')); process.exit(1); }
const shared = {}; for (const t of traits) (shared[t.icon] ??= []).push(t.name);

const oct = (t, inner, label) => `<figure class="oct-fig"><span class="oct" style="--c:${KIND_COLOUR[t.kind]}">${inner}</span><figcaption>${label}</figcaption></figure>`;
const traitCard = (t) => {
  const c = KIND_COLOUR[t.kind], art = TRAIT_ART[t.id];
  const twins = shared[t.icon].filter((n) => n !== t.name);
  return `<li class="trait" data-trait="${t.id}">
    <div class="trait__head"><strong>${esc(t.name)}</strong><span class="kind" style="--c:${c}">${KIND_WORD[t.kind]}</span></div>
    <p class="desc">${esc(t.desc)}</p>
    <div class="octs">${oct(t, nowSvg(t.icon), `Now${twins.length ? ` <em>shared with ${esc(twins.join(', '))}</em>` : ''}`)}${oct(t, drawnSvg(art.draw, c, 36), 'Drawn')}${oct(t, lineSvg(art.draw, 32), 'Line')}</div>
    <p class="why">${esc(art.why)}</p>
    <label class="redo"><input type="checkbox" data-redo="${esc(t.name)}"> Draw this one again</label>
  </li>`;
};
// A runner's shelf (ui/crew.js traitBadges: three across, name and the sub line under each) in each style, at the real size.
const SHELF = ['riding_high', 'steady_under_fire', 'shaky', 'clinic_hands', 'hothead', 'curious'].map((id) => traits.find((t) => t.id === id));
const shelf = (style) => `<ul class="tbadges">${SHELF.map((t) => {
  const c = KIND_COLOUR[t.kind], art = TRAIT_ART[t.id];
  const inner = style === 'now' ? nowSvg(t.icon) : style === 'drawn' ? drawnSvg(art.draw, c, 36) : lineSvg(art.draw, 32);
  return `<li><span class="tbadge"><span class="oct" style="--c:${c}">${inner}</span>${t.kind === 'lately' || t.kind === 'setback' ? '<span class="gauge"><i></i><i></i><i></i></span>' : ''}<span class="tname">${esc(t.name)}</span><span class="tsub">${KIND_WORD[t.kind] === 'Setback' ? 'Lately' : KIND_WORD[t.kind]}</span></span></li>`;
}).join('')}</ul>`;

const move = SKILL_COLOURS.move;
const counterCard = (o) => `<li class="opt">
  <header><strong>${esc(o.name)}</strong></header>
  <div class="sizes">${badge(o.draw, move, 56)}${badge(o.draw, move, 48)}${badge(o.draw, move, 32)}</div>
  <p>${esc(o.note)}</p>
  <div class="family">${SKILL_IDS.filter((id) => SKILL_COLOURS.move && ['ricochet', 'throughAndThrough', 'pinningShot'].includes(id)).map((id) => skillIcon(id, 40)).join('')}${badge(o.draw, move, 40)}<span class="muted">with the other moves</span></div>
  <label class="pick"><input type="radio" name="counter" value="${esc(o.name)}"> Pick this</label>
</li>`;

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ability art: Counter and the traits</title>
<style>
  :root { --bg:#0b0d12; --panel:#12151b; --line:#2a303b; --text:#e6e9ef; --muted:#8a93a6; --accent:#3de8d8; --warn:#f2d541; --tap:44px; }
  * { box-sizing: border-box; } body { margin:0; background:var(--bg); color:var(--text); font:15px/1.45 Inter, system-ui, sans-serif; padding: 16px max(12px, env(safe-area-inset-right)) 120px max(12px, env(safe-area-inset-left)); }
  h1, h2, .kind, figcaption, .tname, .tsub, header strong, .trait__head strong { font-family: Rajdhani, 'Arial Narrow', sans-serif; letter-spacing: .06em; }
  h1 { font-size: 1.5rem; text-transform: uppercase; margin: 0 0 6px; } h2 { font-size: 1.1rem; text-transform: uppercase; color: var(--accent); letter-spacing: .14em; margin: 28px 0 8px; }
  p { margin: 6px 0; } .muted { color: var(--muted); font-size: .85rem; } .lede { color: var(--muted); max-width: 70ch; }
  .wrap { max-width: 1200px; margin: 0 auto; }
  .panel { background: var(--panel); border: 1px solid var(--line); padding: 12px; clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%); }
  ul { list-style: none; padding: 0; margin: 0; }
  .opts { display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); }
  .opt { background: var(--panel); border: 1px solid var(--line); padding: 12px; }
  .opt header strong { font-size: 1.05rem; text-transform: uppercase; }
  .sizes, .family { display: flex; align-items: center; gap: 10px; margin: 8px 0; flex-wrap: wrap; } .family { gap: 6px; }
  .skillbadge { display: block; filter: drop-shadow(0 0 3px color-mix(in srgb, var(--sk) 35%, transparent)); }
  .pick, .redo { display: flex; align-items: center; gap: 8px; min-height: var(--tap); cursor: pointer; } .pick input, .redo input { width: 20px; height: 20px; accent-color: var(--accent); }
  .now-plate { display: flex; align-items: center; gap: 10px; }
  .styles { display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); }
  .styles > li { background: var(--panel); border: 1px solid var(--line); padding: 12px; }
  .tbadges { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px 6px; margin: 8px 0; }
  .tbadge { display: grid; justify-items: center; gap: 4px; }
  .oct { --c: #5fe0a5; width: 52px; height: 52px; display: grid; place-items: center; color: var(--c); background: color-mix(in srgb, var(--c) 13%, var(--panel)); position: relative; clip-path: polygon(25% 0, 75% 0, 100% 25%, 100% 75%, 75% 100%, 25% 100%, 0 75%, 0 25%); }
  .oct::before { content: ""; position: absolute; inset: 0; background: var(--c); clip-path: polygon(25% 0, 75% 0, 100% 25%, 100% 75%, 75% 100%, 25% 100%, 0 75%, 0 25%, 0 25%, 2px calc(25% + 1px), 2px calc(75% - 1px), calc(25% + 1px) calc(100% - 2px), calc(75% - 1px) calc(100% - 2px), calc(100% - 2px) calc(75% - 1px), calc(100% - 2px) calc(25% + 1px), calc(75% - 1px) 2px, calc(25% + 1px) 2px, 2px calc(25% + 1px)); }
  .oct > svg { position: relative; } .oct .icon { width: 22px; height: 22px; }
  .line * { fill: none !important; stroke: var(--c) !important; stroke-width: 2.2px !important; stroke-linejoin: round; stroke-linecap: round; } .line text { fill: var(--c) !important; stroke: none !important; }
  .gauge { display: flex; gap: 2px; width: 46px; height: 5px; } .gauge i { flex: 1; background: var(--c, #ff9a5a); }
  .tname { font-weight: 700; font-size: .72rem; text-transform: uppercase; text-align: center; line-height: 1.1; } .tsub { font-weight: 600; font-size: .64rem; text-transform: uppercase; color: var(--muted); }
  .traits { display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); }
  .trait { background: var(--panel); border: 1px solid var(--line); padding: 12px; }
  .trait__head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; } .trait__head strong { font-size: 1.05rem; text-transform: uppercase; }
  .kind { color: var(--c); font-size: .75rem; text-transform: uppercase; letter-spacing: .12em; }
  .desc { color: var(--muted); font-size: .85rem; } .why { font-size: .85rem; }
  .octs { display: flex; align-items: flex-start; gap: 14px; margin: 8px 0 2px; } .oct-fig { margin: 0; display: grid; justify-items: center; gap: 4px; } .oct-fig figcaption { font-size: .72rem; text-transform: uppercase; color: var(--muted); text-align: center; max-width: 90px; } .oct-fig em { display: block; font-style: normal; text-transform: none; letter-spacing: 0; color: var(--warn); font-family: Inter, system-ui, sans-serif; font-size: .68rem; }
  .bar { position: fixed; left: 0; right: 0; bottom: 0; background: #0d1016ee; border-top: 1px solid var(--line); padding: 8px max(12px, env(safe-area-inset-left)) calc(8px + env(safe-area-inset-bottom)); display: flex; gap: 10px; align-items: center; }
  .bar pre { flex: 1; margin: 0; font: 12px/1.3 ui-monospace, monospace; color: var(--muted); white-space: pre-wrap; max-height: 64px; overflow: auto; }
  .bar button { min-height: var(--tap); padding: 0 16px; background: var(--accent); color: #071012; border: 0; font: 700 .9rem Rajdhani, sans-serif; letter-spacing: .1em; text-transform: uppercase; clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%); cursor: pointer; }
</style></head><body><div class="wrap">
<h1>Ability art</h1>
<p class="lede">Mockup only, nothing in the game changes until you pick. <strong>Counter</strong> is the one skill with no badge: it shows an empty plate on the Skills tab today. The <strong>traits</strong> have no pictures of their own: they borrow small stat and gear glyphs, and twelve of them share one with another trait. Pick a Counter, pick a style for the traits, and tick any trait whose picture should be drawn again. Then Copy picks.</p>

<h2>Counter</h2>
<div class="panel now-plate">${skillIcon('counter', 56)}<span class="muted">Today: the empty plate (src/ui/skillicons.js has no drawing for it). Shown at 56 (the slot), 48 (the list) and 32 (the runner's skills line) below.</span></div>
<ul class="opts" style="margin-top:12px">${COUNTER.map(counterCard).join('')}</ul>

<h2>Traits: the style</h2>
<p class="muted">A runner's shelf ("What they've become") at its real size, three ways. Colour is the trait's kind, as today: green for good, orange lately, red a setback, grey born.</p>
<ul class="styles">
  <li><strong>Now</strong> · the borrowed glyphs${shelf('now')}<label class="pick"><input type="radio" name="style" value="Now (keep the glyphs)"> Keep these</label></li>
  <li><strong>Drawn</strong> · the skill badges' hand: flat planes, a shadow band and a lit rim${shelf('drawn')}<label class="pick"><input type="radio" name="style" value="Drawn"> Pick this</label></li>
  <li><strong>Line</strong> · the same pictures outlined in one weight, like the game's other glyphs${shelf('line')}<label class="pick"><input type="radio" name="style" value="Line"> Pick this</label></li>
</ul>

<h2>Traits: every picture</h2>
<p class="muted">${traits.length} traits (Synergy is left out: partners keep their row of faces). Each one with today's glyph, then the new picture drawn and as a line.</p>
<ul class="traits">${traits.map(traitCard).join('')}</ul>
</div>
<div class="bar"><pre id="picks">Nothing picked yet.</pre><button id="copy">Copy picks</button></div>
<script>
  const KEY = 'ability-art-picks';
  const st = JSON.parse(localStorage.getItem(KEY) || '{}');
  const read = () => {
    const counter = document.querySelector('input[name=counter]:checked')?.value, style = document.querySelector('input[name=style]:checked')?.value;
    const redo = [...document.querySelectorAll('[data-redo]:checked')].map((i) => i.dataset.redo);
    localStorage.setItem(KEY, JSON.stringify({ counter, style, redo }));
    const lines = [counter && 'Counter: ' + counter, style && 'Traits: ' + style, redo.length && 'Draw again: ' + redo.join(', ')].filter(Boolean);
    document.getElementById('picks').textContent = lines.join('\\n') || 'Nothing picked yet.';
  };
  for (const i of document.querySelectorAll('input[name=counter]')) i.checked = i.value === st.counter;
  for (const i of document.querySelectorAll('input[name=style]')) i.checked = i.value === st.style;
  for (const i of document.querySelectorAll('[data-redo]')) i.checked = (st.redo || []).includes(i.dataset.redo);
  document.addEventListener('change', read); read();
  document.getElementById('copy').addEventListener('click', async () => { const t = document.getElementById('picks').textContent; try { await navigator.clipboard.writeText(t); } catch (e) { const r = document.createRange(); r.selectNode(document.getElementById('picks')); getSelection().removeAllRanges(); getSelection().addRange(r); } document.getElementById('copy').textContent = 'Copied'; setTimeout(() => (document.getElementById('copy').textContent = 'Copy picks'), 1200); });
</script>
</body></html>
`;
writeFileSync(`${out}index.html`, html);
console.log(`index.html: ${traits.length} traits, ${COUNTER.length} Counter looks`);

const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch();
try {
  for (const [name, width] of [['phone', 390], ['desktop', 1440]]) {
    const p = await b.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: name === 'phone' ? 2 : 1 });
    const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(`file://${out}index.html`);
    await p.screenshot({ path: `${out}${name}.png`, fullPage: true });
    const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (errs.length || over > 0) console.error(name, { errs, over });
  }
} finally { await b.close(); }
