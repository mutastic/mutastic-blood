# How the tests are run

Blood's effects are part of each function's type, so a mutant can't sit behind a switch read at run
time, as it does in some other editions. Each mutant is one edit in a copy of the package under
`.blood/mutastic/`. Each copy keeps its own compiler store, so only what the edit reaches is compiled
again.

## Which tests a mutant gets

Before any mutant runs, every test runs once with none in, and mutastic records which code each
reaches. A mutant is run against those tests alone. One no test reaches is **not covered**: it counts
against the score, and no test is run for it.

## Tests that can vary

Blood says which tests can reach the machine they run on. The others always give one answer, so
mutastic runs only those that can vary again, on their own and beside others. A test that fails
without a mutant in, or whose catches come and go between two runs of the same code, is named, and
its catches don't count until they hold.

## Time limits

The tests that reach a mutant share one limit: five times the slowest's own time and a second, and at
least 10 seconds. A mutant that runs past it is **timed out**. `timeout-ceiling:` in `mutastic.yaml`
caps the limit.

## Mutants that don't compile

A change that gives the code another type is rejected by the compiler. mutastic checks before it runs
a test, and leaves the mutant out of the score.

## Property tests

A mutant a property test catches is shown with the input it failed on, as small as Blood made it:
`seed = 0, draws = 21`.
