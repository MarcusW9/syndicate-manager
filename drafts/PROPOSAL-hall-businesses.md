# Proposal: businesses under the tong's wing (2026-12-05)

**Status: drafted, not agreed.** The last step of the 2026-11-21 revenue order ("hall businesses last"; decision log). The owner's framing (2026-11-21): a runner does not run a noodle bar; the tong builds real businesses; maybe a later "conglomerate" layer. The framing below (owner, 2026-12-05): **a business comes under the tong's wing**, it is not bought like property. The conglomerate layer has **no standing cost or other downside for now** (owner, 2026-12-05).

Nothing here changes canon yet. Named businesses, their keepers and how tongs relate to the shops they cover go through `add-lore` before they are built (Claude drafts, the owner marks).

## Why it fits the setting

In cyberpunk the corps are the bad business. The noodle stall, the back-alley clinic and the pawn counter are the street that gets squeezed. The canon already says so: the Brass Anchor wants Old Town's businesses "safe from corporate buyouts", and the tongs and gangs earn from protection fees and levies (`WORLD.md`, the factions). A business under our wing is that relationship: the keeper gets the tong's name on the door and somebody to call when the collectors or the corp's buyers come round; the tong gets a share. Protective, and still a racket ("the toll is still protection money").

So the player never "buys a restaurant". A keeper asks to come under the tong, and the tong takes a lease or a stake. That matches the halls, which grow through leases and negotiated access, not conquest (`WORLD.md`, owner's lore 2026-11-07).

## The player's experience

1. **The ask (from about week 4-8).** A hall that has been open a few weeks draws an ask, a decision message in the usual machinery (`core/decisions.js`): *"Mrs. Leung wants out from under the Silver Fans. The stall on Ferry Lane, twelve thousand for a stake, the cooks stay on."* It shows the price, the weekly take, the perk and whose turf it is on. Take it, pass, or leave it till Sunday (it lapses; no penalty). Businesses come one at a time, a few weeks apart; there is no shop.
2. **Owning one (every week).** Sunday's settlement gets a line: *"Ferry Lane stall +¥1,400 · Silver Fan fee −¥300."* The perk works where it applies. The hall page's Overview gets a small block: the business, its level, last week's take and one line of street colour from the adventure-log generator (*"Busy week; a Silver Fan bagman ate twice and didn't pay."*). No runner works there.
3. **Pressure (now and then).** Across all businesses, about one call every two to three weeks, as a decision message. Every call has a safe answer that costs money only; nobody is hurt unless the player picks a fight.
   - **The fee goes up** (the district's gang): pay, haggle (a filled Fixer seat helps, `core/seats.js fixerPrice`) or refuse. Refusing adds grudge (`core/gangs.js addGrudge`), and enough grudge brings a raid on the hall as now (`core/raids.js`).
   - **Shakedown** (the police where they lean, e.g. the Wet Sleeve unit on the Docks and Night Market borders): bribe, let them take the week's take, or send a crew (a short post-style fight, `core/contracts.js startPostFight`, under the call-in rule).
   - **A corp buyer** wants the lease (owner, 2026-12-05, the framing): refuse (the keeper's thanks, nothing else for now), or sell it back at a profit and lose the business.
   - **An opening**: the shop next door is going, so the business can grow a level (below).
4. **Growing (mid-game).** Each business has three levels; levels 2 and 3 come as openings, each more take and a stronger perk. By about week 20 a player might hold three or four across two districts.
5. **Conglomerate (a later slice).** Businesses link up: a chain bonus for two of a kind, a garage that serves getaways in every district, rival tongs bidding for one of ours and our buying out one of theirs (through the buyout machinery, `core/dossier.js`). **No standing cost, client trust change or other downside in this layer for now** (owner, 2026-12-05). The setting's "you become the corp" arc stays an option for later, logged as rejected-for-now.

## The pieces

### Kinds (one per district at first; names drafted through `add-lore`)

| District | Placeholder kind | Perk (an existing hook) |
| --- | --- | --- |
| Night Market | noodle stall | a recruit lead now and then (`dossier.js`, Crew › Leads) |
| Old Town | herbal clinic | faster healing for runners who sleep in the district's hall (`time.js` healing, beside `medicRate`) |
| Docks | chop garage | a better getaway roll (`piloting.js getawayRead` / `playGetaway`) on jobs in the district, later everywhere (conglomerate) |
| The Basin | tack and repair shop | gear repairs or a small shop discount (`gear.js` prices) |
| Glass Heights | pawn counter | a better stash sell share (`gear.js SELL_SHARE`, 0.5) |

**Open (owner):** cash only, or cash plus a perk? Recommended: cash plus a perk, so a business is a choice, not a number. The perks above are small and use code that exists.

### Numbers (to tune with the income sim)

Starting points: halls rent ¥500-800 a week; a 5-person crew's bill is about ¥3,650, a 7-person's about ¥5,150 (`docs/sims/crew-income-2026-11-21.md`). Posts already put 5-7 crews at +20-40%.

- **Stake:** ¥8,000-15,000 by district (about the hall's deposit, `data/halls.js HALL_SITES`).
- **Take:** about ¥1,000-1,600 a week at level 1 (pays back in 8-12 weeks); +50% at level 2, +100% at level 3; each level's opening costs about the stake again.
- **Fee:** the district's gang takes about 20% (shown on the line). Gangs per district from `data/gangs.js`.
- **Caps:** one business per hall at hall level 1, two from level 2 (`hall.level`), so businesses grow with the halls.
- **Target:** a full set lifts a 5-7 crew by about another +10-15% of the bill, and never makes the board optional. Check with `scripts/sim-crew-income.mjs` (a new `businesses` option, like `posts`), and the fame sim (businesses earn no fame, so it should not move).

### Who runs them

Hired locals, offscreen; no runner slot. **Open (owner):** can a runner who has taken an Elders' Table seat, or retired, keep a business later (a small extra perk)? Recommended: not in the first slice.

### Where it shows

- **The ask and the calls:** Messages, as decisions (`RESOLVERS` in `core/decisions.js`); urgent calls on Today's Needs you like a raid warning.
- **A hall's page › Overview:** the business block (level, take, fee, the street line, Grow when an opening is up).
- **Tong › Halls:** a small mark on a hall's row when it covers a business.
- **Sunday's settlement:** a Businesses line (`time.js settleWeek`, beside Posts).

### Code and save

- New `core/businesses.js` (pure: `businessAsk`, `takeStake`, `weeklyBusinesses` (take, fee, street line), `businessCall` and its resolver, `growBusiness`); data in `data/businesses.js` (kinds, numbers, call text). Rolls through `hashRng(seed, 'business', id, week)` so no other roll moves.
- Save: `state.businesses = [{ id, kind, district, level, since, keeper, log }]` (log capped at 10 lines). Bump `SAVE_VERSION`, migrate to `[]`.
- Tests: the take and fee settle on Sundays; every call has a no-risk answer; a refused fee only moves grudge; nobody is hurt without a fight the player chose; the save upgrades; the save-size test holds.

## Slices

1. **Asks, owning, the weekly take and the fee** (no calls, no growth). Two districts first (Night Market, Docks). The sim run sets the numbers.
2. **The calls** (fee, shakedown, corp buyer) and growing a level.
3. **All five districts**, the street lines through the adventure-log generator.
4. **Conglomerate** (chains, rivals bidding and buyouts), no downside for now.

Each slice: `npm test`, a design-log row, a changelog entry, CODEMAP lines, `docs/SCREENS.md`, screenshots with a README row.

## Questions for the owner

1. Cash plus a perk, or cash only? (Recommended: plus a perk.)
2. Is the gang fee and its calls in from slice 2, or should businesses start with no pressure at all?
3. Retired or seated runners keeping a business: later, or never?
4. The kinds per district above: right shops, or other ideas? (Names and keepers then go through `add-lore`.)
