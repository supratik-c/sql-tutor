# First lessons: SELECT and LIMIT

**Status:** In progress. The owner approved this plan on 2026-12-31. Changed on 2026-12-31: each lesson has only two questions for now, and the tests in the browser moved to the [lesson page](lesson-page.md).
**Needs:** The `student` and `course` tables ([complete](README.md#tracker)), and the content pipeline ([complete](README.md#tracker))
**Decisions:** [ADR 0004](../adrs/0004-content-pipeline.md), [ADR 0007](../adrs/0007-lesson-format.md)

## Goal

The site has the content for its first two lessons. With it, a learner with no SQL experience can read a table, choose columns, and limit the number of rows.

## Scope

**Included:** two lessons with two questions each. This is the minimum to test the change to the next question and to a different lesson.

**Not included:** `WHERE`, `ORDER BY`, `DISTINCT`, column aliases, `NULL`, and the [`enrolment` table](enrolment-table.md). Learners cannot see the lessons until the [lesson page](lesson-page.md) exists.

## Details

The owner accepted the titles on 2026-12-31, and the `id` values for now. The [progress store](progress-store.md) needs the final values.

### Lesson 1: `01-select`

Title: Read a table with SELECT

The explanation covers these points, with one example query for each:

1. A table has columns and rows.
2. `SELECT` names the columns, and `FROM` names the table.
3. `*` means all columns.
4. A comma separates two columns. The result has the columns in the order that you write them.
5. Capital letters in keywords are a style, not a requirement.

| `id` | Task | Solution | Wrong answers for the pipeline |
| --- | --- | --- | --- |
| `all-courses` | Show all the columns of the `course` table. | `SELECT * FROM course` | `SELECT * FROM student`, `SELECT title FROM course` |
| `course-credits` | Show the title and the credits of each course, in that order. | `SELECT title, credits FROM course` | `SELECT credits, title FROM course`, `SELECT title credits FROM course` |

### Lesson 2: `02-limit`

Title: Show only some rows with LIMIT

The explanation covers these points:

1. A real table can have millions of rows, and `LIMIT` shows only some of them.
2. In these lessons, `LIMIT` is the last part of the query.
3. If the table has fewer rows than the limit, the query returns all the rows.
4. `LIMIT` does not choose the best or the newest rows. Without a sort order, the database can return any rows. A later lesson explains `ORDER BY`.

| `id` | Task | Solution | Wrong answers for the pipeline |
| --- | --- | --- | --- |
| `five-students` | Show all the columns of the `student` table, but only 5 rows. | `SELECT * FROM student LIMIT 5` | `SELECT * FROM student`, `SELECT * FROM student LIMIT 10` |
| `three-course-titles` | Show the titles of 3 courses. | `SELECT title FROM course LIMIT 3` | `SELECT title FROM course`, `SELECT * FROM course LIMIT 3` |

### Hints

Each question has two hints. The first one is a question about the concept. The second one names the part of the query that is necessary. For example, for `course-credits`:

1. Which two columns does the task name?
2. Write both columns after `SELECT`, with a comma between them.

## Edge cases

We tested the solutions and wrong answers with `submit` and the current tables on 2026-12-31. All of them gave the expected outcome.

| Case | Expected behaviour |
| --- | --- |
| `SELECT title credits` without the comma | SQL accepts this and returns one column with the name `credits`. The check finds the wrong number of columns. A hint mentions the comma. |
| Lowercase keywords or a semicolon | The answer is correct. |
| `LIMIT` with a different sort, such as `ORDER BY name LIMIT 5` | The check rejects this answer, although the task permits any 5 rows. We accept this limit, because the learner does not know `ORDER BY` yet. |
| `LIMIT` after an experiment with `UPDATE` | Run can show different rows. Submit is correct, because it uses a clean copy. |

## Steps

1. Create lesson 1, and run the pipeline.
2. Create lesson 2, and run the pipeline.

## Done when

- [x] Each solution passes and each wrong answer fails (pipeline).
- [ ] `npm run content` needs less than 30 seconds (workflow log).

## Documents to update

- [product-index.md](../product-index.md): mark the two lessons as complete in the curriculum, and link to `content/`.

## Open questions

None. The number of questions can change later, because the questions are content.
