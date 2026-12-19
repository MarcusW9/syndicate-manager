// Builds callcards-hifi.html: options B (faces) and D (on the map) of the call, in high fidelity, from the game's real parts:
// the seed-7 crew's portraits and stats (src/ui/art.js), the stat icons (src/ui/icons.js), the Glass Heights site plan at night
// (src/ui/siteplan.js) and the game's own stylesheet (.jx-panel, .jx-ph, .btn--key). Mockup only.
// Run from the repository root: node docs/mockups/2026-12-19-day-hub/build-hifi.mjs
import { writeFileSync } from 'node:fs';
import { createNewGame } from '../../../src/core/state.js';
import { portrait } from '../../../src/ui/art.js';
import { statGlyph } from '../../../src/ui/icons.js';
import { sitePlanSvg } from '../../../src/ui/siteplan.js';
import { SITES } from '../../../src/data/sites.js';
import { generateRecruit, recruitToOperative } from '../../../src/core/recruits.js';

const s = createNewGame({ seed: 7 });
const by = (h) => s.crew.find((o) => o.handle === h);
const velvet = by('Velvet'), stat = by('Static'), jax = by('Jax');
const P = (op, n) => portrait(op, { size: n });
const ic = (k) => statGlyph(k).replace('width="16" height="16"', 'width="18" height="18"');
const exit = '<svg class="icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/></g></svg>';
const gauge = (n, tone) => `<span class="hg hg--${tone}" role="img" aria-label="${n} in 10">${Array.from({ length: 10 }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span>`;
const plan = sitePlanSvg({ site: SITES.heights, district: 'heights', mood: 'night' });

// --- the shared top: clock and the call's head ---
const top = `
  <header class="hbar"><div class="hclock"><span class="hdot"></span><b>16:05</b><span>Paused</span></div>
    <div class="hspeed"><span class="on">❚❚</span><span>1×</span><span>3×</span><span>Next ⏭</span></div></header>`;
const head = (scene) => `
  <div class="jx-ph"><h3 class="jx-ph__t"><span class="jx-ph__pre">Call-in // </span>Apex Tower, floor 31</h3><span class="jx-ph__r hwhen">Your call</span></div>
  <div class="hhead"><h2>Guards closing on Velvet</h2><p>${scene}</p></div>`;
const tabs = `<nav class="htabs"><span class="on">Today</span><span>City</span><span>Tong</span><span>Roster</span><span>Jobs</span></nav>`;
const scene = 'Velvet\'s in a supply cupboard with the keycard. Two guards, door by door. "Four doors away," she whispers. "Three."';

// --- B: who does it, by face ---
const tile = ({ op, k, kind, n, act, g, tone, word, on }) => `
  <button class="ht ht--${kind} ${on ? 'is-on' : ''}" aria-pressed="${on}">
    <span class="ht__tab"></span>
    <span class="ht__pic">${op ? P(op, 88) : `<span class="ht__exit">${exit}</span>`}<span class="ht__kind">${op ? ic(k) : ''}${kind === 'out' ? 'Walk out' : kind}</span></span>
    <span class="ht__who"><b>${op ? op.handle : 'Everyone'}</b><span class="ht__stat">${n ?? '—'}<small>${op ? k : 'no roll'}</small></span></span>
    <span class="ht__act">${act}</span>
    <span class="ht__odds">${gauge(g, tone)}<span class="ht__word is-${tone}">${word}</span></span>
  </button>`;
const B = `
<section class="hphone" id="hb">
  ${top}
  <div class="hbody jx">
    <section class="jx-panel hcall">
      ${head(scene)}
      <div class="hgrid">
        ${tile({ op: stat, k: 'tech', kind: 'tech', n: stat.stats.tech, act: 'Loops the corridor cameras from the van', g: 8, tone: 'low', word: 'Low risk', on: true })}
        ${tile({ op: velvet, k: 'stealth', kind: 'stealth', n: velvet.stats.stealth, act: 'Waits it out in the dark', g: 5, tone: 'even', word: 'Even' })}
        ${tile({ op: jax, k: 'combat', kind: 'force', n: jax.stats.combat, act: 'Comes over from the Stove Pier', g: 3, tone: 'high', word: 'High' })}
        ${tile({ op: null, kind: 'out', act: 'Velvet leaves the card and walks out', g: 10, tone: 'safe', word: 'Safe' })}
      </div>
      <div class="hpick">
        <div class="hpick__line"><b>Static</b> blinds the corridor from the van. The guards lose her trail.</div>
        <div class="hpick__marks"><span class="hm">No travel</span><span class="hm">If it fails: Velvet's spotted</span></div>
        <button class="btn btn--key hgo">Confirm<span class="btn__arr" aria-hidden="true">›</span></button>
      </div>
    </section>
  </div>
  ${tabs}
</section>`;

// --- D: the map carries it ---
// Map points are in the site plan's 360 x 240 units (SITES.heights: van 52,224; target 310,56), placed as percentages.
const at = (x, y) => `left:${(x / 360) * 100}%;top:${(y / 240) * 100}%`;
const token = (op, x, y, cls = '') => `<span class="tok ${cls}" style="${at(x, y)}">${P(op, 40)}</span>`;
const chip = ({ k, kind, t, who, word, tone, on }) => `
  <button class="hc hc--${kind} ${on ? 'is-on' : ''}" aria-pressed="${on}"><span class="hc__i">${k ? ic(k) : exit}</span><span class="hc__t">${t}<small>${who} · <em class="is-${tone}">${word}</em></small></span></button>`;
const chips = (pick) => [
  { k: 'tech', kind: 'tech', t: 'Loop cameras', who: `Static ${stat.stats.tech}`, word: 'Low', tone: 'low' },
  { k: 'stealth', kind: 'stealth', t: 'Wait it out', who: `Velvet ${velvet.stats.stealth}`, word: 'Even', tone: 'even' },
  { k: 'combat', kind: 'force', t: 'Send Jax', who: '35 min', word: 'High', tone: 'high' },
  { k: null, kind: 'out', t: 'Walk out', who: 'Stage fails', word: 'Safe', tone: 'safe' },
].map((c, i) => chip({ ...c, on: i === pick })).join('');
const overlayTech = `
  <svg class="hov" viewBox="0 0 360 240" aria-hidden="true">
    <g class="cone is-dead"><path d="M268 96 L238 60 L292 52 Z"/><path d="M218 132 L184 104 L236 98 Z"/></g>
    <g class="cam"><rect x="264" y="93" width="8" height="6"/><rect x="214" y="129" width="8" height="6"/></g>
    <path class="link" d="M60 218 C130 200 210 150 266 98"/>
    <path class="guards" d="M180 150 L232 118 L262 92"/>
    <circle class="guard" cx="196" cy="140" r="5"/><circle class="guard" cx="214" cy="129" r="5"/>
  </svg>
  <span class="mtag mtag--teal" style="${at(140, 160)}">Cameras looped</span>
  <span class="mtag mtag--red" style="${at(150, 128)}">Guards</span>`;
const overlayForce = `
  <svg class="hov" viewBox="0 0 360 240" aria-hidden="true">
    <g class="cone"><path d="M268 96 L238 60 L292 52 Z"/><path d="M218 132 L184 104 L236 98 Z"/></g>
    <g class="cam"><rect x="264" y="93" width="8" height="6"/><rect x="214" y="129" width="8" height="6"/></g>
    <path class="route" d="M0 130 C70 132 150 140 220 112 C260 96 286 78 300 64"/>
    <path class="guards" d="M180 150 L232 118 L262 92"/>
    <circle class="guard" cx="196" cy="140" r="5"/><circle class="guard" cx="214" cy="129" r="5"/>
  </svg>
  <span class="mtag mtag--red" style="${at(36, 148)}">From the Stove Pier · 35 min</span>
  <span class="mtag mtag--red" style="${at(150, 128)}">Guards</span>`;
