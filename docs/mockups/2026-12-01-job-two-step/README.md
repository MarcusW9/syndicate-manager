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

**Round 2 (owner: "Can the informations in the buttons be presented better an more structured? Can the information on those
mockups fit in the first viewport?").** `capture.mjs r2` takes these only. Sized for a laptop's browser (1440x760, a 1440x900 screen
less the browser's bars), and checked at 1280x720, 1440x900 and on a phone.

- **The approach as structured cards** (`data/approaches.js`, no new rules): the name, then **the risk with this crew** under that
  approach (Joss's read, `core/squad.js planRead`, four steps and the word), then its effects as chips, teal for what helps
  (+1 stealth with its icon, −1 day) and amber for what it costs (+1 day, heat +1, neural 5 a hack, bribes ¥100 at this threat),
  then **Good on … · weak in …** from its favours and avoids (doors, street tech, corp tech, neural, fights, crowds, getaways,
  threats, police). On the briefing the picked approach's card, with the others' risk under it ("With this crew: Tech mid · Loud mid · Con mid").
- **The briefing fitted** (`3-briefing-fit-*`): a shorter picture, the readouts tighter, the brief two lines; Joss's plan in three
  columns (approach and who goes, faces with their stat beside them | the read and the orders | what they'll meet as a list);
  Send / Watch / Set it up yourself on the first screen at 1440x760 and 1280x720.
- **The setup fitted** (`4-setup-fit-*`): approach (the four cards, two by two), the squad (the size note in its head, the mat a
  little smaller) and what they'll meet across the top, each column scrolling inside itself if it must; **the call** as one wide bar
  along the foot in Needs you's red frame: the read and 1 to try, Call me in and On their own side by side with the chance of
  losing someone under them, Send them and Watch live. Fits 1440x760; at 1280x720 the squad's Outside row and the meet list scroll
  inside their columns.
- On a phone neither step fits one screen (nor could it); the briefing's Send is in its panel, the setup stacks with the plan bar
  pinned to the foot.

**Round 3 (owner: "Approach is taking up way too much space and uneccesary info it really need to just be the approach and a
structure of what the impact is, then beneath it maybe have the send them block like before and then give breathing room back to the
squad planner").** `5-setup-roomy-*` (`capture.mjs r3`): the approach as four compact rows, each the name and its impact chips (teal
what helps, amber what it costs) and nothing else; the call back under it in the left column, in Needs you's red frame (risk, 1 to try,
Send them / Watch live, Call me in, On their own, the chance of losing someone); the squad board in the wide middle column at its
full size again; what they'll meet on the right. Fits 1440x760 and 1440x900; at 1280x720 the left column scrolls inside itself for
its last line (the chance of losing someone).

**Round 4 (owner: "close is there any wiggle room to compact this side to fit it in").** The same `5-setup-roomy-*` shots: "1 to try"
moves beside the risk (right of MID RISK) instead of under its note, everywhere; under 1400px wide the CH.02 label goes (the red frame
says it), the approach rows are 34px with slightly smaller chips so Loud's three stay on one line, and the gaps are tighter. The left
column now fits whole at 1280x720, the chance of losing someone included. Send them / Watch live keep their 44px.

**Round 5 (owner: "Padding is quite high here the title could be closer to the top. Can we see a few different polished designs
the for the heading bar").** The setup's Approach and Squad heads are now the panel's head bar, flush with its top (as What they'll
likely meet already was); the `5-setup-roomy-*` shots are retaken with it. Four heading bars (`capture.mjs r5`; close-ups on one
sheet, `H-sheet.png`, from `hsheet.mjs`; each also full screen at 1440x760 and 1280x720):

| Shot | What |
| --- | --- |
| `H1-id-and-readouts*` | A square ‹ back cell, the label line over the name, the readouts between hairlines (threat, crew away, days left), the pay readout |
| `H2-street-band*` | H1 over the district's street (scanlines, darkened at both ends), the name behind a teal ▌ |
| `H3-two-steps*` | The two steps as tabs in place of Back: `01 ✓ Briefing` (a tap goes back) and `02 Setup` (teal bar), then H1's name, readouts and pay |
| `H4-one-line*` | One line: back, the name alone, the readouts with **Risk now** (the plan's risk, live as you change it), the pay |

Open questions: whether Joss's plan should also show "1 to try" (the planner's one-change suggestions) or leave those to the
setup; whether the briefing should open on the setup for a job you have already changed by hand.
Regenerate: `node docs/mockups/2026-12-01-job-two-step/capture.mjs`
