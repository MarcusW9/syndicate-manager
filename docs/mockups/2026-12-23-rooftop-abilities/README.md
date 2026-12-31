# Rooftop abilities, side on (2026-12-23)

Four abilities for the one against one on a roof (`drafts/PROPOSAL-rooftops.md` slice 3), three looks each, for the owner to pick from: Counter, Pinning Shot, Knocked Back, Ice Rounds. Mockup only: nothing in `src/` changed, and the rules on the page are proposals.

Open `index.html` (works from disk). `src/looks.js` holds the looks, `src/lab.js` the page. `node build.mjs` remakes `app.js`, `style.css` and the pictures from the game's own fight (`src/ui/roofduel.js`), so a picked look can move into it nearly as written. `node check.mjs <out dir> [390x844]` plays all twelve and saves frames.

Agreed by the owner the same day: these four first, no fire or poison, a signed rival keeps an ability they showed, and a rival's abilities show before the answer only if they have been scouted.

**Picked (owner, 2026-12-31), and built the same day:** Pinning Shot "Down on one knee", Knocked Back "Skids back, still standing", Ice Rounds "Slow, then stopped". Counter goes by who does it, so all three looks are in: "Gone, then there" for techs and the wired, "Reads it, spins in" for trained close fighters, "Under the shot" for everyone else. `build.mjs` patches the fight as it was before that; run it from the commit that added this folder.