const mapD = (overlay, extra) => `
  <div class="hmap">${plan}${overlay}
    <span class="van" style="${at(52, 224)}">Van</span>
    ${token(velvet, 310, 56, 'tok--her')}${token(stat, 52, 212, 'tok--van')}${extra}
  </div>`;
const D = (id, pick, overlay, extra, line, marks) => `
<section class="hphone" id="${id}">
  ${top}
  <div class="hbody jx">
    <section class="jx-panel hcall">
      ${head('Velvet\'s hiding in a supply cupboard with the keycard. Two guards are checking the corridor door by door. "Four doors away," she whispers. "Three."')}
      ${mapD(overlay, extra)}
      <div class="hchips">${chips(pick)}</div>
      <div class="hpick hpick--d">
        <div class="hpick__who">${P(pick === 2 ? jax : stat, 44)}</div>
        <div><div class="hpick__line">${line}</div><div class="hpick__marks">${marks}</div></div>
      </div>
      <div class="hfoot"><button class="btn btn--key hgo">Confirm<span class="btn__arr" aria-hidden="true">›</span></button></div>
    </section>
  </div>
  ${tabs}
</section>`;
const D1 = D('hd', 0, overlayTech, '', '<b>Static</b> (Tech 16) blinds the corridor from the van.', '<span class="hm">No travel</span><span class="hm">If it fails: Velvet\'s spotted</span>');
const D2 = D('hd2', 2, overlayForce, token(jax, 18, 130, 'tok--run'), '<b>Jax</b> (Combat 15) drives over and goes up to 31.', '<span class="hm">35 min</span><span class="hm">A fight on 31</span><span class="hm">Heat +1</span><span class="hm is-bad">Pier raid one short</span>');

// --- D, revised (owner: no red outline, attention on the info and the choices; B's faces brought into D's chips) ---
const chip2 = ({ op, k, kind, t, stat: n, word, tone, on, note, swap }) => `
  <button class="hc2 hc--${kind} ${on ? 'is-on' : ''}" aria-pressed="${on}">
    <span class="hc2__pic">${op ? P(op, 44) : `<span class="hc2__exit">${exit}</span>`}${swap ? '<span class="hc2__swap" aria-label="Change who">⇄</span>' : ''}</span>
    <span class="hc2__t">${t}<small><span class="hc2__k">${k ? ic(k) : ''}${n ?? note}</span> · <em class="is-${tone}">${word}</em></small></span></button>`;
const chips2 = (pick, force) => [
  { op: stat, k: 'tech', kind: 'tech', t: 'Loop cameras', stat: stat.stats.tech, word: 'Low', tone: 'low' },
  { op: velvet, k: 'stealth', kind: 'stealth', t: 'Wait it out', stat: velvet.stats.stealth, word: 'Even', tone: 'even' },
  { op: jax, k: 'combat', kind: 'force', t: 'Send Jax', stat: jax.stats.combat, word: 'High', tone: 'high' },
  { op: null, k: null, kind: 'out', t: 'Abandon job', note: 'No roll', word: 'Safe', tone: 'safe' },
].map((c, i) => chip2({ ...c, ...(i === 2 && force ? force : {}), on: i === pick })).join('');
const Dr = (id, pick, overlay, extra, line, marks, kind, plain = false, force = null) => `
<section class="hphone" id="${id}">
  ${top}
  <div class="hbody jx">
    <section class="jx-panel hcall hcall--calm">
      ${head('Velvet\'s hiding in a supply cupboard with the keycard. Two guards are checking the corridor door by door. "Four doors away," she whispers. "Three."')}
      ${mapD(overlay, extra)}
      <div class="hchips">${chips2(pick, force)}</div>
      <div class="hsum hsum--${kind} ${plain ? 'hsum--plain' : ''}"><div><div class="hpick__line">${line}</div><div class="hpick__marks">${marks}</div></div>
        <button class="btn btn--key hgo">Confirm<span class="btn__arr" aria-hidden="true">›</span></button></div>
    </section>
  </div>
  ${tabs}
</section>`;
const D3 = Dr('hd3', 0, overlayTech, '', '<b>Static</b> loops the corridor cameras from the van, so Velvet can slip out behind the guards unseen. If it fails, the cameras catch her leaving.', '<span class="hm">Starts now</span>', 'tech');
const D4 = Dr('hd4', 2, overlayForce, token(jax, 18, 130, 'tok--run'), '<b>Jax</b> drives over from the Stove Pier and fights up to floor 31. Velvet has to stay hidden until Jax gets there.', '<span class="hm">35 min</span><span class="hm">Heat +1</span><span class="hm is-bad">Pier raid one short</span>', 'force');

const D5 = Dr('hd5', 2, overlayForce, token(jax, 18, 130, 'tok--run'), '<b>Jax</b> drives over from the Stove Pier and fights up to floor 31. Velvet has to stay hidden until Jax gets there.', '<span class="hm">35 min</span><span class="hm">Heat +1</span><span class="hm is-bad">Pier raid one short</span>', 'force', true);


// --- the swap list: tap a chip's face to change who does it. Three pools, each with its own price ---
const wheels = by('Wheels'), stitch = by('Stitch');
const RISK = { low: 'Low', moderate: 'Moderate', high: 'High', extreme: 'Extreme' };
const row = ({ op, place, n, risk, time, cost, on, bad }) => `
  <button class="sw ${on ? 'is-on' : ''}" aria-pressed="${on}">
    <span class="sw__pic">${P(op, 44)}</span>
    <span class="sw__t">${op.handle}<small>${place}</small></span>
    <span class="sw__n"><span class="hc2__k">${ic('combat')}${n}</span><em class="is-${risk}">${RISK[risk]}</em></span>
    <span class="sw__time">${time}<small class="${bad ? 'is-bad' : ''}">${cost}</small></span>
  </button>`;
const SW = `
<section class="hphone hphone--sheet" id="hsw">
  ${top}
  <div class="hbody jx hdim">
    <section class="jx-panel hcall hcall--calm">
      ${head('Velvet\'s hiding in a supply cupboard with the keycard. Two guards are checking the corridor door by door. "Four doors away," she whispers. "Three."')}
      ${mapD(overlayForce, token(jax, 18, 130, 'tok--run'))}
    </section>
  </div>
  <div class="hsheet jx">
    <div class="hsheet__grip"></div>
    <div class="jx-ph"><h3 class="jx-ph__t"><span class="jx-ph__pre">Send help // </span>Fight up to floor 31</h3><span class="jx-ph__r">Combat roll</span></div>
    <p class="hsheet__lead">Velvet has to stay hidden until help arrives. The longer help takes, the more time the guards have to find her.</p>
    <div class="swg">On the job</div>
    ${row({ op: stat, place: 'The van, outside', n: stat.stats.combat, risk: 'extreme', time: 'Now', cost: 'Cameras unwatched', bad: true })}
    <div class="swg">Free today</div>
    ${row({ op: wheels, place: 'The hideout', n: wheels.stats.combat, risk: 'high', time: '20 min', cost: 'No other cost' , on: true })}
    ${row({ op: stitch, place: 'The hideout', n: stitch.stats.combat, risk: 'extreme', time: '20 min', cost: 'No other cost' })}
    <div class="swg">On other work</div>
    ${row({ op: jax, place: 'The Stove Pier', n: jax.stats.combat, risk: 'moderate', time: '35 min', cost: 'Pier raid short-handed', bad: true })}
    <div class="hsheet__foot"><button class="btn hback">Cancel</button><button class="btn btn--key hgo">Send Wheels<span class="btn__arr" aria-hidden="true">›</span></button></div>
  </div>
</section>`;
const overlayWheels = overlayForce.replace('From the Stove Pier · 35 min', 'From the hideout · 20 min');
const SW2 = Dr('hsw2', 2, overlayWheels, token(wheels, 18, 130, 'tok--run'),
  '<b>Wheels</b> drives over from the hideout and fights up to floor 31. Velvet has to stay hidden until Wheels gets there.',
  '<span class="hm">20 min</span><span class="hm">Heat +1</span><span class="hm">Jax stays at the pier</span>', 'force', true,
  { op: wheels, t: 'Send Wheels', stat: wheels.stats.combat, word: 'High', tone: 'high', swap: true });


