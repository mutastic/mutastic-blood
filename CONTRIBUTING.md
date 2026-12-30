# Contributing to mutastic for Blood

Thanks for helping. Bug reports, ideas and pull requests are all welcome.

## Reporting a bug or asking for something

Open an [issue](https://github.com/mutastic/mutastic-blood/issues/new/choose). For a bug, the form asks
for what helps most: `mutastic --version`, `blood --version`, the command and what it printed. A small
package that shows the problem is best of all.

For a security problem, don't open an issue: see [SECURITY.md](SECURITY.md).

Everyone taking part in issues, pull requests and discussions agrees to the
[Code of Conduct](CODE_OF_CONDUCT.md). To report a breach of it, see its
[Enforcement](CODE_OF_CONDUCT.md#enforcement) section.

## Setting up

You need Linux on x86-64 or macOS on Apple silicon, [just](https://just.systems) 1.59.0 or later, and
Blood 0.0.26, which `just blood` downloads into `.tools` and checks against its hash.

```sh
git clone https://github.com/mutastic/mutastic-blood.git
cd mutastic-blood
just setup
just blood
export PATH="$PWD/.tools:$PATH"
just check
```

`just setup` turns on the commit message hook, once per clone. `just check` runs everything a pull request
needs to pass, as CI does: the types, every lint of our own code as an error, the tests, and each command
on `samples/pricing`. It takes a few minutes.

[ARCHITECTURE.md](ARCHITECTURE.md) explains how a run works and what each file holds.

## Commands

The everyday jobs are recipes in the [justfile](justfile), a word each, meaning the same as in the other
editions: `just --list` shows them. Each is one line over `blood` or a script.

```sh
just build                                       # dist/mutastic
just test                                        # the tests, then each command on the sample
dist/mutastic run samples/pricing                # mutastic, built from here
sh scripts/golden.sh                             # write the texts the tests expect again
just build && sh scripts/samples.sh --update     # write samples/expected again
```

## Making a change

- **Follow [AGENTS.md](AGENTS.md).** It's the conventions the code is held to.
- **Tests:** a change in behaviour comes with a test that fails without it.
- **What mutastic says** is kept whole in the tests and in `samples/expected`. After changing it, write
  both again with the scripts above, and read the diff as code.
- **Docs:** a change someone using mutastic would notice updates the README or a page in `docs/`. A block
  of output in the README follows a marker naming its file in `samples/expected`, and holds that
  file's lines, and so in `docs/`. `just docs --write` writes the command reference and the coloured
  outputs there again, from the command itself; it needs `node`.
- **The changelog:** such a change gets an entry too, a file of its own in `changes/<section>/`
  ([changes/README.md](changes/README.md)). Don't edit `CHANGELOG.md`: a release gathers the files.
- **A mutant's id never changes** while its function's code doesn't.
- **Other tools:** don't read the source of other mutation-testing or property-based testing tools,
  Blood's `pkg/verify` included. Their documentation is fine. mutastic's output never names them.

## Keeping the editions level

Every edition is held to one contract, `mutastic.contract/v1`, kept in the Java repository at
[`docs/public/contract/v1.json`](https://github.com/mutastic/mutastic/blob/main/docs/public/contract/v1.json):
the command line, error and exit codes, the summary's rows, the agent format's lines, the events' and
`mutation.json`'s keys, and each way an edition differs, with the reason. [Keeping the editions
level](https://github.com/mutastic/mutastic/blob/main/CONTRIBUTING.md#keeping-the-editions-level) there
says how it works.

This edition's part isn't in it yet. It waits in [`contract/blood.json`](contract/blood.json): what the
contract's words mean for Blood, and the differences only Blood has. To check it, put it in a checkout
of mutastic:

```sh
node contract/propose.mjs ../mutastic
cd ../mutastic
node docs/scripts/contract.mjs check
node docs/scripts/docs-check.mjs blood --repo ../mutastic-blood --contract docs/public/contract/v1.json
```

A difference from the other editions is closed, or written there with what stops it.

## The corpus

The other editions run every night on a corpus of real projects. This one has none yet: few Blood
packages exist to pin. Until it does, run a change to what's mutated or how it's run on one of Blood's own
packages, such as `pkg/semver`, in a copy, and say in the pull request what it found.

## Pull requests

- One change per pull request, with a description of what it changes and why. The template asks.
- CI must pass on Linux. The macOS checks run when a pull request changes how Blood is fetched there, and
  by hand otherwise: `gh workflow run macos.yml --ref <branch>`.
- A pull request is squash-merged. GitHub writes its title and " (#<number>)" as the subject on `main`,
  so the title follows the rules below. Merge with `.githooks/merge-pr <number> <body file> --wait`,
  which checks the whole message first.

## Commit messages

[Conventional Commits](https://www.conventionalcommits.org) and 42/72: a `type(scope): subject` of at most
42 characters, a blank line, then a body wrapped at 72 that explains why: what was wrong or missing, and
what the change does about it.

- **Subject:** imperative, "add", not "adds" or "added", in lower case, with no full stop.
- **Type:** `feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `build`, `ci`, `chore` or `revert`. A
  breaking change adds `!` before the colon.
- **Long lines:** URLs, indented or fenced code, and trailers may run past 72.

`.githooks/commit-msg` checks each message as you commit, and CI checks each new commit and the title.

## Licence

mutastic for Blood is under the [Apache License 2.0](LICENSE) or the [MIT License](LICENSE-MIT), at the
user's choice. Contributions are accepted under the same terms: by opening a pull request, you agree yours
is offered under both.
