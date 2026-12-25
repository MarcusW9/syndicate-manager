// Plays one move at a time on the game's own live map (stage.js), as it is now or with the acting (acts.js) on.
{
  const $ = (id) => document.getElementById(id), { bindSitePlan, forceEffect, forceSpecial, armSound } = GameMap, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const all = MOVES.flatMap(([, list]) => list), SAVE = 'moves-on-bodies';
  let picks = {}; try { picks = JSON.parse(localStorage.getItem(SAVE)) ?? {}; } catch { /* no storage */ }
  let cur = all.find((m) => m.id === location.hash.slice(1)) ?? all[0], ver = 1, slow = 1, close = true, run = 0, plan = null;
  globalThis.MapMute = true;
  // Most moves have one proposal; a move with `looks` has several to compare. Version 0 is the game today.
  const versions = (m) => (m.built ? [{ name: 'In the game', note: m.built }] : [{ name: 'Now', note: m.now }, ...(m.looks ?? [{ name: 'Proposed', note: m.next }])]), choices = (m) => (m.built ? [] : [...(m.looks ? m.looks.map((l) => [l.name, l.name]) : [['Proposed', 'Take proposed']]), ['Keep now', 'Keep now'], ['Change it', 'Change it']]);
  const picked = (m) => { const v = picks[m.id]?.v; return choices(m).some(([q]) => q === v) ? v : undefined; };
  // Open pavement in the middle of the street, nothing in the way: the lead runner, three more behind, three enemies across from them.
  const AT = { r1: [142, 178], r2: [164, 160], r3: [160, 200], r4: [174, 182], 'e:1': [102, 178], 'e:2': [82, 162], 'e:3': [84, 197] };
  function base(m) {
    const c = structuredClone(SCENE.cue), kind = (n) => (n === 1 && m.foe) || 'enforcer';
    c.phase = 'round'; c.round = 1; c.lines = []; c.beats = [];
    for (const [id, u] of Object.entries(c.stage.units)) { Object.assign(u, { at: [...AT[id]], cover: 'open', stance: 'up' }); delete u.mark; delete u.act; if (u.side === 'enemy') u.kind = kind(u.n); else { u.look = 'ricochet'; delete u.blow; delete u.beam; delete u.arrow; u.gun = 'assault'; } }
    const lead = c.stage.units.r1; lead.gun = m.w; if (m.id === 'gunfire') { c.stage.units.r3.gun = 'pistol'; c.stage.units.r4.gun = 'rifle'; }
    if (m.close) { lead.at = [117, 179]; if (m.w === 'nunchaku') lead.blow = { look: 'rods', lit: 'blue' }; }
    if (m.w === 'bow') lead.arrow = { glow: 'cyan', street: false }; if (m.w === 'liner') lead.beam = { glow: 'cyan', street: false };
    c.guards = [1, 2, 3].map((n) => ({ ...c.guards[0], n, name: `Enforcer ${n}`, kind: kind(n), hp: 3, max: 3, hpExact: 25, maxExact: 25, out: false, at: null, cover: null, plate: m.plate === n ? 1 : 0, infected: m.sick === n || undefined, st: undefined }));
    for (const r of c.runners) Object.assign(r, { hp: 3, max: 3, hpExact: r.id === 'r2' && m.id === 'aura' ? 12 : 30, maxExact: 30, down: false });
    if (m.pre) c.guards[0].st = [...m.pre]; if (m.pre2) c.guards[1].st = [...m.pre2]; if (m.id === 'chain') { c.guards[2].st = ['burning']; c.guards[0].st = undefined; }
    return c;
  }
  function round(m) { let c = base(m); c.guards.forEach((g) => { g.st = undefined; }); if (m.lines) { c.lines = m.lines(c); return c; } return forceEffect(c, m.effect); }
  async function play() {
    const id = ++run, m = cur, acted = ver > 0; globalThis.Moves = acted ? Acting : null; Acting.fire = acted && m.looks ? m.looks[ver - 1].id : null;
    plan?.syncFight(null);
    $('map').innerHTML = `${SCENE.svg}<span class="watch__caption" hidden></span>`; const svg = $('map').querySelector('.siteplan'), cap = $('map').querySelector('.watch__caption'); svg.classList.toggle('acted', acted); svg.classList.toggle('firing', !!Acting.fire); $('map').classList.toggle('is-close', close); let ct = 0;
    const crew = SCENE.crew.map((o, i) => ({ ...o, gear: { weapon: SCENE.items[i === 0 ? m.w : ['assault', 'pistol', 'rifle'][i - 1]] } }));
    const me = plan = bindSitePlan(svg, { team: crew, zone: 'in', site: SCENE.site, speed: () => slow, pace: () => 'watch', crew: (q) => crew.find((o) => o.id === q) ?? null, caption: (t, tier) => { if (!t || id !== run) return; cap.textContent = t; cap.dataset.tier = tier ?? ''; cap.hidden = false; clearTimeout(ct); ct = setTimeout(() => { cap.hidden = true; }, 2400 * slow); } });
    me.syncFight(base(m)); await wait(900); if (id !== run) return;
    window.LAB.playing = performance.now(); await me.fight(round(m)); if (id !== run) return; window.LAB.done = m.id;
    await wait(m.calm ?? 3200); if (id === run && !document.hidden && window.LAB.loop) play();
  }
  const store = () => { try { localStorage.setItem(SAVE, JSON.stringify(picks)); } catch { /* no storage */ } };
  function text() { return all.filter((m) => !m.built && (picked(m) || picks[m.id]?.say)).map((m) => `${m.name}: ${picked(m) ?? 'Change it'}${picks[m.id].say ? ` (${picks[m.id].say})` : ''}`).join('\n'); }
  function tally() { const n = all.filter(picked).length, of = all.filter((m) => !m.built).length; $('count').textContent = n ? `${n} of ${of} decided.` : `None of the ${of} decided yet.`; $('out').value = text(); }
  function draw() {
    $('name').textContent = cur.name; $('note').textContent = versions(cur)[ver].note;
    $('vers').classList.toggle('is-many', !!cur.looks); $('vers').innerHTML = versions(cur).map((v, i) => `<button role="radio" data-v="${i}" aria-checked="${i === ver}">${v.name}</button>`).join('');
    $('opts').closest('fieldset').hidden = $('say').parentNode.hidden = !!cur.built; $('opts').innerHTML = choices(cur).map(([v, t]) => `<label><input type="radio" name="pick" value="${v}"><b>${t}</b></label>`).join('');
    document.querySelectorAll('input[name=pick]').forEach((i) => { i.checked = picked(cur) === i.value; }); $('say').value = picks[cur.id]?.say ?? '';
    $('list').querySelectorAll('button').forEach((b) => { b.setAttribute('aria-current', b.dataset.id === cur.id); b.querySelector('small').textContent = picked(all.find((m) => m.id === b.dataset.id)) ?? ''; }); tally();
  }
  const go = (m) => { cur = m; ver = m.built ? 0 : 1; try { history.replaceState(null, '', `#${m.id}`); } catch { /* framed */ } draw(); play(); };
  const show = () => $('map').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  $('list').innerHTML = MOVES.map(([h, l]) => `<h3>${h}</h3><div>${l.map((m) => `<button data-id="${m.id}"><span>${m.name}</span><small></small></button>`).join('')}</div>`).join('');
  $('list').onclick = (e) => { const b = e.target.closest('button'); if (b) { go(all.find((m) => m.id === b.dataset.id)); show(); } };
  const flip = (v) => { ver = Math.min(+v, versions(cur).length - 1); draw(); play(); $('vers').children[ver]?.focus({ preventScroll: true }); }; $('vers').onclick = (e) => { const b = e.target.closest('button'); if (b) flip(b.dataset.v); }; $('again').onclick = play;
  $('slow').onclick = () => { slow = slow === 1 ? 2.5 : 1; $('slow').setAttribute('aria-pressed', slow > 1); play(); };
  $('close').onclick = () => { close = !close; $('close').setAttribute('aria-pressed', close); $('map').classList.toggle('is-close', close); };
  $('sound').onclick = () => { MapMute = !MapMute; $('sound').setAttribute('aria-pressed', !MapMute); $('sound').textContent = MapMute ? 'Sound off' : 'Sound on'; };
  const by = (d) => go(all[(all.indexOf(cur) + d + all.length) % all.length]); $('prev').onclick = () => by(-1); $('nextmove').onclick = () => by(1);
  $('opts').addEventListener('change', (e) => { const v = e.target.value; picks[cur.id] = { ...picks[cur.id], v }; store(); draw(); $('opts').querySelector(':checked')?.focus({ preventScroll: true }); });
  $('say').addEventListener('input', () => { picks[cur.id] = { ...picks[cur.id], say: $('say').value.trim() }; store(); tally(); });
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText($('out').value); $('copy').textContent = 'Copied'; } catch { $('out').select(); $('copy').textContent = 'Select the text below'; } setTimeout(() => { $('copy').textContent = 'Copy choices'; }, 1800); };
  window.LAB = { go, flip, all, loop: true, forceSpecial, get cur() { return cur; } };
  if (cur.built) ver = 0;
  armSound(); draw(); play();
}
