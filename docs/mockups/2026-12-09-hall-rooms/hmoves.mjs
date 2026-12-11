// Mockup H (2026-12-10; owner: "cool taller looks good Can I see them in animation now"): the cool taller chibi (build sd,
// style cool) up close, seven of them side by side, through every move the base uses: at rest, walking, running, sitting,
// at a terminal, eating, talking, the alarm, asleep. Walking and running on a floor that moves at their pace.
// Writes H-moves-sd.mp4 and H-moves-sd.gif. Run: node docs/mockups/2026-12-09-hall-rooms/hmoves.mjs (needs ffmpeg).
import { createNewGame } from '../../../src/core/state.js';
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { figure, PF_CSS, PF_RIG, buildGeo } from './figure.mjs';

const out = new URL('./', import.meta.url).pathname;
const state = createNewGame({ seed: 11, startCrew: 'fresh' });
const all = [...state.crew];
[['Ana Ruiz', 'Brass', 0], ['Kofi Mensah', 'Static', 1]].forEach(([name, handle, i]) => {
  const op = structuredClone(state.crew[i]); op.id = `mk-${handle.toLowerCase()}`; op.name = name; op.handle = handle; op.age = 22 + i * 4; all.push(op);
});
const ops = ['Mist', 'Gale', 'Valve', 'Static', 'Brass', 'Spool', 'Hex'].map((h) => all.find((o) => o.handle === h));
const U = 1.5, W = 1500, H = 470;
const n2 = (v) => +v.toFixed(3);
const { B, top: FT } = buildGeo('sd');
const cells = ops.map((op, i) => `<div class="cell"><i class="stool"></i><i class="bed"></i><span class="pf" style="left:50%;top:88%">${figure(op, { id: `m${i}`, build: 'sd', style: 'cool', blanket: '#3a3550' })}<i class="pf-alert"></i><b>${op.handle}</b></span></div>`).join('');
const html = `<!doctype html><html><head><style>
body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: radial-gradient(ellipse at 50% 30%, #1a2030, #0b0d13 70%); color: #e9eef2; font: 600 15px system-ui, sans-serif; --u: ${U}px; --ft: ${FT}; }
.row { display: flex; justify-content: center; margin-top: 60px; }
.cell { position: relative; width: calc(130 * var(--u)); height: calc(250 * var(--u)); overflow: hidden; }
.floor { position: absolute; left: 0; right: 0; top: calc(60px + 250 * ${U}px * .88); height: 40px; background: repeating-linear-gradient(90deg, #262c3a 0 60px, #1d2230 60px 120px); border-top: 2px solid #3a4255; background-position-x: var(--fx, 0px); }
.stool, .bed { display: none; position: absolute; background: #3a4150; }
.stool { left: calc(50% - 26 * var(--u)); width: calc(36 * var(--u)); bottom: 12%; height: calc(50 * var(--u)); box-shadow: inset 0 calc(5 * var(--u)) 0 #59627a; }
body.sit .stool { display: block; }
.bed { left: 4%; right: 4%; bottom: 12%; height: calc(50 * var(--u)); box-shadow: inset 0 calc(10 * var(--u)) 0 #cfd4dc; }
body.lie .bed { display: block; }
/* asleep: a body lying down is longer than a column, so the row draws smaller with wider columns */
body.lie { --u: 0.9px; } body.lie .cell { width: calc(230 * var(--u)); height: calc(250 * ${U}px); overflow: visible; }
body.lie .pf { left: 21% !important; top: calc(88% - 50 * var(--u)) !important; }
.pf { transition: none !important; }
.row { transition: opacity .2s; } body.swap .row { opacity: 0; }
.cap { position: absolute; left: 0; right: 0; top: 16px; text-align: center; font: 700 20px system-ui; letter-spacing: .2em; text-transform: uppercase; color: #8fe8de; }
.cap small { display: block; margin-top: 4px; font: 500 13px system-ui; letter-spacing: .04em; text-transform: none; color: #8a93a6; }
${PF_CSS}
.pf > b { top: calc(14 * var(--u)); }
body.lie .pf > b { display: none; }
</style></head><body><div class="floor"></div><div class="cap" data-cap></div><div class="row">${cells}</div></body></html>`;

