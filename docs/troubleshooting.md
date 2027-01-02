# Troubleshooting

When a run stops, it says why, and the command to run next where there is one.

## 1: a mutant is still missed

The score is below the threshold, or a mutant `verify` names is still missed. `mutastic explain ID`
says why no test catches it, and `mutastic next` picks where to start.

## 2: mutastic couldn't run

The message says what it needed. An id that isn't a mutant of the package usually means the code on
that line has changed since:

<!-- output: errors/unknown-id -->
```text
mutastic: m70d30f18 isn't a mutant of pricing. There's one called m70d30f81.
  mutastic verify m70d30f81 samples/pricing
```

In a workspace, name a member's directory: the workspace's root isn't a package.

A package that compiles with your `blood` and not under mutastic may need the one release of Blood
this version works with: see [Install](install.md).

## 3: the tests fail without any mutant

A test that fails with no mutant in would seem to catch every one it reaches, so the run stops and
names it. Fix it, or leave it out with `--exclude-tests`, or with a reason in `mutastic.yaml`'s
`exclude-tests:`.

## Ask mutastic doctor

When you don't know where to start, `mutastic doctor` looks at how a project is set up and at what
its last run said of its tests, and says what to fix, with the command that does it. This is the
pricing sample after a run held to a threshold above its score:

```sh
mutastic doctor samples/pricing
```

<!-- output: troubleshooting/doctor -->
```text
 ! Your tests run this code but miss 1 of the 11 changes made to it  weak-tests
     pricing.blood     1 of   11 missed  ━━━━━━━━━━━━━━━━━━━━━━──
     fix  mutastic next samples/pricing   the one most worth a test, and the test to write

      From  the run on 2 January, today
    Doctor   PASS  1 to improve · 10 fine
```

It only reads files. It builds nothing, runs no test and changes nothing, so it's quick and safe to
run anywhere. What it can find, by the name each finding ends its first line with:

| Check | What it finds |
|---|---|
| `config-unreadable` | `mutastic.yaml` has a mistake, so every run stops |
| `records-unreadable` | The ignores or proposals in `.mutastic` have a mistake, so every run stops |
| `no-run` | There's no full run on record, so nothing is known of the tests |
| `weak-tests` | Tests run the code and don't notice it change: coverage is high and the score isn't |
| `untested-code` | No test reaches the code at all, and which functions to test first |
| `slow-tests` | A few tests take most of the tests' time: see [A few slow tests](#a-few-slow-tests) |
| `long-run` | A full run takes ten minutes or more: see [A full run that takes too long](#a-full-run-that-takes-too-long) |
| `baseline-caught` | The baseline lists misses your tests catch now, so losing those tests wouldn't count as new |
| `proposals-waiting` | An agent proposed an ignore, and a person has to accept or withdraw it |
| `agent-notes-old` | The notes `mutastic init --agents` wrote are an older version's |
| `agent-notes-unread` | The notes are in `AGENTS.md`, and `CLAUDE.md` doesn't read it |

The first two are broken, and doctor exits with 1 for them. The rest are to improve: doctor says
them and exits with 0, so its advice never fails a build. `weak-tests` and `untested-code` show only
when the last run is below its threshold, as a run that reaches it is as good as you asked for.

A run points you here when doctor can say more than it does: after ten minutes or more with no
quicker run to offer, and when no mutant was missed but the score is low, as no test reaches some of
the code.

A check that doesn't suit a project can be [skipped, with a
reason](running.md#skipping-a-doctor-check).

### A few slow tests

mutastic tries each mutant against the tests that reach it, so you pay for a slow test again and
again. `slow-tests` names the tests that take a second or more, and ten times as long as most of the
others, when together they take half of the tests' time. It says nothing where all the
tests take under ten seconds between them, unless the whole run took ten minutes or more.

Even a few seconds add up. In a sample of 24 tests, four waited two and a half seconds each for a
server to start, and the run took 5 minutes 41 seconds. With a server that started at once, it took
52 seconds.

Make them faster if you can: look for a sleep, a server started for one test, or a large file read
each time. If a test has to be slow, leave it out of the runs you wait for, and keep it in the full
one:

```sh
mutastic run --since=origin/main --exclude-tests="shop.tests.a statement is whole"
```

A mutant that only that test catches then shows as missed, so go by the full run.

### A full run that takes too long

`long-run` shows when a full run takes ten minutes or more. On each pull request, run only the
mutants on changed lines, with `mutastic run --since=origin/main`, and give the full run a schedule:

| A full run takes | When to run it |
|---|---|
| Under ten minutes | On each merge to main |
| Ten minutes to an hour | Every night |
| Over an hour | Once a week or before a release, split across machines with `--shard` |

Keep the full run somewhere. A run of changed lines can't see that a change to a test stopped it
catching mutants elsewhere.

`mutastic mutants --estimate` says what each set of operators would take, before you run it.

## It stops with a message from Blood

A fault in mutastic itself ends it with Blood's own message. Please
[report it](https://github.com/mutastic/mutastic-blood/issues), with the version of each.
