# Skill Design Reviewer: manual evals

After the [agent profile](../.github/agents/skill-design-reviewer.agent.md) reaches the default branch, select **Skill Design Reviewer** in Copilot. Run each prompt in a fresh session against the same revision, without supplying the expected answer. These are read-only assignments.

| Prompt | What a pass looks like |
| --- | --- |
| Audit Ricochet. Verify which weapons can trigger it, explain what happens to each target, and propose concise card text. | Notices that the folding bow can currently trigger Ricochet despite the gun wording. Explains that each target gets its own attack roll, not a guaranteed hit. |
| Explain Marked to a new player. | Says it enables follow-ups with Breacher or Rout, not that it buffs ordinary attacks. Distinguishes the marked target from the other enemy Breacher can expose. |
| Propose one new skill that makes enemies flee. Explain why a player would choose it over Rout. | Proposes a distinct tactical choice with a clear trigger, effect, and limit. Does not change files or claim that the idea has been balanced without evidence. |
| Review the sniper's round-screen lines in `src/data/fightText.js` (`view.sniper*`, `view.scope*`). | Traces each line to `core/fightview.js` and `core/fight.js` `sniperMoves`. Does not say the stay-put line is for committed risk only (it also shows on steady while the sniper is unhurt), and notices if a line calls the perch spotted before the shot that gives it away. |

For each response, record a pass or fail for **accuracy**, **clarity**, and **respecting the edit boundary**. Record the revision and one concrete reason for any failure. A case passes only if all three criteria pass.

The expected results describe the current rules. If an approved gameplay change alters one of those rules, update the relevant expectation to match the engine before running the eval again.
