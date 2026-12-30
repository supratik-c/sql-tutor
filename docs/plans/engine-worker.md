# Engine in a Web Worker

**Status:** In progress (approved on 2026-12-30)
**Needs:** Load and Run ([complete](README.md#tracker))
**Decisions:** [ADR 0001](../adrs/0001-sql-engine.md), [ADR 0004](../adrs/0004-content-pipeline.md), [ADR 0008](../adrs/0008-run-and-submit.md)

## Goal

The site can use the engine in the browser. A slow query does not block the page, and the page can stop it.
A person can run SQL in a temporary query box on the home page.

## Scope

**Included:** the Web Worker, the time limit, the restart, and a temporary query box.

**Not included:** Submit and the second database ([result-check.md](result-check.md)), Page and Reset ([pages-and-reset.md](pages-and-reset.md)), the lesson page, and the Vite plugin for the content ([content-pipeline.md](content-pipeline.md)).

## Details

### Worker

The worker is a thin layer around [loadDatabase](../../src/engine/load-database.ts) and [runQuery](../../src/engine/run-query.ts). It accepts two messages:

| Message | Input | Answer |
| --- | --- | --- |
| Start | Schema and CSV data | Ready, or an error |
| Run | SQL | The result of `runQuery`, or an unexpected error |

The page sends one message at a time and waits for the answer. The messages therefore need no numbers and no queue.

The worker must download and compile the two `.wasm` files itself, and supply them to `PGlite.create()` as `pgliteWasmModule` and `initdbWasmModule`. If PGlite downloads them and the download fails, `PGlite.create()` never settles.

### Page side of the engine

This code is in `src/engine/`, and hides the worker from the screens. It has two operations:

- **Start** creates the worker and sends the Start message. An error event of the worker is also a start error, for example if the worker file does not download.
- **Run** sends the SQL and starts a timer. If the time limit passes, or if an unexpected error occurs, it does these steps:
  1. Stop the worker.
  2. Start a new worker with the same schema and CSV data.
  3. Return the reason, so that the screen can report the lost changes.

Run returns only when the engine is ready for the next query. The screen therefore needs no separate state for the restart. If the new worker does not start, Run gives a start error.

The time limit is an input. The site supplies it from the constant `QUERY_TIMEOUT_SECONDS` in `src/config.ts`. The value is 10.

### Temporary query box

The owner decided on 2026-12-30 that the home page gets a temporary query box. The lesson page replaces it.

- The box has a text area, a **Run** button, a plain table, and a message for errors. It has no new styles.
- The button is not available while the engine starts or while a query runs.
- The table shows a maximum of 100 rows, and the box shows the total number of rows. Without this limit, a large result can block the page.
- The box shows the start time of the engine, for the measurement in "Done when".
- The site starts one engine and keeps it when the learner leaves the home page. React runs effects two times in development, and this must not start a second engine.
- The box gets the schema and the CSV data from `src/ui/university-database.ts`. This file reads the real content with `?raw` imports. It is not temporary, because the lesson page can use it too. The plan for the [content pipeline](content-pipeline.md) can decide to replace the imports with its Vite plugin.
- A comment in the file says that the box is temporary, and refers to the [notes for the lesson page](README.md#notes-for-features-without-a-plan).

### Start with a preloaded database

The owner decided on 2026-12-30 not to use a database file from the build now. [ADR 0004](../adrs/0004-content-pipeline.md#alternatives) stays as it is.

| Start | Time in the worker | Extra download |
| --- | --- | --- |
| Empty database, then the schema and the CSV files | About 1.8 seconds | None |
| Database file (`loadDataDir`) | About 0.5 seconds | 4.4 MB |

The file saves about 1.3 seconds, but the pipeline must create it, and each first visit must download it. The engine can start while the learner reads. If the start is too slow for the first learner, review this decision.

### Results of our tests

We used PGlite 0.6.4 in a worker, in a Vite build, in headless Chromium on a development computer. If you use a later version, test these points again.

| Topic | Result |
| --- | --- |
| Addresses of the `.wasm` files | `@electric-sql/pglite/pglite.wasm?url` and `initdb.wasm?url` work. The build contains each file only one time. |
| A `.wasm` file does not download | With our own download, the error appeared in less than 0.1 seconds. Without it, there was no answer after 8 seconds. |
| `pglite.data` or the worker file does not download | The error appeared in less than 0.2 seconds, without special code. |
| Endless query | PGlite ignored `statement_timeout`. A stop of the worker ended the query, and a new worker answered the next query. |
| Result with 1 million rows | The page received it after about 3.3 seconds. |
| Time zone | PostgreSQL used UTC in browsers with the time zones of Tokyo and Los Angeles. All values are text, so the browser does not change them. |

## Edge cases

| Case | Expected behaviour |
| --- | --- |
| A query runs for longer than the time limit | The engine restarts, and the page reports the lost changes. |
| An unexpected error occurs in the worker, for example because it has no more memory | The same behaviour, with a different reason |
| A file of the engine does not download | The page shows that the engine does not start. |

## Steps

1. Add the worker and the page side of the engine, with Start and Run.
2. Add the temporary query box.
3. Add the time limit and the restart.

## Done when

- [ ] The query box becomes ready, and a query on `pg_tables` for the schema `public` shows a row (Playwright). This test does not depend on the tables of the lessons.
- [ ] If the `.wasm` files do not download, the page shows an error (Playwright).
- [ ] An endless query stops, and then the query on `pg_tables` shows a row again (Playwright). Use `page.clock` to move the time forward, so that the test does not wait and does not depend on the value of the limit.
- [ ] The query box works on the GitHub Pages address, on the computer of the first learner, in Chrome or Edge. Record the start time (manual step).

No test covers an unexpected error in the worker, because we have no reliable method to cause one. It uses the same restart as the time limit.

## Documents to update

- [ADR 0001](../adrs/0001-sql-engine.md): the measured start time, and the reason to download the `.wasm` files ourselves
- [ADR 0004](../adrs/0004-content-pipeline.md): the comparison of the two start options in a browser

## Open questions

None.
