# Proposal: rivals who meet you

Written 2026-11-28 from the rivals research (`docs/research/guild-manager-rivals.md`, sections 5.2 and 6 item 4). Nothing here is decided; questions at the end. This builds on E4 in `drafts/PROPOSAL-tong-depth.md` section 5 (agreed 2026-11-13, paused 2026-11-21: "contested offers are paused and regard's other teeth wait") and keeps every rule there, including **what a cold house never does** (raid, add heat, touch a hall, touch our money, block a job, act off the board).

## Why

Every rival game we looked at makes rivals something you meet:
- **Dungeons & Dynasties:** a Trial puts a rival's party in the same dungeon; if both reach the last room they fight there. The Trial card says how they fight ("They pace themselves... beat them early or not at all") and **what they know about you** ("They have scried Norg the Stonefisted, your strongest. If you field Norg, they know their guard").
- **Fantasy Guild Manager (Auroso):** "Hessa Varrow's guild took contract 3552 while yours sat on the board."
- **Fantasy Guild Manager (Arcdrake):** rival guilds with challenges and a league score.

Ours rise, strain and fold in the background (`docs/RIVAL-TONGS.md`). The comparators' open check (section 6, point 2) asks whether the player feels their moves change a rival's fortunes. These games suggest the answer lies in meeting them.

## The proposal, in three steps (each its own slice)

**Step 1: they want the same work** (E4's "They want this one", as written). A contested offer says so on its card and plan ("Late Rain Society wants this one. Gone by Thursday."), leaves the board after two days if not taken, and moves regard by ±1. The street names who took it. No roll or pay changes. This is E4's first half, unpaused.

**Step 2: they know about us.** When a house has watched us (a new weekly roll for houses that are cold to us or contested a job with us), the next contested job's plan says what they know, in words: "They know Mei is our best inside. Send her and they'll be ready for her." Effect: the house's crew (step 3) gets +1 against that runner's rolls only if she goes, shown in the risk read as a note. The player can answer by sending someone else, or by watching the house first (E3) to learn it.

**Step 3: their crew on the same job.** On some contested jobs we take anyway (not all; a hash per job), the rival's crew is there too: a twist that already exists ("Rival crew") becomes this house's named crew, with faces from the house's table. The job gains one crisis beat where the two crews meet: back off (a smaller cut, safe), race them (a roll on speed stats, the prize goes to the faster), or face them (a fight on Engine 2, with the house's runners). Every option is shown with its cost; backing off is always there.

## Rules check

- **Death:** facing them is a fight with the usual risk levels; on cautious and steady nobody dies without a call-in (design rules). Backing off saves everyone.
- **Shown risk equals used risk:** the "what they know" bonus is a note on `crewRoll`, shown in the plan and crisis reads.
- **No grudge, never violence off the board:** a meeting happens only on a job the player chose to take, knowing the house wanted it.
- Sims: `scripts/sim-tong.mjs` must show income within 5% (E4's gate); a new sim counts how often step 3 fires (target: about one job in eight for a player at Street rank and up).

## Size

Step 1: E4's first half as written (medium). Step 2: small once step 1 exists. Step 3: medium to large (the meeting beat, the named crew from rival runners into Engine 2, writing). Each step is a PR with its own log row, tests and screenshots.

**Seen since (2026-11-28, research 1.9):** a D&D league Trial played: the rival is named on the card (how they fight, what they know), met in the last room ("reached it too, and they are standing in it. Whoever is left takes the room... Few die here, but a delver who goes down can still be lost"), with a turn-back-for-a-draw exit just before, then named again in the report and the result ("Carried the fixture: Norg"). Step 3 here is the same shape.

## Questions for the owner

1. Unpause E4's contested offers (step 1) now, or only once step 3 is ready so the first thing a player sees is a meeting?
2. Step 2: is a rival knowing about one of ours fun, or does it feel like being punished for having a star?
3. Step 3: the three answers (back off, race, face them): right set? Should facing them ever be the only good answer?
4. Should beating a house's crew move that house's fortunes (E2's money), so the player sees they dented a rival?
