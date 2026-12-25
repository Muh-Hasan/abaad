# Graphics

What the city looks like, how it moves and how close you can get. Where the models come from belongs to topic 4.

## Decided by the owner

- **Style: detailed miniature.** An architect's model come to life. Chosen from a moving sketch of one street and one junction.
- **An illustrated look**, similar to [CityRT](https://cityrt.com/en/catalog) but never a copy. Added while planning topic 4.
- **Drawn surface detail:** brick, stone, planks, worn plaster, curtains and reflections.
- **Camera:** from the whole map down to about third-floor height. No building interiors, beyond what shows through an open shopfront.
- **Night is short and bright**, with an "always day" setting.
- **Subtle movement everywhere:** wind in cloth and trees, people sitting, waiting and boarding.
- **Bridges and flyovers in the first version.** Tunnels later. The rules are in [game/roads.md](game/roads.md).
- **Accidents happen**, rarely and always with a cause. Never any gore.

Everything below is a proposal that follows from these.

## The style

- True proportions, simple shapes, soft shadows. One style for everything: no photo textures or scanned people beside plain boxes.
- **Light ink lines:** thin, dark brown, strong on outer edges, faint inside, fading with distance. A setting turns them off. Agreed by the owner.
- **The graphics chip draws the surface detail.** It is not stored in picture files.
- **Colour:** sandstone, cream, faded plaster, dust and sea haze. Strong colour is saved for buses, rickshaws, awnings, signs and laundry, so the eye goes to life in the street.
- **Green open land**, decided by the owner: grass, fields, woods, a river and hills, in muted greens. Dust belongs to verges, yards, building sites and neglected streets. A new game must never look like a desert.
- **Variety:** neighbouring buildings of one kind differ in colour, tanks, awnings, signs and balconies.
- **Signs** are in Urdu and English, with invented names.
- **Contact shading**, a soft darkening where things meet, does much of the work of making it look solid.

## Showing condition

One model shows every state of a building. Each building carries values for paint, dirt, lit windows and damage, and the picture reads them. Only ruins and building sites have models of their own. Roads do the same with damage and dirt.

## Movement

There is no physics engine. It is slow for thousands of people and hard to repeat exactly. Everything follows paths instead:

- **People** use pavements, crossings and real doors. They step round each other, stalls and parked cars.
- **Vehicles** keep their distance and never pass through each other. A jam stays until it clears. Nothing is deleted to fix one.
- **Steering:** the front wheels lead and the back follows, so a long bus takes corners properly. Bodies dip when braking and lean in turns.
- **Signals** wait until the junction and its crossings are empty.
- **What people do:** walk, stand, sit, wait, board, carry, shop, serve and sweep.
- **Wind:** one wind for the whole city moves laundry, awnings, flags, clothes, trees, smoke and dust. It rises before a storm.
- **Small life:** birds, steam from tea stalls, turning fans.

People and vehicles on screen are a sample of the city's totals. Rust decides where they are. The picture only poses them.

## Roads

- Lane lines, arrows, stop lines, crossings, dropped kerbs, islands and yellow boxes, with paint that wears.
- Dusty verges, drains, manhole covers, patches, cracks and tyre marks along the lines vehicles really take.
- Widths change gradually. Roads follow the ground.

## Light and weather

| Time | Look |
| --- | --- |
| Day, about 4½ of the 6 minutes, with the evening | Warm sun, soft haze, then low orange light and long shadows |
| Night, about 1½ minutes | Moonlit blue, never black. Building stays easy |

- One sun with real shadows near the camera. Lamps and windows glow, but only a few near the camera light what is around them.
- A lit window means someone is home with power. A power cut leaves a dark patch.
- Hot months are hazy. The monsoon brings dark skies, wet roads, and puddles only where the rules say water has collected.

## Distance

Full models up close, simpler ones further away, plain blocks on the horizon. A short fade hides the change. People and small props are left out when they would be too small to see.

## Network views

The city fades to pale grey and one network shows in colour. Every problem also has a symbol, so colour is never the only sign.

## Quality settings

Low, medium and high change shadows, contact shading, distance and crowd size. They never hide a problem. The game picks one at the start and lowers it if the computer struggles.

## What the sketch showed

Run on 25 December 2026 in Chrome at 1600 × 900, on the laptop described in [the engine plan](02-engine.md). One detailed street held about 1 million triangles before vehicles and people. With everything on, the RTX 3060 drew 50 frames a second. The Iris Xe drew 16, and 33 with shadows, contact shading and pixels cut.

**This is under the engine plan's limit of 50 on built-in graphics.** The sketch draws everything at full detail and is not optimised. The simpler distant models above must close the gap, and the first real street has to prove it.

Three runs of 3 minutes each found no vehicles overlapping or touching people, and nobody off the pavements and crossings, in building walls or walking through the listed street objects. Earlier versions failed this, once in a way the test missed and a close-up picture caught. The real game needs both: a test like this, and a look up close.

## What the second sketch showed

Same laptop, 1600 × 900. It added ink lines, surface detail, rounder vehicles and people, 23 catalogue buildings, and one neighbourhood at five stages of growth.

| Time to draw one picture | Iris Xe | RTX 3060 |
| --- | --- | --- |
| Whole street, no surface detail | 63 ms | 11 to 12 ms |
| Whole street, surface detail | 68 to 69 ms | 11 to 12 ms |
| Growing city, last stage | 77 ms | 9 ms |

- **Built-in graphics are still far too slow:** about 13 to 16 pictures a second, against a limit of 50. The street was timed before the rounder vehicles and people.
- **Lines cost almost nothing**, but shimmer a little when the camera moves.
- **Movement:** two of three runs of 3 minutes were clean. In the third, a car and a motorbike overlapped at the junction. The real traffic code must not allow that.

## What the open land showed

The first part of the real game, run on 26 December 2026 in Chrome at 1600 × 900, held to the refresh rate of 50. Three views, 1.3 to 2.9 million triangles. Same laptop.

| Quality | RTX 3060 | Iris Xe |
| --- | --- | --- |
| High | 20 ms in every view | 32 to 38 ms |
| Medium | Not measured | 25 to 33 ms |
| Low | Not measured | 20 to 22 ms, slowest 21 to 42 ms |

- **Built-in graphics come close to 50 pictures a second on low only.** The limit is set for medium, so it is not met yet.
- It starts on high and steps down by itself when slow. No contact shading, night or rain yet.

## Order of work

Junctions and flyovers are the hardest part. Build a small road test area first, and get it right before adding buildings.

## Not proven yet

- The look at the size of a whole city, or beside the real rules.
- Flyovers, rain, puddles, building decline and the network views. None was in the sketch.
- People have no faces and look plain from very close. From third-floor height that is acceptable.
