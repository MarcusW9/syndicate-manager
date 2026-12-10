# Ability mockups: the process

How we design how an ability looks. Started 2026-11-20 with the ricochet (owner: "a great design process, make it efficient for future abilities"). Pictures only: nothing here touches `src/`.

## The loop

1. **Brief.** One line of what the rules do (from `CODEMAP.md` / `docs/BATTLES.md`) and what the stage draws today (`src/ui/fightstage.js`, looks in `src/data/fightLooks.js`).
2. **Mock three looks.** The current one as the baseline ("Now") and two or three proposals that differ in idea, not in colour: different rhythm, different metaphor, different cost. Each is a small `async play(u, svg)` using the kit.
3. **Owner plays them** in the Ability Lab (a browser page, phone width, a slow-down slider and tap-to-step), taps **Pick this** on the winner and **Copy picks**.
4. **Decide, then build.** Say which proposal and any tweaks ("A0 pace for ordinary shots, spotlight only on specials"). Build it in the stage, then screenshot it for `docs/screenshots/` and log it (design log row, changelog entry). Mark the lab file `decided:` so the next person sees what shipped.

Rules for a good mockup: same scene on every card so looks compare fairly; each variant states in its note what it costs (screen time, staging data it would need); ordinary actions stay quick, only special moves earn a beat (owner, 2026-11-20); design at phone width; nothing that needs hover.

## Files

- `docs/mockups/ability-lab/ability-lab.html` the page. Open it in a browser, or publish the folder as an artifact (`publish_files`, all files, `index.html` = a copy of `ability-lab.html`).
- `docs/mockups/ability-lab/kit.js` the shared helpers (`tween`, `ring`, `sparks`, `bolt`, `grow`, `orb`, `glow`, `float`, `bars`, `focus`, the standard scene, the picks panel). Add a helper here when two abilities want it.
- `docs/mockups/ability-lab/abilities/<id>.js` one file per ability, one `Kit.ability({ id, name, rules, variants })` call. Done and decided (all built, 2026-11-20): ricochet, slash, ping, shield, aura, jam, incendiary, contagion, mark, rout; the close blow and the Counter (2026-12-01, `closeblow.js`); the nunchaku (2026-12-02, `nunchaku.js`: spin and flurry). Surge Rounds (2026-12-06 as Short Circuit, renamed 2026-12-08; `shortcircuit.js`: Crackle and flicker; built). Waiting on a pick: the gun drone's and the hound's looks (2026-12-06, `dronelooks.js`). Each file's `decided:` says what shipped. The folding bow (2026-12-07; the owner took Claude's picks): the bow's ordinary shot (`bowshot.js`: draw, loose, lint), Through and Through (`through.js`: straight through), Pinned (`pinned.js`: pinned to the spot) and Surge Arrow (was the bow's Short Circuit, renamed 2026-12-08; `surgearrow.js`: spark crawl and blackout); `kit.js` gained the bow helpers (`bow` with its draw-lit string, `arrow`, `fly`, `lint`) and `threat` (an enemy's aim line that a pin breaks). Published on its own as the artifact "Ability Lab: the folding bow". The sniper's look was picked (2026-12-09): **Scope marks the next target** (not built; it waits for the sniper every round in the engine). The shotgun's look was picked the same day: **Run in, point-blank** and **From range: spread thin**, with the pump card's recoil and brass shell on every blast (not built; it waits for the shotgun item and the paper swarms). Waiting on a pick (2026-12-09, `drafts/PROPOSAL-weapon-types.md`): the long rifle, the sniper every round (`sniper.js`: three rounds on each card, a shot, a headshot, the perch spotted; laser every round and relocate, tracer and late crack and take the hit, scope marks the next target; then the save, the headshot and the dodge, built on the sniper's payoffs) and the shotgun into a paper drone swarm (`shotgun.js`: cone blast, pump boom shell, shock front; the card swaps the guards for ten small drones; then the owner's range rule as two cards, run in and point-blank (the blast carries on and grazes the far group), and from range spread thin (it reaches the whole group, kills only the nearest)). Published on their own as the artifact "Ability Lab: the sniper and the shotgun". Suppress, the assault rifle's order (2026-12-10, `suppress.js`; the owner picked **Rake the line**, built the same day: Now, the first look built that day, tracers and PINNED; Rake the line; A zone of fire; Their aim shakes). Each card shows the threats with their chances, the suppressor stepping into the open, the chances halving and the round's shots. Published on its own as the artifact "Ability Lab: Suppress". Pinned's resting look (`pinrest.js`, 2026-12-07): what stays on the guard until the pin is spent, six looks in the same artifact; the owner picked **Straining at the line** (built).
- `scripts/new-ability-mockup.mjs <id> "<Name>" "<rules line>"` scaffolds a new ability file (a Now card and two blank proposals) and adds it to the page.
- `docs/mockups/2026-11-20-fight-readability.html` the first, one-off version (fight pacing plus ricochet), kept as the record.

## Adding an ability (about ten minutes)

```bash
node scripts/new-ability-mockup.mjs spotter "Spotter’s Eye" "A hit marks the target; the crew’s shots at it hit harder."
```

Open `abilities/spotter.js`, fill the three variants, open `ability-lab.html`, play them. Use `scene: { hurt: { V: 0.4 } }` for a heal. `/mockup-ability` (a project skill) does these steps in order.

## Still to do

Decided and built (2026-11-20): Breacher (breaching charge) and the hack alarm (siren and the surge, no GET OUT message). Decided and built (2026-11-20): overwatch (glint, laser, crack for the rifle; drone strafe for the drone). Decided and built (2026-11-20): the van call (clock ring and the hold, more cyberpunk). Also decided and built (2026-11-21): the patch pulse (triage tags, more cyberpunk). Every ability on the first list has a lab file and a built pick now; new moves and payloads as they are written (`data/builds.js`). Statuses already have a look from 2026-11-19 (`docs/screenshots/2026-11-19-status-looks`).
