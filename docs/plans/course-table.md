# Course table

**Status:** Draft (2026-12-24)
**Needs:** [content-pipeline.md](content-pipeline.md), to load and test the data
**Decisions:** [ADR 0004](../adrs/0004-content-pipeline.md)

## Goal

The `course` table is a small second table. A learner can read all its rows quickly, and later connect it with students.

## Scope

**Included:** the table in `databases/university/schema.sql`, `data/course.csv`, and `data-hidden/course.csv`.

**Not included:** teachers, rooms, and a separate `department` table.

## Details

| Column | Type | Meaning |
| --- | --- | --- |
| `id` | `int`, primary key | Number of the course |
| `title` | `text`, unique | Name of the course |
| `department` | `text` | Department that teaches the course |
| `credits` | `int`: 10, 20, or 30 | Size of the course |

All columns are `NOT NULL`. The rows are in `id` order. These are the visible rows:

| `id` | `title` | `department` | `credits` |
| --- | --- | --- | --- |
| 1 | Introduction to Statistics | Mathematics | 20 |
| 2 | Calculus | Mathematics | 20 |
| 3 | Probability | Mathematics | 10 |
| 4 | Linear Algebra | Mathematics | 10 |
| 5 | Introduction to Programming | Computing | 20 |
| 6 | Databases | Computing | 20 |
| 7 | Data Visualisation | Computing | 10 |
| 8 | Principles of Economics | Economics | 20 |
| 9 | Econometrics | Economics | 30 |
| 10 | Modern History | History | 20 |
| 11 | History of Science | History | 10 |
| 12 | Academic Writing | Languages | 10 |
| 13 | Introduction to Biology | Biology | 20 |
| 14 | Genetics | Biology | 10 |
| 15 | Introduction to Physics | Physics | 20 |
| 16 | Introduction to Chemistry | Chemistry | 20 |

Later lessons on groups and text search need these cases, so both data sets must contain them:

- Departments of different sizes
- At least one department with only one course
- Titles that share a word

The hidden data has 12 courses with different titles, and also includes science courses.

## Edge cases

| Case | Expected behaviour |
| --- | --- |
| The same title two times | The pipeline stops with a unique error. |
| Credits of 15 | The pipeline stops with a check error. |

## Steps

1. Add the table to `schema.sql`.
2. Create the visible data, then the hidden data.
3. Verify the cases above with SQL queries. Do not add a permanent test, because the data can change.

## Done when

- [ ] Both data sets load without an error (pipeline).
- [ ] Both data sets contain each case in the list above (manual step, with SQL queries).

## Documents to update

None. `schema.sql` is the source of truth for the table.

## Open questions

None.
