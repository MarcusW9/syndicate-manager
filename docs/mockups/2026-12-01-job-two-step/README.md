# A job in two steps: the briefing, then the setup (2026-12-01, mockup, not decided)

Owner: "Should this be a two screen thing, one with the actual mission and the information like mahjong ledger on this screen you
could also have the recommended approach and setup with a overview of the low risk whatever so you can quickly send them off, But
then if you want to manually do it after youve picked this mission you can click an arrow or whatever for the actual setup where
you pick approach the team and the what theyll likely meet so thats all available on one screen instead of scrolling up and down".

Built on the job-plan mockup's pick-in-progress (`../2026-12-01-job-plan/`, D: the dossier, no fight panel), whose CSS and job
sheet `capture.mjs` copies. The real game on the day-15 save, Mahjong Ledger opened from the board; nothing here is in the game.
Each step at 1440x900 (`.png`), 1180x820 (`-tablet`) and on a phone (`-phone`, then scrolled, `-phone-2`).

| Shot | What |
| --- | --- |
| `1-briefing*` | **The briefing** (what opens when you tap a job). The job sheet (the district's picture behind the name, the pay readout, the readouts, the brief folded to two lines with Read more), then **Joss's plan** in one panel: the approach card, who goes (faces, and the stat each covers), the read (risk in four steps and its main note), what they'll meet as a two-column summary (each thing with its risk word, ⚠ for danger, "6 · all low"), the orders and the chance of losing someone, then **Send them** / **Watch live** and **Set it up yourself ›**. The board list stays beside it on wide screens. Fits 1440x900 without scrolling |
| `2-setup*` | **The setup** (after Set it up yourself). The board list steps aside; a strip with **‹ Briefing**, the job's name, its label and pay; then on one screen: **approach** and **the call** (the plan bar in Needs you's red frame, with the chance of losing someone under On their own) on the left, the **squad board** in the middle, **what they'll likely meet** on the right, each column scrolling inside itself if it must. On 900-1399px wide: approach over the meet list on the left, the squad on the right, the plan bar pinned to the foot as now. On a phone the sections stack and the plan bar stays pinned |

Seen in the captures: at 1440x900 both steps fit with no page scroll; at 1180x820 the setup's left column scrolls inside itself
(the meet list). The briefing has no fight panel (the owner's call on the job-plan mockup) and no client panel (the client is on
the label line; their page could be a link there).

Open questions: whether Joss's plan should also show "1 to try" (the planner's one-change suggestions) or leave those to the
setup; whether the briefing should open on the setup for a job you have already changed by hand.
Regenerate: `node docs/mockups/2026-12-01-job-two-step/capture.mjs`
