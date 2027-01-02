// The Lucky Tide against the Nines (core/expeditions.js), whole journeys with the real code. MEASURES ONLY.
//   node scripts/sim-lucky-tide.mjs [seeds=60] [divisions=0,2,4] [goal=cash]    SIZE=2 sends two. GROWN=12 adds that much to every stat (the ship opens after the third hall). FOES='{"cutter":{"absorb":0}}' tries other numbers, LAST='[3,4,4]' other waves.
//   Aboard: SAY='{"toll":"pay","favour":"on","door":"blow"}' answers whoever they meet (else it is left to them), TIDE=low|high, TURN=on|up|down says the way at every stairs, ONLY=luckyTide leaves the Nines out.
import { createNewGame } from '../src/core/state.js';
import { sendExpedition, expeditionById, expeditionOdds } from '../src/core/expeditions.js';
import { GOALS, EXPEDITION_PLACES } from '../src/data/expeditions.js';
import { ENEMIES, ENEMY_HIT } from '../src/data/fights.js';
import { chooseWay, shipCrossing } from '../src/core/luckyTide.js';
import { answerShip, shipMeeting } from '../src/core/shipPeople.js';
import { answerMeeting, meetingAhead } from '../src/core/ninesMood.js';
import { advanceDay } from '../src/core/time.js';
const [n = '60', divs = '0,2,4', goal = 'cash'] = process.argv.slice(2), N = Number(n), size = Number(process.env.SIZE ?? 3), says = JSON.parse(process.env.SAY ?? '{}');
if (process.env.LAST) EXPEDITION_PLACES.luckyTide.last = JSON.parse(process.env.LAST);
for (const [k, v] of Object.entries(JSON.parse(process.env.FOES ?? '{}'))) { if (v.hit) ENEMY_HIT[k] = v.hit; Object.assign(ENEMIES[k], v); }
for (const division of divs.split(',').map(Number)) for (const [district, place] of [['oldTown', 'nines'], ['silt', 'luckyTide']].filter(([, p]) => !process.env.ONLY || p === process.env.ONLY)) {
  const t = { read: 0, met: 0, bad: 0, light: 0, cash: 0, dead: 0, spent: 0, tired: 0 };
  for (let seed = 1; seed <= N; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' }); s.pyramid.division = division; s.siltProgress = 'open'; s.cash = Math.max(s.cash, 5000);
    for (const o of s.crew) for (const k in o.stats) if (typeof o.stats[k] === 'number') o.stats[k] = Math.min(99, o.stats[k] + Number(process.env.GROWN ?? 0));
    const ids = s.crew.slice(0, size).map((o) => o.id); t.read += expeditionOdds(s, goal, ids, district, place).last.win;
    s = sendExpedition(s, { goal, district, place, crewIds: ids, tide: process.env.TIDE ?? null }); let e = expeditionById(s, 'x1');
    if (!e) throw new Error(`${place}: not sent`);
    for (let i = 0; i < GOALS[goal].days + 3 && expeditionById(s, 'x1'); i++) { for (const m of s.inbox) m.blocking = false;
      if (place === 'luckyTide') { const turn = process.env.TURN, at = turn && shipCrossing(s, e); if (at && at.chosen !== turn) s = chooseWay(s, 'x1', turn); const m = shipMeeting(s, expeditionById(s, 'x1')), say = m && says[m.kind]; if (say && m.chosen !== say) s = answerShip(s, 'x1', say); }
      else if (says.toll) { const m = meetingAhead(s, e); if (m?.kind === 'gang' && m.met && m.chosen !== says.toll) s = answerMeeting(s, 'x1', says.toll); } // the Nines' gang, told the same
      s = advanceDay(s); e = expeditionById(s, 'x1') ?? e; }
    t.met += s.inbox.find((m) => m.timeline?.expedition)?.timeline.expedition.outcome === 'met'; t.dead += s.memorial.length; t.cash += e.haul.cash; t.spent += e.spent ?? 0; t.tired += ids.reduce((q, id) => q + (s.crew.find((o) => o.id === id)?.condition.fatigue ?? 0), 0) / ids.length;
    for (const x of s.crew.filter((q) => ids.includes(q.id))) { const j = x.condition.injury; if (j === 'light') t.light++; else if (j !== 'healthy') t.bad++; }
  }
  console.log(`division ${division} ${place.padEnd(9)} ${goal}: big fight read ${Math.round((100 * t.read) / N)}% | goal met ${Math.round((100 * t.met) / N)}% | badly hurt ${(t.bad / N).toFixed(2)} light ${(t.light / N).toFixed(2)} | haul ¥${Math.round(t.cash / N)} | spent ¥${Math.round(t.spent / N)} | fatigue home ${Math.round(t.tired / N)} | deaths ${t.dead}`);
}
