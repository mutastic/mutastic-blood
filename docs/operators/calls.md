# Calls and writes

Operators that leave out a call or a write. They ask whether a test checks what the code does, beyond what it returns.

| Operator | What it changes | Set |
|---|---|---|
| [`mutastic/remove-void-call`](#remove-void-call) | a call made only for its effect, left out | defaults |
| [`mutastic/remove-discarded-call`](#remove-discarded-call) | `let _ = f()`, left out | defaults |
| [`mutastic/remove-assignment`](#remove-assignment) | an assignment, left out | defaults |
| [`mutastic/remove-field-write`](#remove-field-write) | a write to a field, left out | stronger |
| [`mutastic/remove-struct-field`](#remove-struct-field) | a field set beside `..other`, left out | stronger |
| [`mutastic/omit-call`](#omit-call) | a call that gives back a changed value, to the value | stronger |

What each makes of the code in `samples/operators`:

```sh
mutastic mutants samples/operators \
  --operators=mutastic/remove-void-call \
  --operators=mutastic/remove-discarded-call \
  --operators=mutastic/remove-assignment \
  --operators=mutastic/remove-field-write \
  --operators=mutastic/remove-struct-field \
  --operators=mutastic/omit-call
```

## Remove void call

`mutastic/remove-void-call`, in the defaults. A call made only for its effect is left out.

**The test that catches it:** one that checks the effect: what was written, sent or changed.

## Remove discarded call

`mutastic/remove-discarded-call`, in the defaults. `let _ = f()` is left out.

**The test that catches it:** one that checks what `f` does besides its result. If it does nothing else, the line isn't needed.

## Remove assignment

`mutastic/remove-assignment`, in the defaults. An assignment is left out, so the variable keeps the value it had.

**The test that catches it:** one whose result depends on the new value: more than one step of a loop.

## Remove field write

`mutastic/remove-field-write`, in `stronger`. A write to a field is left out.

**The test that catches it:** one that reads the field after.

## Remove struct field

`mutastic/remove-struct-field`, in `stronger`. A field set beside `..other` is left out, so it has the other value's.

**The test that catches it:** one that asserts that field, with another value in `other`.

## Omit call

`mutastic/omit-call`, in `stronger`. A call that gives back a changed value becomes the value: `text.trim()` becomes `text`.

**The test that catches it:** one with a value the call changes: text with spaces around it.

## Next

- [Every operator](../operators.md), in one table.
