// Balance of five born traits (2026-12-24, round 2 of the trait review). MEASURES ONLY.
//   node scripts/sim-trait-balance.mjs fights [fights=150]   Finisher and Plate Reader: engine-2 fights, hands-off, three runners, threats 3 to 5,
//                                                            the same seeds in every row; each row sets the trait's numbers itself
//   node scripts/sim-trait-balance.mjs rolls [games=8]       Prima Donna, Superstitious (and By the Book beside them): one founder holds only that
//                                                            trait, 10 weeks, up to 3 jobs a week, stealth, loud and con in turn, careful play;
//                                                            the trait's roll modifiers added up, per job
//   node scripts/sim-trait-balance.mjs pay [games=8]         Greedy: the same play, what the job pay gains, against the wages it costs
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { TRAITS } from '../src/data/traits.js';
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';
import * as M from '../src/core/mission.js';
import { advanceDay, calendar } from '../src/core/time.js';
import { templateById } from '../src/core/jobs.js';
import { availability } from '../src/core/crew.js';
import { autoFounders, playMission, carefulPolicy } from '../tests/play.js';

const MODE = process.argv[2] ?? 'fights';
const N = Number(process.argv[3] ?? (MODE === 'fights' ? 150 : 8));
const pct = (a, b) => `${(100 * a / b).toFixed(1)}%`;

// weapon, trait, its numbers for the row
const FIGHT_ROWS = [
  ['pistol', null, {}], ['pistol', 'finisher', { wornHit: 2, freshHit: -1 }], ['pistol', 'finisher', { wornHit: 2, freshHit: 0 }],
  ...['pistol', 'assault', 'shotgun', 'rifle'].flatMap((w) => [...(w === 'pistol' ? [] : [[w, null, {}]]), ...[1, 3, 4].map((plateDmg) => [w, 'plate_reader', { plateDmg, softHit: -1 }])]),
].flatMap((r) => ['steady', 'committed'].map((risk) => [...r, risk]));

function fightRow([weapon, trait, effects, risk]) {
  if (trait) { for (const k of Object.keys(TRAITS[trait].effects)) delete TRAITS[trait].effects[k]; Object.assign(TRAITS[trait].effects, effects); }
  const t = { fights: 0, won: 0, crew: 0, down: 0, dead: 0, rounds: 0, plated: 0, drop: 0, over: 0 };
  for (const type of ['holdYard', 'holdHack', 'holdExtract']) for (const threat of [3, 4, 5]) for (let i = 1; i <= N; i++) {
    const ops = createNewGame({ seed: i }).crew.filter((o) => o.role !== 'medic').slice(0, 3);
    for (const op of ops) {
      const item = (kind) => ({ uid: `${kind}-${op.id}`, type: kind, tier: 'custom', perks: [] });
      op.gear = { weapon: item(weapon), armour: item('vest'), tool: null, implant: null, bag: [] };
      op.condition = { ...op.condition, injury: null };
      op.traits = trait ? [trait] : []; op.earned = [];
    }
    const b = F.buildFight({ type, diff: 10 + threat * 2, threat, site: type === 'holdHack' ? 'heights' : 'docks', crew: ops, approach: 'loud', risk }, makeRng(1000 + i));
    const rng = makeRng(5000 + i);
    while (!b.end && b.round < 30) {
      const { lines } = F.playRound(b, rng);
      // A runner's hit that cracked a plate: did the same shot drop the body, and how far under 0 did it take it?
      for (const l of lines) if (l.key && l.cracked && l.enemy != null && l.kind === 'attack') { t.plated++; const e = b.enemies.find((x) => x.n === l.enemy); if (e?.out) { t.drop++; t.over += Math.max(0, -e.hp); } }
    }
    t.fights++; t.rounds += b.round; if (b.end?.result === 'won') t.won++;
    for (const r of b.runners) { t.crew++; if (r.dead) t.dead++; else if (r.down) t.down++; }
  }
  const name = trait ? `${TRAITS[trait].name} ${trait === 'finisher' ? `fresh ${effects.freshHit}` : `+${effects.plateDmg * 3} HP`}` : 'none';
  return `| ${weapon} | ${name} | ${risk} | ${pct(t.won, t.fights)} | ${pct(t.down, t.crew)} | ${pct(t.dead, t.crew)} | ${(t.rounds / t.fights).toFixed(2)} | ${t.plated ? pct(t.drop, t.plated) : '-'} | ${t.drop ? (t.over / t.drop).toFixed(1) : '-'} |`;
}

