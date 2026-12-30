# Returns and errors

Operators that change what a function gives back, or what it does with an error. They ask whether a test checks the answer, and whether one makes the function fail.

| Operator | What it changes | Set |
|---|---|---|
| [`mutastic/return-value`](#return-value) | a returned value to another of its type: `0`, the other `bool`, `.None`, an empty one | defaults |
| [`mutastic/replace-body`](#replace-body) | a function's whole body to one value, or to nothing | extended |
| [`mutastic/unwrap-try`](#unwrap-try) | `f()?` to one that stops the program when `f` fails | defaults |
| [`mutastic/remove-throw`](#remove-throw) | `fail …`, left out | extended |

What each makes of the code in `samples/operators`:

```sh
mutastic mutants samples/operators \
  --operators=mutastic/return-value \
  --operators=mutastic/replace-body \
  --operators=mutastic/unwrap-try \
  --operators=mutastic/remove-throw
```

## Return value

`mutastic/return-value`, in the defaults. A returned value becomes a fixed one of its type: `0`, the other `bool`, `.None`, an empty string or list. `mutastic/return-value(extended)`, in the extended set, turns on wider forms: a type's default, and an error the function fails with elsewhere.

**The test that catches it:** one that asserts what the function returns, on an input where the right answer isn't the empty one.

## Replace body

`mutastic/replace-body`, in `extended`. A function's whole body becomes one value, or nothing.

**The test that catches it:** any that calls the function and asserts something that follows from it.

## Unwrap try

`mutastic/unwrap-try`, in the defaults. `f()?` becomes a call that stops the program when `f` fails, instead of passing the error on.

**The test that catches it:** one where that call fails, asserting the error the caller gets.

## Remove throw

`mutastic/remove-throw`, in `extended`. A `fail` is left out, and the code carries on past it.

**The test that catches it:** one that gives the function what it refuses, and asserts that it does.

## Next

- [Every operator](../operators.md), in one table.
