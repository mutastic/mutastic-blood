# Control flow

Operators that change which way the code goes. They ask whether a test follows each way.

| Operator | What it changes | Set |
|---|---|---|
| [`mutastic/remove-switch-arm`](#remove-switch-arm) | a `match` arm stops matching, so its values go to a later arm | stronger |
| [`mutastic/swap-break`](#swap-break) | `break` and `continue` | extended |

What each makes of the code in `samples/operators`:

```sh
mutastic mutants samples/operators \
  --operators=mutastic/remove-switch-arm \
  --operators=mutastic/swap-break
```

## Remove switch arm

`mutastic/remove-switch-arm`, in `stronger`. An arm of a `match` matches nothing, so its values go to a later arm.

**The test that catches it:** one with a value of that arm, asserting what only it does.

## Swap break

`mutastic/swap-break`, in `extended`. `break` becomes `continue`, and `continue` becomes `break`.

**The test that catches it:** one with more values after the one the loop stops at, or skips.

## Next

- [Every operator](../operators.md), in one table.
