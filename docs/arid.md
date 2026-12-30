# Arid rules

An arid mutant changes code a test could check but shouldn't have to, such as a log line. mutastic
skips it: it has no result, and it isn't in the score. `mutastic mutants` lists each with its
reason, and `mutastic explain <id>` says which rule skipped it. The ids are the ones every edition
uses.

## `mutastic:debug-representations`

An `impl std.Hash`. A `std.Show` stays counted: its text is for people, and `"$x"` writes it.

```blood
impl std.Hash for Order { fn hash(v: Order) -> u64 { v.id * 31 } }
```

- arid: `Hash.hash` may give any value consistent with `Eq`

## `mutastic:output`

Code that only writes output: a log line, or text printed to the console, and a value worked out for
nothing else.

```blood
std.Log.info("saved $id")
```

- `arid: only writes output`
- `arid: only feeds a log line`
- `arid: only decides whether output is written`
- `arid: only calls <call> (<reason>)`
- `arid: only calls a function that only writes output`
- `arid: only feeds a function that only writes output`

## `mutastic:messages`

The text of an error's message.

```blood
if id == 0 { fail Refused { why: "no such order" } }
```

- `arid: only an error's message`

## `mutastic:capacity`

The room a collection or a buffer starts with or makes.

```blood
let names = Vec.with_capacity<str>(id * 2)
```

- `arid: only sizes a collection's first allocation`

## `mutastic:wait-times`

How long a sleep waits, where the time goes only into the sleep. A timeout's, a deadline's or a
backoff's stays counted.

```blood
std.sys.Clock.sleep(std.time.Duration.from_millis(id * 100))
```

- `arid: only sets how long to wait`

## `mutastic:waits`

A sleep removed: `std.sys.Clock.sleep`.

```blood
std.sys.Clock.sleep(pause)
```

- `arid: only waits`

A function of the package's own only writes output when it returns nothing, can't fail, and each
statement in it writes output, works out a value for it with no side effect, is an `if` around only
those, or calls another function like it. Every function of its name has to be like that, and a call
is skipped only when working its values out has no side effect. What `mutastic.yaml`'s `output:`
names counts as output too.

`std.sys.Stdio.write_out` isn't output in this sense. It's how a program gives its result, and a
test can read that with a `Stdio` of its own, so its mutants run.

## Running them anyway

`MUTASTIC_ARID=audit` runs the skipped mutants beside the others, out of the score, and adds an
`Arid audit` row. When a test's own assertion catches one, the rule may be hiding something the
project promises, so the row gives the rule to add. A `mutate:` rule in `mutastic.yaml` brings a
rule's mutants back for some code:

```yaml
rules:
  - mutate: shop.Order.hash
    arid: [mutastic:debug-representations]
    reason: the hash is written to disk
```

## The other editions' rules

Some rules have nothing to skip in Blood:

- `mutastic:trivial-accessors`: a Blood struct's fields are read directly, with no getters.
- `mutastic:failed-asserts`: an `assert` has no `throw` of its own, and mutastic never changes one.
- `mutastic:null-checks`: there's no null and no `unwrap()`. `x?` hands the failure to the caller,
  which a test can see.
- `mutastic:c-results`: a C call fails with `std.os.Errno`, or its result is checked with an
  `assert`, which mutastic never changes.
- `mutastic:array-sizes`: `Vec.filled(n, x)` makes `n` values, so its size is part of the result.
- `mutastic:split-limits`: `split` takes no limit.
- `mutastic:thread-names`, `mutastic:thread-priorities`, `mutastic:keep-alive`,
  `mutastic:stack-sizes` and `mutastic:gatherer-sizes`: a task has no name, priority or stack size to
  set, and the pool under it is Blood's own. `max_concurrency` limits how much runs at once, which a
  program may rely on, so it stays counted.
