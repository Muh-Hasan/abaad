---
paths:
  - "**/*.ts"
---

# TypeScript: the picture and the controls

- Nothing here decides anything about the city. If the screen needs a fact, Rust sends it.
- Talk to the city only by sending commands and reading the changes that come back.
- Create geometry, materials, vectors and colours when loading, never inside the frame loop.
- Whatever creates a graphics resource also disposes of it.
- Share materials. A new one needs a reason in the pull request.
- No `any`. Check data that arrives from outside: saves, files, the worker.
- Drawing changes: measure before and after at the same view and quality. Give the slowest frames as well as the average.
