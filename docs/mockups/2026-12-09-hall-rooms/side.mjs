// Mockup (2026-12-09; owner: "What about the sideview?"): the hall as a cross-section, three storeys with the crew in it as little
// figures (their face token for a head, as on runs, on a small body), walking, sitting, asleep in a bunk, hurt in the Clinic; the
// way between floors a fire escape up the outside; then a raid called: one up to the rooftop nest, the rest down and out to the
// posts on the compound. The same people and the same raid as L, to compare. Run by capture.mjs (ONLY=side). Mockup only.

import { execFileSync } from 'node:child_process';
import { readdirSync, rmSync, mkdirSync } from 'node:fs';
import { sectionLife } from './roomhifi.mjs';
import { LIFE_CSS, compoundScript } from './life.mjs';

// --u: one unit of the picture (it is 1560 wide), so a figure keeps its size against the rooms at any width.
export const SIDE_CSS = `
.sv-scene { container-type: inline-size; overflow: hidden; }
.sv-scene { --u: calc(100cqw / 1560); }
.sv-p { position: absolute; z-index: 2; width: 0; height: 0; pointer-events: none; transition: left var(--d, 1s) linear, top var(--d, 1s) linear, opacity .5s; }
.sv-legs, .sv-torso { display: block; overflow: visible; }
.sv-legs { position: absolute; left: calc(-20 * var(--u)); bottom: 0; width: calc(40 * var(--u)); height: calc(54 * var(--u)); }
.sv-up { position: absolute; left: 0; bottom: calc(50 * var(--u)); transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; }
.sv-torso { width: calc(44 * var(--u)); height: calc(60 * var(--u)); margin-top: calc(-10 * var(--u)); }
.sv-scene .sv-p .lf-face { width: calc(74 * var(--u)); height: calc(74 * var(--u)); border-width: max(1.5px, calc(4 * var(--u))); z-index: 1; box-shadow: 0 2px 6px rgba(0, 0, 0, .7); }
.sv-scene .sv-p .lf-hurt { width: max(10px, calc(26 * var(--u))); height: max(10px, calc(26 * var(--u))); right: calc(-10 * var(--u)); top: calc(-10 * var(--u)); }
.sv-p b { position: absolute; left: 0; top: calc(6 * var(--u)); transform: translateX(-50%); padding: 0 calc(8 * var(--u)); background: rgba(9, 11, 15, .84); font: 700 max(8px, calc(19 * var(--u))) var(--display); letter-spacing: .1em; text-transform: uppercase; color: #e9eef2; white-space: nowrap; }
.sv-p .leg, .sv-p .arm { transform-box: fill-box; transform-origin: 50% 0; }
.sv-p.is-walk .leg-a, .sv-p.is-walk .arm-b { animation: sv-swing .5s ease-in-out infinite alternate; }
.sv-p.is-walk .leg-b, .sv-p.is-walk .arm-a { animation: sv-swing .5s ease-in-out infinite alternate-reverse; }
.sv-p.is-walk .sv-up { animation: sv-bob .25s ease-in-out infinite alternate; }
@keyframes sv-swing { from { transform: rotate(-24deg); } to { transform: rotate(24deg); } }
@keyframes sv-bob { to { transform: translate(-50%, calc(-3 * var(--u))); } }
.sv-p .sit, .sv-p .sv-bump { display: none; }
.sv-p.is-sit .stand { display: none; } .sv-p.is-sit .sit { display: inline; }
.sv-p.is-left .sv-legs, .sv-p.is-left .sv-torso { transform: scaleX(-1); }
.sv-p.is-lie .sv-legs, .sv-p.is-lie .sv-torso { display: none; }
.sv-p.is-lie .sv-up { bottom: calc(-37 * var(--u)); }
.sv-p.is-lie .sv-bump { display: block; position: absolute; left: calc(26 * var(--u)); top: calc(-16 * var(--u)); width: calc(150 * var(--u)); height: calc(28 * var(--u)); border-radius: calc(14 * var(--u)) calc(14 * var(--u)) calc(4 * var(--u)) calc(4 * var(--u)); background: linear-gradient(180deg, rgba(255, 255, 255, .18), rgba(0, 0, 0, .25)), var(--blanket); box-shadow: 0 2px 4px rgba(0, 0, 0, .5); }
.sv-p.is-lie b { top: calc(40 * var(--u)); }
.sv-p.is-asleep .lf-face { border-color: #6f86c4; filter: saturate(.6) brightness(.8); }
.sv-p.is-hurt .lf-face { border-color: var(--danger, #ff3d5f); filter: saturate(.55); }
.sv-p.is-busy .lf-face { border-color: var(--dsp-teal); }
.sv-p.is-alarm .lf-face { border-color: #ff3d5f; box-shadow: 0 0 0 calc(6 * var(--u)) rgba(255, 61, 95, .35); }
.sv-p .lf-z { right: auto; left: calc(40 * var(--u)); top: calc(-60 * var(--u)); font-size: max(9px, calc(30 * var(--u))); }
.sv-p .lf-z + .lf-z { left: calc(60 * var(--u)); top: calc(-80 * var(--u)); font-size: max(7px, calc(22 * var(--u))); }
.sv-scene .lf-say { margin-top: calc(-200 * var(--u)); font-size: max(10px, calc(24 * var(--u))); }
.sv-grow { position: absolute; z-index: 3; left: 44%; top: 4.6%; transform: translateX(-50%); padding: calc(10 * var(--u)) calc(22 * var(--u)); min-height: 44px; display: flex; align-items: center; gap: 8px; border: 2px dashed #3c6a66; background: rgba(10, 22, 22, .72); color: var(--dsp-teal); font: 700 max(10px, calc(22 * var(--u))) var(--display); letter-spacing: .12em; text-transform: uppercase; white-space: nowrap; }
.sv-grow small { font: 500 max(10px, calc(20 * var(--u))) var(--body, sans-serif); letter-spacing: 0; text-transform: none; color: #9fd6cf; }
.sv-fl { position: absolute; z-index: 1; left: 8.9%; padding: 2px 6px; background: rgba(9, 11, 15, .8); font: 700 max(9px, calc(22 * var(--u))) var(--display); letter-spacing: .1em; color: #8a93a6; }
.sv-gw { list-style: none; margin: 0; padding: 4px 0 8px; display: grid; }
.sv-gw li { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; align-items: center; gap: 10px; min-height: 48px; padding: 4px 12px; border-bottom: 1px solid #22252b; }
.sv-gw li > span:first-child { display: grid; place-items: center; height: 36px; font: 700 .9rem var(--display); color: #8a93a6; border: 1px solid #2c3038; }
.sv-gw b { font: 700 .8rem var(--display); letter-spacing: .1em; text-transform: uppercase; } .sv-gw small { display: block; font-size: .8rem; color: var(--muted); }
.sv-gw li.is-add { color: var(--dsp-teal); } .sv-gw li.is-add > span:first-child { border-style: dashed; border-color: #3c6a66; color: var(--dsp-teal); }
.sv-gw em { font-style: normal; font: 600 .78rem var(--display); color: #ffd38a; }
@media (max-width: 699px) { .sv-grow { top: 2%; } }
`;

