// Mockup (2026-12-09; owner: "Can I see both with the people in it for a mockup"): the hall's inside drawn from above (H1's finish)
// with the crew in it as face tokens, the way runs draw them, placed by what each is doing; floors you add upward, picked from a
// small cross-section strip; then a raid called: everyone able runs out to the posts on the compound. Stills and a recorded clip.
// Run by capture.mjs (ONLY=life). Mockup only.

import { execFileSync } from 'node:child_process';
import { readdirSync, renameSync, rmSync, mkdirSync } from 'node:fs';
import { planHifi } from './roomhifi.mjs';

export const LIFE_CSS = `
.lf-scene { position: relative; }
.lf-t { position: absolute; z-index: 2; display: grid; justify-items: center; gap: 2px; transform: translate(-50%, -21px); transition: left var(--d, 1.4s) linear, top var(--d, 1.4s) linear, opacity .5s; pointer-events: none; }
.lf-face { position: relative; width: 42px; height: 42px; border-radius: 50%; border: 2px solid #8a93a6; background: #0b0d11; box-shadow: 0 4px 10px rgba(0, 0, 0, .7), 0 0 0 2px rgba(0, 0, 0, .5); }
.lf-face > :not(i) { width: 100% !important; height: 100% !important; display: block; border-radius: 50%; overflow: hidden; }
.lf-t b { padding: 1px 6px; background: rgba(9, 11, 15, .84); font: 700 .58rem var(--display); letter-spacing: .12em; text-transform: uppercase; color: #e9eef2; white-space: nowrap; }
.lf-t.is-asleep .lf-face { border-color: #6f86c4; filter: saturate(.6) brightness(.8); }
.lf-t.is-hurt .lf-face { border-color: var(--danger, #ff3d5f); filter: saturate(.55); }
.lf-t.is-busy .lf-face { border-color: var(--dsp-teal); }
.lf-t.is-alarm .lf-face { border-color: #ff3d5f; box-shadow: 0 0 0 3px rgba(255, 61, 95, .35), 0 4px 10px rgba(0, 0, 0, .7); }
.lf-hurt { position: absolute; right: -6px; top: -6px; width: 15px; height: 15px; background: var(--danger, #ff3d5f); border: 1.5px solid #0b0d11; clip-path: polygon(0 0, 70% 0, 100% 30%, 100% 100%, 0 100%); }
.lf-hurt::before, .lf-hurt::after { content: ''; position: absolute; left: 50%; top: 50%; background: #fff; transform: translate(-50%, -50%); }
.lf-hurt::before { width: 9px; height: 2px; } .lf-hurt::after { width: 2px; height: 9px; }
.lf-z { position: absolute; right: -10px; top: -14px; font: 700 .8rem var(--display); color: #9fb3e6; animation: lf-z 2.4s ease-in-out infinite; }
.lf-z + .lf-z { right: -18px; top: -24px; font-size: .62rem; animation-delay: 1.2s; }
@keyframes lf-z { 0% { opacity: 0; transform: translateY(6px); } 40% { opacity: 1; } 100% { opacity: 0; transform: translateY(-10px); } }
.lf-say { position: absolute; z-index: 3; transform: translate(-50%, -100%); margin-top: -30px; padding: 3px 8px; background: #e9eef2; color: #0b0d11; font: 600 .7rem var(--body, sans-serif); white-space: nowrap; clip-path: polygon(0 0, 100% 0, 100% 80%, 56% 80%, 50% 100%, 44% 80%, 0 80%); padding-bottom: 7px; opacity: 0; transition: opacity .3s; }
.lf-say.is-on { opacity: 1; }
.lf-alarm-wash { position: absolute; inset: 0; z-index: 1; pointer-events: none; box-shadow: inset 0 0 80px 20px rgba(255, 40, 70, .55); opacity: 0; }
.lf-alarm-wash.is-on { animation: lf-wash 1s ease-in-out infinite; }
@keyframes lf-wash { 50% { opacity: 1; } }
.lf-banner { position: fixed; left: 50%; top: 128px; z-index: 50; transform: translateX(-50%); display: flex; align-items: center; gap: 14px; padding: 12px 22px; background: linear-gradient(180deg, #3a0f18, #24080e); border: 1px solid #ff3d5f; box-shadow: 0 0 30px rgba(255, 61, 95, .45); font: 700 .95rem var(--display); letter-spacing: .16em; text-transform: uppercase; color: #ffd0da; clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%); }
.lf-banner small { font: 500 .82rem var(--body, sans-serif); letter-spacing: 0; text-transform: none; color: #f2b8c4; }
.lf-banner i { width: 12px; height: 12px; background: #ff3d5f; border-radius: 50%; animation: lf-blink .6s steps(2) infinite; }
@keyframes lf-blink { 50% { opacity: .2; } }
/* the floor picker: the building in section, a storey a row */
.lf-floors { display: grid; gap: 0; padding: 6px 4px 10px; }
.lf-roof { display: flex; align-items: baseline; gap: 10px; margin: 0 10px; padding: 8px 12px 6px; border-top: 3px solid #5a6478; border-left: 2px solid #3a4150; border-right: 2px solid #3a4150; background: repeating-linear-gradient(90deg, transparent 0 18px, rgba(242, 213, 65, .5) 18px 22px, transparent 22px 40px) top / 100% 4px no-repeat; font: 700 .7rem var(--display); letter-spacing: .14em; text-transform: uppercase; color: #8a93a6; }
.lf-roof small, .lf-street small { font: 500 .78rem var(--body, sans-serif); letter-spacing: 0; text-transform: none; color: var(--muted); }
.lf-floor { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; align-items: center; gap: 10px; min-height: 64px; margin: 0 10px; padding: 8px 12px 8px 8px; text-align: left; color: var(--text); font: inherit; background: linear-gradient(180deg, #1c1f26, #15171c); border: 2px solid #3a4150; border-top-width: 0; position: relative; }
.lf-roof + .lf-floor { border-top-width: 2px; }
.lf-floor.is-on { background: linear-gradient(180deg, #17302e, #11201f); border-color: var(--dsp-teal); border-top-width: 2px; box-shadow: 0 0 18px rgba(61, 232, 216, .18); z-index: 1; }
.lf-floor.is-add { border-style: dashed; border-color: #3c6a66; border-top-width: 2px; color: var(--dsp-teal); background: transparent; }
.lf-fl { display: grid; place-items: center; height: 44px; font: 700 1rem var(--display); letter-spacing: .08em; color: #8a93a6; border-right: 1px solid #2c3038; }
.lf-floor.is-on .lf-fl { color: var(--dsp-teal); }
.lf-fn { display: grid; gap: 2px; font: 700 .82rem var(--display); letter-spacing: .1em; text-transform: uppercase; }
.lf-fn small { font: 500 .8rem var(--body, sans-serif); letter-spacing: 0; text-transform: none; color: var(--muted); }
.lf-floor.is-on .lf-fn small { color: #9fd6cf; }
.lf-faces { display: flex; } .lf-faces > span { width: 26px; height: 26px; margin-left: -6px; border-radius: 50%; overflow: hidden; border: 1.5px solid #0b0d11; transition: opacity .4s; }
.lf-faces > span > * { width: 100% !important; height: 100% !important; }
.lf-street { display: flex; align-items: center; gap: 10px; margin: 0 2px; padding: 10px 12px 2px; border-top: 3px solid #3a4252; font: 700 .7rem var(--display); letter-spacing: .14em; text-transform: uppercase; color: #8a93a6; }
.lf-street .lf-faces > span { filter: grayscale(.8) brightness(.7); }
.lf-who { list-style: none; margin: 0; padding: 4px 0 8px; display: grid; }
.lf-who li { display: grid; grid-template-columns: 30px minmax(0, 1fr); align-items: center; gap: 10px; min-height: 44px; padding: 4px 12px; border-bottom: 1px solid #22252b; }
.lf-who li > span:first-child { width: 30px; height: 30px; border-radius: 50%; overflow: hidden; } .lf-who li > span:first-child > * { width: 100% !important; height: 100% !important; }
.lf-who b { font: 700 .8rem var(--display); letter-spacing: .1em; text-transform: uppercase; } .lf-who small { display: block; font-size: .8rem; color: var(--muted); }
.lf-who li.is-hurt small { color: #ff8aa0; } .lf-who li.is-out { opacity: .6; }
.hx-build .hallpage__side { display: grid; gap: 12px; align-content: start; }
.lf-pin { position: absolute; z-index: 40; display: grid; justify-items: center; transform: translate(-50%, -16px); transition: left var(--d, 1.2s) ease-in-out, top var(--d, 1.2s) ease-in-out, opacity .4s; pointer-events: none; }
.lf-pin .lf-face { width: 30px; height: 30px; border-color: var(--dsp-teal); }
.lf-pin b { margin-top: 2px; padding: 0 4px; background: rgba(9, 11, 15, .84); font: 700 .5rem var(--display); letter-spacing: .1em; text-transform: uppercase; color: #e9eef2; }
.lf-cop { position: absolute; z-index: 40; width: 22px; height: 22px; margin: -11px 0 0 -11px; border-radius: 50%; background: #1a2440; border: 2px solid #ff3d5f; display: grid; place-items: center; font: 700 .6rem var(--display); color: #e9eef2; animation: lf-cop .5s steps(2) infinite; transition: left 2.4s linear, top 2.4s linear; }
@keyframes lf-cop { 50% { border-color: #3d7bff; } }
.lf-post { position: absolute; z-index: 39; transform: translate(-50%, 0); margin-top: 18px; padding: 1px 5px; background: rgba(9, 11, 15, .8); font: 600 .5rem var(--display); letter-spacing: .1em; text-transform: uppercase; color: #ffd38a; white-space: nowrap; opacity: 0; transition: opacity .4s; }
.lf-post.is-on { opacity: 1; }
@media (max-width: 699px) {
  .lf-face { width: 26px; height: 26px; border-width: 1.5px; } .lf-t { transform: translate(-50%, -13px); } .lf-t b { font-size: .44rem; padding: 0 3px; }
  .lf-hurt { width: 11px; height: 11px; } .lf-hurt::before { width: 7px; } .lf-hurt::after { height: 7px; }
  .lf-banner { top: 96px; font-size: .72rem; padding: 8px 12px; } .lf-banner small { display: none; }
}
`;

