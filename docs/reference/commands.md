# Commands

Written from `mutastic --help` by `scripts/docs.mjs`.

## run

Mutate the package and run its tests against each mutant. DIR is the package's directory, here unless given; in a workspace, a member's. The run passes when the score reaches the threshold, or with --fail-on-new when every mutant no test catches is in the baseline. A full run, one without --only or --at, writes report files, and offers the commands to work on each missed mutant. Its progress goes to stderr, so stdout holds only the result. --shard runs one share of the mutants, for splitting a run across CI jobs, and --from-shards puts the shares back together as the whole run.

```sh
mutastic run [DIR] [OPTIONS]
```

Exits 0 when the score reaches the threshold, 1 when it doesn't; with --fail-on-new, 0 when every mutant no test catches is in the baseline, and the score reaches any --threshold given, 1 when not; with --only or --at, 0 when each mutant named is caught or skipped, as verify judges it, and 1 while one is still missed or not covered.

| Option | What it does |
|---|---|
| `--threshold=N` | The score a run must reach to pass, a whole number from 0 to 100; 80 unless set. |
| `--fail-on-new` | Pass when every mutant no test catches is in .mutastic/baseline.yaml, and fail on one that isn't: the threshold isn't applied, unless --threshold is given too. |
| `--since[=REF]` | The fast way while you work: mutate only the lines changed since the merge-base of HEAD and REF, uncommitted and new files included; the default branch without one. With no mutant on those lines, nothing is built or run. |
| `--only=ID` | Run one mutant, or several split by commas, whatever --operators says. |
| `--at=PATH:LINE` | Only the mutants on a line of a source file, or with :FROM-TO on those lines; several split by commas. |
| `--workers=N` | How many mutants run side by side; half the cores, from 1 to 4, unless set. |
| `--confirm-catches` | Run each catching test again on its own, to confirm the catch. |
| `--kill-matrix` | Run every test that reaches a caught mutant, to name each that catches it, not only the first; slower. |
| `--shard=N/M` | Run only the Nth of M shares of the mutants, to split one run across machines; it keeps its results in shares/N-of-M in .blood/mutastic. |
| `--from-shards=DIR` | Run no mutants: put together the results every share of a split run kept, found anywhere in DIR, as the whole run. |
| `--force-coverage` | Build and run every test even when no mutant is there to run, to check or time the suite. |
| `--no-suggestions` | Don't look for a test that catches each missed mutant. |
| `--exclude-tests=TEST` | A test to leave out of the run, by its name as a run shows it, or a namespace of tests; several split by commas, or give it again for another. |
| `--operators=OPERATORS` | Which operators run: defaults, stronger, extended, all, or an operator's id or namespace, split by commas, with - in front to leave one out. |
| `--report=KIND[:PATH]` | A report a full run writes, in .blood/mutastic unless a path is given: json, html or sarif, several split by commas or given again, or none; json and html unless set. |
| `--format=FORMAT` | How the result is shown: full for a person, brief for the cards' heads, concise for a line each, grouped by function, agent for a coding agent, or jsonl for a tool, an event a line; full on a terminal and concise elsewhere unless set; doctor takes full, agent and jsonl. |
| `--each-mutant` | A card for every missed mutant, not one for the mutants of each line. |
| `--vocabulary=WORDS` | plain says caught and missed; classic says killed and survived. |
| `--color=WHEN` | Colour: auto, always or never; auto uses it on a terminal that wants it. |
| `--hyperlinks=WHEN` | File locations as links a terminal can open: auto, always or never; auto uses them on a terminal. |
| `--progress=STYLE` | Progress on stderr: auto, bar, counter or none; auto redraws it in place on a terminal, and gives a line every 30 s in logs, CI and agents' runs. |
| `--edition=NAME` | Which edition answers: blood, here. |

## verify

