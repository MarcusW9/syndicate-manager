# Proposal: businesses under the tong's wing (2026-12-05)

**Status: paused (owner, 2026-12-05: "pause the building for now as in case it becomes confusing with the actual base system").** Kept as a draft; nothing built. If it comes back, settle first how perks relate to the hall's rooms (the Clinic and Work board rooms already heal and bring leads): A, separate and stacking; B, a business strengthens its matching room (Claude's recommendation); C, a business unlocks a new room. Was: drafted, not agreed. The last step of the 2026-11-21 revenue order ("hall businesses last"; decision log). The owner's framing (2026-11-21): a runner does not run a noodle bar; the tong builds real businesses; maybe a later "conglomerate" layer. The framing below (owner, 2026-12-05): **a business comes under the tong's wing**, it is not bought like property. The conglomerate layer has **no standing cost or other downside for now** (owner, 2026-12-05). **No pressure at all for now** (owner, 2026-12-05): no gang fee, no shakedowns, no corp buyers, nothing that can raise a grudge or bring a raid. The kinds per district are agreed (owner, 2026-12-05).

Nothing here changes canon yet. Named businesses, their keepers and how tongs relate to the shops they cover go through `add-lore` before they are built (Claude drafts, the owner marks).

## Why it fits the setting

In cyberpunk the corps are the bad business. The noodle stall, the back-alley clinic and the pawn counter are the street that gets squeezed. The canon already says so: the Brass Anchor wants Old Town's businesses "safe from corporate buyouts", and the tongs and gangs earn from protection fees and levies (`WORLD.md`, the factions). A business under our wing is that relationship: the keeper gets the tong's name on the door and somebody to call when the collectors or the corp's buyers come round; the tong gets a share. Protective, and still a racket ("the toll is still protection money").

