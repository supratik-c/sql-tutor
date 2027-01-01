# 0002: Answer checks

**Status:** Accepted (2026-12-24). Changed on 2026-12-29: the check uses only one data set. Changed on 2026-12-31: a copy supplies the start state, and the setup of the question runs on each copy. Changed on 2027-01-01: added the limit for `LIMIT`, from the plan of the first lessons.

## Context

Many different queries can answer one question correctly, so a comparison of SQL text does not work.
A wrong answer often causes no SQL error. The site must therefore handle three outcomes: an SQL error, a wrong result, and a correct result.

## Decision

Each question is data, not code. [ADR 0007](0007-lesson-format.md) shows the file format. A question uses one or more of these checks:

| Check | Use | Method |
| --- | --- | --- |
| Result | `SELECT` | Compare the rows with the rows of the reference solution. |
| State | `INSERT`, `UPDATE`, `DELETE` | Run the answer, then compare the tables. |
| Structure | `CREATE`, `ALTER` | Compare the tables, columns, types, and constraints with those of the reference solution. |
| Construct | Only if the concept requires it | Verify that the answer uses, for example, a join. |

Rules for the result check:

- Ignore the row order, unless the question asks for an order.
- Compare columns by position. Ignore the column names, unless the question asks for an alias.

## Alternatives

- **Compare SQL text:** rejects correct answers.
- **Custom test code for each question:** flexible, but slower to write and harder to review. Add it only if the checks above are not sufficient.
- **An AI model as judge:** needs a server or an API key, and its results can vary.
- **A second, hidden data set:** finds answers that are correct only by chance. The owner decided against it, because each table then needs two sets of rows, and this adds too much work and complexity.

## Consequences

- An automated test can run every reference solution in Node.js, because PGlite also runs there.
- The checker must build the [start state of the question](0007-lesson-format.md) before each check. A rollback is not safe, because the learner can run `COMMIT`. On the site, each check uses a new copy of the sample database, and runs the setup of the question on it. [ADR 0008](0008-run-and-submit.md#consequences) describes the cost.
- An answer that is correct only by chance passes. For example, `WHERE id = 37` passes if the task asks for the students from one city, and only student 37 lives there. The owner accepts this risk.
- If a task asks for any 5 rows, the check accepts only the 5 rows of the solution. It rejects `ORDER BY name LIMIT 5`. We accept this limit, because the learner does not know `ORDER BY` in that lesson.
- The solutions are visible in the source of the page. This is acceptable for a learning tool.
