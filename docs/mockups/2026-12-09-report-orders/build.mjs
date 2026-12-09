// Builds index.html for the "what the orders did" report mockup, then captures it at 390 and 1440 wide.
// Run: node docs/mockups/2026-12-09-report-orders/build.mjs
// The look (tokens, panels, cards, the standout's star) is lifted from the agreed report, docs/mockups/2026-11-29-report-polished.html,
// on the same job (Still Connected: a hack, Static working, three covering). The fight's orders and rounds are made up for the mockup.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const here = new URL('.', import.meta.url).pathname;
const base = readFileSync(new URL('../2026-11-29-report-polished.html', import.meta.url), 'utf8');
const style = base.slice(base.indexOf('<style>') + 7, base.indexOf('</style>'));
const star = base.match(/<span class="hero__crest"><svg[\s\S]*?<\/svg><\/span>/)[0];

// ---- The orders' look: one colour and one glyph per duty --------------------------------------------------------------
const DUTY = {
  work: { word: 'Work the hack', c: '#3de8d8', d: '<rect x="5" y="8" width="38" height="26" rx="1"/><path d="M12 17l6 5-6 5M22 28h10M16 40h16"/>' },
  protect: { word: 'Protect', c: '#6fb4ff', d: '<path d="M24 4l16 6v12c0 11-7 18-16 22C15 40 8 33 8 22V10z"/>' },
  attack: { word: 'Attack', c: '#ff5a6e', d: '<circle cx="24" cy="24" r="14"/><path d="M24 4v10M24 34v10M4 24h10M34 24h10"/><circle cx="24" cy="24" r="2.5"/>' },
  support: { word: 'Support', c: '#5ee08a', d: '<path d="M18 6h12v12h12v12H30v12H18V30H6V18h12z"/>' },
};
const glyph = (k, px = 16) => `<svg class="og" width="${px}" height="${px}" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="${DUTY[k].c}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${DUTY[k].d}</svg>`;
const order = (k, on = '') => `<span class="ord" style="--c:${DUTY[k].c}">${glyph(k)}<b>${DUTY[k].word}${on ? ` · ${on}` : ''}</b></span>`;
const VERDICT = { paid: ['Paid off', 'var(--green)'], cost: ['Cost us', 'var(--amber)'], quiet: ['Not needed', 'var(--muted)'] };
const verdict = (v) => `<span class="vd" style="--c:${VERDICT[v][1]}">${VERDICT[v][0]}</span>`;
const yours = (r) => `<span class="you">Your call · R${r}</span>`;

// ---- The fight, as the mockup tells it ---------------------------------------------------------------------------------
// Rounds 1-4 the hack (Static works, done in round 4 of a 7-round deadline), 5-6 the way out. Joss's orders at the start; the
// player changed two between rounds. Every "what it did" line is the kind core/fight.js already logs (shots taken for someone,
// heals, kills, the work's progress, the alarm), counted per order.
const people = [
  { id: 'stitch', h: 'Stitch', place: 'Medic', z: 'S', star: true, word: 'Sharp',
    orders: [['protect', 1, 2, 'Static'], ['support', 3, 6]],
    did: [
      { k: 'protect', on: 'Static', r: '1–2', v: 'paid', t: 'Took 11 meant for Static.' },
      { k: 'support', r: '3–6', v: 'paid', you: 3, t: 'Patched Jax twice, 14 back. Jax was one hit from down in round 3 and stayed up to the end.' },
    ] },
  { id: 'jax', h: 'Jax', place: 'Muscle', z: 'J', word: 'Sharp',
    orders: [['protect', 1, 6, 'Static']],
    did: [{ k: 'protect', on: 'Static', r: '1–6', v: 'paid', t: 'Took 24 meant for Static. Without it Static goes down in round 3, before the hack is done.' }] },
  { id: 'static', h: 'Static', place: 'Tech', z: 'S', word: 'Sharp',
    orders: [['work', 1, 4], ['attack', 5, 6]],
    did: [{ k: 'work', r: '1–4', v: 'paid', t: 'Hack done in round 4 of 7. Never lost a round of work to a hit.' }] },
  { id: 'wheels', h: 'Wheels', place: 'Driver', z: 'W', word: 'Sharp',
    orders: [['protect', 1, 3, 'Static'], ['attack', 4, 6]],
    did: [
      { k: 'protect', on: 'Static', r: '1–3', v: 'cost', t: 'Took 12 meant for Static, but nobody shot the radio man: the alarm got through in round 2 and brought two more.' },
      { k: 'attack', r: '4–6', v: 'paid', you: 4, t: 'Put down the man at the door. The last guard ran in round 5; the way out took two rounds.' },
    ] },
];
const ROUNDS = 6;
const whatIf = { who: 'Jax', instead: 'attack', line: 'Had Jax gone after the guards instead of covering Static:', rows: [['As ordered', 94, 6], ['Jax attacking', 88, 38]] };

