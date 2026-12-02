# The stats the counter could not see, and the Elders' Table's worth (2026-12-02)

After the verdicts (`stat-line-verdicts-2026-12-02.md`) four stats or rules still read 0 because no sim player used them. Four new sim
players in `scripts/lib/stat-usage.mjs`, each the careful player and one habit: **elders** (seats its old hands on Sundays, keeping four on the
crew), **leads** (every job on "call me when it looks risky", so the inside leader takes the hard calls; `tests/play.js playMission`
lets the game's own step take a call the leader takes), **charges** (everyone carries breaching charges), **rifle** (the best Marksmanship
carries a rifle and goes on overwatch whenever Joss's picks leave it empty). `playSeason` also takes `boostBy` (a bigger boost than +3) and
`setup` (a probe's starting change) and returns the final state for probes. Seeds 1-2 unless said.

## What they found

| Stat or rule | Measured | Why it is rare |
| --- | --- | --- |
| **The leader's calls** (Leadership, and Judgement's half) | 0 calls in two seasons; the most-led runner (161 jobs led) reached Leadership **8**, and calls start at 10. With Leadership pushed to 11-14: **1-3 calls a season**. | Leadership grows too slowly to reach 10 (as Teamwork's old hand did), and a careful crew seldom meets a crisis risky enough to call anyone. |
| **Demolitions** | 0 throws a season with everyone carrying charges; with Demolitions pushed to 10-16, **7-10 a season**. | The four charge choices come up about ten times a season, but at a starting Demolitions their odds look worse than the quiet way. |
| **Marksmanship** | A rifle on overwatch whenever possible: rolled on **5-7 jobs a season** (out of ~140). | Overwatch shoots only in fights, and a rifle sees only the open ground: careful stealth jobs rarely fight outdoors. |
| **Close combat** | No close weapon until today: the **nunchaku** (shop, ¥700, Close combat +1, a close weapon). Not yet measured. | |
| **Agility** | Left as it is (owner: it is for the fight's dodge). | |

## The Elders' Table: what a seat is worth

Careful player, 52 weeks, 30 seeds, one elder (all stats at 12 or 16, a ¥1,000 wage, so ¥500 a week seated) in one seat against none,
seed for seed (mean, ±2 standard errors). No seat: mean ¥152,026.

| Seat | Good (12) | Exceptional (16) |
| --- | --- | --- |
| Scout | −17.1% ±0.0 (0/30 up) | −17.1% ±0.0 |
| Trainer | −17.1% ±0.0 | −17.1% ±0.0 |
| Medic | −22.6% ±11.7 (6/30) | −17.7% ±11.3 (7/30) |
| Broker | +2.2% ±11.8 (17/30) | +2.2% ±11.8 (17/30) |

−17.1% is the seat's wage and nothing else (¥26,000 a year). The **Scout** and **Trainer** cannot show in cash here: the sim player never sets a
training focus, scouts or signs anyone, so their worth is in what the player does by hand. The **Medic** does not visibly pay its wage. The
**Broker** about pays its wage, nearly all through the extra job a week (a careful stealth crew pays no con bribes and rarely needs the fixer,
so the discount and Good against Exceptional barely matter).

## Ageing by group: the arc

Expected stat by age for a runner at 12 in every stat (a ceiling of 16), from age alone (no work), with `data/stats.js AGEING`:

| Age | Speed, Agility | Strength | Endurance, Stealth | Shooting, Hacking | Mental and Support |
| --- | --- | --- | --- | --- | --- |
| 30 | 12.0 | 12.0 | 12.0 | 12.0 | 12.2 |
| 35 | 11.4 | 12.0 | 12.0 | 12.0 | 12.9 |
| 40 | 9.0 | 11.0 | 12.0 | 12.0 | 13.7 |
| 45 | 6.5 | 8.5 | 10.5 | 11.9 | 14.4 |
| 50 | 4.0 | 6.0 | 8.0 | 10.0 | 15.2 |

The sim crews start in their twenties, so three seasons do not reach the fade; the arc is read from the table, not from play.

## After the owner's answers (same day): a quarter wage, a stronger Medic, tempting charges

Seats at a quarter of the wage (¥250 a week for this elder) and the Medic at 0.5/1/1.5 extra days off a day, the same 30 seeds:

| Seat | Good (12) | Exceptional (16) |
| --- | --- | --- |
| Scout | −8.6% ±0.0 | −8.6% ±0.0 |
| Trainer | −8.6% ±0.0 | −8.6% ±0.0 |
| Medic | −4.6% ±11.7 (11/30 up) | −4.2% ±11.4 (11/30) |
| Broker | **+10.8%** ±11.8 (18/30) | +10.8% ±11.8 |

The Medic now earns back about half its wage in cash (and a crew that heals fast is a safer one); the Broker pays well; Scout and Trainer
still show only their wage, as the sim player never uses them.

**Charges:** Demolitions +3 (was +1) and the four charge choices 2 easier. With a starting crew carrying them, blowing it rates **low** risk on
the extra-guards and tip-off surprises, level with the best other way (it rated worse than the quiet way before). The careful sim player, which
takes the first of two equal options, throws 0-3 a season (seeds 1-4); a player now sees it offered as a low-risk way through.

## Leadership: born leaders and stepping up (same day)

The `leads` sim player (careful, every job on "call me when it looks risky"), the crew's best Leadership at week 52 over seeds 1-8, after the
change: **16, 13, 10, 13, 11, 10, 9, 13** (before: at most 8 after two seasons). After two seasons the main leader is at 11-18; the leader's
calls are still 0-4 in two seasons, as a careful crew seldom meets a crisis risky enough to call anyone.
