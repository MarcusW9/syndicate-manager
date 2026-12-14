// Mockup (2026-12-09; owner: "yes build the option 1 mockup"): mockup S again (the hall as a cross-section, the crew living in
// it, then a raid called), with the face tokens on bodies replaced by people drawn in profile from their own face data
// (figure.mjs): the owner's objection to S was "the portraits on the body's that looks goofy". The same building, the same
// people, the same moves as S, so the two clips compare. Run by capture.mjs (ONLY=figures). Mockup only.

import { execFileSync } from 'node:child_process';
import { readdirSync, rmSync, mkdirSync } from 'node:fs';
import { sectionLife, STAIR_TREADS } from './roomhifi.mjs';
import { LIFE_CSS, compoundScript } from './life.mjs';
import { SIDE_CSS } from './side.mjs';
import { figure, PF_CSS, PF_RIG, buildGeo } from './figure.mjs';
import { makeItem } from '../../../src/core/gear.js';

// Each runner's weapon in the armour views (2026-12-10): items made by the game (core/gear.js makeItem), drawn by ui/art.js gearArt.
export const ARMS = { Mist: ['rifle', 'custom'], Gale: ['bow', 'standard'], Valve: ['nunchaku', 'standard'], Static: ['pistol', 'verified'], Brass: ['rifle', 'standard'], Spool: ['pistol', 'standard'], Hex: ['rifle', 'premium'] };

const CARD_CSS = `
.pf-card { position: absolute; z-index: 4; transform: translate(-50%, calc(-100% - 240 * var(--u))); display: grid; grid-template-columns: 36px minmax(0, 1fr); gap: 8px; align-items: center; min-width: 170px; padding: 6px 10px 6px 6px; background: linear-gradient(180deg, #1c1f26, #121419); border: 1px solid var(--dsp-teal, #3de8d8); clip-path: polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 0 100%); }
.pf-card > span:first-child > * { width: 36px !important; height: 36px !important; display: block; border-radius: 50%; overflow: hidden; }
.pf-card b { display: block; font: 700 .72rem var(--display); letter-spacing: .12em; text-transform: uppercase; color: #e9eef2; } .pf-card small { display: block; font-size: .72rem; color: #9fd6cf; white-space: nowrap; }
.pf.is-picked .pf-svg { filter: drop-shadow(0 0 calc(4 * var(--u)) rgba(61, 232, 216, .9)); }
.pf .pf-ring { display: none; position: absolute; left: 0; top: 0; width: calc(70 * var(--u)); height: calc(12 * var(--u)); transform: translate(-50%, -50%); border: max(1px, calc(3 * var(--u))) solid var(--dsp-teal, #3de8d8); border-radius: 50%; }
.pf.is-picked .pf-ring { display: block; }
`;