const face = (p, z = 34, gold = false) => `<i class="face ${gold ? 'face--gold' : ''}" style="--z:${z}px">${p.z}</i>`;
const card = (p, extra = '') => `<article class="card card--sharp">
      <header>${face(p)}<div class="card__id"><strong>${p.h}</strong><span class="place">${p.place}</span></div><span class="w w--sharp">${p.word}</span></header>
      ${extra}</article>`;
const heroShell = (p, inner) => `<section class="hero">${star}
    <div class="hero__who">${face(p, 64, true)}<div><span class="eyebrow eyebrow--gold">★ Standout</span><h3 class="hero__name">${p.h}</h3><span class="place">${p.place}</span></div></div>
    ${inner}</section>`;
const top = (tabs, sel = 0) => `<header class="top"><div><p class="kick">Report · Day 267</p><h2 class="job">Still Connected</h2></div><span class="stamp">✓ Done · ¥9,550</span></header>
  <nav class="tabs" style="grid-template-columns:repeat(${tabs.length},1fr)" role="tablist">${tabs.map(([t, n], i) => `<button role="tab" aria-selected="${i === sel ? 'true' : 'false'}">${t} <span>${n}</span></button>`).join('')}</nav>`;
const below = `<section class="below"><h4 class="head">How it went</h4><dl class="ruled"><div><dt>How the fight ended</dt><dd>With the hack finished, the crew broke off and got out.</dd></div></dl><p class="note">Then What it came to, the days out and the full log, as now.</p></section>`;
const [stitch, ...rest] = people;

const whatIfBlock = () => {
  const bar = (label, a, b, now) => `<div class="wi__row ${now ? 'is-now' : ''}"><span class="wi__lab">${label}</span>
      <span class="wi__bar"><i style="--p:${a}%;--c:var(--green)"></i></span><span class="wi__n">${a}%</span>
      <span class="wi__bar"><i style="--p:${b}%;--c:var(--red)"></i></span><span class="wi__n">${b}%</span></div>`;
  return `<div class="wi"><p class="wi__line"><b>Joss:</b> ${whatIf.line}</p>
    <div class="wi__head"><span></span><span>Hack done</span><span></span><span>Static down</span><span></span></div>
    ${whatIf.rows.map(([l, a, b], i) => bar(l, a, b, i === 0)).join('')}
    <p class="note">The same fight replayed 200 times each way.</p></div>`;
};

// ---- A: a "What the orders did" section under the cards ----------------------------------------------------------------
const rowA = (p, d) => `<div class="oa"><div class="oa__top">${face(p, 26)}<strong>${p.h}</strong>${order(d.k, d.on)}<span class="oa__r">R${d.r}</span></div>
      <p class="oa__t">${d.t}</p><div class="oa__tags">${verdict(d.v)}${d.you ? yours(d.you) : '<span class="joss">Joss\'s pick</span>'}</div></div>`;
