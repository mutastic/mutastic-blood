# Library functions

Operators that swap a call to the standard library for its counterpart, or change the text it's given. They ask whether a test tells the two apart.

| Operator | What it changes | Set |
|---|---|---|
| [`library/swap-string`](#swap-string) | `starts_with` and `ends_with`, `trim_start` and `trim_end`, `lower` and `upper` | defaults |
| [`library/swap-math`](#swap-math) | `min` and `max`, `floor` and `ceil` | defaults |
| [`library/swap-index-of`](#swap-index-of) | `find` and `rfind`, `split_once` and `rsplit_once` | stronger |
| [`library/swap-ends`](#swap-ends) | `first` and `last`, `pop_front` and `pop_back` | stronger |
| [`library/reverse-ordering`](#reverse-ordering) | an ordering, turned round | stronger |
| [`mutastic/string-constant`](#string-constant) | a string to an empty one | stronger |
| [`mutastic/regex-constant`](#regex-constant) | a pattern to one that matches other text | extended |

What each makes of the code in `samples/operators`:

```sh
mutastic mutants samples/operators \
  --operators=library/swap-string \
  --operators=library/swap-math \
  --operators=library/swap-index-of \
  --operators=library/swap-ends \
  --operators=library/reverse-ordering \
  --operators=mutastic/string-constant \
  --operators=mutastic/regex-constant
```

## Swap string

`library/swap-string`, in the defaults. `starts_with` becomes `ends_with`, `trim_start` becomes `trim_end`, `lower` becomes `upper`, and the other way round.

**The test that catches it:** one with text the two treat differently: a prefix that isn't also at the end.

## Swap math

`library/swap-math`, in the defaults. `min` becomes `max`, `floor` becomes `ceil`, and the other way round.

**The test that catches it:** one with two different values, or one with a fraction.

## Swap index of

`library/swap-index-of`, in `stronger`. `find` becomes `rfind`, `split_once` becomes `rsplit_once`, and the other way round.

**The test that catches it:** one with two matches: a file name with two dots.

## Swap ends

`library/swap-ends`, in `stronger`. `first` becomes `last`, `pop_front` becomes `pop_back`, and the other way round.

**The test that catches it:** one with at least two values, whose ends differ.

## Reverse ordering

`library/reverse-ordering`, in `stronger`. A comparison used for sorting is turned round.

**The test that catches it:** one that sorts at least two different values and asserts their order.

## String constant

`mutastic/string-constant`, in `stronger`. A string in the code becomes an empty one.

**The test that catches it:** one that asserts the text.

## Regex constant

`mutastic/regex-constant`, in `extended`. A pattern becomes one that matches other text.

**The test that catches it:** one with text that only one of the two matches.

## Next

- [Every operator](../operators.md), in one table.
