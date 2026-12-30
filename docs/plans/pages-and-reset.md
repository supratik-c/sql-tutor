# Pages of rows, and Reset

**Status:** Draft (2026-12-30)
**Needs:** Load and Run ([complete](README.md#tracker)), and [engine-worker.md](engine-worker.md)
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

### Results of our PGlite tests

We used PGlite 0.6.4 in Node.js 24 and in headless Chromium. If you use a later version, test these points again.

| Topic | Result |
| --- | --- |
| Failed transaction | `SELECT 1` gives the error `25P02`. `ROLLBACK` repairs the state. |
| Reset | Run `ROLLBACK`, then `DISCARD ALL` as a separate command, because it fails inside a transaction. Then delete the schemas and the roles, and load the start state. |
| Roles | Roles stay after all the schemas are deleted. Delete them separately. |

## Edge cases

| Case | Expected behaviour |
| --- | --- |
| A result has more rows than one page | Run returns the first page and the total. Page returns the other pages. |
| A query fails inside a transaction | The engine finds this state with a `SELECT 1` and runs `ROLLBACK`. |
| Reset fails, for example after a change to system tables | The page restarts the worker. |

## Steps

1. Add Page.
2. Add Reset, the SQL after the load, and the repair of a failed transaction.
3. Add the messages to the worker.

## Done when

- [ ] Tests cover each operation and the first two edge cases above (Vitest).
- [ ] A test covers a Reset that fails (Playwright).
- [ ] A result of 5 rows has three pages if the page size is 2 (Vitest).

## Documents to update

- None. The code is the source of truth.

## Open questions

None.