const optionA = `${top([['The crew', 4], ['The numbers', 7]])}
  ${heroShell(stitch, `<p class="hero__line">Took 11 meant for Static, then patched Jax twice when you switched them to support. Jax stayed up.</p><ul class="grew" style="margin-bottom:14px"><li>A veteran now</li></ul>`)}
  <div class="cards">${rest.map((p) => card(p, `<p class="card__line">${p.did[0].t.split('. ')[0].replace(/\.$/, '')}.</p>`)).join('')}</div>
  <h4 class="head">What the orders did <span>6 rounds</span></h4>
  <div class="oas">${people.flatMap((p) => p.did.map((d) => rowA(p, d))).join('')}</div>
  ${whatIfBlock()}
  ${below}`;

// ---- B: each card leads with its orders --------------------------------------------------------------------------------
const stepsB = (p) => `<ol class="ob">${p.did.map((d) => `<li class="ob__step">
      <div class="ob__head">${order(d.k, d.on)}<span class="oa__r">R${d.r}</span></div>
      <p class="ob__t">${d.t}</p><div class="oa__tags">${verdict(d.v)}${d.you ? yours(d.you) : ''}</div></li>`).join('')}</ol>`;
const optionB = `${top([['The crew', 4], ['The numbers', 7]])}
  ${heroShell(stitch, stepsB(stitch) + '<div style="height:14px"></div>')}
  <div class="cards cards--one">${rest.map((p) => card(p, stepsB(p))).join('')}</div>
  ${below}`;

// ---- C: a third page, The orders: who had which order each round, your calls, Joss's what-if ----------------------------
const lane = (p) => {
  const cells = Array.from({ length: ROUNDS }, (_, i) => {
    const r = i + 1, o = p.orders.find(([, a, b]) => r >= a && r <= b), k = o[0];
    const start = o[1] === r, changed = start && p.did.some((d) => d.k === k && d.you === r);
    const mark = p.did.find((d) => d.k === k && start) ;
    return `<span class="ln__c ${changed ? 'is-changed' : ''} ${p.id === 'jax' && r === 3 ? 'is-open' : ''}" style="--c:${DUTY[k].c}">${start ? glyph(k, 14) : ''}${mark && mark.v === 'cost' ? '<em class="ln__dot ln__dot--cost"></em>' : ''}${p.id === 'jax' && r === 3 ? '<em class="ln__dot"></em>' : ''}</span>`;
  }).join('');
  return `<div class="ln">${face(p, 26)}<span class="ln__h">${p.h}</span><div class="ln__cells">${cells}</div></div>`;
};
const calls = people.flatMap((p) => p.did.filter((d) => d.you).map((d) => ({ p, d })));
const optionC = `${top([['Crew', 4], ['Orders', 2], ['Numbers', 7]], 1)}
  <div class="tabs-hint">The orders tab open.</div>
  <div class="lns">
    <div class="ln ln--head"><span></span><span></span><div class="ln__cells">${Array.from({ length: ROUNDS }, (_, i) => `<span>${i + 1}</span>`).join('')}</div></div>
    <div class="ln ln--stage"><span></span><span></span><div class="ln__cells"><span class="st" style="grid-column:span 4">The hack</span><span class="st st--out" style="grid-column:span 2">The way out</span></div></div>
    ${people.map(lane).join('')}
  </div>
  <div class="key">${Object.keys(DUTY).map((k) => order(k)).join('')}<span class="key__x"><i class="kx"></i>You changed it</span></div>
  <div class="pop"><div class="oa__top">${order('protect', 'Static')}<span class="oa__r">Jax · Round 3</span></div>
    <p class="oa__t">Stepped in front of Static twice: took 15. Static kept working (3 of 4 done).</p></div>
  <h4 class="head">Your calls <span>${calls.length}</span></h4>
  <div class="oas">${calls.map(({ p, d }) => rowA(p, d)).join('')}</div>
  <h4 class="head">What if</h4>
  ${whatIfBlock()}`;