So the player never "buys a restaurant". A keeper asks to come under the tong, and the tong takes a lease or a stake. That matches the halls, which grow through leases and negotiated access, not conquest (`WORLD.md`, owner's lore 2026-11-07).

## The player's experience

1. **The ask (from about week 4-8).** A hall that has been open a few weeks draws an ask, a decision message in the usual machinery (`core/decisions.js`): *"Mrs. Leung wants out from under the Silver Fans. The stall on Ferry Lane, twelve thousand for a stake, the cooks stay on."* It shows the price, the weekly take, the perk and whose turf it is on. Take it, pass, or leave it till Sunday (it lapses; no penalty). Businesses come one at a time, a few weeks apart; there is no shop.
2. **Owning one (every week).** Sunday's settlement gets a line: *"Ferry Lane stall +¥1,100."* The perk works where it applies. The hall page's Overview gets a small block: the business, its level, last week's take and one line of street colour from the adventure-log generator (*"Busy week; a Silver Fan bagman ate twice and didn't pay."*). No runner works there.
3. **No pressure (owner, 2026-12-05).** A business never costs anything after the stake, never raises a grudge and never draws a raid or a fight. The only messages it sends are good ones: an **opening** to grow (below) and, now and then, the perk arriving (a lead, a word from the keeper). Pressure (the gang's fee, police shakedowns, a corp buyer) is parked, logged as rejected-for-now.
4. **Growing (mid-game).** Each business has three levels; levels 2 and 3 come as openings (*"The shop next door on Ferry Lane is going. Take it on for ¥12,000?"*; take it, or let it pass and another comes in a few weeks), each more take and a stronger perk. By about week 20 a player might hold three or four across two districts.
5. **Conglomerate (a later slice).** Businesses link up: a chain bonus for two of a kind, a garage that serves getaways in every district, rival tongs bidding for one of ours and our buying out one of theirs (through the buyout machinery, `core/dossier.js`). **No standing cost, client trust change or other downside in this layer for now** (owner, 2026-12-05). The setting's "you become the corp" arc stays an option for later, logged as rejected-for-now.

## The pieces

### Kinds and perks (one per district; kinds agreed, owner 2026-12-05; names drafted through `add-lore`)

Each perk uses code that exists and is smaller than the matching Elders' Table seat, so a seat still matters. Levels 1 / 2 / 3:

| District | Kind | Perk | 1 / 2 / 3 | Hook |
| --- | --- | --- | --- | --- |
| Night Market | noodle stall | **People talk over noodles:** a recruit lead in Crew › Leads (someone who eats there and wants in) | a lead every 4 / 3 / 2 weeks; at 3 the lead comes read one step closer | the broker's lead path, `core/broker.js` (`BROKER.lead`) |
| Old Town | herbal clinic | **Faster healing:** a runner injured at home heals extra days a day, any hall | +0.25 / +0.5 / +0.75 days a day (the Medic seat gives +0.5 to +1.5; they stack) | `time.js` healing, beside `seats.js medicRate` |
| Docks | chop garage | **Better getaways:** the pilot's getaway roll gets a bonus | +1 on jobs in the Docks / +2 in the Docks / +2 everywhere (each +1 is +5% on the roll) | `piloting.js getawayRead` |
| The Basin | tack and repair shop | **Cheaper gear:** the Armoury shop's prices go down | −5% / −10% / −15% | `gear.js` prices |
| Glass Heights | pawn counter | **Better fence:** selling from the stash pays more | 55% / 60% / 65% of the price (now 50%) | `gear.js SELL_SHARE` |

The perk shows on the business block in plain words ("Getaways: +2 on the Docks"), and where it acts (the In the van card names the garage; a sell price says "with the pawn counter").

### Numbers (to tune with the income sim)

Starting points: halls rent ¥500-800 a week; a 5-person crew's bill is about ¥3,650, a 7-person's about ¥5,150 (`docs/sims/crew-income-2026-11-21.md`). Posts already put 5-7 crews at +20-40%.

- **Stake:** ¥8,000-15,000 by district (about the hall's deposit, `data/halls.js HALL_SITES`).
- **Take:** about ¥800-1,300 a week at level 1, clear (no fee; pays back in 10-12 weeks); +50% at level 2, +100% at level 3; each level's opening costs about the stake again.
- **Caps:** one business per hall at hall level 1, two from level 2 (`hall.level`), so businesses grow with the halls.
- **Target:** a full set lifts a 5-7 crew by about another +10-15% of the bill, and never makes the board optional. Check with `scripts/sim-crew-income.mjs` (a new `businesses` option, like `posts`), and the fame sim (businesses earn no fame, so it should not move).

### Who runs them

Hired locals, offscreen; no runner slot. **Open (owner):** can a runner who retires or takes an Elders' Table seat keep a business (see "A runner keeps a business" below)? Recommended: a later slice.

### Where it shows

- **The ask and the openings:** Messages, as decisions (`RESOLVERS` in `core/decisions.js`); never on Today's Needs you (nothing is urgent).
- **A hall's page › Overview:** the business block (level, take, perk, the street line, Grow when an opening is up).
- **Tong › Halls:** a small mark on a hall's row when it covers a business.
- **Sunday's settlement:** a Businesses line (`time.js settleWeek`, beside Posts).

### Code and save

- New `core/businesses.js` (pure: `businessAsk`, `takeStake`, `weeklyBusinesses` (take, perk events, street line), `businessOpening`, `growBusiness`, `perkOf`); data in `data/businesses.js` (kinds, numbers, perks by level, text). Rolls through `hashRng(seed, 'business', id, week)` so no other roll moves.
- Save: `state.businesses = [{ id, kind, district, level, since, keeper, log }]` (log capped at 10 lines). Bump `SAVE_VERSION`, migrate to `[]`.
- Tests: the take settles on Sundays; a business never takes money after the stake, adds grudge or starts a fight; each perk acts at its level; the save upgrades; the save-size test holds.

## A runner keeps a business (open; recommended later)

What it would look like if the owner wants it. Not "a runner runs a noodle bar" while on the crew: only a runner who is leaving the crew anyway.

- **When:** where a runner leaves today: asking to retire (`retirement.js`, the stay/go message) or being offered a seat (`backroom.js`). A third answer appears beside "Keep them on as Medic": **"Give them the Ferry Lane stall"**, only if we hold a business with no keeper of our own.
- **What changes:** the business gets their face and name on its block (*"Ferry Lane stall · Wen Bo's"*). Their stat lifts the perk one step (the garage by Piloting, the clinic by Medical, the pawn counter by Social, the noodle stall by Judgement, the tack shop by their best), the way a seat reads its stats (`data/backroom.js SEATS.reads`). The street line is about them, in their temperament (`advlog.js asideFor`): *"Wen Bo burned the rice again and blamed the Silver Fans."*
- **Cost:** a quarter of their wage, like a seat (`BACKROOM.wageShare`).
- **One last job:** they can come out for one, as from a seat (`backroom.js oneLastJob`), and go back to the stall after.
- **Why it's worth it:** a runner's story gets an ending you can visit; the Wall and their page say where they are now. It is the same machinery as the seats, so it is small to build.
- **Why later:** it depends on businesses existing and on the retirement and seat messages, which are only now being played.

## Slices

1. **Asks, owning, the weekly take and the perks** (no openings yet). Two districts first (Night Market, Docks). The sim run sets the numbers.
2. **Openings** (growing a level) and the street lines through the adventure-log generator.
3. **All five districts.**
4. **Conglomerate** (chains, rivals bidding and buyouts), no downside for now.
5. **A runner keeps a business** (if the owner wants it).

Each slice: `npm test`, a design-log row, a changelog entry, CODEMAP lines, `docs/SCREENS.md`, screenshots with a README row.

## Questions for the owner

1. The perks and their sizes above: right, or bigger or smaller?
2. A runner keeps a business (above): yes as slice 5, or never?

## Answered (owner, 2026-12-05)

- Cash plus a perk: yes (asked what the perk would be; the table above).
- Pressure: none at all for now.
- The kinds per district: agreed.