const vdir = `${out}.video-moves/`; rmSync(vdir, { recursive: true, force: true }); mkdirSync(vdir, { recursive: true });
const b = await chromium.launch();
let start = 0;
try {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: vdir, size: { width: W, height: H } } });
  const t0 = Date.now();
  const p = await ctx.newPage();
  await p.setContent(html); await p.addScriptTag({ content: PF_RIG });
  await p.evaluate(() => document.querySelectorAll('.pf svg').forEach((s, i) => { window.PF.set(s, 'stand'); window.PF.figs.get(s).seed = i * 1.7; window.PF.figs.get(s).phase = i * 0.9; }));
  // the floor moves under them at their pace while they walk or run (a gait cycle covers 165 or 250 x leg units)
  await p.evaluate(({ U, legK }) => {
    let v = 0, x = 0, last = performance.now();
    window.__floor = (speed) => { v = speed * U; };
    const f = (now) => { x -= v * (now - last) / 1000; last = now; document.querySelector('.floor').style.setProperty('--fx', x.toFixed(1) + 'px'); requestAnimationFrame(f); };
    requestAnimationFrame(f); void legK;
  }, { U, legK: B.leg * B.all });
  await p.waitForTimeout(600);
  start = (Date.now() - t0) / 1000;
  const legK = B.leg * B.all;
  const STEPS = [
    ['stand', 'At rest', 'breathing, chin up, weight back', 3200],
    ['walk', 'Walking', 'the stride matches the floor, so feet don\'t slide', 3600, 120],
    ['run', 'Running', 'leaning in', 3000, 300],
    ['sit', 'Sitting', 'on a seat at its height', 2600],
    ['type', 'At a terminal', '', 2600],
    ['eat', 'Eating', '', 3000],
    ['talk', 'Talking', '', 2600],
    ['alert', 'The alarm', 'everyone looks up', 2200],
    ['lie', 'Asleep', 'eyes shut, the blanket rising and falling', 3400],
    ['stand', 'At rest', '', 1800],
  ];
  for (const [pose, cap, sub, ms, speed] of STEPS) {
    const swap = (pose === 'lie') !== (await p.evaluate(() => document.body.classList.contains('lie')));
    if (swap) { await p.evaluate(() => document.body.classList.add('swap')); await p.waitForTimeout(220); }
    await p.evaluate(({ pose, cap, sub, speed, legK }) => {
      document.body.className = ['sit', 'type', 'eat', 'talk'].includes(pose) ? 'sit' : pose === 'lie' ? 'lie' : '';
      document.querySelector('[data-cap]').innerHTML = cap + (sub ? '<small>' + sub + '</small>' : '');
      document.querySelectorAll('.pf').forEach((el) => {
        el.classList.toggle('is-shut', pose === 'lie'); el.classList.toggle('is-alarm', pose === 'alert');
        window.PF.set(el.querySelector('svg'), pose, speed ? { speed } : { seat: 50 });
        if (['sit', 'type', 'eat', 'talk'].includes(pose)) window.PF.figs.get(el.querySelector('svg')).seat = 50;
      });
      window.__floor(speed || 0); void legK;
    }, { pose, cap, sub, speed: speed ?? 0, legK });
    if (swap) await p.waitForTimeout(60);
    await p.waitForTimeout(ms);
  }
  await ctx.close();
} finally { await b.close(); }
const webm = readdirSync(vdir).find((f) => f.endsWith('.webm'));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', start.toFixed(2), '-i', `${vdir}${webm}`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', `${out}H-moves-sd.mp4`]);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${out}H-moves-sd.mp4`, '-vf', 'fps=12,scale=800:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle', `${out}H-moves-sd.gif`]);
rmSync(vdir, { recursive: true, force: true });
console.log('ok');
