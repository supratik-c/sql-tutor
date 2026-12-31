# Result check

**Status:** In progress. The owner approved it on 2026-12-31.
**Needs:** Load and Run, and the Web Worker ([both complete](README.md#tracker))
**Decisions:** [ADR 0001](../adrs/0001-sql-engine.md), [ADR 0002](../adrs/0002-answer-checking.md), [ADR 0007](../adrs/0007-lesson-format.md), [ADR 0008](../adrs/0008-run-and-submit.md), [ADR 0010](../adrs/0010-difference-view.md)

## Goal

The engine can decide if the answer to a read-only question is correct, and can return the first difference.
The content pipeline uses the same code in Node.js, so both always agree.

## Scope

**Included:** the `result` check with `order_by`, and the operation Submit, with tests in Node.js. Also the snapshot, the prepared copy, and the Submit message in the Web Worker.

**Not included:** the screens, the `state` and `structure` checks, and special rules for decimal numbers. The first lessons that need them add them. The start state of a later question is also not included. Here, the start state is the sample database.

## Details

| Operation | Input | Result |
| --- | --- | --- |
| Submit | Question and SQL | Correct, no SQL, an SQL error, the first difference, or a restart of the engine |

### Copies of the start state

```text
Snapshot             saved bytes of the start state
   ├──> copy 1       Submit 1 uses it, then the worker closes it
   └──> copy 2       Submit 2 uses it, then the worker closes it

Learner database     only Run uses it
```

The snapshot is not a running database, so no SQL can change it. Each copy comes from the snapshot, never from an earlier copy or from the learner database. A Submit therefore never sees changes from Run or from an earlier Submit.

1. Start loads the learner database. It then saves the snapshot with `dumpDataDir('none')`, before the learner can run SQL.
2. After the worker sends the answer to Start or Submit, it prepares one copy with `PGlite.create()` and `loadDataDir`.
3. Submit waits for that copy, uses it one time, and closes it.

The worker gives `pgliteWasmModule`, `initdbWasmModule`, and `fsBundle` to each `PGlite.create()`, so a copy downloads nothing. For `fsBundle`, the worker downloads `pglite.data` itself, with the same type of import as the `.wasm` files.

Submit uses the time limit and the restart of [engine.ts](../../src/engine/engine.ts), as Run does.

We compared these alternatives:

- **A copy at the moment of Submit:** simpler, but each Submit then waits about 0.25 seconds. The owner decided against it on 2026-12-31.
- **A permanent second database, with a reset for each Submit:** the reset must find and remove each type of leftover separately. After `DISCARD ALL` and a new `public` schema, these items stayed in our test: roles, other schemas, large objects, and the settings from `ALTER DATABASE` and `ALTER ROLE`.
- **`clone()`:** it downloads `pglite.wasm` again. [ADR 0001](../adrs/0001-sql-engine.md#consequences) describes the fault that this can cause.

### Sequence of Submit

The function `submit` in `src/engine/` receives a clean database, the question, and the SQL. It does not know where the database comes from, so the pipeline can use it too.

1. Run the reference solution with [runQuery](../../src/engine/run-query.ts). If the solution fails, throw an error, because the content is wrong.
2. Run `SET default_transaction_read_only = on`.
3. Run the answer with `runQuery`.
4. Compare the two results.

The solution runs first, so that the answer cannot change the expected result, for example with `SET search_path`.

PostgreSQL rejects a change to a table in a read-only transaction with the code `25006`. `runQuery` must therefore also return the code of an SQL error. Submit changes this code into the problem "changed a table".

### Comparison

The comparison is a function in `src/checker/` that does not use a database. It returns data, such as `{ problem: 'wrong-rows', missing: {...}, extra: {...} }`. The screen creates the text.

- It compares the text of the values by the position of the columns, and counts repeated rows.
- It stops at the first problem, in the order of [ADR 0010](../adrs/0010-difference-view.md).
- An answer that returns no columns has zero columns. The problem is "wrong number of columns".
- A column is wrong only if its name and its values both differ from the solution. If the check uses only the values, a wrong `WHERE` can look like a wrong column. This can still occur if the answer also has an alias. The owner accepted this limit for now on 2026-12-31. It affects only the explanation, never the decision if an answer is correct.
- Missing and extra rows are one problem, because a wrong `WHERE` often causes both. The result contains the two lists.
- To compare the rows, count the equal rows in a `Map`. Do not compare each row with each other row.
- For `order_by`, find the positions of the columns in the result of the solution. Compare only the sequence of these values. If the opposite sequence is equal, the order is reversed.
- It compares all the rows. It returns the number of different rows, but only the first ones. The maximum is an input.

### Results of our PGlite tests

We used PGlite 0.6.4 on a development computer. If you use a later version, test these points again.

| Topic | Result |
| --- | --- |
| Snapshot | About 0.1 seconds and 41 MB |
| Preparation of a copy, in headless Chromium | About 0.25 seconds, without downloads |
| Submit on a prepared copy, in the worker, in headless Chromium | About 4 ms. It took about 0.2 seconds immediately after the previous Submit, because the copy was not ready. |
| Extra memory for the snapshot and one copy, in headless Chromium | About 150 MB. After 40 copies in sequence, there was no continuous growth. |

## Edge cases

| Case | Expected behaviour |
| --- | --- |
| The editor is empty, or contains only a comment | Submit returns "no SQL". |
| A result has more rows than one page | The checker compares all the rows. |
| The answer contains `DELETE`, `CREATE`, or another change | Submit returns "changed a table". |
| The answer contains `BEGIN READ WRITE`, `SET`, or an open transaction | Only that copy changes. The next Submit has a clean copy. |
| Submit passes the time limit | The engine restarts, and the learner database returns to its start state. The result is the same as for Run. |
| The learner selects Submit before the copy is ready | Submit waits for the copy. |
| The preparation of a copy fails, for example because there is no more memory | The next Submit gets the error, and the engine restarts. Until then, Run continues to work. |

## Steps

1. Write the comparison in `src/checker/`, with its tests.
2. Add `submit` and the code of an SQL error to the engine, with their tests.
3. Add the snapshot, the prepared copy, and the Submit message to the worker and to `engine.ts`.

## Done when

- [x] Tests cover each difference for a `result` check, and the maximum number of returned rows (Vitest).
- [x] The example with two students of the same age passes in both orders (Vitest).
- [x] A wrong `WHERE` gives a problem with the rows, not a wrong column (Vitest).
- [x] Tests cover an answer without SQL, an answer that changes a table, and a correct answer that also changes `search_path` (Vitest).
- [x] A change to a copy does not change the learner database, and a change to the learner database does not change a copy (Vitest).
- [x] Submit works two times in sequence in the browser, and no `.wasm` file downloads again (manual step).

No browser test covers Submit, because no screen uses it yet. The plan for the lesson page must add this test. We also verified two faults one time in the browser: a copy that fails, and a missing `pglite.data`.

## Documents to update

- None. The code is the source of truth.

## Open questions

None.
