# Plan: the Nines

2026-12-27. The owner liked the mockups (an outside view, a random maze run from the side, gangs on the stairs, neighbours who remember you, and a big fight in the workshops' yard) and asked how it goes into normal play. This is the answer, in steps that each play on their own.

**The idea:** the Nines is somewhere a **journey** can go. Journeys already have up to three runners, small fights they always get past at the price of wounds, a big one that calls you, and a haul they carry home. The Nines adds the place, and later the maze, the gangs and the neighbours.

## Where it is (draft canon, for the owner; not in `WORLD.md` yet)

- **The Nines** (九座, nine towers; Cantonese check pending) is a walled block in Old Town: nine tenements that grew into one another until nobody could say where one stopped. It grew round **Tenement Block 9**, whose iron stairwell is already a landmark.
- The Brass Anchor Society runs Old Town and calls it theirs. The Silver Fan Circle lends inside it, so its collectors wait on the stairs. That is the trouble; the Anchors never raid.
- It is Old Town's own thing. The ship in the Silt, once called the Hulk here, has its own plan: the Lucky Tide (`PLAN-the-lucky-tide.md`).

## The steps

| Step | What the player gets | Size | State |
| --- | --- | --- | --- |
| 1. The yard | The Nines as a place to send a journey, its big fight in the yard | Small | **Built, in the game (2026-12-29)** |
| 1b. Keep order | One or two runners stay in the Nines on their own | Small | Built 2026-12-29, replaced by the long way in |
| 1c. The long way in | Up to three runners explore on their own, deeper every day, and bring back what they find | Medium | **Built 2026-12-31**, watched in the maze since 2027-01-01 |
| 2. The run | The maze: random halls, stairs and rooms, watched or skipped | Large | **Merged 2026-12-29 (#482)** |
| 3. Gangs and neighbours | Tolls, favours, and how the Nines feels about you, saved | Medium | **Merged (#485)** |
| 4. Old Town payoffs | An escape route on Old Town jobs, cheap patching up, tips on recruits | Medium | |
| 5. Balance and phones | Fair rewards, smooth on a real phone | Medium | |

### Step 1, the yard

- On a journey's plan, **The Nines** is a sixth place under Where, for all three goals. The code calls it a place (`EXPEDITION_PLACES`), standing in Old Town: the days between and the small fights are Old Town's.
- The big fight is the Silver Fan with the White Paper Fan, whatever the goal, on the yard's own map (`data/nines.js`), in both fight looks.
- It is harder than an Old Town journey, so what comes home is worth more. Numbers and how they were measured: `docs/sims/nines-2026-12-27.md`.

### Keep order (owner, 2026-12-28; built after step 1)

- **The story:** the Silver Fan's collectors wait on the stairs and charge everyone who passes. If the Brass Anchor fights them openly it is a war, so Auntie Fung asks a small tong. The neighbours ask us in, and the place becomes partly ours to look after. The question left hanging: the Silver Fan calls what it does "keeping order" too.
- **The idle side:** one or two runners stay as long as the player likes, from Jobs › Side. Slow training, about their wages, an odd piece of gear, light wounds at most, no calls. Game days only: nothing happens while the app is closed.
- **The busy side:** the journey of step 1, open any time (owner, 2026-12-29; for a day it opened about once a week).
- **Later, with step 3:** keeping the stairs clear should count with the neighbours, and so should giving the collectors' cash back.
- Numbers: `docs/sims/nines-watch-2026-12-28.md`.

### The long way in (owner, 2026-12-31; in place of Keep order)

- **The owner's idea:** "a run too like the expeditions on" Fallout Shelter: lots of loot and money, and training, at a slower idle rate.
- **As built (`core/nines.js`):** one crew of up to three, no end date. A roll a day; on a good day everyone there finds something. The market, the workshops, the flats, the cellars: finds are worth more and days get harder. Cash, things sold on the way home, gear, a rumour (+1 on one district's jobs for a week), a rookie lead. They keep it all if they come home by choice or by their orders, and half if driven out.
- **When they turn back:** hurt (the default), bags full, or only when called.
- **Light injuries at most,** no calls, game days only.
- **A veteran beside rookies** is the crew it is made for: mentoring works there as on jobs.
- Numbers: `docs/sims/nines-run-2026-12-31.md`.
- **Watched (2027-01-01):** the run's page shows them strolling through their part of the block (`ui/ninesMaze.js playRoam`, `roam` in `ui/cutaway.js`). A day whose line has collectors in it is acted out as a scuffle; the day's roll decides it all. Mockup: `docs/mockups/2027-01-01-watch-them-explore/`.
- **Stairs (2027-01-02):** on the day they reach a new part they are seen taking the stairs there first: up on days 4 and 8, two flights down past the workshops on day 13. Picture only. Mockup: `docs/mockups/2027-01-02-nines-stairs/`.
- **Later, for big tongs:** a second crew.

### Step 2, the run

As built: a stretch a day, a crossing on some days whose turning the player may pick (it changes only what they pass, before step 3), small fights where the day stops, the way out over the roofs after a win.

- The road's days in the Nines become one run through a maze, seeded from the save and the journey, so it is the same if you look again.
- `core/` decides the way, the rooms and what happens; `ui/` draws it. The pictures (about 1.3 MB) load only when someone goes in.
- Every stop has **Turn back**: they come home with what they carry, as on any journey.
- Left alone, the crew runs it on steady orders. Reduced motion steps from stop to stop.

- **Let them fight it** plays the big fight in the yard from the side (2026-12-29), win or lose; **Go in and watch** is still the map.

### Step 3, gangs and neighbours

As built (2026-12-29, `core/ninesMood.js`; numbers in `docs/sims/nines-gangs-2026-12-29.md`): one gang a journey in place of a small fight, a favour on some days, both answered the evening before or left to the crew. Two neighbours stay three rounds of the big fight. The talk in the shops followed the same day (`data/ninesTalk.js`).

- One saved number for how the Nines feels about you, shown as three words: had enough of you, don't know you, on your side. It drifts back to the middle, as trust does.
- Gangs at a stair or a crossing: fight (the small fights journeys have now), pay a toll, or a way round that depends on the neighbours. Social lowers the toll, stealth helps you slip past, medical helps with favours.
- On your side, two neighbours join the big fight, and they can't be killed. The mockup's hall fights always ended in a win, which is the small-fight rule already.

### Step 4, what it is worth outside

Things you can't get elsewhere, not more cash: uncapped cash trips lifted the tong's margin far too much before (`maxOut` in `data/expeditions.js`).

## For the owner

1. The name and the canon above, and Tenement Block 9 as its first building.
2. The shop signs: 麵 牙科 五金 玩具 修理 印刷 洗衣, 出口 over the north door, 安 on the shrine, 粥 on the cart. A Cantonese reader should check them.
3. The plan's words in `EXPEDITION_PLACES` are Claude's draft.
4. Settled 2026-12-29: both the journey and keeping order are always open.