// --- the fight version: Send help starts a real fight now (engine 2), Velvet alone until help comes in, travel counted in rounds ---
const SWF = SW.replace('id="hsw"', 'id="hswf"')
  .replace('<span class="jx-ph__pre">Send help // </span>Fight up to floor 31', '<span class="jx-ph__pre">Send help // </span>A fight on floor 31')
  .replace('<span class="jx-ph__r">Combat roll</span>', '<span class="jx-ph__r">Fight</span>')
  .replace('Velvet has to stay hidden until help arrives. The longer help takes, the more time the guards have to find her.', 'The fight starts now. Velvet fights alone until help comes in.')
  .replace(">Now<small class=\"is-bad\">Cameras unwatched", ">Round 1<small class=\"is-bad\">Cameras unwatched")
  .replaceAll('>20 min<', '>Round 2<').replace('>35 min<', '>Round 4<');
const SWF2 = Dr('hswf2', 2, overlayWheels.replace('From the hideout · 20 min', 'From the hideout · round 2'), token(wheels, 18, 130, 'tok--run'),
  'The fight starts now. <b>Velvet</b> holds the cupboard alone for a round, then <b>Wheels</b> comes through the door. Steady: they pull out before anyone dies.',
  '<span class="hm">Wheels in round 2</span><span class="hm">Heat +1</span>', 'force', true,
  { op: wheels, t: 'Send help', stat: wheels.stats.combat, word: 'High', tone: 'high', swap: true });


// --- clean alternatives for the swap sheet (owner: "mockup alternative clean looks") ---
const H = [
  { op: stat, where: 'Van, outside', n: stat.stats.combat, r: 1, risk: 'extreme', cost: 'Cameras unwatched' },
  { op: wheels, where: 'Hideout', n: wheels.stats.combat, r: 2, risk: 'high', cost: null, on: true },
  { op: stitch, where: 'Hideout', n: stitch.stats.combat, r: 2, risk: 'extreme', cost: null },
  { op: jax, where: 'Stove Pier', n: jax.stats.combat, r: 4, risk: 'moderate', cost: 'Pier raid short-handed' },
];
const sheet = (id, body, title = 'Who goes in?') => `
<section class="hphone hphone--sheet" id="${id}">
  ${top}
  <div class="hbody jx hdim">
    <section class="jx-panel hcall hcall--calm">
      ${head('Velvet\'s hiding in a supply cupboard with the keycard. Two guards are checking the corridor door by door. "Four doors away," she whispers. "Three."')}
      ${mapD(overlayForce, '')}
    </section>
  </div>
  <div class="hsheet hsheet--clean jx">
    <div class="hsheet__grip"></div>
    <div class="cl-head"><h3>${title}</h3><p>The fight starts now. Velvet holds alone until help arrives.</p></div>
    ${body}
    <div class="hsheet__foot"><button class="btn hback">Cancel</button><button class="btn btn--key hgo">Send Wheels<span class="btn__arr" aria-hidden="true">›</span></button></div>
  </div>
</section>`;
// A: a timeline of rounds, faces where they come in
const AA = sheet('cla', `
  <div class="tl">
    <div class="tl__cols">${[1, 2, 3, 4].map((r) => `<div class="tl__col"><span class="tl__r">R${r}</span>
      <div class="tl__faces">${H.filter((h) => h.r === r).map((h) => `<button class="tl__f ${h.on ? 'is-on' : ''}" aria-pressed="${!!h.on}">${P(h.op, 48)}<small>${h.op.handle}</small></button>`).join('')}</div></div>`).join('')}</div>
    <div class="tl__alone" style="width:25%"><span>Velvet alone</span></div>
  </div>
  <div class="tl__pick"><span class="tl__pic">${P(wheels, 44)}</span><div><b>Wheels</b> <span class="muted">from the hideout</span>
    <div class="tl__meta"><span class="hc2__k">${ic('combat')}${wheels.stats.combat}</span><em class="is-high">High risk</em><span>No other cost</span></div></div></div>`);
// B: a minimal list, sorted by when they arrive; a cost line only where there is one
const BB = sheet('clb', `<div class="ml">${H.map((h) => `
  <button class="ml__row ${h.on ? 'is-on' : ''}" aria-pressed="${!!h.on}">
    <span class="ml__pic">${P(h.op, 44)}</span>
    <span class="ml__t">${h.op.handle}<small>${h.where}${h.cost ? ` · <b>${h.cost}</b>` : ''}</small></span>
    <span class="ml__risk is-${h.risk}"><i></i>${RISK[h.risk]}</span>
    <span class="ml__r">R${h.r}</span>
  </button>`).join('')}</div>`);
// C: a grid of cards, the face first
const CC = sheet('clc', `<div class="cg">${H.map((h) => `
  <button class="cg__card ${h.on ? 'is-on' : ''}" aria-pressed="${!!h.on}">
    <span class="cg__pic">${P(h.op, 72)}<span class="cg__r">R${h.r}</span></span>
    <span class="cg__t">${h.op.handle}</span>
    <span class="cg__m"><span class="hc2__k">${ic('combat')}${h.n}</span><em class="is-${h.risk}">${RISK[h.risk]}</em></span>
    <span class="cg__c ${h.cost ? 'is-bad' : ''}">${h.cost ?? h.where}</span>
  </button>`).join('')}</div>`);


