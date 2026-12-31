# Start state of a question, and Reset

**Status:** In progress. The owner approved it on 2026-12-31. The work is complete, and the owner must review it before we delete this file.
**Needs:** Load and Run, the Web Worker, and the result check ([all complete](README.md#tracker))
**Decisions:** [ADR 0001](../adrs/0001-sql-engine.md), [ADR 0002](../adrs/0002-answer-checking.md), [ADR 0007](../adrs/0007-lesson-format.md), [ADR 0008](../adrs/0008-run-and-submit.md)

## Goal

A running engine can change to the start state of each question, without a new start.
The learner can return to that state with Reset.

## Scope

**Included:** the setup of a question, the operation Reset, a queue for the operations, and the repair of a failed transaction.

**Not included:**

- The screens, and the pages of rows. The [lesson page](README.md#notes-for-features-without-a-plan) shows the pages, because the engine already returns all the rows.
- The code that builds the setup from the question files. It is in the [content pipeline](content-pipeline.md) plan.
- A change to a different sample database. There is only one.

## Details

The **setup** of a question is a list of SQL texts: `setup.sql` of the lesson, if it exists, and then the solutions of the earlier questions. [ADR 0007](../adrs/0007-lesson-format.md#start-state-of-a-question) defines this order. The list can be empty.

The start state of a question is the sample database after its setup.

| Operation | Input | Result |
| --- | --- | --- |
| Start (change) | Sample database, setup, and the time limit for the later operations | The engine, or an error |
| Reset (new) | Setup | Nothing. The learner database is in the start state. |
| Run (no change) | SQL | All the rows, or an SQL error |
| Submit (no change for the caller) | Question, SQL, and maximum number of rows | As before, but it uses the current setup |

Reset is the only operation that changes the start state. The site uses it for the Reset button, for the next question, and for a different lesson. Only the setup differs.

### Sequence

```text
Start    load the sample database ──> save the snapshot ──> run the setup
Reset    close the learner database ──> take the prepared copy ──> run the setup ──> use it as the learner database
Submit   take the prepared copy ──> run the setup ──> check the answer ──> close the copy
```

- The snapshot contains only the sample database, so it never changes. The prepared copy is therefore correct for each question.
- After Start, Reset, and Submit, the worker prepares the next copy, as it does now.
- The engine runs each item of the setup as a separate command. A solution can have no final semicolon, so the items cannot become one text.
- The setup stops with an error at the first item that fails. Do not use `runQuery` for it, because `runQuery` returns SQL errors as a result.
- `engine.ts` keeps the current setup, and sends it with Start, Reset, and Submit. The worker does not keep it.
- The current setup changes when the engine starts the Reset, not at the call. A Submit that waits before the Reset then still uses the old setup.
- After a restart, the engine uses the current setup, not the first one.
- If a restart fails, the engine has no worker. The next operation first starts one. Without this rule, that operation waits for the time limit and then reports a query that is too slow.
- Start and a restart have no time limit, as now. If a download never ends, the learner must reload the page.
- The type `StartState` in the code contains only the schema and the CSV data. Change its name to `SampleDatabase`, because "start state" includes the setup.
- If Reset fails or passes the time limit, the engine restarts with the new setup. The learner database is then in the correct state, so the caller needs no special result. Reset rejects only if the restart fails.

### Queue

The engine does the operations one after the other, in the order of the calls. The caller does not need to wait. The time limit of an operation starts when the engine starts that operation, not at the call.

If the learner opens a different question during a query, Reset waits for the query. The maximum is the time limit and one restart. An operation that rejects does not stop the later ones.

### Failed transaction

After each SQL error, `runQuery` runs `ROLLBACK`. If no transaction is open, this command has no effect. A check with `SELECT 1` is not necessary.

### Alternatives

- **A snapshot for each question, after its setup:** a snapshot loses the session state, such as `SET search_path` and temporary tables. Run and Submit can then disagree. The worker must also save a new snapshot for each question.
- **A new worker for each question:** needs a full start, which took 5.1 seconds on the computer of the first learner.
- **A restart when the learner changes question during a query:** stops the query immediately, but each such change costs a full start.
- **Pages of rows in the engine:** needs one more operation, and rules for a page request after Reset or a restart. The transfer of all the rows is fast enough.

### Results of our PGlite tests

We used PGlite 0.6.4 on a development computer. If you use a later version, test these points again.

| Topic | Result |
| --- | --- |
| Setup of five small statements on a copy, in Node.js | 5 to 17 ms |
| Transfer of all the rows to the page, in headless Chromium | 64,000 rows with 18 columns blocked the page for 47 ms. 1,000,000 rows with 1 column blocked it for 0.2 seconds. |
| `ROLLBACK` after an SQL error | It repaired each failed transaction, and had no effect without an open transaction. |
| Reset with a setup, in the worker, in headless Chromium | About 0.2 seconds immediately after the previous Reset or Submit, because the copy was not ready |
| Two calls at the same time, before this plan | They did not both finish within 5 seconds. |

## Edge cases

| Case | Expected behaviour |
| --- | --- |
| The learner deletes a table, then selects Reset | The table is there again. |
| The learner has an open transaction, then selects Reset | The transaction disappears with the old database. |
| A query passes the time limit after a Reset is complete | The engine restarts with the setup of that Reset. |
| A query passes the time limit while a Reset waits | The engine restarts with the old setup. Then it does the Reset. |
| The site calls Reset during a query | Reset waits, and then gives the start state. |
| A query fails inside a transaction | The next Run works. The changes since `BEGIN` are lost. |
| A setup fails | The content is wrong. The engine restarts, and Reset rejects because the setup fails again. The content pipeline finds this error before publication. The next Reset with a correct setup works. |

## Steps

1. Add `ROLLBACK` to `runQuery`, with its test.
2. Add the function that runs a setup, with its test.
3. Add the setup and Reset to the worker and to `engine.ts`, and add the queue, with their tests.
4. Update the documents.

## Done when

- [x] A query works after an error inside a transaction (Vitest).
- [x] A setup with items that have no final semicolon works, and the order is correct. A setup with an incorrect item rejects (Vitest).
- [x] After Reset, a restart uses the new setup (Vitest, with a replacement for the worker).
- [x] Submit and Reset, without a wait between them, both finish in order. Submit uses the old setup (Vitest, with a replacement for the worker).
- [x] After a restart that fails, the next operation starts a new worker immediately (Vitest, with a replacement for the worker).
- [x] In the browser, Reset removes the changes of the learner and applies the setup, and Submit uses the same setup (manual step).
- [x] In the browser, Reset during an endless query gives the new start state (manual step).

For the manual steps, start the development server and import `/src/engine/engine.ts` in the page.

No browser test covers Reset, because no screen uses it yet. The plan for the lesson page must add this test, as for Submit.

## Documents to update

- [ADR 0002](../adrs/0002-answer-checking.md) and [ADR 0008](../adrs/0008-run-and-submit.md): the saved state is the sample database, and the setup runs on each copy. Also the queue and `ROLLBACK`.
- [content-pipeline.md](content-pipeline.md): the setup of each question.
- [README.md](README.md#notes-for-features-without-a-plan): the notes for the lesson page and for data changes.

## Open questions

None.
