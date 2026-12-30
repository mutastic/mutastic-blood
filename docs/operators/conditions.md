# Conditions

Operators that change a comparison, a condition, or how two conditions combine. Together they ask whether your tests look at both sides of every decision, and at its edge.

| Operator | What it changes | Set |
|---|---|---|
| [`mutastic/boundary`](#boundary) | `<` and `<=`, `>` and `>=`; `lo..hi` and `lo..=hi` | defaults |
| [`mutastic/remove-conditional`](#remove-conditional) | a condition to always `true`, and to always `false` | defaults |
| [`mutastic/logical-connector`](#logical-connector) | `&&` and `\|\|` | defaults |
| [`mutastic/comparison`](#comparison) | a comparison to the one that differs on one side: `<` to `!=` | stronger |
| [`mutastic/other-comparison`](#other-comparison) | a comparison to the others; a condition to its opposite | stronger |
| [`mutastic/boolean-constant`](#boolean-constant) | `true` and `false` | stronger |

What each makes of the code in `samples/operators`:

```sh
mutastic mutants samples/operators \
  --operators=mutastic/boundary \
  --operators=mutastic/remove-conditional \
  --operators=mutastic/logical-connector \
  --operators=mutastic/comparison \
  --operators=mutastic/other-comparison \
  --operators=mutastic/boolean-constant
```

## Boundary

`mutastic/boundary`, in the defaults. `<` becomes `<=`, `>=` becomes `>`, and the other way round; a range `lo..hi` becomes `lo..=hi`, and back. It finds the off-by-one at the edge of a rule, which tests that only try values far from the edge never notice.

**The test that catches it:** one at the edge itself, asserting which side it's on: a total of exactly 100, where the discount starts at 100.

## Remove conditional

`mutastic/remove-conditional`, in the defaults. A condition is made always `true`, and in another mutant always `false`, so both sides of the decision have to matter to a test.

**The test that catches it:** one for each side of the decision: an order that gets the discount, and one that doesn't.

## Logical connector

`mutastic/logical-connector`, in the defaults. `&&` becomes `||`, and `||` becomes `&&`.

**The test that catches it:** one where one condition holds and the other doesn't: a code of six letters that doesn't start with an A.

## Comparison

`mutastic/comparison`, in `stronger`. `<` and `>` become `!=`, `<=` and `>=` become `==`, and `==` and `!=` become the two that agree with them on one side. Each agrees with the original at the edge and on one side of it.

**The test that catches it:** one on the far side of the edge, where the two disagree: 60, where `>= 50` becomes `== 50`.

## Other comparison

`mutastic/other-comparison`, in `stronger`. Each comparison the two above don't make, `>=` to `<` say; and a condition to its opposite. Most are caught by the tests that catch those two, so the ones that aren't are worth a look.

**The test that catches it:** mostly the tests that catch the other two, with one on each side of the edge.

## Boolean constant

`mutastic/boolean-constant`, in `stronger`. `true` becomes `false`, and `false` becomes `true`: a flag passed to a call, or a field's value.

**The test that catches it:** one that asserts what the flag decides.

## Next

- [Every operator](../operators.md), in one table.
