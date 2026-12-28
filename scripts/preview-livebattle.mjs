// The live battle view in a real browser (ui/fightstage.js): builds a save at an engine-2 fight in node, loads it in the
// game at phone width and plays rounds on the site map, taking a picture mid-round and after each round.
//
//   node scripts/preview-livebattle.mjs <out-dir> [--job warehouse] [--seed 1] [--pace watch|fast] [--rounds 3] [--wide] [--reduced]
//        [--aura] [--sound] [--special ricochet|slash|ping|beam] [--knots hired,drone|none] [--foes 10] [--crew 6] [--throttle 4] [--scale 2]
//        [--tower data_pull [--answer hold|run]] [--kinds gunDrone,juggernaut] [--new-look] [--map] [--landscape]
//
// --special forces a special move on each round's attacks (the rules side is not built; ui/fightstage.js forceSpecial),
// with frames taken while it plays. --knots draws those enemy kinds as swarm knots instead of data/fightLooks.js's
// choice ('none': one token each). --foes and --crew pad the preview fight (more hired guns, more runners from the
// roster) to measure a crowd; --throttle slows the CPU that many times (Chromium's CDP) for a phone-class frame rate.
//
// --sound (2026-12-11, ui/sound.js) counts the sounds started and the files loaded, and prints them after each round.
// --record <file.webm> (2026-12-24) keeps what the game plays, music and fight sounds together, from the first tap to the end.
//
// Pictures only; it changes nothing in the repo. Uses the pre-installed Playwright Chromium.

import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { createNewGame } = await import('../src/core/state.js');
const M = await import('../src/core/mission.js');
const { addOffer, templateById } = await import('../src/core/jobs.js');
const { autoStep } = await import('../src/core/autorun.js');
const { makeItem } = await import('../src/core/gear.js');

const args = process.argv.slice(2);
const flag = (name, d = null) => { const i = args.indexOf(`--${name}`); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const bool = (name) => { const i = args.indexOf(`--${name}`); if (i < 0) return false; args.splice(i, 1); return true; };
const job = flag('job', 'warehouse');
const seed = Number(flag('seed', '1'));
const pace = flag('pace', 'watch');
const rounds = Number(flag('rounds', '3'));
const wide = bool('wide');
const reduced = bool('reduced');
const special = flag('special');
const effect = flag('effect'); // --effect cone|slug|knock|barrels|hp|ko|spread|tick|statuses|pin|beam|cryo|grenade|grenadier|frag|jumpstart|suppress|breach|patch|van|overwatch|perch|drone|shield|jam|wayout: forge that effect's lines onto each round (ui/fightstage.js forceEffect) and keep frames while it is on screen
const aura = bool('aura'); // --aura: poll while a round plays and keep a frame for each stage of the medic's aura (glow, orb, landing)
const knots = flag('knots');
const foes = Number(flag('foes', '0'));
const crewN = Number(flag('crew', '0'));
const sniper = bool('sniper'); // --sniper: the next runner on the perch with a rifle (the sniper every round, 2026-12-09)
const tower = flag('tower'); // --tower data_pull: a job's fight on its tower floor (the breakout, dug in), in place of --job
const answer = flag('answer', 'hold'); // --answer run: what is said at the way-out call (with --tower)
const kinds = flag('kinds'); // --kinds gunDrone,juggernaut,swarmDrone: who the enemies are, in turn
const newLook = bool('new-look'); // --new-look: the new fight look on (Save > Look)
const mapOnly = bool('map'); // --map: pictures of the map alone
const land = bool('landscape'); // --landscape: 844x390
const panel = bool('panel'); // --panel: open Change orders and take the sniper's chip with each of its duties (with --sniper)
const throttle = Number(flag('throttle', '0'));
const scale = Number(flag('scale', '1'));
const out = resolve(args[0] ?? 'livebattle-shots');
mkdirSync(out, { recursive: true });

function atTower() {
  for (let k = seed; k < seed + 40; k++) {
    let s = createNewGame({ seed: k, startCrew: 'fresh' });
    s.jobs = []; addOffer(s, tower);
    const sn = sniper ? s.crew[3] : null; if (sn) sn.gear = { ...(sn.gear ?? {}), weapon: makeItem(s, 'rifle', 'standard') };
    s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth', sn ? { overwatch: { id: sn.id, kit: 'rifle' } } : undefined);
    const am = s.activeMission;
    am.step = am.queue.findIndex((q) => q.type === 'zone' && q.zone === 'out'); am.wentLoud = true; M.queueBreakout(am);
    for (let g = 0; g < 12 && !s.activeMission.done; g++) {
      if (s.activeMission.pending) s = M.resolvePending(s, answer);
      if (s.activeMission.battle?.engine === 2 && !s.activeMission.pending) return s;
      s = autoStep(s, { force: true });
    }
  }
  throw new Error(`no fight inside for ${tower}`);
}
function atFight() {
  for (let k = seed; k < seed + 40; k++) {
    let s = createNewGame({ seed: k, startCrew: 'fresh' });
    s.jobs = [];
    // --crew past the roster: copies of the first runner under new ids (a preview save only).
    for (let k = s.crew.length; k < crewN; k++) s.crew.push({ ...structuredClone(s.crew[0]), id: `${s.crew[0].id}-x${k}`, handle: `${s.crew[0].handle} ${k}` });
    addOffer(s, job);
    const size = Math.max(templateById(job).crewSize, crewN); const sn = sniper ? s.crew[size] : null;
    if (sn) sn.gear = { ...(sn.gear ?? {}), weapon: makeItem(s, 'rifle', 'standard') };
    s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, size).map((o) => o.id), 'loud', { callIn: 'every', orders: 'steady', ...(sn ? { overwatch: { id: sn.id, kit: 'rifle' } } : {}) });
    for (let g = 0; g < 400 && !s.activeMission.done; g++) {
      if (s.activeMission.battle?.engine === 2 && M.currentStep(s.activeMission)?.type === 'battle') return s;
      const next = autoStep(s, { force: true });
      if (next === s) break;
      s = next;
    }
  }
  throw new Error('no engine-2 fight found');
}
const save = tower ? atTower() : atFight();
// A crowd for the frame rate (standard-force police, plated, so the armour crack shows): more guns, each a copy of the first enemy at the next number, on the enemies' spots.
{
  const b = save.activeMission.battle;
  const first = b.enemies[0];
  for (let n = b.enemies.length + 1; n <= foes; n++) b.enemies.push({ ...structuredClone(first), n, kind: 'police', pips: 1, max: 1, absorb: 1, out: false, fled: false });
}
if (kinds) save.activeMission.battle.enemies.forEach((e, i) => { const k = kinds.split(','); e.kind = k[i % k.length]; });
console.log(`fight: ${tower ?? job}, ${save.activeMission.battle.enemies.length} enemies, ${save.activeMission.battle.runners.length} runners`);

