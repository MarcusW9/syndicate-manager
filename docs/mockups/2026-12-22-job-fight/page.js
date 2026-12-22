// Plays a recorded job fight (fights.js) round by round on the game's own live map (stage.js: ui/siteplan.js, ui/fightstage.js).
{
  const { bindSitePlan, createSides, armSound } = GameMap, $ = (id) => document.getElementById(id), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let run = 0, speed = 1, sound = true, bodies = true, cur = null, playing = false;
  const say = (t, tier = '') => { $('strip').textContent = t; $('strip').dataset.tier = tier; };
  function look() { if (!cur) return; cur.svg.classList.toggle('bodies', bodies); const fx = cur.svg.querySelector('.sp-fx'), t = cur.svg.querySelector('.sp-tokens'); if (bodies) t.after(fx); else cur.svg.querySelector('.sp-cmd').before(fx); }
  /** The map as the fight finds it: the crew where the job had them. */
  function lay(k) {
    run++; cur?.plan.syncFight(null); if (cur) cur.old = true; const f = FIGHTS[k], me = { k, f, old: false };
    $('map').innerHTML = f.svg; const place = document.createElement('p'); place.id = 'where'; place.textContent = f.tag ?? f.name; $('map').append(place);
    const c = document.createElement('span'); c.className = 'watch__caption'; c.hidden = true; $('map').append(c); let ct = 0;
    const svg = me.svg = $('map').querySelector('.siteplan'), crew = (id) => f.crew.find((o) => o.id === id) ?? null; $('sides').hidden = true;
    me.plan = bindSitePlan(svg, { team: f.crew, zone: f.zone, site: f.site, speed: () => speed, pace: () => 'watch', crew, sides: createSides($('sides'), { crew }),
      caption: (t, tier) => { if (me.old || !t) return; c.textContent = t; c.dataset.tier = tier ?? ''; c.hidden = false; clearTimeout(ct); ct = setTimeout(() => { c.hidden = true; }, 2600); }, say: (e) => { if (!me.old && e) say(e.text, e.tier); } });
    me.bodies = Bodies({ svg, crew: f.crew, seed: f.cues[0].stage.seed }); cur = me; globalThis.BodyStep = (s) => { if (bodies && !me.old) me.bodies.step(s); }; look(); return me;
  }
  // The last cue is left out: it walks the crew back into a tight knot, and this page ends on the ground they won.
  async function play(k, from = 0) {
    const me = lay(k), id = run; playing = true; $('go').textContent = 'Start over'; if (from) { me.plan.syncFight(me.f.cues[from - 1]); say(`Round ${from}. ${me.f.counts[from]} people in the fight.`); }
    for (let i = from; i < me.f.cues.length - 1; i++) { await me.plan.fight(me.f.cues[i]); if (id !== run) return; await wait(350 * speed); if (id !== run) return; }
    playing = false; const down = Object.values(me.f.cues.at(-1).stage.units).filter((u) => u.side === 'crew' && u.stance === 'down').length; say(`Won in ${me.f.cues.length - 2} rounds. ${down ? 'One runner went down and is still breathing.' : 'All your runners are on their feet.'}`); $('go').textContent = 'Play again';
  }
  const fight = () => document.querySelector('input[name=fight]:checked').value, INTRO = { floor: 'Office Data Pull. The walk out went loud on floor 16.', street: 'Kidnap Rescue. Somebody has called the police about the noise.' };
  const show = () => $('map').scrollIntoView({ block: 'nearest' });
  $('go').onclick = () => { play(fight()); show(); }; $('busy').onclick = () => { const k = fight(); play(k, FIGHTS[k].busy || 1); show(); };
  $('speed').onclick = () => { speed = speed === 1 ? 2 : 1; $('speed').textContent = speed === 1 ? 'Normal speed' : 'Half speed'; };
  $('sound').onclick = () => { sound = !sound; $('sound').textContent = sound ? 'Sound on' : 'Sound off'; globalThis.MapMute = !sound; };
  const ready = () => { const k = fight(); lay(k); cur.plan.syncFight(FIGHTS[k].cues[0]); say(INTRO[k]); playing = false; $('go').textContent = 'Start'; };
  document.querySelectorAll('input[name=fight]').forEach((i) => i.addEventListener('change', ready));
  document.querySelectorAll('input[name=look]').forEach((i) => i.addEventListener('change', () => { bodies = document.querySelector('input[name=look]:checked').value === 'bodies'; look(); }));
  let last = performance.now(); const frame = (now) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; if (bodies && cur) cur.bodies.tick(dt / speed); requestAnimationFrame(frame); };
  armSound(); ready(); requestAnimationFrame(frame);
  window.JF = { play, lay, set speed(v) { speed = v; }, get cur() { return cur; }, get playing() { return playing; } };
}
