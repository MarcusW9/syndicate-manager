// The city pyramid against its targets (drafts/PROPOSAL-city-pyramid.md section 8; step 1, 2026-12-05). Careful play
// (tests/play.js playWeeks, a fresh crew, hires above ¥3,000) with the pyramid on, for a number of weeks, reading:
// - where we stand at each settle (division, place) and when we first leave the Back Rooms / reach the Great Houses;
// - our first S on the Anchor's Book, and how many of the city's top eight (S + A) are ours in season 1;
// - each division's table at the settle: the winner's standing against the median;
// - the Sunday's cost (weeklyRivals with 72 tongs);
// - step 3 (the stakes, 2026-12-07): by our division, the week's net cash, the wage bill and the board's mean threat and
//   share of threat 4-5. The crew is the five founders and never hires, so the wage bill barely moves: this read can't judge
//   "a climbing tong nets about the same"; a sim that hires can.
// Usage: node scripts/sim-pyramid.mjs [seeds=6] [weeks=156]   (FROM=4 starts at seed 4, to split a long run over cores)
import { playWeeks } from '../tests/play.js';
import { createNewGame } from '../src/core/state.js';
import { weeklyRivals } from '../src/core/rivals.js';
import { tableOf } from '../src/core/pyramid.js';
import { DIVISIONS, PYRAMID } from '../src/data/pyramid.js';
import { jobView } from '../src/core/jobs.js';

const seeds = Number(process.argv[2] ?? 6);
const weeks = Number(process.argv[3] ?? 156);
if (process.env.PYR) Object.assign(PYRAMID, JSON.parse(process.env.PYR)); // tuning: PYR='{"noise":0.5}'
if (process.env.WEEKLY) JSON.parse(process.env.WEEKLY).forEach((w, i) => { DIVISIONS[i].weekly = w; }); // WEEKLY='[2,3,4,6,8,12]'
const name = (d) => DIVISIONS[d].id;
const ratios = DIVISIONS.map(() => []);
const firstUp = []; const firstTop = []; const firstS = []; const s1Top8 = [];
const byDiv = DIVISIONS.map(() => ({ weeks: 0, net: 0, wages: 0, threat: 0, high: 0, offers: 0 }));

const from = Number(process.env.FROM ?? 1);
for (let seed = from; seed < from + seeds; seed++) {
  let up = null; let top = null; let sWeek = null; let top8 = 0; let lastHalf = 0; let pre = ''; let lastCash = null;
  const line = [];
  playWeeks(weeks, seed, undefined, {
    startCrew: 'fresh', hireAbove: 3000, pyramid: true,
    onDay: (s) => {
      const p = s.pyramid;
      if (s.day % 7 === 0) { // a Sunday, under the division we stood in this week
        const b = byDiv[p.division];
        if (lastCash != null) { b.weeks += 1; b.net += s.cash - lastCash; b.wages += s.crew.filter((o) => !o.freelance).reduce((n, o) => n + (o.wage ?? 0), 0); }
        for (const j of s.jobs) { const t = jobView(s, j).threat; b.threat += t; b.high += t >= 4 ? 1 : 0; b.offers += 1; }
        lastCash = s.cash;
      }
      // Just before a settle (the Sunday): the tables as they stand.
      if ((s.day + 1) % PYRAMID.halfDays === 0) {
        const t = tableOf(s, p.division);
        pre = `${t.find((x) => x.you).standing} v ${t[1]?.standing}`; // ours against the last promotion place
      }
      if ((s.day + 1) % PYRAMID.halfDays === 0) DIVISIONS.forEach((_, d) => {
        const st = tableOf(s, d).map((x) => x.standing).sort((a, b) => a - b);
        const med = st[Math.floor(st.length / 2)];
        if (med > 0) ratios[d].push(st[st.length - 1] / med);
      });
      if (p.half !== lastHalf) {
        lastHalf = p.half;
        const h = p.history[p.history.length - 1];
        line.push(`${name(h.division)} ${h.place}/${h.of}${h.moved > 0 ? '↑' : h.moved < 0 ? '↓' : ''} (${pre})`);
        if (up == null && p.division > 0) up = p.half;
        if (top == null && p.division === DIVISIONS.length - 1) top = p.half;
      }
      const book = s.rivals.book;
      if (book && s.day % 28 === 0) {
        const ours = new Set(s.crew.map((o) => o.runnerId ?? o.id));
        const mine = book.entries.filter((e) => ours.has(e.runnerId));
        if (sWeek == null && mine.some((e) => e.grade === 'S')) sWeek = Math.floor(s.day / 7);
        if (s.day <= 364) top8 = Math.max(top8, mine.filter((e) => e.grade === 'S' || e.grade === 'A').length);
      }
    },
  });
  firstUp.push(up); firstTop.push(top); firstS.push(sWeek); s1Top8.push(top8);
  console.log(`seed ${seed}: ${line.join(' · ')} | first S week ${sWeek ?? '-'} | season-1 top-eight ours ${top8}`);
}

const mean = (a) => (a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(2) : '-');
console.log('\nTargets (proposal section 8):');
console.log(`  out of the Back Rooms within two halves: ${firstUp.filter((h) => h != null && h <= 2).length}/${seeds} (about half)`);
console.log(`  reached the Great Houses (half): ${firstTop.map((h) => h ?? '-').join(', ')} (seasons 3 to 5 = halves 5 to 10)`);
console.log(`  first S (week): ${firstS.map((w) => w ?? '-').join(', ')} (not before week 52)`);
console.log(`  season 1, most of the top eight ours: ${s1Top8.join(', ')} (at most 1)`);
console.log(`  winner / median standing by division: ${DIVISIONS.map((d, i) => `${d.id} ${mean(ratios[i])}`).join(', ')} (about 1.5)`);

console.log('\nBy our division (step 3): weeks, net a week, wage bill a week, the board: mean threat, share at threat 4-5');
byDiv.forEach((b, i) => { if (b.weeks) console.log(`  ${DIVISIONS[i].id}: ${b.weeks} wks, net ${Math.round(b.net / b.weeks)}, wages ${Math.round(b.wages / b.weeks)}, threat ${(b.threat / Math.max(1, b.offers)).toFixed(2)}, 4-5 ${Math.round((100 * b.high) / Math.max(1, b.offers))}%`); });

// The Sunday's cost: the rivals' week alone, two seasons, the pyramid on and off.
for (const pyramid of [false, true]) {
  const s = createNewGame({ seed: 1, startCrew: 'fresh', pyramid });
  const t0 = performance.now();
  for (let w = 1; w <= 104; w++) { s.day = 7 * w; weeklyRivals(s); }
  const ms = (performance.now() - t0) / 104;
  console.log(`  Sunday (rivals' week) ${pyramid ? 'with' : 'without'} the pyramid: ${ms.toFixed(1)} ms; ${s.rivals.tongs.filter((t) => t.status === 'active').length} tongs, ${s.rivals.cards.length} names`);
}
