# SQL engine and result check

**Status:** Draft (2026-12-24)
**Needs:** Project setup ([complete](README.md#tracker))
**Decisions:** [ADR 0001](../adrs/0001-sql-engine.md), [ADR 0002](../adrs/0002-answer-checking.md), [ADR 0008](../adrs/0008-run-and-submit.md), [ADR 0010](../adrs/0010-difference-view.md)

## Goal

The site can run SQL in the browser and decide if the answer to a read-only question is correct.
The content pipeline uses the same code in Node.js, so both always agree.

## Scope

**Included:** the database code, the Web Worker, and the `result` check with `order_by`.

**Not included:** the screens, the `state` and `structure` checks, and special rules for decimal numbers. The first lessons that need them add them.

## Details

The engine has these operations:

| Operation | Input | Result |
| --- | --- | --- |
| Start | None | Ready, or an error |
| Load | Start state: schema, data, and SQL to run after it | Ready, or an error |
| Run | SQL | Columns, first page of rows, and total number of rows, or an SQL error. If there are several statements, the last one that returns rows supplies the result. |
| Page | Page number | The rows of that page from the last Run |
| Submit | Question and SQL | Correct, an SQL error, or the first difference |
| Reset | None | The last loaded start state |

- An SQL error contains the message, the hint, and the position from PostgreSQL.
- The core code receives a database and does not know about the browser. The Web Worker is a thin layer around it.
- Two databases run in the worker: one for the learner, and one for Submit. The site creates the second one as a copy after the start, which took about 0.2 seconds. Each Submit builds its start state again, which took about 10 ms.
- The checker returns data, such as `{ problem: 'missing-rows', rows: [...] }`. The screen creates the text.
- The comparison uses the position of the columns, and counts repeated rows.
- The engine returns each value as the text from PostgreSQL, and `NULL` as `null`. The default of PGlite changes a `date` into a JavaScript date with a time. The learner must see `2007-03-14`.

The engine receives its limits as inputs, so that a test can use small values. The site supplies them from the constants in `src/config.ts`:

| Constant | Value | Meaning |
| --- | --- | --- |
| `QUERY_TIMEOUT_SECONDS` | 10 | A longer query stops. |
| `ROWS_PER_PAGE` | 100 | The output table shows this number of rows on each page. |

The worker keeps the full result of the last Run and sends one page at a time. The learner can open all the pages (proposal). The owner asked for pages with up to 100 rows, and did not confirm that there is no limit for the total.

### Results of our PGlite tests

We used PGlite 0.6.4 in Node.js 24 and in headless Chromium. If you use a later version, test these points again.

| Topic | Result |
| --- | --- |
| Load a CSV file | This works in Node.js and in the worker: `db.query("COPY student FROM '/dev/blob' WITH (FORMAT csv, HEADER match)", [], { blob: new Blob([csv]) })`. |
| Errors from `COPY` | `message` contains the problem. `where` contains the table, the line, and usually the column. |
| Order of the tables | The `oid` values in `pg_class` give the creation order. |
| Values as text | Use the query options `rowMode: 'array'` and `parsers`, with a parser for each type that returns the text without a change. |
| Second database | `clone()` needed 0.2 seconds. A second new instance needed about 1.4 seconds. |
| Time limit | PGlite ignored `statement_timeout`. Only a stop of the worker ends the query. |
| Failed transaction | `SELECT 1` gives the error `25P02`. `ROLLBACK` repairs the state. |
| Reset | Run `ROLLBACK`, then `DISCARD ALL` as a separate command, because it fails inside a transaction. Then delete the schemas and the roles, and load the start state. |
| Roles | Roles stay after all the schemas are deleted. Delete them separately. |

## Edge cases

| Case | Expected behaviour |
| --- | --- |
| The editor is empty, or contains only a comment | Run and Submit do nothing and return "no SQL". |
| A query runs for longer than the time limit | The page stops the worker, starts a new one, and reports the lost changes. |
| A result has more rows than one page | The site shows the first page, the total, and controls for the other pages. The checker compares all the rows. |
| A result has millions of rows | The time limit stops the largest results. In our tests, 1 million rows needed about 3 seconds, and 5 million needed about 22 seconds. If the worker has no more memory, the page restarts it. |
| A query fails inside a transaction | The engine finds this state with a `SELECT 1` and runs `ROLLBACK`. |
| Reset fails, for example after a change to system tables | The page restarts the worker. |
| Two result columns have the same name | Both columns stay in the result. The engine reads rows as lists, not as objects. |
| The learner selects Run before the engine is ready | The query waits, and the page shows the load state. |

## Steps

1. Write the core operations, with tests in Node.js.
2. Write the `result` check, with tests for each difference in ADR 0010.
3. Add the Web Worker and the time limit, with browser tests.

## Done when

- [ ] Tests cover each operation, each difference for a `result` check, and each edge case above (Vitest and Playwright).
- [ ] The example with two students of the same age passes in both orders (Vitest).
- [ ] A date appears as `2007-03-14`, in two different browser time zones (Playwright).
- [ ] A result of 5 rows has three pages if the page size is 2 (Vitest).
- [ ] Submit does not change the database of the learner (Vitest).
- [ ] An endless query stops, and the next query works (Playwright).
- [ ] We measured the start time on the computer of the first learner, in Chrome or Edge (manual step).

## Documents to update

- [ADR 0001](../adrs/0001-sql-engine.md): the measured start time

## Open questions

None.
