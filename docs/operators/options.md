# Options

Operators that change what the code does with an `Option`. They ask for a test with a value there, and one without.

| Operator | What it changes | Set |
|---|---|---|
| [`optional/swap-present`](#swap-present) | `is_some` and `is_none`, `is .Some(_)` and `is .None` | stronger |
| [`optional/empty`](#empty) | `.Some(x)` to `.None` | stronger |
| [`optional/always-default`](#always-default) | `o ?? d` to `d` | stronger |
| [`optional/no-default`](#no-default) | `o ?? d` to one that stops the program without a value | stronger |
| [`optional/remove-filter`](#remove-filter) | `o.filter { … }` to `o` | extended |

What each makes of the code in `samples/operators`:

```sh
mutastic mutants samples/operators \
  --operators=optional/swap-present \
  --operators=optional/empty \
  --operators=optional/always-default \
  --operators=optional/no-default \
  --operators=optional/remove-filter
```

## Swap present

`optional/swap-present`, in `stronger`. `is_some` becomes `is_none`, `is .Some(_)` becomes `is .None`, and the other way round.

**The test that catches it:** one with a value and one without.

## Empty

`optional/empty`, in `stronger`. `.Some(x)` becomes `.None`.

**The test that catches it:** one that needs the value.

## Always default

`optional/always-default`, in `stronger`. `o ?? d` becomes `d`.

**The test that catches it:** one where `o` has a value other than the default.

## No default

`optional/no-default`, in `stronger`. `o ?? d` becomes a read that stops the program when there's no value.

**The test that catches it:** one where `o` is `.None`, asserting that the default is used.

## Remove filter

`optional/remove-filter`, in `extended`. `o.filter { … }` becomes `o`.

**The test that catches it:** one with a value the filter turns away.

## Next

- [Every operator](../operators.md), in one table.
