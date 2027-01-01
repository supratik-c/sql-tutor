# 0001: SQL engine

**Status:** Accepted (2026-12-24). Changed on 2026-12-30: added the download of the engine files, and the start time for the first learner. Changed on 2026-12-31: added the fault of `clone()`. Changed on 2027-01-01: added the fault of `exec()`.

## Context

The site has no server, so the SQL engine must run in the browser.
The first learner has no SQL experience and wants a career in data analytics.
The engine must therefore give clear errors, support analytics queries, and also support lessons that change tables.

We tested the current WebAssembly builds in Node.js. We measured the start time in headless Chromium on a development computer.

| Test | PGlite (PostgreSQL 19) | SQLite 3.55 | DuckDB 1.5 |
| --- | --- | --- | --- |
| Engine files, compressed | About 5.4 MB | About 0.4 MB | About 8 MB |
| Start time | 1.7 to 2.1 s | About 0.1 s | About 1.4 s |
| Joins, CTEs, window functions | Yes | Yes | Yes |
| `date_trunc`, `stddev`, `corr`, `percentile_cont`, `ROLLUP` | Yes | No | Yes |
| Aggregate without the necessary `GROUP BY` | Error | Returns a misleading row | Error, with advice |
| `CREATE`, `INSERT`, `UPDATE`, `DELETE` | Yes | Yes | Yes |
| `ALTER TABLE`: add, rename, or remove a column | Yes | Yes | Yes |
| `ALTER TABLE`: change a column type | Yes | No | Yes |
| `ALTER TABLE`: add a `UNIQUE` constraint | Yes | No | No |
| `CREATE ROLE` | Yes | No | No |

## Decision

Use PGlite in a Web Worker. It is the only candidate that passed every test in the table for both reading and changing data.

## Alternatives

- **DuckDB:** a strong choice for a site with only analytics queries. Its error messages are very good. Its main file is 35.9 MB before compression, which is more than the [25 MiB file limit of Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/).
- **SQLite:** the smallest and fastest. It lacks many analytics functions and accepts some incorrect queries.
- **A server database:** adds cost, security work, and maintenance. It also conflicts with the browser-only requirement.

## Consequences

- The browser can cache the files, but the engine must start again on each full page load. The site must start it while the learner reads. See [ADR 0005](0005-site-build.md). On the computer of the first learner, the published site needed 5.1 seconds, measured on 2026-12-30.
- PGlite ignored `statement_timeout` in our test. To stop a slow query, the page must terminate the worker and start a new one. This took about 1.7 seconds.
- If PGlite 0.6.4 downloads its `.wasm` files and a download fails, its start never ends and gives no error. Our worker therefore downloads and compiles these files itself. `clone()` ignores our files and has the same fault, so do not use it. To copy a database, load a snapshot into a new PGlite database and supply our files.
- Some SQL stops PGlite, such as a function that calls itself without an end. `exec()` of PGlite 0.6.4 then gives no error, and all later queries return nothing. Our engine therefore reads the messages from PostgreSQL directly. If the last message is missing, the engine restarts.
- PostgreSQL has its own surprises. For example, `LIKE` is case-sensitive. The lessons must explain them.
