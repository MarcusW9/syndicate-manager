// How tired a crew aboard the Lucky Tide is when the big fight comes, keeping to the holds or off them (core/shipPeople.js WADE). MEASURES ONLY. Over 60 fatigue a runner has -2.
//   node scripts/sim-tide-wading.mjs [seeds=80] [wade=0,5,10] [goal=cash]
import { createNewGame } from '../src/core/state.js';
import { sendExpedition, expeditionById } from '../src/core/expeditions.js';
import { chooseWay, shipCrossing } from '../src/core/luckyTide.js';
import { answerShip, shipMeeting } from '../src/core/shipPeople.js';
import { WADE } from '../src/data/shipPeople.js';
import { advanceDay } from '../src/core/time.js';
const [n = '80', wade, goal = 'cash'] = process.argv.slice(2); if (wade) WADE.splice(0, 3, ...wade.split(',').map(Number));
for (const [name, turn, door] of [['up at the first stairs', 'up'], ['the holds, door forced', 'on', 'force'], ['the holds, door blown', 'on', 'blow']]) {
  const all = []; let over = 0, met = 0, trips = 0;
  for (let seed = 1; seed <= Number(n); seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' }), wetDoor = false; s.siltProgress = 'open'; s.cash = 9000; const ids = s.crew.slice(0, 3).map((o) => o.id);
    s = sendExpedition(s, { goal, district: 'silt', place: 'luckyTide', tide: 'low', crewIds: ids }); const trip = () => expeditionById(s, 'x1');
    while (trip() && !trip().waiting) {
      const at = shipCrossing(s, trip()); if (at && at.chosen !== turn) s = chooseWay(s, 'x1', turn);
      const m = shipMeeting(s, trip()); if (m?.kind === 'door' && m.wet) { wetDoor = true; if (m.chosen !== door) s = answerShip(s, 'x1', door); }
      for (const x of s.inbox) x.blocking = false; s = advanceDay(s);
    }
    if (door && !wetDoor) continue; // only journeys with the door in the holds
    trips++; if (trip()) for (const id of ids) { const f = s.crew.find((o) => o.id === id).condition.fatigue; all.push(f); over += f > 60; }
    for (let i = 0; i < 3 && trip(); i++) { for (const x of s.inbox) x.blocking = false; s = advanceDay(s); }
    met += s.inbox.find((m) => m.timeline?.expedition)?.timeline.expedition.outcome === 'met';
  }
  console.log(`${WADE} ${goal}, ${name}: ${trips} journeys | fatigue at the big fight ${Math.round(all.reduce((a, b) => a + b, 0) / all.length)}, over 60: ${Math.round(100 * over / all.length)}% | goal met ${Math.round(100 * met / trips)}%`);
}