// --- backup or not (owner: "can he handle it himself?"), and runners from the tong who turn up uncalled ---
// The two passers-by are hired the same way the scratch fight run hired them (seed 7, two muscle recruits), so the faces match its frames.
const s2 = createNewGame({ seed: 7 });
const [lurker, outlet] = [0, 1].map(() => { const op = recruitToOperative(generateRecruit(s2, { role: 'muscle' }), { condition: structuredClone({ ...s2.crew[0].condition, injury: null }), history: structuredClone(s2.crew[0].history) }); s2.crew.push(op); return op; });
const BK_ROWS = [
  { op: stat, where: 'Van, outside', r: 1, w: 'high', cost: 'Leaves the cameras unwatched' },
  { op: wheels, where: 'Hideout', r: 2, w: 'moderate', cost: null },
  { op: stitch, where: 'Hideout', r: 2, w: 'high', cost: null },
  { op: jax, where: 'Stove Pier', r: 4, w: 'moderate', cost: 'Leaves the pier raid short' },
];
const BK = `
<section class="hphone hphone--sheet" id="bk">
  ${top}
  <div class="hbody jx hdim">
    <section class="jx-panel hcall hcall--calm">
      ${head('Velvet\'s hiding in a supply cupboard with the keycard. Two guards are checking the corridor door by door. "Four doors away," she whispers. "Three."')}
      ${mapD(overlayForce, '')}
    </section>
  </div>
  <div class="hsheet hsheet--clean jx">
    <div class="hsheet__grip"></div>
    <div class="cl-head"><h3>Back Velvet up?</h3></div>
    <div class="bk-me"><span class="bk-me__pic">${P(velvet, 52)}</span>
      <div class="bk-me__t">Velvet<small>Combat ${velvet.stats.combat} · in a fight on floor 31</small></div>
      <div class="bk-me__r"><small>Risk alone</small><em class="is-high">High</em></div></div>
    <div class="ml ml--bk">
      <button class="ml__row is-on" aria-pressed="true"><span class="ml__pic ml__pic--none">—</span>
        <span class="ml__t">She handles it<small>Nobody leaves their own job</small></span><span class="ml__risk is-high"><i></i>High</span><span class="ml__r"></span></button>
      <div class="ml__sub"><span>Or send a runner from your tong</span><span class="ml__heads"><span>Risk</span><span>Arrives</span></span></div>
      ${BK_ROWS.map((h) => `<button class="ml__row" aria-pressed="false"><span class="ml__pic">${P(h.op, 44)}</span>
        <span class="ml__t">${h.op.handle}<small>Combat ${h.op.stats.combat} · ${h.where}${h.cost ? `<br><b>${h.cost}</b>` : ''}</small></span>
        <span class="ml__risk is-${h.w}"><i></i>${RISK[h.w]}</span><span class="ml__r">Rd ${h.r}</span></button>`).join('')}
    </div>
    <div class="hsheet__foot"><button class="btn hback">Back</button><button class="btn btn--key hgo">Let her handle it<span class="btn__arr" aria-hidden="true">›</span></button></div>
  </div>
</section>`;
// The uncalled arrival, laid over real frames from the fight engine (which today only says "<name> gets there and joins the fight").
const uncalled = (id, src, faces, eyebrow, line, quote) => `
<section class="hphone hshot" id="${id}">
  <img src="${src}" alt="">
  <div class="unc"><span class="unc__eye">${eyebrow}</span>
    <div class="unc__faces">${faces.map((o) => `<span class="unc__f">${P(o, 52)}<small>${o.handle}</small></span>`).join('')}</div>
    <p class="unc__q">${quote}</p></div>
  <div class="unc-feed">${line}</div>
</section>`;
const UN1 = uncalled('un1', 'src-uncalled-solo.png', [stitch], 'A runner from your tong was close by',
  'Stitch was two streets over and heard the noise.', '"Thought you could use a hand."');
const UN2 = uncalled('un2', 'src-uncalled-squad.png', [lurker, outlet], 'Two runners from your tong were passing',
  `${lurker.handle} and ${outlet.handle} were cutting through the yard on the way home.`, '"You started without us, then."');

// --- the same call on a desktop, 1440 x 900: the game's top bar and sidebar, the map large on the left with the day's lanes, the call on the right ---
const lane = (op, place, note, segs, tone = '') => `
  <div class="dl"><span class="dl__face">${op ? P(op, 30) : ''}</span><span class="dl__t">${place}<small class="${tone}">${note}</small></span>
    <span class="dl__track">${segs}<i class="dl__now" style="left:50.6%"></i></span></div>`;
const seg = (l, w, c) => `<i class="${c}" style="left:${l}%;width:${w}%"></i>`;
const DK = `
<section class="hdesk" id="dk">
  <header class="dkbar">
    <div class="hclock"><span class="hdot"></span><b>16:05</b><span>Paused</span></div>
    <div class="dkdate">Tue · wk 9 · S1</div>
    <div class="dkcash"><span>Cash</span> ¥24,300</div>
    <div class="hspeed"><span class="on">❚❚</span><span>1×</span><span>3×</span><span>Next call ⏭</span></div>
  </header>
  <div class="dkmain">
    <nav class="dkside"><span class="on">Today</span><span>Inbox</span><span>City</span><span>Tong</span><span>Roster</span><span>Jobs</span><span class="dkside__save">Save</span></nav>
    <div class="dkcols jx">
      <section class="jx-panel dkmap">
        <div class="jx-ph"><h3 class="jx-ph__t"><span class="jx-ph__pre">The day // </span>Apex Tower, floor 31</h3><span class="jx-ph__r">3 out · 2 home</span></div>
        <div class="dkmap__plan">${mapD(overlayForce, token(jax, 18, 130, 'tok--run')).replace('class="hmap"', 'class="hmap hmap--big"')}</div>
        <div class="dklanes">
          <div class="dkticks"><span>08</span><span>12</span><span>16</span><span>20</span><span>24</span></div>
          ${lane(velvet, 'Apex Tower 2/4', 'Hiding on 31', seg(12.5, 6, 'trav') + seg(18.5, 32, 'redw'), 'is-call')}
          ${lane(stat, 'The van', 'Glass Heights', seg(12.5, 6, 'trav') + seg(18.5, 32, 'tealw'))}
          ${lane(jax, 'The Stove Pier', 'Raid 19:00', seg(0, 100, 'ambw') + seg(68.75, 10, 'redw'), 'is-raid')}
        </div>
      </section>
      <section class="jx-panel hcall hcall--calm dkcall">
        ${head('Security came back for a second sweep. Velvet\'s hiding in a supply cupboard with the keycard, and two guards are checking the corridor door by door. "Four doors away," she whispers. "Three."')}
        <div class="hchips">${chips2(2)}</div>
        <div class="hsum hsum--force hsum--plain"><div><div class="hpick__line"><b>Jax</b> drives over from the Stove Pier and fights up to floor 31. Velvet has to stay hidden until Jax gets there.</div><div class="hpick__marks"><span class="hm">35 min</span><span class="hm">Heat +1</span><span class="hm is-bad">Pier raid one short</span></div></div>
          <button class="btn btn--key hgo">Confirm<span class="btn__arr" aria-hidden="true">›</span></button></div>
      </section>
    </div>
  </div>
</section>`;

