# Architecture

How mutastic for Blood is built, for people working on it. For the conventions the code is held to, see
[AGENTS.md](AGENTS.md).

## A run

1. **The project.** `mutastic run DIR` finds the package DIR is, and the workspace it's in.
2. **The mutants.** Blood's own parser, copied into `vendor/syntax`, reads each source file. The finder
   walks each function and notes every change its operators make, each with an id made from its file,
   function, operator, site and change, so it stays the same while the function does. Those no test
   should have to catch, and those the code proves make no difference, are skipped with the reason.
3. **The baseline.** The package is copied under `.blood/mutastic`, with a `dbg` added at each mutant and
   each function's whole-number inputs, and the tests run once. What they print says which tests reach
   which mutants, and with what values. A red baseline stops the run.
4. **The tests' own trust.** Blood says of each test whether anything it reaches could make its answer
   vary. Those are run again, on their own and in another order. A catch by one that changed its answer
   doesn't count.
5. **The mutants, one by one.** Each is one edit in a copy, compiled there with the copy's own store, so
   that only what the edit reaches is compiled again, then run against the tests that reach it, on as
   many copies as there are workers. One that doesn't compile is withdrawn.
6. **The report.** What's left is said as cards, for a person or an agent, as events, and as the report
   files, and is kept for `next`, `explain`, `verify` and the comparison with the next run.

## Why one copy for each mutant at a time

The Rust and Swift editions build every mutant into one program, each behind a switch a test run turns
on. A Blood function's type lists its effects, and reading a switch at run time is one, so a switch in a
pure function would change its type and every caller's. An edit for each mutant keeps the code as it is.
What makes that quick enough is Blood's compiler store, which compiles again only the definitions an
edit reaches.

## Where things are

There are three packages: `brand`, the name and all that carries it; `mutation`, the engine; and
`mutastic`, the command over it. The engine knows nothing of the command line.
[LIBRARY.md](LIBRARY.md) says how to build on it, and how to give it another name.

- `brand/brand.blood`: the name, the command, the files' names, the addresses, the report's mark.
- `mutation/find.blood`: the mutants of a file, from Blood's own parser. `model.blood`: their types.
- `mutation/arid.blood`, `equal.blood`: which mutants are skipped, as not worth a test or as
  equivalent. `last.blood`, `trust.blood`: a run against the last, and tests that can't be trusted.
- `mutation/unmutated.blood`: the code a run says it left, such as constants, and why.
- `mutation/project.blood`: the package, its workspace, and the copies a run is made in.
- `mutastic/locate.blood`: the package a wrong directory likely meant. `typed.blood`: what a command line
  asks of a run.
- `mutation/run.blood`: what each test reaches, then a run of each mutant.
- `mutation/words.blood`, `suggest.blood`, `cards.blood`: what is said of a missed mutant.
- `mutation/person.blood`: a run as a person reads it, its four formats, colour and links.
- `mutation/untrusted.blood`: the project's text as it's shown: escaped, cut and fenced.
- `mutation/hints.blood`: what to run next, after a run.
- `mutation/shares.blood`: a run split with `--shard`, and put back with `--from-shards`.
- `mutation/times.blood`: what the tests take at each mutant, for `mutants --estimate`.
- `mutation/runtimes.blood`: how long the last full run and its tests took. `checkup.blood`: what
  `doctor` can find, and how it's said to a person and an agent.
- `mutation/report.blood`, `page.blood`: `mutation.json` and `mutation.html`.
- `mutastic/line.blood`, `commands.blood`: the command line, and each command. `help.blood`: what
  `--help` says. `environment.blood`: the variables it reads.
- `mutation/progress.blood`: what a run says on stderr as it goes, and the live block.
- `mutation/events.blood`: `--format=jsonl`, an event a line, in the editions' shared schema.
- `mutastic/doctor.blood`: each of `doctor`'s checks, from files alone.
- `mutastic/gate.blood`: a coding agent's task, held to the lines it changed.
- `mutastic/init.blood`: the notes `init --agents` gives, the same words as every edition's.
- `mutation/config.blood`: `mutastic.yaml`. `callrules.blood`: the rules files it lists. `build.blood`: what
  `blood` is given, after `--` or from the file. `ci.blood`: SARIF, and what GitHub Actions is told.
- `mutation/decisions.blood`: `.mutastic/`, the ignores, proposals and baseline.
- `vendor/syntax`: Blood's parser, copied, with its `priv` fields made `pub`. Don't edit it
  otherwise: copy a newer one.
- `samples/expected`: what each command says. `sh scripts/samples.sh --update` writes it again;
  review the change as code.
- `mutastic/golden_tests.blood`, `stories_tests.blood` and `tables_tests.blood`: whole reports and
  events from a made-up run; whole commands, run in memory on the toy `blood` and `git` of
  `toy_tests.blood`; and what each reader answers, a line an answer. After a change to what's
  said, `sh scripts/golden.sh` writes the expected texts again; review those too.
- `mutastic/commands_tests.blood`: commands on a project kept in memory.
- `contract/`: this edition's part of the editions' shared contract, not yet in mutastic, whose
  repository is public. `contract/propose.mjs` puts it in a checkout of mutastic to check it there.
