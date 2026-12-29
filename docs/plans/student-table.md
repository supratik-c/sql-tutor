# Student table

**Status:** In progress (2026-12-29). The owner approved the plan on 2026-12-29.
**Needs:** [content-pipeline.md](content-pipeline.md), only for the first item in "Done when". The owner decided to create the content before the pipeline exists.
**Decisions:** [ADR 0004](../adrs/0004-content-pipeline.md)

## Goal

The `student` table is the first table that a learner sees. It must be easy to understand, and must also support later lessons on filters, sorting, groups, and dates.

## Scope

**Included:** the table in `databases/university/schema.sql` and `data/student.csv`.

**Not included:** the [`course`](course-table.md) and [`enrolment`](enrolment-table.md) tables.

## Details

| Column | Type | Meaning | Example |
| --- | --- | --- | --- |
| `id` | `int`, primary key | Number of the student | 1 |
| `name` | `text` | Full name | Ana Costa |
| `age` | `int`, 17 or more | Age in years on the reference date. Some values are wrong. | 19 |
| `date_of_birth` | `date` | Date of birth, always correct | 2007-03-14 |
| `city` | `text` | Home city | Leeds |
| `year` | `int`, from 1 to 4 | Year of study | 1 |

- All columns are `NOT NULL`. The lessons on `NULL` use `enrolment.grade`.
- The table has about 40 rows. The number can change, and no validation depends on it.
- The rows are in `id` order, because the lesson on `LIMIT` needs a stable order.
- All the names are fictional.

### Wrong ages

A few values in `age` do not agree with `date_of_birth`. A later lesson asks the learner to calculate the age and find these rows.

- **Reference date:** `2026-09-01`, the start of the academic year. The owner accepted this date. The lesson text gives this date, and the solution uses it: `age(DATE '2026-09-01', date_of_birth)`.
- **Reason:** with the current date, almost all the ages become wrong after one year, and the expected answer changes each day.
- The data has a few wrong ages, with at least one of each type in the table below. The number can change.
- The first 10 rows have correct ages, because the first lessons show them.
- A comment in `schema.sql` contains the reference date, and explains that the wrong values are intentional.

The data contains these wrong ages:

| Wrong age | Example |
| --- | --- |
| One year too high, because the birthday is after the reference date | Born 2006-11-20, `age` is 20, correct age is 19 |
| One year too low, because nobody updated the value | Born 2006-05-10, `age` is 19, correct age is 20 |
| The two digits are in the wrong order | Born 2003-02-08, `age` is 32, correct age is 23 |

### Cases for later lessons

The data must contain these cases:

| Case | Later lesson |
| --- | --- |
| Several students with the same age | Sort order with equal values |
| 5 to 6 cities with different totals, and one city with one student | `GROUP BY` and `HAVING` |
| A different number of students in each year | `COUNT` and `GROUP BY` |
| Two students with the same first name | Text search with `LIKE` |
| One name with an accent and one with an apostrophe | Correct display of text |
| At least one student older than 30, with a correct age | Filters, and averages with an extreme value |
| A correct age with a birthday after the reference date | Subtraction of only the years gives a wrong answer |
| A birthday on the reference date, and one on 29 February | Exact calculation of an age |

### Files

- [schema.sql](../../content/databases/university/schema.sql)
- [data/student.csv](../../content/databases/university/data/student.csv)

## Edge cases

| Case | Expected behaviour |
| --- | --- |
| A name with a comma or an apostrophe | The CSV file has quotes where necessary, and the name loads correctly. |
| A year of 9, text in the `age` column, or a date such as `14/03/2007` | The pipeline stops, and names the file and the line. |
| A CSV file with a byte order mark, which some spreadsheet programs add | The pipeline stops, because the first column name does not match. Save the file as UTF-8 without this mark. |
| `SELECT city year FROM student`, without the comma | PostgreSQL reports a syntax error, because `year` is a keyword. With `SELECT name city`, it returns one column with the name `city`. |

## Steps

1. Create `schema.sql` and `data/student.csv`.
2. Verify the cases above with SQL queries. Do not add a permanent test, because the data can change.

## Done when

- [ ] The data loads without an error (pipeline).
- [x] The data contains each case above (manual step, with SQL queries).
- [x] The data has at least one wrong age of each type (manual step, with an SQL query).
- [x] The first 10 rows have no wrong age (manual step, with an SQL query).
- [x] The owner read the names and found no real or unsuitable name (manual step).

## Documents to update

- [product-index.md](../product-index.md): in the curriculum, add that the lesson on dates uses the wrong ages

`schema.sql` is the source of truth for the table and the reference date.

## Open questions

None.
