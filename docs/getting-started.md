# Quickstart

This runs mutastic on `samples/pricing`, a small Blood package in mutastic's repository whose tests
pass and reach every line, and still miss something. Then it closes the gap and proves it.

## 1. Install it

[Install](install.md) has the download. The sample is in the repository:

```sh
git clone https://github.com/mutastic/mutastic-blood.git
cd mutastic-blood/samples/pricing
```

## 2. Run it

```sh
mutastic run
```

mutastic runs each test once to see what it reaches, then runs each mutant, in a copy of the
package, against the tests that reach it. One mutant gets past them:

<!-- output: getting-started/run -->
```text
 Missed ────────────────────────────────────────────────────────────

 ❯ pricing.blood  1 missed in 1 function

  ✗ MISSED  no test checks discount() at total == 100
    ┌─ pricing.blood:13
    │
 12 │ pub fn Pricing.discount(p: Pricing, total: u64) -> u64 {
 13 │     if total >= 100 {
    │              ^^ >= changed to >
 14 │         return total / 10
    │
    = mutant  - if total >= 100 {
              + if total > 100 {
    = operator  mutastic/boundary · https://docs.mutastic.io/blood/operators/conditions/#boundary
    = note: every test calls discount() away from the boundary
            inputs seen: 40, 250 (none is 100)
            covered by pricing.tests.big orders get ten percent off, pricing.tests.small orders pay full price (all 2 covering tests still pass)
    = help: test discount() with total = 100 and assert the result

            // in pricing_tests.blood
            test "discount at the edge, total 100" {
                assert pricing.Pricing.new().discount(100) == 10 // today 10 · with this mutant 0
            }
            check today's value is the one you intend: the test pins what the code does now

    done when  mutastic verify m70d30f81 samples/pricing passes
    reproduce  mutastic run --only=m70d30f81 samples/pricing
    or ignore  mutastic ignore m70d30f81 --reason="<why>" samples/pricing

 hint: mutastic explain m70d30f81 samples/pricing   (why no test catches it; then mutastic verify m70d30f81 samples/pricing once one does)

     Files  0 clean | 1 with misses
   Mutants  ✓ 10 caught · ✗ 1 missed (11)
  Worst at  Pricing.discount() 1 ✗
 Test runs  14 (33 without coverage selection)
  Start at  04:55:58
  Duration  8.1s (setup 1.5s, coverage 503ms, mutants 3.8s, checking 2.2s, reports 0ms)
     Tests  3 on blood 0.0.26 · 2 workers
   Reports  samples/pricing/.blood/mutastic/mutation.json · samples/pricing/.blood/mutastic/mutation.html
     Score  90.9%   PASS  1 missed, above the threshold of 80.
```

## 3. Read the card

- **The gap** comes first: no test checks `discount()` at `total == 100`, so nothing tells `>=`
  from `>`.
- **The change** that got through is under the code, and again as a diff.
- **The evidence** is the tests that reach the line and the inputs they used. They all still pass
  with the change in.
- **The help** is a test that would catch it, with what the code gives today, 10, and what the
  mutant gives, 0.
- **The commands** work as they're copied. `m70d30f81` is the mutant's id, and it stays the same while
  the code around it moves.

The score is high enough to pass, but the run still shows what it missed.

## 4. Write the test

`discount(100)` gives 10 today. Is that right? The doc comment says 10% off orders of 100 or more, so
yes. Add a test that says so to `pricing_tests.blood`:

```blood
test "ten percent at the edge" {
    assert pricing.Pricing.new().discount(100) == 10
}
```

When today's value isn't the one the code should give, write the right value and keep the test: then
it's the code that needs fixing.

## 5. Prove it

Run the command the card offered as `done when`:

```sh
mutastic verify m70d30f81
```

<!-- output: getting-started/verify -->
```text
mutastic: m70d30f81 is caught by pricing.tests.ten percent at the edge
```

`verify` exits with 0 when every mutant it names is caught, and 1 when one isn't, so a script or a
coding agent can use it as the check that a gap is closed.

## Next

- [Running on your project](running.md): only the lines you changed, settings and CI.
- [Operators](operators.md): the kinds of change mutastic makes.
