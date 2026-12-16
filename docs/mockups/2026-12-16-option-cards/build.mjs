// Builds option-cards.html from the game's real art (portraits, district scenes). Run: node docs/mockups/2026-12-16-option-cards/build.mjs
import { writeFileSync } from 'node:fs';
import { createNewGame } from '../../../src/core/state.js';
import { portrait } from '../../../src/ui/art.js';
import { districtArt, loadScenes } from '../../../src/ui/districtArt.js';
await loadScenes();
const s = createNewGame({ seed: 7 });
const [stitch, jax, stat, wheels] = s.crew;
const P = (op, n = 96) => portrait(op, { size: n });
const docks = districtArt('docks');

const css = `
:root{--bg:#0a0c0f;--card:#17161a;--card2:#1d1b20;--hair:#2c2a30;--line:#403b41;--teal:#6fb8b0;--amber:#e2a23f;--faint:#8a828b;--red:#cf5450;--text:#e9ecf1;--muted:#8a93a6;--green:#5fe0a5}
*{box-sizing:border-box;margin:0}
body{background:#050607;color:var(--text);font:15px/1.45 system-ui,sans-serif;padding:24px;display:flex;flex-direction:column;gap:34px}
.d{font-family:Rajdhani,'Arial Narrow',sans-serif;text-transform:uppercase;letter-spacing:.14em}
h2.lab{font:600 13px Rajdhani,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--teal);margin-bottom:8px}
.note{color:var(--muted);font-size:13px;max-width:1000px;margin-top:8px}
.reader{width:900px;background:var(--card);border:1px solid var(--hair);padding:22px 24px 24px;position:relative;clip-path:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,0 100%);background-image:linear-gradient(var(--card2),var(--card))}
.reader:before{content:"";position:absolute;top:0;left:16px;width:36px;height:2px;background:var(--teal)}
.kick{font:600 11px Rajdhani,sans-serif;letter-spacing:.2em;color:var(--faint);text-transform:uppercase}
.reader h3{font:700 26px Rajdhani,sans-serif;letter-spacing:.08em;text-transform:uppercase;margin:4px 0 10px}
.reader p{color:#cfd3dc;max-width:68ch}
.ask{display:flex;justify-content:space-between;align-items:baseline;margin:22px 0 10px}
.ask b{font:600 13px Rajdhani,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:var(--faint)}
.ask span{font-size:13px;color:var(--amber)}
.opts{display:grid;gap:14px}.two{grid-template-columns:1fr 1fr}.three{grid-template-columns:repeat(3,1fr)}
.opt{position:relative;display:flex;flex-direction:column;background:#121115;border:1px solid var(--line);clip-path:polygon(0 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%);cursor:pointer;min-height:44px}
.opt .pic{height:150px;display:flex;align-items:center;justify-content:center;gap:4px;background:#0c0d10;border-bottom:1px solid var(--hair);overflow:hidden;position:relative}
.opt .pic svg.portrait{width:110px;height:110px}
.opt .pic .scene{width:100%;height:100%;object-fit:cover}
.opt .pic.faces svg.portrait{width:76px;height:76px}
.opt .body{padding:12px 14px 14px;display:flex;flex-direction:column;gap:4px;flex:1}
.opt .t{font:700 17px Rajdhani,sans-serif;letter-spacing:.12em;text-transform:uppercase}
.opt .m{color:var(--muted);font-size:13px}
.opt .cost{font:600 15px Rajdhani,sans-serif;letter-spacing:.06em;margin-top:auto;padding-top:8px}
.cost.out{color:var(--amber)}.cost.in{color:var(--green)}.cost.risk{color:var(--red)}
.opt .go{display:none;margin-top:10px;background:var(--red);color:#1a0b0b;text-align:center;font:700 14px Rajdhani,sans-serif;letter-spacing:.2em;text-transform:uppercase;padding:12px;min-height:44px;clip-path:polygon(0 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%)}
.opt.on{border-color:var(--red);box-shadow:inset 0 0 0 1px var(--red)}
.opt.on:after{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--red)}
.opt.on .go{display:block}
.opts.picked .opt:not(.on){opacity:.55}
.joss-pick{position:absolute;top:8px;left:8px;font:600 10px Rajdhani,sans-serif;letter-spacing:.18em;color:var(--teal);background:#0a0c0fdd;border:1px solid var(--teal);padding:2px 6px;text-transform:uppercase}
.seal{width:92px;height:92px;display:grid;place-items:center;border:2px solid #b48cff;color:#b48cff;font:700 34px Rajdhani,sans-serif;letter-spacing:.06em;clip-path:polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,0 100%);background:#18141f}
.arrow{color:var(--faint);font:700 22px Rajdhani;margin:0 6px}
.ghost{opacity:.35;filter:grayscale(1)}
.foot{margin-top:10px;color:var(--faint);font-size:12.5px}
.phone{width:390px;background:var(--bg);border:1px solid var(--hair);padding:14px}
.phone .reader{width:auto;padding:16px}
.phone .opts.two,.phone .opts.three{grid-template-columns:1fr}
.phone .opt{flex-direction:row;align-items:stretch}
.phone .opt .pic{width:96px;height:auto;min-height:96px;border-bottom:0;border-right:1px solid var(--hair);flex:none}
.phone .opt .pic svg.portrait{width:80px;height:80px}
.phone .opt .pic.faces svg.portrait{width:44px;height:44px}
.phone .opt .pic.faces{flex-wrap:wrap;align-content:center}
.phone .opt .go{margin-top:8px;padding:10px}
.phone .joss-pick{top:auto;bottom:6px;left:6px;right:6px;text-align:center;font-size:9px;letter-spacing:.12em;padding:1px 2px}
.phone .opt .pic .ghost,.phone .opt .pic .arrow{display:none}
.phone .seal{width:60px;height:60px;font-size:24px}
.phone .go .long{display:none}
`;

