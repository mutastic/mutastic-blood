# Changes

What changes from one release of mutastic for Blood to the next, written as changes land. The newest
come first.

## Unreleased

What the next release will say waits in [`changes/`](changes/), one file for each entry, until that
release gathers it here.

## 0.1.0 (2026-12-30)

The first release. Blood is pre-alpha, and so is this: it works with Blood 0.0.26, on Linux on x86-64 and
macOS on Apple silicon.

### Additions

- **mutastic for Blood, written in Blood.** It mutates a Blood package, or a member of a workspace,
  and runs the tests that reach each change, with the other editions' commands, formats, reports,
  mutant ids, `mutastic.yaml`, baseline, ignores and gate. It has 47 operators and takes your own from
  rules files. [What it doesn't do](README.md#what-it-doesnt-do) lists what the other editions have
  and this one doesn't.
