# Equivalent mutants

An equivalent mutant changes the code without changing what it does, so no test can catch it.
mutastic skips one when the source proves it, and says why in the mutant's reason. It has no result,
and it isn't in the score.

| Code | Change skipped | Why |
|---|---|---|
| `n == 0`, where `n` is a `u64` | `n <= 0` | `n` can't be below 0 |
| `if x != y { x > y }` | `x >= y` | the sides are never equal there |
| `x > 0 \|\| x > 2` | `x >= 2` | where `x` is 2, `x > 0` has already answered |
| `if x > most { most = x }` | `x >= most` | storing `x` in an equal `most` does nothing |

Each rule needs whole numbers whose type is written down: a parameter's, a `let`'s, a struct field's
or a function's of the package. A float, a name bound twice, or a value that may change in between
keeps its mutants. Two changes that always give the same answer are twins, and one of them runs.

The compiler builds each mutant, so one that doesn't compile is left out too.

For one mutastic can't prove, `mutastic ignore <id> --as=equivalent --reason="<why>"` records the
decision, and the id goes on naming that mutant while the code around it moves.
