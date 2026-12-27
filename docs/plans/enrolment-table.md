# Enrolment table

**Status:** Draft (2026-12-24)
**Needs:** [student-table.md](student-table.md) and [course-table.md](course-table.md), because this table refers to them
**Decisions:** [ADR 0004](../adrs/0004-content-pipeline.md)

The owner postponed this plan on 2026-12-24. Do not build it until the owner answers the open questions.

## Goal

The `enrolment` table connects students with courses. It makes lessons on joins, `NULL`, dates, and averages possible.

## Scope

**Included:** the table, and its visible and hidden data.

**Not included:** the lessons that use the table. Each group of lessons gets its own plan.

## Details

| Column | Type | Meaning |
| --- | --- | --- |
| `student_id` | `int`, refers to `student(id)` | The student |
| `course_id` | `int`, refers to `course(id)` | The course |
| `enrolled_on` | `date`, `NOT NULL` | The date of enrolment |
| `grade` | `int` from 0 to 100, can be `NULL` | The final grade. `NULL` means that there is no grade yet. |

- The primary key is `(student_id, course_id)`. A student can take each course one time.
- The visible data has about 120 rows.

The data must contain these cases, in both data sets. Later lessons need them:

| Case | Later lesson |
| --- | --- |
| Some students with no enrolment, and one course with no students | Outer joins |
| Some rows with no grade | `NULL`, and averages that ignore `NULL` |
| Some equal grades in the same course | Sort order and rank |
| Dates in at least two academic years | Dates and groups by month |
| One course with many students, and one with few | `GROUP BY` and `HAVING` |

The file needs empty values for `NULL`. [ADR 0004](../adrs/0004-content-pipeline.md) contains the rule.

## Edge cases

We tested the table definition in PGlite.

| Case | Expected behaviour |
| --- | --- |
| The same student and course two times | The pipeline stops with a primary key error. |
| A `student_id` or `course_id` that does not exist | The pipeline stops with a foreign key error. |
| A grade of 101 | The pipeline stops with a check error. |
| An existing lesson after this change | The solutions do not use `enrolment`, so the results do not change. The table panel shows only the tables that the question lists. |

## Steps

1. Add the table to `schema.sql`, after `student` and `course`.
2. Create the CSV files for both data sets.
3. Run the pipeline for all the lessons.

## Done when

- [ ] The pipeline loads both data sets without an error (pipeline).
- [ ] A test verifies that both data sets contain each case in the list above (pipeline).
- [ ] All the existing lessons still pass (pipeline).

## Documents to update

None. `schema.sql` is the source of truth for the table.

## Open questions

1. Can a student repeat a course? The proposal says no, because one row for each student and course is easier for a beginner.
2. Is a grade from 0 to 100 correct, or do you prefer letters? Numbers are better for averages and statistics.
