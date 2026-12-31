import { playMission, carefulPolicy, autoFounders, keepPeople } from '../../../tests/play.js';
import { createNewGame } from '../../../src/core/state.js';
import * as M from '../../../src/core/mission.js';
import { advanceDay, calendar } from '../../../src/core/time.js';
import { templateById } from '../../../src/core/jobs.js';
import { availability } from '../../../src/core/crew.js';
import { generateRecruit, recruitToOperative } from '../../../src/core/recruits.js';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const [seed,mode]=[+process.argv[2],process.argv[3]];let s=createNewGame({seed,startCrew:'fresh',pyramid:true});if(s.founding)s=autoFounders(s);
s.rosterCap=12;while(s.crew.length<12){const c=recruitToOperative(generateRecruit(s,{}),{condition:structuredClone(s.crew[0].condition),history:[]});s.crew.push(c);}
const start=new Set(s.crew.map(o=>o.id));let jobs=0;
for(let d=0;d<364;d++){s.cash=Math.max(s.cash,30000);if(calendar(s.day).weekday!=='Sun')for(let g=0;g<4;g++){const free=s.crew.filter(o=>availability(s,o).ok).sort((a,b)=>mode==='spread'?(a.jobsWithCrew??0)-(b.jobsWithCrew??0):(b.jobsWithCrew??0)-(a.jobsWithCrew??0));
 const job=[...s.jobs].sort((a,b)=>templateById(b.templateId).pay-templateById(a.templateId).pay).find(j=>templateById(j.templateId).crewSize<=free.length);if(!job)break;
 s=M.startMission(s,job.id,free.slice(0,templateById(job.templateId).crewSize).map(o=>o.id),'stealth');s=M.closeMission(playMission(s,carefulPolicy).state);jobs++;}
 s=keepPeople(advanceDay(s));}
console.log(mode,'seed',seed,'jobs in the year',jobs,'| per runner',s.crew.filter(o=>start.has(o.id)).map(o=>o.jobsWithCrew??0).sort((a,b)=>b-a).join(' '));
