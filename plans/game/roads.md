# Roads: surface, traffic, parking, stalls, transport

## Types

| Road | Lanes | Use |
| --- | --- | --- |
| Dirt lane | 1 each way | Cheap, for farm tracks and back plots. Not the normal start. Carries little |
| Street | 1 each way | Homes and shops. Can have kerb parking |
| One-way street | 2 one way | Dense blocks |
| Avenue | 2 each way | Main roads, buses, towers |
| Highway | 2 or 3 each way | No buildings face it |

Straight and curved drawing, roundabouts, traffic lights, bridges and flyovers. Tunnels come later.

## Shape and junctions

Bridges and flyovers were decided by the owner. The rest is proposed.

- Traffic drives on the left.
- Roads follow the ground. Each type has a steepest slope and a tightest curve, so every vehicle allowed on it can use it.
- Two roads that cross at the same height make a junction. If one is high enough above the other, it is a flyover and they do not join.
- Avenues get turning lanes at junctions. Widths change gradually where road types meet.
- Highways join other roads only by slip roads, and never have traffic lights.
- A refused road says why, and what would make it work.

## Upgrades

**By itself, within its own width:** dirt lane → paved street → pavements and lamps → trees, crossings, best surface. It needs buildings of a matching level beside it and enough upkeep budget.

**Widening is the player's click.** The game marks a jammed road and offers the wider type, with its cost and the buildings that would be lost.

## Condition

Each stretch of road stores damage and dirt, 0 to 100.

| Damage | Step | What the player sees | Effect |
| --- | --- | --- | --- |
| 0 to 20 | Sound | Clean surface, bright lines | None |
| 20 to 40 | Worn | Cracks, faded lines | None |
| 40 to 70 | Broken | Patches, potholes that fill with rain | Traffic 10 to 25% slower; buildings stop improving |
| 70 to 100 | Failing | Broken edges, gravel | Traffic 45% slower; buses refuse it |

- **Damage** comes from age, traffic, and most of all heavy vehicles such as tankers. Rain doubles wear above 40.
- **Dirt** comes from litter, stalls, building sites and dirt lanes. It lowers the look of the street and blocks drains.
- **Overgrown:** grass and shrubs cover a road where nobody lives any more. The player can close it.
- Road depots send sweepers and repair crews, worst busy roads first. A repair closes one lane for a short time.
- A road never disappears by itself.

## Traffic

- Trips come from households and businesses: work, school, shopping, deliveries. No residents means no cars.
- One drawn car stands for several trips. The ratio is the same across the city, so a busier city always looks busier.
- Drivers take the quickest route, and change it as roads fill up.
- Jams delay tankers, waste trucks, buses and ambulances, so traffic is never only about cars.

## Accidents

Decided by the owner: rare, always with a cause, and never any gore. The details are proposals.

- **Causes:** potholes, flooding, dark streets and heavy, fast traffic. A sound, lit, dry road has almost none.
- The chance belongs to the stretch of road and comes from the save's random numbers, so the same city has the same accidents.
- A crash blocks one lane until an ambulance and a tow truck have been. Jams delay them, so a badly placed clinic makes it worse.
- The card names the cause and the fix: "Third crash here this month: no street lights. Restore power."
- On screen, vehicles stop at an angle with a dent and hazard lights. They never drive through each other.

## Parking

Each building needs parking. Homes need one place for 3 households in flats, or 1 per house. Shops and offices need one for every 4 jobs. Good transport nearby cuts this by up to half.

Cars fill places in this order:

1. The building's own yard or garage
2. Marked bays at the kerb, within 150 m
3. Any roadside, within 150 m. The street looks full, but still works
4. Pavements and double parking. The road loses a lane's worth of room and people walk in the road

| The player can | Result |
| --- | --- |
| Mark kerb bays | More order, a little less road |
| Build a car park | Clears the streets within 200 m |
| Charge for parking | Income, fewer cars, slightly fewer customers |
| Ban parking on a street | Clear road here, more cars on the next street |
| Improve buses | Fewer cars in the first place |

## Stalls

- They appear where many people walk past: bus stops, stations, markets, school gates, busy corners.
- **Good:** jobs, cheap food, a livelier street, better mood.
- **Bad, when crowded:** blocked pavement, slower traffic, litter.
- Each stretch of road has comfortable room for a few. Trouble starts only past that number.
- The player can leave them, mark stall bays, build a market square, or clear them. Clearing costs jobs and mood, and they return if people still pass.
- Stalls are not a sign of failure. A good city keeps them, in better places.

Parked cars and stalls are counts held by each stretch of road, and drawn from those counts.

## Public transport

- With no bus, minibuses and rickshaws appear on busy routes. They stop anywhere, which slows traffic, but they get people to work.
- The routes they choose show the player where a bus line is needed.
- A bus line needs a **depot** within reach by road. Buses leave it in the morning and return at night. With no depot in reach the line does not run, and says so.
- People wait at stops, sit if there is a bench, then board. A bus takes only as many as it has room for.
- A bus line replaces most minibuses and rickshaws. Trams, rail and metro follow as the city grows.