// A body: the torso (shirt in their colour, arms), and the legs, standing or sitting. Drawn facing right; .is-left mirrors it.
const torso = (shirt, skin) => `<svg class="sv-torso" viewBox="0 0 44 60" aria-hidden="true">
  <rect class="arm arm-b" x="4" y="8" width="8" height="40" rx="4" fill="${shirt}" style="filter:brightness(.7)"/><circle cx="8" cy="48" r="4.5" fill="${skin}" style="filter:brightness(.8)"/>
  <path d="M8 14Q8 4 22 4Q36 4 36 14L38 58H6Z" fill="${shirt}"/><path d="M8 14Q8 4 22 4Q36 4 36 14L38 58H6Z" fill="url(#sv-shade)"/>
  <rect class="arm arm-a" x="30" y="8" width="8" height="40" rx="4" fill="${shirt}"/><circle cx="34" cy="48" r="4.5" fill="${skin}"/></svg>`;
const legs = (pants) => `<svg class="sv-legs" viewBox="0 0 40 54" aria-hidden="true">
  <g class="stand"><g class="leg leg-b"><rect x="11" y="0" width="9" height="48" rx="3" fill="${pants}" style="filter:brightness(.7)"/><path d="M10 46h12q6 0 6 6H10z" fill="#14161b"/></g>
  <g class="leg leg-a"><rect x="20" y="0" width="9" height="48" rx="3" fill="${pants}"/><path d="M19 46h12q6 0 6 6H19z" fill="#0b0d11"/></g></g>
  <g class="sit"><path d="M10 -4h34v11H10z" fill="${pants}"/><rect x="35" y="2" width="9" height="46" rx="3" fill="${pants}" style="filter:brightness(.85)"/><path d="M34 46h12q6 0 6 6H34z" fill="#0b0d11"/></g></svg>`;

