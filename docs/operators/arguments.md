# Arguments

Operators that change what a call is given. They ask whether a test tells one argument from another, and needs each.

| Operator | What it changes | Set |
|---|---|---|
| [`mutastic/swap-arguments`](#swap-arguments) | a call's last two arguments, the other way round | stronger |
| [`mutastic/drop-vararg`](#drop-vararg) | the last value of a list, left out | extended |
| [`mutastic/null-parameter`](#null-parameter) | an optional parameter to `.None` | stronger |
| [`mutastic/default-parameter`](#default-parameter) | a parameter to `0`, `false` or an empty one | extended |

What each makes of the code in `samples/operators`:

```sh
mutastic mutants samples/operators \
  --operators=mutastic/swap-arguments \
  --operators=mutastic/drop-vararg \
  --operators=mutastic/null-parameter \
  --operators=mutastic/default-parameter
```

## Swap arguments

`mutastic/swap-arguments`, in `stronger`. A call's last two arguments change places, where their types allow it.

**The test that catches it:** one whose two arguments differ, asserting a result that says which was which.

## Drop vararg

`mutastic/drop-vararg`, in `extended`. The last value of a list is left out.

**The test that catches it:** one that needs the last value to be there.

## Null parameter

`mutastic/null-parameter`, in `stronger`. An optional parameter is `.None` from the start of the function.

**The test that catches it:** one that passes a value, and asserts what it changes.

## Default parameter

`mutastic/default-parameter`, in `extended`. A parameter is `0`, `false` or empty from the start of the function.

**The test that catches it:** one that passes another value, and asserts what it changes.

## Next

- [Every operator](../operators.md), in one table.