Run mutants' tests: it passes when they catch every one not skipped. How a fix is proved: each missed mutant offers it as "done when", and a card with several mutants names them all; the directory comes after them. An id names its mutant whatever options showed it, so verify needs no --operators to find one.

```sh
mutastic verify ID... [DIR]
```

Exits 0 when it catches each mutant named, or the mutant is skipped or crashed where a crash proves nothing; 1 while one is still missed or not covered.

| Option | What it does |
|---|---|
| `--workers=N` | How many mutants run side by side; half the cores, from 1 to 4, unless set. |
| `--confirm-catches` | Run each catching test again on its own, to confirm the catch. |
| `--exclude-tests=TEST` | A test to leave out of the run, by its name as a run shows it, or a namespace of tests; several split by commas, or give it again for another. |
| `--progress=STYLE` | Progress on stderr: auto, bar, counter or none; auto redraws it in place on a terminal, and gives a line every 30 s in logs, CI and agents' runs. |
| `--edition=NAME` | Which edition answers: blood, here. |

## explain

Everything known of one mutant, with its tests run. Its card when it's missed, or what became of it otherwise, then what the change is, its operator, how its id is made, where it is, and how the last run of every mutant went for it, from that run's mutation.json.

```sh
mutastic explain ID [DIR]
```

Exits 0 whatever the mutant's result: it explains, it doesn't judge.

| Option | What it does |
|---|---|
| `--workers=N` | How many mutants run side by side; half the cores, from 1 to 4, unless set. |
| `--confirm-catches` | Run each catching test again on its own, to confirm the catch. |
| `--no-suggestions` | Don't look for a test that catches each missed mutant. |
| `--exclude-tests=TEST` | A test to leave out of the run, by its name as a run shows it, or a namespace of tests; several split by commas, or give it again for another. |
| `--format=FORMAT` | How the result is shown: full for a person, brief for the cards' heads, concise for a line each, grouped by function, agent for a coding agent, or jsonl for a tool, an event a line; full on a terminal and concise elsewhere unless set; doctor takes full, agent and jsonl. |
| `--vocabulary=WORDS` | plain says caught and missed; classic says killed and survived. |
| `--color=WHEN` | Colour: auto, always or never; auto uses it on a terminal that wants it. |
| `--hyperlinks=WHEN` | File locations as links a terminal can open: auto, always or never; auto uses them on a terminal. |
| `--progress=STYLE` | Progress on stderr: auto, bar, counter or none; auto redraws it in place on a terminal, and gives a line every 30 s in logs, CI and agents' runs. |
| `--edition=NAME` | Which edition answers: blood, here. |

## ignore

Record a decision not to test one mutant. It goes in .mutastic/ignores.yaml in the package's directory with its line and the reason, to commit and review, and lapses when that line changes: the mutant runs again. --remove takes one back; ignore --prune takes away every one that has lapsed. --propose records it in .mutastic/proposals.yaml instead, for a person to accept with --accept: how a coding agent says a mutant isn't worth a test, since until then it still counts as missed. A proposal that a mutant is equivalent or unreachable says the one case where it differs, and why that can't happen. It runs no tests, and each step says how to undo it.

```sh
mutastic ignore ID [DIR] --reason=WHY
```

Exits 0 when the decision is recorded, proposed, accepted or removed; 1 when --accept names a mutant that isn't proposed, or --remove one that isn't ignored.

| Option | What it does |
|---|---|
| `--reason=WHY` | Why the mutant isn't worth a test: every ignore says. |
| `--as=KIND` | What sort of decision it is: equivalent, unreachable, telemetry, deprecated or accepted-risk. |
| `--remove` | Take the mutant's ignore, or its proposal, away, so it runs again. |
| `--propose` | Propose the ignore for a person to accept, rather than make it: a coding agent's way. |
| `--accept` | Accept a proposed ignore: it moves into the ignores, as proposed. |
| `--prune` | Take away every ignore whose line has changed; with baseline, every mutant the tests catch now. |
| `--edition=NAME` | Which edition answers: blood, here. |

