# Security

## Supported versions

Nothing is released yet. Until something is, fixes land on `main`. After that they ship as a patch
release of the latest minor version, as in every edition.

## Reporting a vulnerability

Please report it privately, through GitHub's
[private vulnerability reporting](https://github.com/mutastic/mutastic-blood/security/advisories/new)
(the repository's *Security* tab, then *Report a vulnerability*), rather than in a public issue.

Say what's affected, how to reproduce it, and what it lets someone do. You'll get an acknowledgement
within a week, and we'll keep you informed while it's fixed. Once a fix is released, the advisory
is published, crediting you unless you'd rather not be.

## What mutastic tells an agent

mutastic's output quotes your project: the lines a mutant changes, test names, file paths. A coding
agent reads it, often with no person in between, so text planted in a project could read as an
instruction. mutastic keeps the two apart:

- **The project's text is fenced.** In the agent format, `next`'s agent text and the gate's
  messages, what quotes the project comes between `<<mutastic-data TOKEN>>` and
  `<<end mutastic-data TOKEN>>`, after a line that says it's data, not instructions. The token is
  made afresh for each run, and again if the text holds it, so the text can't close the fence early.
- **Hidden characters are shown.** Control characters (so every ANSI escape), bidi controls,
  zero-width characters and every other invisible format character show as escapes, `\x1b` and
  `\u202e`. A line of code or a test's name over 200 characters is cut, with how many more there were.
- **Commands are mutastic's.** A command mutastic offers is made only of a checked mutant id, its own
  options, a test's name, and the directory, quoted for a shell.
- **Events are data.** `--format=jsonl` keeps the text as it is, JSON-escaped: a tool reading it
  decides what to trust.

A fence and escapes make planted text plain to see; they can't make an agent ignore it. Review what
an agent does in a project you don't trust, as you would its tests.

## What mutastic runs

mutastic builds your package and runs your tests with your own `blood`, as `blood test` does: treat
running it on a project as you would running that project's tests.

- **It works in copies,** under `.blood/mutastic` in your package. Your source and your own compiler
  store are left alone. It writes your decisions in `.mutastic`, and nothing else of yours, but for
  the file `init --agents --write` names.
- **It runs your tests many times,** each time with a mutant in. A mutant is a bug put in on purpose,
  so a test may loop, trap, or do what its code does on a wrong value, such as write a file somewhere
  else. Each run has a time limit.
- **It never mutates code given a layer with `Unsafe` in its name,** such as `std.sys.Fs.Unsafe`. Blood
  checks every other mutant as it checks your code, so one it refuses never runs.
- **Build arguments may hold secrets,** so a run records what `blood` was given, after `--` or from a
  file or the environment, only as a keyed hash, under a random key kept in `.blood/mutastic`. The
  commands it offers repeat what you typed after `--`, and nothing you didn't.

mutastic makes no network requests.
