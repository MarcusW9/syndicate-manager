# Handoff: the nunchaku in fights, its look and lore, and rifles fighting inside (2026-12-02)

Read `CLAUDE.md` first. Start from `main` once the pull request from branch `claude/gifted-thompson-d6kgjv` is merged (it holds the stat line's
slice 5, the Elders' Table, Teamwork as a pair, Judgement's re-aim, the nunchaku and born leaders); until then, branch from
`claude/gifted-thompson-d6kgjv`. The Leadership build this was first written beside is finished (born leaders and stepping up), so no files are
off-limits. New rows go at the top of `docs/design/2026-11.md`, entries at the top of the newest `docs/changelog/` file, rows at the top of
`docs/screenshots/README.md`'s Versions table.

Each task below is independent; do them in order.

## 1. Measure the nunchaku in fights (sim only)

The nunchaku (`src/data/gear.js`, ¥700, Close combat +1, damage 3, `close: true`) is the first close weapon; nothing has measured it. A close
weapon rolls Close combat, ignores cover and adds Strength to the hit, but must spend a round closing in (`docs/BATTLES.md`, "Close combat and
the physical stats").

- Run the engine-2 fights with a runner carrying it against the same runner with a sidearm and bare-handed: `scripts/sim-battles.mjs` (read
  its header), or a small script in the scratchpad on `core/fight.js` like `tests/closecombat.test.js` does. Report win rate, rounds, HP
  lost and deaths (there must be none on cautious or steady without a call-in) for a brawler (Close combat above Shooting) and a shooter.
- A fair result: the nunchaku a little better than a sidearm for a brawler, worse for a shooter. If it is far off, propose a damage or price
  change to the owner with the numbers; do not change it unasked.
- Write it up in `docs/sims/nunchaku-2026-12-02.md`.

## 2. How the nunchaku looks in a fight (mockup, then the owner picks)

A close blow today uses the bare-hands look (the Ability Lab's "step in and swing"). A nunchaku should read as its own weapon: a spin and a
two-strike flurry, the rods' light trail on a Verified pair. Use the `/mockup-ability` skill (`docs/mockups/ABILITY-MOCKUPS.md`): three looks to
compare, put to the owner. Build only the owner's pick, in `src/ui/fightstage.js` / `src/data/fightLooks.js` (picture only: no rule reads a
look). Screenshots per `CLAUDE.md`.

## 3. The nunchaku in the lore (add-lore)

Use the `add-lore` skill: one or two sentences in `WORLD.md`'s "Weapons and drones" (where close weapons come from in Lantern Bay: e.g. Night
Market workshops wiring light channels into old training rods, the Cloud Stair's lay students). Confirm the wording with the owner first, as the
skill says.

## 4. Rifles fighting inside (owner: yes, 2026-12-02)

Today a rifle only matters on overwatch; carried by a runner inside, it does nothing in a fight (`core/battle.js weaponOf`: a weapon with no
fight `damage` means a street piece). The owner agreed: a rifle carried inside fights as a heavy gun, damage 5 (as its overwatch shot), rolled
on Marksmanship, **−2 to hit at close range**. Close range (Claude's definition, given to the owner with the yes):
1. the fight is in a closed zone (`data/incidents.js ZONES`, `open: false`: the target room, the place overwatch cannot see either); or
2. the enemy shot at is in close with the shooter (the runner is among that enemy's group, `r.close === e.group`, the state close combat uses).
Anywhere else (the way in, the open inside, the way out) it hits at full odds. Build: `data/gear.js` rifle `damage` and the penalty's size,
`core/battle.js weaponOf` (a rifle below a sidearm in the order: a carried sidearm still comes first), `core/fight.js` (the fight needs the
zone's `open`; `runnerOf`/`strike` for the stat and the penalty), shown in the planning odds (they share the rules), a test, the docs
(`docs/BATTLES.md`, `CODEMAP.md`), the design log, the changelog, screenshots.

When done: `npm test`, push your branch, and tell the owner what is ready to merge.

## The prompt to start the session

Paste this into a new session on this repository:

```
Read CLAUDE.md, then drafts/HANDOFF-parallel-2026-12-02.md, and do its four tasks in order: measure the nunchaku in fights,
mock up its fight look for me to pick (/mockup-ability), its lore line (add-lore, ask me first), then build rifles fighting
inside as approved there. Ask me before any number change the measurements suggest. Run npm test before every push.
```