## next

Show the missed mutant most worth a test first, and why. The missed mutants as a queue, one line's at a time, in the order a run ranks them: its card, why it's first, and the command that says when it's done. --top shows the first few, spread over the code. With a baseline, new misses come before the baseline's. A mutant proposed for ignoring isn't queued: it waits on a person. For an agent, one task, and to run next again after it.

```sh
mutastic next [DIR] [OPTIONS]
```

Exits 0 when nothing missed is left, or only mutants proposed for ignoring; 1 while something is queued.

| Option | What it does |
|---|---|
| `--since[=REF]` | The fast way while you work: mutate only the lines changed since the merge-base of HEAD and REF, uncommitted and new files included; the default branch without one. With no mutant on those lines, nothing is built or run. |
| `--workers=N` | How many mutants run side by side; half the cores, from 1 to 4, unless set. |
| `--confirm-catches` | Run each catching test again on its own, to confirm the catch. |
| `--no-suggestions` | Don't look for a test that catches each missed mutant. |
| `--exclude-tests=TEST` | A test to leave out of the run, by its name as a run shows it, or a namespace of tests; several split by commas, or give it again for another. |
| `--operators=OPERATORS` | Which operators run: defaults, stronger, extended, all, or an operator's id or namespace, split by commas, with - in front to leave one out. |
| `--format=FORMAT` | How the result is shown: full for a person, brief for the cards' heads, concise for a line each, grouped by function, agent for a coding agent, or jsonl for a tool, an event a line; full on a terminal and concise elsewhere unless set; doctor takes full, agent and jsonl. |
| `--vocabulary=WORDS` | plain says caught and missed; classic says killed and survived. |
| `--color=WHEN` | Colour: auto, always or never; auto uses it on a terminal that wants it. |
| `--hyperlinks=WHEN` | File locations as links a terminal can open: auto, always or never; auto uses them on a terminal. |
| `--progress=STYLE` | Progress on stderr: auto, bar, counter or none; auto redraws it in place on a terminal, and gives a line every 30 s in logs, CI and agents' runs. |
| `--top=N` | How many of the queue next shows, at most one a function and two a file; 1 unless set, at most 25. |
| `--edition=NAME` | Which edition answers: blood, here. |

## baseline

Record every mutant missed now, so later misses are told from them. Runs the mutants and writes each one missed or not covered, by id, to .mutastic/baseline.yaml in the package's directory, to commit. From then on a miss that isn't in it is new: gate holds only new misses, next offers them first, and run --fail-on-new fails only on them. It's never rewritten to take in new misses: --prune runs the mutants and drops the baseline's that are caught now.

```sh
mutastic baseline [DIR]
```

Exits 0 when the baseline is written or pruned; 1 when there's one already and --prune isn't given, or --prune is given and there's none.

| Option | What it does |
|---|---|
| `--workers=N` | How many mutants run side by side; half the cores, from 1 to 4, unless set. |
| `--confirm-catches` | Run each catching test again on its own, to confirm the catch. |
| `--from-shards=DIR` | Run no mutants: put together the results every share of a split run kept, found anywhere in DIR, as the whole run. |
| `--exclude-tests=TEST` | A test to leave out of the run, by its name as a run shows it, or a namespace of tests; several split by commas, or give it again for another. |
| `--operators=OPERATORS` | Which operators run: defaults, stronger, extended, all, or an operator's id or namespace, split by commas, with - in front to leave one out. |
| `--progress=STYLE` | Progress on stderr: auto, bar, counter or none; auto redraws it in place on a terminal, and gives a line every 30 s in logs, CI and agents' runs. |
| `--prune` | Take away every ignore whose line has changed; with baseline, every mutant the tests catch now. |
| `--edition=NAME` | Which edition answers: blood, here. |

## gate open

