// Plays one move at a time on the game's own live map (stage.js), as it is now or with the acting (acts.js) on.
{
  const $ = (id) => document.getElementById(id), { bindSitePlan, forceEffect, forceSpecial, armSound } = GameMap, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const all = MOVES.flatMap(([, list]) => list), SAVE = 'moves-on-bodies';
  let picks = {}; try { picks = JSON.parse(localStorage.getItem(SAVE)) ?? {}; } catch { /* no storage */ }
  let cur = all.find((m) => m.id === location.hash.slice(1)) ?? all[0], acted = true, slow = 1, close = true, run = 0, plan = null;
  globalThis.MapMute = true;
  // Open pavement in the middle of the street, nothing in the way: the lead runner, three more behind, three enemies across from them.
  const AT = { r1: [142, 178], r2: [164, 160], r3: [160, 200], r4: [174, 182], 'e:1': [102, 178], 'e:2': [82, 162], 'e:3': [84, 197] };
  function base(m) {
    const c = structuredClone(SCENE.cue), kind = (n) => (n === 1 && m.foe) || 'enforcer';
    c.phase = 'round'; c.round = 1; c.lines = []; c.beats = [];
    for (const [id, u] of Object.entries(c.stage.units)) { Object.assign(u, { at: [...AT[id]], cover: 'open', stance: 'up' }); delete u.mark; delete u.act; if (u.side === 'enemy') u.kind = kind(u.n); else { u.look = 'ricochet'; delete u.blow; delete u.beam; delete u.arrow; u.gun = 'assault'; } }
    const lead = c.stage.units.r1; lead.gun = m.w;
    if (m.close) { lead.at = [117, 179]; if (m.w === 'nunchaku') lead.blow = { look: 'rods', lit: 'blue' }; }
    if (m.w === 'bow') lead.arrow = { glow: 'cyan', street: false }; if (m.w === 'liner') lead.beam = { glow: 'cyan', street: false };
    c.guards = [1, 2, 3].map((n) => ({ ...c.guards[0], n, name: `Enforcer ${n}`, kind: kind(n), hp: 3, max: 3, hpExact: 25, maxExact: 25, out: false, at: null, cover: null, plate: m.plate === n ? 1 : 0, infected: m.sick === n || undefined, st: undefined }));
    for (const r of c.runners) Object.assign(r, { hp: 3, max: 3, hpExact: r.id === 'r2' && m.id === 'aura' ? 12 : 30, maxExact: 30, down: false });
    if (m.pre) c.guards[0].st = [...m.pre]; if (m.pre2) c.guards[1].st = [...m.pre2]; if (m.id === 'chain') { c.guards[2].st = ['burning']; c.guards[0].st = undefined; }
    return c;
  }
  function round(m) { let c = base(m); c.guards.forEach((g) => { g.st = undefined; }); if (m.lines) { c.lines = m.lines(c); return c; } return forceEffect(c, m.effect); }
  async function play() {
    const id = ++run, m = cur; globalThis.Moves = acted ? Acting : null;
    plan?.syncFight(null);
    $('map').innerHTML = `${SCENE.svg}<span class="watch__caption" hidden></span>`; const svg = $('map').querySelector('.siteplan'), cap = $('map').querySelector('.watch__caption'); svg.classList.toggle('acted', acted); $('map').classList.toggle('is-close', close); let ct = 0;
    const crew = SCENE.crew.map((o, i) => ({ ...o, gear: { weapon: SCENE.items[i === 0 ? m.w : ['assault', 'pistol', 'rifle'][i - 1]] } }));
    const me = plan = bindSitePlan(svg, { team: crew, zone: 'in', site: SCENE.site, speed: () => slow, pace: () => 'watch', crew: (q) => crew.find((o) => o.id === q) ?? null, caption: (t, tier) => { if (!t || id !== run) return; cap.textContent = t; cap.dataset.tier = tier ?? ''; cap.hidden = false; clearTimeout(ct); ct = setTimeout(() => { cap.hidden = true; }, 2400 * slow); } });
    me.syncFight(base(m)); await wait(900); if (id !== run) return;
    window.LAB.playing = performance.now(); await me.fight(round(m)); if (id !== run) return; window.LAB.done = m.id;
    await wait(3200); if (id === run && !document.hidden && window.LAB.loop) play();
  }
  const store = () => { try { localStorage.setItem(SAVE, JSON.stringify(picks)); } catch { /* no storage */ } };
  function text() { return all.filter((m) => picks[m.id]?.v || picks[m.id]?.say).map((m) => `${m.name}: ${picks[m.id].v ?? 'Change it'}${picks[m.id].say ? ` (${picks[m.id].say})` : ''}`).join('\n'); }
  function tally() { const n = all.filter((m) => picks[m.id]?.v).length; $('count').textContent = n ? `${n} of ${all.length} moves decided.` : `None of the ${all.length} moves decided yet.`; $('out').value = text(); }
  function draw() {
    $('name').textContent = cur.name; $('note').textContent = acted ? cur.next : cur.now; $('now').setAttribute('aria-checked', !acted); $('next').setAttribute('aria-checked', acted);
    document.querySelectorAll('input[name=pick]').forEach((i) => { i.checked = picks[cur.id]?.v === i.value; }); $('say').value = picks[cur.id]?.say ?? '';
    $('list').querySelectorAll('button').forEach((b) => { b.setAttribute('aria-current', b.dataset.id === cur.id); b.querySelector('small').textContent = picks[b.dataset.id]?.v ?? ''; }); tally();
  }
  const go = (m) => { cur = m; try { history.replaceState(null, '', `#${m.id}`); } catch { /* framed */ } draw(); play(); };
  const show = () => $('map').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  $('list').innerHTML = MOVES.map(([h, l]) => `<h3>${h}</h3><div>${l.map((m) => `<button data-id="${m.id}"><span>${m.name}</span><small></small></button>`).join('')}</div>`).join('');
  $('list').onclick = (e) => { const b = e.target.closest('button'); if (b) { go(all.find((m) => m.id === b.dataset.id)); show(); } };
  const flip = (v) => { acted = v; draw(); play(); }; $('now').onclick = () => flip(false); $('next').onclick = () => flip(true); $('again').onclick = play;
  $('slow').onclick = () => { slow = slow === 1 ? 2.5 : 1; $('slow').setAttribute('aria-pressed', slow > 1); play(); };
  $('close').onclick = () => { close = !close; $('close').setAttribute('aria-pressed', close); $('map').classList.toggle('is-close', close); };
  $('sound').onclick = () => { MapMute = !MapMute; $('sound').setAttribute('aria-pressed', !MapMute); $('sound').textContent = MapMute ? 'Sound off' : 'Sound on'; };
  const by = (d) => go(all[(all.indexOf(cur) + d + all.length) % all.length]); $('prev').onclick = () => by(-1); $('nextmove').onclick = () => by(1);
  document.querySelectorAll('input[name=pick]').forEach((i) => i.addEventListener('change', () => { picks[cur.id] = { ...picks[cur.id], v: i.value }; store(); draw(); }));
  $('say').addEventListener('input', () => { picks[cur.id] = { ...picks[cur.id], say: $('say').value.trim() }; store(); tally(); });
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText($('out').value); $('copy').textContent = 'Copied'; } catch { $('out').select(); $('copy').textContent = 'Select the text below'; } setTimeout(() => { $('copy').textContent = 'Copy choices'; }, 1800); };
  window.LAB = { go, flip, all, loop: true, forceSpecial, get cur() { return cur; } };
  armSound(); draw(); play();
}
