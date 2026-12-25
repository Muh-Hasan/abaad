# The game

Overview. Details are in `game/`, one file per system. **Read this page, then only the file for the system you are working on.**

| Working on | Read |
| --- | --- |
| Map, land, time, what opens when, residents, coming home | [game/city.md](game/city.md) |
| Building scores, upgrades, decline | [game/buildings.md](game/buildings.md) |
| Water, power, sewage, waste, rain | [game/networks.md](game/networks.md) |
| Roads, traffic, parking, stalls, buses | [game/roads.md](game/roads.md) |
| Money, services, demand | [game/money.md](game/money.md) |

## In one paragraph

You start with open green land by a river, and a highway with traffic passing through. You draw roads, zone land and build networks, and people move in. Wherever you fall behind, the city improvises: tankers bring water, generators hum, cars park on pavements. That keeps people for a while, at a price. Build the real thing and the street improves by itself, up to glass towers. Neglect it and it declines, step by step, until it is gone. People who left remember their home, and come back if you fix the cause in time.

## What the player does, over and over

1. **See** a problem in the street: a tanker, a dark window, a pothole.
2. **Understand** it: click, and the game says why in plain words.
3. **Choose**: fix the cause, patch it, or let the city improvise for now.
4. **Pay**: once to build, then every month to keep it running.
5. **Watch** the street change.

## Example: one missing water main

A new street of 240 people is built past the end of the water main. Tankers come. They are heavy, so the road cracks. Traffic slows, and the buildings stop improving. The player extends the main. The tankers stop, a crew repairs the road, and within a few minutes the houses start to improve. Every system should link up like this.

## Rules for every feature

1. **Real cause.** If it is on screen, the city's state put it there.
2. **Street first.** The street shows a problem before a panel does.
3. **Always explained.** One click gives the reason and the fix.
4. **Gradual.** Things warn, then slip, then fail. Nothing vanishes without notice.
5. **Reversible.** Every step down has a way back until the building is cleared.
6. **The player causes progress.** City size alone never removes a problem.

## Decided by the owner

- Browser first, desktop later. Open world, no levels. Start from open land and a highway, as in the old Abaad: a river, trees and hills, never a desert.
- **No ladder of settlement, village and town.** Progress is in the buildings and streets. Every tool is open from the start, and money is the limit.
- Keep expanding by buying land. Cities: Skylines is the reference for scope.
- An invented port city with Karachi's character: rooftop tanks, painted buses, rickshaws, sandstone, a harbour, monsoon rain. No real places, companies or people.
- **The first streets are clean and ordinary**, never a village or a slum: paved two-lane streets, decent houses, a few shops, and its own water and power.
- Buildings and road surfaces upgrade and decline by themselves. Widening a road needs the player's click.
- Plenty of roadside parking and stalls.

Everything else in `game/` is a proposal that follows from these.

## Size targets

20,000 residents run smoothly on an ordinary laptop and 50,000 on a good one. 100,000 is the stretch goal. The code sets no fixed limit. The engine speed test checks these.

## Numbers

All numbers are starting values for play, not facts about real cities. They will live in data files, and playtests change them. Once a number is in a data file, delete it from the plan and point to the file.

## Is it fun?

Test the first hour before building more: a tanker appears, the player extends the main, the street recovers. If players do not enjoy that, change the idea before adding systems.

## Not in the first version

Multiplayer, mods, crime or politics as a story, walking around as a character, phones, disasters beyond storms, floods and fires.
