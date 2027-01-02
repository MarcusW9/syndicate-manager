// Prototype (2027-01-02): abilities you can change, by drag and drop or by tapping. Nothing in src/ changes. Writes prototype.html (one page, with the
// game's own ability icons and card text), then drives it and takes pictures:  node docs/mockups/2027-01-02-ability-loadout/build.mjs   (about 10 seconds)
// The runner, which abilities are Ready, the upgrades they have and the price are samples. Words are drafts.
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { MOVES, PAYLOADS, PASSIVES } from '../../../src/data/builds.js';
import { skillIcon } from '../../../src/ui/skillicons.js';
import { portrait } from '../../../src/ui/art.js';
import { createNewGame } from '../../../src/core/state.js';
import { statLabel } from '../../../src/data/stats.js';

const here = fileURLToPath(new URL('.', import.meta.url));
const op = createNewGame({ seed: 1 }).crew.find((o) => o.id === 'jax');
const START = ['ricochet', 'fragGrenade', 'counter', 'stareDown', 'incendiary'], UPS = { ricochet: 2, fragGrenade: 1, counter: 1 };
const READY = new Set([...START, 'payback', 'gotYou', 'pinningShot', 'knockedBack', 'iceRounds', 'spotter', 'rout', 'cytotoxic', 'overHere']);
const all = [...Object.values(MOVES), ...Object.values(PAYLOADS), ...Object.values(PASSIVES)].filter((p) => !p.draft).map((p) => ({
  id: p.id, name: p.name, kind: PASSIVES[p.id] ? 'Always on' : PAYLOADS[p.id] ? 'Payload' : 'Move', desc: p.desc, ready: READY.has(p.id), ups: UPS[p.id] ?? 0,
  needs: Object.entries(p.needs ?? {}).map(([k, n]) => `${statLabel(k)} ${n}`).join(', '), icon: skillIcon(p.id, 44) }));
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Ability loadout prototype</title>
<meta name="claude:search" content="A working prototype of a game screen where a runner's five ability slots are changed by dragging abilities in and out, or by tapping. Dark, teal and yellow, in a cyberpunk crew-management style. Shows the price of a change before it is saved.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@600;700&display=swap">
<style>
:root{color-scheme:dark;--bg:#0a0c0f;--panel:#17161b;--deep:#0f0e12;--hair:#363238;--teal:#6fb8b0;--bright:#3de8d8;--warn:#f2d541;--ink:#e9ecf1;--muted:#a39ca8;--red:#cf5450;--d:'Rajdhani','Arial Narrow',system-ui,sans-serif}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.4 system-ui,sans-serif;overflow-x:clip;-webkit-user-select:none;user-select:none}
button{font:inherit;color:inherit}main{max-width:1000px;margin:0 auto;padding:0 16px 110px}
header{display:flex;align-items:center;gap:12px;padding:12px 0}header svg{width:56px;height:56px;border:1px solid var(--hair)}h1{margin:0;font:700 26px/1 var(--d);text-transform:uppercase;letter-spacing:.04em}header p{margin:3px 0 0;color:var(--muted)}header b{margin-left:auto;font:700 18px var(--d)}
h2{margin:18px 0 8px;font:700 15px var(--d);letter-spacing:.1em;text-transform:uppercase;color:var(--teal);display:flex;justify-content:space-between}h2 span{color:var(--muted)}
.five{position:sticky;top:0;z-index:5;background:var(--bg);padding:6px 0 8px;border-bottom:1px solid var(--hair)}#slots{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.slot{min-height:108px;padding:6px 2px;background:var(--deep);border:1px solid color-mix(in srgb,var(--teal) 55%,transparent);display:grid;grid-template-rows:14px 44px 1fr 6px;justify-items:center;gap:3px;text-align:center;touch-action:none;cursor:grab}
.slot small{font:600 11px var(--d);color:var(--muted);white-space:nowrap}.slot strong{font:700 12px/1.05 var(--d);text-transform:uppercase;overflow-wrap:normal}.slot.none{border:1px dashed var(--hair)}.slot.none strong{color:var(--muted)}
.slot.can{border-color:var(--warn);background:#2a2714}.slot.over{background:#4a4317;outline:2px solid var(--warn)}.slot.no{opacity:.35}.slot.new{box-shadow:inset 0 -3px var(--warn)}
.pips{display:flex;gap:3px}.pips i{width:10px;height:4px;background:#3a3f46}.pips i.on{background:var(--warn)}
#say{margin:8px 0 0;min-height:40px;color:var(--muted);font-size:14px}#say.hot{color:var(--warn)}
ul{list-style:none;margin:0;padding:0;display:grid;gap:5px}@media(min-width:760px){ul{grid-template-columns:1fr 1fr}}
li{background:var(--panel);border:1px solid var(--hair)}li.sel{border-color:var(--warn)}li.held{opacity:.45}li.locked{opacity:.55}
.row{display:grid;grid-template-columns:52px minmax(0,1fr) auto;align-items:center;min-height:56px}.grip{width:52px;height:56px;display:grid;place-items:center;touch-action:none;cursor:grab}.grip svg{width:40px;height:40px}
.row button{all:unset;box-sizing:border-box;min-height:56px;padding:6px 8px;cursor:pointer;display:grid;align-content:center}.row button:focus-visible,.slot:focus-visible,.bar button:focus-visible{outline:2px solid var(--bright)}
.row b{font:700 16px var(--d);letter-spacing:.02em}.row small{color:var(--muted);font-size:13px}.tag{padding-right:10px;font:700 13px var(--d);color:var(--teal)}.more{padding:0 12px 12px;font-size:14px}
.bar{position:fixed;left:0;right:0;bottom:0;z-index:9;background:#1d1b21;border-top:1px solid var(--hair);padding:10px 16px calc(10px + env(safe-area-inset-bottom))}.bar div{max-width:968px;margin:0 auto;display:flex;gap:10px;align-items:center}.bar p{flex:1;margin:0;line-height:1.25}.bar strong{display:block;font:700 18px var(--d)}.bar small{color:var(--muted);font-size:13px}
.bar button{min-height:48px;padding:0 16px;font:700 16px var(--d);text-transform:uppercase;letter-spacing:.05em;border:1px solid var(--teal);background:none;cursor:pointer}.bar .go{background:var(--red);border-color:var(--red);color:#fff}.bar[hidden]{display:none}
#ghost{position:fixed;z-index:20;pointer-events:none;transform:translate(-50%,-70%) scale(1.25);filter:drop-shadow(0 8px 14px #000)}#ghost[hidden]{display:none}
@media(max-width:375px){.slot strong{font-size:11px}}
@media(orientation:landscape) and (max-height:500px){.slot{min-height:84px;grid-template-rows:12px 36px 1fr 5px}.slot svg{width:34px;height:34px}header{padding:6px 0}header svg{width:36px;height:36px}#say{min-height:20px;margin-top:4px}}
</style></head><body><main>
<header>${portrait(op, { size: 56 })}<div><h1>${op.handle}</h1><p>Level 18</p></div><b id="cash"></b></header>
<section class="five"><div id="slots"></div><p id="say" role="status"></p></section>
<h2>Can use <span id="n1"></span></h2><ul id="ready"></ul><h2>Not ready yet <span id="n2"></span></h2><ul id="locked"></ul></main>
<div class="bar" hidden><div><p><strong id="sum"></strong><small id="note"></small></p><button id="undo">Undo</button><button id="save" class="go">Save</button></div></div><div id="ghost" hidden></div>
<script>{
const ALL=${JSON.stringify(all).replaceAll('</', '<\\/')},PRICE=200,by=Object.fromEntries(ALL.map(a=>[a.id,a])),$=i=>document.getElementById(i);
let saved=${JSON.stringify(START)},now=[...saved],cash=12400,sel=null,open=null,drag=null,msg='';
const isPay=id=>by[id]?.kind==='Payload',payAt=()=>now.findIndex(isPay);
// Where an ability may go: a payload only over the one carried, if there is one.
const can=(id,i)=>!(isPay(id)&&payAt()>=0&&payAt()!==i&&!now.includes(id));
const cost=()=>{const added=now.filter(x=>x&&!saved.includes(x)).length,empty=saved.filter(x=>!x).length;return Math.max(0,added-empty)*PRICE};
const back=()=>saved.filter(x=>x&&!now.includes(x)).reduce((n,x)=>n+by[x].ups,0);
const pips=a=>'<span class="pips">'+[1,2].map(n=>'<i class="'+(a.ups>=n?'on':'')+'"></i>').join('')+'</span>';
function put(id,i){if(!can(id,i)){msg='One payload at a time: drop it on '+by[now[payAt()]].name+'.';return false}const from=now.indexOf(id);if(from>=0)[now[from],now[i]]=[now[i],now[from]];else now[i]=id;msg='';return true}
function draw(){const live=drag?.id??sel;let n=0;
$('slots').innerHTML=now.map((id,i)=>{const a=by[id],k=a?a.kind==='Move'?++n+['st','nd','rd','th','th'][n-1]+' move':a.kind:'Slot';return '<div class="slot'+(a?'':' none')+(live&&live!==id?can(live,i)?' can':' no':'')+(drag?.over===i?' over':'')+(a&&!saved.includes(id)?' new':'')+'" tabindex="0" role="button" data-i="'+i+'" aria-label="'+k+': '+(a?a.name:'empty')+'"><small>'+k+'</small>'+(a?a.icon:'<span></span>')+'<strong>'+(a?a.name:'Empty')+'</strong>'+(a?pips(a):'')+'</div>'}).join('');
const row=a=>'<li class="'+(sel===a.id?'sel ':'')+(now.includes(a.id)?'held ':'')+(a.ready?'':'locked')+'"><div class="row"><span class="grip" data-id="'+(a.ready?a.id:'')+'">'+a.icon+'</span><button data-row="'+a.id+'" aria-expanded="'+(open===a.id)+'"><b>'+a.name+'</b><small>'+a.kind+(a.ready?'':' · needs '+a.needs)+'</small></button><span class="tag">'+(now.includes(a.id)?'In use':'')+'</span></div>'+(open===a.id?'<div class="more">'+a.desc.replace(/</g,'&lt;')+'</div>':'')+'</li>';
const r=ALL.filter(a=>a.ready),l=ALL.filter(a=>!a.ready);if(!drag||!$('ready').children.length){$('ready').innerHTML=r.map(row).join('');$('locked').innerHTML=l.map(row).join('')}$('n1').textContent=r.length;$('n2').textContent=l.length;
$('say').className=msg||live?'hot':'';$('say').textContent=msg||(live?by[live].name+': '+(drag?'drop it on a slot.':'tap a slot to put it there.'):'Drag an icon onto a slot, or tap an ability and then a slot. Moves go off in the order of their slots.');
$('cash').textContent='¥'+cash.toLocaleString('en-US');const changed=now.some((x,i)=>x!==saved[i]),c=cost(),b=back();document.querySelector('.bar').hidden=!changed;
$('sum').textContent=c?'Costs ¥'+c:'Free';$('note').textContent=b?b+(b>1?' upgrades come':' upgrade comes')+' back to pick again':c?'For the new abilities':'Changing the order costs nothing'}
const slotAt=(x,y)=>{const s=document.elementFromPoint(x,y)?.closest('.slot');return s?+s.dataset.i:null};
document.addEventListener('pointerdown',e=>{const g=e.target.closest('.grip'),s=e.target.closest('.slot'),id=g?g.dataset.id:s?now[s.dataset.i]:null;if(!id||e.button)return;drag={id,x:e.clientX,y:e.clientY,on:false,from:s?+s.dataset.i:null,over:null}});
document.addEventListener('pointermove',e=>{if(!drag)return;if(!drag.on&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;if(!drag.on){drag.on=true;sel=null;msg='';$('ghost').innerHTML=by[drag.id].icon;$('ghost').hidden=false;draw()}
$('ghost').style.left=e.clientX+'px';$('ghost').style.top=e.clientY+'px';const o=slotAt(e.clientX,e.clientY);if(o!==drag.over){drag.over=o;draw()}});
const end=e=>{if(!drag)return;const d=drag;drag=null;$('ghost').hidden=true;if(!d.on)return;swallow=true;setTimeout(()=>swallow=false,50);if(e.type==='pointerup'){const o=slotAt(e.clientX,e.clientY);if(o!=null)put(d.id,o);else if(d.from!=null&&e.target.closest?.('ul')){now[d.from]=null;msg=''}}draw()};let swallow=false;
document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
const act=e=>{if(swallow)return;const s=e.target.closest('.slot'),r=e.target.closest('[data-row],.grip');if(s){const i=+s.dataset.i;if(sel){const id=sel;if(put(id,i))sel=null}else if(now[i]){sel=now[i];open=sel}}else if(r){const id=r.dataset.row||r.dataset.id;if(!id)return;open=open===id&&sel===id?null:id;sel=open&&by[id].ready?id:null;msg=''}else return;draw()};
document.addEventListener('click',act);document.addEventListener('keydown',e=>{if(e.target.matches('.slot')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();act(e)}});
$('undo').onclick=()=>{now=[...saved];sel=null;msg='';draw()};$('save').onclick=()=>{cash-=cost();for(const x of saved)if(x&&!now.includes(x))by[x].ups=0;saved=[...now];sel=null;msg='Saved.';draw();msg=''};
draw();
}</script></body></html>`;
writeFileSync(`${here}prototype.html`, html);

const b = await chromium.launch(); let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.error('FAILED', t); } };
const openAt = async (width, height) => { const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: 2 }); p.on('pageerror', (e) => ok(false, e.message)); await p.goto(pathToFileURL(`${here}prototype.html`).href, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(400); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `wider than ${width}`); return p; };
const mid = async (p, q) => { const r = await p.locator(q).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
const lift = async (p, from, to) => { await p.mouse.move(...await mid(p, from)); await p.mouse.down(); const [x, y] = await mid(p, to); await p.mouse.move(x, y - 20, { steps: 6 }); await p.mouse.move(x, y, { steps: 3 }); };
const snap = (p, n) => p.screenshot({ path: `${here}shots/${n}.png` });
const names = (p) => p.locator('.slot strong').allTextContents(); const sum = (p) => p.locator('#sum').textContent();
try {
  const p = await openAt(390, 844); await snap(p, '1-start');
  await lift(p, '[data-id="payback"]', '[data-i="2"]'); await snap(p, '2-dragging'); await p.mouse.up(); await snap(p, '3-price');
  ok((await names(p))[2] === 'Payback' && await sum(p) === 'Costs ¥200', 'a swap by dragging costs 200');
  await lift(p, '[data-i="0"]', '[data-i="1"]'); await p.mouse.up(); ok((await names(p))[0] === 'Frag Grenade' && await sum(p) === 'Costs ¥200', 'a new order is free');
  await p.locator('[data-id="iceRounds"]').scrollIntoViewIfNeeded(); await lift(p, '[data-id="iceRounds"]', '[data-i="0"]'); await p.mouse.up(); ok(!(await names(p)).includes('Ice Rounds'), 'a second payload is refused');
  await lift(p, '[data-id="iceRounds"]', '[data-i="4"]'); await p.mouse.up(); ok((await names(p))[4] === 'Ice Rounds' && await sum(p) === 'Costs ¥400', 'a payload swaps with the payload');
  await p.click('#save'); ok(await p.locator('#cash').textContent() === '¥12,000' && !await p.locator('.bar').isVisible(), 'saved and paid'); await p.close();
  const q = await openAt(360, 740); await q.click('[data-row="gotYou"]'); await snap(q, '4-tap'); await q.click('[data-i="3"]'); ok((await names(q))[3] === 'I’ve Got You', 'tap an ability, tap a slot'); await q.click('#undo'); ok((await names(q))[3] === 'Stare Down', 'undo'); await q.close();
  const r = await openAt(844, 390); await lift(r, '[data-id="payback"], [data-id="counter"]', '[data-i="1"]'); await snap(r, '5-sideways'); await r.mouse.up(); await r.close();
  const s = await b.newPage({ viewport: { width: 2000, height: 900 } }); const { readFileSync } = await import('node:fs');
  const fig = (f, t, w) => `<figure style="width:${w}px"><figcaption>${t}</figcaption><img src="data:image/png;base64,${readFileSync(`${here}shots/${f}.png`).toString('base64')}"></figure>`;
  await s.setContent(`<style>body{margin:0;padding:30px;background:#050608;color:#6fdccf;font:600 22px system-ui;width:max-content}section{display:flex;gap:24px;align-items:start}figure{margin:0 0 26px}figcaption{margin-bottom:10px}img{width:100%;display:block}</style><section>${fig('1-start', 'The screen', 390)}${fig('2-dragging', 'Dragging Payback over Counter', 390)}${fig('3-price', 'The price, before you save', 390)}${fig('4-tap', 'Or tap an ability, then a slot', 360)}</section>${fig('5-sideways', 'Sideways', 844)}`);
  await s.waitForTimeout(300); const box = await s.evaluate(() => [document.body.scrollWidth, document.body.scrollHeight]); await s.setViewportSize({ width: box[0], height: box[1] }); await s.screenshot({ path: `${here}sheet.png` });
} finally { await b.close(); }
if (bad) process.exit(1); console.log('prototype works');
