# Assets and catalogue

What the city is made of, who makes it and what comes first. The look itself is in [03-graphics.md](03-graphics.md).

| Working on | Read |
| --- | --- |
| Homes, shops, offices, industry | [assets/growing.md](assets/growing.md) |
| Services, parks, landmarks, utilities, transport | [assets/placed.md](assets/placed.md) |

## Decided by the owner

- [CityRT's catalogue](https://cityrt.com/en/catalog) is the reference for look and approach. Similar, never a copy of its models, pictures, text or designs.
- One look for every category.
- **Industry means proper factories**, not small workshops.
- **A modern metropolis too:** coffee houses, fancy villas and a seafront. Well-developed areas are smart from the start.
- Names sound like real local names.

Everything below is a proposal that follows from these.

## How models are made

- **Our own code makes them**, from shared parts: walls, windows, roofs, chimneys, tanks, signs. No downloads and no bought packs.
- **Why:** one style, no licences to track, small files, and wear and simpler distant versions from the same recipe.
- **People, animals and vehicles are the hardest part.** If they still disappoint after the first playable piece, a designer makes those 15 to 25 models. Buildings do not need one.

## The catalogue

- Every building is a **particular place**: a tea hotel, a flour mill. Not "small shop 3".
- Each has a name, a picture, a two-line story and what each level adds. The player can browse them in the game.
- **One data file** holds size, cost, capacity and milestone. Rust and the picture both read it.
- 168 buildings are planned: 92 that grow by themselves and 76 the player places.
- Buildings of one kind also vary in colour, sign, tanks, awnings and balconies, chosen from the save's random numbers.

## What to make first

Only what the first hour needs. The rest arrives with the milestone that unlocks it.

- **Homes:** 120-yard house, old haveli, courtyard house, narrow corner house
- **Shops:** tandoor, tea hotel, general store, fruit and vegetable row
- **Industry:** flour mill, ice factory, block and tile works, small textile mill
- **Utilities:** pumping station, sewage outlet, wind turbine, small dump, well
- **Services:** clinic, primary school
- **States:** building site, ruin
- **Vehicles:** car, motorbike, rickshaw, minibus, tanker, goods lorry, repair truck
- **Street:** paved street, pavement, trees, stalls, lamps, people

## Names

- **Shops** carry the owner's name or nickname and the trade: Rafiq Cloth House, Ustad Ghafoor Tandoor. A tea place is a "Hotel": Chacha Bashir Hotel.
- **Flats** end in Heights, Residency or Terrace. **Offices** end in Trade Centre or Chambers. **Mills** use a family name: Yousuf Flour Mills.
- **Houses** go by plot size: 120-Yard House, 500-Yard Bungalow.
- **Smart places** use plain English: Street 9 Coffee.
- No sacred words on signs, because buildings can decay.
- Names are common ones, so some may match a real business by chance. Search each name before it ships, and change any clear match.
- Someone who reads Urdu checks every sign.

## Places of worship

A city like this looks wrong without them. The player places them, and they lift the mood nearby. They never show graffiti or fall into ruin.

## Sizes

Measured from one small sample of each area in [OpenStreetMap](https://www.openstreetmap.org/copyright) (© OpenStreetMap contributors, ODbL). Use it for sizes only: it has outlines, not models, and we never copy a real street plan.

| Area | Middle building footprint | Street spacing |
| --- | --- | --- |
| Old centre | 213 m² | 81 m |
| Planned homes | 244 m² | 70 m |
| Upscale homes | 285 m² | 73 m |
| Industry | 486 m² | 209 m |

Spacing is worked out from the total length of road, paths included, so it is rough.

## Checks for every model

- True size in metres, doors that meet the pavement, and a limit on detail.
- A viewer page shows it at every level, in every state, near and far.
- The owner sees a picture before it is accepted.

## Not in this topic

Sound waits for the first playable piece. Fonts are open licence and shipped with the game.

## Not proven yet

- The sketch's growth page starts with dirt lanes. That start is rejected: see [the game](01-game.md).
- In the sketch, only cleanliness and planting change as an area improves. No building has its own five levels yet.
- Ruins, building sites and most of the list have not been drawn.
