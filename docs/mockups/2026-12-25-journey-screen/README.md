# Journey screen mockup (2026-12-25)

The owner asked: "Can you see your guys running across a background depending on where they are just like in fallout shelter when you send them off". This is slice 2 of `drafts/PROPOSAL-journeys.md`. Mockup only: nothing in `src/` changed.

Open `index.html` (works from disk). `node docs/mockups/2026-12-25-journey-screen/build.mjs` remakes it (needs Playwright).

- **From the game:** the logs, wounds, enemy counts and loot (journeys played by `core/expeditions.js`), the runners (`ui/figure.js` on `ui/roofrig.js`, the rooftop duel's body) and the far background (`ui/districtScenes.js`, made to loop).
- **Drawn here:** the street in front, one for each of the five districts (`build.mjs STREET`), and the drones.
- **Made up:** the runners' weapons and which side fires when. The street fight is for show; in the game, "Watch the fight" would open the real fight on its map.
- **Different from the game:** days pass by themselves here. In the game a day passes when the player advances it.

Checked: all five trips play through 11 days and 5 fights with no errors, at 390×844 and 844×390; about 40 frames a second with the processor slowed to a quarter.
