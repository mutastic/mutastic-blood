# Operators

An operator is a kind of change; each mutant is one operator applied at one place. mutastic for
Blood uses the other editions' ids wherever the meaning is the same, so a rule, a script or an
agent that names `mutastic/boundary` means one thing in every edition.

A run uses `defaults` unless `--operators` says otherwise. `--operators=stronger` adds the
`stronger` set to the defaults, `--operators=extended` adds both, and `all` is every operator. A
list of ids or namespaces split by commas picks exactly those, and one with `-` in front is left
out: `--operators=stronger,-mutastic/string-constant`. `mutastic mutants --operators=all` lists what
each would change in your package, without running anything.

`samples/operators` has a place for each, and `samples/expected/operators.txt` what they make of it.

## Conditions

| Operator | What it changes | Set |
|---|---|---|
| [`mutastic/boundary`](operators/conditions.md#boundary) | `<` and `<=`, `>` and `>=`; `lo..hi` and `lo..=hi` | defaults |
| [`mutastic/remove-conditional`](operators/conditions.md#remove-conditional) | a condition to always `true`, and to always `false` | defaults |
| [`mutastic/logical-connector`](operators/conditions.md#logical-connector) | `&&` and `\|\|` | defaults |
| [`mutastic/comparison`](operators/conditions.md#comparison) | a comparison to the one that differs on one side: `<` to `!=` | stronger |
| [`mutastic/other-comparison`](operators/conditions.md#other-comparison) | a comparison to the others; a condition to its opposite | stronger |
| [`mutastic/boolean-constant`](operators/conditions.md#boolean-constant) | `true` and `false` | stronger |

## Arithmetic

| Operator | What it changes | Set |
|---|---|---|
| [`mutastic/math`](operators/arithmetic.md#math) | `+` and `-`, `*` and `/`, and their `checked_`, `wrapping_` and `saturating_` methods | defaults |
| [`mutastic/arithmetic-replacement`](operators/arithmetic.md#arithmetic-replacement) | `+` to `*` | stronger |
| [`mutastic/other-arithmetic`](operators/arithmetic.md#other-arithmetic) | an arithmetic operator to each of the others | stronger |
| [`mutastic/keep-operand`](operators/arithmetic.md#keep-operand) | `a + b` to `a`, and to `b` | stronger |
| [`mutastic/remove-negation`](operators/arithmetic.md#remove-negation) | `-x` to `x` | stronger |
| [`mutastic/constant-value`](operators/arithmetic.md#constant-value) | a number to the ones next to it, `0`, `1` and `-1` | stronger |
| [`mutastic/bitwise`](operators/arithmetic.md#bitwise) | `&`, `\|` and `^`; `<<` and `>>` | stronger |
| [`library/unchecked-arithmetic`](operators/arithmetic.md#unchecked-arithmetic) | `checked_add(…)?` and `saturating_add` to a `wrapping_add` that nothing notices | stronger |
| [`library/plain-division`](operators/arithmetic.md#plain-division) | `div_floor` and `rem_floor` to `/` and `%`, which round towards zero | stronger |
| [`bigdecimal/remove-step`](operators/arithmetic.md#remove-step) | a decimal's rounding, left out | extended |

## Returns and errors

| Operator | What it changes | Set |
|---|---|---|
| [`mutastic/return-value`](operators/returns.md#return-value) | a returned value to another of its type: `0`, the other `bool`, `.None`, an empty one | defaults |
| [`mutastic/replace-body`](operators/returns.md#replace-body) | a function's whole body to one value, or to nothing | extended |
| [`mutastic/unwrap-try`](operators/returns.md#unwrap-try) | `f()?` to one that stops the program when `f` fails | defaults |
| [`mutastic/remove-throw`](operators/returns.md#remove-throw) | `fail …`, left out | extended |

## Calls and writes

| Operator | What it changes | Set |
|---|---|---|
| [`mutastic/remove-void-call`](operators/calls.md#remove-void-call) | a call made only for its effect, left out | defaults |
| [`mutastic/remove-discarded-call`](operators/calls.md#remove-discarded-call) | `let _ = f()`, left out | defaults |
| [`mutastic/remove-assignment`](operators/calls.md#remove-assignment) | an assignment, left out | defaults |
| [`mutastic/remove-field-write`](operators/calls.md#remove-field-write) | a write to a field, left out | stronger |
| [`mutastic/remove-struct-field`](operators/calls.md#remove-struct-field) | a field set beside `..other`, left out | stronger |
| [`mutastic/omit-call`](operators/calls.md#omit-call) | a call that gives back a changed value, to the value | stronger |

## Arguments

| Operator | What it changes | Set |
|---|---|---|
| [`mutastic/swap-arguments`](operators/arguments.md#swap-arguments) | a call's last two arguments, the other way round | stronger |
| [`mutastic/drop-vararg`](operators/arguments.md#drop-vararg) | the last value of a list, left out | extended |
| [`mutastic/null-parameter`](operators/arguments.md#null-parameter) | an optional parameter to `.None` | stronger |
| [`mutastic/default-parameter`](operators/arguments.md#default-parameter) | a parameter to `0`, `false` or an empty one | extended |

## Library functions

| Operator | What it changes | Set |
|---|---|---|
| [`library/swap-string`](operators/library.md#swap-string) | `starts_with` and `ends_with`, `trim_start` and `trim_end`, `lower` and `upper` | defaults |
| [`library/swap-math`](operators/library.md#swap-math) | `min` and `max`, `floor` and `ceil` | defaults |
| [`library/swap-index-of`](operators/library.md#swap-index-of) | `find` and `rfind`, `split_once` and `rsplit_once` | stronger |
| [`library/swap-ends`](operators/library.md#swap-ends) | `first` and `last`, `pop_front` and `pop_back` | stronger |
| [`library/reverse-ordering`](operators/library.md#reverse-ordering) | an ordering, turned round | stronger |
| [`mutastic/string-constant`](operators/library.md#string-constant) | a string to an empty one | stronger |
| [`mutastic/regex-constant`](operators/library.md#regex-constant) | a pattern to one that matches other text | extended |

## Collections

| Operator | What it changes | Set |
|---|---|---|
| [`stream/swap-match`](operators/iterators.md#swap-match) | `any` and `all` | defaults |
| [`stream/remove-stage`](operators/iterators.md#remove-stage) | `filter { … }`, left out | defaults |
| [`stream/remove-other-stage`](operators/iterators.md#remove-other-stage) | `map { … }`, left out where the type stays the same | extended |

## Options

| Operator | What it changes | Set |
|---|---|---|
| [`optional/swap-present`](operators/options.md#swap-present) | `is_some` and `is_none`, `is .Some(_)` and `is .None` | stronger |
| [`optional/empty`](operators/options.md#empty) | `.Some(x)` to `.None` | stronger |
| [`optional/always-default`](operators/options.md#always-default) | `o ?? d` to `d` | stronger |
| [`optional/no-default`](operators/options.md#no-default) | `o ?? d` to one that stops the program without a value | stronger |
| [`optional/remove-filter`](operators/options.md#remove-filter) | `o.filter { … }` to `o` | extended |

## Control flow

| Operator | What it changes | Set |
|---|---|---|
| [`mutastic/remove-switch-arm`](operators/control.md#remove-switch-arm) | a `match` arm stops matching, so its values go to a later arm | stronger |
| [`mutastic/swap-break`](operators/control.md#swap-break) | `break` and `continue` | extended |

In a set, `mutastic/return-value(extended)` turns on return value's wider forms: a type's default,
and an error the function fails with elsewhere. It isn't an operator of its own, and its mutants are
`mutastic/return-value`'s.

A change that gives the code another type is rejected by the compiler. mutastic checks for that
before it runs a test, skips the mutant as unviable and leaves it out of the score.

## Your own operators

A rules file adds operators on calls, as data, in the format every edition reads. List it under
`plugins:` in `mutastic.yaml`, by its path from that file:

```yaml
# rules/strings.yaml
- id: acme/remove-trim
  explanation: A trim is removed. A miss means no test's text has spaces around it.
  owners: str
  methods: trim, trim_start, trim_end
  rewrite: remove
  changed: `.{name}()` removed
  headline: no test passes {method} text with spaces for `.{name}()` to remove
  help: add a test whose input has spaces around it, and assert they're gone
```

| `rewrite:` | What it does |
|---|---|
| `remove` | `name.trim()` becomes `name` |
| `rename a->b, c->d` | the call has the other name; it needs no `methods:` |
| `keep argument` | `port.unwrap_or(8080)` becomes `8080` |
| `unchecked arithmetic` | `a.checked_add(b)?` and `a.saturating_add(b)` become `a.wrapping_add(b)` |
| `call name(TYPES) with A, B` | the call becomes one to `name`, with constants: `call take(u64) with 0` |

`tier:` puts it in a set, `defaults` unless it says `stronger` or `extended`. mutastic reads source
without types, so a call is matched by its name alone: `owners:` says what a rule is for, and isn't
checked. A change that doesn't fit doesn't compile, and is withdrawn. A function called by its path,
`std.text.trim(name)`, counts as a call on its first value.

`descriptors:` and `since:` are the JVM's, and `omit last argument` needs overloads, which Blood
doesn't have: each is an error.

## What stops a mutant

Blood has no call that opens an option or stops on an error by itself, so the mutants of
`mutastic/unwrap-try` and `optional/no-default` call `mutastic.trap()`, which stops the program.
mutastic adds it to its own copies of the package, in `mutastic_trap.blood`, and never to yours.

## Parity with the other editions

Every operator id of the Java, Rust and Swift editions is here with the same meaning, but these,
which change something Blood doesn't have:

| Operator | Edition | Why it isn't here |
|---|---|---|
| `mutastic/flip-increment` | Java | Blood has no `++`: `+= 1` is `mutastic/math`'s |
| `mutastic/drop-catch-type` | Java | a `catch` arm names one error |
| `library/omit-argument` | Java | Blood has no overloading, so no shorter call to become |
| `predicate/*` | Java | Blood has no predicates to combine: `&&` and `!` in a closure are `mutastic/logical-connector`'s and `mutastic/other-comparison`'s |
| `stream/swap-window`, `stream/swap-fold-scan` | Java | Blood has no gatherers |
| `swift/chain-nil` | Swift | Blood has no `a?.b` chain |
| `swift/try-nil` | Swift | Blood's `try` gives a `Result`, which has no `nil` to become |
| `swift/remove-guard` | Swift | a guard is a condition with a `return`, and `mutastic/remove-conditional` changes it |

Of the Java edition's plugin operators only `bigdecimal/remove-step` is here: the rest change
annotations, or classes Blood doesn't have.
