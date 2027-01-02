# Plan: the Lucky Tide

2026-12-30. The owner liked the mockup (`docs/mockups/2026-12-30-lucky-tide/`), asked for a cyberpunk look, and agreed the rest. The owner picked option B on 2026-12-30: the whole journey aboard first, not the streets of the Silt. Part 1, the journey aboard, is done: step 2 below. Part 2, the wreckers and the open deck (step 1), is done (2026-12-31), with a message from somebody aboard when the ship opens. Both merged 2026-12-31 (owner: "Yes, merge it"; save v160). Part 3, the people aboard (step 3), is built on `claude/lucky-tide-people` (2026-12-31) and waits for the owner to see it. After it: step 4, worth finding.

**The idea:** a second place a journey can go, after the Nines. A ferry the 1994 Great Signal 10 threw onto the mud, with people living in it. The Nines is the same block every time you hear of it and a new way through each trip. The Lucky Tide is one ship you slowly get to know, and the water decides how you get in.

## Agreed with the owner

- **The name:** the Lucky Tide. It replaces "the Hulk" in `PLAN-the-nines.md`.
- **One ship for each saved game.** Its rooms and ladders never move, and a room you have found stays open. The water, the wreckers and the stuck doors change each trip.
- **Unseen rooms stay behind the ship's side,** with only lit portholes showing.
- **The size:** 26 bays long, three decks in the hull and one above, 72 or 73 rooms (the mockup counted 89 with its stairwells). A first journey sees about 16.
- **The look:** neon, holograms, drones and flying cars.

## Where it is (draft canon, for the owner; not in `WORLD.md` yet)

- It lies on the Silt's wreck shelf, so it opens with the Silt, at the tong's third hall. The water families were the first to move in.
- **The wreckers** are a salvage crew who want to cut the ship up with people still in it. The Silt has no gang of its own, so they come from outside. Suggested: Aether-Harbour pays them off the books, because it wants the flats for the port and nobody will be photographed clearing them.
- **The neon needs a reason.** `WORLD.md` says the Silt is "scarcity, not neon" and that nothing there is futuristic for show. Suggested: the ship is the one bright thing on the mud. Every sign was thrown out somewhere else in the city, carried home, mended, and run off Uncle Po's batteries. The drones are Aether-Harbour's survey drones, which are already canon. The towers and flying cars belong to the city across the water.

## The steps

| Step | What the player gets | Size |
| --- | --- | --- |
| 1. The deck | The Lucky Tide as a place to send a journey, its big fight on the open deck | Small |
| 2. The run | The ship itself: rooms, ladders, crossings, low and high water, rooms that stay found | Large |
| 3. People aboard | Neighbours to help, wreckers to fight or pay, stuck doors | Medium |
| 4. Worth finding | Rare rooms and what they give, once each | Small |
| 5. Balance and phones | Fair rewards, smooth on a real phone | Medium |

### Step 1, the deck

- A second entry in `EXPEDITION_PLACES` (`data/expeditions.js`), standing in the Silt, shown once the Silt is open.
- The big fight is the wreckers and their boss, on the deck's own map, in both fight looks. **Let them fight it** plays it from the side, as in the Nines' yard.
- It opens later than the Nines, so it should be harder and pay a little better.

### Step 2, the run

- `core/` decides and `ui/` draws, as in `core/ninesMaze.js` and `ui/ninesMaze.js`. Share the camera, the figures and the stops with the Nines rather than copying them.
- **The ship comes from the save's seed alone.** Only the rooms found are saved, so the save shape changes and needs its upgrade step.
- **Low or high water is picked when the journey is sent.** The game counts days, not tides, and that stays true. Left alone, the crew picks.
  - Low water: in through the split hull. The holds are open and the water rises behind them.
  - High water: the holds are under, and a boat drops them a deck higher.
- Three crossings: up, stay, or sometimes down. Left alone, the crew picks one, and leans towards rooms nobody has seen.
- About 1.6 MB of pictures, loaded only when someone goes aboard.
- With most of the ship found, the wide view must still run well: draw rooms as one flat picture when zoomed out.

### Step 3, people aboard

- At most one of these a day, answered the evening before or left to the crew, as in the Nines.
- **A neighbour's favour:** at low water they shut a door on the tide; at high water they keep one wrecker busy.
- **A stuck door:** at low water, force it and the water gains, or blow it up and the next fight has one more wrecker. At high water it only needs forcing, because there would be nothing to weigh up.
- **Wreckers:** fight, and a runner may be hurt, or pay and nobody is.
- Deep water has to cost something small and shown beforehand (tired runners, not wounds), or the tide is only scenery.

**As built (2026-12-31):** what counts is whether they are wading, not the tide by itself, because at low water only the holds are wet. In the holds a neighbour holds back the tide and a door is a choice; on any dry deck, at either tide, a neighbour keeps a wrecker busy and a door is only forced. One small fight a journey is with wreckers who take money.

### Step 4, worth finding

- Rare rooms are fixed in the ship. Each gives one thing, once, then stays as a place you know.
- The journey's report says what was found, and how much of the ship is left.
- No room pays steady cash: uncapped cash trips lifted the tong's margin far too much before.

**As built (2027-01-02, on `claude/lucky-tide-rooms`, waiting for the owner to see it):** the purser's safe, the gold dealer, the songbird room, the hidden arcade and the captain's cabin. About 24 rooms could never be reached, so each of the first three wins over the boss now opens a deck of the bow to walk home through, and after the first the boat can land a crew on the cabin deck. Every room seen earns the Lifeboat Coat. More special rooms could go in the bow later; each needs a picture and a reward of its own.

## For the owner

1. ~~The reason for the neon, the wreckers and who pays them.~~ Settled 2027-01-01, in `WORLD.md` "The Silt": the wreckers are the Hullcutters, and Aether-Harbour paying them is only a rumour aboard.
2. ~~Whether finding the whole ship should give something at the end.~~ Yes (2027-01-02): a named coat.
3. A Chinese name for the ship, with a Cantonese reader's check. The mockup's only Chinese is 學 on the schoolroom's board.
4. The room names and lines in the mockup are Claude's, through the `writer-reviewer` and `copy-judge`. New lines take the same route.
