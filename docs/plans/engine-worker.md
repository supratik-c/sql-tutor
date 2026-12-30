# Engine in a Web Worker

**Status:** Draft (2026-12-30)
**Needs:** Load and Run ([complete](README.md#tracker))
**Decisions:** [ADR 0001](../adrs/0001-sql-engine.md), [ADR 0004](../adrs/0004-content-pipeline.md), [ADR 0008](../adrs/0008-run-and-submit.md)

## Goal

The site can use the engine in the browser. A slow query does not block the page, and the page can stop it.
A person can run SQL in a temporary query box on the home page.

## Scope

**Included:** the Web Worker, the start of the engine, the time limit, the restart, the measurement of the start time, and a temporary query box.

**Not included:** Submit and the second database ([result-check.md](result-check.md)), Page and Reset ([pages-and-reset.md](pages-and-reset.md)), the lesson page, and the Vite plugin for the content ([content-pipeline.md](content-pipeline.md)).

## Details

- The Web Worker is a thin layer around [loadDatabase](../../src/engine/load-database.ts) and [runQuery](../../src/engine/run-query.ts). It adds the operation Start, which returns ready or an error.
- The worker receives the time limit as an input, so that a test can use a small value. The site supplies it from the constant `QUERY_TIMEOUT_SECONDS` in `src/config.ts`. The value is 10.
- PGlite 0.6.4 ignored `statement_timeout` in our tests. Only a stop of the worker ends the query.

### Start errors

In our test with PGlite 0.6.4 in headless Chromium, `PGlite.create()` never settled when `pglite.wasm` or `initdb.wasm` did not download. The page then waits without an end.

The error appeared in less than 0.3 seconds when our code did these steps:

1. Compile the two files with `WebAssembly.compileStreaming(fetch(...))`.
2. Supply them to `PGlite.create()` as `pgliteWasmModule` and `initdbWasmModule`.

We tested this only on the main page, and without a Vite build. Test it again in the worker.

### Temporary query box

The owner decided on 2026-12-30 that the home page gets a temporary query box. The lesson page replaces it.

- The box has a text area, a **Run** button, a plain table, and an error message. It has no new styles.
- It shows the states "engine loads" and "engine does not start".
- It reads the real `schema.sql` and CSV files with `?raw` imports. The Vite plugin in [content-pipeline.md](content-pipeline.md) replaces these imports later.
- A comment in the file says that the box is temporary, and refers to the [notes for the lesson page](README.md#notes-for-features-without-a-plan).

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
| A file of the engine does not download | Start returns an error, and the page shows it. |
| The learner selects Run before the engine is ready | The query waits, and the page can show the load state. |

## Steps

1. Add the Web Worker and the operation Start.
2. Compare the two start options, and ask the owner for a decision.
3. Add the time limit and the restart.
4. Add the temporary query box.

## Done when

- [ ] Tests cover each edge case above, except the result with millions of rows (Playwright).
- [ ] A date appears as `2007-03-14`, in two different browser time zones (Playwright).
- [ ] An endless query stops, and the next query works (Playwright).
- [ ] The query box becomes ready, and a query on `pg_tables` for the schema `public` shows a row (Playwright). This test does not depend on the tables of the lessons.
- [ ] The query box works on the GitHub Pages address after the publication (manual step).
- [ ] We measured the start time on the computer of the first learner, in Chrome or Edge (manual step).
- [ ] The owner decided between the two start options (manual step).

## Documents to update

- [ADR 0001](../adrs/0001-sql-engine.md): the measured start time
- [ADR 0004](../adrs/0004-content-pipeline.md): the decision on the preloaded database

## Open questions

None.