const css = `
@font-face { font-family: 'Rajdhani'; font-weight: 500; src: url('../../../node_modules/@fontsource/rajdhani/files/rajdhani-latin-500-normal.woff2') format('woff2'); }
@font-face { font-family: 'Rajdhani'; font-weight: 600; src: url('../../../node_modules/@fontsource/rajdhani/files/rajdhani-latin-600-normal.woff2') format('woff2'); }
@font-face { font-family: 'Rajdhani'; font-weight: 700; src: url('../../../node_modules/@fontsource/rajdhani/files/rajdhani-latin-700-normal.woff2') format('woff2'); }
body { background: #050607 !important; padding: 24px !important; margin: 0; display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start; min-height: 0 !important; }
.hphone { --k-tech: #3de8d8; --k-stealth: #a9b6ff; --k-force: #ff7a70; --k-out: #8a828b;
  width: 390px; height: 844px; display: flex; flex-direction: column; overflow: hidden; color: var(--text);
  background: #0a0c0f linear-gradient(rgba(61,232,216,.025) 1px, transparent 1px) 0 0 / 32px 32px; font: 15px/1.4 system-ui, -apple-system, 'Segoe UI', sans-serif; }
.hbar { display: flex; justify-content: space-between; align-items: center; padding: 12px 14px 10px; border-bottom: 1px solid #2a303b; position: relative; }
.hbar::after { content: ''; position: absolute; left: 14px; bottom: -1px; width: 48px; height: 2px; background: #cf5450; }
.hclock { display: flex; align-items: center; gap: 8px; } .hclock b { font: 700 26px Rajdhani, sans-serif; letter-spacing: .06em; font-variant-numeric: tabular-nums; }
.hclock span:last-child { font: 600 12px Rajdhani, sans-serif; letter-spacing: .16em; text-transform: uppercase; color: #e2a23f; }
.hdot { width: 8px; height: 8px; border-radius: 50%; background: #e2a23f; box-shadow: 0 0 8px #e2a23f; }
.hspeed { display: flex; border: 1px solid #403b41; } .hspeed span { height: 44px; min-width: 44px; padding: 0 9px; display: grid; place-items: center; font: 600 13px Rajdhani, sans-serif; letter-spacing: .1em; text-transform: uppercase; color: #8a828b; border-left: 1px solid #403b41; }
.hspeed span:first-child { border-left: 0; } .hspeed .on { color: #e9ecf1; background: #34313a; }
.hbody { flex: 1; padding: 10px 10px 0; min-height: 0; }
.hcall { border-color: rgba(207,84,80,.75); }
.hcall .jx-ph__t { color: #ff8f86; }
.hwhen { color: #e2a23f; font: 600 .72rem ui-monospace, 'SF Mono', Menlo, monospace; letter-spacing: .12em; text-transform: uppercase; }
.hhead { padding: 10px 16px 10px; } .hhead h2 { margin: 0 0 6px; font: 700 22px/1.1 Rajdhani, sans-serif; letter-spacing: .08em; text-transform: uppercase; }
.hhead p { margin: 0; color: #cfd3dc; font-size: 14px; }

/* B: tiles */
.hgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 0 12px 12px; }
.ht { --k: var(--k-tech); position: relative; display: flex; flex-direction: column; gap: 6px; padding: 0 0 10px; text-align: left; color: inherit; font: inherit; cursor: pointer;
  background: linear-gradient(180deg, #1a191e, #131216); border: 1px solid #34313a; clip-path: polygon(0 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%); }
.ht--stealth { --k: var(--k-stealth); } .ht--force { --k: var(--k-force); } .ht--out { --k: var(--k-out); }
.ht__tab { position: absolute; top: 0; left: 10px; width: 30px; height: 2px; background: var(--k); z-index: 2; }
.ht__pic { position: relative; height: 84px; display: flex; align-items: flex-end; justify-content: center; overflow: hidden; border-bottom: 1px solid #2c2a30;
  background: radial-gradient(120% 90% at 100% 0%, color-mix(in srgb, var(--k) 22%, transparent), transparent 60%), #0d0c10; }
.ht__pic svg.portrait { width: 84px; height: 84px; display: block; }
.ht__exit { width: 88px; height: 88px; display: grid; place-items: center; color: var(--k);
  background: repeating-linear-gradient(135deg, transparent 0 6px, rgba(138,130,139,.12) 6px 7px); }
.ht__exit svg { width: 34px; height: 34px; }
.ht__kind { position: absolute; left: 6px; top: 6px; display: inline-flex; align-items: center; gap: 4px; padding: 2px 6px 2px 4px; background: rgba(10,12,15,.86);
  border: 1px solid color-mix(in srgb, var(--k) 55%, transparent); color: var(--k); font: 700 10px Rajdhani, sans-serif; letter-spacing: .14em; text-transform: uppercase; }
.ht__kind .icon { width: 12px; height: 12px; }
.ht__who { display: flex; justify-content: space-between; align-items: baseline; padding: 0 10px; }
.ht__who b { font: 700 15px Rajdhani, sans-serif; letter-spacing: .1em; text-transform: uppercase; }
.ht__stat { font: 700 28px/1 Rajdhani, sans-serif; color: var(--k); text-align: right; } .ht__stat small { display: block; font-size: 9px; letter-spacing: .16em; color: #8a828b; text-transform: uppercase; }
.ht__act { padding: 0 10px; font-size: 13px; color: #d6d9df; flex: 1; min-height: 36px; }
.ht__odds { display: flex; align-items: center; justify-content: space-between; padding: 0 10px; }
.ht__word { font: 700 11px Rajdhani, sans-serif; letter-spacing: .14em; text-transform: uppercase; }
.is-low { color: #5fe0a5; } .is-even { color: #e2a23f; } .is-high { color: #ff9a5a; } .is-safe { color: #6fb8b0; }
.hg { display: flex; gap: 1px; } .hg i { width: 6px; height: 7px; background: #2a2830; }
.hg--low i.on { background: #5fe0a5; } .hg--even i.on { background: #e2a23f; } .hg--high i.on { background: #ff9a5a; } .hg--safe i { background: none; box-shadow: inset 0 0 0 1px rgba(111,184,176,.55); }
.ht.is-on { border-color: var(--k); box-shadow: inset 0 0 0 1px var(--k), 0 0 18px color-mix(in srgb, var(--k) 22%, transparent); background: linear-gradient(180deg, color-mix(in srgb, var(--k) 10%, #1a191e), #131216); }
.ht.is-on::after { content: ''; position: absolute; right: 4px; top: 4px; width: 14px; height: 14px; border-top: 1.5px solid var(--k); border-right: 1.5px solid var(--k); }
.hgrid:has(.is-on) .ht:not(.is-on) { opacity: .72; }
.hpick { display: grid; grid-template-columns: 1fr; gap: 6px 12px; align-items: center; margin: 0 12px 6px; padding: 8px 12px; background: #0f0e12; border: 1px solid #2c2a30; border-left: 3px solid var(--k-tech); }
.hpick__line { font-size: 13.5px; color: #d6d9df; } .hpick__line b { font-family: Rajdhani, sans-serif; letter-spacing: .08em; text-transform: uppercase; color: var(--k-tech); }
.hpick__marks { display: flex; flex-wrap: wrap; gap: 4px; grid-column: 1; }
.hm { font: 600 11px Rajdhani, sans-serif; letter-spacing: .1em; text-transform: uppercase; color: #a7a1aa; border: 1px solid #34313a; padding: 1px 6px; }
.hm.is-bad { color: #ff8f86; border-color: rgba(255,143,134,.45); }
.hpick .hgo { justify-self: end; margin-top: 4px; }

/* D: the map */
.hmap { position: relative; margin: 0 12px; border: 1px solid #2c2a30; aspect-ratio: 360 / 240; overflow: hidden; }
.hmap > svg.siteplan { display: block; width: 100%; height: 100%; }
.hov { position: absolute; inset: 0; width: 100%; height: 100%; }
.hov .cone path { fill: rgba(255,74,74,.16); stroke: rgba(255,74,74,.5); stroke-width: .8; }
.hov .cone.is-dead path { fill: rgba(61,232,216,.12); stroke: #3de8d8; stroke-width: 1; stroke-dasharray: 2 2; }
.hov .cam rect { fill: #0b0d11; stroke: #e9ecf1; stroke-width: .8; }
.hov .link { fill: none; stroke: #3de8d8; stroke-width: 1.4; stroke-dasharray: 2 3; }
.hov .route { fill: none; stroke: #ff7a70; stroke-width: 1.8; stroke-dasharray: 5 3; }
.hov .guards { fill: none; stroke: rgba(255,74,74,.7); stroke-width: 1; stroke-dasharray: 3 2; }
.hov .guard { fill: #ff4a4a; stroke: #0b0d11; stroke-width: 1.5; }
.tok { position: absolute; width: 30px; height: 30px; margin: -15px 0 0 -15px; border-radius: 50%; overflow: hidden; background: #0d0c10; box-shadow: 0 0 0 2px #0b0d11, 0 0 0 3.5px var(--k-tech); }
.tok svg.portrait { width: 30px; height: 30px; display: block; }
.tok--her { box-shadow: 0 0 0 2px #0b0d11, 0 0 0 3.5px var(--k-stealth), 0 0 14px rgba(169,182,255,.6); }
.tok--run { box-shadow: 0 0 0 2px #0b0d11, 0 0 0 3.5px var(--k-force), 0 0 12px rgba(255,122,112,.55); }
.van { position: absolute; transform: translate(-50%, -50%); font: 700 9px Rajdhani, sans-serif; letter-spacing: .14em; text-transform: uppercase; color: #9ec3d8; display: none; }
.mtag { position: absolute; transform: translateY(-50%); padding: 1px 6px; font: 700 10px Rajdhani, sans-serif; letter-spacing: .12em; text-transform: uppercase; background: rgba(10,12,15,.88); white-space: nowrap; }
.mtag--teal { color: #3de8d8; border: 1px solid rgba(61,232,216,.5); } .mtag--red { color: #ff8f86; border: 1px solid rgba(255,122,112,.5); }
.hchips { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding: 10px 12px 0; }
.hc { --k: var(--k-tech); display: flex; align-items: center; gap: 9px; min-height: 50px; padding: 6px 10px; text-align: left; color: inherit; cursor: pointer;
  background: #141317; border: 1px solid #34313a; border-left: 3px solid color-mix(in srgb, var(--k) 70%, transparent); clip-path: polygon(0 0, 100% 0, 100% calc(100% - 7px), calc(100% - 7px) 100%, 0 100%); }
.hc--stealth { --k: var(--k-stealth); } .hc--force { --k: var(--k-force); } .hc--out { --k: var(--k-out); }
.hc__i { color: var(--k); display: grid; } .hc__i .icon { width: 20px; height: 20px; }
.hc__t { font: 700 14px Rajdhani, sans-serif; letter-spacing: .1em; text-transform: uppercase; line-height: 1.15; }
.hc__t small { display: block; font-size: 11px; letter-spacing: .1em; color: #8a828b; } .hc__t em { font-style: normal; }
.hc.is-on { border-color: var(--k); border-left-width: 3px; background: color-mix(in srgb, var(--k) 12%, #141317); box-shadow: inset 0 0 0 1px var(--k); }
.hpick--d { grid-template-columns: auto 1fr; margin-top: 10px; margin-bottom: 0; }
.hpick__who { width: 44px; height: 44px; overflow: hidden; background: #0d0c10; } .hpick__who svg { display: block; }
#hd2 .hpick { border-left-color: var(--k-force); } #hd2 .hpick__line b { color: var(--k-force); }
.hfoot { display: flex; justify-content: flex-end; padding: 10px 12px 16px; }
.htabs { margin-top: auto; display: flex; justify-content: space-around; padding: 12px 6px 14px; border-top: 1px solid #2a303b; font: 600 14px Rajdhani, sans-serif; letter-spacing: .1em; text-transform: uppercase; color: #8a828b; }
.htabs .on { color: #e9ecf1; } .htabs .on::before { content: '■ '; color: #cf5450; font-size: 10px; vertical-align: 2px; }

/* D revised: a calm panel, faces in the chips */
.hcall--calm { border-color: var(--dsp-panel); }
.hcall--calm .jx-ph__t { color: var(--dsp-teal); }
.hcall--calm .hhead h2 { color: #e9ecf1; }
.hc2 { --k: var(--k-tech); display: flex; align-items: center; gap: 9px; min-height: 56px; padding: 0 8px 0 0; text-align: left; color: inherit; cursor: pointer; overflow: hidden;
  background: #141317; border: 1px solid #34313a; clip-path: polygon(0 0, 100% 0, 100% calc(100% - 7px), calc(100% - 7px) 100%, 0 100%); }
.hc2.hc--stealth { --k: var(--k-stealth); } .hc2.hc--force { --k: var(--k-force); } .hc2.hc--out { --k: var(--k-out); }
.hc2__pic { width: 54px; align-self: stretch; flex: none; display: flex; align-items: flex-end; justify-content: center; overflow: hidden; border-right: 2px solid color-mix(in srgb, var(--k) 70%, transparent);
  background: radial-gradient(120% 90% at 100% 0%, color-mix(in srgb, var(--k) 25%, transparent), transparent 65%), #0d0c10; }
.hc2__pic svg.portrait { width: 54px; height: 54px; display: block; }
.hc2__exit { width: 54px; height: 54px; display: grid; place-items: center; color: var(--k); } .hc2__exit svg { width: 24px; height: 24px; }
.hc2__t { font: 700 14px Rajdhani, sans-serif; letter-spacing: .08em; text-transform: uppercase; line-height: 1.2; }
.hc2__t small { display: flex; align-items: center; gap: 4px; font-size: 12px; letter-spacing: .08em; color: #8a828b; margin-top: 2px; } .hc2__t em { font-style: normal; }
.hc2__k { display: inline-flex; align-items: center; gap: 3px; color: var(--k); } .hc2__k .icon { width: 13px; height: 13px; }
.hc2.is-on { border-color: var(--k); background: color-mix(in srgb, var(--k) 11%, #141317); box-shadow: inset 0 0 0 1px var(--k), 0 0 16px color-mix(in srgb, var(--k) 18%, transparent); }
.hchips:has(.is-on) .hc2:not(.is-on) { opacity: .75; }
.hsum { display: grid; grid-template-columns: 1fr auto; gap: 10px; align-items: center; margin: 10px 12px 16px; padding: 10px 12px; background: #0f0e12; border: 1px solid #2c2a30; border-left: 3px solid var(--k-tech); }
.hsum--force { border-left-color: var(--k-force); } .hsum--force .hpick__line b { color: var(--k-force); }
.hsum .hpick__marks { margin-top: 6px; } .hsum .hgo { min-width: 112px; padding: 0 14px; }

.hsum--plain { border-left: 1px solid #2c2a30; }
.bk-me { display: grid; grid-template-columns: 52px 1fr auto; gap: 12px; align-items: center; margin: 8px 14px 4px; padding: 10px 12px; background: #17161b; border: 1px solid #2c2a30; border-left: 3px solid var(--k-stealth); }
.bk-me__pic svg.portrait { width: 52px; height: 52px; border-radius: 50%; display: block; background: #0d0c10; }
.bk-me__t { font: 700 18px Rajdhani, sans-serif; letter-spacing: .08em; text-transform: uppercase; } .bk-me__t .hc2__k { --k: var(--k-force); font-size: 14px; margin-left: 6px; }
.bk-me__t small { display: block; font: 400 13px system-ui, sans-serif; letter-spacing: 0; text-transform: none; color: #8a93a6; }
.bk-me__r { text-align: right; } .bk-me__r small { display: block; font: 600 11px Rajdhani, sans-serif; letter-spacing: .14em; text-transform: uppercase; color: #8a828b; }
.bk-me__r em { font: 700 18px Rajdhani, sans-serif; letter-spacing: .08em; text-transform: uppercase; font-style: normal; }
.ml--bk .ml__row { min-height: 58px; grid-template-columns: 44px 1fr auto 52px; }
.ml__heads { display: flex; gap: 22px; } .ml__r:empty { visibility: hidden; } .ml--bk .ml__r { font-size: 17px; }
.ml__pic--none { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; border: 1px dashed #4a4650; color: #8a828b; font: 700 18px Rajdhani, sans-serif; }
.ml__sub { display: flex; justify-content: space-between; padding: 10px 16px 4px; font: 600 12px Rajdhani, sans-serif; letter-spacing: .14em; text-transform: uppercase; color: #8a828b; border-bottom: 1px solid #23222a; }
.hshot { position: relative; } .hshot > img { width: 390px; height: 844px; display: block; }
.unc { position: absolute; left: 34px; right: 34px; top: 150px; padding: 12px 14px 12px; text-align: center; background: rgba(10,12,15,.88); border: 1px solid #e2a23f; box-shadow: 0 0 0 1px rgba(226,162,63,.25), 0 0 40px rgba(226,162,63,.25);
  clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px); }
.unc__eye { font: 700 11px Rajdhani, sans-serif; letter-spacing: .16em; text-transform: uppercase; color: #e2a23f; }
.unc__faces { display: flex; justify-content: center; gap: 14px; margin-top: 8px; }
.unc__f { display: flex; flex-direction: column; align-items: center; gap: 3px; } .unc__f svg.portrait { width: 52px; height: 52px; border-radius: 50%; border: 2px solid #e2a23f; background: #0d0c10; display: block; }
.unc__f small { font: 700 14px Rajdhani, sans-serif; letter-spacing: .12em; text-transform: uppercase; color: #e9ecf1; }
.unc__q { margin: 8px 0 0; font: italic 15px system-ui, sans-serif; color: #e9ecf1; }
.unc-feed { position: absolute; left: 34px; right: 34px; top: 512px; min-height: 42px; padding: 8px 12px; background: #15171c; border-left: 3px solid #e2a23f; font: 15px/1.35 system-ui, sans-serif; color: #e9ecf1; }

.hsheet--clean { max-height: 74%; }
.cl-head { padding: 4px 16px 6px; } .cl-head h3 { margin: 0; font: 700 20px Rajdhani, sans-serif; letter-spacing: .08em; text-transform: uppercase; color: #e9ecf1; }
.cl-head p { margin: 2px 0 0; font-size: 14px; color: #8a93a6; }
.muted { color: #8a93a6; font-size: 13px; }
/* A: timeline */
.tl { position: relative; margin: 10px 14px 0; }
.tl__cols { display: grid; grid-template-columns: repeat(4, 1fr); border-top: 1px solid #34313a; }
.tl__col { border-left: 1px solid #23222a; min-height: 170px; padding: 6px 0 0; display: flex; flex-direction: column; align-items: center; gap: 4px; } .tl__col:first-child { border-left: 0; }
.tl__r { font: 700 12px Rajdhani, sans-serif; letter-spacing: .14em; color: #8a828b; }
.tl__faces { display: flex; flex-direction: column; gap: 6px; padding-top: 30px; }
.tl__f { display: flex; flex-direction: column; align-items: center; gap: 2px; background: none; border: 0; padding: 0; color: #b9b3bb; cursor: pointer; min-height: 44px; }
.tl__f svg.portrait { width: 48px; height: 48px; border-radius: 50%; border: 2px solid #34313a; background: #0d0c10; display: block; }
.tl__f small { font: 600 12px Rajdhani, sans-serif; letter-spacing: .1em; text-transform: uppercase; }
.tl__f.is-on svg.portrait { border-color: var(--k-force); box-shadow: 0 0 0 3px rgba(255,122,112,.25); } .tl__f.is-on small { color: #e9ecf1; }
.tl__alone { position: absolute; left: 0; top: 24px; height: 6px; background: #cf5450; } .tl__alone span { position: absolute; left: 0; top: 8px; white-space: nowrap; font: 600 11px Rajdhani, sans-serif; letter-spacing: .12em; text-transform: uppercase; color: #ff8f86; }
.tl__pick { display: flex; gap: 12px; align-items: center; margin: 8px 14px 0; padding: 10px 12px; background: #17161b; border: 1px solid #2c2a30; }
.tl__pic svg.portrait { width: 44px; height: 44px; display: block; } .tl__pick b { font: 700 17px Rajdhani, sans-serif; letter-spacing: .08em; text-transform: uppercase; }
.tl__meta { display: flex; gap: 12px; align-items: center; margin-top: 3px; font: 600 13px Rajdhani, sans-serif; letter-spacing: .08em; text-transform: uppercase; color: #8a93a6; } .tl__meta em { font-style: normal; }
/* B: minimal list */
.ml { margin: 8px 0 0; border-top: 1px solid #23222a; }
.ml__row { width: 100%; display: grid; grid-template-columns: 44px 1fr auto 44px; gap: 12px; align-items: center; min-height: 64px; padding: 0 16px; background: none; border: 0; border-bottom: 1px solid #23222a; color: inherit; text-align: left; cursor: pointer; }
.ml__pic svg.portrait { width: 44px; height: 44px; border-radius: 50%; display: block; background: #0d0c10; }
.ml__t { font: 700 17px Rajdhani, sans-serif; letter-spacing: .08em; text-transform: uppercase; line-height: 1.15; } .ml__t small { display: block; font: 400 13px system-ui, sans-serif; letter-spacing: 0; text-transform: none; color: #8a93a6; } .ml__t small b { font-weight: 500; color: #ff8f86; }
.ml__risk { display: flex; align-items: center; gap: 6px; font: 600 13px Rajdhani, sans-serif; letter-spacing: .1em; text-transform: uppercase; } .ml__risk i { width: 8px; height: 8px; background: currentColor; border-radius: 50%; }
.ml__r { font: 700 20px Rajdhani, sans-serif; letter-spacing: .04em; text-align: right; color: #e9ecf1; }
.ml__row.is-on { background: rgba(255,122,112,.08); box-shadow: inset 3px 0 0 var(--k-force); }
/* C: grid of cards */
.cg { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 10px 12px 0; }
.cg__card { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 10px 6px 10px; background: #17161b; border: 1px solid #2c2a30; color: inherit; cursor: pointer;
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%); }
.cg__pic { position: relative; } .cg__pic svg.portrait { width: 72px; height: 72px; border-radius: 50%; display: block; background: #0d0c10; }
.cg__r { position: absolute; right: -10px; top: -2px; min-width: 30px; padding: 1px 4px; font: 700 14px Rajdhani, sans-serif; letter-spacing: .04em; text-align: center; color: #0a0c0f; background: #e9ecf1; }
.cg__t { font: 700 17px Rajdhani, sans-serif; letter-spacing: .1em; text-transform: uppercase; margin-top: 2px; }
.cg__m { display: flex; gap: 8px; align-items: center; font: 600 13px Rajdhani, sans-serif; letter-spacing: .1em; text-transform: uppercase; } .cg__m em { font-style: normal; }
.cg__c { font-size: 12px; color: #8a93a6; } .cg__c.is-bad { color: #ff8f86; }
.cg__card.is-on { border-color: var(--k-force); background: color-mix(in srgb, var(--k-force) 9%, #17161b); box-shadow: inset 0 0 0 1px var(--k-force); } .cg__card.is-on .cg__r { background: var(--k-force); }

.hc2__pic { position: relative; }
.hc2__swap { position: absolute; right: 2px; bottom: 2px; width: 18px; height: 18px; display: grid; place-items: center; font: 700 12px system-ui; color: #0a0c0f; background: var(--k); }
.hphone--sheet { position: relative; }
.hdim { filter: brightness(.45) saturate(.7); pointer-events: none; }
.hsheet { position: absolute; left: 0; right: 0; bottom: 0; max-height: 78%; overflow: auto; background: #111015; border-top: 1px solid #403b41; padding: 0 0 calc(12px + env(safe-area-inset-bottom));
  box-shadow: 0 -18px 40px rgba(0,0,0,.6); clip-path: polygon(14px 0, 100% 0, 100% 100%, 0 100%, 0 14px); }
.hsheet__grip { width: 40px; height: 4px; background: #403b41; margin: 8px auto 2px; }
.hsheet .jx-ph__t { color: var(--dsp-teal); }
.hsheet__lead { margin: 8px 14px 4px; font-size: 14px; color: #b9b3bb; }
.swg { margin: 12px 14px 4px; font: 600 12px Rajdhani, sans-serif; letter-spacing: .16em; text-transform: uppercase; color: #8a828b; }
.sw { --k: var(--k-force); width: calc(100% - 20px); margin: 0 10px 6px; display: grid; grid-template-columns: 50px 1fr auto 96px; gap: 10px; align-items: center; min-height: 56px; padding: 0 10px 0 0; text-align: left; color: inherit;
  background: #17161b; border: 1px solid #2c2a30; cursor: pointer; clip-path: polygon(0 0, 100% 0, 100% calc(100% - 7px), calc(100% - 7px) 100%, 0 100%); }
.sw__pic { align-self: stretch; display: flex; align-items: flex-end; justify-content: center; overflow: hidden; background: #0d0c10; border-right: 1px solid #2c2a30; }
.sw__pic svg.portrait { width: 50px; height: 50px; display: block; }
.sw__t { font: 700 16px Rajdhani, sans-serif; letter-spacing: .08em; text-transform: uppercase; line-height: 1.1; } .sw__t small { display: block; font: 500 12px system-ui, sans-serif; letter-spacing: 0; text-transform: none; color: #8a828b; margin-top: 2px; }
.sw__n { display: flex; flex-direction: column; align-items: flex-end; gap: 1px; font: 700 13px Rajdhani, sans-serif; letter-spacing: .08em; text-transform: uppercase; } .sw__n em { font-style: normal; }
.sw__time { font: 700 16px Rajdhani, sans-serif; letter-spacing: .06em; text-align: right; line-height: 1.1; } .sw__time small { display: block; font: 500 11px system-ui, sans-serif; color: #8a828b; margin-top: 2px; } .sw__time small.is-bad { color: #ff8f86; }
.is-moderate { color: #e2a23f; } .is-extreme { color: #ff5a50; }
.sw.is-on { border-color: var(--k); background: color-mix(in srgb, var(--k) 10%, #17161b); box-shadow: inset 0 0 0 1px var(--k); }
.hsheet__foot { display: flex; gap: 10px; justify-content: flex-end; padding: 10px 12px 4px; } .hsheet__foot .btn { min-height: 44px; } .hback { padding: 0 16px; }

.hdesk { width: 1440px; height: 900px; display: flex; flex-direction: column; overflow: hidden; color: var(--text);
  --k-tech: #3de8d8; --k-stealth: #a9b6ff; --k-force: #ff7a70; --k-out: #8a828b;
  background: #0a0c0f linear-gradient(rgba(61,232,216,.025) 1px, transparent 1px) 0 0 / 32px 32px; font: 15px/1.4 system-ui, -apple-system, 'Segoe UI', sans-serif; }
.dkbar { display: flex; align-items: center; gap: 28px; padding: 14px 24px; border-bottom: 1px solid #2a303b; position: relative; }
.dkbar::after { content: ''; position: absolute; left: 24px; bottom: -1px; width: 48px; height: 2px; background: #cf5450; }
.dkdate { font: 700 18px Rajdhani, sans-serif; letter-spacing: .1em; text-transform: uppercase; }
.dkcash { font: 700 18px Rajdhani, sans-serif; letter-spacing: .06em; } .dkcash span { font-size: 12px; letter-spacing: .16em; color: #8a93a6; text-transform: uppercase; margin-right: 6px; }
.dkbar .hspeed { margin-left: auto; }
.dkmain { flex: 1; display: flex; min-height: 0; }
.dkside { width: 200px; flex: none; border-right: 1px solid #2a303b; display: flex; flex-direction: column; padding-top: 24px; font: 600 16px Rajdhani, sans-serif; letter-spacing: .12em; text-transform: uppercase; color: #8a93a6; }
.dkside span { padding: 14px 22px; } .dkside .on { color: #e9ecf1; box-shadow: inset 3px 0 0 #cf5450; } .dkside .on::before { content: '■ '; color: #cf5450; font-size: 11px; vertical-align: 2px; }
.dkside__save { margin-top: auto; border-top: 1px solid #2a303b; }
.dkcols { flex: 1; display: grid; grid-template-columns: 1.25fr 1fr; gap: 18px; padding: 18px 22px 18px; min-height: 0; align-items: start; }
.dkmap { padding-bottom: 12px; } .dkmap__plan { padding-top: 12px; }
.hmap--big { margin: 0 14px; }
.hmap--big .tok { width: 40px; height: 40px; margin: -20px 0 0 -20px; } .hmap--big .tok svg.portrait { width: 40px; height: 40px; }
.hmap--big .mtag { font-size: 12px; }
.dklanes { margin: 12px 14px 0; }
.dkticks { display: flex; justify-content: space-between; padding: 0 0 4px 210px; font: 600 11px Rajdhani, sans-serif; letter-spacing: .08em; color: #5d5a62; }
.dl { display: grid; grid-template-columns: 30px 170px 1fr; gap: 10px; align-items: center; min-height: 44px; border-top: 1px solid #2c2a30; }
.dl__face { width: 30px; height: 30px; border-radius: 50%; overflow: hidden; background: #0d0c10; } .dl__face svg { width: 30px; height: 30px; display: block; }
.dl__t { font: 700 14px Rajdhani, sans-serif; letter-spacing: .08em; text-transform: uppercase; line-height: 1.1; } .dl__t small { display: block; font-size: 11px; letter-spacing: .12em; color: #8a828b; }
.dl__t small.is-call { color: #e2a23f; } .dl__t small.is-raid { color: #ff8f86; }
.dl__track { position: relative; height: 8px; background: #222127; } .dl__track i { position: absolute; top: 0; bottom: 0; }
.dl__track .trav { background: repeating-linear-gradient(90deg, #5c6a7a 0 3px, transparent 3px 5px); } .dl__track .redw { background: #cf5450; } .dl__track .tealw { background: #6fb8b0; } .dl__track .ambw { background: rgba(226,162,63,.35); }
.dl__now { top: -5px !important; bottom: -5px !important; width: 2px; background: #fff; box-shadow: 0 0 6px rgba(255,255,255,.6); }
.dkcall .hchips { padding-top: 4px; } .dkcall .hc2 { min-height: 64px; } .dkcall .hc2__pic { width: 64px; } .dkcall .hc2__pic svg.portrait { width: 64px; height: 64px; }
.dkcall .hc2__exit { width: 64px; height: 64px; } .dkcall .hc2__t { font-size: 16px; } .dkcall .hhead h2 { font-size: 26px; } .dkcall .hhead p { font-size: 15px; }
`;

writeFileSync(new URL('./callcards-hifi.html', import.meta.url), `<!DOCTYPE html>
<html lang="en" class="dispatch">
<head><meta charset="utf-8"><title>Mockup: the call, B and D in high fidelity</title>
<!-- Built by build-hifi.mjs; do not edit by hand. Mockup only. -->
<link rel="stylesheet" href="../../../src/ui/styles.css">
<style>${css}</style></head>
<body>${B}${D1}${D2}${D3}${D4}${D5}${SW}${SW2}${SWF}${SWF2}${AA}${BB}${CC}${BK}${UN1}${UN2}${DK}</body></html>`);
console.log('wrote callcards-hifi.html');
