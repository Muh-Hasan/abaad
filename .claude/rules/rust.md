---
paths:
  - "**/*.rs"
---

# Rust: the city

- The same start and the same commands always give the same city. No clock, no unseeded randomness, no looping over a `HashMap` where order matters.
- State is whole numbers in plain arrays, one per field, indexed by a typed id. Money is a whole number of the smallest coin. Round a decimal result before storing it.
- Spread heavy work over several steps. No step may scan the whole city.
- No `unwrap` or `expect` outside tests. A refused command returns a reason the player can read.
- `unsafe` only where Rust meets WebAssembly, with a `// SAFETY:` line.
- Each city rule has a test. Each system also has a test of what must always hold, such as "water used never exceeds water supplied".
