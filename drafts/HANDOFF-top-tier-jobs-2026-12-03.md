# Handoff: more threat 4-5 jobs (2026-12-03)

Read `CLAUDE.md` first. This file has five parts: a review of the jobs we have, ten pitches for new ones, how the work is split, a ready
PITCH block for each pitch, and the prompt for the session that adds the drafts. Each pitch is a starting point, not canon: anything that
names a new person, place or faction goes through `add-lore`, which asks the owner first.

**The split (owner, 2026-12-03):** Copilot Chat drafts each job with `docs/new-job-prompt.md`. The owner reads and refines the draft there,
then brings it back to a Claude Code session, which adds it with `/add-job` and runs the sims for any fight. Writing is where the tokens go;
adding and balancing need this repo's context and the sims.

## 1. How many more

Today (`MISSIONS`, heist-only prep jobs left out): threat 1-5 = 27 · 22 · 17 · 9 · 3. With the heist prep jobs: 27 · 28 · 23 · 9 · 3 (90 in all).

- The early board is full. Threats 1-3 have more jobs than a crew sees before it moves up.
- **Threat 4 (rep 60+) and threat 5 (rep 80+) are where a long-running crew lives, and they are thin.** Twelve jobs across nine clients means
  a crew past rep 80 meets the same few jobs every few weeks, and Basin and Old Town have no threat-5 job at all.
- **Target: threat 4 at about 16, threat 5 at about 8**, so roughly **12 more** (7 at threat 4, 5 at threat 5). The ten pitches below get to
  15 and 7. Past that, sims and the playtest should decide, not a count.

## 2. Review of the jobs we have

**What is working (use these as the model):** Still Afloat, Last Tether, Bonded Cargo (`as_shipped`), Salt in the Seals and Kidnap.
- Each crisis is a concrete scene: a person, the object they hold back and why ("it is his licence if the wrong page goes missing").
- Choices are different approaches, not the same action phrased three ways.
- Costs are stated in the report line.
- Ways out leave a story behind ("Lui opens the gate; Lau has nothing she can use").
- Multi-map stops use real times and a wrong stop that is honestly wrong (the stallholder bought the goods legally).

**What to fix in new jobs:**

1. **The stat spread is narrow.** Across all 90 jobs, crises roll social, cool and tech almost everywhere.
   - Slice 4's job stats (agility, awareness, demolitions) appear in eight jobs in all, mostly once each. Combat, medical and piloting are rare.
   - Top-tier jobs are where a crew has grown those stats, so each new threat 4-5 job should roll **at least two of: agility, awareness,
     demolitions, piloting, medical, combat**.
   - A breaching-charge choice (demolitions) should note it raises the alarm and adds heat (proposal section 13).
2. **`docs/new-job-prompt.md` was out of date here (fixed 2026-12-03).** It listed `driving` (the stat has been `piloting` since save v51)
   and never mentioned agility, awareness or demolitions. It now lists every stat a choice can roll, says when to use the three new ones,
   and asks threat 4-5 jobs for at least two of agility, awareness, demolitions, piloting, medical and combat.
3. **Fight recipes are rare.** Only 8 jobs have a `FIGHT_RECIPES` entry. Every other job goes loud on the generic wave of its type.
   - At threat 4-5 a fight is likely, so each new job should come with a `/* FIGHT */` block and a recipe, with the sims run.
   - The 2026-11-20 rule applies: no more than 15% of runners left behind on steady. Watch corp backup calls on Glass Heights extractions.
4. **The map is lopsided.**
   - Glass Heights has 14 of the 23 threat-3 jobs.
   - The Basin has 2 jobs at threat 3, 2 at threat 4 and none at threat 5.
   - Old Town's only job above threat 3 is Kidnap.
   - Lean new jobs to the Basin, Old Town and the Docks.
5. **Clients are lopsided at the top.**
   - Auntie Fung has 16 jobs but none at threat 5.
   - Kwan has 2 jobs, both multi-map; Lau has 3.
   - A multi-map job is offered 8 times as often as its client's other jobs (`MULTI_MAP_WEIGHT`). A client with two or more of them offers
     almost nothing else, so give Kwan and Lau single-map jobs next.
6. **Rookie filler sameness (low priority).** About 14 rookie jobs share one shape: 6 crises; cool 11-12, social 5-6, tech 2; "hand it back to
   staff" ways out. They read fine but alike. Not worth touching until the top tier is filled; noted for later.

