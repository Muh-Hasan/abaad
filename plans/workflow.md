# Workflow

`main` always works. All work happens on short branches that come from it and go back through a pull request.

## Branches

`type/topic`, lower case, hyphens, 2 to 4 words. One topic each. If the description needs "and", make two. Three days at most.

| Type | For | Example |
| --- | --- | --- |
| `feat/` | Something new for the player | `feat/roof-tanks` |
| `fix/` | Something broken | `fix/pump-pressure` |
| `perf/` | Same behaviour, faster or smaller | `perf/route-maps` |
| `refactor/` | Same behaviour, clearer code | `refactor/network-groups` |
| `docs/` | Plans, README, comments | `docs/monsoon-rules` |
| `test/` | Tests and experiments | `test/drawing-speed` |
| `chore/` | Tools, dependencies, CI | `chore/scaffold` |

## Steps

1. Start fresh: `git switch main`, `git pull --ff-only`, `git switch -c feat/roof-tanks`.
2. Make small commits. Each one works.
3. To catch up, merge `origin/main` into the branch. No force-pushing.
4. Run `node scripts/check.mjs`, push, then open a pull request with the template. Use a draft if it is unfinished.
5. Check it: the automatic check, then a review by an agent that did not write it, then the owner tries it.
6. **The owner merges**, with "Squash and merge", and deletes the branch. The pull request title becomes the commit message.
7. If `main` breaks, revert first. Fix it on a new branch.

`main` has no protection on GitHub, by the owner's choice. The rules above are what keep it safe.

## Commits and pull request titles

[Conventional Commits](https://www.conventionalcommits.org): `type(area): what it does now`. The area is optional.

- Present tense, lower case, no full stop, 72 characters at most.
- The body says why, when the title does not.
- A change that breaks old saves adds `!` and a `BREAKING CHANGE:` line.

Good: `fix(power): stop feeders flickering when demand equals supply`. Bad: `fixed bug`.

## Agents

- One agent, one branch. For two at once, use `git worktree`.
- Agents push branches and open pull requests. They never commit to `main`, merge, tag, force-push or change repository settings.
- Pull requests carry no "Generated with Claude Code" line.

## Releases

One version for each milestone, starting at `v0.1.0`. Fixes raise the last number. The owner tags `main`.
