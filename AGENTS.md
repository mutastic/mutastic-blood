# Working on mutastic for Blood

The Blood edition of mutastic, a mutation-testing tool, written in Blood. The
[README](README.md) says what it does. What every edition must do is in the shared contract,
`docs/public/contract/v1.json` in mutastic/mutastic.

```sh
just setup     # once per clone: the commit message hook
just check     # what CI runs: the types, the lints, the tests, the commands on the sample
just test      # the edition's tests, then each command on samples/pricing
```

## Where things are

- `mutastic/find.blood`: the mutants of a file, from Blood's own parser. `model.blood`: their types.
- `mutastic/arid.blood`, `equal.blood`: which mutants are skipped, as not worth a test or as
  equivalent. `last.blood`, `trust.blood`: a run against the last, and tests that can't be trusted.
- `mutastic/project.blood`: the package, its workspace, and the copies a run is made in.
- `mutastic/run.blood`: what each test reaches, then a run of each mutant.
- `mutastic/words.blood`, `suggest.blood`, `cards.blood`: what is said of a missed mutant.
- `mutastic/person.blood`: a run as a person reads it, its four formats, colour and links.
- `mutastic/shares.blood`: a run split with `--shard`, and put back with `--from-shards`.
- `mutastic/times.blood`: what the tests take at each mutant, for `mutants --estimate`.
- `mutastic/report.blood`, `page.blood`: `mutation.json` and `mutation.html`.
- `mutastic/line.blood`, `commands.blood`: the command line, and each command. `help.blood`: what
  `--help` says. `environment.blood`: the variables it reads.
- `mutastic/progress.blood`: what a run says on stderr as it goes, and the live block.
- `mutastic/events.blood`: `--format=jsonl`, an event a line, in the editions' shared schema.
- `mutastic/gate.blood`: a coding agent's task, held to the lines it changed.
- `mutastic/init.blood`: the notes `init --agents` gives, the same words as every edition's.
- `mutastic/config.blood`: `mutastic.yaml`. `callrules.blood`: the rules files it lists. `build.blood`: what
  `blood` is given, after `--` or from the file. `ci.blood`: SARIF, and what GitHub Actions is told.
- `mutastic/decisions.blood`: `.mutastic/`, the ignores, proposals and baseline.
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

## Conventions

1. Any lint in `mutastic/` fails the build.
2. Never write to the project under test, except `.blood/mutastic/` and `.mutastic/`, and the file
   `init --write` is given.
3. Never fail on a user's source: a file the parser refuses is named and left out.
4. When a run can't tell whether a mutant is caught, it isn't called caught.
5. The words, ids, exit codes and files are the contract's. A change to one starts there.
6. Commits follow Conventional Commits and 42/72. The body says why.
7. `blood` works on a whole workspace, and the paths it prints start at its root, whatever
   directory it's run from. A compiler store belongs to one directory: after copying or moving
   one, `blood load .` comes first.
8. Don't read the source of other mutation-testing or property-based testing tools, Blood's
   `pkg/verify` included. Its documentation is fine.
