# Running on your project

Run mutastic inside a Blood package, or name its directory. In a workspace, name a member's:

```sh
mutastic run path/to/package
```

Your files are never changed. Everything a run writes is in `.blood/mutastic` in the package.

## Only what you changed

A whole package can take a while: Blood's own `pkg/semver`, with 1,153 mutants, took a little
over four minutes on our build machine. While you work, run the lines you changed:

```sh
mutastic run --since=HEAD          # since the last commit
mutastic run --since=origin/main   # on a branch or pull request
```

## Work through what's missed

`mutastic next` shows the missed mutant most worth a test first, and why. Once a test catches it, run
`next` again.

If a mutant isn't worth a test, say why, and it stops counting until its line changes:

```sh
mutastic ignore m70d30f81 --reason="totals are rounded to tens"
```

For a package that already has many misses, `mutastic baseline` records them, and
`mutastic run --fail-on-new` then fails only on new ones.

## Settings

`mutastic.yaml`, in the package or above it, in the other editions' format:

```yaml
rules:
  - skip: shop.generated.**
    reason: written by a code generator
operators:
  - stronger
exclude-tests:
  - test: shop.tests.old prices
    reason: until the pricing change lands
timeout-ceiling: 2m
plugins:
  - rules/strings.yaml  # operators of your own
```

What `blood` needs when it builds and tests goes after `--`, as in `mutastic run -- --release`, or in
`MUTASTIC_BUILD_ARGS`. A line in the file mutastic doesn't understand is an error, never a guess.

## With a coding agent

Under a coding agent mutastic answers in a format for agents: the verdict, the rules, then each
missed mutant as a numbered item. The project's own text is fenced off as data, so nothing in it
reads as an instruction.

<!-- output: run-agent -->
```text
1. missed m70d30f81: no test checks `discount()` at `total == 100`
   at pricing.blood:13
   - if total >= 100 {
   + if total > 100 {
   operator: mutastic/boundary
   covered by: pricing.tests.big orders get ten percent off, pricing.tests.small orders pay full price; all still pass with the change
   evidence: every test calls `discount()` away from the boundary
   evidence: inputs seen: 40, 250 (none is 100)
   fix: test `discount()` with `total = 100` and assert the result
   test to add in pricing_tests.blood:
     test "discount at the edge, total 100" {
         assert pricing.Pricing.new().discount(100) == 10 // today 10 · with this mutant 0
     }
     // check today's value is the one you intend: the test pins what the code does now
   done when: mutastic verify m70d30f81 . passes
   reproduce: mutastic run --only=m70d30f81 .
```

`mutastic init --agents --write` puts short notes on using it in the package's `AGENTS.md`.
`mutastic gate open` keeps where an agent's task starts, and `mutastic gate check` says whether it's
done: the tests pass, each mutant on the lines it changed is caught or proposed for a person to
ignore, and it took no test away.

## In CI

On GitHub Actions a run marks the first misses on a pull request's lines and writes a summary.
Fetch the branch it's compared with, so `--since` has something to compare:

```yaml
- uses: actions/checkout@v7
  with:
    fetch-depth: 0
# Put blood and mutastic on the PATH here.
- run: mutastic run --since=origin/main
```

`--report=sarif` writes a report for code scanning. To split a run across machines, run `--shard=1/4`
to `--shard=4/4` with `--threshold=0`, gather each one's `.blood/mutastic/shares`, and put them
together with `--from-shards=DIR`.
