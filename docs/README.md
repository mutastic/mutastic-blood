# mutastic for Blood

**Green on the outside, blood on the inside.**

> *"Of all that is written, I love only what a person hath written with his blood."*
> <br>Nietzsche, *[Thus Spake Zarathustra](https://standardebooks.org/ebooks/friedrich-nietzsche/thus-spake-zarathustra/thomas-common/text/chapter-7)*, "Reading and Writing", translated by Thomas Common

mutastic changes your code in small ways, such as `>=` to `>`, and runs your tests against each
change. A change no test notices is a gap: code your tests run but don't check. For each one,
mutastic shows the line, the change and the tests that ran it, says what a test would need to
check, and gives the command that proves the gap is closed.

This is the edition for [Blood](https://github.com/anomalyco/blood). It's written in Blood too.

> **Pre-alpha.** Blood is pre-alpha and changes from release to release, so expect this edition to
> change with it, and to break. Each release works with one release of Blood: 0.1.1 with Blood
> 0.0.26.

## Start here

- [Install](install.md): what you need, and how to check what you download.
- [Quickstart](getting-started.md): run it on a package, read the first card, write the test, and
  prove it.
- [Running on your project](running.md): changed lines, settings, coding agents and CI.

## Find out more

- [How the tests are run](concepts/test-runs.md): why each mutant is a copy, and how one run of the
  tests decides which of them each mutant needs.
- [Operators](operators.md): the 47 kinds of change, and how to add your own.
- [Skipped mutants](arid.md) and [equivalent ones](equivalence.md): what mutastic leaves out, and why.
- [Commands](reference/commands.md): each with every option it takes.
- [Troubleshooting](troubleshooting.md), with what `mutastic doctor` finds, and [differences from the other
  editions](differences.md).
