# 0008: Run, Submit, and Reset buttons

**Status:** Accepted (2026-12-24). Changed on 2026-12-29: removed the hidden data. Changed on 2026-12-31: each Submit and each Reset uses a new copy, the setup of the question runs on each copy, and the engine does the operations in order. Changed on 2027-01-01: added the pages of rows, from the plan of the lesson page, and the SQL that stops the database.

## Context

A beginner must be able to try a query without the risk of a wrong answer.

## Decision

The editor has three buttons:

- **Run** runs the SQL in the editor on the database of the learner, and shows the rows or the error. It never marks an answer. Changes stay for the next Run.
- **Submit** tests the SQL in the editor on a separate, clean copy of the database. It applies the check from [ADR 0002](0002-answer-checking.md). It does not change the database of the learner.
- **Reset** returns the database of the learner to the [start state of the question](0007-lesson-format.md). It does not change the text in the editor.

The learner can open all the rows of a result, on separate pages. There is no maximum number of rows. The engine returns all the rows, and the site shows one page of them.

When the learner opens a different lesson or continues to the next question, the site loads the start state of that question. Only the experiments of the learner disappear.

The question selects the check:

- A `SELECT` does not change the tables, so Submit compares the rows.
- An `INSERT`, `UPDATE`, or `CREATE` can return no rows, so Submit compares the tables.

## Edge cases

| Case | Behaviour |
| --- | --- |
| The learner runs `CREATE TABLE` two times. | The second Run shows an "already exists" error. The site suggests Reset. |
| The tables are correct after several runs, but the editor contains only the last statement. | Submit fails. The site explains that Submit tests only the SQL in the editor. |
| The learner runs `BEGIN`, and then a query fails. | PostgreSQL then rejects all later queries. The engine therefore runs `ROLLBACK` after each SQL error. The changes since `BEGIN` are lost. |
| One statement in a Run fails. | PostgreSQL cancels all the statements of that Run, except those before a `COMMIT`. The site tells the learner. |
| A query does not stop. | The site must restart the engine, which deletes the changes. It loads the start state and tells the learner. |
| The SQL stops the database, for example with a function that calls itself without an end. | The engine restarts in the same way. |
| The learner opens a different question during a query. | The site waits for the query, and then loads the new start state. The time limit applies to the query. |
| The learner reloads the page. | The site loads the start state. The changes are lost. |

## Alternatives

- **One button:** simpler, but each experiment is then an answer.
- **Run always starts from a clean database:** Run and Submit always agree, but this is not how a real database behaves.
- **Submit checks the tables that Run changed:** a repeated Run can then make a correct answer wrong. For example, `UPDATE ... SET grade = grade + 5` adds 10 after two runs.
- **A copy at the moment of Submit:** simpler, but each Submit then waits about 0.25 seconds. The owner decided against it on 2026-12-31.
- **A permanent second database, with a reset for each Submit:** the reset must remove each type of leftover separately. After `DISCARD ALL` and a new `public` schema, roles, other schemas, large objects, and the settings from `ALTER DATABASE` and `ALTER ROLE` stayed in our test.
- **A saved state for each question:** the saved state loses the session state, such as `SET search_path` and temporary tables, so Run and Submit can disagree. In our test, a query worked in the database of the learner, but failed in the copy.
- **A restart when the learner opens a different question during a query:** stops the query immediately, but each such change costs a full start of the engine.

## Consequences

- The editor must accept more than one statement.
- The engine saves the sample database one time, and prepares a copy of it in advance for the next Submit or Reset. It then runs the setup of the question on that copy. The setup is `setup.sql` and the [solutions of the earlier questions](0007-lesson-format.md#start-state-of-a-question). Five small statements took 5 to 17 ms in Node.js. In headless Chromium, one copy took about 0.25 seconds. The saved state and the copy used about 150 MB of memory. Submit needed about 4 ms with a ready copy.
- A long result does not block the site. In headless Chromium, 64,000 rows with 18 columns blocked the page for 47 ms.
- The engine does the operations in the order of the calls. Without this rule, a second call during a query could take the answer of the first one.
- A copy is used only one time. Open transactions, settings, roles, and extra schemas therefore cannot stay after a Submit or a Reset.