const ROLL_ROWS = [['prima_donna', { topRoll: 2, aloof: true }], ['prima_donna', { topRoll: 1, aloof: true }], ['by_the_book', null], ['superstitious', null]];
const NOTE = { prima_donna: /^Prima Donna.*([+−])(\d)$/, by_the_book: /^By the Book.*([+−])(\d)$/, superstitious: /^Superstitious.*([+−])(\d)$/ };

/** One founder with only this trait, the rest with none: 10 weeks. Calls `onJob(state after, crew on it)` for each job; `missed` counts days they were out on a 4. */
function play(seed, trait, onJob) {
  let s = createNewGame({ seed, startCrew: 'pick' });
  if (s.founding) s = autoFounders(s);
  const who = s.crew[0].id; let k = 0, missed = 0;
  for (let day = 0; day < 70; day++) {
    s.cash = Math.max(s.cash, 50000);
    for (const o of s.crew) o.traits = o.id === who ? [trait] : [];
    if (s.day % 7 === 1) k = 0;
    const me = s.crew.find((o) => o.id === who);
    if (!me) break;
    if (/unlucky/.test(availability(s, me).reason)) missed++;
    const free = s.crew.filter((o) => availability(s, o).ok);
    if (k < 3 && calendar(s.day).weekday !== 'Sun' && free.includes(me)) {
      const job = s.jobs.find((j) => templateById(j.templateId).crewSize <= free.length);
      if (job) {
        const crew = [me, ...free.filter((o) => o !== me)].slice(0, templateById(job.templateId).crewSize);
        s = M.startMission(s, job.id, crew.map((o) => o.id), ['stealth', 'loud', 'con'][k % 3]);
        s = playMission(s, carefulPolicy).state;
        onJob(s, who);
        s = M.closeMission(s); k++;
      }
    }
    s = advanceDay(s);
    if (s.gameOver) break;
  }
  return missed;
}

function rollRow([trait, effects]) {
  if (effects) Object.assign(TRAITS[trait].effects, effects);
  let jobs = 0, sum = 0, rolls = 0, hit = 0, missed = 0;
  for (let g = 1; g <= N; g++) missed += play(g, trait, (s) => {
    jobs++;
    for (const e of s.activeMission.events) {
      if (e.value == null || !e.notes) continue;
      rolls++;
      for (const n of e.notes) { const m = NOTE[trait].exec(n); if (m) { hit++; sum += (m[1] === '+' ? 1 : -1) * Number(m[2]); } }
    }
  });
  return `| ${TRAITS[trait].name}${effects ? ` +${effects.topRoll}` : ''} | ${jobs} | ${(sum / jobs).toFixed(2)} | ${pct(hit, rolls)} | ${missed} |`;
}

function payRow() {
  let jobs = 0, paid = 0, extra = 0, wage = 0;
  for (let g = 1; g <= N; g++) play(g, 'greedy', (s, who) => {
    jobs++; const r = s.activeMission.result; paid += r.pay;
    const line = JSON.stringify(s.inbox.find((m) => JSON.stringify(m).includes('Paid ¥')) ?? {}).match(/\+¥([\d,]+) because [^,]+ is Greedy/); if (line) extra += Number(line[1].replace(/,/g, ''));
    wage = s.crew.find((o) => o.id === who)?.wage ?? wage;
  });
  const weeks = N * 10;
  return `| Greedy | ${jobs} | ¥${Math.round(paid / weeks)} | ¥${Math.round(extra / weeks)} | ${pct(extra, paid)} | ¥${wage} |`;
}

const WORK = { fights: [FIGHT_ROWS, fightRow, '| weapon | trait, all three | risk | won | down | dead | rounds | plated hits that drop | HP past 0 |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |'],
  rolls: [ROLL_ROWS, rollRow, '| trait | jobs | net a job | rolls it touches | days out |\n| --- | --- | --- | --- | --- |'],
  pay: [[0], payRow, '| trait | jobs | pay a week | extra a week | share | their wage at the end |\n| --- | --- | --- | --- | --- | --- |'] };
const [ROWS, rowOf, HEAD] = WORK[MODE];
if (!isMainThread) parentPort.postMessage(rowOf(ROWS[workerData]));
else {
  const out = []; let next = 0;
  const lane = async () => { for (let i = next++; i < ROWS.length; i = next++) out[i] = await new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: i, argv: process.argv.slice(2) }).once('message', ok).once('error', no)); };
  await Promise.all(Array.from({ length: 4 }, lane));
  console.log(`${HEAD}\n${out.join('\n')}`);
}
