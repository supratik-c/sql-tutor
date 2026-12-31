# Pages of rows, and Reset

**Status:** Draft (2026-12-30). Changed on 2026-12-31: Reset uses the prepared copy.
**Needs:** Load and Run, and the Web Worker ([both complete](README.md#tracker)). Also the [result check](result-check.md), because Reset uses its prepared copy.
**Decisions:** [ADR 0001](../adrs/0001-sql-engine.md), [ADR 0008](../adrs/0008-run-and-submit.md)

## Goal

The learner can open all the rows of a result, one page at a time, and can return to the start state.

## Scope

**Included:** the operations Page and Reset, the SQL to run after the load, the repair of a failed transaction, and their messages in the Web Worker.

**Not included:** the screens, and Submit ([result-check.md](result-check.md)).

## Details

| Operation | Input | Result |
| --- | --- | --- |
| Load (change) | Also the SQL to run after the load | Ready, or an error |
| Run (change) | Also the page size | The first page of rows and the total number of rows, not all the rows |
| Page | Page number | The rows of that page from the last Run |
| Reset | None | The last loaded start state |

The functions [loadDatabase](../../src/engine/load-database.ts) and [runQuery](../../src/engine/run-query.ts) exist. They receive a database and do not know about the browser. Keep this rule.

### Rows and pages

The owner decided on 2026-12-30 that the learner can open all the rows of a result, with 10 rows on each page. There is no maximum number of rows.

- The engine receives the page size as an input, so that a test can use a small value. The site supplies it from the constant `ROWS_PER_PAGE` in `src/config.ts`.
- The engine keeps the full result of the last Run, and returns one page at a time.

### Reset

Reset closes the learner database and replaces it with the [prepared copy](result-check.md#copies-of-the-start-state). The worker then prepares the next copy. Reset needs no SQL that deletes tables, schemas, or roles.

The engine must save the snapshot after the SQL that runs after the load. The snapshot then contains the complete start state.

### Results of our PGlite tests

We used PGlite 0.6.4 in Node.js 24 and in headless Chromium. If you use a later version, test these points again.

| Topic | Result |
| --- | --- |
| Failed transaction | `SELECT 1` gives the error `25P02`. `ROLLBACK` repairs the state. |

## Edge cases

| Case | Expected behaviour |
| --- | --- |
| A result has more rows than one page | Run returns the first page and the total. Page returns the other pages. |
| A query fails inside a transaction | The engine finds this state with a `SELECT 1` and runs `ROLLBACK`. |

## Steps

1. Add Page.
2. Add Reset, the SQL after the load, and the repair of a failed transaction.
3. Add the messages to the worker.

## Done when

- [ ] Tests cover each operation and each edge case above (Vitest).
- [ ] A result of 5 rows has three pages if the page size is 2 (Vitest).

## Documents to update

- None. The code is the source of truth.

## Open questions

None.