const repo = resolve(new URL('..', import.meta.url).pathname);
const port = 5900 + Math.floor(Math.random() * 90);
const server = spawn(join(repo, 'node_modules', '.bin', 'vite'), ['--port', String(port), '--strictPort', '--bypass-lock'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok, fail) => { server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }); server.on('exit', (c) => fail(new Error(`vite exited ${c}`))); });

const record = flag('record');
const sound = bool('sound') || !!record;
const browser = await chromium.launch(sound ? { args: ['--autoplay-policy=no-user-gesture-required'] } : {});
const page = await browser.newPage({ viewport: wide ? { width: 1440, height: 900 } : land ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: scale, reducedMotion: reduced ? 'reduce' : 'no-preference' });
page.on('pageerror', (e) => console.error(`page error: ${e.message}`));
await page.addInitScript(([state, watch, look]) => {
  if (sessionStorage.getItem('seeded')) return;
  sessionStorage.setItem('seeded', '1');
  localStorage.setItem('syndicate-active-slot', '1');
  localStorage.setItem('syndicate-slot-1', state);
  localStorage.setItem('syndicate-pref-fight-watch', watch ? '1' : '0');
  localStorage.setItem('syndicate-pref-fight-look', look ? '1' : '0');
}, [JSON.stringify(save), pace === 'watch', newLook]);
if (special || knots || effect) await page.addInitScript((p) => { window.__stagePreview = p; }, { ...(effect ? { effect } : {}), ...(special ? { special } : {}), ...(knots ? { knots: knots === 'none' ? [] : knots.split(',') } : {}) });
if (sound) await page.addInitScript(() => {
  window.__voices = { rec: 0, syn: 0, buffers: 0 };
  const count = (P, key) => { const f = P.prototype.start; P.prototype.start = function (...a) { window.__voices[key === 'buf' ? (Math.abs((this.buffer?.duration ?? 0) - 2) < 0.001 ? 'syn' : 'rec') : key] += 1; return f.apply(this, a); }; };
  count(AudioBufferSourceNode, 'buf'); count(OscillatorNode, 'syn');
  const d = BaseAudioContext.prototype.decodeAudioData; BaseAudioContext.prototype.decodeAudioData = function (...a) { const r = d.apply(this, a); r?.then?.(() => { window.__voices.buffers += 1; }); return r; };
});
if (record) await page.addInitScript(() => {
  // Whatever is wired to the speakers is wired to a recorder too.
  const wire = AudioNode.prototype.connect; let rec = null;
  AudioNode.prototype.connect = function (to, ...rest) {
    if (to === this.context.destination && !(this.context instanceof OfflineAudioContext)) {
      const d = this.context.createMediaStreamDestination(); wire.call(this, d);
      const parts = []; rec = new MediaRecorder(d.stream, { audioBitsPerSecond: 192000 }); rec.ondataavailable = (e) => parts.push(e.data); rec.start(500);
      window.__recorded = () => new Promise((ok) => { rec.onstop = async () => { const b = new Uint8Array(await new Blob(parts).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); ok(btoa(s)); }; rec.stop(); });
    }
    return wire.call(this, to, ...rest);
  };
});
const cdp = await page.context().newCDPSession(page); await cdp.send('Performance.enable');
const spent = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value])); // where the time went, with --throttle
if (throttle > 1) { await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle }); }
let n = 0;
const shot = async (name) => { const f = join(out, `${String(++n).padStart(2, '0')}-${name}.png`); await (mapOnly ? page.locator('.watch__map').first() : page).screenshot({ path: f }); console.log(f); };
try {
  await page.goto(`http://localhost:${port}/`);
  await page.waitForSelector('.watch', { timeout: 15000 });
  await page.waitForTimeout(1500);
  await shot('fight-start');
  if (panel) {
    // The orders panel with the sniper's chip (2026-12-09): open it, take the sniper, then each duty in turn, a frame each.
    const tap = async (sel) => { const el = page.locator(sel).filter({ visible: true }).first(); if (await el.count()) { await el.click(); await page.waitForTimeout(250); return true; } return false; };
    await tap('[data-action="fs-panel"]');
    const chip = page.locator('[data-action="fs-sel"]').filter({ hasText: 'perch' }).first();
    if (await chip.count()) { await chip.click(); await page.waitForTimeout(250); }
    for (const duty of ['pickOff', 'cover', 'holdFire', 'relocate']) { if (await tap(`[data-action="fs-order"][data-duty="${duty}"]`)) { await page.waitForTimeout(150); const f = join(out, `${String(++n).padStart(2, '0')}-panel-${duty}.png`); await page.locator('.fs-panel').first().screenshot({ path: f }); console.log(f); } }
  }
  // Frame times for the whole run (requestAnimationFrame), to read the frame rate while each round plays.
  await page.evaluate(() => { window.__frames = []; const tick = (t) => { window.__frames.push(t); requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  const rate = async (from, to) => page.evaluate(([a, b]) => { const f = window.__frames.filter((t) => t >= a && t <= b); const gaps = f.slice(1).map((t, i) => t - f[i]).sort((x, y) => x - y); return { fps: Math.round((f.length - 1) / ((f.at(-1) - f[0]) / 1000)), p95: Math.round(gaps[Math.floor(gaps.length * 0.95)] ?? 0), worst: Math.round(gaps.at(-1) ?? 0) }; }, [from, to]);
  const now = () => page.evaluate(() => performance.now());
  for (let r = 1; r <= rounds; r++) {
    const t0 = await now(), m0 = await spent();
    const next = page.locator('[data-action="fs-next"]').filter({ visible: true }).first();
    if (pace === 'watch') {
      if (!(await next.count())) { const p = page.locator('[data-action="pending"]:not([data-id="out"])').filter({ visible: true }).first(); if (await p.count()) { await p.click(); continue; } break; }
      await next.click();
    }
    if (effect) {
      const sel = { cone: '.fs-cone, .fs-shell', slug: '.fs-tracer.is-slug, .fs-float.is-over', knock: '.fs-st--knocked, .fs-tag', barrels: '.fs-cone, .fs-tag', suppress: '.fs-tracer--rake', patch: '.fs-tag', van: '.fs-van', overwatch: '.fs-scope, .fs-glint, .fs-laser, .fs-crack, .fs-perch', perch: '.fs-perch, .fs-tracer--perch, .fs-float.is-perch', drone: '.fs-drone', breach: '.fs-shard, .sp-flash--breach', answers: '.fs-tag, .fs-st--pinned', newabilities: '.fs-shroud, .fs-melt, .fs-shockring, .fs-rush', hp: '.fs-float.is-num, .fs-dmg', ko: '.fs-ko-flash, .fs-ko-shardwrap, .fs-float.is-ko', spread: '.fs-hop, .fs-hopper, .sp-flash--spread', tick: '.fs-drip, .fs-pop, .is-tickloss, .sp-flash--tick', statuses: '.fs-st', pin: '.fs-st--pinned, .fs-st--shorted, .fs-float.is-pinned, .fs-zap', beam: '.fs-beam, .fs-scorch, .fs-float.is-vent', grenade: '.fs-cloud, .fs-canister', grenadier: '.fs-cloud, .fs-canister', frag: '.fs-cloud, .fs-frag, .fs-fireball', jumpstart: '.fs-jolt__arc, .fs-jolt__ring', cryo: '.fs-frost__ring, .fs-st--frozen, .fs-ice-shard', shield: '.fs-dome', jam: '.fs-jamarc, .fs-static, .fs-ping', wayout: '.fs-alarm-ring, .fs-groupwave, .fs-aura, .fs-tag' }[effect];
      let k = 0;
      for (let t = 0; t < 6000 && k < (effect === 'cryo' || effect === 'grenade' || effect === 'grenadier' || effect === 'frag' || effect === 'jumpstart' || effect === 'suppress' ? 24 : 8); t += 130) {
        await page.waitForTimeout(130);
        if (await page.evaluate((q) => !!document.querySelector(q), sel)) { await shot(`round-${r}-${effect}-${++k}`); if (effect === 'perch') console.log('perch:', await page.evaluate(() => [...document.querySelectorAll('.fs-perch, .fs-float.is-perch, .fs-tracer--perch')].map((e) => { const r = e.getBoundingClientRect(); return `${e.getAttribute('class')} ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)} ${e.getAttribute('transform') ?? ''}`; }).join(' | '))); if (effect === 'wayout' && k === 1) console.log('door:', await page.evaluate(() => [...document.querySelectorAll('.fs-alarm-ring')].map((e) => [e.getAttribute('cx'), e.getAttribute('cy')]))); }
      }
    } else if (aura) {
      // Frames only while the aura is on screen, at most 8 a round, to see the glow grow and flash, the orb cross and the pip fill.
      let k = 0;
      for (let t = 0; t < 6000 && k < 8; t += 90) {
        await page.waitForTimeout(90);
        if (await page.evaluate(() => !!document.querySelector('.fs-aura, .fs-orb, .sp-flash--heal'))) await shot(`round-${r}-aura-${++k}`);
      }
    } else if (special) {
      await page.waitForTimeout(700); await shot(`round-${r}-special-title`);
      for (let k = 1; k <= 6; k++) { await page.waitForTimeout(260); await shot(`round-${r}-special-${k}`); }
    } else { await page.waitForTimeout(1300); await shot(`round-${r}-mid`); }
    // A pin at rest ("Straining at the line", 2026-12-07): six close frames of the pinned body, 0.2 s apart (a lunge or two in a 2.4 s cycle), to see the tether go taut.
    if (effect === 'pin' && r === 1) for (let z = 1; z <= 6; z++) { await page.waitForTimeout(z === 1 ? 300 : 200); const c = await page.evaluate(() => { const b = document.querySelector('.fs-st--pinned')?.parentNode?.getBoundingClientRect(); return b && { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }); if (c) { const f = join(out, `${String(++n).padStart(2, '0')}-pin-strain-${z}.png`); await page.screenshot({ path: f, clip: { x: c.x - 40, y: c.y - 32, width: 80, height: 64 } }); console.log(f); } }
    await page.waitForTimeout(pace === 'watch' ? 4500 : 2600);
    const t1 = await now(), m1 = await spent();
    if (throttle > 1) console.log(`  of ${(m1.Timestamp - m0.Timestamp).toFixed(1)} s: ${['ScriptDuration', 'RecalcStyleDuration', 'LayoutDuration', 'TaskDuration'].map((k) => `${k.replace('Duration', '')} ${(m1[k] - m0[k]).toFixed(1)}`).join(', ')}`);
    await shot(`round-${r}-after`);
    if (sound) console.log(`sound after round ${r}:`, JSON.stringify(await page.evaluate(() => window.__voices)));
    const fr = await rate(t0, t1);
    console.log(`round ${r}: ${fr.fps} frames a second while it played (95% of frames within ${fr.p95} ms, worst ${fr.worst} ms)`);
  }
  console.log('drawn:', JSON.stringify(await page.evaluate(() => ({ foes: document.querySelectorAll('.fs-foe').length, knots: document.querySelectorAll('.fs-knot').length, svgNodes: document.querySelectorAll('.siteplan *').length, barriers: document.querySelectorAll('.fs-barrier').length, bodies: document.querySelectorAll('.fs-body').length, staged: !!document.querySelector('.siteplan.is-staged') }))));
  // Frame rate while a round plays (rough: requestAnimationFrame callbacks a second).
  const fps = await page.evaluate(() => new Promise((ok) => { let f = 0; const t0 = performance.now(); const tick = () => { f++; if (performance.now() - t0 < 1000) requestAnimationFrame(tick); else ok(f); }; requestAnimationFrame(tick); }));
  console.log(`frames in a second: ${fps}`);
  if (record) { const b64 = await page.evaluate(() => window.__recorded?.() ?? null); if (b64) { writeFileSync(record, Buffer.from(b64, 'base64')); console.log(`recorded ${record}`); } else console.log('nothing recorded'); }
} finally {
  await browser.close();
  server.kill();
}
