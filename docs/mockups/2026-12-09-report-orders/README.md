# The report: what the orders did (2026-12-09)

Owner: "Mock up showing what orders did in the report", after the Eslabong research (`docs/research/eslabong.md` section 9, point 1: their players love that a fight depends on what they set, and complain most that they can't tell whether it worked).

Not in the game. Pictures only; nothing in `src/`.

**Shelved (owner, 2026-12-09):** "we might not need the what orders did"; most fights run on the default orders, so a report on them may not earn its space. Kept for history.

- The same job and look as the agreed report (`docs/mockups/2026-11-29-report-polished.html`): Still Connected, a hack, Static working, Jax, Wheels and Stitch covering. `build.mjs` lifts that page's styles and the standout's star, so the cards match what shipped.
- The fight's orders and rounds are made up: Joss's orders at the start; the player moved Stitch to support in round 3 and Wheels to attack in round 4. Static's switch to attack on the way out is the stage plan's own, not marked as the player's.
- Each order gets what it did (the kinds of line `core/fight.js` already logs: shots taken for someone, heals, kills, the work's progress, the alarm) and a verdict: **Paid off**, **Cost us** (it did its job but something else slipped through), **Not needed**.
- **Joss's what-if** replays the same fight with one order swapped (the planning odds already replay fights, `fightOdds`); the numbers here are invented.

Three ways:
- **A, a section:** The crew page as now, then "What the orders did", one row per order, then the what-if (`phone-A.png`).
- **B, on the cards:** each card leads with that runner's orders in turn (`phone-B.png`).
- **C, a page of its own:** a third tab, Orders: a grid of who had which order each round (the hack, then the way out; a corner where you changed it; a dot where it mattered; one square open), your calls, the what-if (`phone-C.png`).

Run: `node docs/mockups/2026-12-09-report-orders/build.mjs` (writes `index.html`, `phone-A/B/C.png` at 390 wide and `desktop.png` at 1440).
