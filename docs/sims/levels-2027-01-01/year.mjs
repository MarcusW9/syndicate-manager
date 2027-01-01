// How many jobs a runner does in a year, in a tong of 12: node year.mjs <seed> best|spread. About 40 seconds.
// best: the runners with most jobs go first; spread: those with fewest. Careful play, rest and wounds as in the game.
const R = new URL('../../../', import.meta.url).href;
const [{ playMission, carefulPolicy, autoFounders, keepPeople }, { createNewGame }, M, { advanceDay, calendar }, { templateById }, { availability }, { generateRecruit, recruitToOperative }] = await Promise.all(
  ['tests/play.js', 'src/core/state.js', 'src/core/mission.js', 'src/core/time.js', 'src/core/jobs.js', 'src/core/crew.js', 'src/core/recruits.js'].map((f) => import(R + f)));
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const [seed, mode] = [+process.argv[2], process.argv[3]];
let s = createNewGame({ seed, startCrew: 'fresh', pyramid: true }); if (s.founding) s = autoFounders(s); s.rosterCap = 12;
const fill = () => { while (s.crew.length < 12) s.crew.push(recruitToOperative(generateRecruit(s, {}), { condition: structuredClone(s.crew[0].condition), history: [] })); };
fill(); let jobs = 0, out = 0;
for (let d = 1; d <= 364; d++) {
  s.cash = Math.max(s.cash, 30000); if (s.crew.length && s.crew.length < 12) fill();
  if (calendar(s.day).weekday !== 'Sun') for (let g = 0; g < 4; g++) {
    const free = s.crew.filter((o) => availability(s, o).ok).sort((a, b) => (mode === 'spread' ? 1 : -1) * ((a.jobsWithCrew ?? 0) - (b.jobsWithCrew ?? 0)));
    const job = [...s.jobs].sort((a, b) => templateById(b.templateId).pay - templateById(a.templateId).pay).find((j) => templateById(j.templateId).crewSize <= free.length); if (!job) break;
    const n = M.startMission(s, job.id, free.slice(0, templateById(job.templateId).crewSize).map((o) => o.id), ['stealth', 'loud', 'con', 'tech'][jobs % 4]); if (n === s) break;
    const p = playMission(n, carefulPolicy).state; if (p.activeMission?.aborted) out++; s = M.closeMission(p); jobs++;
  }
  s = keepPeople(advanceDay(s));
}
console.log(mode, seed, 'jobs', jobs, 'pulled out', out, 'each runner', s.crew.map((o) => o.jobsWithCrew ?? 0).sort((a, b) => b - a).join(' '));