const css = `
  .og { flex:none; display:block; }
  .ord { display:inline-flex; align-items:center; gap:5px; padding:2px 7px 2px 5px; border:1px solid color-mix(in srgb, var(--c) 50%, transparent); background:color-mix(in srgb, var(--c) 9%, transparent); color:var(--c); clip-path:polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 0 100%); }
  .ord b { font:700 .64rem var(--display); letter-spacing:.12em; text-transform:uppercase; white-space:nowrap; }
  .vd { font:700 .62rem var(--display); letter-spacing:.14em; text-transform:uppercase; color:var(--c); }
  .vd::before { content:'● '; font-size:.55rem; }
  .you { font:700 .62rem var(--display); letter-spacing:.14em; text-transform:uppercase; color:var(--cyan); border:1px dashed color-mix(in srgb, var(--cyan) 60%, transparent); padding:0 5px; }
  .joss { font:600 .62rem var(--display); letter-spacing:.14em; text-transform:uppercase; color:var(--dim); }
  .oas { display:grid; gap:6px; }
  .oa, .pop { padding:9px 10px; border:1px solid var(--line); background:var(--panel-2); clip-path:polygon(0 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%); }
  .oa__top { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
  .oa__top strong { font:700 .9rem var(--display); letter-spacing:.05em; text-transform:uppercase; }
  .oa__r { margin-left:auto; font:600 .64rem var(--display); letter-spacing:.12em; text-transform:uppercase; color:var(--dim); }
  .oa__t, .ob__t { margin:6px 0 0; font-size:.86rem; line-height:1.45; }
  .oa__tags { display:flex; gap:10px; align-items:center; margin-top:6px; }
  .wi { margin-top:10px; padding:10px; border:1px solid var(--line); background:rgba(0,0,0,.18); }
  .wi__line { margin:0 0 8px; font-size:.86rem; line-height:1.45; } .wi__line b { color:var(--gold); font-family:var(--display); letter-spacing:.06em; }
  .wi__head, .wi__row { display:grid; grid-template-columns:7.2em 1fr 2.6em 1fr 2.6em; gap:6px; align-items:center; }
  .wi__head span { font:700 .58rem var(--display); letter-spacing:.14em; text-transform:uppercase; color:var(--dim); }
  .wi__head span:nth-child(2) { grid-column:2 / 4; } .wi__head span:nth-child(4) { grid-column:4 / 6; } .wi__head span:nth-child(3), .wi__head span:nth-child(5) { display:none; }
  .wi__row { padding:4px 0; } .wi__lab { font:600 .74rem var(--display); letter-spacing:.06em; text-transform:uppercase; color:var(--muted); }
  .wi__row.is-now .wi__lab { color:var(--text); }
  .wi__bar { height:8px; background:var(--line-2); } .wi__bar i { display:block; height:100%; width:var(--p); background:var(--c); opacity:.85; }
  .wi__n { font:700 .78rem var(--display); text-align:right; }
  .cards--one { grid-template-columns:1fr; }
  .ob { list-style:none; margin:10px 0 0; padding:0; display:grid; gap:8px; }
  .ob__step { padding-left:10px; border-left:2px solid var(--line); }
  .ob__head { display:flex; align-items:center; gap:8px; }
  .hero .ob { margin-top:12px; }
  .tabs-hint { display:none; }
  .lns { display:grid; gap:4px; margin-bottom:10px; }
  .ln { display:grid; grid-template-columns:26px 4.6em 1fr; gap:6px; align-items:center; }
  .ln__h { font:700 .76rem var(--display); letter-spacing:.05em; text-transform:uppercase; }
  .ln__cells { display:grid; grid-template-columns:repeat(${ROUNDS}, 1fr); gap:2px; }
  .ln--head .ln__cells span { text-align:center; font:700 .62rem var(--display); color:var(--dim); }
  .st { font:700 .56rem var(--display); letter-spacing:.14em; text-transform:uppercase; color:var(--cyan); border-top:1px solid color-mix(in srgb, var(--cyan) 50%, transparent); padding-top:2px; text-align:center; }
  .st--out { color:var(--amber); border-color:color-mix(in srgb, var(--amber) 50%, transparent); }
  .ln__c { position:relative; height:44px; display:grid; place-items:center; background:color-mix(in srgb, var(--c) 16%, transparent); border-bottom:2px solid color-mix(in srgb, var(--c) 70%, transparent); }
  .ln__c.is-changed { box-shadow:inset 2px 0 0 var(--cyan); }
  .ln__c.is-changed::before { content:''; position:absolute; left:-1px; top:-1px; border:5px solid transparent; border-left-color:var(--cyan); border-top-color:var(--cyan); }
  .ln__c.is-open { outline:2px solid var(--text); outline-offset:-2px; }
  .ln__dot { position:absolute; right:4px; top:4px; width:7px; height:7px; border-radius:50%; background:var(--green); }
  .ln__dot--cost { background:var(--amber); }
  .key { display:flex; flex-wrap:wrap; gap:6px 8px; margin:4px 0 10px; }
  .key__x { display:inline-flex; align-items:center; gap:5px; font:700 .6rem var(--display); letter-spacing:.12em; text-transform:uppercase; color:var(--cyan); }
  .kx { width:10px; height:10px; border-left:2px solid var(--cyan); border-top:2px solid var(--cyan); }
  .pop { border-color:var(--text); }
`;

