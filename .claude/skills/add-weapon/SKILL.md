---
name: add-weapon
description: Add a new kind of weapon (a new item type with its own looks, fight rules, weapon-only abilities and maybe an archetype), the way the folding bow was added (2026-12-06/07). Use when the owner asks for a new weapon or weapon archetype; not for a new roll of an existing gun (that is data/gearLooks.js) or a single ability (that is mockup-ability).
---

How the folding bow went in, as a process to repeat. It ran over five owner rounds and four commits (`git log --oneline eb92784^..0b9e7e0`
shows them): mockup, item, fight looks, archetype. The owner picks at every stage; nothing goes in `src/` until they have. Worked
examples: the bow (`docs/mockups/2026-12-06-cyber-bow/README.md`, the design log rows "The folding bow" and "The Stringer" in
`docs/design/2026-11.md`, `tests/bow.test.js`) and, for a close weapon, the nunchaku (2026-12-02; grep "nunchaku" in `CODEMAP.md`).

## 1. The weapon mockup (pictures and a proposal; no `src/`)
- Read first: `WORLD.md`'s context block and its "Weapons and drones" section (the canon reason a weapon exists: being noticed is the crime), `ART.md` (gear art rules), `docs/UI-SKIN.md`, `src/ui/art.js` (how gear is drawn: flat planes, hard light from the right, no outlines; the long 96×32 frame, the 64×64 square), `src/data/gear.js` (the items and `CELLS`), `src/data/gearLooks.js` (how rifles and sidearms roll looks).
- Make `docs/mockups/<date>-<weapon>/`: a `<weapon>s.js` of pure SVG drawings (several frames, open and stowed if it changes shape), a `build.mjs` that writes a static `index.html` and takes `phone.png` (390) and `desktop.png` (1440), and a `README.md` that quotes the owner and grows a section per round.
- The page shows: every frame, generated names (finish or charm word plus a frame noun), the bag picture, a **rules proposal** (price, slot, damage and which stat it rolls on, range modifiers, bag cells, job-roll bonus, where it is sold) and **options** for weapon-only abilities and special rules, and a "Why a <weapon>, in Lantern Bay" section: a reason from canon and the made-up tech behind it (the bow's draw-lit string, hush dampers, mayfly-fibre arrows).
- Publish it as an artifact and show the owner. Iterate in rounds (redraws, lore fixes); log each round in the README and commit each round ("<Weapon> mockup round N: ...").
- Then ask the owner to pick, with AskUserQuestion: the item's numbers, which frames, the name (street slang can stay slang), which abilities and rules, and whether the lore goes in.

## 2. The item (one commit, a save bump)
- Data: `data/gear.js GEAR.<type>` (a flag like `bow: true` for weapon-only pieces; `CELLS` if it is not one cell), `data/gearLooks.js` (its look tables), `core/looks.js HAS_LOOKS`/`EXTRA`/the name, `data/gearPerks.js` (add the type to the perks it can roll), the shop shelf in `ui/gear.js` and the stash group.
- Drawing: `ui/<weapon>art.js` from the mockup's drawings, wired through `ui/art.js`; an icon in `ui/icons.js`.
- Fights: `core/battle.js weaponOf` (which weapon a runner fights with when they carry several; say the order in the design log), `core/fight.js` (range modifiers, the flag on the runner), `core/fightview.js buildRead` (a piece the weapon in hand cannot fire, such as Ricochet from a close weapon, does nothing, and the read says so).
- Weapon-only pieces: `data/builds.js` (`<weapon>: true`, as Ricochet's `gun: true`), `core/builds.js`, a new status if one is needed (`VOCAB.status`, `STATUS`, `oddsKey`, `docs/BATTLES.md`), lines in `data/fightText.js`, `data/fightLooks.js`, a badge in `ui/skillicons.js`.
- Canon through the `add-lore` skill (it keeps `WORLD.md`, `ART.md`, `docs/new-job-prompt.md` and `docs/log-lines-prompt.md` in step).
- Save: bump `SAVE_VERSION` (`core/state.js`), a migration block in `save/save.js` (comment only if old saves need nothing), `docs/ARCHITECTURE.md` section 8, a saves test.
- Tests: `tests/<weapon>.test.js` for the item, the weapon order, each piece's rule and its limits. Pictures: `scripts/capture-<weapon>.mjs` (shop, stash, sheet, a runner carrying it, the skills list; 390 and 360 wide).

## 3. The fight looks (the Ability Lab; pictures first)
- Use the `mockup-ability` skill: one card per thing the weapon does on the map (its ordinary shot, each piece, each status), a "Now" and proposals that differ in idea. Add the weapon's helpers to `docs/mockups/ability-lab/kit.js` (the bow's `bow`, `arrow`, `fly`, `lint`, `threat`).
- Publish this weapon's cards as their own artifact ("Ability Lab: the <weapon>": `index.html` loading `kit.js` and only its cards). The owner picks, or says "go with your picks".
- A status's arrival and its resting look are separate questions; the owner asked for the resting look on its own after the arrival (`pinrest.js`).
- Commit the lab files on their own ("Ability Lab: ...").

## 4. The archetype and the gate (optional; ask first)
- Offer the shapes and let the owner choose. The bow's answer was an ordinary inside runner who earns it, not a slot you bring along: a specialisation in `data/specialisations.js` (`kit: '<weapon>'`, `inside: true`, `needs`, `jobs`, `effect`), jobs counted in `core/mission.js` finish (`noteBowJob`, `op.track.bow`; `core/specialisations.js kitJobs`, `specEffect`), and its effects in `core/fight.js` and `core/runfight.js`.
- The weapon-only pieces can wait behind jobs carrying the weapon (`BOW_JOBS` in `data/builds.js`, read in `core/abilities.js` and `core/builds.js eligiblePieces`; the skills list shows "<Weapon> jobs n/2").
- Once learned, a weapon's pieces work with any weapon unless the piece is the weapon's own mechanism (owner, 2026-12-11: "less restrictive and more overlapping combinations like ricochet for everything"; the bow's three opened, the Liner's Overcharge kept, since it is the Liner's cell and vent). So the weapon is where a piece is found, not a lock on it: write its lines and look so another weapon can say and draw it (`core/fight.js strike`'s `said`, the stage's fallback shot).
- Then build the picked looks on the stage: `ui/fightstage.js` (steps, `MS` timings, `STATUS_LOOK`), CSS in `styles.css` (with a `prefers-reduced-motion` rule for each animation), a `forceEffect` cue and `scripts/preview-livebattle.mjs --effect <name>`, and set `decided:` on each lab card.

## Things that bit last time
- `core/feed.js` keeps a list of the line fields the stage sees: a new flag on a fight line (`first`, `payload`) is dropped until it is added there.
- `oddsKey` must include every new field that changes the odds (the runner's weapon flag, the archetype, a fight-start effect), or a kept read goes stale.
- `runfight.js statusesOf` maps statuses to looks; a payload's own look (Short Circuit's `shorted`) is mapped there.
- An SVG status drawn inside a token inherits the token's stroke: give each part its own `stroke`. Check direction (which end is the head) in a zoomed frame.
- Animate a token's body with CSS `translate`, not `transform`, so a body going down keeps its rotate; pause it while `is-struck`.
- Capture scripts: wait for each look by selector and take the frame as it shows; for a resting look, clip close round the token (`--scale 4`) and take several frames, because the motion has a phase.
- The skills list needs the archetype's badge in `ui/skillicons.js`, or the row shows a blank.
- `npm test` runs over ten minutes: start it in the background and read `# fail 0` in the log itself before pushing.

## Every commit
The design-log row (newest `docs/design/` file, and the row count in `DESIGN.md`), the changelog entry, `CODEMAP.md` for every new file or function, `HANDOFF.md` if what's next changed, `drafts/writing-tasks.md` for wording the owner will write, `npm run screenshots -- <slug>` plus the capture script's frames from `60` up and a README row, `npm test`. Commit as marcusw (see `CLAUDE.md`).
