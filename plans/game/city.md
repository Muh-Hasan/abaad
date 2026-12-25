# City: land, time, people

## Map and land

- The map is a square split into equal areas. Their size and number are in [world.json](../../data/world.json). The player owns one at the start, where the highway arrives.
- Any area that touches owned land can be bought. Each one costs more than the last. Coast, flat land and highway access cost extra.
- Roads, pipes and lines carry on across area borders. Nothing resets.
- Ground has real height. Steep land costs more to build on, and low land floods first.

## Time

The lengths follow from the steps and calendar in [world.json](../../data/world.json). This is how they feel at normal speed:

| Unit | Length |
| --- | --- |
| Day (rules run on this) | A few seconds |
| Month | A few minutes |
| Year | About an hour. Heat in months 4 to 6, rain in months 7 to 9 |
| Sunrise to sunrise on screen | One month, so nights are not a flicker |

Speeds: pause, 1×, 2×, 4×. The player can build while paused.

## Milestones

A milestone is a number of residents. It opens tools and pays a cash prize, as in the old Abaad. It never changes the look of the city, and the names are only labels. Nothing makes the player pass through a village.

| Residents | Name | Unlocks |
| --- | --- | --- |
| 0 | New town | Paved streets, small homes and shops, small works, wind power, water pump and mains, sewers and an outlet, dump, clinic, primary school. First land purchase at 250 residents |
| 1,000 | Small town | Avenues, walk-up flats, offices, bus lines, fire and police |
| 3,000 | Town | Mid-rises, waste collection, car parks, market squares, drains |
| 8,000 | Large town | Towers, hospital, high school, gas and solar power, trams |
| 20,000 | City | Glass towers, highways, rail, harbour |
| 50,000 | Metropolis | Metro, large landmarks |

## Residents

The game stores **households**, not single people. A household has a home, members, workers, workplaces, a mood and roots. Names, faces and daily habits are worked out from a stored number when the player clicks, so they stay the same and cost almost nothing.

- **Mood**, 0 to 100, moves a little each day towards the score of their building (see [buildings](buildings.md)). A bad week is forgiven; a bad season is not.
- **Roots**, 0 to 100, grow slowly while mood is good. Rooted families put up with more before leaving.
- **Moving in:** new households arrive when there is an empty home scoring 45 or more, and work or demand to draw them.
- **Leaving:** below a mood of 35, some households leave each day. Roots lower that limit. They look for another home in the city first.

## Coming home

- A home remembers who left and why.
- When its score is back to 45, they return over several days, to the same home, with half their roots.
- The memory fades: half is gone after 60 days. After that only strangers move in.
- The building's card says it plainly: "6 families left because the water stopped. 4 would still come back."

## The first hour

| Minutes | What happens |
| --- | --- |
| 0 to 10 | Join a road to the highway, pave the first streets, zone plots, add a pump, an outlet and wind power. First families arrive |
| 10 to 25 | Shops open, stalls appear, the first trees and lamps |
| 25 to 40 | Growth outruns the pump, or runs past the main. The first tanker appears |
| 40 to 50 | The player adds supply. Tankers stop, the street improves |
| 50 to 60 | The first new area is bought |
