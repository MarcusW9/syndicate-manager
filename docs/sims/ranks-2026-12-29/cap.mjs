import { createNewGame } from '../../../src/core/state.js';
import { dossierOf } from '../../../src/core/dossier.js';
import { ratingOf, cardRating } from '../../../src/core/rating.js';
import { STAT_INFO } from '../../../src/data/stats.js';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const PAIRS=['weapons+tech','weapons+physical','weapons+mental','tech+physical','mental+support'];
export const parts=(st)=>{const b={};for(const k in st){const g=STAT_INFO[k]?.group;if(g)b[g]=Math.max(b[g]??0,st[k]);}const e=Object.entries(b).sort((a,b)=>b[1]-a[1]);const [g0,v0]=e[0];const add=e.slice(1).filter(([g,v])=>v>=v0-1&&(PAIRS.includes(g0+'+'+g)||PAIRS.includes(g+'+'+g0))).slice(0,2);return {score:v0+add.length,groups:[g0,...add.map(x=>x[0])]};};
const roles={},gaps=[],before=[];let S=0,F=0;const N=30;
for(let seed=1;seed<=N;seed++){const s=createNewGame({seed,startCrew:'fresh',pyramid:true});for(const c of s.rivals.cards){const d=dossierOf(s,c);const p=parts(d.stats);if(p.score<19)continue;S++;roles[c.role]=(roles[c.role]??0)+1;if(p.groups.includes('weapons'))F++;
 before.push(Math.abs(ratingOf(d)-cardRating(c)));const st={...d.stats};for(let g=0;g<40&&parts(st).score>18;g++){const k=Object.keys(st).sort((a,b)=>st[b]-st[a])[0];st[k]--;}
 gaps.push(ratingOf(d)-ratingOf({...d,stats:st}));}}
gaps.sort((a,b)=>a-b);const q=(p)=>gaps[Math.floor(p*(gaps.length-1))];
console.log('S per city',S/N,'fighters among them',(F/N).toFixed(1),'roles',Object.entries(roles).map(([k,v])=>k+' '+(v/N).toFixed(1)).join(', '));
console.log('hidden rating lost by trimming an S to an A: median',q(.5),'90%',q(.9),'most',q(1));
