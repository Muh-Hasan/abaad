# Codebase

Where code lives, what builds it and how it is checked. Branches and pull requests are in [workflow.md](workflow.md).

## Decided by the owner

- Rust runs in WSL, the Linux that sits inside Windows, where it is already installed.
- No public play link for now. The game is played on the owner's computer.
- No licence for now. The code can be read, but nobody is given the right to reuse it.

The owner saw the rest of this page in outline and raised no objection. Its details are proposals.

## Folders

| Folder | Language | Holds |
| --- | --- | --- |
| `city/` | Rust | Every city rule, one folder per system: water, roads, money |
| `bridge/` | Rust | The thin layer between the city and the browser |
| `app/worker/` | TypeScript | Runs the city beside the page |
| `app/picture/` | TypeScript | Three.js: camera, light, roads, movement |
| `app/models/` | TypeScript | The code that makes buildings, vehicles and people |
| `app/ui/` | TypeScript | Menus, panels and tools |
| `data/` | JSON | Costs, sizes and the catalogue |
| `tools/` | TypeScript | The model viewer page and the speed tests |

- Make a folder when its first file arrives, not before.
- `city/` knows nothing about browsers, so its rules are tested without opening the game.
- `picture/`, `models/` and `ui/` reach the city only through `worker/`.
- Tests sit beside the code they test.
- One `package.json` and one Cargo workspace, both at the top.

## Between Rust and TypeScript

- Commands and changes are described once, in Rust. The TypeScript types are generated from them.
- Positions of the moving sample travel as plain numbers in one block of memory, because they are sent every step.
- `data/` is read by both sides. Rust checks it, so a wrong value fails the check command and not the game.
- Compiled and generated files are never put in git.

## Libraries

| Library | For |
| --- | --- |
| `three` | The picture |
| `preact` with its signals | Panels that update when their numbers change |
| `serde`, `serde_json` | Reading data files and commands in Rust |
| `wasm-bindgen` | Joining Rust to the browser |
| `ts-rs` | Making the TypeScript types |
| Vite, TypeScript, Biome | Building and checking |
| Playwright | The browser test |

Versions are fixed by lock files. Anything not in this table needs the owner's yes.

## Windows and WSL

- The project stays where it is on Windows. Bun, Vite, Git and the browser run there. Only Rust commands go through WSL.
- One script runs Rust. On Windows it goes through WSL, and on GitHub, which is Linux, it runs directly. Nothing else needs to know the difference.
- Rust's build files go in a folder inside WSL, not on the Windows drive. Only the finished WebAssembly comes back.
- WSL scripts do not find Rust by themselves, so the script adds `~/.cargo/bin` to the path.
- A `rust-toolchain.toml` file fixes the Rust version for both places.

Tried on 25 December 2026 with the speed-test city from topic 2: Rust 1.99.1 compiled it to WebAssembly from the Windows folder in about 2 seconds. That code is small and uses no libraries, so the real game will take longer.

## Commands

| Command | Does |
| --- | --- |
| `bun install` | Gets the libraries |
| `bun run dev` | Starts the game, and rebuilds it when Rust or TypeScript changes |
| `node scripts/check.mjs` | Checks everything |

## What the check command adds

Parts that do not depend on each other run at the same time. It prints only failures.

1. **Format and common mistakes:** Biome, `rustfmt` and `clippy`.
2. **Types:** TypeScript.
3. **City tests:** `cargo test`, with a test for each rule.
4. **Other tests:** `bun test`.
5. **Build:** the whole game.
6. **Browser test:** opens the built game, plays a few days, fails on any error, and confirms the city matches the same days played outside the browser.

GitHub runs the same command on every pull request.

## Experiments

`experiments/` stays on the owner's computer, out of git. Its ideas are rewritten properly, never copied in whole. The two speed tests move to `tools/`.

## First job after this

A separate session on `chore/scaffold` sets this up with an empty map: one command goes to Rust, one change comes back, and the screen shows it. It must also:

- install the matching `wasm-bindgen` tool in WSL and the browser for Playwright
- make the formatting hook use WSL, because `rustfmt` is not on Windows
- add these checks to GitHub

## Left for later

- **Save format:** decided when saving is first built. Only its version number is settled.
- **Play link and licence:** when the owner wants to share the game.