Start gating a coding agent's task: keep where it starts. Keeps the commit the task starts from, its ignores, and the tests it has, in .blood/mutastic, so gate check can say whether the task is done. With --hook, once for each of the agent's sessions; at a later prompt, it takes in the ignores made since the agent stopped.

```sh
mutastic gate open [DIR]
```

Exits 0 once it has kept where the task starts; 2 outside a git repository with a commit.

| Option | What it does |
|---|---|
| `--operators=OPERATORS` | Which operators run: defaults, stronger, extended, all, or an operator's id or namespace, split by commas, with - in front to leave one out. |
| `--hook=AGENT` | Answer as a coding agent's hook does, reading its input on stdin: claude. |
| `--edition=NAME` | Which edition answers: blood, here. |

## gate check

Say whether a gated task is done: its changed lines' mutants caught, and no test taken away. Runs the tests and the mutants on the lines changed since gate open: the tests run even with no mutant on those lines, and only a task that changed nothing skips them. The task is done when the tests pass, each mutant is caught or proposed for a person to ignore, no ignore was made by the task, and no test was taken away or skipped; until then it says what's left, as the agent format does. With --hook it answers as the agent's hook, and lets the agent stop, saying what's left, when it changed nothing since it was sent back, or after --tries.

```sh
mutastic gate check [DIR]
```

Exits 0 when the task is done, 1 when it isn't, 2 when no task is open. With --hook, 0 either way: the answer is what it prints, a block or a message, as the agent's hooks read it, and with nothing open the agent may stop.

| Option | What it does |
|---|---|
| `--operators=OPERATORS` | Which operators run: defaults, stronger, extended, all, or an operator's id or namespace, split by commas, with - in front to leave one out. |
| `--hook=AGENT` | Answer as a coding agent's hook does, reading its input on stdin: claude. |
| `--tries=N` | How many times a hooked check sends the agent back before it's over to a person; 3 unless set. |
| `--edition=NAME` | Which edition answers: blood, here. |

## gate close

Stop gating a task: forget where it started. The next gate open starts a new task.

```sh
mutastic gate close [DIR]
```

Exits 0 whether a task was open or not: it says which, or with --hook says nothing.

| Option | What it does |
|---|---|
| `--hook=AGENT` | Answer as a coding agent's hook does, reading its input on stdin: claude. |
| `--edition=NAME` | Which edition answers: blood, here. |

## mutants

List the mutants, without building or running anything. One line each: its id, place, operator, the change, and the function it's in. The last lines count what was left out. With --operators, it shows what those would add before a run. With --operators and a recorded run, the line before the count estimates what the set adds to the tests' time; --estimate measures the tests first.

```sh
mutastic mutants [DIR]
```

Exits 0 once they're listed.

| Option | What it does |
|---|---|
| `--at=PATH:LINE` | Only the mutants on a line of a source file, or with :FROM-TO on those lines; several split by commas. |
| `--operators=OPERATORS` | Which operators run: defaults, stronger, extended, all, or an operator's id or namespace, split by commas, with - in front to leave one out. |
| `--estimate` | Run every test once, with no mutant in, and estimate what each set of operators would take. |
| `--edition=NAME` | Which edition answers: blood, here. |

## init

Print notes for a coding agent's AGENTS.md or CLAUDE.md, and write them with --write. The notes say how to check only the lines changed, close a miss, look into one and set up CI, for the instructions an agent always loads: AGENTS.md, which most agents read, or CLAUDE.md, Claude Code's. They're printed on stdout and nothing else, so >> AGENTS.md works. --write puts them in DIR's AGENTS.md, or --write=FILE in that file, in place of an older version's where there is one, else at its end. Their first line names the version that wrote them, so a later init tells a stale copy.

```sh
mutastic init --agents [DIR]
```

Exits 0 once the notes are printed, written, or found there already.

