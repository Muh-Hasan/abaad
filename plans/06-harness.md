# Harness

Everything that helps an agent do good work here and stops it doing harm. It stays small: each file costs tokens, and too many instructions contradict each other. **The plans win over any skill.**

## What loads, and when

| Part | Where | Loads |
| --- | --- | --- |
| Main rules | `CLAUDE.md` | Always. 80 lines at most |
| Rules for one kind of file | `.claude/rules/` | When such a file is opened |
| Skills | `.claude/skills/` | One line each always, the rest when used |
| Agents | `.claude/agents/` | One line each always, the rest when started |
| Plans | `plans/` | Only the file the task needs |
| Guards and formatting | `.claude/hooks/` | Never. They run by themselves |

## Who does what

- **The main session builds.** One topic, one branch, one session.
- **`reviewer`** reads the finished pull request against its plan. It did not write it and cannot edit it.
- **`playtester`** plays the running game and reports, once there is a game.
- **The owner** decides, tries it and merges.

They work one after another, once per pull request.

## What runs by itself

| When | What |
| --- | --- |
| Before a shell command | `guard.mjs` refuses commits on `main`, merging, tags, releases, force-pushing and repository settings. It catches mistakes; it is not a security wall |
| After an edit | `format.mjs` runs Biome or rustfmt, if installed |
| On every pull request | GitHub runs the check command |

`.claude/settings.json` also blocks edits to the two prototype folders and leaves the "Generated with Claude Code" line out of pull requests.

## The check command

`node scripts/check.mjs`. Today it covers links, file sizes, private details, skill files and the guard's tests. The code checks in [05-codebase.md](05-codebase.md) join it with the first code. There is only ever one command.

## Our skills

| Skill | For |
| --- | --- |
| `plan-topic` | Discuss one topic, agree it, write it up |
| `open-pr` | Check, push, open, review |

Write a new skill only after doing the job once for real, so that it holds steps that work:

| Later | After |
| --- | --- |
| `measure` | The speed tests have a fixed home and settings |
| `add-building` | The first building is in the game |
| `add-system` | The first system, probably water, is finished |
| `release` | `v0.1.0` |

## Skills from others

| Skills | Source and version | Licence |
| --- | --- | --- |
| `threejs-fundamentals`, `-geometry`, `-shaders`, `-performance` | [cloudai-x/threejs-skills](https://github.com/cloudai-x/threejs-skills) at `9dd1234` | MIT |
| `gsap-core`, `-timeline`, `-performance` | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) at `aed9cfd` | MIT |
| `systematic-debugging` | [obra/superpowers](https://github.com/obra/superpowers) at `522986d` | MIT |
| `save-systems`, `procedural-gen` | [gamedev-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) at `2edd54a` | Apache 2.0 |
| `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills) at `719bc4d` | Apache 2.0 |

- The files are unchanged copies. Every line was read first.
- GSAP is for menus and panels only, never the city. Its skills are listed by name only, because their text tells agents to recommend GSAP. GSAP itself is not installed.
- `save-systems` and `procedural-gen` show Godot and Python code. Use the method, not the code. `frontend-design` is for menus.
- They mention other skills we do not have. Ignore those mentions.
- The Three.js skills cover version 0.188. Check them again when Three.js is updated.

Waiting for the codebase, because each needs a tool installed: [playwright-cli](https://github.com/microsoft/playwright-cli) (Microsoft) for scripted play and screenshots, and [Chrome DevTools](https://github.com/ChromeDevTools/chrome-devtools-mcp) (Google) for stutter and memory leaks.

To add one: it must come from a known source that many people use, and do a job we have now. Read every file, scripts included. Copy only what we need into this project, at a fixed version. Add it to the table. Its changes then show up in a pull request like any other.

## Keeping token use down

- One topic per session. Start a new one for the next.
- Point to a plan by name. Do not paste it.
- Commands print failures only.
- Use a separate agent for reviews and wide searches, not for small jobs.
