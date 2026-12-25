---
name: plan-topic
description: Discuss one planning topic with the owner (engine, graphics, assets, codebase, first playable piece) and write it up once agreed. Use when they name a topic or ask what to plan next.
argument-hint: "[topic, or empty for the next one]"
---

# Plan one topic

One topic per session. Topic: $ARGUMENTS (if empty, the first unfinished one in `plans/README.md`).

1. **Read** `plans/README.md`, `plans/01-game.md`, and any plan the topic depends on. Look in the old prototypes only to answer a specific question.
2. **Open the discussion.** Say in a few lines what the topic decides and what is already settled. Then give a recommendation for each open choice, with its reason and what it costs. The owner is new to games and 3D: explain a term the first time, and show a picture or an example where words fall short.
3. **Ask only what is the owner's to choose:** look, feel, scope, money. Three questions at most at a time. Decide technical details yourself and say so.
4. **Wait for a clear yes.** Do not write code, install anything or start the next topic. If a choice needs a test, say what it would prove and ask first.
5. **Write it up** on a branch `docs/<topic>` from an up-to-date `main`: a short overview `plans/NN-topic.md`, and a folder of small files only if it needs them. Mark what the owner decided and what is a proposal.
6. **Update** the state in `plans/README.md`, and `CLAUDE.md` if its direction or commands changed.
7. **Open the pull request** with the `open-pr` skill, then tell the owner to merge it and start a new session for the next topic.

If switching branches would hide files the owner is looking at, tell them first.
