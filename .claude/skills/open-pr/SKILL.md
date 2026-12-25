---
name: open-pr
description: Check, push and open a pull request for the current branch, the way this project does it. Use when a piece of work is finished or the owner asks for a pull request.
---

# Open a pull request

The rules are in `plans/workflow.md`. The steps:

1. `git status` and `git diff origin/main...HEAD --stat`. Every file must belong to this one topic. Leave files you did not make alone, and mention them.
2. Run `node scripts/check.mjs`. Fix what it reports. Never open a pull request on a failing check without saying so in it.
3. Push the branch with `git push -u origin HEAD`.
4. Write the description to a temporary file outside the repository, using the headings in `.github/pull_request_template.md`. Under "Checked", list only what you ran and what it said. No "Generated with Claude Code" line.
5. `gh pr create --title "type(area): what it does now" --body-file <file>`. Add `--draft` if it is unfinished.
6. For code, or a change to the harness, run the `reviewer` agent with only the pull request number. Fix real findings, push, and say which you did not fix and why. Plans on their own need only the owner.
7. If the player can see the change, run the `playtester` agent too.
8. Give the owner the link, what to try, and what is not done. They merge.
