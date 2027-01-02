# mutastic for Blood

**Green on the outside, blood on the inside.**

> *"Of all that is written, I love only what a person hath written with his blood."*
> <br>Nietzsche, *[Thus Spake Zarathustra](https://standardebooks.org/ebooks/friedrich-nietzsche/thus-spake-zarathustra/thomas-common/text/chapter-7)*, "Reading and Writing", translated by Thomas Common

Find out whether your tests, or your agent's, actually check anything, in Blood. Written in Blood.

> **Pre-alpha.** [Blood](https://github.com/anomalyco/blood) is itself pre-alpha and changes from release
> to release, so expect this edition to change with it, and to break. Each release works with one release
> of Blood: this one with 0.0.26. See [Status](#status).

This is the Blood edition of [mutastic](https://mutastic.io), a mutation-testing tool. It makes
small changes to your code, such as `>=` to `>`, and runs your tests against each one. A change no
test notices is a **missed mutant**: a place your tests run but don't check. For each one, mutastic
shows the inputs your tests used, suggests the test that would catch it where it can work one out,
and gives the command that proves the fix.

## What it looks like

In `samples/pricing`, the editions' shared sample, whose tests reach every line:

<!-- output: getting-started/run -->
```text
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
```

Add the suggested test, once you've checked today's value is the one you want, then prove it:

```sh
mutastic verify m70d30f81 samples/pricing
```

## Install

You need `blood` 0.0.26 on your PATH, on Linux on x86-64 or macOS on Apple silicon. Download a release,
check it, and unpack it:

```sh
version=0.1.1 system=linux-x86_64   # or macos-arm64
name=mutastic-blood-$version-$system
from=https://github.com/mutastic/mutastic-blood/releases/download/v$version
curl -fsSLO "$from/$name.tar.gz" && curl -fsSLO "$from/SHA256SUMS"
grep "$name" SHA256SUMS | shasum -a 256 -c -
tar -xzf "$name.tar.gz"
"$name/mutastic" run path/to/your/package
```

The command is `mutastic`, as every edition's is. If you have the `mutastic` that runs the other editions,
keep this one off your PATH and run it by its path: that one doesn't know Blood yet.

To build it instead, you need [just](https://just.systems) too. `just blood` puts the right `blood` in
`.tools`.

```sh
just build                          # dist/mutastic
dist/mutastic run samples/pricing
```

## Commands

| Command | What it does |
|---|---|
| `mutastic run [DIR]` | Mutate a package and run its tests against each mutant |
| `mutastic next [DIR]` | Show the missed mutant most worth a test first |
| `mutastic verify ID... [DIR]` | Prove that a test now catches a mutant |
| `mutastic explain ID [DIR]` | Say everything known of one mutant |
| `mutastic ignore ID --reason=WHY` | Record a decision not to test one |
| `mutastic baseline [DIR]` | Record today's misses, so that later ones stand out |
| `mutastic gate open\|check\|close [DIR]` | Hold a coding agent's task until its changed lines are tested |
| `mutastic init --agents [DIR]` | Print notes for a coding agent's AGENTS.md, or write them with `--write` |
| `mutastic doctor [DIR]` | Say what's wrong with a package's setup and tests, and what fixes each |
| `mutastic mutants [DIR]` | List the mutants without running anything; `--estimate` says what each set of operators would take |

A run makes the most telling kinds of change. `--operators=stronger` and `--operators=all` make
more: [docs/operators.md](docs/operators.md) lists all 47.
It leaves out changes no test should have to catch, such as a log line's
([docs/arid.md](docs/arid.md)), and those the code proves make no difference
([docs/equivalence.md](docs/equivalence.md)).

`mutastic run --since` mutates only the lines you changed, and `--report=sarif` writes a report for
code scanning. On GitHub Actions a run marks the first misses on a pull request's lines.
`--format=jsonl` prints an event a line, for a tool. `mutastic <command> --help` lists the options.

To split a run across machines, run `--shard=1/4` to `--shard=4/4` with `--threshold=0`, gather each
one's `.blood/mutastic/shares`, and put them together with `--from-shards=DIR`: the result is the
whole run's. `--confirm-catches` runs a catching test again on its own, so a flaky one doesn't
count, and `--kill-matrix` names every test that catches a mutant. For a person, `--format` is also
`brief`, `concise` or `grouped`.

Each run is compared with the last under the same operators: `▲ 2.0 vs last run (same code)`. A test
whose catches come and go between two runs of the same code is named, and none of its catches count
until they hold. So is one that fails with no mutant in, on its own or only beside others: Blood says
which tests reach the machine they run on, and mutastic runs those again to check.

`gate open` keeps where a coding agent's task starts, and `gate check` says whether it's done: the
tests pass, each mutant on the lines it changed is caught or proposed for a person to ignore, and it
took no test away. With `--hook=claude` both answer as a Claude Code hook.

While it runs, a terminal shows a live block: what's caught and missed so far, about how long is
left, and what each worker is on. In a log it's a line whenever 30 seconds have passed without one.
Under a coding agent the result is in the format agents read, and off a terminal it's a line for
each miss. `--format` and `--progress` say otherwise, and `mutastic --help` lists the variables that
do. A second run in the same package waits for the first to finish.

A mutant a property test catches is shown with the input it failed on, as small as Blood made it:
`seed = 0, draws = 21`. After a run of two minutes or more that git says could have been smaller,
mutastic offers the command for the changed lines alone.

## Configuration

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
  - rules/strings.yaml  # operators of your own, on the calls you name
gate:
  operators:        # a gated task's, in place of the ones above
    - stronger
doctor:
  - skip: untested-code  # a check `mutastic doctor` leaves out
    reason: the importer goes in March
```

What `blood` needs when it builds and tests goes after `--`, as in `mutastic run -- --release`, or in
`MUTASTIC_BUILD_ARGS`, or as a list under `build:` `args:`. An option that would choose the tests or
the place of the build is refused.

An `- output: shop.audit.record` rule skips the calls that only write your own log, and `mutate:`
takes back a skip mutastic makes itself. `plugins:` lists rules files, in the editions' shared
format: [docs/operators.md](docs/operators.md#your-own-operators) has an example. `extends:` adds to another file. A line it doesn't
understand is an error, never a guess.

## How it works

Blood's effects are part of each function's type, so a mutant can't sit behind a switch read at run
time, as it does in some other editions. Each mutant is one edit in a copy of the package under
`.blood/mutastic/`, never in your files, and each copy keeps its own compiler store, so only what
the edit reaches is compiled again. One run beforehand records which code each test reaches, and a
mutant is run against those tests alone.

## What it doesn't do

It has every command and option of the editions' shared contract, but not everything the Java, Rust
and Swift editions do:

- **Plugins:** `plugins:` takes rules files, and no compiled plugins, so `filters:` is an error.
- **Constants:** the values of constants and of fields' defaults aren't mutated, as they're in no
  function whose tests a run could know. A run says how many mutants they'd have had.
- **Progress:** pressing `t`, or `kill -USR1`, doesn't list what each worker runs. The live block
  on a terminal shows it already.

## Status

Version 0.1.1, and pre-alpha as Blood is. It's built and tested with Blood 0.0.26, on Linux on
x86-64 and macOS on Apple silicon, and a later Blood will likely need a later mutastic. Its words, formats, ids and exit codes are the
other editions', held to their shared contract. [CHANGELOG.md](CHANGELOG.md) says what each release
changes.

Its docs are in [docs/](docs/README.md) for now. They'll be at
[docs.mutastic.io/blood](https://docs.mutastic.io/blood/), where `--help` leads: that address answers
nothing yet.

## Contributing

Bug reports, ideas and pull requests are welcome: [CONTRIBUTING.md](CONTRIBUTING.md) says how,
[ARCHITECTURE.md](ARCHITECTURE.md) how it's built, and [LIBRARY.md](LIBRARY.md) how to build on its
engine. For a security problem, see
[SECURITY.md](SECURITY.md) instead, which also says what mutastic runs and how it keeps a project's text
from reading as instructions to an agent.

## Licence

[Apache 2.0](LICENSE) or [MIT](LICENSE-MIT), whichever suits you. `vendor/syntax` is Blood's own parser,
under its MIT licence, and the HTML report's fonts are under the SIL Open Font License: see
[NOTICE](NOTICE).
