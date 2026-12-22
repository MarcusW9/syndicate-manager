// The next inside features, mocked up (2026-12-20; README.md here). Real frames: the game served by Vite, a real job stepped to its
// way-out call in node (as scripts/screenshots.mjs --inside does), then, in the page and before the call is answered, the proposal
// staged over the game's own modules (Vite serves one copy of each, so the app sees the change):
//   a. the target room is another kind (TOWER_ROOMS gets the kind, the floor's target room is refitted, 'inside.goal' names it)
//   b. run and gun on a floor (INSIDE_FIGHTS gets mode 'run' for the job, the ride is the lift, the van's lines say the lift)
//   c. the walk on the floor before the fight (am.insideFloor set from the start of the walk in), and an arrival card between floors
// Nothing here changes the game's files. Run from the repository root: node docs/mockups/2026-12-20-inside-next/capture.mjs
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { join, resolve } from 'node:path';

const repo = resolve(new URL('../../..', import.meta.url).pathname);
const out = join(repo, 'docs', 'mockups', '2026-12-20-inside-next');
const only = process.argv[2] ?? null; // a, b or c

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { createNewGame } = await import('../../../src/core/state.js');
const { addOffer } = await import('../../../src/core/jobs.js');
const M = await import('../../../src/core/mission.js');
const { autoStep } = await import('../../../src/core/autorun.js');

/** A job at its way-out call (gone loud on the walk out), as scripts/screenshots.mjs --inside. */
function atWayOut(job, seed) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
  s.jobs = [];
  addOffer(s, job);
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth');
  const am = s.activeMission;
  am.step = am.queue.findIndex((q) => q.type === 'zone' && q.zone === 'out');
  am.wentLoud = true;
  M.queueBreakout(am);
  for (let g = 0; g < 10 && !s.activeMission.pending && !s.activeMission.done; g++) s = autoStep(s, { force: true });
  if (s.activeMission.pending?.kind !== 'wayout') throw new Error(`${job} did not reach the way-out call`);
  return s;
}
/** A job early on its walk in (the first zone step), for c. */
function onTheWalk(job, seed, zone) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
  s.jobs = [];
  addOffer(s, job);
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth');
  const am = s.activeMission;
  am.step = Math.max(0, am.queue.findIndex((q) => q.type === 'zone' && q.zone === zone));
  am.zone = zone;
  return s;
}

const port = 5900 + Math.floor(Math.random() * 400);
const server = spawn(join(repo, 'node_modules', '.bin', 'vite'), ['--port', String(port), '--strictPort'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok, fail) => { server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }); server.on('exit', (c) => fail(new Error(`vite exited ${c}`))); });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
page.on('pageerror', (e) => console.error(`page error: ${e.message}`));
await page.addInitScript(() => { let s = 20261220; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; }; });
await page.goto(`http://localhost:${port}/`);

const shot = async (name) => { await page.waitForTimeout(300); await page.screenshot({ path: join(out, `${name}.png`) }); console.log(name); };
const toMap = () => page.evaluate(() => { const el = document.querySelector('.watch__map'); const bar = document.querySelector('.topbar, header')?.getBoundingClientRect().bottom ?? 0; if (el) window.scrollBy(0, el.getBoundingClientRect().top - bar - 6); });
async function load(state) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate((st) => {
    localStorage.clear();
    localStorage.setItem('syndicate-active-slot', '1');
    localStorage.setItem('syndicate-slot-1', st);
    localStorage.setItem('syndicate-pref-fight-watch', '1');
  }, JSON.stringify(state));
  await page.reload();
}

