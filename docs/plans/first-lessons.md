# First lessons: SELECT and LIMIT

**Status:** Draft (2026-12-24)
**Needs:** [student-table.md](student-table.md) and [course-table.md](course-table.md). The lesson page must exist to show the lessons.
**Decisions:** [ADR 0004](../adrs/0004-content-pipeline.md), [ADR 0007](../adrs/0007-lesson-format.md)

## Goal

A learner with no SQL experience can read a table, choose columns, and limit the number of rows.

## Scope

**Included:** two lessons with seven questions.

**Not included:** `WHERE`, `ORDER BY`, `DISTINCT`, column aliases, `NULL`, and the [`enrolment` table](enrolment-table.md).

## Details

### Lesson 1: `01-select`

The explanation covers these points, with one example query for each:

1. A table has columns and rows.
2. `SELECT` names the columns, and `FROM` names the table.
3. `*` means all columns.
4. A comma separates two columns. The result has the columns in the order that you write them.
5. Capital letters in keywords are a style, not a requirement.

| # | Task | Solution | Wrong answers for the pipeline |
| --- | --- | --- | --- |
| 1 | Show all the columns of the `course` table. | `SELECT * FROM course` | `SELECT * FROM student`, `SELECT title FROM course` |
| 2 | Show only the name of each student. | `SELECT name FROM student` | `SELECT * FROM student`, `SELECT title FROM course` |
| 3 | Show the title and the credits of each course, in that order. | `SELECT title, credits FROM course` | `SELECT credits, title FROM course`, `SELECT title credits FROM course` |
| 4 | Show the name, the city, and the year of each student, in that order. | `SELECT name, city, year FROM student` | `SELECT name, city FROM student`, `SELECT name, year, city FROM student` |

### Lesson 2: `02-limit`

The explanation covers these points:

1. A real table can have millions of rows, and `LIMIT` shows only some of them.
2. `LIMIT` is the last part of the query.
3. If the table has fewer rows than the limit, the query returns all the rows.
4. `LIMIT` does not choose the best or the newest rows. Without a sort order, the database can return any rows. A later lesson explains `ORDER BY`.

| # | Task | Solution | Wrong answers for the pipeline |
| --- | --- | --- | --- |
| 1 | Show all the columns of the student table, but only 5 rows. | `SELECT * FROM student LIMIT 5` | `SELECT * FROM student`, `SELECT * FROM student LIMIT 10` |
| 2 | Show the titles of 3 courses. | `SELECT title FROM course LIMIT 3` | `SELECT title FROM course`, `SELECT * FROM course LIMIT 3` |
| 3 | Show the name and the city of 10 students, in that column order. | `SELECT name, city FROM student LIMIT 10` | `SELECT name, city LIMIT 10 FROM student`, `SELECT name FROM student LIMIT 10` |

### Hints

Each question has two hints. The first one is a question about the concept. The second one names the part of the query that is necessary. For example, for lesson 1, question 3:

1. Which two columns does the task name?
2. Write both columns after `SELECT`, with a comma between them.

## Edge cases

We tested the solutions and wrong answers in PGlite with generated data. This was before we added `date_of_birth` and the science courses, so the pipeline must test them again.

| Case | Expected behaviour |
| --- | --- |
| `SELECT title credits` without the comma | SQL accepts this and returns one column with the name `credits`. The difference view reports the wrong number of columns. A hint mentions the comma. |
| Lowercase keywords or a semicolon | The answer is correct. |
| `LIMIT` with a different sort, such as `ORDER BY name LIMIT 5` | The check rejects this answer, although the task permits any 5 rows. We accept this limit, because the learner does not know `ORDER BY` yet. |
| `LIMIT` after an experiment with `UPDATE` | Run can show different rows. Submit is correct, because it uses a clean copy. |

## Steps

1. Create lesson 1, and run the pipeline.
2. Create lesson 2, and run the pipeline.
3. Do both lessons in the browser.

## Done when

- [ ] Each solution passes and each wrong answer fails, with both data sets (pipeline).
- [ ] A person can do both lessons in Chrome and in Edge (manual step).
- [ ] The first learner does both lessons without help from the owner, and reports each unclear text (manual step).

## Documents to update

- [product-index.md](../product-index.md): mark the two lessons as complete in the curriculum, and link to `content/`.

## Open questions

None. The number of questions can change later, because each question is one file.
