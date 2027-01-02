# Under the Lucky Tide: one endless dive (2027-01-02)

**A mockup only: nothing in `src/` changed, and nothing here is canon** (the layers, the Ripper, the Patchwork, Herons gone wrong and the clean door are not in `WORLD.md`).

The owner asked for an endless, generated place with the Nines' "delving" feeling. The ship stays one fixed ship; the endless part is the wreckage under it. Three runners climb down by themselves,
room by room: stat checks (some failures start a fight), fights, finds, somebody to talk to, one choice, and a way home at any time.

| Layer | Levels | Who and what |
| --- | --- | --- |
| The joined hulls | 1 to 2 | Lived in; the ship's own rooms |
| The drowned wrecks | 3 to 5 | A flooded slum the Hullcutters claim; the standoff is always its first room |
| The scrapper ground | 6 to 8 | Nobody lives there; scrappers, and a Ripper |
| The deep scrap | 9 and on, for ever | Dark; stray Herons, Rippers, a Patchwork every fourth level; the clean door, once, never explained (the owner's hidden city, perhaps, much later) |

- Build: `node docs/mockups/2027-01-02-underhull/build.mjs <out dir>` and serve it. Pictures: `source/art.mjs`, drawn by `source/bake.mjs` into `source/pics/` (80, about 470 KB).
- `#l=4&go=1&s=4` in the address starts a dive in layer 4 from seed 4.
- **Real:** the runners' and wreckers' figures, the people, the ship's rooms. **Placeholders:** every number, the crew, the weapons' names. Cash stops growing at level 10.
- **How deep they get** (`source/sim.mjs`, 300 dives, this starting crew, turning back when someone is badly hurt): half reach level 9 from the top, one in ten level 13, and 16% are beaten and driven out.
- **Checked** at 360, 390, 844x390 and 1280 wide, and with reduced motion: 22 dives in a row with no page errors and none stuck. Not tried on a real phone.
- **The words** went through the `writer-reviewer` and the `copy-judge` (two rounds). Two are left for the owner: the scrapper ground's line on the start screen (reads twice), and "When all three are badly hurt"
  (doesn't say that losing a fight costs half the money).
