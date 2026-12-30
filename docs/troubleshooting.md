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

## It takes too long

Run only the lines you changed, with `--since`. `mutastic mutants --estimate` says what each set of
operators would take, and `--shard` splits a run across machines.

## It stops with a message from Blood

A fault in mutastic itself ends it with Blood's own message. Please
[report it](https://github.com/mutastic/mutastic-blood/issues), with the version of each.