const col = (tag, sub, body) => `<div class="col"><span class="tag">${tag}</span><p class="sub">${sub}</p><div class="phone">${body}</div></div>`;
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>The report: what the orders did</title>
<meta name="claude:search" content="A phone mockup of a crime crew game's after-job report, three ways side by side, showing what each fighter's order did in the fight. Dark street-terminal panels with order chips, paid off or cost us verdicts, a round-by-round order grid, and a what-if comparison bar.">
<!-- Mockup, 2026-12-09 (owner: "Mock up showing what orders did in the report"; from docs/research/eslabong.md section 9, point 1).
     Built by build.mjs on the agreed report's look and job. Pictures only; nothing in src/. -->
<link href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=Noto+Sans+HK:wght@900&text=%E5%8B%81&display=swap" rel="stylesheet">
<style>${style}${css}
  .tabs button { white-space:nowrap; letter-spacing:.1em; }
  .sub { margin:0 0 8px; color:var(--muted); font-size:.84rem; line-height:1.45; }
</style></head><body>
<h1>The report: what the orders did</h1>
<div class="lead">Eslabong's players love that a fight depends on what they set, and complain most that they can't tell whether it worked. Our rounds already show each order before it plays; this is the afterwards. The same job as the agreed report (Still Connected: Static on the hack, three covering). Joss set the orders; you changed two between rounds (Stitch to support in round 3, Wheels to attack in round 4). Each order gets what it did, counted from the fight's own lines, and a verdict: <b style="color:var(--green)">Paid off</b>, <b style="color:var(--amber)">Cost us</b> (it did its job but something else slipped through), or Not needed. Joss's what-if replays the same fight with one order swapped.
  <ul><li><b>A, a section:</b> The crew page as now, then "What the orders did", one row per order, and the what-if.</li>
  <li><b>B, on the cards:</b> each runner's card leads with their orders in turn, so the order is the story of that person's night.</li>
  <li><b>C, a page of its own:</b> a third tab with who had which order each round (tap a square for that round), your calls, and the what-if.</li></ul></div>
<div class="grid">
  ${col('A · A section', 'Under the cards, before How it went.', optionA)}
  ${col('B · On the cards', 'Each card tells its orders in turn.', optionB)}
  ${col('C · The orders page', 'A third tab: the rounds, your calls, the what-if.', optionC)}
</div>
</body></html>`;
writeFileSync(here + 'index.html', html);
console.log('wrote index.html', html.length);

// Captures: each option at 390 wide (full height), and the whole page at 1440.
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await pg.goto('file://' + here + 'index.html');
await pg.waitForTimeout(400);
await pg.screenshot({ path: here + 'desktop.png', fullPage: true });
await pg.setViewportSize({ width: 390, height: 844 });
const cols = await pg.$$('.col');
for (const [i, c] of cols.entries()) await c.screenshot({ path: here + `phone-${'ABC'[i]}.png` });
await browser.close();
console.log('captured');
