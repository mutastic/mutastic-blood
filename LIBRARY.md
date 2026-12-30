# Building on the engine, or under another name

mutastic for Blood is three packages:

| Package | What it holds |
| --- | --- |
| `brand` | The name, and everything that carries it: one file of constants |
| `mutation` | The engine: the mutants, the run, the reports, and what's said of each miss |
| `mutastic` | The command: arguments, the environment, help, the gate for coding agents |

`mutation` never reads the command line, and `mutastic` is one program over it. Another program, or a
language's own tool, can be another.

> **Not settled.** The engine is pre-alpha as Blood is, and no release promises its functions stay as
> they are. Pin a commit.

## A tool of your own

[`samples/library`](samples/library/library.blood) is a whole one, and CI builds and runs it. At its
heart:

```blood
let run = mutation.run(mutation.Asked {
    project: mutation.project(dir)?
    operators: mutation.operators_of("defaults")?
    workers: 2
})?
```

What a tool needs, and what's meant to last:

| Name | What it is |
| --- | --- |
| `project`, `Project` | The package a directory is in, and its workspace |
| `read_config`, `Config` | The configuration file's settings, if there's one. `run` applies its rules itself; the operators, the tests to leave out and the build arguments are the caller's to pass on |
| `operators_of` | The operators a word such as `defaults` or `stronger` names |
| `Asked`, `run`, `Run` | What to run, the run, and all it found |
| `Result_`, `Status`, `Mutant`, `Function` | One mutant, where it is, and how it fared |
| `advise`, `Advice` | What to say of a missed one: a headline, the evidence, and the fix |
| `suggest`, `Suggestion` | A test that would catch it, where one can be worked out |
| `judge`, `Verdict` | Whether the run passes |
| `json_of`, `html_of`, `sarif_of` | The reports |
| `Failed` | Why it couldn't run, in words for a person |
| `Progress` | What it says as it goes: `Progress.Live` says nothing until `Progress.show` |

The rest is public only because `mutastic` and the tests use it.

A run writes only in the package's work directory, `.blood/mutastic`, and needs `blood` on the PATH. It
starts `blood` for each step and reads Blood with the parser in `vendor/syntax`. Within Blood's own
repository, both could be the compiler's own.

## Another name

Change `brand/brand.blood`, and nothing else: the name, the command as typed (`blood mutate`, say), the
variables' prefix, the files' names, the operators' namespace, the documentation's address, and the
report's mark, icon and colours.

`sh scripts/renamed.sh DIR` does it with a made-up name, runs the commands, and fails if anything they
say still has mutastic's. CI runs it too, so new text can't bring the name back.

What stays the same under any name:

- **Mutants' ids**, unless the change itself has the name in it.
- **File formats:** the events' schema, `mutastic.events/v1`, and the `mutastic` keys in
  `mutation.json`, SARIF and the events. Tools look for them, and they're never shown. The report
  page's script has the name in its comments.

The licences still apply: keep the one you take it under, and [NOTICE](NOTICE).