// On the compound: our people come out of the building's door and take the posts; the police come up the street.
export const compoundScript = (P, posts, cops, snap) => `(() => {
  const posts = ${JSON.stringify(posts)}, cops = ${JSON.stringify(cops)}, snap = ${snap};
  const svg = document.querySelector('.hx-build svg.siteplan') || document.querySelector('svg.siteplan');
  const ref = svg.querySelector('[class~="sp-house"]') || svg;
  const m = ref.getScreenCTM();
  const pt = ([x, y]) => { const p = svg.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(m); return [q.x + scrollX, q.y + scrollY]; };
  const faces = ${JSON.stringify(Object.fromEntries(posts.map((p) => [p.i, P[p.i].face])))};
  const names = ${JSON.stringify(Object.fromEntries(posts.map((p) => [p.i, P[p.i].handle])))};
  const door = pt([90, 212]);
  window.__pins = posts.map((p, k) => { const [x, y] = pt(p.at); const el = document.createElement('span'); el.className = 'lf-pin'; el.innerHTML = '<span class="lf-face">' + faces[p.i] + '</span><b>' + names[p.i] + '</b>'; el.style.left = (snap ? x : door[0]) + 'px'; el.style.top = (snap ? y : door[1]) + 'px'; document.body.append(el);
    const lab = document.createElement('span'); lab.className = 'lf-post' + (snap ? ' is-on' : ''); lab.textContent = p.name; lab.style.left = x + 'px'; lab.style.top = y + 'px'; document.body.append(lab);
    return { el, lab, x, y, k }; });
  window.__cops = cops.map((c, k) => { const [x, y] = pt(c); const [gx, gy] = pt([165 + k * 15, 314]); const el = document.createElement('span'); el.className = 'lf-cop'; el.textContent = 'P'; el.style.left = (snap ? gx : x) + 'px'; el.style.top = (snap ? gy : y + 30) + 'px'; document.body.append(el); return { el, gx, gy }; });
  window.__go = async () => { const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    window.__cops.forEach((c) => { c.el.style.left = c.gx + 'px'; c.el.style.top = c.gy + 'px'; });
    for (const p of window.__pins) { await sleep(250); p.el.style.left = p.x + 'px'; p.el.style.top = p.y + 'px'; setTimeout(() => p.lab.classList.add('is-on'), 1200); }
    await sleep(2600); };
})();`;

