# Engine in a Web Worker

**Status:** Draft (2026-12-30)
**Needs:** [run-queries.md](run-queries.md) and [result-check.md](result-check.md)
**Decisions:** [ADR 0001](../adrs/0001-sql-engine.md), [ADR 0004](../adrs/0004-content-pipeline.md), [ADR 0008](../adrs/0008-run-and-submit.md)

## Goal

The site can use the engine in the browser. A slow query does not block the page, and the page can stop it.

## Scope

**Included:** the Web Worker, the start of the engine, the time limit, the restart, and the measurement of the start time.

**Not included:** the screens, and the real content in the site ([content-pipeline.md](content-pipeline.md)).

## Details

- The Web Worker is a thin layer around the operations of the engine. It adds the operation Start, which returns ready or an error.
- Two databases run in the worker: one for the learner, and one for Submit.
- The worker receives the time limit as an input, so that a test can use a small value. The site supplies it from the constant `QUERY_TIMEOUT_SECONDS` in `src/config.ts`. The value is 10.
- PGlite 0.6.4 ignored `statement_timeout` in our tests. Only a stop of the worker ends the query.

### Start with a preloaded database

[ADR 0004](../adrs/0004-content-pipeline.md#alternatives) rejects a database file from the build. This file can make the start faster, but it is large. Compare these options in Chrome or Edge, for a first visit and for a later visit:

- Start an empty database, then load the schema and the CSV files.
- Start PGlite with the database file (`loadDataDir`).

Give the results to the owner. The owner then decides if ADR 0004 changes.

## Edge cases

| Case | Expected behaviour |
| --- | --- |
| A query runs for longer than the time limit | The page stops the worker, starts a new one, and reports the lost changes. |
| A result has millions of rows | The time limit stops the largest results. In our tests, 1 million rows needed about 3 seconds, and 5 million needed about 22 seconds. If the worker has no more memory, the page restarts it. |
| Reset fails, for example after a change to system tables | The page restarts the worker. |
| The learner selects Run before the engine is ready | The query waits, and the page can show the load state. |

## Steps

1. Add the Web Worker and the operation Start.
2. Compare the two start options, and ask the owner for a decision.
3. Add the time limit and the restart.

## Done when

- [ ] Tests cover each edge case above, except the result with millions of rows (Playwright).
- [ ] A date appears as `2007-03-14`, in two different browser time zones (Playwright).
- [ ] An endless query stops, and the next query works (Playwright).
- [ ] We measured the start time on the computer of the first learner, in Chrome or Edge (manual step).
- [ ] The owner decided between the two start options (manual step).

## Documents to update

- [ADR 0001](../adrs/0001-sql-engine.md): the measured start time
- [ADR 0004](../adrs/0004-content-pipeline.md): the decision on the preloaded database

## Open questions

None.
