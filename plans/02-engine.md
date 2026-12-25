# The engine

What runs the city, what draws it, and how fast both must be. The look belongs to topic 3, and folders and tooling to topic 5.

## Decided by the owner

- Desktop and laptop browsers only in the first version. No phones or tablets.
- Saves stay on the player's computer, with a button to download a copy. No accounts and no server.
- The parts below, on condition that the speed tests passed. They did, up to 50,000 residents.
- The desktop app is parked. Nothing is set up for it now.

## The parts

| Part | Choice | Why |
| --- | --- | --- |
| City rules | Rust, compiled to WebAssembly | Steady speed with many households and trips |
| Where rules run | A worker, beside the page | A heavy day never freezes the camera |
| Picture | Three.js and TypeScript, using WebGL | Mature, and runs on more computers than WebGPU |
| Controls and menus | TypeScript and ordinary web pages | Easy to read, style and translate |

**WebAssembly** is a compact format that browsers run at close to desktop speed. A **worker** is a second lane for work, separate from the one that draws. **WebGL** and **WebGPU** are the older and newer ways for a page to use the graphics chip.

## How they talk

1. The player lays a main. TypeScript sends "main from A to B" to the worker.
2. Rust checks the money and the ground, then does it or refuses with a reason and a fix.
3. Rust sends back only what changed, and the positions of the moving sample.
4. Three.js draws it. The picture never decides a rule.

## Rules for the engine (proposals)

- **Fixed steps.** A day is a set number of steps, given in [world.json](../data/world.json). Faster speeds run more steps, never different rules. The picture glides between steps.
- **Spread the work.** Routes, buildings and households are done in slices across the day. No step does a whole day's work.
- **Always repeatable.** The same save and the same actions give the same city on every computer. Random numbers come from the save. Rules use only `+ - * /` and `sqrt` on decimals: in the test, `hypot` gave a different city in the browser than outside it. A test compares the two.
- **Fall behind gently.** If a computer cannot keep up at 4×, time runs slower. Steps are never skipped.
- **Follow the screen's refresh rate.** Never draw faster than the screen can show.
- **Saves carry a version number.** Browsers can clear stored data, so the game reminds the player to download a copy.

## Speed limits (proposals)

| What | Limit |
| --- | --- |
| Picture on built-in graphics, medium quality | 50 frames a second or more, with 99 in 100 under 30 ms |
| Longest step at 20,000 residents | 5 ms |
| Longest step at 50,000 residents | 25 ms, which is all the time a step has at 4× |
| Building one block of the map | 8 ms in one go; longer jobs are split |

## What the tests showed

Run on 25 December 2026 in Chrome, on a laptop with an Intel i7-11370H, Iris Xe built-in graphics and an RTX 3060. Both cities were made up.

**Picture:** 72,829 residents, 6,557 buildings, up to 1.4 million triangles, 1920 × 1080, medium quality.

| Setup | Frames a second | Slowest 1 in 100 |
| --- | --- | --- |
| Built-in graphics, WebGL, held to the refresh rate (50) | 50 in every view | 20 to 25 ms |
| Built-in graphics, WebGPU, held to the refresh rate (50) | 50 in every view | 21 to 25 ms |
| Built-in graphics, WebGL, no limit | 65 to 84 | 98 to 177 ms |
| RTX 3060, WebGL, no limit | 230 to 342 | 5 to 9 ms |

The stutter appeared only on built-in graphics with WebGL and no limit. Held to the refresh rate, it went away. Timing the graphics chip was not the cause.

**Rules:** routes, four networks, buildings, households and 9,000 moving samples, in a worker. The figures are the worse of two runs.

| Residents | Typical step | Longest step | Keeps up at 4× |
| --- | --- | --- | --- |
| 20,000 | 1.1 ms | 2.9 ms | Yes |
| 50,000 | 6.6 ms | 17.2 ms | Yes |
| 100,000 | 32.6 ms | 75.5 ms | No. It has room at normal speed, where a step has 100 ms |

At 100,000 the table of routes to every street corner fills most of 106 MB. Grouping nearby destinations should cut both time and memory. That waits until a real city needs it.

## Not proven yet

- Picture and rules were tested apart, not together.
- One laptop, and a fairly good one. Older ones, and Firefox, Safari and Edge, are untested.
- The fake rules are simpler than the real ones. The real game repeats these tests as it grows.
- Building a map block took up to 39 ms at worst, over the limit above. Splitting it is work for the real game.