const reader = (kick, title, body, ask, cards, cls, foot = '') => `<div class="reader"><div class="kick">${kick}</div><h3>${title}</h3><p>${body}</p>
<div class="ask"><b>Your call</b><span>${ask}</span></div><div class="opts ${cls}">${cards}</div>${foot ? `<p class="foot">${foot}</p>` : ''}</div>`;
const card = ({ pic, picCls = '', t, m, cost, costCls = '', go, on = false, pick = false }) => `<div class="opt ${on ? 'on' : ''}"><div class="pic ${picCls}">${pick ? '<span class="joss-pick">Joss would</span>' : ''}${pic}</div>
<div class="body"><span class="t">${t}</span><span class="m">${m}</span><span class="cost ${costCls}">${cost}</span><span class="go">${go}</span></div></div>`;

const poach = (picked) => reader('Crew · Poach · Day 38', 'The Lantern Mob wants Stitch',
  `Joss: "The Lantern Mob has made Stitch an offer: ¥1,150 a week, and ¥6,000 to us for letting them go. Stitch told us first, which counts for something. We've got a week. Match it and they stay, or take the money and wish them well."`,
  'Answer by Wed 45',
  card({ pic: P(stitch), t: 'Match it', m: 'Stitch stays, on the new pay. The crew notices we fought for them.', cost: '¥1,150 a week · was ¥700', costCls: 'out', go: 'Match it<span class="long"> · ¥1,150 a week</span>', on: picked, pick: true })
  + card({ pic: `${P(stitch, 70).replace('class="art portrait"', 'class="art portrait ghost"')}<span class="arrow">›</span><span class="seal">LM</span>`, t: 'Let them go', m: 'Stitch goes to the Lantern Mob. The buyout is paid to us.', cost: '+ ¥6,000 to us', costCls: 'in', go: 'Let Stitch go<span class="long"> · + ¥6,000</span>' }),
  `two ${picked ? 'picked' : ''}`, 'Unanswered by Wed 45, they go and the buyout is paid to us.');

const hall = reader('Crew · Hall offer · Day 38', 'A contact has a place for us in the Docks',
  'They can put us in the old net loft over Pier 4: 4 beds, ¥900 a week, ¥2,500 down. A hall there means people of ours living in the Docks, more rent, and somewhere else to look after.',
  'No deadline',
  card({ pic: docks, t: 'Open the hall', m: 'The net loft over Pier 4 · 4 beds.', cost: '¥2,500 down · then ¥900 a week', costCls: 'out', go: 'Open the hall · ¥2,500', on: true })
  + card({ pic: '<span class="d" style="color:var(--faint);font-size:13px">The offer stays open</span>', t: 'Not now', m: 'Keep the message. Open it later from Tong › Halls.', cost: 'Nothing spent', go: 'Not now' }),
  'two picked');

const fight = reader('Fight · Container 409 · The Docks', 'They walked into a crew at the gate',
  'Jax: "Six of them at the gate, two with guns. Static is on the fence, Wheels has the van running. Your call, boss."',
  'They wait for you',
  card({ pic: P(jax, 76) + P(stat, 76) + P(wheels, 76), picCls: 'faces', t: 'Watch the fight', m: 'You see it live and call the moves.', cost: 'Your orders, your risk', go: 'Watch the fight', pick: true })
  + card({ pic: P(jax, 76) + P(stat, 76) + P(wheels, 76), picCls: 'faces', t: 'Let them fight it', m: 'Steady orders. A report when it is over.', cost: 'Steady orders · a report after', costCls: '', go: 'Let them fight it', on: true })
  + card({ pic: `<span class="d" style="color:var(--faint);font-size:13px">Van › home</span>`, t: 'Pull out', m: 'Everyone comes home. The job is lost.', cost: 'No pay · no one hurt', costCls: 'risk', go: 'Pull out and come home' }),
  'three picked');

const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Option cards mockup</title><style>${css}</style></head><body>
<div><h2 class="lab">Option cards · 2026-12-16</h2><p class="note">Decisions in the reader as cards with the game's own pictures, after Football Manager's kit choice. Tap a card to light it (a red edge) and show its one solid button; a second tap on that button confirms. Nothing happens on hover (iOS). The other cards dim but stay tappable. "Joss would" marks Joss's pick where the game has one. Real portraits and the Docks scene; the poach and hall-offer text follows the game's own templates. The rival tong (\"the Lantern Mob\"), the loft and the fight lines are placeholders.</p></div>
<div><h2 class="lab">1 · A rival offer, nothing picked yet</h2>${poach(false)}</div>
<div><h2 class="lab">2 · The same, Match it tapped: its button shows, the other card dims</h2>${poach(true)}</div>
<div><h2 class="lab">3 · A hall offer, with the district's picture</h2>${hall}</div>
<div><h2 class="lab">4 · A fight call, three ways</h2>${fight}</div>
<div><h2 class="lab">5 · Phone: the same cards as rows, picture on the left</h2><div class="phone">${poach(true)}</div></div>
</body></html>`;
writeFileSync(new URL('./option-cards.html', import.meta.url), html);
console.log('ok', html.length);
