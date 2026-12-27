# The city map, three ways (mockup, 2026-12-27)

Owner: "potential redesigns of how the top down map looks of the districts [...] which suits the style of the game but is also selectable". Picked: **the tilted model** ("Let's do tilted"), built the same day.

Open `index.html` through a local server (`npx vite docs/mockups/2026-12-27-city-map`). Three working maps on the same made-up evening; tap a district on any of them. `now.webp` is the map before.

- **Tilted (picked, built):** the city as a model: walls and lit windows showing, a picked district lifted out of the dark.
- **From above:** the same city from straight overhead.
- **Street lights:** dark blocks with only the streets lit, in each gang's colour.

The game's version is `src/ui/cityModel.js` (the painter) and `src/ui/cityAreas.js` (the ground plan, where a new area is one entry).