## 3. Ten pitches

Each pitch gives its client, district and threat, then the job, then the stats its crises should roll. **F** = it should carry a fight (a
`/* FIGHT */` block and a recipe). **MM** = multi-map.

### Threat 4

**A. Before the Fault**: Auntie Fung · Old Town · 4 · F
A tenement on Szeto's buyout list has had its wiring "inspected" twice this month. Fung wants three elderly tenants' papers and keepsakes out
before anything happens, quietly, without frightening the building.
- Crises: a neighbour who won't leave her shrine; a junction box someone has opened (awareness spots it); a rooftop route across to the next
  block (agility); a Hoi-Sing van that arrives early.
- Must not prove that Lo exists or that Szeto is behind it (that secret stays suspected). The crew sees a stranger's wiring, never a name.
- Stats: awareness, agility, social, medical. Fight: `holdExtract`.

**B. Impounded**: The Ferryman · Docks · 4
The Wet Sleeve has towed the Ferryman's boat into the 4th Precinct pound on a neural-load-check pretext. A supply run to the Silt leaves
tonight.
- Ways to get it back: Inspector Cheuk will sell a release, at a price and an owed favour; or the crew takes it from the pound's slipway; or
  it forges a harbour-master's release.
- Crises: a pound clerk; a chained hull (demolitions is loud); piloting the boat out past a patrol launch.
- Cheuk is "no immunity, no raid call-offs": he sells this one boat, nothing more.
- Stats: piloting, social, stealth, demolitions. Fight: `holdExtract` with `pickup: 'launch'`.

**C. Below the Waterline**: Forewoman Tse · Glass Heights · 4 · F
Veridian-Apex sealed a maintenance shaft after an oxygen-quota sensor failed and blamed the Underterrace cooperative. The shaft's own logger
proves it was the corp's sensor.
- Crises: going down a dry riser (agility); bad air (medical); a sealed hatch (demolitions, or tech on its lock); a V-A safety team
  arriving to "recover" the logger.
- Stats: agility, medical, demolitions, tech. Fight: `holdHack`, opposition corporate.

**D. Short Count**: Kwan Yiu-kit · Docks · 4 · single map (Kwan's two jobs are already multi-map)
A bunker barge has been delivering fuel short to AHL's tugs for months, and Kwan's subcontract signs for it. Kwan needs the meter tampering
proved before AHL's audit lands on him.
- Crises: a barge engineer; a Red Lantern toll on the bunker quay; reading a meter seal (awareness); a fuel fire risk (medical, cool).
- Stats: awareness, tech, social, medical. Fight: `holdHack`.

**E. Off the Pace**: walk-in, Yip Ka-chun (racing integrity) · Basin · 4 · F
A horse's telemetry tag is feeding its heart rate to an illegal odds feed before the Association sees it. Yip wants the relay found on race
night, from a hired viewing pod over the course, without stopping the race.
- Crises: flying the pod off its slot (piloting); spotting the relay among the floodlight rigs (awareness); a jockey's valet; Silver Fan
  runners from the Undercroft.
- Make it `walkIn: true` with Yip as the job giver, like `tack_ledger`.
- Stats: piloting, awareness, tech, social. Fight: `holdYard`.

**F. Collateral**: Madam Rao · Night Market · 4 · F
A borrower pawned his late wife's gold to a Silver Fan parlour to pay Rao back, and the parlour sells it at Friday's auction. Rao wants it
returned to him, "not to me, beta".
- Crises: Tang Wai-chiu's third-floor parlour (social); the auction lot's case (agility or tech); a Silver Fan collector who recognises a
  runner (combat or cool); getting out through the dai pai dong court.
- Must not touch Rao's secret (the copied books).
- Stats: social, agility, combat, stealth. Fight: `holdExtract`.

**G. Total Loss**: Lau Ching-yee · Docks · 4 · single map
Morrow & Venn is about to pay out on a "sunk" fishing trawler. Lau thinks it is moored under a new name at the Stove Pier end.
- Crises: rowing out at slack water (piloting); a hull number painted over (awareness); a crew who live aboard and have nowhere else; the
  Ferryman's people, who don't like claims surveyors.
- Its moral weight: proving the fraud puts a family off their boat. Give the crew a way to bring Lau the proof and leave the family time.
- Stats: piloting, awareness, social, stealth. Fight: none likely; `holdYard`.

### Threat 5

**H. Grid Night**: Auntie Fung · Old Town · 5 · MM
A Signal 8 is up and Hoi-Sing's Old Town node is failing. Mok Wai-lun can't get crews in, and the building's clinic (Doc Siu's) and its lift
are on that node.
- Stops: the substation; a Ghost Circuit tunnel with a bypass (tech); Doc Siu's clinic on generator (medical); a flood door that needs
  opening (demolitions). Wrong stop: a substation already fixed by a Hoi-Sing crew who resent the help.
