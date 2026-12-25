# Journey streets mockup (2026-12-25)

The owner asked for more variety in the maps. Today a journey (`src/ui/journey.js`) runs past one street picture per district, the same on every trip. Here a street is made of sections: a trip takes six of its district's eight, in an order of its own, with one of four lights. Mockup only: nothing in `src/` changed.

Open `index.html` (works from disk). `node docs/mockups/2026-12-25-journey-streets/build.mjs` remakes it (needs Playwright).

- **From the game:** the runners (`ui/figure.js` on `ui/roofrig.js`), the far pictures, the pavement and today's street, for comparison.
- **Drawn here:** 16 sections (`sections.js SECTIONS`: Old Town and the Docks), what passes close by (`CLOSE`), and the lights (`page.html`).
- **How a trip picks:** everything comes from its seed, so a trip always looks the same and nothing goes in the save.
- **Size:** the 16 sections are 224 KB as pictures.
- **Not in it:** the Night Market, Glass Heights and the Basin; other far pictures; fights.