export async function runFigures({ b, open, P, problems, out, panel, state, CSS, vis, tab, build = 'real', baseOnly = false, style = 'cute', stairsCam = false }) {
  // file names: F for the build as first made; G-…-<build> for the other body shapes (2026-12-10)
  const N = build === 'real' ? { home: 'F-home', phone: 'F-home-phone', clip: 'F-clip' } : { home: `G-home-${build}`, phone: `G-home-${build}-phone`, clip: `G-clip-${build}` };
  const FT = buildGeo(build).top;
  // The runners as the game holds them, in the Crew tab's order (P's order): their face data draws the figures.
  const p0 = await open({ width: 1440, height: 900 }, [tab('crew')]);
  const ids = await p0.evaluate(() => [...document.querySelectorAll('.hx-card[data-action="open-op"]')].map((el) => el.dataset.id));
  await p0.close();
  const OPS = ids.map((id) => state.crew.find((o) => o.id === id));

  const art = sectionLife('rl');
  const SP = { ...art.spots };
  const FLOOR_G = SP.board[1];
  // Seats as the figure's feet-on-the-floor point under the hips; their seat height in picture units.
  SP.terminal = [SP.terminal[0] - 4, FLOOR_G];
  SP.galeBed = [SP.galeBed[0], SP.galeBed[1] + 10]; // the head down onto the pillow
  const SEAT = { terminal: 52, bench: 50, clinicChair: 54 };
  const pct = ([x, y]) => [+(x / art.w * 100).toFixed(3), +(y / art.h * 100).toFixed(3)];
  // Who is where, now (evening); i indexes P (Spool, Hex, Mist, Valve, Gale, Brass, Static). The same as S.
  const PEOPLE = [
    { i: 2, at: 'clinicBed', st: 'hurt', pose: 'lie', blanket: '#9fc3d6', where: 'Clinic · hurt, healing twice as fast · 3 days' },
    { i: 4, at: 'galeBed', st: 'asleep', pose: 'lie', blanket: '#55407a', where: 'Dorm 2 · asleep' },
    { i: 3, at: 'board', st: 'busy', pose: 'point', left: true, where: 'Work board · going over Thursday' },
    { i: 6, at: 'terminal', st: 'busy', pose: 'type', where: 'Work board · on the terminal' },
    { i: 5, at: 'bench', st: 'idle', pose: 'eat', where: '2F · Canteen · resting faster' },
    { i: 0, out: true, where: 'Out on a job · back Thu' },
    { i: 1, out: true, where: 'Out on a job · back Thu' },
  ];
  const here = PEOPLE.filter((p) => p.at);
  const face = (i) => `<span>${P[i].face}</span>`;
  const fig = (p, kit = 'street') => {
    const [x, y] = pct(SP[p.at]);
    const arms = ARMS[P[p.i].handle];
    const weapon = kit === 'armour' && arms ? makeItem(state, arms[0], arms[1]) : null;
    const svg = figure(OPS[p.i], { id: `pf${p.i}${kit[0]}`, hurt: p.st === 'hurt', blanket: p.blanket, build, kit, weapon, style });
    return `<span class="pf is-${p.st}${p.left ? ' is-left' : ''}${p.pose === 'lie' ? ' is-lie is-shut' : ''}" data-i="${p.i}" data-pose="${p.pose}" data-seat="${SEAT[p.at] ?? ''}" style="left:${x}%;top:${y}%"><i class="pf-ring"></i>${svg}<i class="pf-alert"></i>${p.st === 'asleep' ? '<i class="lf-z">z</i><i class="lf-z">z</i>' : ''}<b>${P[p.i].handle}</b></span>`;
  };
  const fl = ['2F', '1F', 'GF'].map((t, k) => `<span class="sv-fl" style="top:${pct([0, [300, 668, 1036][k]])[1]}%">${t}</span>`).join('');
  const sceneOf = (list, kit) => `<div class="ra-scene lf-scene sv-scene" style="--ar:${art.w / art.h};--ft:${FT}"><svg viewBox="0 0 ${art.w} ${art.h}" aria-hidden="true" focusable="false">${art.svg}</svg>${fl}<span class="sv-grow">+ Add a floor<small>3F · two rooms · ¥30,000</small></span>${list.map((p) => fig(p, p.kit ?? kit)).join('')}<span class="lf-say pf-say" data-say></span><div class="lf-alarm-wash${kit === 'armour' ? ' is-on' : ''}"></div></div>`;
  const scene = `<div class="ra-scene lf-scene sv-scene" style="--ar:${art.w / art.h};--ft:${FT}"><svg viewBox="0 0 ${art.w} ${art.h}" aria-hidden="true" focusable="false">${art.svg}</svg>${fl}<span class="sv-grow">+ Add a floor<small>3F · two rooms · ¥30,000</small></span>${here.map(fig).join('')}<span class="lf-say pf-say" data-say></span><div class="lf-alarm-wash"></div></div>`;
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

  const POSTS = [{ i: 3, at: [148, 286], name: 'Gate post' }, { i: 6, at: [212, 286], name: 'Gate post' }, { i: 4, at: [90, 114], name: 'Rooftop nest' }, { i: 5, at: [90, 222], name: 'Window' }];
  const COPS = [[160, 352], [180, 360], [200, 352]];

  // Wake the rig: every figure takes its pose; a seat's height goes with it.
  const WAKE = `(() => { document.querySelectorAll('.pf').forEach((el, k) => { const svg = el.querySelector('svg'); window.PF.mount(svg, k * 1.7); const s = window.PF.figs.get(svg); s.seat = +el.dataset.seat || 48; window.PF.set(svg, el.dataset.pose); }); })();`;
  // The choreography, as S's: routes are lists of spots; speed in picture units a second; a walk's cycle matches its speed.
  const PAGE = `(() => {
    const SP = ${JSON.stringify(SP)}, SEAT = ${JSON.stringify(SEAT)}, W = ${art.w}, H = ${art.h}, TREADS = ${STAIR_TREADS};
    const el = (i) => document.querySelector('.pf[data-i="' + i + '"]');
    const svg = (i) => el(i).querySelector('svg');
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const pose = (i, p, o = {}) => { const s = window.PF.figs.get(svg(i)); if (o.seat) s.seat = o.seat; window.PF.set(svg(i), p, o); el(i).classList.toggle('is-shut', p === 'lie' && !el(i).classList.contains('is-alarm')); };
    const place = (i, at, s) => { const f = el(i); f.style.setProperty('--d', s + 's'); f.style.left = (SP[at][0] / W * 100) + '%'; f.style.top = (SP[at][1] / H * 100) + '%'; };
    // a flight of the fire escape: between a half landing and a landing (not along a landing)
    const flight = (a, b) => (/^half\d/.test(a) && /^land\d/.test(b)) || (/^land\d/.test(a) && /^half\d/.test(b));
    const pos = (x, y) => ({ left: (x / W * 100) + '%', top: (y / H * 100) + '%' });
    const walk = async (i, route, speed = 260, end = 'stand') => {
      const f = el(i), run = speed >= 400;
      pose(i, run ? 'run' : 'walk', { speed });
      for (let k = 1; k < route.length; k++) {
        const a = SP[route[k - 1]], b = SP[route[k]];
        if (Math.abs(b[0] - a[0]) > 2) f.classList.toggle('is-left', b[0] < a[0]);
        if (flight(route[k - 1], route[k])) {
          // (2026-12-10; owner: "it clearly looks like theyre sort of gliding up") the stairs a tread a footstep: the body moves
          // tread to tread with an ease (the push, then the weight settling), the legs stepping in time, never a straight slide
          const up = b[1] < a[1], step = (up ? 0.38 : 0.3) * (run ? 0.6 : 1);
          window.PF.set(svg(i), 'climb', { up, runStairs: run, rate: 1 / (2 * step), phase: 0 });
          f.style.transitionTimingFunction = up ? 'cubic-bezier(.5,0,.25,1), cubic-bezier(.55,0,.2,1), ease' : 'cubic-bezier(.4,0,.4,1), cubic-bezier(.6,0,.75,.55), ease';
          f.style.setProperty('--d', step + 's');
          for (let j = 1; j <= TREADS; j++) {
            window.PF.figs.get(svg(i)).phase = (j - 1) * Math.PI;
            const p = pos(a[0] + (b[0] - a[0]) * j / TREADS, a[1] + (b[1] - a[1]) * j / TREADS); f.style.left = p.left; f.style.top = p.top;
            await sleep(step * 1000);
          }
          f.style.transitionTimingFunction = '';
          const next = route[k + 1];
          if (!(next && flight(route[k], next))) pose(i, run ? 'run' : 'walk', { speed });
          continue;
        }
        if (k > 1 && flight(route[k - 2], route[k - 1])) pose(i, run ? 'run' : 'walk', { speed });
        const s = Math.max(.25, Math.hypot(b[0] - a[0], b[1] - a[1]) / speed);
        place(i, route[k], s); await sleep(s * 1000);
      }
      const at = route[route.length - 1];
      pose(i, end, { seat: SEAT[at] });
    };
    const say = (i, text, ms = 2200) => { const f = el(i), b = document.querySelector('[data-say]'); b.textContent = text; b.style.left = f.style.left; b.style.top = f.style.top; b.classList.add('is-on'); setTimeout(() => b.classList.remove('is-on'), ms); };
    const where = (i, text) => { const e = document.querySelector('[data-who="' + i + '"] small'); if (e) e.textContent = text; };
    const fe = (from, to) => { const r = []; if (from < to) { for (let k = from; k < to; k++) r.push('land' + k, 'half' + k); r.push('land' + to); } else { for (let k = from; k > to; k--) r.push('land' + k, 'half' + (k - 1)); r.push('land' + to); } return r; };
    window.__side = {
      async idle() {
        await sleep(1400);
        // Static gets up from the terminal and goes through to the Clinic to sit with Mist
        el(6).classList.remove('is-busy'); pose(6, 'stand'); await sleep(500);
        walk(6, ['terminal', 'gMid', 'clinicChair'], 150, 'talk').then(() => { el(6).classList.add('is-left'); where(6, 'Clinic · sitting with Mist'); say(6, 'Brought you noodles.'); });
        await sleep(1600);
        // Valve takes the terminal
        walk(3, ['board', 'terminal'], 120, 'type').then(() => { el(3).classList.remove('is-left'); where(3, 'Work board · on the terminal'); });
        await sleep(600);
        // Brass gets up from the Canteen bench: through the Den, out onto the fire escape, down two floors, in through the Clinic
        pose(5, 'stand'); await sleep(450);
        el(5).classList.remove('is-left');
        where(5, 'On the fire escape · coming down');
        await walk(5, ['bench', 'f2Mid', 'f2Door', 'landIn1', ...fe(1, 3), 'landIn3', 'gDoor', 'clinicIn', 'gMid', 'board'], 210);
        el(5).classList.add('is-left'); pose(5, 'point'); where(5, 'Work board · on Thursday'); say(5, 'Who ate the last bun?', 1800);
        await sleep(2600);
      },
      async alarm() {
        document.body.insertAdjacentHTML('beforeend', '<div class="lf-banner"><i></i>Raid · police at the front gate<small>Hold the hall: everyone able to their posts</small></div>');
        document.querySelector('.lf-alarm-wash').classList.add('is-on');
        document.querySelectorAll('.pf').forEach((f) => { if (!f.classList.contains('is-hurt')) { f.classList.remove('is-asleep', 'is-busy', 'is-shut'); f.classList.add('is-alarm'); f.querySelectorAll('.lf-z').forEach((z) => z.remove()); } });
        where(4, 'Up the fire escape · to the roof'); where(2, 'Clinic · hurt, stays in bed');
        // everyone looks up first
        [3, 5, 6].forEach((i) => pose(i, 'alert'));
        await sleep(700);
        // Gale out of the bunk and up the outside to the rooftop nest; the rest down and out of the front door
        pose(4, 'stand'); place(4, 'galeLadder', .5); await sleep(500);
        await Promise.all([
          walk(4, ['galeLadder', 'f1Door', 'landIn2', ...fe(2, 0), 'landIn0', 'roofIn', 'nest'], 440, 'alert').then(() => el(4).classList.add('is-left')),
          walk(6, ['clinicChair', 'gMid', 'frontDoor', 'outL'], 430),
          walk(3, ['terminal', 'frontDoor', 'outL'], 420),
          walk(5, ['board', 'frontDoor', 'outL'], 440),
        ]);
        await sleep(700);
      },
    };
  })();`;
  const COMPOUND = (posts, cops, snap) => compoundScript(P, posts, cops, snap);
  const setInside = (html) => new Function(`document.querySelector('.hx-build').innerHTML = ${JSON.stringify(html)};`);
  const mock = () => document.body.insertAdjacentHTML('beforeend', '<span class="rm-mock">Mockup</span>');
  const css = async (p) => { for (const c of [LIFE_CSS, SIDE_CSS, PF_CSS, CARD_CSS, '.pf-say { margin-top: calc((var(--ft) - 40) * var(--u)) !important; }']) await p.addStyleTag({ content: c }); };
  const boot = async (p) => { await p.addScriptTag({ content: PF_RIG }); await p.evaluate(WAKE); };

  // ---- the base close up (2026-12-10; owner: "in the base definitely looks good can I see them animated"): the building alone,
  // filling the frame so the people are about 150px tall, the same moves as the clip, held at the start to show them at rest.
  // G-base-<build>.mp4. ONLY=base runs just these, for all three builds.
  if (baseOnly) {
    // stairsCam (2026-12-10; owner: "can the stairs animation be slightly more careful"): the fire escape up close, the camera
    // following whoever is on it (Brass down, then Gale up when the alarm goes). H-stairs-<build>.mp4
    const SW = stairsCam ? 3400 : 1280;
    const W = stairsCam ? 720 : 1280, H = stairsCam ? 1000 : Math.round(W / (art.w / art.h) / 2) * 2;
    const bdir = `${out}.video-base/`; rmSync(bdir, { recursive: true, force: true }); mkdirSync(bdir, { recursive: true });
    const ctx = await b.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: bdir, size: { width: W, height: H } } });
    const t0 = Date.now();
    const p = await ctx.newPage();
    p.on('pageerror', (e) => problems.push('base: ' + e.stack.split('\n').slice(0, 3).join(' | ')));
    await p.goto('http://localhost:5198/');
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, state);
    await p.reload(); await p.waitForTimeout(800);
    await vis(p, '[data-action="nav"][data-id="tong"]').click();
    await vis(p, '[data-action="hall-page"][data-id="oldTown"]').click(); await p.waitForTimeout(300);
    await vis(p, tab('build')).click(); await p.waitForTimeout(300);
    await p.addStyleTag({ content: CSS }); await css(p);
    await p.evaluate(setInside(inside)); await boot(p); await p.evaluate(PAGE);
    // the scene out of the page's layout onto the body, alone (the rest stays in the page, hidden, for the who's-where updates)
    await p.evaluate(() => document.body.appendChild(document.querySelector('.sv-scene')));
    await p.addStyleTag({ content: `body { margin: 0; overflow: hidden; background: #07090d; }
      body > :not(.sv-scene):not(.lf-banner) { display: none !important; }
      body > .sv-scene { display: block; position: absolute; left: 0; top: 0; width: ${SW}px !important; max-width: none !important; margin: 0 !important; }` });
    if (stairsCam) await p.evaluate(({ SW, W, H, aw, ah, fx, ys }) => {
      const sc = document.querySelector('.sv-scene'), k = SW / aw;
      let cx = -(fx * k - W / 2), cy = -(ys * k - H * 0.62);
      window.__cam = null;
      const f = () => {
        const el = window.__cam != null && document.querySelector('.pf[data-i="' + window.__cam + '"]');
        if (el) { const y = el.offsetTop; cy += (Math.max(H - sc.offsetHeight, Math.min(0, -(y - H * 0.55))) - cy) * 0.2; }
        sc.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px)'; requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }, { SW, W, H, aw: art.w, ah: art.h, fx: (SP.land1[0] + SP.half1[0]) / 2, ys: SP.f2Door[1] });
    await p.waitForTimeout(500);
    const start = (Date.now() - t0) / 1000;
    const BN = stairsCam ? `H-stairs-${build}` : style === 'cool' ? `H-base-${build}` : `G-base-${build}`;
    await p.waitForTimeout(1200);
    if (style === 'cool' && !stairsCam) await p.screenshot({ path: `${out}${BN}.png` });
    if (stairsCam) await p.evaluate(() => { window.__cam = 5; });
    await p.waitForTimeout(1300);
    await p.evaluate(() => window.__side.idle());
    if (stairsCam) await p.evaluate(() => { window.__cam = 4; });
    await p.evaluate(() => window.__side.alarm());
    await p.waitForTimeout(1500);
    await ctx.close();
    const webm = readdirSync(bdir).find((f) => f.endsWith('.webm'));
    // the stairs close up starts when Brass reaches the fire escape
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String((start + (stairsCam ? 9 : 0)).toFixed(2)), '-i', `${bdir}${webm}`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', `${out}${BN}.mp4`]);
    rmSync(bdir, { recursive: true, force: true });
    return;
  }

  // ---- stills: now, on a desktop and a phone (whole, and pinched in on the ground floor with Static tapped)
  for (const [name, vp] of [[N.home, { width: 1440, height: 900 }], [N.phone, { width: 390, height: 844 }]]) {
    const p = await open(vp, ['[data-action="hall-building"]']);
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    await css(p);
    await p.evaluate(setInside(inside)); await boot(p); await p.evaluate(PAGE); await p.evaluate(mock);
    await p.waitForTimeout(900);
    if (vp.width >= 1100) { const over = await p.evaluate(() => document.documentElement.scrollHeight - window.innerHeight); if (over > 1) problems.push(`${name}: runs ${over}px past one screen`); }
    if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) problems.push(`${name}: the page scrolls sideways`);
    if (vp.width < 700) { await p.evaluate(() => document.querySelector('.ra-scene').scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -90)); }
    await p.screenshot({ path: `${out}${name}.png` });
    if (vp.width < 700) {
      await p.evaluate((card) => {
        const s = document.querySelector('.sv-scene'); const w = s.parentElement; w.style.cssText = 'display:block;overflow:auto;height:62vh;width:100%'; s.style.width = '280%'; s.style.maxWidth = 'none'; s.style.margin = '0'; s.style.justifySelf = 'start'; s.style.alignSelf = 'start'; w.scrollIntoView({ block: 'start' }); scrollBy(0, -90);
        const f = document.querySelector('.pf[data-i="6"]'); const fr = f.getBoundingClientRect(), wr = w.getBoundingClientRect(); w.scrollLeft += fr.left - wr.left - w.clientWidth * 0.45; w.scrollTop += fr.top - wr.top - w.clientHeight * 0.8; f.classList.add('is-picked'); f.insertAdjacentHTML('afterend', card); const c = f.nextElementSibling; c.style.left = f.style.left; c.style.top = f.style.top;
      }, `<span class="pf-card"><span>${P[6].face}</span><span><b>${P[6].handle}</b><small>Work board · on the terminal</small><small>Tap again to open</small></span></span>`);
      await p.waitForTimeout(300); await p.screenshot({ path: `${out}${name}-zoom.png` });
    }
    await p.close();
  }

  // ---- the raid called, everyone able in armour with their weapon (G-raid-<build>): out of the front door, Gale aiming from the nest
  {
    SP.r1 = [SP.frontDoor[0] + 90, FLOOR_G]; SP.r2 = [SP.frontDoor[0] + 230, FLOOR_G]; SP.r3 = [SP.frontDoor[0] + 380, FLOOR_G];
    const RAID = [
      { i: 2, at: 'clinicBed', st: 'hurt', pose: 'lie', blanket: '#9fc3d6', kit: 'street', where: 'Clinic · hurt, stays in bed' },
      { i: 4, at: 'nest', st: 'alarm', pose: 'aim', left: true, where: 'The rooftop nest' },
      { i: 3, at: 'r1', st: 'alarm', pose: 'run', left: true, where: 'To the gate' },
      { i: 6, at: 'r2', st: 'alarm', pose: 'run', left: true, where: 'To the gate' },
      { i: 5, at: 'r3', st: 'alarm', pose: 'run', left: true, where: 'To the window' },
    ];
    const raidInside = inside.replace(scene, sceneOf(RAID, 'armour'));
    const p = await open({ width: 1440, height: 900 }, ['[data-action="hall-building"]']);
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    await css(p);
    await p.evaluate(setInside(raidInside)); await boot(p); await p.evaluate(mock);
    await p.evaluate(() => { document.querySelectorAll('.pf').forEach((el, k) => { const s = window.PF.figs.get(el.querySelector('svg')); if (s) s.phase = k * 1.3; }); document.body.insertAdjacentHTML('beforeend', '<div class="lf-banner"><i></i>Raid · police at the front gate<small>Everyone able to their posts, kitted</small></div>'); });
    await p.waitForTimeout(700);
    await p.screenshot({ path: `${out}G-raid-${build}.png` }); await p.close();
  }

  // ---- the clip: a while in the hall, the raid called, out to the posts (the same moves as S-clip)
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
  await p.evaluate(setInside(inside)); await boot(p); await p.evaluate(PAGE); await p.evaluate(mock);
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
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(start.toFixed(2)), '-i', `${vdir}${webm}`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', `${out}${N.clip}.mp4`]);
  rmSync(vdir, { recursive: true, force: true });
}
