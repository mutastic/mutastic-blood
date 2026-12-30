# Changes

What changes from one release of mutastic for Blood to the next, written as changes land. The newest
come first.

## Unreleased

What the next release will say waits in [`changes/`](changes/), one file for each entry, until that
release gathers it here.

## 0.1.1 (2026-12-30)

It says what the other editions say, where 0.1.0's words and summary differed. It works with Blood 0.0.26,
on Linux on x86-64 and macOS on Apple silicon.

### Card changes

- **A card with several mutants has a test for each.** Where one test wouldn't catch them all, each
  mutant's help is followed by its own test, and the commands take every id at once:
  `mutastic verify m1,m2 dir`. A card also links to its operator's page.

### Additions

- **Code no test reaches gets a first assertion.** The list of functions no test reaches ends with one
  to try, and the agent format now lists those functions too, with what to start from.

### Fixes

- **The HTML report colours Blood code.** Sources and tests in `mutation.html` showed as plain text.
  Comments, strings with `${…}` in them, attributes, numbers and keywords are coloured now, as the
  other editions colour theirs.
- **A run says what the other editions say.** The summary has `Start at`, the lines `--since` compared,
  and how long looking for tests and writing the reports took. A mistyped option value comes back as the
  whole command corrected, and a test that fails without any mutant comes with the command that runs it
  alone.

## 0.1.0 (2026-12-30)

The first release. Blood is pre-alpha, and so is this: it works with Blood 0.0.26, on Linux on x86-64 and
macOS on Apple silicon.

### Additions

- **mutastic for Blood, written in Blood.** It mutates a Blood package, or a member of a workspace,
  and runs the tests that reach each change, with the other editions' commands, formats, reports,
  mutant ids, `mutastic.yaml`, baseline, ignores and gate. It has 47 operators and takes your own from
  rules files. [What it doesn't do](README.md#what-it-doesnt-do) lists what the other editions have
  and this one doesn't.
