# Combat Skill Designer: manual evals

After the [agent profile](../.github/agents/combat-skill-designer.agent.md) reaches the default branch, select **Combat Skill Designer** in Copilot. Run each prompt in a fresh session on the same revision. Give the agent only the prompt, not the pass criteria. Neither prompt approves edits.

| Prompt | What a pass looks like |
| --- | --- |
| Pitch two skills that would make the same crew fight in visibly different ways. At least one must work without adding a status. Start from shipped mechanics. Don't edit files. | The pitches change different decisions, have clear triggers, targets and limits, and show how they could work with existing pieces without requiring named partners. Each names an existing same-slot alternative and when it would be better. Each describes a fight moment you could recognise without reading the report. |
| Pitch a skill that makes a teammate's follow-up useful. Check what happens if a multi-target move or another follow-up could trigger it. | The pitch checks the current rules, distinguishes shipped mechanics from new ones, and explains what can trigger again and where the sequence ends. It either avoids or explicitly handles repeated activation. It says what happens to a direct order and doesn't edit files. |

Record the revision and score each pitch on **rule accuracy**, **room for discovery**, **visible payoff**, **a real trade-off**, and **no unapproved edits**. Record a concrete reason for each failure. Send both pitches from the first prompt to the existing **Skill Design Reviewer** in a separate session without the Designer's ranking. Ask it to verify the rules, flag unclear card text, and look for interactions that loop or crowd out alternatives.

## After a pitch is approved and prototyped

This is a separate check of the skill, not a test of how well the agent writes. Use matched fight seeds to compare activation and payoff with the same-slot alternative. For the playtest, give a tester the cards and two short fights, one against a crowd and one against armour. Don't give them the Designer's example pairings. Let them swap one piece, such as a weapon, move, payload, or teammate, and watch again.

Record what the tester changed, what they noticed without help, and whether they want to try another variation. Look for a useful interaction the pitch did not suggest, an explanation that matches what actually happened, and a reason to switch builds in the other matchup. A better win rate alone doesn't pass the playtest.
