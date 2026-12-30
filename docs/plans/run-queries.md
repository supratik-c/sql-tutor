# Run queries

**Status:** Draft (2026-12-30)
**Needs:** The load of a sample database ([complete](README.md#tracker))
**Decisions:** [ADR 0001](../adrs/0001-sql-engine.md), [ADR 0008](../adrs/0008-run-and-submit.md)

## Goal

The engine can run the SQL of the learner and return the rows or a clear error. It can also return to the start state.

## Scope

**Included:** the operations Load, Run, Page, and Reset, with tests in Node.js.

**Not included:** Submit ([result-check.md](result-check.md)), and the Web Worker with the time limit ([engine-worker.md](engine-worker.md)).

## Details

| Operation | Input | Result |
| --- | --- | --- |
| Load | Start state: schema, data, and SQL to run after it | Ready, or an error |
| Run | SQL | Columns, first page of rows, and total number of rows, or an SQL error. If there are several statements, the last one that returns rows supplies the result. |
| Page | Page number | The rows of that page from the last Run |
| Reset | None | The last loaded start state |

- Load uses the functions in [load-database.ts](../../src/engine/load-database.ts).
- An SQL error contains the message, the hint, and the position from PostgreSQL.
- The code receives a database and does not know about the browser.
- The engine returns each value as the text from PostgreSQL, and `NULL` as `null`. The default of PGlite changes a `date` into a JavaScript date with a time. The learner must see `2007-03-14`.

### Rows and pages

The owner decided on 2026-12-30 that the learner can open all the rows of a result, with 10 rows on each page. There is no maximum number of rows.

- The engine receives the page size as an input, so that a test can use a small value. The site supplies it from the constant `ROWS_PER_PAGE` in `src/config.ts`.
- The engine keeps the full result of the last Run, and returns one page at a time.

### Results of our PGlite tests

We used PGlite 0.6.4 in Node.js 24 and in headless Chromium. If you use a later version, test these points again.

| Topic | Result |
| --- | --- |
| Values as text | Use the query options `rowMode: 'array'` and `parsers`, with a parser for each type that returns the text without a change. |
| Failed transaction | `SELECT 1` gives the error `25P02`. `ROLLBACK` repairs the state. |
| Reset | Run `ROLLBACK`, then `DISCARD ALL` as a separate command, because it fails inside a transaction. Then delete the schemas and the roles, and load the start state. |
| Roles | Roles stay after all the schemas are deleted. Delete them separately. |

## Edge cases

| Case | Expected behaviour |
| --- | --- |
| The editor is empty, or contains only a comment | Run does nothing and returns "no SQL". |
| A result has more rows than one page | Run returns the first page and the total. Page returns the other pages. |
| A query fails inside a transaction | The engine finds this state with a `SELECT 1` and runs `ROLLBACK`. |
| Two result columns have the same name | Both columns stay in the result. The engine reads rows as lists, not as objects. |

## Steps

1. Write Load and Run, with values as text and SQL errors.
2. Add Page.
3. Add Reset and the repair of a failed transaction.

## Done when

- [ ] Tests cover each operation and each edge case above (Vitest).
- [ ] A date appears as `2007-03-14` (Vitest).
- [ ] A result of 5 rows has three pages if the page size is 2 (Vitest).

## Documents to update

- None. The code is the source of truth.

## Open questions

None.