// The stagings, run in the page. Each takes { tower, floor, ... } and changes the shared modules before the fight starts.
const STAGE = {
  /** a: the floor's target room becomes `kind`, refitted with `pieces` ([id, u, v]: u along the door's face, v in from it, in the room's
   *  own frame), named `label`; `outside` pieces stand on the floor in front of its door; the goal line says `goal`. */
  async room({ tower, floor, kind, label, goal, pieces, outside = [], outsideLabel = null }) {
    const T = await import('/src/data/towers.js');
    const F = await import('/src/core/towerfloor.js');
    const { FURNITURE } = await import('/src/data/furniture.js');
    const { FIGHT_TEXT } = await import('/src/data/fightText.js');
    T.TOWER_ROOMS[kind] = { label, glass: false };
    FIGHT_TEXT['inside.goal'] = goal;
    const site = F.towerFloor(tower, floor);
    const room = site.rooms.find((q) => q.id === site.fight.target);
    const inRoom = (p) => p.x >= room.x - 1 && p.y >= room.y - 1 && p.x + p.w <= room.x + room.w + 1 && p.y + p.h <= room.y + room.h + 1;
    const inner = (p) => p.x > room.x + 3 && p.y > room.y + 3 && p.x + p.w < room.x + room.w - 3 && p.y + p.h < room.y + room.h - 3;
    const across = room.side === 'n' || room.side === 's';
    const len = across ? room.w : room.h, depth = across ? room.h : room.w;
    // A piece at u along the face and v in from it (v < 0: out on the floor in front of the door), turned with the room.
    const place = ([id, u, v]) => {
      const f = FURNITURE[id];
      const [w, h] = across ? [f.w, f.h] : [f.h, f.w];
      const uu = u < 0 ? len + u : u;
      if (room.side === 's') return { id, w, h, x: room.x + uu, y: room.y + v };
      if (room.side === 'n') return { id, w, h, x: room.x + uu, y: room.y + room.h - v - h };
      if (room.side === 'w') return { id, w, h, x: room.x + room.w - v - w, y: room.y + uu };
      return { id, w, h, x: room.x + v, y: room.y + uu };
    };
    const fit = [...pieces.map(([id, u, v]) => place([id, u, v === 'back' ? depth - (across ? FURNITURE[id].h : FURNITURE[id].w) - 4 : v])), ...outside.map(place)];
    site.furniture.splice(0, site.furniture.length, ...site.furniture.filter((p) => !inRoom(p)), ...fit);
    const kept = site.shapes.filter((x) => !(x.hidden && x.cls === 'sp-cover' && inner(x)));
    for (const p of fit) if (FURNITURE[p.id].cover) kept.push({ t: 'rect', cls: 'sp-cover', x: p.x, y: p.y, w: p.w, h: p.h, hidden: true });
    site.shapes.splice(0, site.shapes.length, ...kept);
    room.kind = kind;
    const lab = site.labels.find((l) => l.hi);
    if (lab) lab.text = label;
    if (outsideLabel && outside.length) { const p = fit.at(-1); site.labels.push({ x: p.x, y: p.y - 4, text: outsideLabel }); }
  },
  /** b: the job's fight on the floor is run and gun; the ride is the lift and the van's lines say so. */
  async run({ job, tower, floor, lines }) {
    const T = await import('/src/data/towers.js');
    const { MISSIONS } = await import('/src/data/missions.js');
    const { FIGHT_TEXT } = await import('/src/data/fightText.js');
    T.INSIDE_FIGHTS[job] = { tower, floor, mode: 'run' };
    MISSIONS.find((m) => m.id === job).pickup = 'lift';
    Object.assign(FIGHT_TEXT, lines);
  },
};

const RUN_LINES = { // b's words (README "b", writer-reviewed): the van's lines where the ride is a lift
  vanIn: 'The lift reaches the floor: the way out. Everyone makes for it, and its doors close at the end of round {leaves}.',
  runHeld: 'The lift doors stay open while they get {outside} in.',
  'end.runOut': 'Everyone made it into the lift, and anyone who went down was carried in.',
};

