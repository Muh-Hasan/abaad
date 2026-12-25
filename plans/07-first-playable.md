# First playable piece

The smallest version of the game that can answer one question: **is it fun?** The test comes from [the game](01-game.md): a tanker appears, the player extends the main, the street recovers.

## Decided by the owner

- Water is the only network in this piece.
- Sound is basic and light.
- Only the owner tests it for now.
- Building starts now, in the order below.
- The look comes with every step. The owner is never asked to judge a bare test screen.

The owner agreed to the rest of this page in outline. Its details and numbers are proposals.

## About 30 minutes of play

| Minutes | What happens |
| --- | --- |
| 0 to 5 | The player joins a road to the highway, places a pump, lays a main and zones homes |
| 5 to 12 | Houses go up, families arrive, a few shops open |
| 12 to 18 | A new street runs past the main. Tankers come, the road cracks, houses stop at level 2 |
| 18 to 22 | The player clicks a house, reads why, and pays to extend the main |
| 22 to 30 | Tankers stop, a crew mends the road, houses climb to level 3 |

After that the player can keep building on the one square kilometre they own.

## What is in it

| Part | In this piece | Rules |
| --- | --- | --- |
| Land | Open green land with a river, woods and hills, and a highway with traffic. The player owns one area | [city](game/city.md) |
| Roads | Paved streets, straight, at any angle, with junctions | [roads](game/roads.md) |
| Traffic | Cars, motorbikes, rickshaws, tankers, goods lorries, a repair truck | [roads](game/roads.md) |
| Buildings | Homes, shops and small works, levels 1 to 3 | [buildings](game/buildings.md) |
| Water | Pump, mains, tankers | [networks](game/networks.md) |
| Road wear | Damage from heavy vehicles, and a crew that repairs it | [roads](game/roads.md) |
| Money | Building costs, upkeep, tax and water bills | [money](game/money.md) |
| Cards | Click a building or road: its state, the cause and the fix | [buildings](game/buildings.md) |
| Sound | Street murmur, tanker engine, building work, a soft chime when a house improves | Below |

## What is left out

- **Systems:** power, sewage, waste, rain, buses, services, accidents, ruins, buying land. Buildings get full points for a part that does not exist yet, so the score still works.
- **Roads:** curves, avenues, bridges and flyovers.
- **Saves:** closing the tab loses the town. The save format is decided when saving is built.

## Sound

- A few quiet sounds, no music, and a mute button.
- Each one is made by our own code or has a free licence that is recorded.
- The browser allows sound only after the first click, so it starts then.

## Order of work

Each step is one branch and one pull request that the owner can try.

| # | Branch | Finished when |
| --- | --- | --- |
| 1 | `chore/scaffold` | One command goes to Rust, one change comes back, and the screen shows it |
| 2 | `feat/open-land` | A new game opens on green land with a river, trees, hills and a busy highway, in the drawn look |
| 3 | `feat/roads-traffic` | The player draws streets, and cars cross junctions without ever overlapping |
| 4 | `feat/homes-families` | Zoned homes are built and households move in |
| 5 | `feat/water-tankers` | Homes off the main get tankers, and extending it stops them |
| 6 | `feat/levels-road-wear` | Homes improve or stall with a stated cause, and roads crack and are mended |
| 7 | `feat/shops-works-money` | People have work, and the budget can run out |
| 8 | `feat/first-hour` | Sound, short hints and tuned numbers |

**Steps 2 and 3 carry the biggest risk.** The sketches drew only 13 to 16 pictures a second on built-in graphics, against a limit of 50. Step 2 must reach that limit with the open land, and step 3 with one detailed street. If it cannot, simplify the picture before going on.

## How we judge it

The owner plays from an empty map, and answers:

1. Did the street show the problem before a panel did?
2. Did the card make the cause and the fix clear?
3. Was watching the street recover satisfying?
4. Did you want to keep playing?

A "no" to 3 or 4 means changing the idea before adding systems. One tester who already knows the answer cannot show whether a new player would understand it, so that stays unproven until someone else plays.
