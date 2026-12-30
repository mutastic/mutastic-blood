# Collections

Operators that change a step in a chain over a collection. They ask whether a test needs each step.

| Operator | What it changes | Set |
|---|---|---|
| [`stream/swap-match`](#swap-match) | `any` and `all` | defaults |
| [`stream/remove-stage`](#remove-stage) | `filter { … }`, left out | defaults |
| [`stream/remove-other-stage`](#remove-other-stage) | `map { … }`, left out where the type stays the same | extended |

What each makes of the code in `samples/operators`:

```sh
mutastic mutants samples/operators \
  --operators=stream/swap-match \
  --operators=stream/remove-stage \
  --operators=stream/remove-other-stage
```

## Swap match

`stream/swap-match`, in the defaults. `any` becomes `all`, and `all` becomes `any`.

**The test that catches it:** one with a collection where some match and some don't.

## Remove stage

`stream/remove-stage`, in the defaults. `filter { … }` is left out.

**The test that catches it:** one with a value the filter takes out.

## Remove other stage

`stream/remove-other-stage`, in `extended`. `map { … }` is left out, where the type stays the same without it.

**The test that catches it:** one with a value the step changes.

## Next

- [Every operator](../operators.md), in one table.