- The finale is the node itself as the storm peaks. It echoes the 2052 Grid Blackout.
- Stats: tech, medical, demolitions, agility. Fight: `holdHack`.

**I. A Clean Record**: Mr. Szeto · Glass Heights · 5 · F
An Iron Peak board member's vote decides Szeto's seat. Szeto wants the record of the member's neural-therapy relapse from Veridian-Apex's
private ward, and the crew should wonder what he'll do with it.
- Crises: the ward's permissions; a night nurse; the therapy suite's monitors (medical); a corp backup call.
- The ward is in Glass Heights. Iron Peak stays locked, so no stop is set there.
- Stats: stealth, medical, tech, awareness. Fight: `holdHack`, opposition corporate. Cap backup per the 2026-11-20 rule.

**J. Last Manifest**: Ruth Okonkwo · Docks, out at sea · 5 · F
AHL is scuttling an old feeder ship for the Morrow & Venn insurance. Okonkwo needs one sealed container off it before it goes down, and she
won't say what is inside.
- Crises: boarding from a launch in a swell (agility, piloting); a cutting charge on the container lashings (demolitions); a crewman left
  aboard who wasn't meant to be (medical); the scuttling timer.
- Hint at Okonkwo's file. Never confirm it.
- Stats: agility, piloting, demolitions, medical. Fight: `holdExtract`, `pickup: 'launch'`.

**K. Photo Finish**: walk-in, Yip Ka-chun · Basin · 5 · MM
Derby night: someone means to fix the race through a viewing pod's downwash on the back straight. Yip has one night.
- Stops: the pod-hire office; the stable yard (Mak Chi-on); the Undercroft's odds room (Silver Fan). Wrong stop: a trainer who is just
  doping his own horse, an ordinary scandal and not this one.
- Finale: in the air over the course during the race.
- Stats: piloting, awareness, social, combat. Fight: `holdYard`.

