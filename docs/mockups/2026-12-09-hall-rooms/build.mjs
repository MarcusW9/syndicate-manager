// Mockup (2026-12-09; owner: "what about once you click on a building you can build it up with the sideview (no icons / crew) just
// a building mode"; then "Can the bedrooms be upgraded? ... something maybe like a cyberpunk pod"): the building mode, the hall
// from the side with nobody in it, a chip on each room saying what it is and who uses it; Dorm 1 picked, and its upgrades: the
// old bunks, capsules, sleep pods. Also the three tiers side by side. Run by capture.mjs (ONLY=build). Mockup only.

import { sectionLife, dormTiers } from './roomhifi.mjs';

export const BUILD_CSS = `
.bm-scene { container-type: inline-size; }
.bm-room { position: absolute; z-index: 2; border: 2px solid transparent; }
.bm-room.is-on { border-color: var(--dsp-teal); box-shadow: 0 0 0 2px rgba(61, 232, 216, .25), inset 0 0 40px rgba(61, 232, 216, .18); }
.bm-chip { position: absolute; left: 6px; top: 6px; display: grid; gap: 1px; padding: 3px 8px 4px; background: rgba(9, 11, 15, .86); border-left: 3px solid #5a6478; font: 700 max(9px, 1.3cqw) var(--display); letter-spacing: .1em; text-transform: uppercase; color: #e9eef2; white-space: nowrap; }
.bm-chip small { font: 500 max(9px, 1.2cqw) var(--body, sans-serif); letter-spacing: 0; text-transform: none; color: #b5bdc9; }
.bm-room.is-on .bm-chip { border-left-color: var(--dsp-teal); }
.bm-room.is-hurt .bm-chip small { color: #ff8aa0; }
.bm-room.is-sleep .bm-chip { border-left-color: #6f86c4; }
.bm-grow { position: absolute; z-index: 3; left: 44%; top: 4.6%; transform: translateX(-50%); min-height: 44px; display: flex; align-items: center; gap: 8px; padding: 0 1.4cqw; border: 2px dashed #3c6a66; background: rgba(10, 22, 22, .72); color: var(--dsp-teal); font: 700 max(10px, 1.4cqw) var(--display); letter-spacing: .12em; text-transform: uppercase; white-space: nowrap; }
.bm-grow small { font: 500 max(10px, 1.3cqw) var(--body, sans-serif); letter-spacing: 0; text-transform: none; color: #9fd6cf; }
.bm-tiers { list-style: none; margin: 0; padding: 6px 0 8px; display: grid; }
.bm-tiers li { display: grid; grid-template-columns: 128px minmax(0, 1fr); gap: 12px; align-items: center; padding: 8px 12px; border-bottom: 1px solid #22252b; }
.bm-tiers li.is-now { background: linear-gradient(90deg, rgba(61, 232, 216, .08), transparent); }
.bm-thumb { display: block; width: 128px; aspect-ratio: 620 / 340; border: 1px solid #2c3038; overflow: hidden; }
.bm-thumb svg { display: block; width: 100%; height: 100%; }
.bm-tiers b { display: flex; align-items: baseline; gap: 8px; font: 700 .86rem var(--display); letter-spacing: .1em; text-transform: uppercase; }
.bm-tiers b em { font-style: normal; font: 600 .72rem var(--display); letter-spacing: .12em; color: var(--dsp-teal); }
.bm-tiers small { display: block; font-size: .8rem; line-height: 1.35; color: var(--muted); }
.bm-tiers .bm-go { margin-top: 6px; min-height: 44px; padding: 0 14px; border: 1px solid var(--dsp-teal); background: rgba(61, 232, 216, .08); color: var(--dsp-teal); font: 700 .74rem var(--display); letter-spacing: .14em; text-transform: uppercase; clip-path: polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 0 100%); }
.bm-tiers .bm-go.is-locked { border-color: #3a4150; color: #8a93a6; background: none; }
.bm-poster { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: start; gap: 18px; padding: 14px 16px; }
.bm-poster figure { margin: 0; display: grid; gap: 8px; align-content: start; }
.bm-poster figure svg { display: block; width: 100%; height: auto; border: 1px solid var(--dsp-hair); }
.bm-poster figcaption { display: grid; gap: 3px; }
.bm-poster figcaption b { font: 700 1rem var(--display); letter-spacing: .12em; text-transform: uppercase; color: var(--text); }
.bm-poster figcaption b em { font-style: normal; margin-left: 8px; font-size: .78rem; color: var(--dsp-teal); }
.bm-poster figcaption small { font-size: .86rem; color: var(--muted); line-height: 1.4; }
`;