| Option | What it does |
|---|---|
| `--agents` | The notes for a coding agent's instructions. |
| `--write[=FILE]` | Write the notes in DIR's AGENTS.md, or in FILE there, in place of an older version's. |
| `--edition=NAME` | Which edition answers: blood, here. |

## doctor

Say what's wrong with a project's setup and tests, and what fixes each. Reads mutastic.yaml, what's in .mutastic, a coding agent's notes and the last full run on record. It builds nothing, runs no test and changes nothing. What's broken stops mutastic doing what the project asks; what's to improve works, and could work better: tests that run code and don't check it, code no test reaches, a baseline to prune. Each has a name, and doctor: in mutastic.yaml skips one by it, with a reason.

```sh
mutastic doctor [DIR]
```

Exits 0 when nothing is broken, whatever there is to improve; 1 when something is.

| Option | What it does |
|---|---|
| `--format=FORMAT` | How the result is shown: full for a person, brief for the cards' heads, concise for a line each, grouped by function, agent for a coding agent, or jsonl for a tool, an event a line; full on a terminal and concise elsewhere unless set; doctor takes full, agent and jsonl. |
| `--color=WHEN` | Colour: auto, always or never; auto uses it on a terminal that wants it. |
| `--edition=NAME` | Which edition answers: blood, here. |

## Environment

| Variable | What it does |
|---|---|
| `MUTASTIC_FORMAT` | The format when --format isn't given. |
| `MUTASTIC_AGENT=1` | The agent format, for coding agents; 0 for neither it nor an agent's progress. |
| `MUTASTIC_BUILD_ARGS` | What blood is given when it builds and tests, when nothing is typed after --. |
| `MUTASTIC_VOCABULARY` | plain or classic, when --vocabulary isn't given. |
| `MUTASTIC_PILLS` | Labels: square (the default), rounded (for a Nerd Font) or off. |
| `MUTASTIC_ARID=audit` | Run the mutants the arid filters skip, and say what happened. |
| `MUTASTIC_GITHUB=off` | No GitHub Actions annotations or job summary. |
| `MUTASTIC_GATE_BUDGET` | Seconds a hooked gate check may take; 600 unless set. |
| `NO_COLOR` | No colour. |
| `FORCE_COLOR` | Colour even off a terminal. |
| `TERM=dumb` | No colour, unless FORCE_COLOR is set, and progress as lines. |
| `MUTASTIC_PROGRESS` | auto, bar, counter or none, when --progress isn't given. |
| `MUTASTIC_TERM_PROGRESS` | true or false: whether the terminal's tab shows the run's progress. |
| `MUTASTIC_HEARTBEAT` | Seconds a log may go without a progress line; 30 unless set. |
| `MUTASTIC_HINTS=0` | No hints of what to run next. |
| `CI` | Progress as lines, not redrawn in place. |
| `CLAUDECODE` | The agent format and progress as lines, for a coding agent; other agents' own variables do the same. |

## Exit codes

| Status | Means |
|---|---|
| `0` | The score reaches the threshold, or with --fail-on-new no miss is new; for verify, each mutant named is caught, skipped, or crashed where a crash proves nothing; for gate check, the task is done; for next, nothing missed is left but what's proposed for ignoring. |
| `1` | The score is below the threshold, or with --fail-on-new a miss is new; for verify, a mutant named is still missed or not covered; for gate check, the task isn't done; for ignore --accept or --remove, the mutant isn't proposed or ignored; for next, something is queued; for baseline, there's one already, or none to prune; for doctor, something is broken. |
| `2` | mutastic couldn't run: an unknown option, a word the command doesn't take, a directory with no package.blood, a workspace's root, a package that doesn't compile, an id that isn't a mutant of the package, shares --from-shards can't put together as one run, --fail-on-new with no baseline, or no task open for gate check. |
| `3` | The tests fail without any mutant: a test fails with no mutant in, so the run stops; or, for run and verify, a test that caught mutants fails on its own, with no mutant in. |
