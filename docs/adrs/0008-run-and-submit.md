# 0008: Run, Submit, and Reset buttons

**Status:** Accepted (2026-12-24). Changed on 2026-12-29: removed the hidden data. Changed on 2026-12-31: each Submit and each Reset uses a new copy.

## Context

A beginner must be able to try a query without the risk of a wrong answer.

## Decision

The editor has three buttons:

- **Run** runs the SQL in the editor on the database of the learner, and shows the rows or the error. It never marks an answer. Changes stay for the next Run.
- **Submit** tests the SQL in the editor on a separate, clean copy of the database. It applies the check from [ADR 0002](0002-answer-checking.md). It does not change the database of the learner.
- **Reset** returns the database of the learner to the [start state of the question](0007-lesson-format.md).

When the learner opens a different lesson or continues to the next question, the site loads the start state of that question. Only the experiments of the learner disappear.

The question file selects the check:

- A `SELECT` does not change the tables, so Submit compares the rows.
- An `INSERT`, `UPDATE`, or `CREATE` can return no rows, so Submit compares the tables.

## Edge cases

| Case | Behaviour |
| --- | --- |
| The learner runs `CREATE TABLE` two times. | The second Run shows an "already exists" error. The site suggests Reset. |
| The tables are correct after several runs, but the editor contains only the last statement. | Submit fails. The site explains that Submit tests only the SQL in the editor. |
| The learner runs `BEGIN`, and then a query fails. | PostgreSQL rejects all later queries. The site detects this and runs `ROLLBACK`. |
| One statement in a Run fails. | PostgreSQL cancels all the statements of that Run. The site tells the learner. |
| A query does not stop. | The site must restart the engine, which deletes the changes. It loads the start state and tells the learner. |
| The learner reloads the page. | The site loads the start state. The changes are lost. |

## Alternatives

- **One button:** simpler, but each experiment is then an answer.
- **Run always starts from a clean database:** Run and Submit always agree, but this is not how a real database behaves.
- **Submit checks the tables that Run changed:** a repeated Run can then make a correct answer wrong. For example, `UPDATE ... SET grade = grade + 5` adds 10 after two runs.
- **A copy at the moment of Submit:** simpler, but each Submit then waits about 0.25 seconds. The owner decided against it on 2026-12-31.
- **A permanent second database, with a reset for each Submit:** the reset must remove each type of leftover separately. After `DISCARD ALL` and a new `public` schema, roles, other schemas, large objects, and the settings from `ALTER DATABASE` and `ALTER ROLE` stayed in our test.

## Consequences

- The editor must accept more than one statement.
- The engine keeps a saved start state, and prepares a copy of it in advance for the next Submit or Reset. In headless Chromium, one copy took about 0.25 seconds. The saved state and the copy used about 150 MB of memory. Submit needed about 4 ms with a ready copy.
- A copy is used only one time. Open transactions, settings, roles, and extra schemas therefore cannot stay after a Submit or a Reset.