export async function runSide({ b, open, P, problems, out, panel, state, CSS, vis, tab }) {
  const art = sectionLife('rl');
  const SP = art.spots; // in the picture's own units; the page turns them into percentages
  const pct = ([x, y]) => [+(x / art.w * 100).toFixed(3), +(y / art.h * 100).toFixed(3)];
  // Who is where, now (evening); i indexes P (the Crew tab's order: Spool, Hex, Mist, Valve, Gale, Brass, Static). The same as L.
  const LOOK = { 2: ['#8a3046', '#2a2f38', '#9fc3d6'], 4: ['#3a4a5a', '#20242c', '#55407a'], 3: ['#c9a46a', '#2a2f38'], 6: ['#1d6070', '#1a1d24'], 5: ['#7a2a30', '#2a2f38'] };
  const PEOPLE = [
    { i: 2, at: 'clinicBed', st: 'hurt', pose: 'lie', where: 'Clinic · hurt, healing twice as fast · 3 days' },
    { i: 4, at: 'galeBed', st: 'asleep', pose: 'lie', where: 'Dorm 2 · asleep' },
    { i: 3, at: 'board', st: 'busy', pose: 'stand', left: true, where: 'Work board · going over Thursday' },
    { i: 6, at: 'terminal', st: 'busy', pose: 'sit', where: 'Work board · on the terminal' },
    { i: 5, at: 'bench', st: 'idle', pose: 'sit', where: '2F · Canteen · resting faster' },
    { i: 0, out: true, where: 'Out on a job · back Thu' },
    { i: 1, out: true, where: 'Out on a job · back Thu' },
  ];
  const here = PEOPLE.filter((p) => p.at);
  const face = (i) => `<span>${P[i].face}</span>`;
  const fig = (p) => { const [sh, pa, bl] = LOOK[p.i]; const [x, y] = pct(SP[p.at]); return `<span class="sv-p is-${p.st} is-${p.pose}${p.left ? ' is-left' : ''}" data-i="${p.i}" style="left:${x}%;top:${y}%;--blanket:${bl ?? sh}">${legs(pa)}<span class="sv-bump"></span><span class="sv-up"><span class="lf-face">${P[p.i].face}${p.st === 'hurt' ? '<i class="lf-hurt"></i>' : ''}</span>${torso(sh, '#c99a78')}</span>${p.st === 'asleep' ? '<i class="lf-z">z</i><i class="lf-z">z</i>' : ''}<b>${P[p.i].handle}</b></span>`; };
  const shade = '<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="sv-shade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient></defs></svg>';
  const fl = ['2F', '1F', 'GF'].map((t, k) => `<span class="sv-fl" style="top:${pct([0, [300, 668, 1036][k]])[1]}%">${t}</span>`).join('');
  const scene = `<div class="ra-scene lf-scene sv-scene" style="--ar:${art.w / art.h}">${shade}<svg viewBox="0 0 ${art.w} ${art.h}" aria-hidden="true" focusable="false">${art.svg}</svg>${fl}<span class="sv-grow">+ Add a floor<small>3F · two rooms · ¥30,000</small></span>${here.map(fig).join('')}<span class="lf-say" data-say></span><div class="lf-alarm-wash"></div></div>`;
  const who = `<ul class="lf-who">${PEOPLE.map((p) => `<li class="${p.st === 'hurt' ? 'is-hurt' : ''}${p.out ? ' is-out' : ''}" data-who="${p.i}">${face(p.i)}<span><b>${P[p.i].handle}</b><small>${p.where}</small></span></li>`).join('')}</ul>`;
  const grow = `<ul class="sv-gw">
    <li class="is-add"><span>3F</span><span><b>Add a floor</b><small>two rooms · the fire escape goes up with it</small></span><em>¥30,000</em></li>
    <li><span>2F</span><span><b>Canteen · Den</b><small>resting faster · morale</small></span><em></em></li>
    <li><span>1F</span><span><b>Dorm 1 · Dorm 2</b><small>sleeps 8 · 7 beds taken</small></span><em></em></li>
    <li><span>GF</span><span><b>Work board · Clinic</b><small>planning · healing twice as fast</small></span><em></em></li>
    <li><span>⌂</span><span><b>Roof</b><small>the rooftop nest · a post in a raid</small></span><em></em></li></ul>`;
  const inside = `<div class="rm-head"><button class="cx-back">‹ The compound</button><h2>The Hall · side view</h2><p>The Old Town hall · three floors · sleeps 7 of 8 · 5 in, 2 out</p></div>
    <div class="hallpage__cols is-build"><div class="hallpage__map"><div class="ra-wrap">${scene}<p class="rm-key"><span>Every floor at once · the fire escape is the stair</span><span>Tap someone to open them, a room to change it</span></p></div></div>
    <div class="hallpage__side">${panel('Who\'s where', 'now', who)}${panel('Floors', 'the building', grow)}</div></div>`;

  // The raid's posts on the compound (data/sites.js stands, Old Town): the roof is the climber's; the same gate pair as in L.
  const POSTS = [{ i: 3, at: [148, 286], name: 'Gate post' }, { i: 6, at: [212, 286], name: 'Gate post' }, { i: 4, at: [90, 114], name: 'Rooftop nest' }, { i: 5, at: [90, 222], name: 'Window' }];
  const COPS = [[160, 352], [180, 360], [200, 352]];

  // The choreography, in the page. Routes are lists of spots; speed is in picture units a second.
  const PAGE = `(() => {
    const SP = ${JSON.stringify(SP)}, W = ${art.w}, H = ${art.h};
    const fig = (i) => document.querySelector('.sv-p[data-i="' + i + '"]');
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const pose = (i, p) => { const f = fig(i); if (!f) return; f.classList.remove('is-stand', 'is-walk', 'is-sit', 'is-lie'); f.classList.add('is-' + p); };
    const place = (i, at, s) => { const f = fig(i); if (!f) return; f.style.setProperty('--d', s + 's'); f.style.left = (SP[at][0] / W * 100) + '%'; f.style.top = (SP[at][1] / H * 100) + '%'; };
    const walk = async (i, route, speed = 260, end = 'stand') => {
      const f = fig(i); if (!f) return;
      pose(i, 'walk');
      for (let k = 1; k < route.length; k++) {
        const a = SP[route[k - 1]], b = SP[route[k]];
        if (b[0] !== a[0]) f.classList.toggle('is-left', b[0] < a[0]);
        const s = Math.max(.25, Math.hypot(b[0] - a[0], b[1] - a[1]) / speed);
        place(i, route[k], s); await sleep(s * 1000);
      }
      pose(i, end);
    };
    const say = (i, text, ms = 2200) => { const f = fig(i), b = document.querySelector('[data-say]'); b.textContent = text; b.style.left = f.style.left; b.style.top = f.style.top; b.classList.add('is-on'); setTimeout(() => b.classList.remove('is-on'), ms); };
    const where = (i, text) => { const el = document.querySelector('[data-who="' + i + '"] small'); if (el) el.textContent = text; };
    const fe = (from, to) => { const r = []; if (from < to) { for (let k = from; k < to; k++) r.push('land' + k, 'half' + k); r.push('land' + to); } else { for (let k = from; k > to; k--) r.push('land' + k, 'half' + (k - 1)); r.push('land' + to); } return r; };
    window.__side = {
      async idle() {
        await sleep(600);
        // Static gets up from the terminal and goes through to the Clinic to sit with Mist
        fig(6).classList.remove('is-busy');
        walk(6, ['terminal', 'gMid', 'clinicChair'], 240, 'sit').then(() => { fig(6).classList.add('is-left'); where(6, 'Clinic · sitting with Mist'); say(6, 'Brought you noodles.'); });
        await sleep(1200);
        // Valve takes the terminal
        walk(3, ['board', 'terminal'], 200, 'sit').then(() => { fig(3).classList.remove('is-left'); where(3, 'Work board · on the terminal'); });
        await sleep(400);
        // Brass comes down from the Canteen: through the Den, out onto the fire escape, down two floors, in through the Clinic
        fig(5).classList.remove('is-left');
        where(5, 'On the fire escape · coming down');
        await walk(5, ['bench', 'f2Mid', 'f2Door', 'landIn1', ...fe(1, 3), 'landIn3', 'gDoor', 'clinicIn', 'gMid', 'board'], 330);
        fig(5).classList.add('is-left'); where(5, 'Work board · on Thursday'); say(5, 'Who ate the last bun?', 1800);
        await sleep(2200);
      },
      async alarm() {
        document.body.insertAdjacentHTML('beforeend', '<div class="lf-banner"><i></i>Raid · police at the front gate<small>Hold the hall: everyone able to their posts</small></div>');
        document.querySelector('.lf-alarm-wash').classList.add('is-on');
        document.querySelectorAll('.sv-p').forEach((f) => { if (!f.classList.contains('is-hurt')) { f.classList.remove('is-asleep', 'is-busy'); f.classList.add('is-alarm'); f.querySelectorAll('.lf-z').forEach((z) => z.remove()); } });
        where(4, 'Up the fire escape · to the roof'); where(2, 'Clinic · hurt, stays in bed');
        await sleep(500);
        // Gale out of the bunk and up the outside to the rooftop nest; the rest down and out of the front door
        pose(4, 'stand'); place(4, 'galeLadder', .4); await sleep(400);
        await Promise.all([
          walk(4, ['galeLadder', 'f1Door', 'landIn2', ...fe(2, 0), 'landIn0', 'roofIn', 'nest'], 520).then(() => fig(4).classList.add('is-left')),
          walk(6, ['clinicChair', 'gMid', 'frontDoor', 'outL'], 460),
          walk(3, ['terminal', 'frontDoor', 'outL'], 440),
          walk(5, ['board', 'frontDoor', 'outL'], 460),
        ]);
        await sleep(700);
      },
    };
  })();`;
  const COMPOUND = (posts, cops, snap) => compoundScript(P, posts, cops, snap);
  const setInside = (html) => new Function(`document.querySelector('.hx-build').innerHTML = ${JSON.stringify(html)};`);
  const mock = () => document.body.insertAdjacentHTML('beforeend', '<span class="rm-mock">Mockup</span>');
  const css = async (p) => { await p.addStyleTag({ content: LIFE_CSS }); await p.addStyleTag({ content: SIDE_CSS }); };

  // ---- stills: now, on a desktop and a phone (whole, and the phone zoomed to one floor by pinching); mid-raid on the escape
  for (const [name, vp] of [['S-home', { width: 1440, height: 900 }], ['S-home-phone', { width: 390, height: 844 }]]) {
    const p = await open(vp, ['[data-action="hall-building"]']);
    await css(p);
    await p.evaluate(setInside(inside)); await p.evaluate(PAGE); await p.evaluate(mock);
    await p.waitForTimeout(400);
    if (vp.width >= 1100) { const over = await p.evaluate(() => document.documentElement.scrollHeight - window.innerHeight); if (over > 1) problems.push(`${name}: runs ${over}px past one screen`); }
    if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) problems.push(`${name}: the page scrolls sideways`);
    if (vp.width < 700) { await p.evaluate(() => document.querySelector('.ra-scene').scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -90)); }
    await p.screenshot({ path: `${out}${name}.png` });
    if (vp.width < 700) {
      // a pinch on the ground floor: the scene at three times the width, panned to the Work board and the Clinic
      await p.evaluate(() => { const s = document.querySelector('.sv-scene'); const w = s.parentElement; w.style.cssText = 'display:block;overflow:auto;height:62vh;width:100%'; s.style.width = '280%'; s.style.maxWidth = 'none'; w.scrollLeft = 60; w.scrollTop = 300; w.scrollIntoView({ block: 'start' }); scrollBy(0, -90); });
      await p.waitForTimeout(200); await p.screenshot({ path: `${out}${name}-zoom.png` });
    }
    await p.close();
  }
  { const p = await open({ width: 1440, height: 900 }, [tab('build')]);
    await css(p);
    await p.evaluate(COMPOUND(POSTS, COPS, true)); await p.evaluate(mock);
    await p.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<div class="lf-banner"><i></i>Raid · police at the front gate<small>Valve and Static on the gate, Gale on the roof, Brass at the window · Mist stays in the Clinic</small></div>'));
    await p.waitForTimeout(400); await p.screenshot({ path: `${out}S-raid-posts.png` }); await p.close();
  }

  // ---- the clip: a while in the hall, the raid called, out to the posts
  const vdir = `${out}.video/`; rmSync(vdir, { recursive: true, force: true }); mkdirSync(vdir, { recursive: true });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: vdir, size: { width: 1440, height: 900 } } });
  const t0 = Date.now();
  const p = await ctx.newPage();
  p.on('pageerror', (e) => problems.push('clip: ' + e.stack.split('\n').slice(0, 3).join(' | ')));
  await p.goto('http://localhost:5198/');
  await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, state);
  await p.reload(); await p.waitForTimeout(800);
  await vis(p, '[data-action="nav"][data-id="tong"]').click();
  await vis(p, '[data-action="hall-page"][data-id="oldTown"]').click(); await p.waitForTimeout(300);
  await vis(p, tab('build')).click(); await p.waitForTimeout(300);
  await p.addStyleTag({ content: CSS }); await css(p);
  const compound = await p.evaluate(() => document.querySelector('.hx-build').innerHTML);
  await p.evaluate(setInside(inside)); await p.evaluate(PAGE); await p.evaluate(mock);
  await p.waitForTimeout(500);
  const start = (Date.now() - t0) / 1000;
  await p.evaluate(() => window.__side.idle());
  await p.evaluate(() => window.__side.alarm());
  await p.evaluate(setInside(compound)); await p.waitForTimeout(150);
  await p.evaluate(COMPOUND(POSTS, COPS, false));
  await p.evaluate(() => window.__go());
  await p.waitForTimeout(1500);
  await ctx.close();
  const webm = readdirSync(vdir).find((f) => f.endsWith('.webm'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(start.toFixed(2)), '-i', `${vdir}${webm}`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', `${out}S-clip.mp4`]);
  rmSync(vdir, { recursive: true, force: true });
}
