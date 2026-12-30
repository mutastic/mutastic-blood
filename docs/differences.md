# Differences from the other editions

The commands, options, formats, mutant ids and exit codes are the Java, Rust and Swift editions',
held to their shared contract. These are the places you'd notice a difference.

- **Installing:** a download for now. `install.sh`'s `mutastic` doesn't fetch this edition yet.
- **Blood's version:** each release works with one release of Blood.
- **Plugins:** `plugins:` takes [rules files](operators.md#your-own-operators), and no compiled
  plugins, so `filters:` is an error.
- **Constants:** the values of constants and of fields' defaults aren't mutated, as they're in no
  function whose tests a run could know. A run says how many mutants they'd have had.
- **Progress:** pressing `t`, or `kill -USR1`, doesn't list what each worker runs. The live block on a
  terminal shows it already.
- **Operators:** a few of the other editions' change something Blood doesn't have.
  [Operators](operators.md#parity-with-the-other-editions) lists them.