export async function runLife({ b, open, P, problems, out, panel, state, CSS, vis, tab }) {
  const art = planHifi('rh1', { empty: true, clinic: true, stairs: true });
  const pct = ([x, y]) => [+(x / art.w * 100).toFixed(2), +(y / art.h * 100).toFixed(2)];
  const A = (x, y) => [60 + x, 60 + y]; // the plan's own coordinates to the picture's
  const SP = Object.fromEntries(Object.entries({ ...art.spots, d1: A(233, 480), d2: A(705, 480), midLow: A(480, 600), clinicIn: A(600, 600), workIn: A(330, 900) }).map(([k, v]) => [k, pct(v)]));
  // Who is where, now (evening): index into P (the Crew tab's order: Spool, Hex, Mist, Valve, Gale, Brass, Static)
  const PEOPLE = [
    { i: 2, at: 'clinic0', st: 'hurt', where: 'Clinic · hurt, healing twice as fast · 3 days' },
    { i: 4, at: 'bed4', st: 'asleep', where: 'Dorm 2 · asleep' },
    { i: 3, at: 'board', st: 'busy', where: 'Work board · going over Thursday' },
    { i: 6, at: 'seat3', st: 'busy', where: 'Work board · on the terminal' },
    { i: 5, floor: 1, where: '1F · Canteen · resting faster' },
    { i: 0, out: true, where: 'Out on a job · back Thu' },
    { i: 1, out: true, where: 'Out on a job · back Thu' },
  ];
  const here = PEOPLE.filter((p) => p.at);
  const face = (i, cls = '') => `<span class="${cls}">${P[i].face}</span>`;
  const token = (p) => `<span class="lf-t is-${p.st}" data-i="${p.i}" style="left:${SP[p.at][0]}%;top:${SP[p.at][1]}%;${p.hidden ? 'opacity:0' : ''}"><span class="lf-face">${P[p.i].face}${p.st === 'hurt' ? '<i class="lf-hurt"></i>' : ''}</span>${p.st === 'asleep' ? '<i class="lf-z">z</i><i class="lf-z">z</i>' : ''}<b>${P[p.i].handle}</b></span>`;
  const scene = `<div class="ra-scene lf-scene" style="--ar:${art.w / art.h}"><svg viewBox="0 0 ${art.w} ${art.h}" aria-hidden="true" focusable="false">${art.svg}</svg>${here.map(token).join('')}${token({ i: 5, at: 'stairTop', st: 'idle', hidden: true })}<span class="lf-say" data-say></span><div class="lf-alarm-wash"></div></div>`;
  const floors = `<div class="lf-floors">
    <div class="lf-roof"><span>Roof</span><small>the rooftop nest goes here</small></div>
    <button class="lf-floor is-add"><span class="lf-fl">2F</span><span class="lf-fn">Add a floor<small>8 squares · ¥30,000</small></span><span></span></button>
    <button class="lf-floor" data-fl="1"><span class="lf-fl">1F</span><span class="lf-fn">Canteen · Den<small data-count="1">1 here</small></span><span class="lf-faces" data-faces="1">${face(5)}</span></button>
    <button class="lf-floor is-on" data-fl="0"><span class="lf-fl">GF</span><span class="lf-fn">Dorms · Work board · Clinic<small data-count="0">4 here · you're looking at it</small></span><span class="lf-faces" data-faces="0">${here.map((p) => face(p.i)).join('')}</span></button>
    <div class="lf-street"><span>Out</span><span class="lf-faces">${face(0)}${face(1)}</span><small>on a job · back Thu</small></div>
  </div>`;
  const who = `<ul class="lf-who">${PEOPLE.map((p) => `<li class="${p.st === 'hurt' ? 'is-hurt' : ''}${p.out ? ' is-out' : ''}" data-who="${p.i}">${face(p.i)}<span><b>${P[p.i].handle}</b><small>${p.where}</small></span></li>`).join('')}</ul>`;
  const inside = `<div class="rm-head"><button class="cx-back">‹ The compound</button><h2>The Room · ground floor</h2><p>The Old Town hall · sleeps 7 of 8 · 4 here, 1 upstairs, 2 out</p></div>
    <div class="hallpage__cols is-build"><div class="hallpage__map"><div class="ra-wrap">${scene}<p class="rm-key"><span>Dorm 1 · Dorm 2 · Work board · Clinic · the stair up</span><span>Tap someone to open them, a room to change it</span></p></div></div>
    <div class="hallpage__side">${panel('Floors', 'the building', floors)}${panel('Who\'s where', 'now', who)}</div></div>`;

  // The raid: where our people go on the compound (data/sites.js stands, Old Town at level 1), and the police at the gate.
  const POSTS = [{ i: 3, at: [148, 286], name: 'Gate post' }, { i: 6, at: [212, 286], name: 'Gate post' }, { i: 5, at: [90, 114], name: 'Rooftop nest' }, { i: 4, at: [90, 222], name: 'Window' }];
  const COPS = [[160, 352], [180, 360], [200, 352]];

  // In the page: the choreography, written once, used for the clip and to set the stills.
  const PAGE = `(() => {
    const SP = ${JSON.stringify(SP)};
    const tok = (i) => document.querySelector('.lf-t[data-i="' + i + '"]');
    const go = (i, at, s = 1.4) => { const t = tok(i); if (!t) return; t.style.setProperty('--d', s + 's'); t.style.left = SP[at][0] + '%'; t.style.top = SP[at][1] + '%'; };
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const dist = (a, b) => Math.hypot((SP[a][0] - SP[b][0]) * 1.0, (SP[a][1] - SP[b][1]) * 1.0);
    const walk = async (i, route, speed = 9) => { for (let k = 1; k < route.length; k++) { const s = Math.max(.35, dist(route[k - 1], route[k]) / speed); go(i, route[k], s); await sleep(s * 1000); } };
    const say = (i, text, ms = 2200) => { const t = tok(i), b = document.querySelector('[data-say]'); b.textContent = text; b.style.left = t.style.left; b.style.top = t.style.top; b.classList.add('is-on'); setTimeout(() => b.classList.remove('is-on'), ms); };
    const where = (i, text) => { const el = document.querySelector('[data-who="' + i + '"] small'); if (el) el.textContent = text; };
    window.__life = {
      async idle() {
        await sleep(600);
        // Static gets up from the terminal and goes to sit with Mist in the Clinic
        tok(6).classList.remove('is-busy'); walk(6, ['seat3', 'workIn', 'midLow', 'clinicIn', 'clinicChair']).then(() => { where(6, 'Clinic · sitting with Mist'); say(6, 'Brought you noodles.'); });
        await sleep(900);
        // Valve leaves the board and sits at the table
        walk(3, ['board', 'seat0']).then(() => where(3, 'Work board · at the table'));
        await sleep(1400);
        // Brass comes down the stair from the Canteen
        const t = tok(5); t.style.opacity = 1;
        document.querySelector('[data-faces="1"]').innerHTML = ''; document.querySelector('[data-count="1"]').textContent = 'nobody here';
        document.querySelector('[data-faces="0"]').insertAdjacentHTML('beforeend', document.querySelector('[data-who="5"] > span:first-child').outerHTML);
        document.querySelector('[data-count="0"]').textContent = "5 here · you're looking at it";
        await walk(5, ['stairTop', 'stairFoot', 'seat2'], 8); where(5, 'Work board · at the table'); say(5, 'Who ate the last bun?', 1800);
        await sleep(2000);
      },
      async alarm() {
        document.body.insertAdjacentHTML('beforeend', '<div class="lf-banner"><i></i>Raid · police at the front gate<small>Hold the hall: everyone able to their posts</small></div>');
        document.querySelector('.lf-alarm-wash').classList.add('is-on');
        document.querySelectorAll('.lf-t').forEach((t) => { if (!t.classList.contains('is-hurt')) { t.classList.remove('is-asleep', 'is-busy'); t.classList.add('is-alarm'); t.querySelectorAll('.lf-z').forEach((z) => z.remove()); } });
        where(4, 'Up · to the window'); where(2, 'Clinic · hurt, stays in bed');
        await sleep(500);
        await Promise.all([walk(4, ['bed4', 'side4', 'd2', 'clinicIn', 'midLow', 'workIn', 'door'], 15), walk(6, ['clinicChair', 'clinicIn', 'midLow', 'workIn', 'door'], 13), walk(3, ['seat0', 'workIn', 'door'], 12), walk(5, ['seat2', 'workIn', 'door'], 12)]);
        await sleep(700);
      },
    };
  })();`;
  const COMPOUND = (posts, cops, snap) => compoundScript(P, posts, cops, snap);

  const setInside = (html) => new Function(`document.querySelector('.hx-build').innerHTML = ${JSON.stringify(html)};`);
  const mock = () => document.body.insertAdjacentHTML('beforeend', '<span class="rm-mock">Mockup</span>');

  // ---- stills: the floor now, on a desktop and a phone; the raid's posts on the compound
  for (const [name, vp] of [['L-home', { width: 1440, height: 900 }], ['L-home-phone', { width: 390, height: 844 }]]) {
    const p = await open(vp, ['[data-action="hall-building"]']);
    await p.addStyleTag({ content: LIFE_CSS });
    await p.evaluate(setInside(inside)); await p.evaluate(PAGE); await p.evaluate(mock);
    await p.waitForTimeout(400);
    if (vp.width >= 1100) { const over = await p.evaluate(() => document.documentElement.scrollHeight - window.innerHeight); if (over > 1) problems.push(`${name}: runs ${over}px past one screen`); }
    if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) problems.push(`${name}: the page scrolls sideways`);
    if (vp.width < 700) { await p.evaluate(() => document.querySelector('.ra-scene').scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -90)); }
    await p.screenshot({ path: `${out}${name}.png` });
    if (vp.width < 700) { await p.evaluate(() => document.querySelector('.lf-floors').scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -70)); await p.screenshot({ path: `${out}${name}-floors.png` }); }
    await p.close();
  }
  { const p = await open({ width: 1440, height: 900 }, [tab('build')]);
    await p.addStyleTag({ content: LIFE_CSS });
    await p.evaluate(COMPOUND(POSTS, COPS, true)); await p.evaluate(mock);
    await p.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<div class="lf-banner"><i></i>Raid · police at the front gate<small>Valve and Static on the gate, Brass on the roof, Gale at the window · Mist stays in the Clinic</small></div>'));
    await p.waitForTimeout(400); await p.screenshot({ path: `${out}L-raid-posts.png` }); await p.close();
  }

  // ---- the clip: the floor for a few seconds, the raid called, out to the posts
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
  await p.addStyleTag({ content: CSS }); await p.addStyleTag({ content: LIFE_CSS });
  const compound = await p.evaluate(() => document.querySelector('.hx-build').innerHTML);
  await p.evaluate(setInside(inside)); await p.evaluate(PAGE); await p.evaluate(mock);
  await p.waitForTimeout(500);
  const start = (Date.now() - t0) / 1000;
  await p.evaluate(() => window.__life.idle());
  await p.evaluate(() => window.__life.alarm());
  await p.evaluate(setInside(compound)); await p.waitForTimeout(150);
  await p.evaluate(COMPOUND(POSTS, COPS, false));
  await p.evaluate(() => window.__go());
  await p.waitForTimeout(1500);
  await ctx.close();
  const webm = readdirSync(vdir).find((f) => f.endsWith('.webm'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(start.toFixed(2)), '-i', `${vdir}${webm}`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', `${out}L-clip.mp4`]);
  rmSync(vdir, { recursive: true, force: true });
}