try {
  if (!only || only === 'a') {
    // a1: Penthouse Heist, floor 71: the study with the vault behind its scroll painting.
    for (const [name, job, seed, cfg] of [
      ['01-study', 'penthouse', 8, { kind: 'study', label: 'STUDY', goal: 'Hold the study',
        pieces: [['shelving', 6, 'back'], ['shelving', -46, 'back'], ['desk', 30, 22], ['safe', -16, 14], ['gunLocker', -18, 30], ['rug', 22, 20]] }],
      ['03-records', 'a_clean_record', 8, { kind: 'records', label: 'RECORDS ROOM', goal: 'Hold the records room',
        pieces: [['terminal', 14, 'back'], ['shelving', -46, 'back'], ['barCounter', -62, 12]] }], // the nurses' station's counter by the door
    ]) {
      const s = atWayOut(job, seed);
      const f = s.activeMission && (await import('../../../src/core/towerfloor.js')).insideFloorFor(job, s.activeMission.jobId, 'hold');
      await load(s);
      await page.locator('[data-action="pending"][data-id="hold"]').filter({ visible: true }).first().waitFor({ timeout: 20000 });
      await page.evaluate(`(${STAGE.room.toString().replace(/^async room/, 'async function room')})(${JSON.stringify({ tower: f.tower, floor: f.floor, ...cfg })})`);
      await page.waitForTimeout(200);
      await page.locator('[data-action="pending"][data-id="hold"]').filter({ visible: true }).first().click();
      await page.getByRole('img', { name: /floor \d+$/ }).waitFor({ state: 'visible' });
      await page.locator('[data-action="fs-pace"][data-id="watch"]').filter({ visible: true }).first().click().catch(() => {});
      await page.waitForTimeout(1500);
      await toMap(); await shot(name);
      await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(700);
      await toMap(); await shot(`${name.replace(/^(\d+)/, (d) => String(Number(d) + 1).padStart(2, '0'))}-land`);
    }
  }
  if (!only || only === 'b') {
    // b: Data Pull's way out as run and gun on its floor: the lift is the van.
    const s = atWayOut('data_pull', 4);
    const f = (await import('../../../src/core/towerfloor.js')).insideFloorFor('data_pull', s.activeMission.jobId, 'hold');
    await load(s);
    await page.locator('[data-action="pending"][data-id="run"]').filter({ visible: true }).first().waitFor({ timeout: 20000 });
    await page.evaluate(`(${STAGE.run.toString().replace(/^async run/, 'async function run')})(${JSON.stringify({ job: 'data_pull', tower: f.tower, floor: f.floor, lines: RUN_LINES })})`);
    await page.locator('[data-action="pending"][data-id="run"]').filter({ visible: true }).first().click();
    await page.getByRole('img', { name: /floor \d+$/ }).waitFor({ state: 'visible' });
    await page.locator('[data-action="fs-pace"][data-id="watch"]').filter({ visible: true }).first().click().catch(() => {});
    await page.waitForTimeout(900); await toMap(); await shot('05-run-start');
    await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(500);
    await toMap(); await shot('06-run-land');
    await page.setViewportSize({ width: 390, height: 844 });
    let k = 7;
    for (let i = 0; i < 12 && k < 13; i++) {
      await page.waitForTimeout(1400);
      if (await page.getByText(/job done/i).count()) break; // the end card: the run is over
      await toMap(); await shot(`${String(k++).padStart(2, '0')}-run-${i + 1}`);
    }
  }
  if (!only || only === 'c') {
    // c: A Clean Record's walk on floor 42, before any fight: the floor shown from the walk inside.
    for (const [zone, name] of [['inside', '20-walk-inside'], ['target', '21-walk-target']]) {
      const s = onTheWalk('a_clean_record', 8, zone);
      const f = (await import('../../../src/core/towerfloor.js')).insideFloorFor('a_clean_record', s.activeMission.jobId, 'hold');
      s.activeMission.insideFloor = f;
      await load(s);
      await page.locator('[data-action="watch-pause"]').waitFor({ timeout: 20000 });
      await page.locator('[data-action="watch-pause"]').click(); // hold the clock: the walk, not a roll card over it
      await page.getByRole('img', { name: /floor \d+$/ }).waitFor({ state: 'visible', timeout: 20000 });
      await page.waitForTimeout(5000);
      await toMap(); await shot(name);
      await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(700);
      await toMap(); await shot(`${name}-land`);
      if (zone !== 'inside') continue;
      // The arrival card between floors, staged over the same walk: a stamp on the map as the lift opens (the 2026-11-23 dark-floors
      // mockup's "UP TO 1/F", in the skin's cut-corner panel) and the floor as a stop heading in the feed (the wf-stop multi-map jobs use).
      await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(500);
      await page.evaluate(({ floor, beat }) => {
        const map = document.querySelector('.watch__map');
        map.style.position = 'relative';
        const card = document.createElement('div');
        card.textContent = `UP TO FLOOR ${floor}`;
        card.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:14px 26px;font:700 26px/1 Rajdhani,sans-serif;letter-spacing:.14em;white-space:nowrap;color:#3de8d8;background:rgba(6,10,14,.9);border:2px solid #3de8d8;clip-path:polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,0 100%);z-index:5';
        map.append(card);
        const feed = document.querySelector('.watch__feed');
        feed.insertAdjacentHTML('beforeend', `<h3 class="wf-phase wf-stop">Floor ${floor}</h3><p class="wf-beat">${beat}</p>`);
      }, { floor: f.floor, beat: 'The private ward is on the forty-second floor, past a lobby that smells of lilies and floor polish.' });
      await page.waitForTimeout(300);
      await toMap(); await shot('22-arrival-card');
    }
  }
} finally {
  await browser.close();
  server.kill();
}