(If only eight get built, drop G and K first: G's moral weight needs the owner's eye, and K would be the Basin's second multi-map job.)

---

## 4. How to draft a job in Copilot Chat

1. Open Copilot Chat with Opus picked, in a fresh chat for each job (or one chat per two or three jobs, if it keeps the quality).
2. Paste the whole box from **`drafts/PROMPT-top-tier-job.md`** (the job prompt cut to threat 4-5; it already carries the top-tier bars:
   the stat spread, exactly 6 crises plus stop crises, a fight block unless the pitch says no, no invented named people, secrets stay hints).
3. Replace its PITCH block at the bottom with one from section 5 below.
4. (Nothing extra to add: the old extra line asked for "9 crises", which was wrong. A job file has exactly 6; the game adds 3 district
   crises, which is why the board's jobs show 9.)
5. Read the reply. Ask for changes in the same chat (a flat crisis, a line too long, a choice that is the same action twice).
6. Bring it back here: in a Claude Code session on **Opus** (fight jobs need the sims), type `/add-job` and paste the file. Several files can
   go in one paste. For a batch, use the prompt in section 6 instead.

## 5. PITCH blocks, ready to paste

Each one replaces the PITCH block at the bottom of the prompt.

**C. Below the Waterline**

```
Client: Forewoman Tse
District: Glass Heights
Tier: threat 4  routine: no
Idea: Veridian-Apex sealed a maintenance shaft after an oxygen-quota sensor failed and blamed the Underterrace cooperative; the shaft's own logger proves it was the corp's sensor. Crises: going down a dry riser (agility), bad air (medical), a sealed hatch (demolitions, or tech on its lock), a V-A safety team arriving to "recover" the logger.
Fight: yes: holdHack, corporate; one wave of the V-A safety team (corp) when the hatch opens
Maps: no
```

**B. Impounded**

```
Client: the Ferryman
District: the Docks
Tier: threat 4  routine: no
Idea: The Wet Sleeve has towed the Ferryman's boat into the 4th Precinct pound on a neural-load-check pretext, and a supply run to the Silt leaves tonight. Inspector Cheuk will sell a release for a price and an owed favour (he sells this one boat, nothing more: no immunity), or the crew takes it off the pound's slipway, or forges a harbour-master's release. Crises: a pound clerk, a chained hull (demolitions is loud), piloting out past a patrol launch.
Fight: yes: holdExtract, pickup launch, police; a patrol launch's crew as a wave if the chain is blown
Maps: no
```

**A. Before the Fault**

```
Client: Auntie Fung
District: Old Town
Tier: threat 4  routine: no
Idea: A tenement on Mr. Szeto's buyout list has had its wiring "inspected" twice this month. Fung wants three elderly tenants' papers and keepsakes out before anything happens, quietly. Crises: a neighbour who won't leave her shrine, a junction box someone has opened (awareness spots it), a rooftop route to the next block (agility), a Hoi-Sing van arriving early. Hard rule: the crew sees a stranger's wiring, never a name; nothing proves who is behind it.
Fight: yes: holdExtract, no opposition; hired hands in the stairwell as one wave
Maps: no
```

**D. Short Count**

```
Client: Kwan Yiu-kit
District: the Docks
Tier: threat 4  routine: no
Idea: A bunker barge has been delivering fuel short to AHL's tugs for months, and Kwan's subcontract signs for it. Kwan needs the meter tampering proved before AHL's audit lands on him. Crises: a barge engineer, a Red Lantern toll on the bunker quay, reading a meter seal (awareness), a fuel fire risk (medical, cool).
Fight: no
Maps: no
```

**F. Collateral**

```
Client: Madam Rao
District: the Night Market
Tier: threat 4  routine: no
Idea: A borrower pawned his late wife's gold to a Silver Fan parlour to pay Rao back, and the parlour sells it at Friday's auction. Rao wants it returned to him, "not to me, beta". Crises: Tang Wai-chiu's third-floor parlour (social), the auction lot's case (agility or tech), a Silver Fan collector who recognises a runner (combat or cool), getting out through the dai pai dong court. Hard rule: nothing about Rao's past with the Silver Fan.
Fight: yes: holdExtract, no opposition; Silver Fan enforcers as one wave
Maps: no
```

**I. A Clean Record**

```
Client: Mr. Szeto
District: Glass Heights
Tier: threat 5  routine: no
Idea: An Iron Peak board member's vote decides Szeto's seat. He wants the record of the member's neural-therapy relapse from Veridian-Apex's private ward in Glass Heights, and the crew should wonder what he'll do with it. Crises: the ward's permissions, a night nurse, the therapy suite's monitors (medical), spotting the ward's own watcher (awareness). No stop in Iron Peak (locked).
Fight: yes: holdHack, corporate; a security drone wave, and keep the backup calls low
Maps: no
```

**J. Last Manifest**

```
Client: Ruth Okonkwo
District: the Docks
Tier: threat 5  routine: no
Idea: AHL is scuttling an old feeder ship at sea for the Morrow & Venn insurance. Okonkwo needs one sealed container off it before it goes down and won't say what is inside. Crises: boarding from a launch in a swell (agility, piloting), a cutting charge on the lashings (demolitions), a crewman left aboard who wasn't meant to be (medical), the scuttling timer. Hint at most that she keeps records of jobs like this; never confirm it.
Fight: yes: holdExtract, pickup launch, corporate; AHL's scuttling crew as one wave
Maps: no
```

**H. Grid Night**

```
Client: Auntie Fung
District: Old Town
Tier: threat 5  routine: no
Idea: A Signal 8 is up and Hoi-Sing's Old Town node is failing; Mok Wai-lun can't get crews in, and Doc Siu's clinic and the building's lift are on that node. It echoes the 2052 Grid Blackout. Finale: the node itself as the storm peaks.
Fight: no
Maps: yes: branches; the substation, a Ghost Circuit tunnel with a bypass (tech), Doc Siu's clinic on generator (medical), a flood door (demolitions); wrong stop: a substation a Hoi-Sing crew already fixed, who resent the help
```

**E. Off the Pace**

```
Client: walk-in (Yip Ka-chun, the Racing Association's racing integrity)
District: the Basin
Tier: threat 4  routine: no
Idea: A horse's telemetry tag is feeding its heart rate to an illegal odds feed before the Association sees it. Yip wants the relay found on race night from a hired viewing pod over the course, without stopping the race. Crises: flying the pod off its slot (piloting), spotting the relay among the floodlight rigs (awareness), a jockey's valet, Silver Fan runners from the Undercroft.
Fight: yes: holdYard, no opposition; Silver Fan runners as one wave
Maps: no
```

**K. Photo Finish**

```
Client: walk-in (Yip Ka-chun, the Racing Association's racing integrity)
District: the Basin
Tier: threat 5  routine: no
Idea: Derby night: someone means to fix the race with a viewing pod's downwash on the back straight. Yip has one night. Finale: in the air over the course during the race.
Fight: no
Maps: yes: branches; the pod-hire office, the stable yard (Mak Chi-on), the Undercroft's odds room (Silver Fan); wrong stop: a trainer doping his own horse, an ordinary scandal and not this one
```

**G. Total Loss**

```
Client: Lau Ching-yee
District: the Docks
Tier: threat 4  routine: no
Idea: Morrow & Venn is about to pay out on a "sunk" fishing trawler; Lau thinks it is moored under a new name at the Stove Pier end. Proving it puts the family who live aboard off their boat: give the crew a way to bring Lau the proof and leave the family time. Crises: rowing out at slack water (piloting), a hull number painted over (awareness), the family, the Ferryman's people who don't like claims surveyors.
Fight: no
Maps: no
```

(In order: C, B, A, D, F, I, J, H, E, K, G. If only eight get built, leave out G and K.)

## 6. The prompt for adding a batch of drafts

Paste this into a Claude Code session on Opus, with the drafted files after it.

````
Read CLAUDE.md, then drafts/HANDOFF-top-tier-jobs-2026-12-03.md sections 1-3. The job files pasted below were drafted in
Copilot Chat with docs/new-job-prompt.md from that file's pitches, and the owner has read them. Add them to the game.

FOR EACH FILE
1. Follow .claude/commands/add-job.md steps 1-6 (plain data only; save; check-job until no errors; register; client
   list, or walkIn: true for Yip's jobs like tack_ledger; a FIGHT_JOBS type).
2. Check it against the pitch, and fix only what breaks a rule (keep the writer's wording wherever you can):
   - the "must not" lines: the Lo secret stays suspected; Rao's past and Okonkwo's file are hinted at most;
   - no invented named people (make them a role), no new canon without the add-lore skill;
   - at least two of agility, awareness, demolitions, piloting, medical and combat rolled across the job;
   - every crisis ends in its abort or extract.
   List anything else you would change as a note for the owner; don't change it.
3. A file with a /* FIGHT */ block: wire it per add-job step 5b. Run the fight sims before and after (commands at
   the top of docs/sims/slice3i-2026-11-15.md); check that sim-gate-teams' bars hold.
   - Bar: no more than 15% of runners left behind on steady; no death on cautious or steady without a call-in.
   - If a job misses the bar, cap backup or trim a wave (the 2026-11-20 fixes). Never loosen a test.
   - Write the numbers to docs/sims/top-tier-jobs-2026-12-<dd>.md, one section per job, and add a decision-log row
     at the top of the newest docs/design/ file.
4. Add an entry at the top of the newest docs/changelog/ file. Commit per job, as the owner only, with no co-author
   or session lines:
   git -c user.name=marcusw -c user.email=160358373+MarcusW9@users.noreply.github.com commit -m "New job: <Name> (<client>, <district>)"

AT THE END
- `node scripts/check-job.mjs --all` (0 errors), then `npm test`; it must pass before you push to the session's
  branch. Don't open a pull request unless the owner asks.
- Recount the jobs per threat and update HANDOFF.md's "More jobs, at the top" line. Delete the pitches you added
  from sections 3 and 5 of drafts/HANDOFF-top-tier-jobs-2026-12-03.md.
- Report in a few lines:
  - what was added;
  - every sim number near a bar;
  - the notes for the owner;
  - the check-job warnings you left as taste calls.

THE FILES
<paste the drafted job files here>
````
