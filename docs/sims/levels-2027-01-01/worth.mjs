// What a year of each kind of work is worth in main jobs, and the level it reaches: node worth.mjs (instant).
// The away rows are the most they could ever be: back to back, no rest, no wounds. The job rows are from year.mjs.
import { GOALS } from '../../../src/data/expeditions.js';
const DAY = 0.15, FIGHT = 0.25, OUT = 0.5; // proposed: a day away, a journey's fight, a job pulled out of
const level = (jobs) => { let n = 1, c; while (jobs >= (c = Math.min(6, 4 + (n - 1) * 0.1))) { jobs -= c; n++; } return n; };
const show = (name, jobs) => console.log(name.padEnd(52), jobs.toFixed(0).padStart(4), 'jobs, level', level(jobs));
const pulled = 79 / 372; // of all jobs, year.mjs
show('the most used runner (171 jobs)', 171 * (1 - pulled * (1 - OUT)));
show('work shared evenly by 12 (67 jobs)', 67 * (1 - pulled * (1 - OUT)));
show('a post, the Nines or side work, every day', 364 * DAY);
for (const g of Object.values(GOALS)) show(`journeys back to back: ${g.name} (${g.days} days, ${g.fights.length} fights)`, (364 / g.days) * (g.days * DAY + g.fights.length * FIGHT));
console.log('levels at 40, 93, 213, 573 jobs:', [40, 93.2, 213.2, 573.2].map(level).join(', '), '| at 50 jobs:', level(50));
