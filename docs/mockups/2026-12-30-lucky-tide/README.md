# A run through the Lucky Tide (2026-12-30)

**A mockup only: nothing in `src/` changed.** The plan it belongs to: `drafts/PLAN-the-lucky-tide.md`.

Open `index.html` (it works from disk; the heading font needs the internet). Pick low or high water, then watch, or choose at each crossing. **See whole ship** zooms out, **New ship** deals another one, and **Try this ship another way** keeps the rooms already found.

- **Real:** the runners' and wreckers' figures and how they move, and the flying cars from the earlier car mockup.
- **Placeholders:** the ¥400 toll, how fast the water rises, who gets hurt. Every fight ends in a win.
- **Checked** in a desktop browser at 1280 and 390 wide: 28 random runs reached the end with no page errors, and no runner was ever hidden behind the ship's side. Not tried on a phone. With every room open at once the wide view dropped to about 24 frames a second; an ordinary run holds 41 or more.
- **The words** went through the `writer-reviewer` and then the `copy-judge` (2026-12-30), after the owner found the first ones stop-start and hard to follow. Use these, not the older ones, when it is built.
- `source/` is the artwork and the scene as written. `bake.mjs` also needs pictures that are only inside `index.html`, so treat it as a reference for the build, not something to run.