// What each tier is and does: placeholder numbers for the owner to judge, none of it is in the rules yet.
const TIERS = [
  { name: 'Bunks', tag: 'Tier 1', sleeps: 4, what: 'Steel bunks in an old room. Sleeps 4.', cost: 'Comes with the room' },
  { name: 'Capsules', tag: 'Tier 2', sleeps: 4, what: 'A plywood box each, a blind and a reading light: they sleep better, shedding 2 more fatigue a night.', cost: '¥8,000 · 2 days' },
  { name: 'Pods', tag: 'Tier 3', sleeps: 6, what: 'Moulded pods three high, frosted doors, the room panelled and lit. Sleeps 6, shedding 4 more fatigue a night.', cost: '¥20,000 · 4 days · the hall at level 2' },
];

export async function runBuild({ open, problems, out, panel }) {
  const art = sectionLife('rb', { d1Tier: 1, d2Tier: 2 });
  const thumb = (k, id) => { const t = dormTiers(id); const r = [30 + k * 660, 30, 620, 340]; return `<svg viewBox="${r.join(' ')}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${t.svg}</svg>`; };
  const ROOMS = [
    ['canteen', 'Canteen', 'rest faster · Brass eating'],
    ['den', 'Den', 'morale · nobody in'],
    ['dorm1', 'Dorm 1 · Bunks', '4 beds · 3 taken', 'is-on'],
    ['dorm2', 'Dorm 2 · Capsules', '4 beds · 4 taken · Gale asleep', 'is-sleep'],
    ['work', 'Work board', 'Valve, Static · Thursday'],
    ['clinic', 'Clinic', 'Mist · hurt, 3 days', 'is-hurt'],
  ];
  const rooms = ROOMS.map(([k, t, s, cls = '']) => { const r = art.rooms[k]; return `<span class="bm-room ${cls}" style="left:${r.x}%;top:${r.y}%;width:${r.w}%;height:${r.h}%"><span class="bm-chip">${t}<small>${s}</small></span></span>`; }).join('');
  const scene = `<div class="ra-scene bm-scene" style="--ar:${art.w / art.h}"><svg viewBox="0 0 ${art.w} ${art.h}" aria-hidden="true" focusable="false">${art.svg}</svg>${rooms}<span class="bm-grow">+ Add a floor<small>3F · two rooms · ¥30,000</small></span></div>`;
  const list = `<ul class="bm-tiers">${TIERS.map((t, k) => `<li class="${k === 0 ? 'is-now' : ''}"><span class="bm-thumb">${thumb(k, `th${k}`)}</span><span><b>${t.name}<em>${k === 0 ? 'Now' : t.tag}</em></b><small>${t.what}</small><small>${t.cost}</small>${k === 1 ? '<button class="bm-go">Upgrade · ¥8,000</button>' : k === 2 ? '<button class="bm-go is-locked">After Capsules</button>' : ''}</span></li>`).join('')}</ul>`;
  const inside = `<div class="rm-head"><button class="cx-back">‹ The compound</button><h2>The Hall · building</h2><p>The Old Town hall · three floors · sleeps 8 · tap a room to change or upgrade it</p></div>
    <div class="hallpage__cols is-build"><div class="hallpage__map"><div class="ra-wrap">${scene}<p class="rm-key"><span>Building: nobody is drawn here; tap a floor to go in and see them</span></p></div></div>
    <div class="hallpage__side">${panel('Dorm 1', 'upgrade', list)}</div></div>`;
  const poster = `<div class="rm-head"><button class="cx-back">‹ The hall</button><h2>Dorm upgrades</h2><p>The same room at three tiers</p></div>
    <div class="bm-poster">${TIERS.map((t, k) => `<figure>${thumb(k, `ps${k}`)}<figcaption><b>${t.name}<em>${t.tag}</em></b><small>${t.what}</small><small>${t.cost}</small></figcaption></figure>`).join('')}</div>`;
  const setInside = (html) => new Function(`document.querySelector('.hx-build').innerHTML = ${JSON.stringify(html)};`);
  const mock = () => document.body.insertAdjacentHTML('beforeend', '<span class="rm-mock">Mockup</span>');
  for (const [name, vp, html] of [['T-build', { width: 1440, height: 900 }, inside], ['T-build-phone', { width: 390, height: 844 }, inside], ['T-tiers', { width: 1440, height: 900 }, poster]]) {
    const p = await open(vp, ['[data-action="hall-building"]']);
    await p.addStyleTag({ content: BUILD_CSS });
    await p.evaluate(setInside(html)); await p.evaluate(mock);
    await p.waitForTimeout(500);
    if (vp.width >= 1100) { const over = await p.evaluate(() => document.documentElement.scrollHeight - window.innerHeight); if (over > 1) problems.push(`${name}: runs ${over}px past one screen`); }
    if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) problems.push(`${name}: the page scrolls sideways`);
    if (vp.width < 700) { await p.evaluate(() => document.querySelector('.ra-scene').scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -90)); }
    await p.screenshot({ path: `${out}${name}.png` });
    if (vp.width < 700) { await p.evaluate(() => document.querySelector('.bm-tiers').scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -130)); await p.screenshot({ path: `${out}${name}-upgrade.png` }); }
    await p.close();
  }
}
