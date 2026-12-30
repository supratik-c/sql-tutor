# Result check

**Status:** Draft (2026-12-30)
**Needs:** Load and Run ([complete](README.md#tracker)), and [engine-worker.md](engine-worker.md)
**Decisions:** [ADR 0002](../adrs/0002-answer-checking.md), [ADR 0007](../adrs/0007-lesson-format.md), [ADR 0008](../adrs/0008-run-and-submit.md), [ADR 0010](../adrs/0010-difference-view.md)

## Goal

The engine can decide if the answer to a read-only question is correct, and can return the first difference.
The content pipeline uses the same code in Node.js, so both always agree.

## Scope

**Included:** the `result` check with `order_by`, and the operation Submit, with tests in Node.js. Also the second database and the Submit message in the Web Worker.

**Not included:** the screens, the `state` and `structure` checks, and special rules for decimal numbers. The first lessons that need them add them.

## Details

| Operation | Input | Result |
| --- | --- | --- |
| Submit | Question and SQL | Correct, an SQL error, or the first difference |

- Submit uses a second database, so that it does not change the database of the learner. Each Submit builds its start state again, which took about 10 ms.
- The site creates the second database as a copy after the start. In our tests with PGlite 0.6.4, `clone()` needed 0.2 seconds. A second new instance needed about 1.4 seconds.
- The checker returns data, such as `{ problem: 'missing-rows', rows: [...] }`. The screen creates the text.
- The comparison uses the position of the columns, and counts repeated rows.

## Edge cases

| Case | Expected behaviour |
| --- | --- |
| The editor is empty, or contains only a comment | Submit does nothing and returns "no SQL". |
| A result has more rows than one page | The checker compares all the rows. |

## Steps

1. Write the comparison in `src/checker/`, with tests for each difference in ADR 0010.
2. Add Submit to the engine.
3. Add the second database and the Submit message to the worker.

## Done when

- [ ] Tests cover each difference for a `result` check, and each edge case above (Vitest).
- [ ] The example with two students of the same age passes in both orders (Vitest).
- [ ] Submit does not change the database of the learner (Vitest).

## Documents to update

- None. The code is the source of truth.

## Open questions

None.
