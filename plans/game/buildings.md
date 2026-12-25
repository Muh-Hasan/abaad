# Buildings: score, upgrades, decline

The player zones land and sets the largest size allowed. Buildings do the rest by themselves.

## The score

Every building has a score from 0 to 100. It decides everything below, and the building's card lists each part with its points.

| Part | Most points | Full points when |
| --- | --- | --- |
| Water | 20 | On a main with enough supply |
| Power | 20 | On the grid with no cuts |
| Work, shops and customers in reach | 15 | Short trips |
| Road and transport | 15 | Good surface, little traffic, a stop nearby |
| Health, school, fire, police | 15 | All in reach and funded |
| Sewage, waste, drains | 10 | Connected, collected, not flooding |
| Surroundings | 5 | Parks near, no smoke or noise |

Basic or improvised supply (well, tanker, generator) gives half the points for that part. Two limits then apply:

- Any basic or improvised water or power: score held to **54**, so the building cannot pass level 2.
- No water or no power at all: score held to **30**, so people start to leave.

## Two ways up

**Improve.** The same building gains a level. People stay. The change is visible: paint, planting, shopfronts, solar panels.

| Level | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| Score needed for 20 days | None | 40 | 55 | 70 | 85 |

Three rules kept from the old Abaad:

- **Condition and level are separate.** A worn building repairs itself first, one step at a time, and only then climbs.
- **There is slack.** Decline starts only when the score is clearly below what the level needs, so a town is not always on edge.
- **People matter at the top.** Homes reach level 5 only when their households have roots of 60 or more. Mid-rises and towers also need a schooled neighbourhood.

**Rebuild.** The building is replaced by the next size, with a real building site. All of these must be true: 90% full, level 3 or more, strong demand, land value high enough, the zone allows it, and the road can carry it.

| Zone | Smallest | Next | Next | Largest |
| --- | --- | --- | --- | --- |
| Homes (residents) | House 4 | Walk-up flats 24 | Mid-rise 60 | Tower 200 |
| Offices (jobs) | Small office 12 | Office block 60 | Tower 200 | Glass tower 500 |
| Shops (jobs) | Kiosk row 4 | Shophouse 16 | Market or arcade 50 | Shopping centre 150 |
| Industry (jobs) | Small works 10 | Depot 25 | Factory 60 | Modern plant 120 |

- Towers need an avenue, or a transit stop within 300 m. A tower on a small lane would choke it.
- Neighbouring small plots can join to make room for a larger building.
- The player can **protect** a building. It still improves, but is never rebuilt.
- Building sites are limited by the size of the city, so a district changes one plot at a time.

## Where a new building starts

The owner decided that well-developed areas are smart from the start. The details are proposals.

| Area | Usual score of its street | A new building starts at |
| --- | --- | --- |
| Simple | Under 55 | Level 1 |
| Comfortable | 55 to 69 | Level 2 |
| Upscale | 70 or more | Level 3 |

- The area also decides **which** building appears: a tea hotel on a simple street, a coffee house on an upscale one. The lists are in [growing](../assets/growing.md).
- Levels 4 and 5 are always earned.
- The limits above still hold. With tanker water a building cannot pass level 2, wherever it stands.
- An area is upscale because of the player's services, never because the city is large. If they fail, it slips like any other.

## The way down

| Step | Begins when | What the player sees | Way back |
| --- | --- | --- | --- |
| Slipping | Score 10 below its level for 10 days | Warning with the main cause, fading paint | Fix the cause |
| Loses a level | 20 days, then again every 20 | Shut shopfronts, patched walls | Climbs again, a level at a time |
| Part closed | Level 1 and score under 35 | Upper floors dark, half the room | Fix the cause |
| Abandoned | Empty for 10 days | Boarded up, weeds, no lights | Fix the cause, people return |
| Ruin | Empty for 60 days | Broken roof, fence, graffiti | Pay to restore |
| Gone | Empty for 150 days, about 30 minutes | Demolished, then open land | The plot grows again |

- A tower never turns into a smaller building. It closes floors, empties, then falls.
- Buildings the player placed close when neglected, but never fall by themselves.
- At most 1% of buildings, and never fewer than one, may fall on one day.
- An empty building costs its neighbours a few points. That loss is capped, so one ruin cannot kill a street.
- Restoring costs less than building new, and keeps the building's history.

## History

Each building keeps a short list: built, improved, lost people, restored. Old buildings that were never rebuilt become **heritage** and lift their street.

## Edge cases

- Zone changed under a building: people get notice, move out, then it is cleared. The preview shows the cost first.
- Demand disappears during building work: the site pauses as a bare frame, and resumes when demand returns.
