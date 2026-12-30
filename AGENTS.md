# Working on mutastic for Blood

The Blood edition of mutastic, a mutation-testing tool, written in Blood. The
[README](README.md) says what it does. What every edition must do is in the shared contract,
`docs/public/contract/v1.json` in mutastic/mutastic.

```sh
just setup     # once per clone: the commit message hook
just check     # what CI runs: the types, the lints, the tests, the commands on the sample
just test      # the edition's tests, then each command on samples/pricing
```

[ARCHITECTURE.md](ARCHITECTURE.md) says how a run works and what each file holds.
[CONTRIBUTING.md](CONTRIBUTING.md) has what a pull request needs.

## Conventions

1. Any lint in `brand/`, `mutation/`, `mutastic/` or `samples/library/` fails the build.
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
9. Text from the project is shown through `safe` and `cut` (`untrusted.blood`), and fenced for an agent.
   Events keep it as it is.
10. Text that names the tool, its command, its files or its site takes the name from `brand/`:
    `scripts/renamed.sh` fails on any that has mutastic's written in it.
11. A change someone using mutastic would notice is an entry in [`changes/`](changes/README.md), never
    an edit to CHANGELOG.md.
