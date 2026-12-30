# Arithmetic

Operators that change a calculation. They ask whether a test checks the number that comes out, on inputs where the wrong calculation gives another one.

| Operator | What it changes | Set |
|---|---|---|
| [`mutastic/math`](#math) | `+` and `-`, `*` and `/`, and their `checked_`, `wrapping_` and `saturating_` methods | defaults |
| [`mutastic/arithmetic-replacement`](#arithmetic-replacement) | `+` to `*` | stronger |
| [`mutastic/other-arithmetic`](#other-arithmetic) | an arithmetic operator to each of the others | stronger |
| [`mutastic/keep-operand`](#keep-operand) | `a + b` to `a`, and to `b` | stronger |
| [`mutastic/remove-negation`](#remove-negation) | `-x` to `x` | stronger |
| [`mutastic/constant-value`](#constant-value) | a number to the ones next to it, `0`, `1` and `-1` | stronger |
| [`mutastic/bitwise`](#bitwise) | `&`, `\|` and `^`; `<<` and `>>` | stronger |
| [`library/unchecked-arithmetic`](#unchecked-arithmetic) | `checked_add(…)?` and `saturating_add` to a `wrapping_add` that nothing notices | stronger |
| [`library/plain-division`](#plain-division) | `div_floor` and `rem_floor` to `/` and `%`, which round towards zero | stronger |
| [`bigdecimal/remove-step`](#remove-step) | a decimal's rounding, left out | extended |

What each makes of the code in `samples/operators`:

```sh
mutastic mutants samples/operators \
  --operators=mutastic/math \
  --operators=mutastic/arithmetic-replacement \
  --operators=mutastic/other-arithmetic \
  --operators=mutastic/keep-operand \
  --operators=mutastic/remove-negation \
  --operators=mutastic/constant-value \
  --operators=mutastic/bitwise \
  --operators=library/unchecked-arithmetic \
  --operators=library/plain-division \
  --operators=bigdecimal/remove-step
```

## Math

`mutastic/math`, in the defaults. `+` becomes `-`, `*` becomes `/`, and the other way round, in the `checked_`, `wrapping_` and `saturating_` methods too.

**The test that catches it:** one that asserts the result, with values the two give different answers for: not 0 for `+`, nor 1 for `*`.

## Arithmetic replacement

`mutastic/arithmetic-replacement`, in `stronger`. `+` becomes `*`.

**The test that catches it:** one that asserts the result, with values other than 2 and 2, or 0 and 0, where the two agree.

## Other arithmetic

`mutastic/other-arithmetic`, in `stronger`. An arithmetic operator becomes each of the others.

**The test that catches it:** one that asserts the result, with values that aren't 0, 1 or equal to each other.

## Keep operand

`mutastic/keep-operand`, in `stronger`. `a + b` becomes `a`, and in another mutant `b`.

**The test that catches it:** one where both values change the result: a fee that isn't 0.

## Remove negation

`mutastic/remove-negation`, in `stronger`. `-x` becomes `x`.

**The test that catches it:** one with a value other than 0.

## Constant value

`mutastic/constant-value`, in `stronger`. A number in the code becomes each number next to it, `0`, `1` and `-1`.

**The test that catches it:** one whose result depends on that very number: at the edge where it's a limit, and any value where it's a price.

## Bitwise

`mutastic/bitwise`, in `stronger`. `&`, `|` and `^` become one another, and `<<` becomes `>>`.

**The test that catches it:** one with some bits set in both values and some in only one.

## Unchecked arithmetic

`library/unchecked-arithmetic`, in `stronger`. `a.checked_add(b)?` and `a.saturating_add(b)` become `a.wrapping_add(b)`, which goes round to 0 past the largest value and tells no one.

**The test that catches it:** one that overflows: the largest value of the type, and 1 more.

## Plain division

`library/plain-division`, in `stronger`. `div_floor` and `rem_floor` become `/` and `%`, which round towards zero.

**The test that catches it:** one that divides a number below zero, with a remainder: -7 by 2.

## Remove step

`bigdecimal/remove-step`, in `extended`. A decimal's rounding is left out.

**The test that catches it:** one with more digits than the rounding keeps.

## Next

- [Every operator](../operators.md), in one table.
