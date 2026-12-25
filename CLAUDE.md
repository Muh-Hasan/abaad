# Abaad

A city builder for the browser, set in an invented port city with Karachi's character. A fresh build. The game opens on green land with a river, hills and a busy highway. Nothing can be built yet.

## Where to look

- `plans/README.md` lists every topic and its state. Read the overview, then only the file for the system you are working on.
- `plans/05-codebase.md` says which folder code goes in and how Rust runs through WSL.
- `plans/workflow.md` has branches, commits and pull requests. `plans/06-harness.md` explains the skills, agents and hooks.
- `abaad-source/` and `city-builder-handoff/` are old prototypes, for reference only and not in git. Never edit them. Where they disagree with `plans/`, `plans/` wins.

When a plan and the code disagree, fix one of them in the same pull request.

## Direction so far

Rust compiled to WebAssembly for all city rules, in a worker. Three.js and TypeScript for the picture. TypeScript for controls and menus. Bun and Vite for tooling, Biome for formatting. Desktop and laptop browsers only for now; the desktop app is parked. Details: `plans/02-engine.md`.

The look is a drawn miniature: simple shapes, true proportions, drawn brick and stone, sandstone and dust, bright buses and signs. Our own code makes the models (`plans/04-assets.md`). Movement follows paths, with no physics engine. Details: `plans/03-graphics.md`.

## Commands

- `bun install`, then `bun run setup`, gets the libraries and tools. Needed once.
- `bun run dev` starts the game at `http://127.0.0.1:5330` and rebuilds it when Rust or TypeScript changes.
- `node scripts/check.mjs` checks everything. Run it before every push.
- `node scripts/rust.mjs cargo test` runs any Rust command through WSL.

## Rules

1. The city keeps totals for buildings and households. People and cars on screen are a sample of those totals.
2. City rules live in one place. Never write the same rule in Rust and TypeScript.
3. Every failure is explained in plain words, with its fix.
4. No real places, companies, agencies, parties or living people in names, signs or art.
5. The repository is public. No personal details, keys or private files.

## How to work

1. Restate the task in one line and name the plan it follows. If no plan covers it, use the `plan-topic` skill first.
2. Write the failing test, then the code.
3. Keep to what was asked. List other problems under "Not done" in the pull request.
4. Run it and look. For anything visible, take a screenshot and check it.
5. Finish with the `open-pr` skill. Report what you ran and what it said. Never claim a check you did not run.

One topic per session. While a topic is being discussed, do not build it.

Never commit to `main`, merge, tag or force-push; the owner does that. Ask before deleting data, changing the save format, adding a dependency or going past the current topic. Otherwise decide, and say what you chose.

## Writing

Plain words, short sentences, British spelling. Comments say why, not what.
