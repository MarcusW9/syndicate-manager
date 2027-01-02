// The page: the same six runners, two ways to fight it. Each has one thing for the player to decide before it starts.
import cast from 'virtual:cast';
import { playBrawl } from './brawl.js';
import { plan, odds } from './plan.js';

const $ = (q) => document.querySelector(q), us = cast.fighters.slice(0, 3).map((f) => f.name);
const MODES = {
  all: { name: 'All six at once', note: 'Everyone fights at the same time, and whoever finishes early helps a teammate.',
    ask: 'How should they fight?', calls: [['each', 'Take one each'], ['gang', 'Two on one first']],
    rules: ['Together: when two runners are on the same rival, they can hit at once, and it always lands.', 'Steps in: a runner can take a hit that would have knocked a teammate out.', 'Each side gets one of each in a fight.'] },
  line: { name: 'One pair at a time', note: 'Two fight while the rest wait at the wall. The winner stays on, still hurt, and the next runner comes in.',
    ask: 'Who goes first?', calls: us.map((n, i) => [i, n]),
    rules: ['Swap: someone badly hurt can change places with a teammate, once for each side.', 'Nobody gets health back while they wait.', 'The side that runs out of runners loses.'] },
};
const call = { all: 'each', line: 0 }, seed = { all: 3, line: 3 }; let mode = 'all', run = null, pace = 1; const known = {};
const btn = (text, on, fn) => { const b = document.createElement('button'); b.textContent = text; b.className = on ? 'on' : ''; b.setAttribute('aria-pressed', on); b.onclick = fn; return b; };
const chance = (c) => (known[mode + c] ??= odds(cast.fighters, mode, c));
function play() { run?.close(); run = playBrawl({ fight: plan(cast.fighters, mode, call[mode], seed[mode]), cast: cast.fighters, crowd: cast.crowd, tong: cast.tong, into: $('#stage') }); run.slowTo(pace); }
function draw() {
  const M = MODES[mode];
  $('#tabs').replaceChildren(...Object.entries(MODES).map(([k, m]) => btn(m.name, k === mode, () => { mode = k; draw(); play(); })));
  $('#note').textContent = M.note; $('#ask').textContent = M.ask;
  $('#calls').style.setProperty('--n', M.calls.length);
  $('#calls').replaceChildren(...M.calls.map(([c, name]) => { const b = btn(name, c === call[mode], () => { call[mode] = c; draw(); play(); }); b.append(Object.assign(document.createElement('small'), { textContent: `about ${chance(c)} in 10 to win` })); return b; }));
  $('#rules').replaceChildren(...M.rules.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
}
$('#again').onclick = play; $('#other').onclick = () => { seed[mode] += 1; play(); };
$('#slow').onclick = () => { pace = pace === 1 ? 0.4 : 1; $('#slow').textContent = pace === 1 ? 'Slow it down' : 'Normal speed'; $('#slow').setAttribute('aria-pressed', pace !== 1); run?.slowTo(pace); };
window.lab = { plan: (m, c, s) => plan(cast.fighters, m, c, s), odds: (m, c) => odds(cast.fighters, m, c), show: (m, c, s, v = 1) => { mode = m; call[m] = c; seed[m] = s; pace = v; draw(); play(); }, get run() { return run; } }; // for check.mjs
draw(); play();
